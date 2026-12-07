param(
    [string]$PortalDir = (Join-Path $PSScriptRoot '..\..\site'),
    [string]$AolDir    = (Join-Path $PSScriptRoot '..\..\aol'),
    [string]$AofDir    = (Join-Path $PSScriptRoot '..\..\aof')
)

$ErrorActionPreference = 'Stop'
$wwwDir = Join-Path $PSScriptRoot '..\app\src\main\assets\www'
$utf8NoBom = New-Object System.Text.UTF8Encoding($false)

function Write-Utf8([string]$path, [string]$content) {
    $dir = Split-Path -Parent $path
    if (-not (Test-Path $dir)) { New-Item -ItemType Directory -Force -Path $dir | Out-Null }
    [System.IO.File]::WriteAllText($path, $content, $utf8NoBom)
}

function Patch-OfflineWeb([string]$content, [bool]$injectBridge) {
    # Replace external CDN JS libraries with local /vendor/ copies
    $replacements = @(
        @('https://cdn.tailwindcss.com', '/vendor/tailwindcss.js'),
        @('https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js', '/vendor/pdf.min.js'),
        @('https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js', '/vendor/pdf.worker.min.js'),
        @('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js', '/vendor/jspdf.umd.min.js'),
        @('https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js', '/vendor/pdf-lib.min.js'),
        @('https://unpkg.com/lucide@latest', '/vendor/lucide.min.js'),
        @('https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js', '/vendor/qrcode.min.js'),
        @('https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.min.js', '/vendor/jsQR.min.js'),
        @('https://cdn.jsdelivr.net/npm/xlsx-js-style@1.2.0/dist/xlsx.bundle.js', '/vendor/xlsx.bundle.js')
    )
    foreach ($pair in $replacements) {
        $content = $content.Replace($pair[0], $pair[1])
    }

    # Replace Google Fonts stylesheets with local fonts.css and remove preconnects
    $content = [regex]::Replace($content, '<link[^>]+href="https://fonts\.googleapis\.com/css2\?[^"]+"[^>]*>', '<link rel="stylesheet" href="/vendor/fonts/fonts.css" />')
    $content = [regex]::Replace($content, '<link[^>]+href="https://fonts\.g(?:oogleapis|static)\.com"[^>]*>\r?\n?', '')

    # Remove external Google Analytics script tag (keep trackEvent/gtag stubs intact so nothing breaks offline)
    $content = [regex]::Replace($content, '<script[^>]+src="https://www\.googletagmanager\.com/gtag/js[^"]*"[^>]*></script>\r?\n?', '')

    # Inject android-bridge.js right after <head>
    if ($injectBridge -and ($content -notmatch '/android-bridge\.js')) {
        $content = [regex]::Replace($content, '(<head[^>]*>)', "`$1`n  <script src=`"/android-bridge.js`"></script>", 1)
    }

    return $content
}

Write-Host "1) Bundling Portal from $PortalDir..."
$portalHtml = Get-Content (Join-Path $PortalDir 'index.html') -Raw -Encoding UTF8
Write-Utf8 (Join-Path $wwwDir 'index.html') (Patch-OfflineWeb $portalHtml $true)
Copy-Item -Force (Join-Path $PortalDir 'app.js') (Join-Path $wwwDir 'app.js')
Copy-Item -Force (Join-Path $PortalDir 'style.css') (Join-Path $wwwDir 'style.css')
Copy-Item -Force (Join-Path $PortalDir 'logo.png') (Join-Path $wwwDir 'logo.png')
if (Test-Path (Join-Path $PortalDir 'logo-outline.png')) {
    Copy-Item -Force (Join-Path $PortalDir 'logo-outline.png') (Join-Path $wwwDir 'logo-outline.png')
}

Write-Host "2) Bundling AÖL Sınav Atölyesi from $AolDir..."
$aolOut = Join-Path $wwwDir 'aol'
New-Item -ItemType Directory -Force -Path $aolOut | Out-Null
$aolHtml = Get-Content (Join-Path $AolDir 'index.html') -Raw -Encoding UTF8
Write-Utf8 (Join-Path $aolOut 'index.html') (Patch-OfflineWeb $aolHtml $true)
Copy-Item -Force (Join-Path $AolDir 'logo.png') (Join-Path $aolOut 'logo.png')
if (Test-Path (Join-Path $AolDir 'logo-outline.png')) {
    Copy-Item -Force (Join-Path $AolDir 'logo-outline.png') (Join-Path $aolOut 'logo-outline.png')
}

Write-Host "3) Bundling AÖF Quiz Atölyesi from $AofDir..."
$aofOut = Join-Path $wwwDir 'aof'
New-Item -ItemType Directory -Force -Path (Join-Path $aofOut 'css'), (Join-Path $aofOut 'js'), (Join-Path $aofOut 'assets') | Out-Null
$aofHtml = Get-Content (Join-Path $AofDir 'index.html') -Raw -Encoding UTF8
Write-Utf8 (Join-Path $aofOut 'index.html') (Patch-OfflineWeb $aofHtml $true)
$aofJs = Get-Content (Join-Path $AofDir 'js\app.js') -Raw -Encoding UTF8
Write-Utf8 (Join-Path $aofOut 'js\app.js') (Patch-OfflineWeb $aofJs $false)
Copy-Item -Force (Join-Path $AofDir 'css\style.css') (Join-Path $aofOut 'css\style.css')
Copy-Item -Force (Join-Path $AofDir 'assets\*') (Join-Path $aofOut 'assets\')

# Verify zero external CDN script/font links remain in bundled HTML/JS
$checkFiles = @(
    (Join-Path $wwwDir 'index.html'),
    (Join-Path $wwwDir 'aol\index.html'),
    (Join-Path $wwwDir 'aof\index.html'),
    (Join-Path $wwwDir 'aof\js\app.js')
)
$badPatterns = 'cdn\.tailwindcss\.com|cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net|unpkg\.com|fonts\.googleapis\.com|fonts\.gstatic\.com|googletagmanager\.com'
$leaks = Select-String -Path $checkFiles -Pattern $badPatterns
if ($leaks) {
    Write-Error "External CDN references still found:`n$($leaks | Out-String)"
    exit 1
}

Write-Host "ALL 3 WEB APPS BUNDLED 100% OFFLINE SUCCESSFULLY!"
