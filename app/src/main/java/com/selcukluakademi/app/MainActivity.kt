package com.selcukluakademi.app

import android.Manifest
import android.annotation.SuppressLint
import android.content.ActivityNotFoundException
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Color
import android.net.Uri
import android.os.Bundle
import android.provider.MediaStore
import android.view.ViewGroup
import android.webkit.JsPromptResult
import android.webkit.JsResult
import android.webkit.PermissionRequest
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.EditText
import android.widget.FrameLayout
import android.widget.Toast
import androidx.activity.OnBackPressedCallback
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AppCompatActivity
import androidx.core.content.ContextCompat
import androidx.core.content.FileProvider
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import androidx.webkit.WebViewAssetLoader
import com.google.android.material.dialog.MaterialAlertDialogBuilder
import java.io.File

class MainActivity : AppCompatActivity() {

    companion object {
        private const val APP_HOST = "appassets.androidplatform.net"
        private const val START_URL = "https://$APP_HOST/"
    }

    private lateinit var rootContainer: FrameLayout
    private lateinit var webView: WebView
    private lateinit var assetLoader: WebViewAssetLoader

    private var pendingFileCallback: ValueCallback<Array<Uri>>? = null
    private var pendingCameraPhotoUri: Uri? = null
    private var pendingCameraAction: (() -> Unit)? = null
    private var pendingWebPermissionRequest: PermissionRequest? = null
    private var lastBackPressTime: Long = 0L

    // 1. Klasörden Orijinal Boyutta (Sıkıştırmasız) Dosya Seçici — ACTION_OPEN_DOCUMENT
    private val documentPickerLauncher =
        registerForActivityResult(ActivityResultContracts.StartActivityForResult()) { result ->
            val callback = pendingFileCallback
            pendingFileCallback = null
            if (callback == null) return@registerForActivityResult

            if (result.resultCode != RESULT_OK || result.data == null) {
                callback.onReceiveValue(null)
                return@registerForActivityResult
            }

            val data = result.data!!
            val uris = mutableListOf<Uri>()

            val clipData = data.clipData
            if (clipData != null) {
                for (i in 0 until clipData.itemCount) {
                    clipData.getItemAt(i)?.uri?.let { uris.add(it) }
                }
            } else {
                data.data?.let { uris.add(it) }
            }

            callback.onReceiveValue(if (uris.isEmpty()) null else uris.toTypedArray())
        }

    // 2. Tam Çözünürlüklü Yerel Kamera Fotoğrafı (FileProvider EXTRA_OUTPUT)
    private val cameraCaptureLauncher =
        registerForActivityResult(ActivityResultContracts.StartActivityForResult()) { result ->
            val callback = pendingFileCallback
            val photoUri = pendingCameraPhotoUri
            pendingFileCallback = null
            pendingCameraPhotoUri = null

            if (callback == null) return@registerForActivityResult

            if (result.resultCode == RESULT_OK && photoUri != null) {
                callback.onReceiveValue(arrayOf(photoUri))
            } else {
                callback.onReceiveValue(null)
            }
        }

