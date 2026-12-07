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

  // 2. APK içinde PWA "Uygulamayı Yükle" butonunu gizle
  document.addEventListener('DOMContentLoaded', function () {
    try {
      const installBtn = document.getElementById('pwa-install-btn');
      if (installBtn) installBtn.style.display = 'none';
    } catch (_) {}
  });

  // 3. Blob URL takibi (jsPDF, XLSX.writeFile, pdf-lib ve AÖF JSON/aofquiz indirmeleri için)
  const blobRegistry = new Map();
  const origCreateObjectURL = URL.createObjectURL.bind(URL);
  const origRevokeObjectURL = URL.revokeObjectURL.bind(URL);

  URL.createObjectURL = function (obj) {
    const url = origCreateObjectURL(obj);
    if (obj instanceof Blob) {
      blobRegistry.set(url, obj);
    }
    return url;
  };

  URL.revokeObjectURL = function (url) {
    // Asenkron indirme köprüsü okuyabilsin diye haritadan silmeyi kısa süre geciktir
    setTimeout(function () {
      blobRegistry.delete(url);
      try { origRevokeObjectURL(url); } catch (_) {}
    }, 15000);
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
    const CHUNK_SIZE = 384 * 1024; // 384 KB ham byte (~512 KB base64) — Binder limitine asla takılmaz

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
      try { bridge.showToast('Dosya kaydedilirken hata oluştu.'); } catch (_) {}
    }
  }

  async function handleAnchorDownload(anchor) {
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

  // 4. Programatik a.click() çağrılarını yakala (jsPDF, XLSX.writeFile, AÖF downloadJsonFile)
  const origAnchorClick = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function () {
    const href = this.getAttribute('href') || this.href || '';
    const hasDownload = this.hasAttribute('download') || Boolean(this.download);
    if (hasDownload && (href.startsWith('blob:') || href.startsWith('data:'))) {
      handleAnchorDownload(this);
      return;
    }
    return origAnchorClick.apply(this, arguments);
  };

  // 5. Kullanıcının doğrudan tıkladığı <a download> bağlantılarını da yakala
  document.addEventListener('click', function (e) {
    const target = e.target && e.target.closest ? e.target.closest('a[download]') : null;
    if (!target) return;
    const href = target.getAttribute('href') || target.href || '';
    if (href.startsWith('blob:') || href.startsWith('data:')) {
      e.preventDefault();
      e.stopPropagation();
      handleAnchorDownload(target);
    }
  }, true);
})();
