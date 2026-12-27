package net.nrrdy.mangolinks;

import android.content.Context;
import android.webkit.WebResourceResponse;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.DataInputStream;
import java.io.File;
import java.io.IOException;
import java.io.InputStream;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.StandardCopyOption;
import java.security.GeneralSecurityException;
import java.security.KeyFactory;
import java.security.MessageDigest;
import java.security.Signature;
import java.security.spec.X509EncodedKeySpec;
import java.util.Base64;
import java.util.Collections;
import java.util.HashSet;
import java.util.zip.GZIPInputStream;
import javax.net.ssl.HttpsURLConnection;

/** The WebView stays offline. Only signed listings from the publisher can
 * authorize additional game modules. Neither a URL nor a key comes from a game. */
final class GamePacks {
    private static final String BASE = "https://mangomeowph.com/downloads/games/";
    private static final int MAX_CATALOG = 256 * 1024;
    private final Context context;
    private final File cached;
    private volatile JSONObject current;

    GamePacks(Context context) {
        this.context = context.getApplicationContext();
        cached = new File(context.getNoBackupFilesDir(), "mm-library-v1.json");
    }

    private static WebResourceResponse response(String type, InputStream input) {
        return new WebResourceResponse(type, "UTF-8", 200, "OK",
            Collections.singletonMap("Cache-Control", "no-store"), input);
    }

    static WebResourceResponse json(JSONObject data) {
        return response("application/json", new ByteArrayInputStream(data.toString().getBytes(StandardCharsets.UTF_8)));
    }

    static byte[] read(InputStream in, int size) throws IOException {
        byte[] bytes = new byte[size];
        new DataInputStream(in).readFully(bytes);
        if (in.read() != -1) throw new IOException("Unexpected size");
        return bytes;
    }

    static byte[] bounded(InputStream input) throws IOException {
        try (InputStream in = input; ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            byte[] buffer = new byte[8192];
            for (int n; (n = in.read(buffer)) != -1;) {
                if (out.size() + n > MAX_CATALOG) throw new IOException("Catalog too large");
                out.write(buffer, 0, n);
            }
            return out.toByteArray();
        }
    }

    static String digest(byte[] bytes) throws GeneralSecurityException {
        return hex(MessageDigest.getInstance("SHA-256").digest(bytes));
    }

    static String hex(byte[] digest) {
        StringBuilder hex = new StringBuilder();
        for (byte b : digest) {
            hex.append(Character.forDigit((b & 255) >>> 4, 16)).append(Character.forDigit(b & 15, 16));
        }
        return hex.toString();
    }

    private JSONObject verified(byte[] data) throws IOException, JSONException, GeneralSecurityException {
        JSONObject envelope = new JSONObject(new String(data, StandardCharsets.UTF_8));
        byte[] payload = Base64.getDecoder().decode(envelope.getString("payload"));
        Signature check = Signature.getInstance("SHA256withECDSA");
        byte[] key = bounded(context.getAssets().open("mango-links/games-public.der"));
        check.initVerify(KeyFactory.getInstance("EC").generatePublic(new X509EncodedKeySpec(key)));
        check.update(payload);
        if (!check.verify(Base64.getDecoder().decode(envelope.getString("signature"))))
            throw new IOException("Unknown catalog");
        JSONObject catalog = new JSONObject(new String(payload, StandardCharsets.UTF_8));
        int revision = catalog.getInt("revision");
        if (catalog.getInt("format") != 1 || revision < 1) throw new IOException("Incompatible catalog");
        JSONArray games = catalog.getJSONArray("games");
        HashSet<String> ids = new HashSet<>();
        for (int n = 0; n < games.length(); n++) {
            JSONObject game = games.getJSONObject(n);
            String id = game.getString("id");
            if (!id.matches("[a-z][a-z0-9-]{0,31}") || id.matches("all|links|learn|grades|catalog|refresh") ||
                !ids.add(id) || game.getInt("added") < 1 || game.getInt("added") > revision)
                throw new IOException("Invalid game entry");
            for (String field : new String[]{"title", "en", "fil"}) {
                if (game.getString(field).trim().isEmpty()) throw new IOException("Missing label");
            }
            JSONArray versions = game.getJSONArray("versions");
            if (versions.length() < 1) throw new IOException("Missing game file");
            for (int v = 0; v < versions.length(); v++) {
                JSONObject version = versions.getJSONObject(v);
                if (!version.getString("sha256").matches("[a-f0-9]{64}") ||
                    version.getInt("bytes") < 1 || version.getInt("bytes") > 16 * 1024 * 1024)
                    throw new IOException("Invalid game metadata");
            }
        }
        return catalog;
    }

    private synchronized JSONObject catalog() throws IOException, JSONException, GeneralSecurityException {
        if (current == null) {
            JSONObject chosen = verified(bounded(context.getAssets().open("mango-links/games.json")));
            if (cached.isFile()) try {
                JSONObject saved = verified(bounded(Files.newInputStream(cached.toPath())));
                if (saved.getInt("revision") > chosen.getInt("revision")) chosen = saved;
            } catch (IOException | JSONException | GeneralSecurityException | IllegalArgumentException ignored) {
                // A damaged local index must not prevent the bundled games from starting.
            }
            current = chosen;
        }
        return current;
    }

    private static void replace(File file, byte[] data) throws IOException {
        File temp = File.createTempFile("mm-game", ".tmp", file.getParentFile());
        try {
            Files.write(temp.toPath(), data);
            Files.move(temp.toPath(), file.toPath(), StandardCopyOption.ATOMIC_MOVE, StandardCopyOption.REPLACE_EXISTING);
        } finally {
            temp.delete();
        }
    }

