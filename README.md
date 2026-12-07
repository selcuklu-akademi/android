# Selçuklu Akademi — Android Uygulaması (`com.selcukluakademi.app`)

**Selçuklu Akademi Dijital Eğitim Portalı**, **AÖL Sınav Atölyesi** ve **AÖF Quiz Atölyesi** uygulamalarını tek çatı altında **%100 çevrimdışı (internetsiz)** çalıştıran yerel Android projesidir.

## Öne Çıkan Özellikler
- **%100 Çevrimdışı Çalışma:** Portal, AÖL ve AÖF kodları ile tüm yardımcı kütüphaneler (`pdf.js`, `jsPDF`, `pdf-lib`, `jsQR`, `qrcode-generator`, `xlsx-js-style`, `Tailwind`, `Lucide`, `Inter` & `Plus Jakarta Sans` fontları) doğrudan APK içine gömülüdür.
- **Karekod & Optik Tarama İçin Orijinal Dosya Seçici:** Android galeri sıkıştırmasını engellemek için sistemin **Dosyalar / Klasörler** yöneticisi (`ACTION_OPEN_DOCUMENT`) kullanılır; görseller hiç sıkıştırılmadan birebir orijinal boyutunda ve çoklu seçimle okunur.
- **Tam Çözünürlüklü Kamera Desteği:** Optik form çekimlerinde `FileProvider` ile düşük çözünürlüklü önizleme yerine tam çözünürlüklü kamera görüntüsü alınır.
- **PDF / Excel / Yedek İndirme ve Paylaşma Köprüsü:** Üretilen kitapçık PDF'leri, optik sonuç Excel raporları ve AÖF yedekleri telefonun `İndirilenler / SelcukluAkademi` klasörüne kaydedilir ve anında **Aç / Paylaş** seçeneği sunulur.
- **Play Store Hazır:** `com.selcukluakademi.app` paket adı, Android 15 (API 35) hedef sürümü ve `.aab` derleme desteği hazırdır.

---

## GitHub Actions ile Ücretsiz APK Alma (Android Studio Gerekmez)

1. GitHub'da yeni bir repo oluşturun (örn. `selcuklu-akademi/android` — Public veya Private olabilir).
2. Bu klasörün içeriğini yeni reponuza gönderin (`git push`).
3. GitHub'da **Actions** sekmesine girin → **"Selçuklu Akademi Android APK / AAB Derle"** işinin 2–3 dakikada yeşil tikle bitmesini bekleyin.
4. İşin içine tıklayın, en alttaki **Artifacts** bölümünden **`SelcukluAkademi-APK-v1.0.0`** dosyasını indirin, ZIP'ten çıkarın ve `.apk` dosyasını telefonunuza kurun.

## Web Siteleri Güncellendiğinde Yeni APK Üretme (Tek Tık!)

Web sitelerinizi (`selcuklu-akademi.github.io`, `aol`, `aof`) güncellediğinizde bilgisayarınıza hiç dokunmadan:
1. GitHub'da **Actions** → **Selçuklu Akademi Android APK / AAB Derle** → **Run workflow** butonuna basın.
2. **"Web sitelerinden en güncel kodları çekip paketle"** kutucuğunu işaretleyin, sürüm adını (örn. `1.1.0`) yazın ve **Run workflow** deyin.
3. 2–3 dakika içinde en güncel web kodlarınızla yeni `.apk` dosyanız hazır olur!

## İleride Google Play Store İçin `.aab` Üretme

1. Bir kez `release.jks` imzalama anahtarı üretip güvenli bir yerde saklayın.
2. GitHub Repo → **Settings → Secrets and variables → Actions** bölümüne şu 4 sırrı ekleyin:
   - `ANDROID_KEYSTORE_BASE64`
   - `ANDROID_KEYSTORE_PASSWORD`
   - `ANDROID_KEY_ALIAS`
   - `ANDROID_KEY_PASSWORD`
3. **Actions → Run workflow** menüsünde **"Google Play Store için .aab paketi de üret"** seçeneğini işaretleyin.
