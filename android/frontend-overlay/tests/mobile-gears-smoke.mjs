import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {extname,resolve} from 'node:path';
import {defaults,profiles} from '../src/geometry/model.ts';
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
const good=async label=>{await page.locator('footer .valid').waitFor({timeout:15000});assert.match(await page.locator('footer').innerText(),/Геометрия готова/,label);};
const field=label=>page.getByRole('textbox',{name:label,exact:true});
const edit=async(label,value)=>{const f=field(label);await f.fill(String(value));await f.press('Enter');};
const read=async(label)=>Number((await page.locator('output[aria-label="'+label+'"]').innerText()).replace(/\s/g,'').replace(',','.'));
const openDims=async()=>{if(!await page.locator('.properties').count())await page.getByRole('button',{name:'Размеры',exact:true}).tap();await page.locator('.gear-controls').waitFor()};
const closeDims=async()=>{if(await page.locator('.properties').count())await page.locator('.mobile-sheet-close').tap()};
const selectKind=async(kind)=>{await closeDims();await page.getByRole('button',{name:'Каталог всех профилей'}).tap();await page.locator('.pg-dialog[open]').waitFor();await page.getByRole('button',{name:/Шестерни и рейки/}).tap();assert.equal(await page.locator('.pg-card').count(),6);const card=page.locator('.pg-card').filter({hasText:profiles[kind]});assert.equal(await card.count(),1,profiles[kind]);await card.tap();await page.locator('.pg-dialog[open]').waitFor({state:'detached'});await good(profiles[kind]);};
const collect=async(action,mime)=>{const n=await page.evaluate(()=>window.__bridge.records.length);await action();await page.waitForFunction(n=>window.__bridge.records[n]?.done,n,{timeout:15000});const r=await page.evaluate(n=>window.__bridge.records[n],n),b=Buffer.concat(r.chunks.map(c=>Buffer.from(c,'base64')));assert.equal(r.mime,mime);assert.equal(r.size,b.length);if(mime==='model/stl'){assert.ok(b.length>84);assert.equal(b.length,84+50*b.readUInt32LE(80))};return {...r,bytes:b,sha:createHash('sha256').update(b).digest('hex')};};
const exportStl=async()=>{await closeDims();return collect(()=>page.locator('.mobile-top-actions .orange').tap(),'model/stl');};
try {
 assert(profiles.length>=59);assert(catalog.length>257);
 await page.goto(baseURL,{waitUntil:'networkidle'});await page.locator('.mobile-app .viewport canvas').waitFor();await good('startup');
 await page.getByRole('button',{name:'Каталог всех профилей'}).tap();assert.equal(await page.locator('.pg-card').count(),profiles.length);assert.equal(await page.evaluate(()=>window.ppgHandleBack()),true);await page.locator('.pg-dialog[open]').waitFor({state:'detached'});
 for(let k=50;k<56;k++){await selectKind(k);const stl=await exportStl();assert.match(stl.name,/m[\d.]+-[zL]\d/);console.log('PASS default and binary export',k,profiles[k],stl.size,stl.sha)}
 await selectKind(50);await openDims();assert.equal(await read('Расчётный наружный Ø Da'),52);await edit('Число зубьев z',30);assert.equal(await read('Расчётный наружный Ø Da'),64);await page.getByRole('combobox',{name:'Режим расчёта шестерни'}).selectOption('1');await edit('Наружный диаметр Da',80);assert.equal(await read('Расчётный модуль m'),2.5);await good('OD driven spur');
 const bore=page.getByRole('combobox',{name:'Форма отверстия шестерни'});assert.equal(await bore.locator('option').count(),8);for(let i=0;i<8;i++){await bore.selectOption(String(i));if(i===4)assert(await field('Размер D-отверстия по лыске').isVisible());if(i===5)assert(await field('Высота отверстия').isVisible());if(i===6)assert(await field('Малая ось отверстия').isVisible());if(i===7)assert(await field('Количество шлицов').isVisible());await good('bore '+i)}
 await bore.selectOption('0');await edit('Ширина шпоночного паза (0 — нет)',2);await edit('Глубина шпоночного паза (0 — нет)',1);await edit('Диаметр ступицы (0 — нет)',28);await edit('Высота ступицы (0 — нет)',10);const before=await exportStl();
 await openDims();const screw=field('Диаметр радиального винта (0 — нет)');if(!await screw.isVisible())await page.getByText('Фиксация на валу',{exact:true}).tap();await edit('Диаметр радиального винта (0 — нет)',4);await edit('Шаг резьбы винта',.7);await good('threaded radial screw');const threaded=await exportStl();assert.notEqual(threaded.sha,before.sha);
 await openDims();await page.getByRole('combobox',{name:'Исполнение радиального винта'}).selectOption('1');await edit('Количество винтов',2);await edit('Угол первого винта',35);await good('two radial pilot holes');const pilot=await exportStl();assert.notEqual(pilot.sha,threaded.sha);
 const json=await collect(async()=>{await page.getByRole('button',{name:'Меню файла'}).tap();await page.getByRole('button',{name:'Сохранить проект'}).tap();},'application/json');const params=JSON.parse(json.bytes).params;assert.equal(params.kind,50);assert.equal(params.gearScrewCount,2);assert.equal(params.gearScrewAngle,35);assert.equal(params.gearScrewMode,1);assert.equal(params.gearBoreShape,0);assert.equal(params.gearOD,80);
 await page.evaluate(t=>window.__bridge.imported=t,json.bytes.toString());await selectKind(55);await page.getByRole('button',{name:'Меню файла'}).tap();await page.getByRole('button',{name:'Открыть проект JSON'}).tap();await page.waitForFunction(()=>window.__bridge.opened===1&&document.querySelector('.viewlabel')?.textContent?.includes('Прямозубая'));await good('gear JSON reimport');const restored=await exportStl();assert.equal(restored.sha,pilot.sha);console.log('PASS 8 bore forms, keyway, OD/m/z coupling, threaded/pilot fixation, SHA-identical export after JSON reimport');
 await page.setViewportSize({width:844,height:390});await selectKind(51);await openDims();await page.getByRole('combobox',{name:'Плоскость модуля и угла давления'}).selectOption('1');await edit('Угол β (− влево, + вправо)',-20);await good('left-handed helix');await closeDims();await page.getByRole('button',{name:'Каталог',exact:true}).tap();const filter=page.getByRole('combobox',{name:'Фильтр справочных модулей'});assert(await filter.isVisible());const all=await page.locator('.catalogrow').count();await filter.selectOption({index:1});const subset=await page.locator('.catalogrow').count();assert(subset>0&&subset<all);await page.locator('.catalogrow').first().tap();await good('filtered catalogue preset');
 const dims=await page.evaluate(()=>{const e=document.querySelector('.scrollpane');return [document.documentElement.scrollWidth,innerWidth,e?.scrollWidth,e?.clientWidth]});assert(dims[0]<=dims[1]+1&&dims[2]<=dims[3]+1,JSON.stringify(dims));
 assert.equal(errors.length,0,errors.join('\n'));assert.equal(network.length,0,network.join('\n'));console.log('PASS Android gear UI portrait and landscape, all profiles/size presets, catalogue 6 gear families, no horizontal overflow or JS/network errors');
} finally {await browser.close();await new Promise(r=>server.close(r))}
