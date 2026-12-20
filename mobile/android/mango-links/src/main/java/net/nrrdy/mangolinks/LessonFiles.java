package net.nrrdy.mangolinks;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;
import java.io.BufferedOutputStream;
import java.io.DataInputStream;
import java.io.File;
import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.security.GeneralSecurityException;
import java.util.HashMap;
import java.util.HashSet;
import java.util.zip.ZipEntry;
import java.util.zip.ZipFile;
import java.util.zip.ZipOutputStream;

/** A verified grade index and a plan for rebuilding the offline copy.
 * Files are always data. No server-supplied path is opened on the filesystem. */
final class LessonFiles {
    static final String MEDIA = "(?:packs/media|audio/helpers)/(?:[a-z0-9-]+/)+[a-z0-9-]+[.](?:svg|mp3)";
    static final String INDEX = "index.json";
    private static final String UNIT = "units/[a-z0-9-]+[.]json";
    private static final int MAX_FILE = 8 * 1024 * 1024;
    private final byte[] source;
    private final JSONArray files;
    private final JSONObject index;
    private final HashMap<String, byte[]> legacyUnits = new HashMap<>();
    final JSONArray missing = new JSONArray();
    int bytes, added, changed;
    final JSONArray titles = new JSONArray();

    static String hash(byte[] data) throws GeneralSecurityException {
        return GamePacks.digest(data);
    }

    static byte[] entry(ZipFile zip, String name) throws IOException {
        ZipEntry item = zip.getEntry(name);
        if (item == null || item.getSize() < 1 || item.getSize() > MAX_FILE) throw new IOException("Missing file");
        try (InputStream in = zip.getInputStream(item)) { return GamePacks.read(in, (int)item.getSize()); }
    }

    private static JSONObject object(byte[] raw) throws JSONException {
        return new JSONObject(new String(raw, StandardCharsets.UTF_8));
    }

    private static JSONArray legacy(ZipFile zip) throws IOException, JSONException {
        return new JSONArray(new String(entry(zip, "lessons.json"), StandardCharsets.UTF_8));
    }

    LessonFiles(byte[] raw, JSONObject grade, ZipFile saved) throws IOException, JSONException, GeneralSecurityException {
        source = raw;
        if (!hash(raw).equals(grade.getString("sha256"))) throw new IOException("Stale manifest");
        index = object(raw);
        String id = grade.getString("id");
        files = index.getJSONArray("files");
        if (!id.equals(index.getString("id")) || index.getInt("format") != 2 ||
            index.getJSONArray("skills").length() != grade.getInt("count") || files.length() > 10000)
            throw new IOException("Wrong manifest");

        // 1.3 held every unit inside one JSON array. Split that array locally
        // when the first update arrives, retaining all unchanged media.
        if (saved != null && saved.getEntry(INDEX) == null) {
            JSONArray packs = legacy(saved);
            for (int i = 0; i < packs.length(); i++) {
                JSONObject units = packs.getJSONObject(i).getJSONObject("lessons");
                java.util.Iterator<String> keys = units.keys();
                while (keys.hasNext()) {
                    String key = keys.next();
                    String json = units.getJSONObject(key).toString().replace("\\/","/");
                    legacyUnits.put(unit(key), json.getBytes(StandardCharsets.UTF_8));
                }
            }
        }
        long total = 0;
        HashSet<String> paths = new HashSet<>(), updated = new HashSet<>();
        for (int i = 0; i < files.length(); i++) {
            JSONObject f = files.getJSONObject(i);
            String path = f.getString("path");
            int size = f.getInt("bytes");
            boolean lesson = path.matches(UNIT);
            if ((!lesson && !path.matches(MEDIA)) || !paths.add(path) || !f.getString("sha256").matches("[a-f0-9]{64}")
                || size < 1 || size > MAX_FILE || (total += size) > grade.getInt("bytes"))
                throw new IOException("Invalid file");
            boolean have = saved != null && (legacyUnits.containsKey(path) || saved.getEntry(path) != null);
            if (have) {
                try { if (valid(f, local(saved, path))) continue; }
                catch (IOException ignored) { /* Replace this unreadable file. */ }
            }
            missing.put(i);
            bytes += size;
            if (lesson) { updated.add(path); if (have) changed++; else added++; }
        }
        if (total != grade.getInt("bytes")) throw new IOException("Incomplete index");
        HashSet<String> engines = new HashSet<>();
        JSONArray allowed = grade.getJSONArray("engines");
        for (int i = 0; i < allowed.length(); i++) engines.add(allowed.getString(i));
        HashMap<String, String> owners = new HashMap<>();
        JSONArray skills = index.getJSONArray("skills");
        for (int i = 0; i < skills.length(); i++) {
            JSONObject skill = skills.getJSONObject(i);
            String key = skill.getString("id");
            if (!id.equals(skill.getString("stage")) || !paths.remove(unit(key)) ||
                !skill.getString("subject").matches("math|fil|read|sci") || skill.getString("title").isEmpty() ||
                !engines.contains(skill.getString("lesson"))) throw new IOException("Invalid unit");
            skill.getString("sub");
            if (updated.contains(unit(key))) {
                JSONArray fil = skill.optJSONArray("fil");
                titles.put(new JSONObject().put("en", skill.getString("title"))
                    .put("fil", fil == null ? skill.getString("title") : fil.getString(0)));
            }
            owners.put(key, skill.getString("pack"));
        }
        JSONArray packs = index.getJSONArray("packs");
        HashSet<String> seen = new HashSet<>();
        for (int i = 0; i < packs.length(); i++) {
            JSONObject pack = packs.getJSONObject(i);
            String name = pack.getString("id");
            JSONArray keys = pack.getJSONArray("skills");
            if (!seen.add(name) || !name.matches("[a-z0-9-]+") || !id.replaceFirst("^g","").equals(pack.getString("grade"))
                || keys.length() == 0 || pack.getInt("week") < 1) throw new IOException("Invalid pack");
            for (int j = 0; j < keys.length(); j++)
                if (!name.equals(owners.remove(keys.getString(j)))) throw new IOException("Wrong pack");
        }
        if (!owners.isEmpty()) throw new IOException("Missing pack");
        for (String path : paths) if (!path.matches(MEDIA)) throw new IOException("Extra unit");
    }

