package net.nrrdy.mangolinks;

import android.content.Context;
import android.webkit.WebResourceResponse;
import org.json.JSONException;
import org.json.JSONObject;
import java.io.ByteArrayInputStream;
import java.io.DataInputStream;
import java.io.File;
import java.io.IOException;
import java.io.InputStream;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.StandardCopyOption;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.Collections;
import java.util.Iterator;
import java.util.zip.GZIPInputStream;
import javax.net.ssl.HttpsURLConnection;

/** Only the catalog bundled at build time can name a module or its source.
 * WebView has no network access and no JavaScript interface. */
final class GamePacks {
    private static final String BASE = "https://meow.nrrdy.net/downloads/games/";
    private final Context context;

    GamePacks(Context context) {
        this.context = context.getApplicationContext();
    }

    private static WebResourceResponse response(String type, InputStream input) {
        return new WebResourceResponse(type, "UTF-8", 200, "OK",
            Collections.singletonMap("Cache-Control", "no-store"), input);
    }

    private static byte[] read(InputStream in, int size) throws IOException {
        byte[] bytes = new byte[size];
        new DataInputStream(in).readFully(bytes);
        if (in.read() != -1) throw new IOException("Unexpected pack size");
        return bytes;
    }

    private static boolean matches(byte[] bytes, String expected) throws IOException {
        try {
            StringBuilder hex = new StringBuilder();
            for (byte b : MessageDigest.getInstance("SHA-256").digest(bytes)) {
                hex.append(Character.forDigit((b & 255) >>> 4, 16)).append(Character.forDigit(b & 15, 16));
            }
            return expected.equals(hex.toString());
        } catch (NoSuchAlgorithmException e) {
            throw new IOException(e);
        }
    }

    private static byte[] installed(File file, JSONObject game) throws IOException, JSONException {
        if (!file.isFile() || file.length() != game.getInt("bytes")) return null;
        try (InputStream in = Files.newInputStream(file.toPath())) {
            byte[] bytes = read(in, game.getInt("bytes"));
            return matches(bytes, game.getString("sha256")) ? bytes : null;
        }
    }

    private static void install(File file, JSONObject game) throws IOException, JSONException {
        HttpsURLConnection connection = (HttpsURLConnection) new URL(BASE + game.getString("filename")).openConnection();
        connection.setConnectTimeout(15000);
        connection.setReadTimeout(25000);
        connection.setRequestProperty("User-Agent", "MangoMeowGames/1.1 (Android)");
        connection.setRequestProperty("Accept-Encoding", "identity");
        connection.setInstanceFollowRedirects(false);
        connection.setUseCaches(false);
        byte[] bytes;
        try {
            if (connection.getResponseCode() != 200) throw new IOException("Download unavailable");
            try (InputStream in = connection.getInputStream()) {
                bytes = read(in, game.getInt("bytes"));
            }
        } finally {
            connection.disconnect();
        }
        if (!matches(bytes, game.getString("sha256"))) throw new IOException("Invalid game file");
        File temp = File.createTempFile("mm-game", ".tmp", file.getParentFile());
        try {
            Files.write(temp.toPath(), bytes);
            Files.move(temp.toPath(), file.toPath(), StandardCopyOption.ATOMIC_MOVE, StandardCopyOption.REPLACE_EXISTING);
        } finally {
            temp.delete();
        }
    }

    // Runs on WebView's resource thread. Status checks, launches and removals are local.
    synchronized WebResourceResponse handle(String path, String method) {
        try (InputStream in = context.getAssets().open("mango-links/games.json")) {
            JSONObject catalog = new JSONObject(new String(read(in, in.available()), StandardCharsets.UTF_8));
            for (Iterator<String> it = catalog.keys(); it.hasNext();) {
                String id = it.next();
                JSONObject game = catalog.getJSONObject(id);
                File file = new File(context.getNoBackupFilesDir(), "mm-game-" + id + ".pack");
                String prefix = "/games/" + id + "/";
                if (path.equals(game.getString("module")) && method.equals("GET")) {
                    byte[] bytes = installed(file, game);
                    if (bytes == null) break;
                    return response("application/javascript", new GZIPInputStream(new ByteArrayInputStream(bytes)));
                }
                if (!path.startsWith(prefix)) continue;
                if (method.equals("POST") && path.equals(prefix + "install")) {
                    if (installed(file, game) == null) install(file, game);
                } else if (method.equals("POST") && path.equals(prefix + "remove")) {
                    Files.deleteIfExists(file.toPath());
                } else if (!method.equals("GET") || !path.equals(prefix + "status")) break;
                String json = new JSONObject().put("installed", installed(file, game) != null)
                    .put("bytes", game.getInt("bytes")).toString();
                return response("application/json", new ByteArrayInputStream(json.getBytes(StandardCharsets.UTF_8)));
            }
        } catch (IOException | JSONException failure) {
            return new WebResourceResponse("text/plain", "UTF-8", 503, "Unavailable", null, null);
        }
        return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found", null, null);
    }
}
