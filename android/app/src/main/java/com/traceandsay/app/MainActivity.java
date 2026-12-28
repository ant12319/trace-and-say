package com.traceandsay.app;

import android.annotation.SuppressLint;
import android.content.Context;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.os.VibrationEffect;
import android.os.Vibrator;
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

import androidx.appcompat.app.AppCompatActivity;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import androidx.webkit.WebViewAssetLoader;

import java.util.Locale;
import java.util.concurrent.atomic.AtomicInteger;

public class MainActivity extends AppCompatActivity {

    private static final String START_URL = "https://appassets.androidplatform.net/assets/www/index.html";
    private static final int APP_BG_COLOR = Color.parseColor("#F0F7FF");
    private static final String PREFS_NAME = "trace_and_learn_prefs";
    private static final String KEY_STARS = "completed_ids_json";

    private WebView webView;
    private TextToSpeech tts;
    private volatile boolean ttsReady = false;
    private Locale spanishLocale = new Locale("es", "ES");
    private final AtomicInteger speechToken = new AtomicInteger(0);
    private volatile String pendingSpanishText = null;
    private volatile int pendingSpanishToken = -1;
    private final Handler mainHandler = new Handler(Looper.getMainLooper());

    @SuppressLint({"SetJavaScriptEnabled", "AddJavascriptInterface"})
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        FrameLayout rootContainer = new FrameLayout(this);
        rootContainer.setBackgroundColor(APP_BG_COLOR);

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
        webView.setBackgroundColor(APP_BG_COLOR);
        webView.setOverScrollMode(WebView.OVER_SCROLL_NEVER);
        webView.setVerticalScrollBarEnabled(false);
        webView.setHorizontalScrollBarEnabled(false);
        webView.setLongClickable(false);
        webView.setOnLongClickListener(v -> true);

        configureWebView();

        rootContainer.addView(
                webView,
                new FrameLayout.LayoutParams(
                        ViewGroup.LayoutParams.MATCH_PARENT,
                        ViewGroup.LayoutParams.MATCH_PARENT
                )
        );
        setContentView(rootContainer);

        try {
            WindowInsetsControllerCompat insetsController =
                    WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
            if (insetsController != null) {
                insetsController.setAppearanceLightStatusBars(true);
                insetsController.setAppearanceLightNavigationBars(true);
            }
        } catch (Throwable ignored) {
        }

