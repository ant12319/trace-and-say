# Keep JavascriptInterface bridge methods intact
-keepclassmembers class com.traceandsay.app.MainActivity$AndroidTtsBridge {
    @android.webkit.JavascriptInterface <methods>;
}
