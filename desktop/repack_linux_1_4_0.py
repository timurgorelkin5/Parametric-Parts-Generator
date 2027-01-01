#!/usr/bin/env python3
"""Repack common production 1.4.0 UI into the verified public Linux x64 1.3.0 runtime.
Preserves the native executables/libraries, sandbox and launcher; checks TAR/DEB extracted payloads.
"""
from pathlib import Path
import argparse,hashlib,json,os,re,shutil,stat,subprocess,tempfile
R=Path(__file__).resolve().parents[1];VERSION='1.4.0';NAME='Parametric-Parts-Generator-'+VERSION;DNAME=NAME+'-Linux-x64';L=R/'linux';D=L/'stage'/DNAME;P=L/'deb-root';OUT=L/'out';B=P/'opt/parametric-parts-generator'
BASE_TAR_SHA='d9f4a752d087365a44ae4f50044a33061802ced757439e37b14e4137c0e2e2a5';BASE_DEB_SHA='a76af38259580c443a880be103203e9661cd2c148552a833998be1f3bcb5b5fd';UPSTREAM_SHA='274b637d90afc70e027efac2423161769b4ccc953c3af248d0287af6e6fe5d4c'
META={'BUILD-INFO.txt','README-Linux.txt','UI-SHASUMS.txt'}
def sha(p):
    with p.open('rb') as f:return hashlib.file_digest(f,'sha256').hexdigest()
def tree(r):return {p.relative_to(r).as_posix():sha(p) for p in r.rglob('*') if p.is_file()}
def native(r):return {n:h for n,h in tree(r).items() if not n.startswith('resources/app/') and n not in META}
def assets(r,src,dist):
    x=r/'resources/app';assert x.is_dir()
    if (x/'dist').is_dir():shutil.rmtree(x/'dist')
    shutil.copytree(dist,x/'dist')
    for n in ('main.cjs','package.json','icon.png'):shutil.copy2(src/'desktop'/n,x/n)
    assert tree(x/'dist')==tree(dist) and sha(x/'main.cjs')==sha(src/'desktop/main.cjs') and sha(x/'package.json')==sha(src/'desktop/package.json')
