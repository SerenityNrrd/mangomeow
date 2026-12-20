package net.nrrdy.mangolinks;

import android.content.Context;
import android.webkit.WebResourceResponse;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;
import java.io.File;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.StandardCopyOption;
import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.util.Base64;
import java.util.HashSet;
import java.util.zip.ZipEntry;
import java.util.zip.ZipFile;
import javax.net.ssl.HttpsURLConnection;

/** Data-only downloads. Grade content is never extracted, run as code, or
 * used as an address. Only a lesson index and requested media can be read. */
final class GradePacks {
    private static final String BASE = "https://meow.nrrdy.net/downloads/grades/";
    private static final String STAGE = "(?:prek[12]|k|g[1-9]|g1[0-2])";
    private static final int MAX_ARCHIVE = 64 * 1024 * 1024;
    private final Context context;
    private volatile JSONArray current;
    private final Object changes = new Object();

    GradePacks(Context context) { this.context = context.getApplicationContext(); }

    private File file(String stage) {
        return new File(context.getNoBackupFilesDir(), "mm-grade-" + stage + ".zip");
    }

    private static JSONArray parse(byte[] bytes) throws IOException, JSONException {
        JSONObject index = new JSONObject(new String(bytes, StandardCharsets.UTF_8));
        JSONArray entries = index.getJSONArray("grades");
        if (index.getInt("format") != 1 || entries.length() != 15) throw new IOException("Unsupported catalog");
        HashSet<String> seen = new HashSet<>();
        for (int i = 0; i < entries.length(); i++) {
            JSONObject row = entries.getJSONObject(i);
            String id = row.getString("id");
            int size = row.getInt("bytes");
            if (!id.matches(STAGE) || !seen.add(id) || size < 1 || size > MAX_ARCHIVE ||
                !row.getString("sha256").matches("[a-f0-9]{64}") || row.getInt("count") < 1 ||
                row.getJSONArray("weeks").length() < 1) throw new IOException("Invalid grade");
        }
        return entries;
    }

    private synchronized JSONArray catalog() throws IOException, JSONException {
        if (current == null) current = parse(GamePacks.bounded(context.getAssets().open("mango-links/grades.json")));
        return current;
    }

    private void refresh() throws IOException, JSONException {
        HttpsURLConnection conn = GamePacks.connection(BASE + "catalog.json", 0);
        try {
            if (conn.getResponseCode() != 200) throw new IOException("Catalog offline");
            JSONArray latest = parse(GamePacks.bounded(conn.getInputStream()));
            synchronized (this) { current = latest; }
        } finally { conn.disconnect(); }
    }

    private static String hash(File file) throws IOException, GeneralSecurityException {
        MessageDigest digest = MessageDigest.getInstance("SHA-256");
        try (InputStream input = Files.newInputStream(file.toPath())) {
            byte[] buf = new byte[65536];
            for (int n; (n = input.read(buf)) >= 0;) digest.update(buf, 0, n);
        }
        StringBuilder hex = new StringBuilder();
        for (byte b : digest.digest()) {
            hex.append(Character.forDigit((b & 255) >>> 4, 16));
            hex.append(Character.forDigit(b & 15, 16));
        }
        return hex.toString();
    }

    private JSONObject listing() throws IOException, JSONException, GeneralSecurityException {
        JSONArray entries = catalog(), list = new JSONArray();
        for (int i = 0; i < entries.length(); i++) {
            JSONObject entry = new JSONObject(entries.getJSONObject(i).toString());
            File stored = file(entry.getString("id"));
            entry.put("saved", stored.isFile());
            entry.put("update", stored.isFile() && !entry.getString("sha256").equals(hash(stored)));
            list.put(entry);
        }
        return new JSONObject().put("grades", list);
    }

    private static byte[] entry(ZipFile zip, String name) throws IOException {
        ZipEntry item = zip.getEntry(name);
        if (item == null || item.getSize() < 1 || item.getSize() > 8 * 1024 * 1024)
            throw new IOException("Missing lesson resource");
        try (InputStream input = zip.getInputStream(item)) {
            return GamePacks.read(input, (int)item.getSize());
        }
    }

