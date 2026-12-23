package net.nrrdy.mangolinks;

import android.content.Context;
import android.net.ConnectivityManager;
import android.net.Network;
import android.net.NetworkCapabilities;
import android.webkit.WebResourceResponse;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;
import java.io.BufferedInputStream;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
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
import java.util.concurrent.ConcurrentHashMap;
import java.util.zip.ZipFile;
import javax.net.ssl.HttpsURLConnection;

/** Refresh metadata independently from the signed game catalog. Only selected
 * grades and explicitly enabled updates can request lesson bodies. */
final class GradePacks {
    private static final String BASE = "https://mangomeowph.com/downloads/grades/";
    private static final String STAGE = "(?:prek[12]|k|g[1-9]|g1[0-2])";
    private final Context context;
    private final Object changes = new Object();
    private final HashSet<String> engines = new HashSet<>();
    private final HashSet<String> baseline = new HashSet<>();
    private final ConcurrentHashMap<String, byte[]> indexes = new ConcurrentHashMap<>();
    private volatile JSONArray current;

    GradePacks(Context context) { this.context = context.getApplicationContext(); }

    private File file(String stage) {
        return new File(context.getNoBackupFilesDir(), "mm-grade-" + stage + ".zip");
    }

    private static JSONArray parse(byte[] bytes) throws IOException, JSONException {
        JSONObject index = new JSONObject(new String(bytes, StandardCharsets.UTF_8));
        JSONArray entries = index.getJSONArray("grades");
        if (index.getInt("format") != 2 || entries.length() != 15) throw new IOException("Unsupported catalog");
        HashSet<String> seen = new HashSet<>();
        for (int i = 0; i < entries.length(); i++) {
            JSONObject row = entries.getJSONObject(i);
            String id = row.getString("id");
            int size = row.getInt("bytes");
            if (!id.matches(STAGE) || !seen.add(id) || size < 1 || size > 256 * 1024 * 1024 ||
                !row.getString("sha256").matches("[a-f0-9]{64}") || row.getInt("count") < 1 ||
                row.getJSONArray("engines").length() < 1 || row.getJSONArray("weeks").length() < 1)
                throw new IOException("Invalid grade");
        }
        return entries;
    }

    private synchronized JSONArray catalog() throws IOException, JSONException {
        if (current == null) {
            JSONArray bundled = parse(GamePacks.bounded(context.getAssets().open("mango-links/grades.json")));
            for (int i = 0; i < bundled.length(); i++) {
                JSONObject row = bundled.getJSONObject(i);
                baseline.add(row.getString("sha256"));
                JSONArray types = row.getJSONArray("engines");
                for (int j = 0; j < types.length(); j++) engines.add(types.getString(j));
            }
            current = bundled;
        }
        return current;
    }

    private boolean supported(JSONObject grade) throws JSONException {
        JSONArray types = grade.getJSONArray("engines");
        for (int j = 0; j < types.length(); j++) if (!engines.contains(types.getString(j))) return false;
        return true;
    }

    private void refresh() throws IOException, JSONException {
        catalog();
        HttpsURLConnection conn = GamePacks.connection(BASE + "lessons.json", 0);
        try {
            if (conn.getResponseCode() != 200) throw new IOException("Catalog offline");
            JSONArray latest = parse(GamePacks.bounded(conn.getInputStream()));
            HashSet<String> versions = new HashSet<>();
            for (int i = 0; i < latest.length(); i++) versions.add(latest.getJSONObject(i).getString("sha256"));
            indexes.keySet().retainAll(versions);
            current = latest;
        } finally { conn.disconnect(); }
    }

