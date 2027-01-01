#!/usr/bin/env python3
"""Prepare two verified native Windows payloads from stable 1.3.0 and common 1.4.0 production renderer.
The portable review copy uses isolated userData; stable setup preserves existing userData.
"""
from pathlib import Path
import argparse, hashlib, json, shutil

R=Path(__file__).resolve().parents[1]
VERSION='1.4.0'
NAME=f'Parametric-Parts-Generator-{VERSION}'
STABLE_USERDATA='Parametric Adapter & Bushing Generator'
REVIEW_USERDATA=f'Parametric Parts Generator {VERSION} Review'

def sha(p):
    with p.open('rb') as f: return hashlib.file_digest(f,'sha256').hexdigest()
def tree(r): return {p.relative_to(r).as_posix():sha(p) for p in r.rglob('*') if p.is_file()}

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('--source',required=True,type=Path,help='Frozen 1.4.0 source directory; contains desktop and README')
    parser.add_argument('--dist',required=True,type=Path,help='Exact common 1.4.0 production renderer directory')
    parser.add_argument('--renderer-sha256',required=True,help='Expected SHA256 of main index JS')
    parser.add_argument('--baseline',required=True,type=Path,help='Verified extracted 1.3.0 Windows runtime directory')
    args=parser.parse_args();src=args.source.resolve();dist=args.dist.resolve();base=args.baseline.resolve()
    main_js=list(dist.glob('assets/index-*.js'));assert len(main_js)==1 and sha(main_js[0])==args.renderer_sha256
    assert (dist/'index.html').is_file() and any(dist.rglob('*.wasm'))
    assert json.loads((src/'package.json').read_text())['version']==VERSION
    package=src/'desktop/package.json'; wrapper=src/'desktop/main.cjs'; package_data=json.loads(package.read_text())
    assert package_data['version']==VERSION and package_data['main']=='main.cjs' and package_data['productName']=='Parametric Parts Generator'
    text=wrapper.read_text(); assert text.count(STABLE_USERDATA)==1 and REVIEW_USERDATA not in text
    ui_text=main_js[0].read_text();assert 'CAD WORKSPACE · 1.4' in ui_text and 'CAD WORKSPACE · 1.3' not in ui_text and '1.4.0' in ui_text
    assert '1.4 TEST' not in ui_text and '1.4.0 TEST' not in ui_text
    baseline=tree(base); assert len(baseline)>=85 and 'Parametric Parts Generator.exe' in baseline
    expected_native={k:v for k,v in baseline.items() if not k.startswith('resources/app/') and k!='README.md'}
    old_app=base/'resources/app'
    for variant in ('production','portable'):
        d=R/'release'/(NAME+('' if variant=='production' else '-Portable'))
        assert d.is_dir() and d!=base and (d/'Parametric Parts Generator.exe').is_file()
        if tree(d/'resources/app/dist')!=tree(dist):
            shutil.rmtree(d/'resources/app/dist');shutil.copytree(dist,d/'resources/app/dist')
        a=d/'resources/app'
        shutil.copy2(package,a/'package.json')
        (a/'main.cjs').write_text(text if variant=='production' else text.replace(STABLE_USERDATA,REVIEW_USERDATA),encoding='utf-8')
        shutil.copy2(src/'README.md',d/'README.md')
        for n in ('icon.ico','icon.png'):
            shutil.copy2(src/'desktop'/n,a/n);shutil.copy2(src/'desktop'/n,R/'desktop'/n)
        resolved=tree(d)
        assert {k:v for k,v in resolved.items() if not k.startswith('resources/app/') and k!='README.md'}==expected_native
        assert tree(a/'dist')==tree(dist)
        assert sha(a/'package.json')==sha(package)
        if variant=='production': assert sha(a/'main.cjs')==sha(wrapper)
        else: assert (a/'main.cjs').read_text()==text.replace(STABLE_USERDATA,REVIEW_USERDATA)
        assert tree(a/'licenses')==tree(old_app/'licenses')
        m={'version':VERSION,'variant':variant,'renderer_sha256':args.renderer_sha256,'payload_files':resolved,'native_files':len(expected_native),'userData':STABLE_USERDATA if variant=='production' else REVIEW_USERDATA}
        (R/f'windows-{variant}-manifest.json').write_text(json.dumps(m,indent=2));print(f'{variant}: {len(resolved)} payload files; {len(expected_native)} runtime files byte-identical; exact common renderer; userData={m["userData"]}',flush=True)

if __name__=='__main__':main()