    private static JSONArray lessons(ZipFile zip, String stage) throws IOException, JSONException {
        JSONArray packs = new JSONArray(new String(entry(zip, "lessons.json"), StandardCharsets.UTF_8));
        String grade = stage.startsWith("g") ? stage.substring(1) : stage;
        if (packs.length() == 0) throw new IOException("Empty grade");
        for (int i = 0; i < packs.length(); i++) {
            JSONObject pack = packs.getJSONObject(i);
            if (!grade.equals(pack.getString("grade"))) throw new IOException("Wrong grade");
            pack.getJSONObject("lessons");
            pack.getJSONArray("skills");
            JSONArray paths = pack.getJSONArray("assets");
            for (int j = 0; j < paths.length(); j++) {
                String path = paths.getString(j);
                if (!path.startsWith("/packs/media/") || zip.getEntry(path.substring(1)) == null)
                    throw new IOException("Incomplete lesson");
            }
        }
        return packs;
    }

    private void install(JSONObject grade) throws IOException, JSONException, GeneralSecurityException {
        final String id = grade.getString("id"), expected = grade.getString("sha256");
        int size = grade.getInt("bytes");
        File folder = context.getNoBackupFilesDir();
        if (folder.getUsableSpace() < size + 1024 * 1024) throw new IOException("Low storage");
        File temp = File.createTempFile("mm-school", ".tmp", folder);
        try {
            HttpsURLConnection conn = GamePacks.connection(BASE + id + "-" + expected.substring(0, 20) + ".zip", size);
            try {
                if (conn.getResponseCode() != 200) throw new IOException("Grade offline");
                try (InputStream in = conn.getInputStream(); OutputStream out = Files.newOutputStream(temp.toPath())) {
                    byte[] buf = new byte[65536];
                    int total = 0;
                    for (int n; (n = in.read(buf)) >= 0;) {
                        total += n;
                        if (total > size) throw new IOException("Too much data");
                        out.write(buf, 0, n);
                    }
                    if (total != size) throw new IOException("Interrupted");
                }
            } finally { conn.disconnect(); }
            if (!hash(temp).equals(expected)) throw new IOException("Corrupt grade");
            try (ZipFile zip = new ZipFile(temp)) { lessons(zip, id); }
            Files.move(temp.toPath(), file(id).toPath(), StandardCopyOption.ATOMIC_MOVE, StandardCopyOption.REPLACE_EXISTING);
        } finally { temp.delete(); }
    }

    WebResourceResponse handle(String path, String method) {
        try {
            boolean get = method.equals("GET"), post = method.equals("POST");
            if (get && path.equals("/school/catalog")) return GamePacks.json(listing());
            if (post && path.equals("/school/refresh")) {
                refresh();
                return GamePacks.json(listing());
            }
            String[] parts = path.split("/", 4);
            if (parts.length == 4 && parts[2].matches(STAGE)) {
                String stage = parts[2], action = parts[3];
                if (get) {
                    try (ZipFile zip = new ZipFile(file(stage))) {
                        if (action.equals("lessons"))
                            return GamePacks.json(new JSONObject().put("packs", lessons(zip, stage)));
                        if (action.matches("(?:packs/media|audio/helpers)/(?:[a-z0-9-]+/)+[a-z0-9-]+[.](?:svg|mp3)"))
                            return GamePacks.json(new JSONObject().put("value", Base64.getEncoder().encodeToString(entry(zip, action))));
                    }
                }
                if (post) synchronized (changes) {
                    if (action.equals("remove")) {
                        Files.deleteIfExists(file(stage).toPath());
                        return GamePacks.json(listing());
                    }
                    JSONArray grades = catalog();
                    for (int i = 0; i < grades.length(); i++) {
                        JSONObject grade = grades.getJSONObject(i);
                        if (stage.equals(grade.getString("id")) && action.equals("install/" + grade.getString("sha256"))) {
                            install(grade);
                            return GamePacks.json(listing());
                        }
                    }
                }
            }
        } catch (IOException | JSONException | GeneralSecurityException | IllegalArgumentException failure) {
            return new WebResourceResponse("text/plain", "UTF-8", 503, "Unavailable", null, null);
        }
        return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found", null, null);
    }
}
