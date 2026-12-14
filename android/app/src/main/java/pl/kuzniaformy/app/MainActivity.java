package pl.kuzniaformy.app;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.res.AssetFileDescriptor;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import androidx.core.splashscreen.SplashScreen;

import java.io.IOException;
import java.io.InputStream;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;

/**
 * Trening w domu — offline WebView. Pliki strony leżą w assets/www i są serwowane
 * pod stałym adresem https://appassets.androidplatform.net/ (stały origin => localStorage
 * przetrwa aktualizacje). Obsługa nagłówka Range pozwala odtwarzać i zapętlać wideo.
 */
public class MainActivity extends Activity {
    static final String HOST = "appassets.androidplatform.net";
    static final String START = "https://" + HOST + "/index.html";
    private WebView web;
    private AssistantBridge asst;

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        SplashScreen.installSplashScreen(this);
        super.onCreate(savedInstanceState);
        getWindow().setStatusBarColor(Color.parseColor("#0B1626"));
        web = new WebView(this);
        web.setBackgroundColor(Color.parseColor("#0B1626"));
        setContentView(web);

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setCacheMode(WebSettings.LOAD_NO_CACHE);
        s.setTextZoom(100);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setWebChromeClient(new WebChromeClient());
        asst = new AssistantBridge(this, web);
        web.addJavascriptInterface(asst, "AndroidBridge");
        if (getIntent() != null && getIntent().getBooleanExtra(OverlayService.EXTRA_OPEN_CHAT, false)) asst.openChatPending = true;
        if (AssistantBridge.prefs(this).getBoolean("overlay", false) && (Build.VERSION.SDK_INT < 23 || android.provider.Settings.canDrawOverlays(this))) OverlayService.start(this, true);
        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest req) {
                Uri u = req.getUrl();
                if (!HOST.equals(u.getHost())) return null;
                return serve(MainActivity.this, u.getPath(), req.getRequestHeaders());
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest req) {
                Uri u = req.getUrl();
                if (HOST.equals(u.getHost())) return false;
                openExternal(u.toString());
                return true;
            }
        });
        if (savedInstanceState != null) web.restoreState(savedInstanceState);
        else web.loadUrl(START);
    }

    /** Otwiera link w zewnętrznej aplikacji; dla Spotify próbuje kolejno: aplikacja → Sklep Play → przeglądarka. */
    boolean openExternal(String url) {
        for (ExternalLinks.Target t : ExternalLinks.targets(url)) {
            try {
                Intent i = new Intent(Intent.ACTION_VIEW, Uri.parse(t.uri)).addCategory(Intent.CATEGORY_BROWSABLE)
                    .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                if (t.pkg != null) i.setPackage(t.pkg);
                startActivity(i);
                return true;
            } catch (ActivityNotFoundException | SecurityException ignored) { }
        }
        return false;
    }

    static String mime(String path) {
        String p = path.toLowerCase(Locale.ROOT);
        if (p.endsWith(".html")) return "text/html";
        if (p.endsWith(".js")) return "text/javascript";
        if (p.endsWith(".css")) return "text/css";
        if (p.endsWith(".jpg") || p.endsWith(".jpeg")) return "image/jpeg";
        if (p.endsWith(".png")) return "image/png";
        if (p.endsWith(".webp")) return "image/webp";
        if (p.endsWith(".svg")) return "image/svg+xml";
        if (p.endsWith(".mp4")) return "video/mp4";
        if (p.endsWith(".woff2")) return "font/woff2";
        if (p.endsWith(".webmanifest") || p.endsWith(".json")) return "application/json";
        return "application/octet-stream";
    }

    /** Serwuje pliki z assets/www (też dla ukrytego WebView „mózgu” asystenta w OverlayService). */
    static WebResourceResponse serve(android.content.Context ctx, String path, Map<String, String> headers) {
        if (path == null || path.equals("/") || path.isEmpty()) path = "/index.html";
        if (path.contains("..")) return notFound();
        String asset = "www" + path;
        String mt = mime(path);
        String enc = mt.startsWith("text/") || mt.contains("json") || mt.contains("svg") ? "utf-8" : null;
        Map<String, String> h = new HashMap<>();
        h.put("Cache-Control", "no-cache");
        h.put("Access-Control-Allow-Origin", "*");
        try {
            long len = -1;
            try (AssetFileDescriptor fd = ctx.getAssets().openFd(asset)) { len = fd.getLength(); } catch (IOException ignored) { }
            String range = null;
            for (Map.Entry<String, String> e : headers.entrySet()) if ("range".equalsIgnoreCase(e.getKey())) range = e.getValue();
            InputStream in = ctx.getAssets().open(asset);
            if (len >= 0) h.put("Accept-Ranges", "bytes");
            if (range != null && len > 0 && range.startsWith("bytes=")) {
                String[] r = range.substring(6).split("-", -1);
                long start = r[0].isEmpty() ? 0 : Long.parseLong(r[0].trim());
                long end = r.length > 1 && !r[1].trim().isEmpty() ? Long.parseLong(r[1].trim()) : len - 1;
                if (end >= len) end = len - 1;
                if (start > end) { in.close(); h.put("Content-Range", "bytes */" + len); return new WebResourceResponse(mt, enc, 416, "Range Not Satisfiable", h, null); }
                long skipped = 0;
                while (skipped < start) { long k = in.skip(start - skipped); if (k <= 0) break; skipped += k; }
                h.put("Content-Range", "bytes " + start + "-" + end + "/" + len);
                h.put("Content-Length", String.valueOf(end - start + 1));
                return new WebResourceResponse(mt, enc, 206, "Partial Content", h, new LimitedStream(in, end - start + 1));
            }
            if (len >= 0) h.put("Content-Length", String.valueOf(len));
            return new WebResourceResponse(mt, enc, 200, "OK", h, in);
        } catch (IOException e) {
            return notFound();
        }
    }

    private static WebResourceResponse notFound() {
        return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", new HashMap<>(), null);
    }

    static final class LimitedStream extends InputStream {
        private final InputStream in; private long left;
        LimitedStream(InputStream in, long n) { this.in = in; this.left = n; }
        @Override public int read() throws IOException { if (left <= 0) return -1; int b = in.read(); if (b >= 0) left--; return b; }
        @Override public int read(byte[] b, int off, int len) throws IOException {
            if (left <= 0) return -1; int n = in.read(b, off, (int) Math.min(len, left)); if (n > 0) left -= n; return n; }
        @Override public void close() throws IOException { in.close(); }
    }

    @Override
    public void onBackPressed() {
        if (web != null && web.canGoBack()) web.goBack();
        else super.onBackPressed();
    }

    @Override
    protected void onSaveInstanceState(Bundle out) { super.onSaveInstanceState(out); if (web != null) web.saveState(out); }

    @Override
    protected void onPause() { super.onPause(); if (web != null) web.onPause(); }

    @Override
    protected void onResume() { super.onResume(); if (web != null) web.onResume(); if (asst != null) asst.onResume(); }

    // Asystent na ekranie głównym: ukryty, gdy aplikacja jest na wierzchu (bez duplikatu), widoczny w tle
    @Override
    protected void onStart() { super.onStart(); OverlayService.setAppVisible(true); }

    @Override
    protected void onStop() {
        super.onStop();
        if (asst != null) asst.onBackground();
        OverlayService.setAppVisible(false);
        if (AssistantBridge.prefs(this).getBoolean("overlay", false) && OverlayService.instance == null
            && (Build.VERSION.SDK_INT < 23 || android.provider.Settings.canDrawOverlays(this))) OverlayService.start(this, false);
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        if (asst != null && intent != null && intent.getBooleanExtra(OverlayService.EXTRA_OPEN_CHAT, false)) asst.openChatNow();
    }

    @Override
    public void onRequestPermissionsResult(int code, String[] perms, int[] res) {
        super.onRequestPermissionsResult(code, perms, res);
        if (code == AssistantBridge.REQ_MIC && asst != null) asst.onMicPermission(res.length > 0 && res[0] == android.content.pm.PackageManager.PERMISSION_GRANTED);
    }

    @Override
    protected void onDestroy() { if (asst != null) asst.destroy(); super.onDestroy(); }
}