    // 3. Çalışma Zamanı Kamera İzni
    private val cameraPermissionLauncher =
        registerForActivityResult(ActivityResultContracts.RequestPermission()) { granted ->
            val webReq = pendingWebPermissionRequest
            pendingWebPermissionRequest = null
            if (webReq != null) {
                if (granted) {
                    webReq.grant(webReq.resources)
                } else {
                    webReq.deny()
                    Toast.makeText(this, "Kamera izni verilmedi.", Toast.LENGTH_SHORT).show()
                }
                return@registerForActivityResult
            }

            val action = pendingCameraAction
            pendingCameraAction = null
            if (granted) {
                action?.invoke()
            } else {
                clearPendingFileCallback()
                Toast.makeText(
                    this,
                    "Optik tarama kamerası için kamera izni gereklidir.",
                    Toast.LENGTH_SHORT
                ).show()
            }
        }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        rootContainer = FrameLayout(this).apply {
            layoutParams = ViewGroup.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT
            )
            setBackgroundColor(Color.parseColor("#0F4C81"))
        }

        webView = WebView(this).apply {
            layoutParams = FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT
            )
            setLayerType(android.view.View.LAYER_TYPE_HARDWARE, null)
        }
        rootContainer.addView(webView)
        setContentView(rootContainer)

        // Android 15 (API 35) edge-to-edge güvenli sistem çubuğu ve klavye boşlukları
        ViewCompat.setOnApplyWindowInsetsListener(rootContainer) { view, insets ->
            val bars = insets.getInsets(
                WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.ime()
            )
            view.setPadding(bars.left, bars.top, bars.right, bars.bottom)
            insets
        }

        assetLoader = WebViewAssetLoader.Builder()
            .setDomain(APP_HOST)
            .addPathHandler("/", OfflineAssetPathHandler(this))
            .build()

        configureWebView()
        setupBackNavigation()

        if (savedInstanceState != null) {
            webView.restoreState(savedInstanceState)
        } else {
            webView.loadUrl(START_URL)
        }
    }

    @SuppressLint("SetJavaScriptEnabled")
    private fun configureWebView() {
        val settings = webView.settings
        settings.javaScriptEnabled = true
        settings.domStorageEnabled = true
        settings.databaseEnabled = true
        settings.allowFileAccess = false
        settings.allowContentAccess = true
        settings.mediaPlaybackRequiresUserGesture = false
        settings.cacheMode = WebSettings.LOAD_DEFAULT
        settings.setSupportZoom(true)
        settings.builtInZoomControls = true
        settings.displayZoomControls = false
        settings.useWideViewPort = true
        settings.loadWithOverviewMode = true
        settings.mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW

        webView.addJavascriptInterface(
            AndroidBridge(this, rootContainer),
            "AndroidBridge"
        )

        webView.webViewClient = object : WebViewClient() {
            override fun shouldInterceptRequest(
                view: WebView,
                request: WebResourceRequest
            ): WebResourceResponse? {
                if (request.url.host == APP_HOST) {
                    return assetLoader.shouldInterceptRequest(request.url)
                }
                return super.shouldInterceptRequest(view, request)
            }

            override fun shouldOverrideUrlLoading(
                view: WebView,
                request: WebResourceRequest
            ): Boolean {
                val uri = request.url
                if (uri.host == APP_HOST) {
                    return false
                }
                val scheme = uri.scheme?.lowercase()
                if (scheme == "http" || scheme == "https" || scheme == "mailto" || scheme == "tel") {
                    try {
                        startActivity(Intent(Intent.ACTION_VIEW, uri))
                    } catch (_: ActivityNotFoundException) {
                        Toast.makeText(
                            this@MainActivity,
                            "Bağlantı açılamadı.",
                            Toast.LENGTH_SHORT
                        ).show()
                    }
                    return true
                }
                return false
            }
        }

        webView.webChromeClient = object : WebChromeClient() {
            override fun onShowFileChooser(
                webView: WebView,
                filePathCallback: ValueCallback<Array<Uri>>,
                fileChooserParams: FileChooserParams
            ): Boolean {
                clearPendingFileCallback()
                pendingFileCallback = filePathCallback

                if (fileChooserParams.isCaptureEnabled) {
                    launchFullResCamera()
                } else {
                    launchOriginalFolderFilePicker(fileChooserParams)
                }
                return true
            }

            override fun onPermissionRequest(request: PermissionRequest) {
                val wantsVideo = request.resources.contains(PermissionRequest.RESOURCE_VIDEO_CAPTURE)
                if (!wantsVideo) {
                    request.deny()
                    return
                }
                if (request.origin?.host != APP_HOST) {
                    request.deny()
                    return
                }
                if (hasCameraPermission()) {
                    request.grant(request.resources)
                } else {
                    pendingWebPermissionRequest = request
                    cameraPermissionLauncher.launch(Manifest.permission.CAMERA)
                }
            }

            override fun onJsAlert(
                view: WebView,
                url: String,
                message: String,
                result: JsResult
            ): Boolean {
                MaterialAlertDialogBuilder(this@MainActivity)
                    .setTitle(getString(R.string.app_name))
                    .setMessage(message)
                    .setPositiveButton("Tamam") { _, _ -> result.confirm() }
                    .setOnCancelListener { result.cancel() }
                    .show()
                return true
            }

            override fun onJsConfirm(
                view: WebView,
                url: String,
                message: String,
                result: JsResult
            ): Boolean {
                MaterialAlertDialogBuilder(this@MainActivity)
                    .setTitle(getString(R.string.app_name))
                    .setMessage(message)
                    .setPositiveButton("Evet") { _, _ -> result.confirm() }
                    .setNegativeButton("İptal") { _, _ -> result.cancel() }
                    .setOnCancelListener { result.cancel() }
                    .show()
                return true
            }

            override fun onJsPrompt(
                view: WebView,
                url: String,
                message: String,
                defaultValue: String?,
                result: JsPromptResult
            ): Boolean {
                val input = EditText(this@MainActivity).apply {
                    setText(defaultValue ?: "")
                }
                MaterialAlertDialogBuilder(this@MainActivity)
                    .setTitle(getString(R.string.app_name))
                    .setMessage(message)
                    .setView(input)
                    .setPositiveButton("Tamam") { _, _ -> result.confirm(input.text.toString()) }
                    .setNegativeButton("İptal") { _, _ -> result.cancel() }
                    .setOnCancelListener { result.cancel() }
                    .show()
                return true
            }
        }
    }

    /**
     * Galeri sıkıştırmasını tamamen devre dışı bırakmak için HER ZAMAN sistemin
     * Dosyalar / Klasörler yöneticisini (ACTION_OPEN_DOCUMENT) açar.
     * Bu sayede optik form / karekod görselleri birebir orijinal boyutunda okunur.
     */
    private fun launchOriginalFolderFilePicker(params: WebChromeClient.FileChooserParams) {
        val isMultiple = params.mode == WebChromeClient.FileChooserParams.MODE_OPEN_MULTIPLE
        val acceptTypes = params.acceptTypes
            .map { it.trim().lowercase() }
            .filter { it.isNotEmpty() }

        val isImageOnly = acceptTypes.isNotEmpty() && acceptTypes.all {
            it == "image/*" || it.startsWith("image/") ||
                it in listOf(".png", ".jpg", ".jpeg", ".webp")
        }
        val isPdfOnly = acceptTypes.isNotEmpty() && acceptTypes.all {
            it == "application/pdf" || it == ".pdf"
        }

        val intent = Intent(Intent.ACTION_OPEN_DOCUMENT).apply {
            addCategory(Intent.CATEGORY_OPENABLE)
            putExtra(Intent.EXTRA_ALLOW_MULTIPLE, isMultiple)
            addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
            type = when {
                isImageOnly -> "image/*"
                isPdfOnly -> "application/pdf"
                else -> "*/*"
            }
        }

        try {
            documentPickerLauncher.launch(intent)
        } catch (_: ActivityNotFoundException) {
            clearPendingFileCallback()
            Toast.makeText(this, "Dosya yöneticisi bulunamadı.", Toast.LENGTH_SHORT).show()
        }
    }

    /**
     * Kamera ile optik form çekiminde düşük çözünürlüklü thumbnail yerine
     * FileProvider EXTRA_OUTPUT ile tam çözünürlüklü orijinal JPEG çeker.
     */
    private fun launchFullResCamera() {
        val openCamera = {
            try {
                val captureDir = File(cacheDir, "camera_captures").apply { mkdirs() }
                // Eski geçici çekimleri temizle
                captureDir.listFiles()?.forEach { old ->
                    if (System.currentTimeMillis() - old.lastModified() > 3600_000L) {
                        old.delete()
                    }
                }
                val photoFile = File(captureDir, "omr_${System.currentTimeMillis()}.jpg")
                val photoUri = FileProvider.getUriForFile(
                    this,
                    "$packageName.fileprovider",
                    photoFile
                )
                pendingCameraPhotoUri = photoUri

                val intent = Intent(MediaStore.ACTION_IMAGE_CAPTURE).apply {
                    putExtra(MediaStore.EXTRA_OUTPUT, photoUri)
                    addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION)
                    addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
                }
                cameraCaptureLauncher.launch(intent)
            } catch (_: Exception) {
                clearPendingFileCallback()
                Toast.makeText(this, "Kamera açılamadı.", Toast.LENGTH_SHORT).show()
            }
        }

        if (hasCameraPermission()) {
            openCamera()
        } else {
            pendingCameraAction = openCamera
            cameraPermissionLauncher.launch(Manifest.permission.CAMERA)
        }
    }

    private fun hasCameraPermission(): Boolean {
        return ContextCompat.checkSelfPermission(
            this,
            Manifest.permission.CAMERA
        ) == PackageManager.PERMISSION_GRANTED
    }

    private fun clearPendingFileCallback() {
        pendingFileCallback?.onReceiveValue(null)
        pendingFileCallback = null
        pendingCameraPhotoUri = null
    }

    private fun setupBackNavigation() {
        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                if (webView.canGoBack()) {
                    webView.goBack()
                    return
                }
                val currentUrl = webView.url ?: ""
                if (currentUrl.contains("/aol") || currentUrl.contains("/aof")) {
                    webView.loadUrl(START_URL)
                    return
                }
                val now = System.currentTimeMillis()
                if (now - lastBackPressTime < 2000L) {
                    finish()
                } else {
                    lastBackPressTime = now
                    Toast.makeText(
                        this@MainActivity,
                        "Çıkmak için tekrar geri basın",
                        Toast.LENGTH_SHORT
                    ).show()
                }
            }
        })
    }

    override fun onSaveInstanceState(outState: Bundle) {
        super.onSaveInstanceState(outState)
        webView.saveState(outState)
    }

    override fun onDestroy() {
        clearPendingFileCallback()
        webView.destroy()
        super.onDestroy()
    }
}
