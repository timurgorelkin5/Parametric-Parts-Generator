#!/usr/bin/env python3
"""Verify shipped Windows 1.4.0 EXE integrity without installation or execution."""
from pathlib import Path
import argparse, hashlib, json, re, struct, subprocess,tempfile
R=Path(__file__).resolve().parents[1];VERSION='1.4.0';NAME='Parametric-Parts-Generator-'+VERSION; exe='Parametric Parts Generator.exe'
def digest(p):
    with p.open('rb') as f:return hashlib.file_digest(f,'sha256').hexdigest()
def tree(r):return {p.relative_to(r).as_posix():digest(p) for p in r.rglob('*') if p.is_file()}
def pe(p):
    with p.open('rb') as f:
        assert f.read(2)==b'MZ';f.seek(60);f.seek(struct.unpack('<I',f.read(4))[0]);assert f.read(4)==b'PE\x00\x00';return struct.unpack('<H',f.read(2))[0]
p=argparse.ArgumentParser();p.add_argument('variant',choices=['production','portable']);p.add_argument('--seven',default='7z');args=p.parse_args();portable=args.variant=='portable'
M=json.loads((R/f'windows-{args.variant}-manifest.json').read_text());assert M['version']==VERSION
S=R/'release'/(NAME+('-Portable' if portable else ''));A=R/'release'/(NAME+('-Portable.exe' if portable else '-Setup-Windows.exe'))
f=tree(S);assert f==M['payload_files'];assert pe(S/exe)==0x8664 and pe(A) in (0x14c,0x8664)
a=S/'resources/app';assert json.loads((a/'package.json').read_text())['version']==VERSION;assert M['userData'] in (a/'main.cjs').read_text();main_js=list((a/'dist/assets').glob('index-*.js'));assert len(main_js)==1 and digest(main_js[0])==M['renderer_sha256'];ui_text=main_js[0].read_text();assert 'CAD WORKSPACE · 1.4' in ui_text and 'CAD WORKSPACE · 1.3' not in ui_text and '1.4.0' in ui_text;assert not any(k in ui_text for k in ('1.4 TEST','1.4.0 TEST'))
s=(R/('portable-1.4.0.nsi' if portable else 'installer-1.4.0.nsi')).read_text();cmd=[line.strip() for line in s.splitlines() if line.strip() and not line.lstrip().startswith(';')]
assert 'RequestExecutionLevel user' in cmd and 'SetShellVarContext current' in cmd and 'VIProductVersion "1.4.0.0"' in cmd
assert not re.search(r'\bHKLM\b',s,re.I)
if portable:
    assert 'SilentInstall silent' in cmd and 'InitPluginsDir' in cmd and 'SetOutPath "$PLUGINSDIR\\App"' in cmd
    assert 'File /r "release/Parametric-Parts-Generator-1.4.0-Portable/*"' in cmd
    assert [line for line in cmd if line.startswith('RMDir /r ')]==['RMDir /r "$PLUGINSDIR\\App"']
    assert not any(line.startswith(('WriteReg','CreateShortCut','WriteUninstaller')) for line in cmd)
    assert M['userData']=='Parametric Parts Generator 1.4.0 Review'
else:
    assert '!insertmacro MUI_PAGE_DIRECTORY' in cmd and 'Section "Uninstall"' in cmd
    assert r'InstallDir "$LOCALAPPDATA\Programs\Parametric Parts Generator"' in cmd
    assert not re.search(r'\bRMDir\s+/r\b',s,re.I)
    uninstall=s.split('Section "Uninstall"\n')[-1];assert set(n.replace('\\','/') for n in re.findall(r'^Delete "\$INSTDIR\\([^"]+)"$',uninstall,re.M))==set(f)|{'Uninstall.exe'}
    assert 'StrCmp $0 "$INSTDIR" 0 skip_registration' in uninstall and M['userData']=='Parametric Adapter & Bushing Generator'
print('Static checks PASS',flush=True)
subprocess.run([args.seven,'t',str(A)],check=True,stdout=subprocess.DEVNULL)
with tempfile.TemporaryDirectory(prefix='ppg140-verify-') as name:
    root=Path(name);subprocess.run([args.seven,'x','-y',f'-o{root}',str(A)],check=True,stdout=subprocess.DEVNULL)
    cand=list(root.rglob(exe));assert len(cand)==1; actual=tree(cand[0].parent);missing=set(f)-set(actual);bad=[n for n in f.keys()&actual.keys() if f[n]!=actual[n]];extra=set(actual)-set(f);assert not missing and not bad,(missing,bad)
    if portable: assert not extra,extra
    else: assert all(n=='Uninstall.exe' or n.startswith('$PLUGINSDIR/') for n in extra),extra
    print(f'Extraction checks PASS: {len(f)} shipped files identical; {len(extra)} extras; zero modified or missing files.',flush=True)
print(json.dumps({'file':A.name,'size':A.stat().st_size,'sha256':digest(A),'renderer_sha256':M['renderer_sha256'],'files':len(f),'native_files':M['native_files'],'variant':args.variant,'Windows_execution':'not performed'},ensure_ascii=False),flush=True)
