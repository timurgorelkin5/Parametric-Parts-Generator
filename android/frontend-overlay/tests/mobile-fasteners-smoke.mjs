import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {extname,resolve} from 'node:path';
import {defaults,profiles,geometry} from '../src/geometry/model.ts';
import {catalog} from '../src/geometry/catalog.ts';
const policy="default-src 'none'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self' blob:; worker-src 'self' blob:; frame-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'";
const root=resolve('dist');const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.wasm':'application/wasm'};
const server=createServer(async(req,res)=>{if(req.url==='/favicon.ico'){res.writeHead(204);res.end();return};try{const u=new URL(req.url,'http://localhost');const f=resolve(root,'.'+(u.pathname==='/'?'/index.html':u.pathname));if(!f.startsWith(root+'/'))throw Error('invalid path');res.writeHead(200,{'Content-Type':types[extname(f)]||'application/octet-stream','Content-Security-Policy':policy});res.end(await readFile(f));}catch{res.writeHead(404);res.end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const baseURL='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-angle=swiftshader','--ozone-platform=headless']});
const errors=[], network=[];
const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true,userAgent:'Mozilla/5.0 (Linux; Android 14; Mobile) AppleWebKit/537.36 Chrome/131 Mobile Safari/537.36'});
await context.addInitScript(()=>{
 window.__bridge={records:[],opened:0,imported:null};window.AndroidBridge={
 beginExport(name,mime,size){const token='export-'+(window.__bridge.records.length+1);window.__bridge.records.push({name,mime,size,token,chunks:[],done:false});return token;},
 writeChunk(token,b64){const r=window.__bridge.records.find(x=>x.token===token);if(!r||b64.length>400000)return false;r.chunks.push(b64);return true;},
 finishExport(token){const r=window.__bridge.records.find(x=>x.token===token);if(!r)return false;r.done=true;setTimeout(()=>window.ppgNativeNotice('Тест: файл сохранён'),10);return true;},
 cancelExport(){},openProject(){window.__bridge.opened++;setTimeout(()=>window.ppgNativeImport(window.__bridge.imported),10);return true;}
 };
});
const page=await context.newPage();page.on('pageerror',e=>errors.push(String(e)));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});page.on('request',r=>{if(!r.url().startsWith(baseURL)&&!r.url().startsWith('blob:')&&!r.url().startsWith('data:'))network.push(r.url())});
const good=async label=>{await page.locator('footer .valid').waitFor({timeout:20000});assert.match(await page.locator('footer').innerText(),/Геометрия готова/,label);};
const field=label=>page.getByRole('textbox',{name:label,exact:typeof label==='string'});
const edit=async(label,value)=>{const f=field(label);await f.fill(String(value));await f.press('Enter');};
const openDims=async()=>{if(!await page.locator('.properties').count())await page.getByRole('button',{name:'Размеры',exact:true}).tap();await page.locator('.properties').waitFor()};
const closeDims=async()=>{if(await page.locator('.properties').count())await page.locator('.mobile-sheet-close').tap()};
const selectKind=async(kind)=>{await closeDims();await page.getByRole('button',{name:'Каталог всех профилей'}).tap();await page.locator('.pg-dialog[open]').waitFor();await page.getByRole('textbox',{name:'Поиск профилей'}).fill(profiles[kind]);const card=page.locator('.pg-card').filter({has:page.getByText(profiles[kind],{exact:true})});assert.equal(await card.count(),1,profiles[kind]);await card.tap();await page.locator('.pg-dialog[open]').waitFor({state:'detached'});await good(profiles[kind]);};
const collect=async(action,mime)=>{const n=await page.evaluate(()=>window.__bridge.records.length);await action();await page.waitForFunction(n=>window.__bridge.records[n]?.done,n,{timeout:20000});const r=await page.evaluate(n=>window.__bridge.records[n],n),b=Buffer.concat(r.chunks.map(c=>Buffer.from(c,'base64')));assert.equal(r.mime,mime);assert.equal(r.size,b.length);if(mime==='model/stl'){assert.ok(b.length>84);assert.equal(b.length,84+50*b.readUInt32LE(80));for(let i=84;i<b.length;i+=50)for(let q=0;q<48;q+=4)assert(Number.isFinite(b.readFloatLE(i+q)))};return {...r,bytes:b,sha:createHash('sha256').update(b).digest('hex')};};
const exportStl=async()=>{await closeDims();return collect(()=>page.locator('.mobile-top-actions .orange').tap(),'model/stl');};
const saveJson=async()=>{await closeDims();return collect(async()=>{await page.getByRole('button',{name:'Меню файла'}).tap();await page.getByRole('button',{name:'Сохранить проект'}).tap();},'application/json');};
const importProject=async params=>{await closeDims();const before=await page.evaluate(()=>window.__bridge.opened);const json=JSON.stringify({schema:1,params,printer:0,custom:[220,220,250]});await page.evaluate(t=>window.__bridge.imported=t,json);await page.getByRole('button',{name:'Меню файла'}).tap();await page.getByRole('button',{name:'Открыть проект JSON'}).tap();await page.waitForFunction(n=>window.__bridge.opened===n+1,before);await page.waitForFunction(p=>{const q=JSON.parse(localStorage.getItem('adapter-project'))?.params;return q?.kind===p.kind&&q?.fastenerHeadShape===p.fastenerHeadShape&&q?.fastenerDrive===p.fastenerDrive&&q?.fastenerTipStyle===p.fastenerTipStyle},params);await good('imported fastener '+params.kind);};
const panelBounds=async()=>{const v=await page.evaluate(()=>{const e=document.querySelector('.scrollpane');return [document.documentElement.scrollWidth,innerWidth,e?.scrollWidth,e?.clientWidth]});assert(v[0]<=v[1]+1&&v[2]<=v[3]+1,JSON.stringify(v))};
// Actual visually labeled card groups and tabs in frozen FastenerControls.
const tab=async label=>{await openDims();await page.getByRole('group',{name:'Разделы настройки крепежа'}).getByRole('button',{name:label,exact:true}).tap()};
const heads=()=>page.getByRole('group',{name:'Форма головки крепежа'}).getByRole('button');
const drives=()=>page.getByRole('group',{name:'Форма шлица крепежа'}).getByRole('button');
const tips=()=>page.getByRole('group',{name:'Форма конца крепежа'}).getByRole('button');
try {
 assert(profiles.length>=59);assert(catalog.length>257);await page.goto(baseURL,{waitUntil:'networkidle'});await page.locator('.mobile-app .viewport canvas').waitFor();await good('startup');
 await page.getByRole('button',{name:'Каталог всех профилей'}).tap();assert.equal(await page.locator('.pg-card').count(),profiles.length);assert.equal(await page.evaluate(()=>window.ppgHandleBack()),true);await page.locator('.pg-dialog[open]').waitFor({state:'detached'});
 for(let k=56;k<profiles.length;k++){await selectKind(k);const stl=await exportStl();assert.match(stl.name,/\.stl$/);console.log('PASS default and binary export',k,profiles[k],stl.size,stl.sha)}
 // Actual mobile card selections, no alternate renderer; large cylinder ensures adequate wall space.
 const safe={...defaults(56),fastenerD:8,fastenerL:12,fastenerPitch:1.25,fastenerHeadShape:3,fastenerHeadD:16,fastenerHeadH:8,fastenerDrive:0,fastenerDriveWidth:0,fastenerDriveDepth:0,fastenerDriveSlotWidth:0,fastenerDrivePinD:0,fastenerDriveSplines:12};
 await importProject(safe);await tab('Головка');await panelBounds();assert((await heads().count())>=14);await tab('Шлиц');const driveCount=await drives().count();assert(driveCount>=12); const driveHashes=new Set();
 for(let i=0;i<driveCount;i++){await tab('Шлиц');await drives().nth(i).tap();assert.equal(await drives().nth(i).getAttribute('aria-pressed'),'true');await good('mobile drive '+i);const stl=await exportStl();assert(!driveHashes.has(stl.sha),'Drive duplicates previous geometry: '+i);driveHashes.add(stl.sha);}
 await importProject(safe);await tab('Шлиц');await drives().nth(2).tap();await good('hex before JSON');const stl1=await exportStl(),j=await saveJson(),params=JSON.parse(j.bytes.toString()).params;assert.equal(params.fastenerDrive,2);await selectKind(57);await importProject(params);const stl2=await exportStl();assert.equal(stl2.sha,stl1.sha);console.log('PASS',driveCount,'selectable drives, measured distinct STL, JSON roundtrip');
 await importProject(safe);await tab('Головка');const headCount=await heads().count();const headHashes=new Set();
 for(let i=0;i<headCount;i++){await tab('Головка');await heads().nth(i).tap();assert.equal(await heads().nth(i).getAttribute('aria-pressed'),'true');await good('mobile head '+i);const stl=await exportStl();assert(!headHashes.has(stl.sha),'Head duplicates previous geometry: '+i);headHashes.add(stl.sha);}
 await importProject({...defaults(57),fastenerD:8,fastenerL:12,fastenerPitch:1,fastenerDriveWidth:3,fastenerDriveDepth:2});await tab('Конец');assert.equal(await tips().count(),6);const tipHashes=new Set();
 for(let i=0;i<6;i++){await tab('Конец');await tips().nth(i).tap();assert.equal(await tips().nth(i).getAttribute('aria-pressed'),'true');await good('mobile tip '+i);const stl=await exportStl();assert(!tipHashes.has(stl.sha),'Tip duplicates previous geometry: '+i);tipHashes.add(stl.sha);}
 await page.setViewportSize({width:844,height:390});await selectKind(58);await openDims();await panelBounds();await closeDims();await page.getByRole('button',{name:'Каталог',exact:true}).tap();const all=await page.locator('.catalogrow').count();assert(all>0,'fastener catalog entries');const row=page.locator('.catalogrow').filter({hasText:/ГОСТ/}).first();assert(await row.count(),'ГОСТ fastener entry');await row.tap();await good('ГОСТ preset');assert.equal(errors.length,0,errors.join('\n'));assert.equal(network.length,0,network.join('\n'));console.log('PASS',headCount,'head cards, 6 tip forms, real ГОСТ preset, portrait and landscape no overflow or JS/network errors');
} finally {await browser.close();await new Promise(r=>server.close(r))}
