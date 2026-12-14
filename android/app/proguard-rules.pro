# Most JS ↔ Android: metody @JavascriptInterface muszą zostać zachowane
-keepclassmembers class * { @android.webkit.JavascriptInterface <methods>; }
-keepattributes JavascriptInterface
-keep class pl.kuzniaformy.app.** { *; }
