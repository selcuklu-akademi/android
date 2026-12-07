$ErrorActionPreference = 'Stop'
$vendorDir = Join-Path $PSScriptRoot '..\app\src\main\assets\www\vendor'
$fontsDir = Join-Path $vendorDir 'fonts'
New-Item -ItemType Directory -Force -Path $vendorDir, $fontsDir | Out-Null

[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12

$libs = @{
    'tailwindcss.js'     = 'https://cdn.tailwindcss.com'
    'pdf.min.js'         = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js'
    'pdf.worker.min.js'  = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js'
    'jspdf.umd.min.js'   = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js'
    'pdf-lib.min.js'     = 'https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js'
    'lucide.min.js'      = 'https://unpkg.com/lucide@latest/dist/umd/lucide.min.js'
    'qrcode.min.js'      = 'https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js'
    'jsQR.min.js'        = 'https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.min.js'
    'xlsx.bundle.js'     = 'https://cdn.jsdelivr.net/npm/xlsx-js-style@1.2.0/dist/xlsx.bundle.js'
}

foreach ($name in $libs.Keys) {
    $url = $libs[$name]
    $out = Join-Path $vendorDir $name
    Write-Host "Downloading $name..."
    Invoke-WebRequest -Uri $url -OutFile $out -UseBasicParsing
    $size = (Get-Item $out).Length
    if ($size -lt 1000) {
        throw "Downloaded file $name is unexpectedly small ($size bytes)"
    }
    Write-Host "  OK ($size bytes)"
}

# Download Google Fonts (Inter + Plus Jakarta Sans) as local woff2 with Turkish latin-ext support
$ua = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36'
$fontUrls = @(
    'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap',
    'https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap'
)

$combinedCss = New-Object System.Text.StringBuilder
$fontIdx = 0

foreach ($cssUrl in $fontUrls) {
    Write-Host "Fetching font CSS: $cssUrl"
    $resp = Invoke-WebRequest -Uri $cssUrl -Headers @{ 'User-Agent' = $ua } -UseBasicParsing
    $css = $resp.Content

    # Keep only latin and latin-ext blocks (includes all Turkish characters)
    $blocks = [regex]::Matches($css, '/\*\s*(latin|latin-ext)\s*\*/\s*@font-face\s*\{[^}]+\}')
    foreach ($b in $blocks) {
        $blockText = $b.Value
        $urlMatch = [regex]::Match($blockText, 'url\((https://[^)]+\.woff2)\)')
        if ($urlMatch.Success) {
            $fontIdx++
            $woffUrl = $urlMatch.Groups[1].Value
            $localFile = "font_$fontIdx.woff2"
            $localPath = Join-Path $fontsDir $localFile
            Invoke-WebRequest -Uri $woffUrl -OutFile $localPath -UseBasicParsing
            $patchedBlock = $blockText.Replace($woffUrl, "./$localFile")
            [void]$combinedCss.AppendLine($patchedBlock)
        }
    }
}

$fontsCssPath = Join-Path $fontsDir 'fonts.css'
[System.IO.File]::WriteAllText($fontsCssPath, $combinedCss.ToString(), (New-Object System.Text.UTF8Encoding($false)))
Write-Host "Fonts downloaded: $fontIdx woff2 files -> $fontsCssPath"
