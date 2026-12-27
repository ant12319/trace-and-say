package com.traceandlearn.app;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.Context;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.graphics.Insets;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.view.View;
import android.view.Window;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.webkit.JavascriptInterface;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;

import java.util.Locale;
import java.util.concurrent.atomic.AtomicInteger;

public class MainActivity extends Activity {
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

        Window window = getWindow();
        int bgColor = Color.parseColor("#F0F7FF");
        window.setStatusBarColor(bgColor);
        window.setNavigationBarColor(bgColor);

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            WindowInsetsController controller = window.getInsetsController();
            if (controller != null) {
                controller.setSystemBarsAppearance(
                    WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS
                        | WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS,
                    WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS
                        | WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS
                );
            }
        } else if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            window.getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR);
        }

        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(bgColor);

        // Apply system bar insets cleanly on Android 15/16+ edge-to-edge as well as older versions
        root.setOnApplyWindowInsetsListener((v, insets) -> {
            int top;
            int bottom;
            int left;
            int right;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                Insets bars = insets.getInsets(WindowInsets.Type.systemBars());
                top = bars.top;
                bottom = bars.bottom;
                left = bars.left;
                right = bars.right;
            } else {
                top = insets.getSystemWindowInsetTop();
                bottom = insets.getSystemWindowInsetBottom();
                left = insets.getSystemWindowInsetLeft();
                right = insets.getSystemWindowInsetRight();
            }
            v.setPadding(left, top, right, bottom);
            return insets;
        });

        webView = new WebView(this);
        webView.setBackgroundColor(bgColor);
        webView.setVerticalScrollBarEnabled(false);
        webView.setHorizontalScrollBarEnabled(false);
        webView.setOverScrollMode(View.OVER_SCROLL_NEVER);

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(true);
        settings.setBuiltInZoomControls(false);
        settings.setDisplayZoomControls(false);
        settings.setTextZoom(100);

        webView.setWebViewClient(new WebViewClient());
        webView.addJavascriptInterface(new AndroidBridge(), "AndroidBridge");

        root.addView(
            webView,
            new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT
            )
        );
        setContentView(root);

        initTextToSpeech();
        webView.loadUrl("file:///android_asset/index.html");
    }

    private void initTextToSpeech() {
        tts = new TextToSpeech(getApplicationContext(), status -> {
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
                                    if (tok == speechToken.get() && tts != null && ttsReady) {
                                        tts.setLanguage(spanishLocale);
                                        tts.setPitch(1.08f);
                                        tts.setSpeechRate(0.86f);
                                        tts.speak(es, TextToSpeech.QUEUE_FLUSH, null, "es_bilingual_" + tok);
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
        });
    }

    private void speakSingleInternal(String text, String lang) {
        final int tok = speechToken.incrementAndGet();
        pendingSpanishText = null;
        pendingSpanishToken = -1;
        if (!ttsReady || tts == null || text == null || text.isEmpty()) {
            return;
        }
        Locale target = "es".equalsIgnoreCase(lang) ? spanishLocale : Locale.US;
        tts.setLanguage(target);
        tts.setPitch(1.08f);
        tts.setSpeechRate(0.86f);
        tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, "single_" + tok);
    }

    private void speakBilingualInternal(String enText, String esText) {
        final int tok = speechToken.incrementAndGet();
        if (!ttsReady || tts == null) {
            return;
        }
        pendingSpanishToken = tok;
        pendingSpanishText = esText;
        tts.setLanguage(Locale.US);
        tts.setPitch(1.08f);
        tts.setSpeechRate(0.86f);
        tts.speak(enText, TextToSpeech.QUEUE_FLUSH, null, "en_bilingual_" + tok);
    }

    public class AndroidBridge {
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
                if (tts != null) {
                    tts.stop();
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
            } catch (Exception ignored) {
            }
        }

        @JavascriptInterface
        public void saveStars(String json) {
            SharedPreferences prefs = getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
            prefs.edit().putString(KEY_STARS, json).apply();
        }

        @JavascriptInterface
        public String loadStars() {
            SharedPreferences prefs = getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
            return prefs.getString(KEY_STARS, "{}");
        }
    }

    @Override
    public void onBackPressed() {
        moveTaskToBack(true);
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
}
