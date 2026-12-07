(function () {
  'use strict';

  const bridge = window.AndroidBridge;
  if (!bridge) return;

  window.isSelcukluAndroidApp = true;

  // 1. APK içinde Service Worker kaydını engelle (APK güncellemelerinde eski önbellek takılmasın)
  try {
    if ('serviceWorker' in navigator && navigator.serviceWorker) {
      navigator.serviceWorker.register = function () {
        return Promise.resolve({
          unregister: function () { return Promise.resolve(true); }
        });
      };
    }
  } catch (_) {}

  // 2. Android WebView GPU -> CPU getImageData tıkanmasını tamamen gider (optik & PDF 3-5x hızlanır)
  try {
    const origGetContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, attrs) {
      if (type === '2d') {
        if (!attrs) {
          return origGetContext.call(this, type, { willReadFrequently: true });
        }
        if (attrs.willReadFrequently === undefined) {
          return origGetContext.call(this, type, Object.assign({}, attrs, { willReadFrequently: true }));
        }
      }
      return origGetContext.apply(this, arguments);
    };
  } catch (_) {}

  // 3. Portal sayfasında 120Hz akıcı GPU geçişi + kütüphane ön-ısıtma (prefetch)
  const isPortalPage = (location.pathname === '/' || location.pathname === '/index.html');
  if (isPortalPage) {
    try {
      const perfStyle = document.createElement('style');
      perfStyle.textContent = [
        '.bg-orb { animation: none !important; filter: blur(48px) !important; opacity: 0.28 !important; }',
        '.topbar-badge, .theme-toggle, .pill-btn, .workshop-tile, .tile-icon-box { backdrop-filter: none !important; -webkit-backdrop-filter: none !important; }',
        '.launch-veil { display: none !important; }',
        '.sa-fast-nav { opacity: 0.55 !important; transform: scale(0.97) !important; transition: opacity 0.14s ease-out, transform 0.14s ease-out !important; }'
      ].join('\n');
      document.head.appendChild(perfStyle);
    } catch (_) {}
  }

  // 4. Blob URL takibi (yalnızca indirilebilir dosyalar için; OMR fotoğraf blob'larını bellekte tutma!)
  const blobRegistry = new Map();
  const origCreateObjectURL = URL.createObjectURL.bind(URL);
  const origRevokeObjectURL = URL.revokeObjectURL.bind(URL);

  URL.createObjectURL = function (obj) {
    const url = origCreateObjectURL(obj);
    if (obj instanceof Blob) {
      const mime = (obj.type || '').toLowerCase();
      if (!mime.startsWith('image/')) {
        blobRegistry.set(url, obj);
      }
    }
    return url;
  };

  URL.revokeObjectURL = function (url) {
    if (blobRegistry.has(url)) {
      // Asenkron indirme köprüsü okuyabilsin diye silmeyi kısa süre geciktir
      setTimeout(function () {
        blobRegistry.delete(url);
        try { origRevokeObjectURL(url); } catch (_) {}
      }, 15000);
    } else {
      try { origRevokeObjectURL(url); } catch (_) {}
    }
  };

  function inferMime(filename, fallback) {
    if (fallback && fallback !== 'application/octet-stream') return fallback;
    const lower = (filename || '').toLowerCase();
    if (lower.endsWith('.pdf')) return 'application/pdf';
    if (lower.endsWith('.xlsx')) return 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
    if (lower.endsWith('.xls')) return 'application/vnd.ms-excel';
    if (lower.endsWith('.csv')) return 'text/csv';
    if (lower.endsWith('.json') || lower.endsWith('.aofquiz')) return 'application/json';
    if (lower.endsWith('.png')) return 'image/png';
    if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) return 'image/jpeg';
    return fallback || 'application/octet-stream';
  }

  function inferFilename(downloadAttr, mime) {
    if (downloadAttr && downloadAttr.trim()) return downloadAttr.trim();
    if (mime === 'application/pdf') return 'SelcukluAkademi.pdf';
    if (mime && mime.includes('spreadsheetml')) return 'SelcukluAkademi.xlsx';
    if (mime === 'application/json') return 'SelcukluAkademi.json';
    return 'SelcukluAkademi_Dosya';
  }

  function readChunkAsBase64(blobSlice) {
    return new Promise(function (resolve, reject) {
      const reader = new FileReader();
      reader.onload = function () {
        const result = String(reader.result || '');
        const commaIdx = result.indexOf(',');
        resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
      };
      reader.onerror = function () {
        reject(reader.error || new Error('Dosya okuma hatası'));
      };
      reader.readAsDataURL(blobSlice);
    });
  }

  async function sendBlobToAndroid(blob, rawFilename) {
    const mime = inferMime(rawFilename, blob.type);
    const filename = inferFilename(rawFilename, mime);
    const CHUNK_SIZE = 384 * 1024; // 384 KB ham byte (~512 KB base64)

    let transferId = '';
    try {
      transferId = bridge.beginDownload(filename, mime);
      if (!transferId) throw new Error('İndirme başlatılamadı');

      let offset = 0;
      while (offset < blob.size) {
        const slice = blob.slice(offset, Math.min(offset + CHUNK_SIZE, blob.size));
        const b64 = await readChunkAsBase64(slice);
        const ok = bridge.appendDownloadChunk(transferId, b64);
        if (!ok) throw new Error('Dosya parçası yazılamadı');
        offset += CHUNK_SIZE;
      }

      bridge.finishDownload(transferId);
    } catch (err) {
      console.error('[AndroidBridge] İndirme hatası:', err);
      if (transferId) {
        try { bridge.cancelDownload(transferId); } catch (_) {}
      }
      try { bridge.showToast('Dosya hazırlanırken hata oluştu.'); } catch (_) {}
    }
  }

  const handledAnchors = new WeakSet();

  async function handleAnchorDownload(anchor) {
    if (!anchor || handledAnchors.has(anchor)) return true;
    handledAnchors.add(anchor);

    const href = anchor.getAttribute('href') || anchor.href || '';
    const downloadName = anchor.getAttribute('download') || anchor.download || '';

    if (href.startsWith('blob:')) {
      let blob = blobRegistry.get(href);
      if (!blob) {
        try {
          const res = await fetch(href);
          blob = await res.blob();
        } catch (err) {
          console.error('[AndroidBridge] Blob fetch hatası:', err);
          return false;
        }
      }
      sendBlobToAndroid(blob, downloadName);
      return true;
    }

    if (href.startsWith('data:')) {
      try {
        const commaIdx = href.indexOf(',');
        const header = href.slice(5, commaIdx);
        const isBase64 = header.includes(';base64');
        const mime = (header.split(';')[0] || 'application/octet-stream').trim();
        const dataPart = href.slice(commaIdx + 1);
        let blob;
        if (isBase64) {
          const bin = atob(dataPart);
          const bytes = new Uint8Array(bin.length);
          for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
          blob = new Blob([bytes], { type: mime });
        } else {
          blob = new Blob([decodeURIComponent(dataPart)], { type: mime });
        }
        sendBlobToAndroid(blob, downloadName);
        return true;
      } catch (err) {
        console.error('[AndroidBridge] Data URI indirme hatası:', err);
        return false;
      }
    }

    return false;
  }

  function isInterceptableDownloadAnchor(el) {
    if (!el || !(el instanceof HTMLAnchorElement)) return false;
    const href = el.getAttribute('href') || el.href || '';
    const hasDownload = el.hasAttribute('download') || Boolean(el.download);
    return hasDownload && (href.startsWith('blob:') || href.startsWith('data:'));
  }

  // 5a. a.click() yakalayıcı (XLSX.writeFile, AÖF downloadJsonFile)
  const origAnchorClick = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function () {
    if (isInterceptableDownloadAnchor(this)) {
      handleAnchorDownload(this);
      return;
    }
    return origAnchorClick.apply(this, arguments);
  };

  // 5b. a.dispatchEvent(new MouseEvent('click')) yakalayıcı (jsPDF / FileSaver.js TÜM PDF indirmeleri!)
  const origDispatchEvent = EventTarget.prototype.dispatchEvent;
  EventTarget.prototype.dispatchEvent = function (event) {
    if (event && event.type === 'click' && isInterceptableDownloadAnchor(this)) {
      handleAnchorDownload(this);
      return false;
    }
    return origDispatchEvent.apply(this, arguments);
  };

  // 5c. Doğrudan tıklanan <a download> bağlantıları
  document.addEventListener('click', function (e) {
    const target = e.target && e.target.closest ? e.target.closest('a[download]') : null;
    if (!target || !isInterceptableDownloadAnchor(target)) return;
    e.preventDefault();
    e.stopPropagation();
    handleAnchorDownload(target);
  }, true);

  // 6. DOM hazır olunca: PWA buton gizleme + Portal hızlı geçiş + Yerel ML Kit QR hızlandırma
  document.addEventListener('DOMContentLoaded', function () {
    // PWA yükle butonunu gizle
    try {
      const installBtn = document.getElementById('pwa-install-btn');
      if (installBtn) installBtn.style.display = 'none';
    } catch (_) {}

    // Portal: Akıcı, takılmasız anında atölye geçişi + kütüphane ön-ısıtma
    if (isPortalPage) {
      let fastNavLock = false;
      const tiles = document.querySelectorAll('.workshop-tile[href]');
      tiles.forEach(function (tile) {
        tile.addEventListener('click', function (e) {
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
          e.preventDefault();
          e.stopImmediatePropagation();
          if (fastNavLock) return;
          fastNavLock = true;
          const href = tile.getAttribute('href');
          document.body.classList.add('sa-fast-nav');
          setTimeout(function () {
            window.location.href = href;
          }, 130);
        }, true);
      });

      window.addEventListener('pageshow', function () {
        fastNavLock = false;
        document.body.classList.remove('sa-fast-nav');
      });

      // Kullanıcı portaldayken ağır kütüphaneleri önbelleğe sessizce al
      setTimeout(function () {
        ['/vendor/tailwindcss.js', '/vendor/pdf.min.js', '/vendor/jspdf.umd.min.js', '/vendor/lucide.min.js'].forEach(function (url) {
          fetch(url).catch(function () {});
        });
      }, 350);
    }

    // AÖL Optik Okuyucu: Yerel Çevrimdışı ML Kit QR Hızlandırıcı (~25ms okuma!)
    if (typeof window.decodeQRFromCanvasRegion === 'function' && typeof bridge.decodeQrFromJpegBase64 === 'function') {
      const origDecodeQR = window.decodeQRFromCanvasRegion;
      const qrWorkCanvas = document.createElement('canvas');
      const qrWorkCtx = qrWorkCanvas.getContext('2d', { willReadFrequently: true });

      window.decodeQRFromCanvasRegion = function (source, sx, sy, sw, sh, scaleFactor, binarize) {
        const sf = (scaleFactor === undefined) ? 1 : scaleFactor;
        const useBin = Boolean(binarize);

        // ML Kit gölge, düşük kontrast, eğim ve dönüşleri kendisi çözer;
        // binarized tekrar çağrılarında gereksiz yere tekrar çalıştırma.
        if (!useBin && sw >= 20 && sh >= 20) {
          try {
            const expectedW = Math.max(1, Math.round(sw * sf));
            const expectedH = Math.max(1, Math.round(sh * sf));

            // ML Kit için en hızlı ve en keskin ölçek (max 1400px)
            const maxDim = 1400;
            const fitScale = Math.min(1, maxDim / Math.max(sw, sh));
            const sendW = Math.max(1, Math.round(sw * fitScale));
            const sendH = Math.max(1, Math.round(sh * fitScale));

            qrWorkCanvas.width = sendW;
            qrWorkCanvas.height = sendH;
            qrWorkCtx.drawImage(source, sx, sy, sw, sh, 0, 0, sendW, sendH);

            const dataUrl = qrWorkCanvas.toDataURL('image/jpeg', 0.86);
            const commaIdx = dataUrl.indexOf(',');
            const b64 = commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : dataUrl;

            const rawJson = bridge.decodeQrFromJpegBase64(b64);
            if (rawJson) {
              const parsed = JSON.parse(rawJson);
              if (parsed && parsed.data) {
                if (parsed.location) {
                  const kx = expectedW / sendW;
                  const ky = expectedH / sendH;
                  ['topLeftCorner', 'topRightCorner', 'bottomRightCorner', 'bottomLeftCorner'].forEach(function (key) {
                    if (parsed.location[key]) {
                      parsed.location[key].x = parsed.location[key].x * kx;
                      parsed.location[key].y = parsed.location[key].y * ky;
                    }
                  });
                }
                return parsed;
              }
            }
          } catch (err) {
            console.warn('[AndroidBridge] ML Kit QR yedeğe düşüyor:', err);
          }
        }

        // Yedek olarak saf JS jsQR motoru her zaman hazır
        return origDecodeQR(source, sx, sy, sw, sh, sf, useBin);
      };
    }
  });
})();
