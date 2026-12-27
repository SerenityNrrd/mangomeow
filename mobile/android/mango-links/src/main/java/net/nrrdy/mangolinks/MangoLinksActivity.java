package net.nrrdy.mangolinks;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.Intent;
import android.content.ActivityNotFoundException;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.widget.FrameLayout;
import java.io.IOException;
import java.util.Collections;

/** MangoMeow lessons and games. Launch from a foreground activity with open(activity). */
public final class MangoLinksActivity extends Activity {
    private static final String HOST = "mango-links.invalid";
    private WebView view;
    private ProgressApi progress;

    public static void open(Activity activity) {
        activity.startActivity(new Intent(activity, MangoLinksActivity.class));
    }

    @SuppressLint("SetJavaScriptEnabled")
    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        view = new WebView(this);
        WebSettings settings = view.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setBlockNetworkLoads(true);
        settings.setSupportZoom(true);
        settings.setBuiltInZoomControls(true);
        settings.setDisplayZoomControls(false);
        progress = new ProgressApi(view);
        view.addJavascriptInterface(progress, "MangoProgress");
        view.setWebViewClient(new LocalGame());
        // WebView scrolls its own content. Keep the safe area on its parent.
        FrameLayout frame = new FrameLayout(this);
        frame.setBackgroundColor(0xff123f40);
        frame.addView(view);
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            frame.setOnApplyWindowInsetsListener((v, insets) -> {
                android.graphics.Insets edges = insets.getInsets(
                    WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
                v.setPadding(edges.left, edges.top, edges.right, edges.bottom);
                return WindowInsets.CONSUMED;
            });
        }
        setContentView(frame);
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().getInsetsController().setSystemBarsAppearance(0,
                WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS |
                WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS);
        }
        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                android.window.OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::handleBack);
        }
        view.loadUrl("https://" + HOST + "/index.html");
    }

    @Override public void onBackPressed() { handleBack(); }

    private void handleBack() {
        if (view == null) return;
        view.evaluateJavascript("window.dispatchEvent(new Event('mango-back',{cancelable:true}))", unhandled -> {
            if (view == null || "false".equals(unhandled)) return;
            if (view.canGoBack()) view.goBack(); else finish();
        });
    }

    @Override protected void onDestroy() {
        if (view != null) {
            ((android.view.ViewGroup) view.getParent()).removeView(view);
            progress.close();
            view.removeJavascriptInterface("MangoProgress");
            view.destroy();
            view = null;
        }
        super.onDestroy();
    }

    private final class LocalGame extends WebViewClient {
        private final GradePacks grades = new GradePacks(MangoLinksActivity.this);
        private final GamePacks games = new GamePacks(MangoLinksActivity.this);

        @Override public boolean shouldOverrideUrlLoading(WebView web, WebResourceRequest request) {
            Uri url = request.getUrl();
            if (request.isForMainFrame() && request.hasGesture() && "https".equals(url.getScheme())
                && (("www.youtube.com".equals(url.getAuthority()) && "/@mangomeowph".equals(url.getPath())
                    && url.getQuery() == null && url.getFragment() == null)
                || ("mangomeowph.com".equals(url.getAuthority()) && url.getPath() != null
                && url.getPath().matches("/(?:privacy|grades|curriculum|teacher|resources|families|learn|games/mango-links|classroom|signin|worksheet|plan)")))) {
                try { startActivity(new Intent(Intent.ACTION_VIEW, url)); }
                catch (ActivityNotFoundException unavailable) {
                    android.widget.Toast.makeText(MangoLinksActivity.this, "A web browser is needed.", android.widget.Toast.LENGTH_SHORT).show();
                }
                return true;
            }
            return !("https".equals(url.getScheme()) && HOST.equals(url.getAuthority())
                && "/index.html".equals(url.getPath()) && request.isForMainFrame());
        }

        @Override public WebResourceResponse shouldInterceptRequest(WebView web, WebResourceRequest request) {
            Uri uri = request.getUrl();
            String path = uri.getPath();
            if (!"https".equals(uri.getScheme()) || !HOST.equals(uri.getAuthority()) || path == null)
                return new WebResourceResponse("text/plain", "UTF-8", 403, "Forbidden", null, null);
            // Serve individual bundled recordings without loading the whole library into JS.
            if (path.matches("/bisaya/[a-f0-9]{20}[.]mp3")) {
                try {
                    return new WebResourceResponse("audio/mpeg", null, 200, "OK",
                        Collections.singletonMap("Cache-Control", "no-store"),
                        getAssets().open("mango-links" + path));
                } catch (IOException ignored) {
                    return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found", null, null);
                }
            }
            if (path.startsWith("/school/")) return grades.handle(path, request.getMethod());
            if (path.startsWith("/games/")) return games.handle(path, request.getMethod());
            if (path.matches("/(index[.]html|icon[.]svg|(assets|type)/[A-Za-z0-9_-]+[.](js|css|woff2|svg))")) {
                String mime = path.endsWith(".js") ? "application/javascript" :
                    path.endsWith(".css") ? "text/css" : path.endsWith(".woff2") ? "font/woff2" :
                    path.endsWith(".svg") ? "image/svg+xml" : "text/html";
                try {
                    return new WebResourceResponse(mime, path.endsWith(".woff2") ? null : "UTF-8",
                        200, "OK", Collections.singletonMap("Cache-Control", "no-store"),
                        getAssets().open("mango-links" + path));
                } catch (IOException ignored) { return games.handle(path, request.getMethod()); }
            }
            return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found", null, null);
        }
    }
}
