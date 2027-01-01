"""Verify 1.2.0 packaging scripts statically, then compare extracted Windows x64 payloads byte for byte.

Usage (project root): python desktop/verify_windows_packaging_1_2_0.py --scripts-only
After compiling: python desktop/verify_windows_packaging_1_2_0.py
Optional SEVENZIP=/absolute/path/to/7z overrides the bundled build tool. Does not launch Windows.
"""
from pathlib import Path
import hashlib, json, os, re, struct, subprocess, sys, tempfile

ROOT = Path(__file__).resolve().parents[1]
VER = '1.2.0'
PKG = 'Parametric-Parts-Generator-' + VER
STAGE = ROOT / 'release' / PKG
LAUNCH = 'Parametric Parts Generator.exe'
INSTALLSCRIPT = ROOT/f'installer-{VER}.nsi'
PORTABLESCRIPT = ROOT/f'portable-{VER}-standalone.nsi'
GEN = ROOT/'desktop/create_installer_1_2_0.py'

def check(condition, msg):
    if not condition: raise ValueError(msg)

def digest(path):
    with path.open('rb') as f: return hashlib.file_digest(f,'sha256').hexdigest()

def pe_machine(path):
    with path.open('rb') as f:
        check(f.read(2)==b'MZ',f'Not a PE: {path.name}'); f.seek(60)
        f.seek(struct.unpack('<I',f.read(4))[0]); check(f.read(4)==b'PE\x00\x00',f'Invalid PE: {path.name}')
        return struct.unpack('<H',f.read(2))[0]

def script_checks(port, setup):
    # All comparisons apply to actual commands, not comments.
    lines=lambda t:[s.strip() for s in t.splitlines() if s.strip() and not s.lstrip().startswith(';')]
    p=lines(port)
    for s in ('RequestExecutionLevel user','InitPluginsDir','SetOutPath "$PLUGINSDIR\\App"',f'File /r "release/{PKG}/*"',f'ExecWait \'"$PLUGINSDIR\\App\\{LAUNCH}"\' $0','RMDir /r "$PLUGINSDIR\\App"','SetErrorLevel $0'):
        check(s in p,'Portable lacks: '+s)
    check(not any(re.match(r'(WriteReg|DeleteReg|CreateShortCut|WriteUninstaller|InstallDir|SetShellVarContext all)',s,re.I) for s in p),'Portable installer action')
    check([s for s in p if s.lower().startswith('rmdir ')]==['RMDir /r "$PLUGINSDIR\\App"'],'Unscoped portable cleanup')
    for s in ('RequestExecutionLevel user',r'SetShellVarContext current',r'!insertmacro MUI_PAGE_DIRECTORY',f'File /r "release/{PKG}/*"',r'Section "Uninstall"'):
        check(s in setup,'Setup lacks: '+s)
    check('RMDir /r' not in setup and 'RMDir /R' not in setup and 'HKLM' not in setup,'Unscoped installer operation')
    check('1.1.0' not in port and '1.1.0' not in setup,'Obsolete version embedded in NSIS source')
    for s in (r'InstallDir "$LOCALAPPDATA\Programs\Parametric Parts Generator"', r'Uninstall\ParametricPartsGenerator"', r'VIProductVersion "1.2.0.0"'):
        check(s in setup, f'Renamed setup is missing {s}')
    check('ParametricAdapterBushingGenerator' not in setup and 'Parametric Adapter' not in setup and 'Parametric-Adapter-' not in port, 'Old product name in installer')
    for s in (port,setup):
        check('VIAddVersionKey "ProductName" "Parametric Parts Generator"' in s,'Incorrect Windows product name')

def tree(directory):
    return {f.relative_to(directory).as_posix():digest(f) for f in directory.rglob('*') if f.is_file()}

def main():
    portable=PORTABLESCRIPT.read_text(encoding='utf-8')
    script_checks(portable, GEN.read_text(encoding='utf-8'))
    if sys.argv[1:]==['--scripts-only']:
        print('Packaging source checks passed (no compilation).'); return
    check(not sys.argv[1:],'Unexpected arguments; use --scripts-only or no arguments')
    setup=INSTALLSCRIPT.read_text(encoding='utf-8')
    script_checks(portable,setup)
    files=tree(STAGE)
    check(LAUNCH in files and len(files)>5,'Missing staging folder/files')
    check(pe_machine(STAGE/LAUNCH)==0x8664,'App is not Windows AMD64')
    app=STAGE/'resources/app'
    meta=json.loads((app/'package.json').read_text(encoding='utf-8'))
    check(meta.get('productName')=='Parametric Parts Generator','Staged desktop name not updated')
    check(meta['version']==VER and meta['main']=='main.cjs' and (app/'main.cjs').is_file(), 'Wrong app version/entrypoint')
    check((app/'dist/index.html').is_file(),'No UI')
    check(any(n.startswith('resources/app/dist/') and n.endswith('.wasm') for n in files),'Missing offline WASM')
    # Uninstaller may only delete each staged file, itself and two own shortcuts.
    un=setup.split('Section "Uninstall"\n')[-1]
    deleted=re.findall(r'^Delete "\$INSTDIR\\([^"]+)"$',un,re.M)
    check(set(n.replace('\\','/') for n in deleted)==set(files)|{'Uninstall.exe'},'Mismatch in exact-file uninstall manifest')
    sz=Path(os.environ.get('SEVENZIP',ROOT/'buildtools/seven/usr/lib/7zip/7z'))
    for mode,suffix in [('setup','-Setup-Windows.exe'),('portable','-Portable.exe')]:
        artifact=ROOT/'release'/(PKG+suffix)
        check(artifact.is_file(),f'Missing {artifact.name}')
        pe_machine(artifact)
        subprocess.run([str(sz),'t',str(artifact)],check=True,stdout=subprocess.DEVNULL)
        with tempfile.TemporaryDirectory(prefix='adapter-120-'+mode+'-') as tmp:
            dst=Path(tmp)
            subprocess.run([str(sz),'x','-y',f'-o{dst}',str(artifact)],check=True,stdout=subprocess.DEVNULL)
            candidates=list(dst.rglob(LAUNCH)); check(len(candidates)==1,'Ambiguous/no app executable')
            unpacked=candidates[0].parent
            actual=tree(unpacked)
            missing=files.keys()-actual.keys()
            mismatch=[k for k in files.keys()&actual.keys() if files[k]!=actual[k]]
            extra=set(actual)-set(files)
            check(not missing and not mismatch, f'{mode}: missing {missing}, modified {mismatch}')
            if mode=='portable':
                check(not extra, f'Unexpected portable payload: {extra}')
            else:
                check(all(s=='Uninstall.exe' or s.startswith('$PLUGINSDIR/') for s in extra), f'Unexpected setup payload: {extra}')
            print(f'{artifact.resolve()}  size={artifact.stat().st_size}  sha256={digest(artifact)}  {len(files)} shipped files identical; installer system files={len(extra)}',flush=True)

if __name__=='__main__': main()
