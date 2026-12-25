package com.pallapattione.user;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.net.ConnectivityManager;
import android.net.NetworkInfo;
import android.net.Uri;
import android.os.Bundle;
import android.os.Message;
import android.view.ViewGroup;
import android.webkit.CookieManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;

public class MainActivity extends Activity {

    private static final String APP_URL = "https://sheikktj.github.io/pallapatti-one/";
    private static final String APP_HOST = "sheikktj.github.io";
    private WebView webView;
    private long lastBackPressTime = 0L;

    private class NativeBridge {
        @JavascriptInterface
        public String getVersion() {
            return "1.10.40";
        }

        @JavascriptInterface
        public void reloadApp() {
            runOnUiThread(() -> {
                if (webView != null) {
                    webView.getSettings().setCacheMode(
                        isOnline() ? WebSettings.LOAD_DEFAULT : WebSettings.LOAD_CACHE_ELSE_NETWORK
                    );
                    webView.loadUrl(APP_URL);
                }
            });
        }
    }

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(Color.parseColor("#FDF4EB"));

        webView = new WebView(this);
        webView.setLayoutParams(new FrameLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT,
            ViewGroup.LayoutParams.MATCH_PARENT
        ));
        webView.setBackgroundColor(Color.parseColor("#FDF4EB"));
        root.addView(webView);
        setContentView(root);

        WebSettings ws = webView.getSettings();
        ws.setJavaScriptEnabled(true);
        ws.setDomStorageEnabled(true);
        ws.setDatabaseEnabled(true);
        ws.setMediaPlaybackRequiresUserGesture(false);
        ws.setSupportMultipleWindows(true);
        ws.setJavaScriptCanOpenWindowsAutomatically(true);
        ws.setBuiltInZoomControls(false);
        ws.setDisplayZoomControls(false);
        ws.setLoadWithOverviewMode(true);
        ws.setUseWideViewPort(true);
        ws.setUserAgentString(ws.getUserAgentString() + " PallapattiOneUserAPK/40");
        ws.setCacheMode(isOnline() ? WebSettings.LOAD_DEFAULT : WebSettings.LOAD_CACHE_ELSE_NETWORK);

        CookieManager.getInstance().setAcceptCookie(true);
        CookieManager.getInstance().setAcceptThirdPartyCookies(webView, true);

        webView.addJavascriptInterface(new NativeBridge(), "P1UserAPK");

        webView.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request != null ? request.getUrl() : null;
                return handleUri(uri);
            }

            @Override
            @SuppressWarnings("deprecation")
            public boolean shouldOverrideUrlLoading(WebView view, String url) {
                if (url == null) return false;
                return handleUri(Uri.parse(url));
            }

            @Override
            public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                if (request != null && request.isForMainFrame()) {
                    showOfflineScreen();
                }
            }

            @Override
            @SuppressWarnings("deprecation")
            public void onReceivedError(WebView view, int errorCode, String description, String failingUrl) {
                if (failingUrl != null && failingUrl.startsWith(APP_URL)) {
                    showOfflineScreen();
                }
            }
        });

        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onCreateWindow(WebView view, boolean isDialog, boolean isUserGesture, Message resultMsg) {
                WebView temp = new WebView(view.getContext());
                temp.setWebViewClient(new WebViewClient() {
                    @Override
                    public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest req) {
                        if (req != null && req.getUrl() != null) {
                            openExternalUri(req.getUrl());
                        }
                        v.destroy();
                        return true;
                    }

                    @Override
                    @SuppressWarnings("deprecation")
                    public boolean shouldOverrideUrlLoading(WebView v, String url) {
                        if (url != null) {
                            openExternalUri(Uri.parse(url));
                        }
                        v.destroy();
                        return true;
                    }
                });
                WebView.WebViewTransport transport = (WebView.WebViewTransport) resultMsg.obj;
                transport.setWebView(temp);
                resultMsg.sendToTarget();
                return true;
            }
        });

        webView.loadUrl(APP_URL);
    }

    private boolean isOnline() {
        try {
            ConnectivityManager cm = (ConnectivityManager) getSystemService(Context.CONNECTIVITY_SERVICE);
            if (cm == null) return true;
            NetworkInfo info = cm.getActiveNetworkInfo();
            return info != null && info.isConnected();
        } catch (Exception e) {
            return true;
        }
    }

    private boolean handleUri(Uri uri) {
        if (uri == null) return false;
        String scheme = uri.getScheme() != null ? uri.getScheme().toLowerCase() : "";
        String host = uri.getHost() != null ? uri.getHost().toLowerCase() : "";
        String urlStr = uri.toString();

        // Keep Pallapatti One pages inside WebView
        if (("https".equals(scheme) || "http".equals(scheme))
                && APP_HOST.equals(host)
                && urlStr.contains("/pallapatti-one")) {
            return false;
        }

        // Open Phone Dialer, WhatsApp, Google Maps, Mailto, Intent externally
        openExternalUri(uri);
        return true;
    }

    private void openExternalUri(Uri uri) {
        if (uri == null) return;
        try {
            String scheme = uri.getScheme() != null ? uri.getScheme().toLowerCase() : "";
            Intent intent;
            if ("tel".equals(scheme)) {
                intent = new Intent(Intent.ACTION_DIAL, uri);
            } else if ("intent".equals(scheme)) {
                intent = Intent.parseUri(uri.toString(), Intent.URI_INTENT_SCHEME);
            } else {
                intent = new Intent(Intent.ACTION_VIEW, uri);
            }
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            startActivity(intent);
        } catch (Exception e) {
            Toast.makeText(this, "இணைப்பைத் திறக்க முடியவில்லை / Cannot open link", Toast.LENGTH_SHORT).show();
        }
    }

    private void showOfflineScreen() {
        String html = "<!DOCTYPE html><html lang='ta'><head><meta charset='UTF-8'>"
            + "<meta name='viewport' content='width=device-width,initial-scale=1.0'>"
            + "<style>body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;"
            + "font-family:sans-serif;background:#fdf4eb;color:#1e293b;padding:24px;text-align:center;}"
            + ".card{background:#fff;border-radius:26px;padding:26px 20px;max-width:340px;width:100%;"
            + "box-shadow:0 16px 36px rgba(79,125,243,.16);}"
            + "h2{margin:0 0 8px;color:#4f7df3;font-size:20px;}"
            + "p{margin:0 0 18px;font-size:14px;line-height:1.5;color:#475569;}"
            + "button{border:none;border-radius:16px;padding:12px 22px;font-size:15px;font-weight:800;"
            + "color:#fff;background:linear-gradient(135deg,#4f7df3,#7c5dfa);width:100%;}</style></head><body>"
            + "<div class='card'><div style='font-size:44px;margin-bottom:8px;'>📶</div>"
            + "<h2>பள்ளப்பட்டி ஒன்</h2>"
            + "<p>இணைய இணைப்பு இல்லை. இணையத்தை இயக்கி மீண்டும் முயற்சிக்கவும்.<br>"
            + "No internet connection. Please connect and retry.</p>"
            + "<button onclick='P1UserAPK.reloadApp()'>🔄 மீண்டும் முயற்சி (Retry)</button></div></body></html>";
        webView.loadDataWithBaseURL(null, html, "text/html", "UTF-8", null);
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        if (webView == null) {
            super.onBackPressed();
            return;
        }
        webView.evaluateJavascript(
            "(function(){ return (typeof window.p1UserHandleBack === 'function') ? window.p1UserHandleBack() : 'default'; })();",
            value -> {
                if (value != null && value.contains("handled")) {
                    return;
                }
                if (value != null && value.contains("exit")) {
                    finish();
                    return;
                }
                if (webView.canGoBack()) {
                    webView.goBack();
                    return;
                }
                long now = System.currentTimeMillis();
                if (now - lastBackPressTime < 2200L) {
                    finish();
                } else {
                    lastBackPressTime = now;
                    Toast.makeText(this, "வெளியேற மீண்டும் Back அழுத்தவும்", Toast.LENGTH_SHORT).show();
                }
            }
        );
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (webView != null) webView.onResume();
    }

    @Override
    protected void onPause() {
        if (webView != null) webView.onPause();
        super.onPause();
    }
}
