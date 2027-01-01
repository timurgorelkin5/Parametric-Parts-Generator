#!/usr/bin/env bash
# Reconstruct the verified PPG 1.2 Android CLI build toolchain; Linux x86_64.
set -euo pipefail
ROOT=${1:-$(cd "$(dirname "$0")" && pwd)}
mkdir -p "$ROOT/downloads" "$ROOT/android-sdk/platforms" "$ROOT/android-sdk/build-tools" "$ROOT/jdk-21"
cd "$ROOT/downloads"
PLATFORM=platform-35_r02.zip
BUILD=build-tools_r35_linux.zip
JDK=OpenJDK21U-jdk_x64_linux_hotspot_21.0.13.1_2.tar.gz
PLATFORM_HASH=0bb560a90a7a2cbd0dd8348224d518b638fe7949
BUILD_HASH=2cfaa0bbb2336e9ec18ed3ecea84fa2e2af607bc
JDK_HASH=bb8a93f9ae6e7a693b2b721e85dbeff26ae1a77447985a8d7afcdd9c7cf6222e
get_google() {
  local name=$1 hash=$2
  if ! printf '%s  %s\n' "$hash" "$name" | sha1sum -c --status; then
    curl --fail --location --retry 2 --connect-timeout 20 --output "$name.tmp" "https://dl.google.com/android/repository/$name"
    printf '%s  %s\n' "$hash" "$name.tmp" | sha1sum -c -
    mv "$name.tmp" "$name"
  fi
}
get_jdk() {
  if ! printf '%s  %s\n' "$JDK_HASH" "$JDK" | sha256sum -c --status; then
    curl --fail --location --retry 2 --connect-timeout 20 --output "$JDK.tmp" "https://github.com/adoptium/temurin21-binaries/releases/download/jdk-21.0.13.1%2B2/$JDK"
    printf '%s  %s\n' "$JDK_HASH" "$JDK.tmp" | sha256sum -c -
    mv "$JDK.tmp" "$JDK"
  fi
}
get_google "$PLATFORM" "$PLATFORM_HASH" & p1=$!
get_google "$BUILD" "$BUILD_HASH" & p2=$!
get_jdk & p3=$!
wait "$p1"; wait "$p2"; wait "$p3"
printf '%s  %s\n' "$PLATFORM_HASH" "$PLATFORM" "$BUILD_HASH" "$BUILD" | sha1sum -c -
printf '%s  %s\n' "$JDK_HASH" "$JDK" | sha256sum -c -
if ! test -s "$ROOT/android-sdk/platforms/android-35/android.jar"; then
  unzip -qo "$PLATFORM" -d "$ROOT/android-sdk/platforms"
fi
if ! test -x "$ROOT/android-sdk/build-tools/35.0.0/aapt2"; then
  unzip -qo "$BUILD" -d "$ROOT/android-sdk/build-tools"
  mv "$ROOT/android-sdk/build-tools/android-15" "$ROOT/android-sdk/build-tools/35.0.0"
fi
if ! test -x "$ROOT/jdk-21/bin/javac"; then
  tar -xzf "$JDK" --strip-components=1 -C "$ROOT/jdk-21"
fi
export JAVA_HOME="$ROOT/jdk-21"
export ANDROID_HOME="$ROOT/android-sdk"
export PATH="$JAVA_HOME/bin:$ANDROID_HOME/build-tools/35.0.0:$PATH"
java -version
javac -version
aapt2 version
d8 --version
apksigner version
# zipalign test on an empty ZIP: no user source or signing keys required.
python3 - <<'PY'
import tempfile,subprocess,zipfile,pathlib
with tempfile.TemporaryDirectory() as d:
 p=pathlib.Path(d)
 with zipfile.ZipFile(p/'source.apk','w',compression=zipfile.ZIP_STORED) as z: z.writestr('smoke.txt','toolchain')
 subprocess.run(['zipalign','4',str(p/'source.apk'),str(p/'aligned.apk')],check=True)
 subprocess.run(['zipalign','-c','4',str(p/'aligned.apk')],check=True)
 print('zipalign round trip verified')
PY
printf 'JAVA_HOME=%s\nANDROID_HOME=%s\n' "$JAVA_HOME" "$ANDROID_HOME"
