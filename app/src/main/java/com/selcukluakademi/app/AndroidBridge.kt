package com.selcukluakademi.app

import android.content.ActivityNotFoundException
import android.content.ContentValues
import android.content.Intent
import android.content.res.ColorStateList
import android.graphics.BitmapFactory
import android.graphics.Color
import android.media.MediaScannerConnection
import android.net.Uri
import android.os.Build
import android.os.Environment
import android.provider.MediaStore
import android.util.Base64
import android.view.LayoutInflater
import android.view.View
import android.webkit.JavascriptInterface
import android.widget.FrameLayout
import android.widget.TextView
import android.widget.Toast
import androidx.annotation.RequiresApi
import androidx.appcompat.app.AppCompatActivity
import androidx.core.content.FileProvider
import com.google.android.gms.tasks.Tasks
import com.google.android.material.bottomsheet.BottomSheetDialog
import com.google.android.material.button.MaterialButton
import com.google.mlkit.vision.barcode.BarcodeScanner
import com.google.mlkit.vision.barcode.BarcodeScannerOptions
import com.google.mlkit.vision.barcode.BarcodeScanning
import com.google.mlkit.vision.barcode.common.Barcode
import com.google.mlkit.vision.common.InputImage
import org.json.JSONObject
import java.io.BufferedOutputStream
import java.io.File
import java.io.FileInputStream
import java.io.FileOutputStream
import java.io.OutputStream
import java.util.Locale
import java.util.UUID
import java.util.concurrent.ConcurrentHashMap
import java.util.concurrent.TimeUnit

