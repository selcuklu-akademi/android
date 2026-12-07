package com.selcukluakademi.app

import android.content.Context
import android.webkit.WebResourceResponse
import androidx.webkit.WebViewAssetLoader
import java.io.IOException

/**
 * APK içindeki assets/www/ klasörünü sanal HTTPS origin altında sunar.
 * Klasör yollarını (/, /aol/, /aof/) otomatik olarak ilgili index.html dosyasına eşler,
 * doğru MIME + UTF-8 başlıklarını ve Chromium V8 bytecode önbelleği için Cache-Control ekler.
 */
class OfflineAssetPathHandler(private val context: Context) : WebViewAssetLoader.PathHandler {

    override fun handle(path: String): WebResourceResponse? {
        val cleanPath = path
            .substringBefore('?')
            .substringBefore('#')
            .trimStart('/')

        val resolvedRelative = when {
            cleanPath.isEmpty() -> "index.html"
            cleanPath.endsWith("/") -> "${cleanPath}index.html"
            cleanPath == "aol" -> "aol/index.html"
            cleanPath == "aof" -> "aof/index.html"
            else -> cleanPath
        }

        val assetPath = "www/$resolvedRelative"

        return try {
            val stream = context.assets.open(assetPath)
            val mimeType = guessMimeType(resolvedRelative)
            val encoding = if (isTextMime(mimeType)) "UTF-8" else null
            val headers = mapOf(
                "Cache-Control" to "public, max-age=31536000, immutable",
                "Access-Control-Allow-Origin" to "https://appassets.androidplatform.net"
            )
            WebResourceResponse(mimeType, encoding, 200, "OK", headers, stream)
        } catch (_: IOException) {
            null
        }
    }

    private fun guessMimeType(path: String): String {
        val lower = path.lowercase()
        return when {
            lower.endsWith(".html") || lower.endsWith(".htm") -> "text/html"
            lower.endsWith(".js") || lower.endsWith(".mjs") -> "application/javascript"
            lower.endsWith(".css") -> "text/css"
            lower.endsWith(".json") -> "application/json"
            lower.endsWith(".png") -> "image/png"
            lower.endsWith(".jpg") || lower.endsWith(".jpeg") -> "image/jpeg"
            lower.endsWith(".webp") -> "image/webp"
            lower.endsWith(".svg") -> "image/svg+xml"
            lower.endsWith(".ico") -> "image/x-icon"
            lower.endsWith(".woff2") -> "font/woff2"
            lower.endsWith(".woff") -> "font/woff"
            lower.endsWith(".ttf") -> "font/ttf"
            else -> "application/octet-stream"
        }
    }

    private fun isTextMime(mime: String): Boolean {
        return mime.startsWith("text/") ||
            mime == "application/javascript" ||
            mime == "application/json" ||
            mime == "image/svg+xml"
    }
}
