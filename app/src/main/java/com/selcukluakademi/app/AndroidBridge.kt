package com.selcukluakademi.app

import android.content.ActivityNotFoundException
import android.content.ContentValues
import android.content.Intent
import android.media.MediaScannerConnection
import android.net.Uri
import android.os.Build
import android.os.Environment
import android.provider.MediaStore
import android.util.Base64
import android.view.View
import android.webkit.JavascriptInterface
import android.widget.Toast
import androidx.annotation.RequiresApi
import androidx.appcompat.app.AppCompatActivity
import androidx.core.content.FileProvider
import com.google.android.material.dialog.MaterialAlertDialogBuilder
import com.google.android.material.snackbar.Snackbar
import java.io.BufferedOutputStream
import java.io.File
import java.io.FileInputStream
import java.io.FileOutputStream
import java.io.OutputStream
import java.util.UUID
import java.util.concurrent.ConcurrentHashMap

/**
 * WebView içindeki jsPDF, XLSX.writeFile, pdf-lib ve AÖF JSON/.aofquiz indirmelerini
 * parça parça (chunked) alarak telefonun İndirilenler/SelcukluAkademi klasörüne kaydeder.
 * Büyük (20-50+ MB) PDF kitapçıklarında bile Android Binder sınırına takılmaz.
 */