    static HttpsURLConnection connection(String url, int size) throws IOException {
        return connection(url, size, null);
    }

    static HttpsURLConnection connection(String url, int size, android.net.Network network) throws IOException {
        URL target = new URL(url);
        HttpsURLConnection connection = (HttpsURLConnection) (network == null ? target.openConnection() : network.openConnection(target));
        connection.setConnectTimeout(size == 0 ? 5000 : 15000);
        connection.setReadTimeout(size == 0 ? 7000 : 25000);
        connection.setRequestProperty("User-Agent", "MangoMeow/1.11 (Android)");
        connection.setRequestProperty("Accept-Encoding", "identity");
        connection.setInstanceFollowRedirects(false);
        connection.setUseCaches(false);
        return connection;
    }

    private static byte[] fetch(String name, int size) throws IOException {
        HttpsURLConnection connection = connection(BASE + name, size);
        try {
            if (connection.getResponseCode() != 200) throw new IOException("Download unavailable");
            try (InputStream in = connection.getInputStream()) {
                return size == 0 ? bounded(in) : read(in, size);
            }
        } finally {
            connection.disconnect();
        }
    }

    private JSONObject refresh() throws IOException, JSONException, GeneralSecurityException {
        byte[] data = fetch("catalog.json", 0);
        JSONObject update = verified(data);
        // Never hold the local catalog lock over a network request.
        synchronized (this) {
            if (update.getInt("revision") > catalog().getInt("revision")) {
                replace(cached, data);
                current = update;
            }
            return current;
        }
    }

    private File file(String id) {
        return new File(context.getNoBackupFilesDir(), "mm-game-" + id + ".pack");
    }

    private static String stem(String id, JSONObject version) throws JSONException {
        return id + "-" + version.getString("sha256").substring(0, 20);
    }

    private static byte[] installed(File file) throws IOException {
        if (!file.isFile() || file.length() > 16 * 1024 * 1024) return null;
        try (InputStream in = Files.newInputStream(file.toPath())) {
            return read(in, (int) file.length());
        }
    }

    private JSONObject listing(JSONObject catalog) throws IOException, JSONException, GeneralSecurityException {
        JSONArray games = catalog.getJSONArray("games"), entries = new JSONArray();
        for (int i = 0; i < games.length(); i++) {
            JSONObject game = games.getJSONObject(i);
            String id = game.getString("id");
            JSONArray versions = game.getJSONArray("versions");
            JSONObject latest = versions.getJSONObject(versions.length() - 1);
            JSONObject entry = new JSONObject().put("id", id).put("title", game.getString("title"))
                .put("en", game.getString("en")).put("fil", game.getString("fil")).put("added", game.getInt("added"))
                .put("bytes", latest.getInt("bytes")).put("target", stem(id, latest));
            byte[] bytes = installed(file(id));
            if (bytes != null) {
                String hash = digest(bytes);
                for (int j = 0; j < versions.length(); j++) {
                    JSONObject version = versions.getJSONObject(j);
                    if (version.getString("sha256").equals(hash) && version.getInt("bytes") == bytes.length)
                        entry.put("installed", stem(id, version));
                }
            }
            entries.put(entry);
        }
        return new JSONObject().put("revision", catalog.getInt("revision")).put("games", entries);
    }

    // WebView dispatches resource requests off the UI thread. A versioned
    // import cannot silently switch modules during a background refresh.
    WebResourceResponse handle(String path, String method) {
        try {
            if (method.equals("GET") && path.equals("/games/catalog")) return json(listing(catalog()));
            if (method.equals("POST") && path.equals("/games/refresh")) return json(listing(refresh()));
            JSONArray games = catalog().getJSONArray("games");
            for (int i = 0; i < games.length(); i++) {
                JSONObject game = games.getJSONObject(i);
                String id = game.getString("id");
                File file = file(id);
                JSONArray versions = game.getJSONArray("versions");
                JSONObject latest = versions.getJSONObject(versions.length() - 1);
                if (method.equals("POST") && path.equals("/games/" + id + "/remove")) {
                    Files.deleteIfExists(file.toPath());
                    return json(new JSONObject());
                }
                if (method.equals("POST") && path.equals("/games/" + id + "/install/" + stem(id, latest))) {
                    byte[] bytes = fetch(stem(id, latest) + ".pack", latest.getInt("bytes"));
                    if (!digest(bytes).equals(latest.getString("sha256"))) throw new IOException("Corrupt file");
                    replace(file, bytes);
                    return json(new JSONObject());
                }
                if (!method.equals("GET") || !path.startsWith("/assets/" + id + "-")) continue;
                for (int j = 0; j < versions.length(); j++) {
                    JSONObject version = versions.getJSONObject(j);
                    if (!path.equals("/assets/" + stem(id, version) + ".js")) continue;
                    byte[] bytes = installed(file);
                    if (bytes == null || bytes.length != version.getInt("bytes") ||
                        !digest(bytes).equals(version.getString("sha256"))) break;
                    return response("application/javascript", new GZIPInputStream(new ByteArrayInputStream(bytes)));
                }
            }
        } catch (IOException | JSONException | GeneralSecurityException | IllegalArgumentException failure) {
            return new WebResourceResponse("text/plain", "UTF-8", 503, "Unavailable", null, null);
        }
        return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found", null, null);
    }
}
