# Android — Parametric Parts Generator 1.4.0

Android-only build of the exact 59-profile, 383-modelable-reference generator from the production desktop 1.4.0 source
(snapshot SHA-256 `05ba35389163465ac3c1cf1f20082f11fbca24750a98c14c4a4b5618c4a4db3e`). The desktop source is intentionally
unchanged. The frontend overlay adds portrait/landscape responsive controls, touch
navigation, full-screen profile gallery, and the scoped Android file bridge. The six gear/rack families carry the identical desktop geometry, eight shaft opening shapes for the external gear families, mounting-screw controls, and gear reference catalogue. Three fastener families (machine screw, headless set screw and bolt) use the identical desktop geometry, 14 visual head choices, 12 drive choices, six tip forms, 60°/55°/30° thread forms, and 126 additional real dimensional catalogue references. The 14 reference-only rows remain documented, not modelable presets.

- Package: `com.parametricpartsgenerator.app`, version 1.4.0, version code 10400.
- Android 8 (API 26) or newer. A current Android System WebView with WebGL 2 is required.
- No Internet permission and no broad read/write storage permission. All 3D geometry,
  UI and WASM are bundled in the APK. External manufacturer links open only on a user tap.
- Universal CPU support: no APK native ABI binaries; rendering uses the platform's WebView.
- Import JSON via Android's Storage Access Framework. Export STL, OBJ, SCAD and JSON
  via the system save-location picker. Export limit 128 MiB, import limit 4 MiB.
- Calibrated printing, material compatibility and service/load suitability must be checked
  independently; these user-adjustable 3D models are not certified mechanical parts.

## Source layout
```
native/AndroidManifest.xml                 Android application manifest
native/src/                                Java Activity and scoped transport
native/res/                                icon and theme resources
native/tests/                              JVM test for binary export staging
frontend-overlay/                         Android-only React/TypeScript/CSS changes
build-android.sh                           CLI APK assembly script
prepare-frontend.sh                        copy desktop + overlay, compile Vite
tools/recover-toolchain.sh                 verified official SDK/JDK bootstrap
```

## Reproducible build (Linux x64)
Requires pnpm/Node.js, zip, curl, unzip and JDK 21. Android platform API 35,
Build Tools 35.0.0. The optional helper downloads official Google and
Eclipse Temurin release archives and verifies their published checksums.

Run from the `android/` directory:
```sh
bash tools/recover-toolchain.sh "$PWD/toolchain"
sh ./prepare-frontend.sh .. "$PWD/build/mobile-frontend"
```

For a signed build, set environment variables to absolute paths for an authorized
release keystore and its password file. Do not copy secrets into this repository.
Pass the original project's authorized signing key for compatible upgrades; a different
signature cannot update an existing installation of the same application ID.

```sh
export PPG_DIST="$PWD/build/mobile-frontend/dist"
export APK_OUT="$PWD/build/Parametric-Parts-Generator-1.4.0-Android.apk"
# Set PPG_KEYSTORE and PPG_KEYPASS_FILE privately outside the repository.
sh ./build-android.sh
```

Native JVM-only test:
```sh
mkdir -p /tmp/ppg-test
javac -d /tmp/ppg-test native/src/com/parametricpartsgenerator/app/ExportTransport.java native/tests/com/parametricpartsgenerator/app/ExportTransportTest.java
java -cp /tmp/ppg-test com.parametricpartsgenerator.app.ExportTransportTest
```
The frontend tests `tests/mobile-ui-smoke.mjs`, `tests/mobile-gears-smoke.mjs`, and `tests/mobile-fasteners-smoke.mjs` are installed in the composed tree
and use Chromium with Playwright, test-only mock AndroidBridge, and the same CSP.
This release is for sideloading rather than Play Store submission.
