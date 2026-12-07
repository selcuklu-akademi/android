package com.selcukluakademi.app

import android.content.pm.ActivityInfo
import android.os.Build
import android.os.Bundle

/**
 * Selçuklu Akademi Resmi TWA (Trusted Web Activity) Başlatıcısı.
 * WebView yerine doğrudan telefonun tam Google Chrome motorunu adres çubuğu olmadan,
 * tam ekran, 120Hz hızda ve tam çevrimdışı PWA desteğiyle çalıştırır.
 */
class LauncherActivity : com.google.androidbrowserhelper.trusted.LauncherActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        // Android 8.0 (API 26) şeffaf pencere yön kilidi çökmesini önlemek için
        if (Build.VERSION.SDK_INT > Build.VERSION_CODES.O) {
            requestedOrientation = ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED
        }
    }
}
