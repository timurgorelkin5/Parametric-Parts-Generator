# Repacking the Parametric Parts Generator 1.4.0 desktop release

The 1.4.0 release uses the already-verified official Electron 45.8.3 native runtimes from the 1.3.0 release. New program assets must be built from one frozen 1.4.0 production source snapshot (`pnpm install --frozen-lockfile`, `pnpm build`, `pnpm test`). All three desktop platforms use the exact same `dist/`; the Mac/Linux packaging metadata names the source and renderer ZIP SHA-256. These scripts verify the native runtime and ensure that every packaged UI file matches the common renderer. The production shell retains the previous `Parametric Adapter & Bushing Generator` user-data location; the separate local portable-review EXE uses `Parametric Parts Generator 1.4.0 Review` to avoid touching stable settings. No Windows installation is needed for archive QA.

## Trusted baseline assets (version 1.3.0)

Download from the public GitHub release https://github.com/timurgorelkin5/Parametric-Parts-Generator/releases/tag/v1.3.0 and verify SHA-256:

| Asset | SHA256 |
|---|---|
| `Parametric-Parts-Generator-1.3.0-Setup-Windows.exe` | `714a1042404c89c373ef86d26744674e95fb1753518fd2adc8ffea333dbdfd53` |
| `Parametric-Parts-Generator-1.3.0-Linux-x64.tar.gz` | `d9f4a752d087365a44ae4f50044a33061802ced757439e37b14e4137c0e2e2a5` |
| `Parametric-Parts-Generator-1.3.0-Linux-amd64.deb` | `a76af38259580c443a880be103203e9661cd2c148552a833998be1f3bcb5b5fd` |
| `Parametric-Parts-Generator-1.3.0-macOS-Intel.zip` | `b4d0ed66815fc3f784e9bfdc239e81c0aa58051759c787a2d187a032dd4a23ba` |
| `Parametric-Parts-Generator-1.3.0-macOS-Apple-Silicon.zip` | `5ea121f0bbd44420e507b751045dd2a5d7452a9a28981a8f6ff6b6367903cc0b` |

Use a new release workspace; don't modify original archives. The commands require Python 3.11+, 7-Zip, NSIS (for Windows), tar/gzip and dpkg-deb (for Linux), and Info-ZIP zip (for Mac packaging). Exact runtime and archive verification can be performed on Linux. Native Windows/Mac application execution requires those platforms; it is not implied by archive verification.

## Windows

Extract the baseline Setup EXE with 7-Zip. Locate the extracted directory containing `Parametric Parts Generator.exe`, `locales/`, `resources/app/` and the runtime DLLs. Copy the native payload (exclude installer-only `$PLUGINSDIR/` and `Uninstall.exe`) independently into `release/Parametric-Parts-Generator-1.4.0/` and `release/Parametric-Parts-Generator-1.4.0-Portable/`. Keep the original extracted native payload intact as the baseline. The new frozen source directory includes updated desktop icons, wrapper and application version. Copy the new NSIS portable script to the release workspace root and the scripts/icons to `desktop/`.

```sh
python3 desktop/prepare_windows_1_4_0.py --source <frozen-source-dir> --dist <common-dist-dir> --renderer-sha256 <renderer-main-js-sha256> --baseline <original-native-payload-dir>
makensis portable-1.4.0.nsi
python3 desktop/verify_windows_1_4_0.py portable --seven 7z
python3 desktop/create_installer_1_4_0.py
makensis installer-1.4.0.nsi
python3 desktop/verify_windows_1_4_0.py production --seven 7z
```

The portable EXE extracts its own temporary directory, runs the app and cleans up only its own files. The ordinary setup is per-user and permits choose-install-directory; the uninstaller deletes only shipped application files, not user documents or settings. Only the normal setup is intended for the public release Windows asset.

## Linux

`repack_linux_1_4_0.py` extracts the exact baseline TAR/DEB into an isolated staging path, replaces common UI/wrapper and version metadata, preserves native binaries and sandbox launcher, updates Debian package version, and compares repacked extracted payload hashes. Supply the actual profile and preset counts, renderer archive/source ZIP, and expected renderer JavaScript SHA from the frozen build.

```sh
python3 desktop/repack_linux_1_4_0.py --baseline-tar <1.3.0.tar.gz> --baseline-deb <1.3.0.deb> --source <frozen-source-dir> --dist <common-dist-dir> --source-zip <source-zip> --renderer-zip <renderer-zip> --renderer-sha256 <renderer-main-js-sha256> --profiles <count> --presets <count>
```

Run the native application on Linux with graphics support and perform UI/export smoke tests. Archive extraction and dependency checks alone are not native GUI testing.

## macOS (Intel and Apple Silicon)

For each architecture, run the repacker against the matching 1.3.0 ZIP. It changes the top-level app bundle version and program data, preserves all native Mach-O and symlink contents, verifies helper plists, archive integrity and hashes. The underlying Electron runtime version remains 45.8.3. The app has no Apple Developer ID notarization; do not disable platform security to launch it.

```sh
python3 desktop/repack_macos_1_4_0.py --arch Intel --baseline <1.3.0-Intel.zip> --source <frozen-source-dir> --dist <common-dist-dir> --source-zip <source-zip> --renderer-zip <renderer-zip> --renderer-sha256 <renderer-main-js-sha256> --profiles <count> --presets <count> --out <new-output-dir>
# Repeat with --arch Apple-Silicon and the matching ARM64 baseline.
```
