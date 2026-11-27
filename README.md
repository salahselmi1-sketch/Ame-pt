# AME PT — Android app project (APK)
Android shell (Java, WebView) that runs the AME PT bilingual offline app bundled in `app/src/main/assets/index.html`.
Served from a secure in-app origin (WebViewAssetLoader) so encryption and storage work. No internet permission is requested.
Native bridges: camera permission for photo goniometry, file chooser, saving backups/CSV to Downloads/AME_PT, Android print → PDF.

## Build option 1 — GitHub (no software needed)
1. Create an empty GitHub repository and upload all files of this folder (keep `.github/workflows`).
2. Open the **Actions** tab → "Build AME PT APK" runs automatically (~5 min).
3. Open the finished run → **Artifacts** → download `AME_PT-apk` (contains `AME_PT-debug.apk` and `AME_PT-release.apk`).

## Build option 2 — Android Studio
Open this folder → let Gradle sync → Build ▸ Build APK(s). Output: `app/build/outputs/apk/`.
Or command line with Android SDK installed: `./gradlew assembleDebug`.

## Install on the phone/tablet
Copy the APK to the device → open it → allow "Install unknown apps" for the file manager/browser → Install.

## Signing
Both APKs are signed with the Android **debug key** (fine for testing/pilot, not for Play Store). For real deployment, create a hospital keystore and configure `signingConfigs.release`.

Updating the web app: rebuild `AME_PT.html` (python3 build.py) and copy it to `app/src/main/assets/index.html`, increase `versionCode`.
