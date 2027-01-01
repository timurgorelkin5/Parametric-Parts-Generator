#!/usr/bin/env python3
"""Repack common 1.4.0 UI into the verified public 1.3.0 macOS native runtime.
Preserves every unchanged Mach-O, symlink, helper plist and native entry; top-level app plist version updated.
"""
from pathlib import Path
import argparse,hashlib,json,os,plistlib,shutil,stat,struct,subprocess,tempfile,zipfile
VERSION='1.4.0';NAME='Parametric-Parts-Generator-'+VERSION
APP='Parametric Parts Generator.app/Contents/Resources/app/'
PLIST='Parametric Parts Generator.app/Contents/Info.plist'
BASE_SHA={'Intel':'b4d0ed66815fc3f784e9bfdc239e81c0aa58051759c787a2d187a032dd4a23ba','Apple-Silicon':'5ea121f0bbd44420e507b751045dd2a5d7452a9a28981a8f6ff6b6367903cc0b'}
UPSTREAM_SHA={'Intel':'f95e531c5e2c6ecc4f867b9b8f3e5d636115e4f4cd55b34acc74ff43e6119a5b','Apple-Silicon':'84f1ec67f762bcdefc201c230cbbf289259e9e095ff7327094f6a3c9776a9cb2'}
ARCH={'Intel':0x01000007,'Apple-Silicon':0x0100000c}
def sha(p):
    with p.open('rb') as f:return hashlib.file_digest(f,'sha256').hexdigest()
