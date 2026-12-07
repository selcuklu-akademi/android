#!/usr/bin/env python3
"""
Syncs Selçuklu Akademi Portal, AÖL Sınav Atölyesi, and AÖF Quiz Atölyesi
into app/src/main/assets/www/ and rewrites all CDN references to local /vendor/ files.
Used both locally and inside GitHub Actions when refreshing web apps automatically.
"""
import argparse
import re
import shutil
import sys
from pathlib import Path

REPLACEMENTS = [
    ("https://cdn.tailwindcss.com", "/vendor/tailwindcss.js"),
    ("https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js", "/vendor/pdf.min.js"),
    ("https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js", "/vendor/pdf.worker.min.js"),
    ("https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js", "/vendor/jspdf.umd.min.js"),
    ("https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js", "/vendor/pdf-lib.min.js"),
    ("https://unpkg.com/lucide@latest", "/vendor/lucide.min.js"),
    ("https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js", "/vendor/qrcode.min.js"),
    ("https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.min.js", "/vendor/jsQR.min.js"),
    ("https://cdn.jsdelivr.net/npm/xlsx-js-style@1.2.0/dist/xlsx.bundle.js", "/vendor/xlsx.bundle.js"),
]

BAD_CDN_RE = re.compile(
    r"cdn\.tailwindcss\.com|cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net|"
    r"unpkg\.com|fonts\.googleapis\.com|fonts\.gstatic\.com|googletagmanager\.com"
)


def patch_offline(content: str, inject_bridge: bool) -> str:
    for old, new in REPLACEMENTS:
        content = content.replace(old, new)

    content = re.sub(
        r'<link[^>]+href="https://fonts\.googleapis\.com/css2\?[^"]+"[^>]*>',
        '<link rel="stylesheet" href="/vendor/fonts/fonts.css" />',
        content,
    )
    content = re.sub(
        r'<link[^>]+href="https://fonts\.g(?:oogleapis|static)\.com"[^>]*>\r?\n?',
        "",
        content,
    )
    content = re.sub(
        r'<script[^>]+src="https://www\.googletagmanager\.com/gtag/js[^"]*"[^>]*></script>\r?\n?',
        "",
        content,
    )
    if inject_bridge and "/android-bridge.js" not in content:
        content = re.sub(
            r"(<head[^>]*>)",
            r'\1\n  <script src="/android-bridge.js"></script>',
            content,
            count=1,
        )
    return content


def copy_if_exists(src: Path, dst: Path) -> None:
    if src.exists():
        dst.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(src, dst)


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--portal", required=True, type=Path)
    parser.add_argument("--aol", required=True, type=Path)
    parser.add_argument("--aof", required=True, type=Path)
    parser.add_argument(
        "--www",
        type=Path,
        default=Path(__file__).resolve().parent.parent / "app/src/main/assets/www",
    )
    args = parser.parse_args()
    www = args.www

    # 1. Portal
    (www / "index.html").write_text(
        patch_offline((args.portal / "index.html").read_text(encoding="utf-8"), True),
        encoding="utf-8",
    )
    for f in ["app.js", "style.css", "logo.png", "logo-outline.png"]:
        copy_if_exists(args.portal / f, www / f)

    # 2. AÖL
    aol_out = www / "aol"
    aol_out.mkdir(parents=True, exist_ok=True)
    (aol_out / "index.html").write_text(
        patch_offline((args.aol / "index.html").read_text(encoding="utf-8"), True),
        encoding="utf-8",
    )
    for f in ["logo.png", "logo-outline.png"]:
        copy_if_exists(args.aol / f, aol_out / f)

    # 3. AÖF
    aof_out = www / "aof"
    (aof_out / "css").mkdir(parents=True, exist_ok=True)
    (aof_out / "js").mkdir(parents=True, exist_ok=True)
    (aof_out / "assets").mkdir(parents=True, exist_ok=True)
    (aof_out / "index.html").write_text(
        patch_offline((args.aof / "index.html").read_text(encoding="utf-8"), True),
        encoding="utf-8",
    )
    (aof_out / "js/app.js").write_text(
        patch_offline((args.aof / "js/app.js").read_text(encoding="utf-8"), False),
        encoding="utf-8",
    )
    copy_if_exists(args.aof / "css/style.css", aof_out / "css/style.css")
    for asset in (args.aof / "assets").glob("*"):
        if asset.is_file():
            copy_if_exists(asset, aof_out / "assets" / asset.name)

    # Verify zero CDN leaks
    for check in [www / "index.html", aol_out / "index.html", aof_out / "index.html", aof_out / "js/app.js"]:
        text = check.read_text(encoding="utf-8")
        m = BAD_CDN_RE.search(text)
        if m:
            print(f"ERROR: External CDN reference '{m.group(0)}' remained in {check}", file=sys.stderr)
            return 1

    print("All 3 web apps synced & verified 100% offline.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
