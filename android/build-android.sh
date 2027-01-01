#!/bin/sh
# Build the native offline WebView shell against the pinned SDK/JDK.
# Usage: SDK_ROOT=... JAVA_HOME=... PPG_DIST=... APK_OUT=...
#        PPG_KEYSTORE=... PPG_KEYPASS_FILE=... ./build-android.sh
# No keystore content or password is printed. Do not copy private files into assets.
set -eu
ROOT=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
cd "$ROOT"
SDK_ROOT=${SDK_ROOT:-$ROOT/toolchain/android-sdk}
JAVA_HOME=${JAVA_HOME:-$ROOT/toolchain/jdk-21}
export JAVA_HOME
PATH="$JAVA_HOME/bin:$PATH"
export PATH
TOOL="$SDK_ROOT/build-tools/35.0.0"
JAR="$SDK_ROOT/platforms/android-35/android.jar"
DIST=${PPG_DIST:?Set PPG_DIST to the mobile Vite build}
OUT=${APK_OUT:?Set APK_OUT to release APK filename}
KS=${PPG_KEYSTORE:?Provide existing private release keystore}
PASS=${PPG_KEYPASS_FILE:?Provide private password file}
WORK="$ROOT/build/apk-$(date +%s)-$$"
mkdir -p "$WORK/assets/www" "$WORK/classes" "$WORK/dex" "$WORK/generated"
# Only Vite production assets. Never include a key, source map or unrelated directory.
test -f "$DIST/index.html"
cp "$DIST/index.html" "$WORK/assets/www/"
mkdir -p "$WORK/assets/www/assets"
for f in "$DIST"/assets/*; do
 case "$f" in *.js|*.css|*.wasm|*.png|*.svg|*.json) cp "$f" "$WORK/assets/www/assets/" ;; *) echo "Unexpected asset type" >&2; exit 1 ;; esac
done
"$TOOL/aapt2" compile --dir native/res -o "$WORK/res.zip"
"$TOOL/aapt2" link -I "$JAR" --manifest native/AndroidManifest.xml --java "$WORK/generated" -A "$WORK/assets" -0 wasm -o "$WORK/base.apk" "$WORK/res.zip"
"$JAVA_HOME/bin/javac" -source 8 -target 8 -Xlint:-options -bootclasspath "$JAR:$TOOL/core-lambda-stubs.jar" -encoding UTF-8 -d "$WORK/classes" $(find native/src "$WORK/generated" -name '*.java' -type f | sort)
"$TOOL/d8" --min-api 26 --lib "$JAR" --output "$WORK/dex" $(find "$WORK/classes" -name '*.class' -type f | sort)
(cd "$WORK/dex" && zip -q -0 "$WORK/base.apk" classes.dex)
"$TOOL/zipalign" -f -P 16 4 "$WORK/base.apk" "$WORK/aligned.apk"
"$TOOL/apksigner" sign --ks "$KS" --ks-key-alias ppg-release --ks-pass "file:$PASS" --v1-signing-enabled true --v2-signing-enabled true --v3-signing-enabled true --v4-signing-enabled false --out "$OUT" "$WORK/aligned.apk"
"$TOOL/apksigner" verify --verbose --print-certs "$OUT"
"$TOOL/zipalign" -c -P 16 4 "$OUT"
"$TOOL/aapt2" dump badging "$OUT"
sha256sum "$OUT"
stat -c '%s %n' "$OUT"
