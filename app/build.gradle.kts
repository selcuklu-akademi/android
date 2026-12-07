import java.io.File

plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

val releaseKeystorePath = System.getenv("KEYSTORE_FILE") ?: ""
val hasReleaseKeystore = releaseKeystorePath.isNotBlank() && File(releaseKeystorePath).exists()

val appVersionCode = (project.findProperty("appVersionCode") as String?)?.toIntOrNull() ?: 2
val appVersionName = (project.findProperty("appVersionName") as String?) ?: "1.1.0"

android {
    namespace = "com.selcukluakademi.app"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.selcukluakademi.app"
        minSdk = 24
        targetSdk = 35
        versionCode = appVersionCode
        versionName = appVersionName
    }

    signingConfigs {
        if (hasReleaseKeystore) {
            create("release") {
                storeFile = File(releaseKeystorePath)
                storeType = "PKCS12"
                storePassword = System.getenv("KEYSTORE_PASSWORD") ?: ""
                keyAlias = System.getenv("KEY_ALIAS") ?: ""
                keyPassword = System.getenv("KEY_PASSWORD") ?: ""
            }
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            isShrinkResources = false
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
            signingConfig = if (hasReleaseKeystore) {
                signingConfigs.getByName("release")
            } else {
                signingConfigs.getByName("debug")
            }
        }
        debug {
            isMinifyEnabled = false
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }

    androidResources {
        // Büyük JS/font dosyalarının WebViewAssetLoader tarafından hızlı okunması için
        noCompress += listOf("woff2", "js", "css", "html")
    }
}

dependencies {
    implementation("androidx.core:core-ktx:1.15.0")
    implementation("androidx.appcompat:appcompat:1.7.0")
    implementation("androidx.activity:activity-ktx:1.9.3")
    implementation("androidx.webkit:webkit:1.12.1")
    implementation("com.google.android.material:material:1.12.0")
    // %100 çevrimdışı gömülü (bundled) yerel Android QR motoru — optik taramada ~25ms okuma
    implementation("com.google.mlkit:barcode-scanning:17.3.0")
}
