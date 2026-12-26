# Trace & Say — Shapes & Letters

A cheerful, touchscreen-first Progressive Web App (PWA) designed for young kids to trace shapes and letters with their finger while hearing each shape, letter, and word spoken aloud.

## Features
- **10 Shapes:** Circle, Square, Triangle, Star, Heart, Diamond, Rectangle, Oval, Moon, and Cloud.
- **Full Alphabet:** Uppercase (`A–Z`) and Lowercase (`a–z`) letters with friendly word associations (*A is for Apple*, *B is for Bear*, etc.).
- **Voice Readback:** Automatically announces each shape/letter and celebrates by repeating what was traced aloud when finished. Tap **Say It!** anytime to hear it again.
- **Finger-Friendly Canvas:** Thick crayon colors (including a **Rainbow Crayon**), pulsing start dots, gentle marimba chimes, sparkle trails, and confetti celebrations.
- **Offline Ready:** Installable on Android directly from Chrome so it works even without Wi-Fi.

## Install on Android

### Option 1: Download the Native Android APK (Offline App)
Every push to `main` automatically builds and signs a native Android APK via GitHub Actions:
1. Open the **[Latest Release](../../releases/latest)** page on your Android phone or tablet (or download the `trace-and-say-apk` artifact from the **Actions** tab).
2. Tap **`trace-and-say.apk`** to download and install it.
3. Open **Trace & Say** from your app drawer—it bundles all shapes, letters, numbers, and bilingual English/Spanish Text-to-Speech natively for 100% offline play!

### Option 2: Install as a Chrome PWA
1. Open the live GitHub Pages link in **Chrome** on your Android device.
2. Tap the **⋮** menu in the top-right corner and select **Add to Home screen** → **Install**.
3. Open **Trace & Say** from your home screen—it runs full-screen like a native app!

## Building the APK Locally
```bash
cd android
./gradlew assembleRelease
# Output: android/app/build/outputs/apk/release/app-release.apk
```
