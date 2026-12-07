# Selçuklu Akademi — Resmi Android Uygulaması (TWA • `com.selcukluakademi.app`)

**Selçuklu Akademi Dijital Eğitim Portalı** (`https://selcuklu-akademi.github.io/`), **AÖL Sınav Atölyesi** ve **AÖF Quiz Atölyesi** uygulamalarını Google'ın resmi **TWA (Trusted Web Activity)** teknolojisiyle çalıştıran hafif (~1–2 MB), 120Hz Chrome motorlu ve Play Store'a hazır Android projesidir.

## Öne Çıkan Özellikler
- **%100 Chrome Hızı & Tüm Efektler:** Yavaş WebView yerine telefonunuzdaki tam Google Chrome motorunu adres çubuğu olmadan, tam ekran ve kendi Selçuklu Akademi açılış ekranıyla çalıştırır.
- **Tüy Gibi Hafif (~1–2 MB):** Gereksiz kütüphane şişkinliği olmadan anında iner ve kurulur.
- **Çevrimdışı (Uçak Modu) Desteği:** Portal, AÖL ve AÖF sitelerindeki Service Worker'lar tüm sayfa ve PDF/QR/Excel/Tailwind kütüphanelerini ilk açılışta önbelleğe alır; sonrasında internetsiz çalışır.
- **Otomatik Güncelleme:** Web sitelerinize (`selcuklu-akademi.github.io`, `aol`, `aof`) yeni özellik veya yeni atölye eklediğinizde yeni APK/Play Store güncellemesi atmadan tüm telefonlar otomatik güncellenir.
- **Google Play Store Hazır:** `com.selcukluakademi.app` paket adı, Android 15 (API 35) hedefi, kalıcı Release Keystore imzalama ve `.aab` üretimi hazırdır.

## Google Play Store'a Yayınlarken Önemli Not (Adres Çubuğu Doğrulaması)
Doğrudan `.apk` kurulumu için `selcuklu-akademi.github.io/.well-known/assetlinks.json` dosyası kalıcı Release Keystore SHA-256 parmak iziyle eklendi.
İleride Google Play Store'da **Play App Signing** açıldığında, Play Console → *Kurulum → Uygulama imzalama* ekranındaki **Uygulama imzalama anahtarı SHA-256** parmak izini de aynı `assetlinks.json` dosyasındaki listeye 2. satır olarak eklemeniz yeterlidir.
