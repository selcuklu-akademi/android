# Keep JavascriptInterface bridge methods intact if R8/ProGuard is ever enabled
-keepclassmembers class com.selcukluakademi.app.AndroidBridge {
    @android.webkit.JavascriptInterface <methods>;
}