class AndroidBridge(
    private val activity: AppCompatActivity,
    private val anchorView: View
) {
    private data class ActiveTransfer(
        val filename: String,
        val mimeType: String,
        val tempFile: File,
        val stream: BufferedOutputStream
    )

    private val transfers = ConcurrentHashMap<String, ActiveTransfer>()

    @JavascriptInterface
    fun beginDownload(rawFilename: String?, rawMimeType: String?): String {
        val safeName = sanitizeFilename(rawFilename)
        val mime = rawMimeType?.takeIf { it.isNotBlank() } ?: "application/octet-stream"
        val id = UUID.randomUUID().toString()

        return try {
            val tmpDir = File(activity.cacheDir, "downloads_tmp").apply { mkdirs() }
            val tmpFile = File(tmpDir, "${id}_$safeName")
            val bos = BufferedOutputStream(FileOutputStream(tmpFile))
            transfers[id] = ActiveTransfer(safeName, mime, tmpFile, bos)
            id
        } catch (_: Exception) {
            ""
        }
    }

    @JavascriptInterface
    fun appendDownloadChunk(transferId: String?, base64Chunk: String?): Boolean {
        if (transferId.isNullOrBlank() || base64Chunk == null) return false
        val transfer = transfers[transferId] ?: return false
        return try {
            val bytes = Base64.decode(base64Chunk, Base64.DEFAULT)
            synchronized(transfer) {
                transfer.stream.write(bytes)
            }
            true
        } catch (_: Exception) {
            false
        }
    }

    @JavascriptInterface
    fun finishDownload(transferId: String?) {
        if (transferId.isNullOrBlank()) return
        val transfer = transfers.remove(transferId) ?: return

        try {
            synchronized(transfer) {
                transfer.stream.flush()
                transfer.stream.close()
            }

            val savedUri = saveToPublicDownloads(transfer.tempFile, transfer.filename, transfer.mimeType)
            transfer.tempFile.delete()

            activity.runOnUiThread {
                if (savedUri != null) {
                    showSavedSnackbar(transfer.filename, transfer.mimeType, savedUri)
                } else {
                    Toast.makeText(
                        activity,
                        "Dosya kaydedilemedi: ${transfer.filename}",
                        Toast.LENGTH_LONG
                    ).show()
                }
            }
        } catch (_: Exception) {
            runCatching { transfer.stream.close() }
            transfer.tempFile.delete()
            activity.runOnUiThread {
                Toast.makeText(activity, "Dosya kaydedilirken hata oluştu.", Toast.LENGTH_LONG).show()
            }
        }
    }

    @JavascriptInterface
    fun cancelDownload(transferId: String?) {
        if (transferId.isNullOrBlank()) return
        val transfer = transfers.remove(transferId) ?: return
        runCatching { transfer.stream.close() }
        transfer.tempFile.delete()
    }

    @JavascriptInterface
    fun showToast(message: String?) {
        if (message.isNullOrBlank()) return
        activity.runOnUiThread {
            Toast.makeText(activity, message, Toast.LENGTH_SHORT).show()
        }
    }

    private fun saveToPublicDownloads(sourceFile: File, filename: String, mimeType: String): Uri? {
        return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            saveViaMediaStore(sourceFile, filename, mimeType)
        } else {
            saveLegacyDownloads(sourceFile, filename, mimeType)
        }
    }

    @RequiresApi(Build.VERSION_CODES.Q)
    private fun saveViaMediaStore(sourceFile: File, filename: String, mimeType: String): Uri? {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q) return null
        val resolver = activity.contentResolver
        val values = ContentValues().apply {
            put(MediaStore.Downloads.DISPLAY_NAME, filename)
            put(MediaStore.Downloads.MIME_TYPE, mimeType)
            put(
                MediaStore.Downloads.RELATIVE_PATH,
                "${Environment.DIRECTORY_DOWNLOADS}/SelcukluAkademi"
            )
            put(MediaStore.Downloads.IS_PENDING, 1)
        }

        val uri = resolver.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values) ?: return null
        return try {
            resolver.openOutputStream(uri)?.use { out ->
                copyStream(sourceFile, out)
            } ?: throw IllegalStateException("Output stream açılamadı")

            val complete = ContentValues().apply {
                put(MediaStore.Downloads.IS_PENDING, 0)
            }
            resolver.update(uri, complete, null, null)
            uri
        } catch (_: Exception) {
            resolver.delete(uri, null, null)
            null
        }
    }

    @Suppress("DEPRECATION")
    private fun saveLegacyDownloads(sourceFile: File, filename: String, mimeType: String): Uri? {
        val downloadsRoot = Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS)
        val appDir = File(downloadsRoot, "SelcukluAkademi").apply { mkdirs() }
        val target = resolveUniqueFile(appDir, filename)

        FileOutputStream(target).use { out ->
            copyStream(sourceFile, out)
        }

        MediaScannerConnection.scanFile(
            activity,
            arrayOf(target.absolutePath),
            arrayOf(mimeType),
            null
        )

        return FileProvider.getUriForFile(
            activity,
            "${activity.packageName}.fileprovider",
            target
        )
    }

    private fun copyStream(src: File, dst: OutputStream) {
        FileInputStream(src).use { input ->
            val buf = ByteArray(64 * 1024)
            while (true) {
                val read = input.read(buf)
                if (read <= 0) break
                dst.write(buf, 0, read)
            }
            dst.flush()
        }
    }

    private fun resolveUniqueFile(dir: File, filename: String): File {
        var candidate = File(dir, filename)
        if (!candidate.exists()) return candidate

        val dot = filename.lastIndexOf('.')
        val base = if (dot > 0) filename.substring(0, dot) else filename
        val ext = if (dot > 0) filename.substring(dot) else ""

        var idx = 1
        while (candidate.exists()) {
            candidate = File(dir, "$base ($idx)$ext")
            idx++
        }
        return candidate
    }

    private fun showSavedSnackbar(filename: String, mimeType: String, uri: Uri) {
        Snackbar.make(anchorView, "İndirildi: $filename", Snackbar.LENGTH_LONG)
            .setAction("Aç / Paylaş") {
                showOpenOrShareDialog(filename, mimeType, uri)
            }
            .show()
    }

    private fun showOpenOrShareDialog(filename: String, mimeType: String, uri: Uri) {
        MaterialAlertDialogBuilder(activity)
            .setTitle(filename)
            .setMessage("Dosya İndirilenler / SelcukluAkademi klasörüne kaydedildi.")
            .setPositiveButton("Dosyayı Aç") { _, _ ->
                openFile(uri, mimeType)
            }
            .setNeutralButton("Paylaş") { _, _ ->
                shareFile(uri, mimeType, filename)
            }
            .setNegativeButton("Kapat", null)
            .show()
    }

    private fun openFile(uri: Uri, mimeType: String) {
        val intent = Intent(Intent.ACTION_VIEW).apply {
            setDataAndType(uri, mimeType)
            addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
        }
        try {
            activity.startActivity(Intent.createChooser(intent, "Dosyayı Aç"))
        } catch (_: ActivityNotFoundException) {
            Toast.makeText(
                activity,
                "Bu dosya türünü açacak uygulama bulunamadı.",
                Toast.LENGTH_SHORT
            ).show()
        }
    }

    private fun shareFile(uri: Uri, mimeType: String, filename: String) {
        val intent = Intent(Intent.ACTION_SEND).apply {
            type = mimeType
            putExtra(Intent.EXTRA_STREAM, uri)
            putExtra(Intent.EXTRA_SUBJECT, filename)
            addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
        }
        try {
            activity.startActivity(Intent.createChooser(intent, "Dosyayı Paylaş"))
        } catch (_: ActivityNotFoundException) {
            Toast.makeText(activity, "Paylaşım uygulaması bulunamadı.", Toast.LENGTH_SHORT).show()
        }
    }

    private fun sanitizeFilename(raw: String?): String {
        val trimmed = (raw ?: "").trim()
        val cleaned = trimmed
            .replace(Regex("[\\\\/:*?\"<>|\\p{Cntrl}]"), "_")
            .replace(Regex("\\s+"), " ")
            .trim('.', ' ')
        return cleaned.ifBlank { "SelcukluAkademi_Dosya" }.take(140)
    }
}
