"""Create the exact-file, per-user NSIS installer script for the verified 1.4.0 staging directory.
Run from the 1.4.0 release workspace only after final staging is confirmed by the release owner.
"""
from pathlib import Path
import json

root = Path('release/Parametric-Parts-Generator-1.4.0')
script = Path('installer-1.4.0.nsi')
exe = 'Parametric Parts Generator.exe'
assert root.is_dir(), f'Missing final 1.4.0 staging directory: {root}'
assert (root / exe).is_file(), f'Missing Windows application executable: {exe}'
assert (root / 'resources/app/icon.ico').is_file(), 'Missing Windows app icon'
package = json.loads((root / 'resources/app/package.json').read_text(encoding='utf-8'))
assert package['version'] == '1.4.0', 'Staging app version mismatch'
assert not any(p.is_symlink() for p in root.rglob('*')), 'Symlinks not allowed in staging'
assert (root / 'resources/app/main.cjs').is_file(), 'Missing Electron entrypoint'
assert (root / 'resources/app/dist/index.html').is_file(), 'Missing UI bundle'
assert (root / 'resources/app/icon.png').is_file(), 'Missing app icon'
assert 'Uninstall.exe'.casefold() not in {p.name.casefold() for p in root.iterdir()}, 'Reserved installer filename in stage'
files = sorted(p.relative_to(root) for p in root.rglob('*') if p.is_file())
dirs = sorted((p.relative_to(root) for p in root.rglob('*') if p.is_dir()), key=lambda p: (-len(p.parts), str(p)))
def win(p):
    s = str(p).replace('/', '\\')
    assert all(c not in s for c in ('"', '$', '\r', '\n')), f'Unsafe NSIS filename: {s}'
    return s

lines = r'''Unicode True
!include "MUI2.nsh"
Name "Parametric Parts Generator"
OutFile "release/Parametric-Parts-Generator-1.4.0-Setup-Windows.exe"
InstallDir "$LOCALAPPDATA\Programs\Parametric Parts Generator"
InstallDirRegKey HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\ParametricPartsGenerator" "InstallLocation"
RequestExecutionLevel user
SetCompressor zlib
SetOverwrite on
Icon "desktop/icon.ico"
UninstallIcon "desktop/icon.ico"
VIProductVersion "1.4.0.0"
VIAddVersionKey "ProductName" "Parametric Parts Generator"
VIAddVersionKey "FileDescription" "Parametric Parts Generator Setup"
VIAddVersionKey "FileVersion" "1.4.0"
VIAddVersionKey "ProductVersion" "1.4.0"
VIAddVersionKey "LegalCopyright" "Parametric Parts Generator"
!define MUI_ABORTWARNING
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "Russian"
Section "Install"
SetShellVarContext current
SetOutPath "$INSTDIR"
ClearErrors
File /r "release/Parametric-Parts-Generator-1.4.0/*"
IfErrors extraction_failed
ClearErrors
WriteUninstaller "$INSTDIR\Uninstall.exe"
IfErrors extraction_failed
CreateDirectory "$SMPROGRAMS\Parametric Parts Generator"
CreateShortCut "$SMPROGRAMS\Parametric Parts Generator\Parametric Parts Generator.lnk" "$INSTDIR\Parametric Parts Generator.exe" "" "$INSTDIR\resources\app\icon.ico"
CreateShortCut "$DESKTOP\Parametric Parts Generator.lnk" "$INSTDIR\Parametric Parts Generator.exe" "" "$INSTDIR\resources\app\icon.ico"
WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\ParametricPartsGenerator" "DisplayName" "Parametric Parts Generator"
WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\ParametricPartsGenerator" "DisplayVersion" "1.4.0"
WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\ParametricPartsGenerator" "UninstallString" '"$INSTDIR\Uninstall.exe"'
WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\ParametricPartsGenerator" "InstallLocation" "$INSTDIR"
WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\ParametricPartsGenerator" "DisplayIcon" '"$INSTDIR\Parametric Parts Generator.exe",0'
WriteRegDWORD HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\ParametricPartsGenerator" "NoModify" 1
WriteRegDWORD HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\ParametricPartsGenerator" "NoRepair" 1
Goto install_done
extraction_failed:
MessageBox MB_OK|MB_ICONSTOP "Не удалось установить файлы приложения. Проверьте свободное место и разрешения Windows."
Abort
install_done:
SectionEnd
Section "Uninstall"
SetShellVarContext current
; Do not disturb the current registration/shortcuts if a different installation is now registered.
ReadRegStr $0 HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\ParametricPartsGenerator" "InstallLocation"
StrCmp $0 "$INSTDIR" 0 skip_registration
Delete "$DESKTOP\Parametric Parts Generator.lnk"
Delete "$SMPROGRAMS\Parametric Parts Generator\Parametric Parts Generator.lnk"
RMDir "$SMPROGRAMS\Parametric Parts Generator"
DeleteRegKey HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\ParametricPartsGenerator"
skip_registration:'''.splitlines()
# Delete ONLY files actually shipped in this release, then remove empty directories.
lines += [f'Delete "$INSTDIR\\{win(p)}"' for p in files]
lines += [f'RMDir "$INSTDIR\\{win(p)}"' for p in dirs]
lines += ['Delete "$INSTDIR\\Uninstall.exe"', 'RMDir "$INSTDIR"', 'SectionEnd']
script.write_text('\n'.join(lines)+'\n', encoding='utf-8')
print(f'Generated {script}: {len(files)} shipped files; {len(dirs)} directories (nonrecursive).')