def run():
    p=argparse.ArgumentParser();p.add_argument('--baseline-tar',required=True,type=Path);p.add_argument('--baseline-deb',required=True,type=Path);p.add_argument('--source',required=True,type=Path);p.add_argument('--dist',required=True,type=Path);p.add_argument('--source-zip',required=True,type=Path);p.add_argument('--renderer-zip',required=True,type=Path);p.add_argument('--renderer-sha256',required=True);p.add_argument('--profiles',required=True,type=int);p.add_argument('--presets',required=True,type=int);p.add_argument('--prepare-only',action='store_true');a=p.parse_args()
    assert sha(a.baseline_tar)==BASE_TAR_SHA and sha(a.baseline_deb)==BASE_DEB_SHA
    L.mkdir(parents=True,exist_ok=True);OUT.mkdir(exist_ok=True);(L/'stage').mkdir(exist_ok=True)
    if not D.exists():
        subprocess.run(['tar','-xzf',str(a.baseline_tar),'-C',str(L/'stage')],check=True);(L/'stage'/'Parametric-Parts-Generator-1.3.0-Linux-x64').rename(D)
    if not (P/'DEBIAN/control').is_file():subprocess.run(['dpkg-deb','-R',str(a.baseline_deb),str(P)],check=True)
    nativeD=native(D);nativeB=native(B);assert nativeD==nativeB,'TAR, DEB native runtime differs';assert 'electron' in nativeD and 'parametric-parts-generator' in nativeD
    baseline_manifest=L/'baseline-native-shas.json'
    if baseline_manifest.exists():assert nativeD==json.loads(baseline_manifest.read_text())
    else:baseline_manifest.write_text(json.dumps(nativeD,indent=2))
    if a.prepare_only:print('Linux pre-extract verified native runtime:',len(nativeD));return
    src=a.source.resolve();dist=a.dist.resolve();sourceSha=sha(a.source_zip);rendererSha=sha(a.renderer_zip);index=list(dist.glob('assets/index-*.js'));assert len(index)==1 and sha(index[0])==a.renderer_sha256
    assert json.loads((src/'desktop/package.json').read_text())['version']==VERSION and 'Parametric Adapter & Bushing Generator' in (src/'desktop/main.cjs').read_text() and '1.4.0 Review' not in (src/'desktop/main.cjs').read_text();assert not any(k in index[0].read_text() for k in ('1.4 TEST','1.4.0 TEST'))
    assets(D,src,dist);assets(B,src,dist)
    text=(D/'README-Linux.txt').read_text();text=re.sub(r'Parametric Parts Generator 1\.\d+\.\d+ — Linux',f'Parametric Parts Generator {VERSION} — Linux',text);text=re.sub(r'\d+ профилей и справочные\nразмеры, включая шестерни с 60 каталожными вариантами\.',f'{a.profiles} профилей и {a.presets} справочных типоразмеров, включая шестерни и крепёж.',text);assert str(a.profiles)+' профилей' in text and VERSION in text
    info=f'Application: Parametric Parts Generator {VERSION}\nProduction source SHA256: {sourceSha}\nCommon renderer archive SHA256: {rendererSha}\nRuntime: Electron 45.8.3 official x64\nUpstream ZIP SHA256: {UPSTREAM_SHA}\n'
    ui=''.join(f'{h}  ./{n}\n' for n,h in sorted(tree(dist).items()))
    for x in (D,B):
        (x/'README-Linux.txt').write_text(text);(x/'BUILD-INFO.txt').write_text(info);(x/'UI-SHASUMS.txt').write_text(ui)
        subprocess.run(['sha256sum','-c',str(x/'UI-SHASUMS.txt')],cwd=x/'resources/app/dist',check=True,stdout=subprocess.DEVNULL)
        assert native(x)==nativeD
    assert tree(D)==tree(B)
    ldd=subprocess.run(['ldd',str(D/'electron')],capture_output=True,text=True,check=True);assert 'not found' not in ldd.stdout
    c=P/'DEBIAN/control';control=c.read_text();control=re.sub(r'(?m)^Version: .*$',f'Version: {VERSION}',control);control=re.sub(r'Desktop CAD workspace with \d+ adjustable profiles and reference dimensions\.',f'Desktop CAD workspace with {a.profiles} adjustable profiles and {a.presets} reference dimensions.',control)
    du=subprocess.run(['du','-sk',str(P/'opt'),str(P/'usr')],check=True,capture_output=True,text=True).stdout;size=sum(int(line.split()[0]) for line in du.splitlines());control=re.sub(r'(?m)^Installed-Size: .*$',f'Installed-Size: {size}',control);c.write_text(control);assert f'Version: {VERSION}' in control
    os.chmod(B/'chrome-sandbox',0o4755);assert os.readlink(P/'usr/bin/parametric-parts-generator')=='/opt/parametric-parts-generator/parametric-parts-generator'
    tar=OUT/(DNAME+'.tar.gz');deb=OUT/(NAME+'-Linux-amd64.deb')
    with tar.open('wb') as f:
        t=subprocess.Popen(['tar','--sort=name','--owner=0','--group=0','-C',str(D.parent),'-cf','-',DNAME],stdout=subprocess.PIPE)
        g=subprocess.run(['gzip','-1'],stdin=t.stdout,stdout=f);t.stdout.close();assert t.wait()==0 and g.returncode==0
    subprocess.run(['gzip','-t',str(tar)],check=True)
    subprocess.run(['dpkg-deb','--root-owner-group','-Zgzip','-z1','--build',str(P),str(deb)],check=True)
    v=subprocess.run(['dpkg-deb','-f',str(deb),'Version'],capture_output=True,text=True,check=True).stdout.strip();assert v==VERSION
    stageHash=tree(D)
    with tempfile.TemporaryDirectory(dir=L) as tmp:
        t=Path(tmp);subprocess.run(['tar','-xzf',str(tar),'-C',str(t)],check=True);assert tree(t/DNAME)==stageHash
        x=t/'deb';subprocess.run(['dpkg-deb','-x',str(deb),str(x)],check=True);assert tree(x/'opt/parametric-parts-generator')==stageHash;assert stat.S_IMODE((x/'opt/parametric-parts-generator/chrome-sandbox').stat().st_mode)==0o4755;assert os.readlink(x/'usr/bin/parametric-parts-generator')=='/opt/parametric-parts-generator/parametric-parts-generator'
    result={'version':VERSION,'source_sha256':sourceSha,'renderer_archive_sha256':rendererSha,'renderer_js_sha256':a.renderer_sha256,'native_files':len(nativeD),'payload_files':len(stageHash),'native_files_verified':True,'desktop_launch':'pending independent QA','assets':{x.name:{'size':x.stat().st_size,'sha256':sha(x)} for x in (tar,deb)}}
    (OUT/'linux-verification.json').write_text(json.dumps(result,indent=2));print(json.dumps(result,indent=2),flush=True)
if __name__=='__main__':run()
