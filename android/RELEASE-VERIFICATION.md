# Android 1.2.0 verification
- APK SHA-256: a7207d10a89d06aa00e2f17564af180c46d2186d4193c7d98aa0675731ab3a16
- APK size: 992564 bytes.
- Public release signing certificate SHA-256: 503d78df1fc9955e2c2987ded2387c23955ca89a25c028ad0a5eae3c8ce2bfe9
- Official SDK API 35/build tools 35.0.0, official verified Temurin JDK 21.
- APK Signature Scheme v2/v3 and zip alignment verified. No debug flag,
  storage or Internet permissions. Bundled mobile assets all SHA-compared.
- Original geometry and renderer tree matches desktop main byte-for-byte; 50 profiles,
  197 presets. Exact CSP-tested mobile UI, Chromium portrait/landscape and touch gestures:
  one-finger orbit; two-finger pinch; search and full-screen catalog; independent hub
  adjustment; JSON import/export and STL export through a mock bridge. Real Java chunk
  staging tested with binary data and limits; native bridge compiles with Android SDK.
- No physical Android device or Android emulator was available in the cloud. Native
  device startup and actual OEM Storage Access Framework picker have not been tested.
