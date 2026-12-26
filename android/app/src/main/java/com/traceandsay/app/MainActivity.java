package com.traceandsay.app;

import android.annotation.SuppressLint;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.view.ViewGroup;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;

import androidx.activity.OnBackPressedCallback;
import androidx.annotation.NonNull;
import androidx.appcompat.app.AppCompatActivity;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import androidx.webkit.WebViewAssetLoader;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

public class MainActivity extends AppCompatActivity {

    private static final String START_URL = "https://appassets.androidplatform.net/assets/www/index.html";
    private static final int PAPER_BG_COLOR = Color.parseColor("#FFFBF2");

    private WebView webView;
    private TextToSpeech tts;
    private volatile boolean ttsReady = false;

    private final Object ttsLock = new Object();
    private final List<SpeechSegment> pendingSegments = new ArrayList<>();
    private int activeToken = 0;

    private static final class SpeechSegment {
        final String text;
        final String lang;

        SpeechSegment(String text, String lang) {
            this.text = text;
            this.lang = lang;
        }
    }

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        // Style system bars to blend with Trace & Say's warm paper background (#FFFBF2)
        WindowInsetsControllerCompat insetsController =
                WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
        if (insetsController != null) {
            insetsController.setAppearanceLightStatusBars(true);
            insetsController.setAppearanceLightNavigationBars(true);
        }

        FrameLayout rootContainer = new FrameLayout(this);
        rootContainer.setBackgroundColor(PAPER_BG_COLOR);

        // Respect status bar, camera cutout, navigation bar, and soft keyboard insets (Android 15+ edge-to-edge safe)
        ViewCompat.setOnApplyWindowInsetsListener(rootContainer, (view, windowInsets) -> {
            Insets insets = windowInsets.getInsets(
                    WindowInsetsCompat.Type.systemBars()
                            | WindowInsetsCompat.Type.displayCutout()
                            | WindowInsetsCompat.Type.ime()
            );
            view.setPadding(insets.left, insets.top, insets.right, insets.bottom);
            return WindowInsetsCompat.CONSUMED;
        });

        webView = new WebView(this);
        webView.setBackgroundColor(PAPER_BG_COLOR);
        webView.setOverScrollMode(WebView.OVER_SCROLL_NEVER);
        webView.setVerticalScrollBarEnabled(false);
        webView.setHorizontalScrollBarEnabled(false);
        webView.setLongClickable(false);
        webView.setOnLongClickListener(v -> true);

        rootContainer.addView(
                webView,
                new FrameLayout.LayoutParams(
                        ViewGroup.LayoutParams.MATCH_PARENT,
                        ViewGroup.LayoutParams.MATCH_PARENT
                )
        );
        setContentView(rootContainer);

        initTextToSpeech();
        configureWebView();
        configureBackNavigation();