    private static String unit(String key) { return "units/" + key + ".json"; }

    private byte[] local(ZipFile zip, String path) throws IOException {
        return legacyUnits.containsKey(path) ? legacyUnits.get(path) : entry(zip, path);
    }

    private static boolean valid(JSONObject f, byte[] data) throws JSONException, GeneralSecurityException {
        return data.length == f.getInt("bytes") && hash(data).equals(f.getString("sha256"));
    }

    private static void put(ZipOutputStream zip, String path, byte[] data) throws IOException {
        zip.putNextEntry(new ZipEntry(path));
        zip.write(data);
        zip.closeEntry();
    }

    // Only missing files come from the network. Construct a replacement next
    // to the old ZIP, and never expose any partial or unverified download.
    void write(File temp, ZipFile saved, InputStream body) throws IOException, JSONException, GeneralSecurityException {
        DataInputStream input = new DataInputStream(body);
        try (ZipOutputStream out = new ZipOutputStream(new BufferedOutputStream(Files.newOutputStream(temp.toPath())))) {
            out.setLevel(1);
            put(out, INDEX, source);
            int next = 0;
            for (int i = 0; i < files.length(); i++) {
                JSONObject f = files.getJSONObject(i);
                String path = f.getString("path");
                byte[] data;
                if (missing.optInt(next, -1) == i) {
                    data = new byte[f.getInt("bytes")];
                    input.readFully(data);
                    next++;
                } else data = local(saved, path);
                if (!valid(f, data)) throw new IOException("Damaged download");
                if (path.startsWith("units/")) object(data);
                put(out, path, data);
            }
            if (input.read() != -1) throw new IOException("Extra data");
        }
    }

    static JSONObject lessons(ZipFile zip) throws IOException, JSONException {
        if (zip.getEntry(INDEX) == null) return new JSONObject().put("packs", legacy(zip));
        JSONObject index = object(entry(zip, INDEX));
        JSONArray packs = index.getJSONArray("packs");
        for (int i = 0; i < packs.length(); i++) {
            JSONObject pack = packs.getJSONObject(i), lessons = new JSONObject();
            JSONArray keys = pack.getJSONArray("skills");
            for (int j = 0; j < keys.length(); j++) {
                String key = keys.getString(j);
                lessons.put(key, object(entry(zip, unit(key))));
            }
            pack.put("lessons", lessons).put("assets", new JSONArray());
        }
        return new JSONObject().put("packs", packs).put("skills", index.getJSONArray("skills"));
    }
}
