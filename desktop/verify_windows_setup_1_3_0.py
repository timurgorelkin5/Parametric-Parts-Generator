"""Verify 1.3.0 Windows Setup archive and per-user installation script without installing.
Usage: python desktop/verify_windows_setup_1_3_0.py [--seven /path/to/7z]
"""
from pathlib import Path
import argparse, hashlib, json, re, struct, subprocess, tempfile

R=Path(__file__).resolve().parents[1]
NAME='Parametric-Parts-Generator-1.3.0'
S=R/'release'/NAME
A=R/'release'/(NAME+'-Setup-Windows.exe')
exe='Parametric Parts Generator.exe'
renderer_sha='b25f49f03303450e0e773827a264fb2732e6e11159fd1035ed57cf0468be9906'
parser=argparse.ArgumentParser()
parser.add_argument('--seven',default='7z')
args=parser.parse_args()
seven=args.seven

def digest(p):
    with p.open('rb') as f: return hashlib.file_digest(f,'sha256').hexdigest()
def tree(r): return {p.relative_to(r).as_posix():digest(p) for p in r.rglob('*') if p.is_file()}
def pe(p):
    with p.open('rb') as f:
        assert f.read(2)==b'MZ';f.seek(60);f.seek(struct.unpack('<I',f.read(4))[0])
        assert f.read(4)==b'PE\x00\x00';return struct.unpack('<H',f.read(2))[0]

s=(R/'installer-1.3.0.nsi').read_text();cmd=[a.strip() for a in s.splitlines() if a.strip() and not a.lstrip().startswith(';')]
for x in ('RequestExecutionLevel user','SetShellVarContext current','!insertmacro MUI_PAGE_DIRECTORY',f'File /r "release/{NAME}/*"','Section "Uninstall"','VIProductVersion "1.3.0.0"',r'InstallDir "$LOCALAPPDATA\Programs\Parametric Parts Generator"'): assert x in cmd,x
assert not re.search(r'\bRMDir\s+/r\b|\bHKLM\b',s,re.I)
f=tree(S);assert len(f)==89;assert pe(S/exe)==0x8664 and pe(A) in (0x14c,0x8664)
a=S/'resources/app';pkg=json.loads((a/'package.json').read_text())
assert pkg['version']=='1.3.0' and pkg['productName']=='Parametric Parts Generator' and pkg['main']=='main.cjs'
assert (a/'main.cjs').read_bytes()==(R/'desktop/main.cjs').read_bytes()
assert "'Parametric Adapter & Bushing Generator'" in (a/'main.cjs').read_text()
renderer=list((a/'dist/assets').glob('index-*.js'));assert len(renderer)==1 and digest(renderer[0])==renderer_sha
assert not any(label in renderer[0].read_text() for label in ('1.3 TEST','1.3.0 TEST'))
assert any(n.endswith('.wasm') for n in f)
un=s.split('Section "Uninstall"\n')[-1]
assert set(n.replace('\\','/') for n in re.findall(r'^Delete "\$INSTDIR\\([^"]+)"$',un,re.M))==set(f)|{'Uninstall.exe'}
assert 'StrCmp $0 "$INSTDIR" 0 skip_registration' in un
print('Static checks PASS: production renderer hash, production app/settings, per-user directory picker, scoped exact-file uninstaller.',flush=True)
subprocess.run([seven,'t',str(A)],check=True,stdout=subprocess.DEVNULL)
with tempfile.TemporaryDirectory(prefix='ppg130-setup-verify-') as name:
    root=Path(name);subprocess.run([seven,'x','-y',f'-o{root}',str(A)],check=True,stdout=subprocess.DEVNULL)
    cand=list(root.rglob(exe));assert len(cand)==1; actual=tree(cand[0].parent)
    missing=set(f)-set(actual);bad=[n for n in f.keys()&actual.keys() if f[n]!=actual[n]];extra=set(actual)-set(f)
    assert not missing and not bad,(missing,bad);assert all(n=='Uninstall.exe' or n.startswith('$PLUGINSDIR/') for n in extra),extra
    print(f'Extraction checks PASS: {len(f)} shipped files identical; {len(extra)} NSIS extras; zero modified or missing.',flush=True)
print(json.dumps({'file':A.name,'size':A.stat().st_size,'sha256':digest(A),'files':len(f),'renderer_sha256':renderer_sha,'actual_windows_install':'not performed'},ensure_ascii=False),flush=True)
