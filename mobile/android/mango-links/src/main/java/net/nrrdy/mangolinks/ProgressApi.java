package net.nrrdy.mangolinks;

import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import org.json.JSONObject;
import java.net.URL;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.concurrent.Executors;
import java.util.concurrent.ExecutorService;
import javax.net.ssl.HttpsURLConnection;
import static java.nio.charset.StandardCharsets.UTF_8;

/** The local WebView still blocks network loads. Only learner operations can
 * cross this bridge. Never pass a remote URL, cookies or credentials to JS. */
final class ProgressApi {
    private final ExecutorService worker = Executors.newSingleThreadExecutor();
    private final WebView view;

    ProgressApi(WebView view) { this.view = view; }
    void close() { worker.shutdownNow(); }

    @JavascriptInterface public void request(String nonce, String path, String method, String body) {
        if (nonce == null || !nonce.matches("[a-f0-9]{24}") || path == null || body == null ||
            body.length() > 524288 || worker.isShutdown()) return;
        if (!("POST".equals(method) && path.matches("/api/(signin|sync|recover|email/status|learners/[a-f0-9]{24}/email)"))
            && !("DELETE".equals(method) && path.matches("/api/learners/[a-f0-9]{24}"))) return;
        worker.execute(() -> {
            HttpsURLConnection connection = null;
            int status = 0;
            String text = "";
            try {
                connection = (HttpsURLConnection) new URL("https://mangomeowph.com" + path).openConnection();
                connection.setInstanceFollowRedirects(false);
                connection.setConnectTimeout(8000);
                connection.setReadTimeout(12000);
                connection.setUseCaches(false);
                connection.setRequestMethod(method);
                connection.setRequestProperty("User-Agent", "MangoMeow/1.11 (Android)");
                connection.setRequestProperty("Accept", "application/json");
                if ("POST".equals(method)) {
                    connection.setDoOutput(true);
                    connection.setRequestProperty("Content-Type", "application/json");
                    try (OutputStream stream = connection.getOutputStream()) { stream.write(body.getBytes(UTF_8)); }
                }
                status = connection.getResponseCode();
                if (status < 300 || status >= 400) {
                    try (InputStream in = status >= 400 ? connection.getErrorStream() : connection.getInputStream()) {
                        ByteArrayOutputStream data = new ByteArrayOutputStream();
                        byte[] bytes = new byte[8192];
                        int n;
                        while (in != null && (n = in.read(bytes)) != -1) {
                            if (data.size() + n > 4194304) throw new java.io.IOException();
                            data.write(bytes, 0, n);
                        }
                        text = data.toString("UTF-8");
                    }
                }
            } catch (Exception unavailable) { status = 0; }
            finally { if (connection != null) connection.disconnect(); }
            String js = "window.dispatchEvent(new CustomEvent('progress-" + nonce
                + "',{detail:[" + status + "," + JSONObject.quote(text) + "]}))";
            view.post(() -> { if (!worker.isShutdown()) view.evaluateJavascript(js, null); });
        });
    }
}