        webView.loadUrl(START_URL);
    }

    private void initTextToSpeech() {
        tts = new TextToSpeech(getApplicationContext(), status -> {
            if (status == TextToSpeech.SUCCESS && tts != null) {
                tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
                    @Override
                    public void onStart(String utteranceId) {
                    }

                    @Override
                    public void onDone(String utteranceId) {
                        handleUtteranceFinished(utteranceId);
                    }

                    @Override
                    @Deprecated
                    public void onError(String utteranceId) {
                        handleUtteranceFinished(utteranceId);
                    }

                    @Override
                    public void onError(String utteranceId, int errorCode) {
                        handleUtteranceFinished(utteranceId);
                    }
                });
                ttsReady = true;
            }
        });
    }

    private void handleUtteranceFinished(String utteranceId) {
        int finishedToken = parseTokenFromUtteranceId(utteranceId);
        SpeechSegment next = null;
        boolean sequenceComplete = false;

        synchronized (ttsLock) {
            if (finishedToken != activeToken) {
                return;
            }
            if (!pendingSegments.isEmpty()) {
                next = pendingSegments.remove(0);
            } else {
                sequenceComplete = true;
            }
        }

        if (next != null) {
            speakSingleSegment(next, finishedToken);
        } else if (sequenceComplete) {
            notifyJsTtsDone(finishedToken);
        }
    }

    private int parseTokenFromUtteranceId(String utteranceId) {
        if (utteranceId == null) return -1;
        int sep = utteranceId.indexOf(':');
        String prefix = sep >= 0 ? utteranceId.substring(0, sep) : utteranceId;
        try {
            return Integer.parseInt(prefix);
        } catch (NumberFormatException e) {
            return -1;
        }
    }

    private void speakSingleSegment(@NonNull SpeechSegment seg, int token) {
        if (!ttsReady || tts == null) {
            notifyJsTtsDone(token);
            return;
        }

        boolean isSpanish = seg.lang != null && seg.lang.toLowerCase(Locale.ROOT).startsWith("es");
        Locale preferred = selectBestLocale(seg.lang, isSpanish);
        tts.setLanguage(preferred);
        tts.setSpeechRate(isSpanish ? 0.90f : 0.88f);
        tts.setPitch(1.06f);

        String utteranceId = token + ":" + System.nanoTime();
        int result = tts.speak(seg.text, TextToSpeech.QUEUE_FLUSH, null, utteranceId);
        if (result == TextToSpeech.ERROR) {
            handleUtteranceFinished(utteranceId);
        }
    }

    private Locale selectBestLocale(String langTag, boolean isSpanish) {
        if (tts == null) {
            return isSpanish ? new Locale("es", "MX") : Locale.US;
        }
        List<Locale> candidates = new ArrayList<>();
        if (langTag != null && !langTag.isEmpty()) {
            candidates.add(Locale.forLanguageTag(langTag));
        }
        if (isSpanish) {
            candidates.add(new Locale("es", "MX"));
            candidates.add(new Locale("es", "US"));
            candidates.add(new Locale("es", "ES"));
            candidates.add(new Locale("es"));
        } else {
            candidates.add(Locale.US);
            candidates.add(Locale.ENGLISH);
        }
        for (Locale candidate : candidates) {
            int avail = tts.isLanguageAvailable(candidate);
            if (avail >= TextToSpeech.LANG_AVAILABLE) {
                return candidate;
            }
        }
        return candidates.get(0);
    }

    private void notifyJsTtsDone(int token) {
        if (webView == null) return;
        webView.post(() -> {
            if (webView != null) {
                webView.evaluateJavascript(
                        "window.__onAndroidTtsDone && window.__onAndroidTtsDone(" + token + ");",
                        null
                );
            }
        });
    }

    @SuppressLint("SetJavaScriptEnabled")
    private void configureWebView() {
        final WebViewAssetLoader assetLoader = new WebViewAssetLoader.Builder()
                .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this))
                .build();

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setSupportZoom(false);
        settings.setBuiltInZoomControls(false);
        settings.setDisplayZoomControls(false);
        settings.setTextZoom(100);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);

        webView.addJavascriptInterface(new AndroidTtsBridge(), "AndroidTTS");
        webView.setWebChromeClient(new WebChromeClient());
        webView.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                return assetLoader.shouldInterceptRequest(request.getUrl());
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri url = request.getUrl();
                if (url != null && "appassets.androidplatform.net".equals(url.getHost())) {
                    return false;
                }
                // Block accidental external links so kids stay safely inside Trace & Say
                return true;
            }
        });
    }

    private void configureBackNavigation() {
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                if (webView == null) {
                    finish();
                    return;
                }
                webView.evaluateJavascript(
                        "Boolean(window.__handleAndroidBack && window.__handleAndroidBack())",
                        result -> {
                            if (!"true".equals(result)) {
                                finish();
                            }
                        }
                );
            }
        });
    }

    @Override
    protected void onPause() {
        super.onPause();
        synchronized (ttsLock) {
            activeToken += 1;
            pendingSegments.clear();
        }
        if (tts != null && ttsReady) {
            tts.stop();
        }
    }

    @Override
    protected void onDestroy() {
        if (tts != null) {
            tts.stop();
            tts.shutdown();
            tts = null;
        }
        if (webView != null) {
            webView.destroy();
            webView = null;
        }
        super.onDestroy();
    }

    public final class AndroidTtsBridge {

        @JavascriptInterface
        public boolean isAvailable() {
            return ttsReady && tts != null;
        }

        @JavascriptInterface
        public boolean speakSequence(String jsonSegments, int token) {
            if (!ttsReady || tts == null || jsonSegments == null) {
                return false;
            }
            try {
                JSONArray arr = new JSONArray(jsonSegments);
                List<SpeechSegment> parsed = new ArrayList<>();
                for (int i = 0; i < arr.length(); i++) {
                    JSONObject obj = arr.optJSONObject(i);
                    if (obj == null) continue;
                    String text = obj.optString("text", "").trim();
                    String lang = obj.optString("lang", "en-US").trim();
                    if (!text.isEmpty()) {
                        parsed.add(new SpeechSegment(text, lang));
                    }
                }
                if (parsed.isEmpty()) {
                    return false;
                }

                SpeechSegment first;
                synchronized (ttsLock) {
                    activeToken = token;
                    pendingSegments.clear();
                    first = parsed.get(0);
                    for (int i = 1; i < parsed.size(); i++) {
                        pendingSegments.add(parsed.get(i));
                    }
                }

                speakSingleSegment(first, token);
                return true;
            } catch (Exception e) {
                return false;
            }
        }

        @JavascriptInterface
        public void stop() {
            synchronized (ttsLock) {
                activeToken += 1;
                pendingSegments.clear();
            }
            if (tts != null && ttsReady) {
                tts.stop();
            }
        }
    }
}