        initTextToSpeech();
        webView.loadUrl(START_URL);
    }

    @SuppressLint({"SetJavaScriptEnabled", "AddJavascriptInterface"})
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

        webView.addJavascriptInterface(new AndroidBridge(), "AndroidBridge");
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
                return true;
            }
        });
    }

    private void initTextToSpeech() {
        try {
            tts = new TextToSpeech(getApplicationContext(), status -> {
                try {
                    if (status == TextToSpeech.SUCCESS && tts != null) {
                        Locale esUs = new Locale("es", "US");
                        Locale esMx = new Locale("es", "MX");
                        Locale esEs = new Locale("es", "ES");

                        if (tts.isLanguageAvailable(esUs) >= TextToSpeech.LANG_AVAILABLE) {
                            spanishLocale = esUs;
                        } else if (tts.isLanguageAvailable(esMx) >= TextToSpeech.LANG_AVAILABLE) {
                            spanishLocale = esMx;
                        } else {
                            spanishLocale = esEs;
                        }

                        tts.setPitch(1.08f);
                        tts.setSpeechRate(0.86f);
                        tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
                            @Override
                            public void onStart(String utteranceId) {}

                            @Override
                            public void onDone(String utteranceId) {
                                if (utteranceId != null && utteranceId.startsWith("en_bilingual_")) {
                                    final int tok = pendingSpanishToken;
                                    final String es = pendingSpanishText;
                                    if (es != null && tok == speechToken.get()) {
                                        mainHandler.postDelayed(() -> {
                                            try {
                                                if (tok == speechToken.get() && tts != null && ttsReady) {
                                                    tts.setLanguage(spanishLocale);
                                                    tts.setPitch(1.08f);
                                                    tts.setSpeechRate(0.86f);
                                                    tts.speak(es, TextToSpeech.QUEUE_FLUSH, null, "es_bilingual_" + tok);
                                                }
                                            } catch (Throwable ignored) {
                                            }
                                        }, 260);
                                    }
                                }
                            }

                            @Override
                            public void onError(String utteranceId) {}
                        });
                        ttsReady = true;
                    }
                } catch (Throwable ignored) {
                }
            });
        } catch (Throwable ignored) {
        }
    }

    private void speakSingleInternal(String text, String lang) {
        final int tok = speechToken.incrementAndGet();
        pendingSpanishText = null;
        pendingSpanishToken = -1;
        if (!ttsReady || tts == null || text == null || text.isEmpty()) {
            return;
        }
        try {
            Locale target = "es".equalsIgnoreCase(lang) ? spanishLocale : Locale.US;
            tts.setLanguage(target);
            tts.setPitch(1.08f);
            tts.setSpeechRate(0.86f);
            tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, "single_" + tok);
        } catch (Throwable ignored) {
        }
    }

    private void speakBilingualInternal(String enText, String esText) {
        final int tok = speechToken.incrementAndGet();
        if (!ttsReady || tts == null) {
            return;
        }
        try {
            pendingSpanishToken = tok;
            pendingSpanishText = esText;
            tts.setLanguage(Locale.US);
            tts.setPitch(1.08f);
            tts.setSpeechRate(0.86f);
            tts.speak(enText, TextToSpeech.QUEUE_FLUSH, null, "en_bilingual_" + tok);
        } catch (Throwable ignored) {
        }
    }

    public final class AndroidBridge {
        @JavascriptInterface
        public boolean isNativeTtsReady() {
            return ttsReady;
        }

        @JavascriptInterface
        public void speakSingle(final String text, final String lang) {
            mainHandler.post(() -> speakSingleInternal(text, lang));
        }

        @JavascriptInterface
        public void speakBilingual(final String enText, final String esText) {
            mainHandler.post(() -> speakBilingualInternal(enText, esText));
        }

        @JavascriptInterface
        public void stopSpeech() {
            speechToken.incrementAndGet();
            pendingSpanishText = null;
            mainHandler.post(() -> {
                try {
                    if (tts != null && ttsReady) {
                        tts.stop();
                    }
                } catch (Throwable ignored) {
                }
            });
        }

        @JavascriptInterface
        public void vibrateSuccess() {
            try {
                Vibrator vib = (Vibrator) getSystemService(Context.VIBRATOR_SERVICE);
                if (vib != null && vib.hasVibrator()) {
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                        vib.vibrate(VibrationEffect.createWaveform(new long[]{0, 45, 60, 75}, -1));
                    } else {
                        vib.vibrate(80);
                    }
                }
            } catch (Throwable ignored) {
            }
        }

        @JavascriptInterface
        public void saveStars(String json) {
            try {
                SharedPreferences prefs = getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
                prefs.edit().putString(KEY_STARS, json).apply();
            } catch (Throwable ignored) {
            }
        }

        @JavascriptInterface
        public String loadStars() {
            try {
                SharedPreferences prefs = getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
                return prefs.getString(KEY_STARS, "{}");
            } catch (Throwable ignored) {
                return "{}";
            }
        }
    }

    @Override
    protected void onPause() {
        super.onPause();
        speechToken.incrementAndGet();
        pendingSpanishText = null;
        try {
            if (tts != null && ttsReady) {
                tts.stop();
            }
        } catch (Throwable ignored) {
        }
    }

    @Override
    protected void onDestroy() {
        try {
            if (tts != null) {
                tts.stop();
                tts.shutdown();
                tts = null;
            }
        } catch (Throwable ignored) {
        }
        try {
            if (webView != null) {
                webView.destroy();
                webView = null;
            }
        } catch (Throwable ignored) {
        }
        super.onDestroy();
    }
}