    private byte[] manifest(JSONObject grade, Network network) throws IOException, JSONException, GeneralSecurityException {
        String hash = grade.getString("sha256");
        byte[] cached = indexes.get(hash);
        if (cached != null) return cached;
        HttpsURLConnection conn = GamePacks.connection(BASE + grade.getString("id") + "-" + hash + ".json", 0, network);
        try {
            if (conn.getResponseCode() != 200) throw new IOException("Index unavailable");
            try (InputStream in = conn.getInputStream(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
                byte[] buf = new byte[16384];
                for (int n; (n = in.read(buf)) >= 0;) {
                    if (out.size() + n > 2097152) throw new IOException("Oversize index");
                    out.write(buf, 0, n);
                }
                byte[] source = out.toByteArray();
                if (!LessonFiles.hash(source).equals(hash)) throw new IOException("Wrong index");
                indexes.put(hash, source);
                return source;
            }
        } finally { conn.disconnect(); }
    }

    private boolean matches(ZipFile zip, JSONObject grade) throws IOException, JSONException, GeneralSecurityException {
        String revision = grade.getString("sha256");
        if (zip.getEntry(LessonFiles.INDEX) != null)
            return revision.equals(LessonFiles.hash(LessonFiles.entry(zip, LessonFiles.INDEX)));
        // An untouched 1.3 grade already contains all the baseline lessons.
        if (!baseline.contains(revision)) return false;
        MessageDigest digest = MessageDigest.getInstance("SHA-256");
        try (InputStream input = Files.newInputStream(file(grade.getString("id")).toPath())) {
            byte[] buf = new byte[65536];
            for (int n; (n = input.read(buf)) >= 0;) digest.update(buf, 0, n);
        }
        return GamePacks.hex(digest.digest()).equals(grade.getString("legacy"));
    }

    private JSONObject listing(boolean online) throws IOException, JSONException, GeneralSecurityException {
        JSONArray entries = catalog(), list = new JSONArray();
        for (int i = 0; i < entries.length(); i++) {
            JSONObject grade = new JSONObject(entries.getJSONObject(i).toString());
            File stored = file(grade.getString("id"));
            boolean compatible = supported(grade);
            grade.put("saved", stored.isFile()).put("update", false).put("needsApp", !compatible);
            if (compatible && stored.isFile()) {
                try (ZipFile zip = new ZipFile(stored)) {
                    String revision = grade.getString("sha256");
                    if (!matches(zip, grade) && (online || indexes.containsKey(revision))) {
                        LessonFiles plan = new LessonFiles(manifest(grade, null), grade, zip);
                        grade.put("update", true).put("bytes", plan.bytes)
                            .put("added", plan.added).put("changed", plan.changed).put("titles", plan.titles);
                    }
                } catch (IOException | JSONException failure) {
                    // A failed check for one grade cannot hide the other saved grades.
                    if (online) grade.put("checkFailed", true);
                }
            }
            list.put(grade);
        }
        return new JSONObject().put("grades", list);
    }

    // Pin automatic transfers to this exact network. Losing Wi-Fi must never
    // hand the rest of an automatic download over to the mobile connection.
    private Network wifi() {
        ConnectivityManager cm = context.getSystemService(ConnectivityManager.class);
        Network net = cm.getActiveNetwork();
        NetworkCapabilities caps = net == null ? null : cm.getNetworkCapabilities(net);
        return caps != null && caps.hasTransport(NetworkCapabilities.TRANSPORT_WIFI) &&
            caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_NOT_METERED) &&
            caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_VALIDATED) ? net : null;
    }

    private void download(JSONObject grade, LessonFiles plan, File temp, ZipFile saved, Network network)
        throws IOException, JSONException, GeneralSecurityException {
        if (plan.bytes == 0) {
            plan.write(temp, saved, new ByteArrayInputStream(new byte[0]));
            return;
        }
        String path = "changes/" + grade.getString("id") + "/" + grade.getString("sha256");
        HttpsURLConnection conn = GamePacks.connection(BASE + path, plan.bytes, network);
        try {
            byte[] body = plan.missing.toString().getBytes(StandardCharsets.UTF_8);
            conn.setRequestMethod("POST");
            conn.setDoOutput(true);
            conn.setRequestProperty("Content-Type", "application/json");
            conn.setFixedLengthStreamingMode(body.length);
            try (OutputStream out = conn.getOutputStream()) { out.write(body); }
            if (conn.getResponseCode() != 200) throw new IOException("Grade unavailable");
            try (InputStream in = new BufferedInputStream(conn.getInputStream())) { plan.write(temp, saved, in); }
        } finally { conn.disconnect(); }
    }

    private void install(JSONObject grade, Network network) throws IOException, JSONException, GeneralSecurityException {
        File dest = file(grade.getString("id")), folder = dest.getParentFile();
        if (folder.getUsableSpace() < grade.getInt("bytes") + 4194304L) throw new IOException("Low storage");
        byte[] source = manifest(grade, network);
        File temp = File.createTempFile("mm-school", ".tmp", folder);
        try {
            try (ZipFile saved = dest.isFile() ? new ZipFile(dest) : null) {
                LessonFiles plan = new LessonFiles(source, grade, saved);
                download(grade, plan, temp, saved, network);
            }
            try (ZipFile check = new ZipFile(temp)) { LessonFiles.lessons(check); }
            Files.move(temp.toPath(), dest.toPath(), StandardCopyOption.ATOMIC_MOVE, StandardCopyOption.REPLACE_EXISTING);
        } finally { temp.delete(); }
    }

    WebResourceResponse handle(String path, String method) {
        try {
            boolean get = method.equals("GET"), post = method.equals("POST");
            if (get && path.equals("/school/catalog")) return GamePacks.json(listing(false));
            if (post && path.equals("/school/refresh")) {
                refresh();
                return GamePacks.json(listing(true));
            }
            String[] parts = path.split("/", 4);
            if (parts.length == 4 && parts[2].matches(STAGE)) {
                String stage = parts[2], action = parts[3];
                if (get) {
                    try (ZipFile zip = new ZipFile(file(stage))) {
                        if (action.equals("lessons")) return GamePacks.json(LessonFiles.lessons(zip));
                        if (action.matches(LessonFiles.MEDIA))
                            return GamePacks.json(new JSONObject().put("value", Base64.getEncoder().encodeToString(LessonFiles.entry(zip, action))));
                    }
                }
                if (post) synchronized (changes) {
                    if (action.equals("remove")) {
                        Files.deleteIfExists(file(stage).toPath());
                        return GamePacks.json(listing(false));
                    }
                    JSONArray grades = catalog();
                    for (int i = 0; i < grades.length(); i++) {
                        JSONObject grade = grades.getJSONObject(i);
                        if (!stage.equals(grade.getString("id")) || !supported(grade)) continue;
                        String rev = grade.getString("sha256");
                        boolean automatic = action.equals("wifi/" + rev);
                        if (!automatic && !action.equals("install/" + rev)) continue;
                        Network network = automatic ? wifi() : null;
                        if (automatic && (network == null || !file(stage).isFile()))
                            return GamePacks.json(new JSONObject().put("deferred", true));
                        install(grade, network);
                        return GamePacks.json(listing(false));
                    }
                }
            }
        } catch (IOException | JSONException | GeneralSecurityException | IllegalArgumentException | SecurityException failure) {
            return new WebResourceResponse("text/plain", "UTF-8", 503, "Unavailable", null, null);
        }
        return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found", null, null);
    }
}