def bsha(x):return hashlib.sha256(x).hexdigest()
def streamsha(f):return hashlib.file_digest(f,'sha256').hexdigest()
def main():
    p=argparse.ArgumentParser();p.add_argument('--arch',required=True,choices=list(ARCH));p.add_argument('--baseline',required=True,type=Path);p.add_argument('--source',required=True,type=Path);p.add_argument('--dist',required=True,type=Path);p.add_argument('--source-zip',required=True,type=Path);p.add_argument('--renderer-zip',required=True,type=Path);p.add_argument('--renderer-sha256',required=True);p.add_argument('--profiles',required=True,type=int);p.add_argument('--presets',required=True,type=int);p.add_argument('--out',required=True,type=Path);a=p.parse_args()
    arch=a.arch;prior=a.baseline.resolve();src=a.source.resolve();dist=a.dist.resolve();outdir=a.out.resolve();outdir.mkdir(parents=True,exist_ok=True);target=outdir/(NAME+'-macOS-'+arch+'.zip');assert prior!=target and sha(prior)==BASE_SHA[arch]
    sourceSha=sha(a.source_zip);rendererSha=sha(a.renderer_zip);index=list(dist.glob('assets/index-*.js'));assert len(index)==1 and sha(index[0])==a.renderer_sha256
    files={APP+'dist/'+x.relative_to(dist).as_posix():x.read_bytes() for x in dist.rglob('*') if x.is_file()};assert len(files)>=6 and APP+'dist/index.html' in files
    for n in ('main.cjs','package.json','icon.png'):files[APP+n]=(src/'desktop'/n).read_bytes()
    assert json.loads(files[APP+'package.json'])['version']==VERSION and b'Parametric Adapter & Bushing Generator' in files[APP+'main.cjs'];assert b'1.4.0 Review' not in files[APP+'main.cjs'];assert b'1.4 TEST' not in index[0].read_bytes() and b'1.4.0 TEST' not in index[0].read_bytes()
    shutil.copyfile(prior,target)
    with zipfile.ZipFile(prior) as original:
        replace=[n for n in original.namelist() if n.startswith(APP)]+['README-macOS.txt','Source-SHA256.txt','Renderer-SHA256.txt',PLIST]
        assert len(set(replace))==len(replace) and all(n in original.namelist() for n in replace)
        org=original.read(PLIST);info=plistlib.loads(org);assert info['CFBundleVersion']=='1.3.0' and info['CFBundleShortVersionString']=='1.3.0';info.update(CFBundleVersion=VERSION,CFBundleShortVersionString=VERSION);files[PLIST]=plistlib.dumps(info,fmt=plistlib.FMT_BINARY if org[:6]==b'bplist' else plistlib.FMT_XML,sort_keys=False)
        cpu='Intel (x86-64)' if arch=='Intel' else 'Apple Silicon (ARM64)'
        readme=f'''Parametric Parts Generator {VERSION} — macOS {arch}\n\nСистема: macOS 13 или новее. Архитектура: {cpu}.\nРаспакуйте ZIP штатной Утилитой архивирования, переместите «Parametric Parts Generator.app» в «Программы» (или другую удобную папку), запустите приложение двойным щелчком.\nУстановка дополнительных компонентов не требуется. Интернет при работе не нужен.\n\nЭто нативная сборка, без Wine или виртуальной машины. Внутренние ресурсы идентичны исходному релизу {VERSION} ({a.profiles} профилей и {a.presets} каталожных размеров). Ядро Electron 45.8.3.\nПолноценная подпись Developer ID и нотариализация Apple отсутствуют. Упаковка проверена статически на Linux; физический запуск на macOS не проверялся. Gatekeeper может заблокировать программу. Не отключайте системные средства защиты; если запуск заблокирован, сообщите разработчику.\n\nSHA-256 зафиксированного исходного архива: {sourceSha}\nSHA-256 общего архива renderer: {rendererSha}\nSHA-256 оригинального Electron: {UPSTREAM_SHA[arch]}\n'''
        files['README-macOS.txt']=readme.encode('utf-8-sig');files['Source-SHA256.txt']=(sourceSha+'  '+a.source_zip.name+'\n').encode();files['Renderer-SHA256.txt']=(rendererSha+'  '+a.renderer_zip.name+'\n').encode()
        subprocess.run(['zip','-q','-d',str(target),*replace],check=True)
        with tempfile.TemporaryDirectory(dir=outdir) as td:
            t=Path(td)
            for n,b in files.items():
                x=t/n;x.parent.mkdir(parents=True,exist_ok=True);x.write_bytes(b);os.chmod(x,0o644)
            subprocess.run(['zip','-q','-X',str(target),*files.keys()],cwd=t,check=True)
        results={'source_sha256':sourceSha,'renderer_archive_sha256':rendererSha,'renderer_js_sha256':a.renderer_sha256,'baseline_sha256':BASE_SHA[arch],'native_hashes':{},'symlinks':0,'helper_plists':0,'app_resources':{}}
        with zipfile.ZipFile(target) as z:
            assert z.testzip() is None
            expected=set(original.namelist())-set(replace)|set(files);assert set(z.namelist())==expected and len(z.namelist())==len(expected)
            for i in original.infolist():
                if i.filename in replace:continue
                j=z.getinfo(i.filename);assert (i.CRC,i.file_size,i.external_attr,i.compress_size,i.compress_type)==(j.CRC,j.file_size,j.external_attr,j.compress_size,j.compress_type),i.filename
                mode=j.external_attr>>16
                if stat.S_ISLNK(mode):assert original.read(i)==z.read(j);results['symlinks']+=1;continue
                if i.is_dir():continue
                if i.filename.endswith('/Info.plist') and ' Helper' in i.filename:assert original.read(i)==z.read(j);results['helper_plists']+=1
                with original.open(i) as h:
                    magic=h.read(4)
                    if magic!=b'\xcf\xfa\xed\xfe':continue
                    cpu=struct.unpack('<I',h.read(4))[0];assert cpu==ARCH[arch] and mode&0o111
                with original.open(i) as f:s1=streamsha(f)
                with z.open(j) as f:s2=streamsha(f)
                assert s1==s2,i.filename;results['native_hashes'][i.filename]=s2
            for n,b in files.items():
                assert z.read(n)==b,n
                if n.startswith(APP):results['app_resources'][n]=bsha(b)
            assert len(results['native_hashes'])==14 and results['symlinks']==14 and results['helper_plists']==4
            pinfo=plistlib.loads(z.read(PLIST));assert pinfo['CFBundleVersion']==pinfo['CFBundleShortVersionString']==VERSION and pinfo['LSMinimumSystemVersion']=='13.0'
            assert 'Parametric Parts Generator.app/Contents/MacOS/'+pinfo['CFBundleExecutable'] in z.namelist()
            assert z.read('Electron-SHA256.txt').decode().startswith(UPSTREAM_SHA[arch])
        results.update(archive=target.name,size=target.stat().st_size,sha256=sha(target),crc='passed',native_execution='not tested (Linux host)',signature='original native binaries unchanged; no app Developer ID signature/notarization')
        (outdir/(arch+'-verification.json')).write_text(json.dumps(results,indent=2));print(json.dumps({k:v for k,v in results.items() if k not in ('native_hashes','app_resources')},indent=2));print('Mach-O:',len(results['native_hashes']),'; resources:',len(results['app_resources']))
if __name__=='__main__':main()