/**
 * 1) WebView içindeki tüm PDF (jsPDF, pdf-lib), Excel (XLSX.writeFile) ve AÖF JSON/.aofquiz
 *    çıktılarını parça parça alıp modern Material 3 Alt Paneli ile sunar:
 *    - Dosyayı Aç
 *    - Paylaş (WhatsApp, Telegram, E-posta...)
 *    - Telefona Kaydet (İndirilenler / SelcukluAkademi)
 *
 * 2) %100 çevrimdışı gömülü Google ML Kit QR motoru ile optik formlardaki karekodları
 *    ~20-35 milisaniyede çözüp JS tarafına koordinatlarıyla birlikte döndürür.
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

    private val qrScanner: BarcodeScanner by lazy {
        val options = BarcodeScannerOptions.Builder()
            .setBarcodeFormats(Barcode.FORMAT_QR_CODE)
            .build()
        BarcodeScanning.getClient(options)
    }

    /**
     * WebView'ın arka plan JavaBridge iş parçacığında çalışır (UI'ı kilitlemez).
     * Verilen JPEG Base64 görüntüsündeki QR kodu yerel ML Kit ile çözer ve
     * jsQR ile birebir uyumlu JSON döndürür; bulamazsa "" döner.
     */
    @JavascriptInterface
    fun decodeQrFromJpegBase64(base64Jpeg: String?): String {
        if (base64Jpeg.isNullOrBlank()) return ""
        return try {
            val bytes = Base64.decode(base64Jpeg, Base64.DEFAULT)
            val bitmap = BitmapFactory.decodeByteArray(bytes, 0, bytes.size) ?: return ""
            try {
                val inputImage = InputImage.fromBitmap(bitmap, 0)
                val barcodes = Tasks.await(qrScanner.process(inputImage), 3, TimeUnit.SECONDS)
                val qr = barcodes.firstOrNull { !it.rawValue.isNullOrEmpty() } ?: return ""

                val result = JSONObject()
                result.put("data", qr.rawValue)

                val pts = qr.cornerPoints
                if (pts != null && pts.size >= 4) {
                    val loc = JSONObject()
                    loc.put("topLeftCorner", pointJson(pts[0].x, pts[0].y))
                    loc.put("topRightCorner", pointJson(pts[1].x, pts[1].y))
                    loc.put("bottomRightCorner", pointJson(pts[2].x, pts[2].y))
                    loc.put("bottomLeftCorner", pointJson(pts[3].x, pts[3].y))
                    result.put("location", loc)
                } else {
                    val box = qr.boundingBox
                    if (box != null) {
                        val loc = JSONObject()
                        loc.put("topLeftCorner", pointJson(box.left, box.top))
                        loc.put("topRightCorner", pointJson(box.right, box.top))
                        loc.put("bottomRightCorner", pointJson(box.right, box.bottom))
                        loc.put("bottomLeftCorner", pointJson(box.left, box.bottom))
                        result.put("location", loc)
                    }
                }
                result.toString()
            } finally {
                bitmap.recycle()
            }
        } catch (_: Exception) {
            ""
        }
    }

    private fun pointJson(x: Int, y: Int): JSONObject {
        return JSONObject().apply {
            put("x", x)
            put("y", y)
        }
    }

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

            // Dosyayı önce önbellekteki paylaşım klasörüne al — kullanıcı Aç / Paylaş / Kaydet seçsin
            val sharedDir = File(activity.cacheDir, "shared_files").apply { mkdirs() }
            cleanupOldCacheFiles(sharedDir)

            val readyFile = File(sharedDir, transfer.filename)
            if (readyFile.exists()) readyFile.delete()
            if (!transfer.tempFile.renameTo(readyFile)) {
                FileOutputStream(readyFile).use { out -> copyStream(transfer.tempFile, out) }
                transfer.tempFile.delete()
            }

            val shareUri = FileProvider.getUriForFile(
                activity,
                "${activity.packageName}.fileprovider",
                readyFile
            )
            val fileSizeBytes = readyFile.length()

            activity.runOnUiThread {
                showFileReadyBottomSheet(
                    file = readyFile,
                    shareUri = shareUri,
                    filename = transfer.filename,
                    mimeType = transfer.mimeType,
                    sizeBytes = fileSizeBytes
                )
            }
        } catch (_: Exception) {
            runCatching { transfer.stream.close() }
            transfer.tempFile.delete()
            activity.runOnUiThread {
                Toast.makeText(activity, "Dosya hazırlanırken hata oluştu.", Toast.LENGTH_LONG).show()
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

    private fun showFileReadyBottomSheet(
        file: File,
        shareUri: Uri,
        filename: String,
        mimeType: String,
        sizeBytes: Long
    ) {
        if (activity.isFinishing || activity.isDestroyed) return

        val dialog = BottomSheetDialog(activity)
        val view = LayoutInflater.from(activity).inflate(R.layout.bottom_sheet_file_ready, null)
        dialog.setContentView(view)

        dialog.setOnShowListener {
            val bottomSheet = dialog.findViewById<View>(com.google.android.material.R.id.design_bottom_sheet)
            bottomSheet?.setBackgroundColor(Color.TRANSPARENT)
        }

        val iconBadge = view.findViewById<FrameLayout>(R.id.file_icon_badge)
        val tvName = view.findViewById<TextView>(R.id.tv_file_name)
        val tvMeta = view.findViewById<TextView>(R.id.tv_file_meta)
        val btnOpen = view.findViewById<MaterialButton>(R.id.btn_file_open)
        val btnShare = view.findViewById<MaterialButton>(R.id.btn_file_share)
        val btnSave = view.findViewById<MaterialButton>(R.id.btn_file_save)
        val btnClose = view.findViewById<MaterialButton>(R.id.btn_file_close)

        val (typeLabel, badgeColor) = describeFileType(filename, mimeType)
        iconBadge.backgroundTintList = ColorStateList.valueOf(badgeColor)
        tvName.text = filename
        tvMeta.text = "$typeLabel • ${formatFileSize(sizeBytes)}"

        btnOpen.setOnClickListener {
            openFile(shareUri, mimeType)
        }

        btnShare.setOnClickListener {
            shareFile(shareUri, mimeType, filename)
        }

        var alreadySaved = false
        btnSave.setOnClickListener {
            if (alreadySaved) return@setOnClickListener
            btnSave.isEnabled = false
            btnSave.text = "Kaydediliyor..."

            Thread {
                val savedUri = try {
                    saveToPublicDownloads(file, filename, mimeType)
                } catch (_: Exception) {
                    null
                }
                activity.runOnUiThread {
                    if (savedUri != null) {
                        alreadySaved = true
                        btnSave.text = "İndirilenler'e Kaydedildi"
                        btnSave.setIconResource(R.drawable.ic_check)
                        btnSave.setTextColor(Color.parseColor("#15803D"))
                        btnSave.iconTint = ColorStateList.valueOf(Color.parseColor("#15803D"))
                        btnSave.backgroundTintList = ColorStateList.valueOf(Color.parseColor("#F0FDF4"))
                        btnSave.strokeColor = ColorStateList.valueOf(Color.parseColor("#86EFAC"))
                        Toast.makeText(
                            activity,
                            "Kaydedildi: İndirilenler / SelcukluAkademi",
                            Toast.LENGTH_SHORT
                        ).show()
                    } else {
                        btnSave.isEnabled = true
                        btnSave.text = "Telefona Kaydet (İndirilenler)"
                        Toast.makeText(activity, "Dosya kaydedilemedi.", Toast.LENGTH_LONG).show()
                    }
                }
            }.start()
        }

        btnClose.setOnClickListener { dialog.dismiss() }
        dialog.show()
    }

    private fun describeFileType(filename: String, mimeType: String): Pair<String, Int> {
        val lower = filename.lowercase(Locale.ROOT)
        return when {
            lower.endsWith(".pdf") || mimeType == "application/pdf" ->
                "PDF Belgesi" to Color.parseColor("#DC2626")
            lower.endsWith(".xlsx") || lower.endsWith(".xls") || mimeType.contains("spreadsheet") || mimeType.contains("excel") ->
                "Excel Raporu" to Color.parseColor("#16A34A")
            lower.endsWith(".csv") ->
                "CSV Tablosu" to Color.parseColor("#0D9488")
            lower.endsWith(".aofquiz") || lower.endsWith(".json") ->
                "AÖF Yedek Dosyası" to Color.parseColor("#0284C7")
            else ->
                "Belge" to Color.parseColor("#0F4C81")
        }
    }

    private fun formatFileSize(bytes: Long): String {
        return when {
            bytes < 1024L -> "$bytes B"
            bytes < 1024L * 1024L -> String.format(Locale("tr", "TR"), "%.1f KB", bytes / 1024.0)
            else -> String.format(Locale("tr", "TR"), "%.2f MB", bytes / (1024.0 * 1024.0))
        }
    }

    private fun cleanupOldCacheFiles(dir: File) {
        val cutoff = System.currentTimeMillis() - 6L * 3600_000L
        dir.listFiles()?.forEach { f ->
            if (f.lastModified() < cutoff) f.delete()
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
