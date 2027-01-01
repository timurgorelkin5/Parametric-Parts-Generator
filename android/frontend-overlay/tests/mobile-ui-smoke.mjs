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
const server=createServer(async (req,res)=>{
 if(req.url==='/favicon.ico'){res.writeHead(204);res.end();return}
 try{
 const filename=resolve(root,'.'+(req.url==='/'?'/index.html':new URL(req.url,'http://localhost').pathname));
 if(!filename.startsWith(root+'/'))throw Error('invalid path');
 const body=await readFile(filename);res.writeHead(200,{'Content-Type':types[extname(filename)]||'application/octet-stream','Content-Security-Policy':policy});res.end(body);
 }catch{res.writeHead(404);res.end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const baseURL='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
const errors=[];
const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true,userAgent:'Mozilla/5.0 (Linux; Android 14; Mobile) AppleWebKit/537.36 Chrome/131 Mobile Safari/537.36'});
const imported={schema:1,params:defaults(49),printer:0,custom:[220,220,250]};
await context.addInitScript(({imported})=>{
 window.__bridge={records:[],opened:0,cancelled:0};
 window.AndroidBridge={
  beginExport(name,mime,size){const token='export-'+(window.__bridge.records.length+1);window.__bridge.records.push({name,mime,size,token,chunks:[],done:false});return token;},
  writeChunk(token,b64){const r=window.__bridge.records.find(x=>x.token===token);if(!r||b64.length>400000)return false;r.chunks.push(b64);return true;},
  finishExport(token){const r=window.__bridge.records.find(x=>x.token===token);if(!r)return false;r.done=true;setTimeout(()=>window.ppgNativeNotice('Тест: файл сохранён'),10);return true;},
  cancelExport(){window.__bridge.cancelled++;},
  openProject(){window.__bridge.opened++;setTimeout(()=>window.ppgNativeImport(JSON.stringify(imported)),10);return true;}
 };
},{imported});
const page=await context.newPage();page.on('pageerror',e=>errors.push(String(e)));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
const cdp=await context.newCDPSession(page);
function hash(data){return createHash('sha256').update(data).digest('hex')}
const sizes=async()=>{
 const v=await page.evaluate(()=>({w:innerWidth,h:innerHeight,scrollW:document.documentElement.scrollWidth,mainW:document.querySelector('main').scrollWidth,canvas:document.querySelector('.viewport canvas')?.getBoundingClientRect().toJSON()}));
 assert.ok(v.scrollW<=v.w+1,'page horizontal overflow');assert.ok(v.mainW<=v.w+1,'main horizontal overflow');assert.ok(v.canvas&&v.canvas.width>230&&v.canvas.height>150,JSON.stringify(v));return v;
};
try{
 await page.goto(baseURL,{waitUntil:'networkidle'});await page.locator('.mobile-app .viewport canvas').waitFor();
 await page.locator('footer .valid').waitFor();await page.waitForTimeout(300);
 const port=await sizes();assert.ok(port.canvas.height>410);assert.equal(port.w,390);console.log('portrait canvas',port.canvas.width,port.canvas.height);
 // Verify real touch gesture changes the rendered view. Browser synthetic
 // tap + CDP touch movement are used, not mouse-only interaction.
 const before=hash(await page.locator('.viewport canvas').screenshot());
 const b=port.canvas,px=b.x+b.width*.44,py=b.y+b.height*.53;
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:px,y:py,id:1}]});
 await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:px+40,y:py+28,id:1}]});
 await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await page.waitForTimeout(350);
 const moved=hash(await page.locator('.viewport canvas').screenshot());assert.notEqual(moved,before,'touch rotates view');
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:px-25,y:py,id:1},{x:px+25,y:py,id:2}]});
 await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:px-65,y:py,id:1},{x:px+65,y:py,id:2}]});
 await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await page.waitForTimeout(400);
 assert.notEqual(hash(await page.locator('.viewport canvas').screenshot()),moved,'two finger pinch zooms view');
 await page.getByRole('button',{name:'Каталог всех профилей'}).tap();await page.locator('.pg-dialog[open]').waitFor();
 assert(profiles.length>=59&&catalog.length>257);assert.equal(await page.locator('.pg-card').count(),profiles.length);assert.equal(await page.evaluate(()=>document.activeElement?.className),'pg-close');
 await page.getByRole('textbox',{name:'Поиск профилей'}).fill('Т-гайка DIN 508');
 assert.equal(await page.locator('.pg-card').count(),1);await page.locator('.pg-card').tap();await page.locator('footer .valid').waitFor();
 assert.equal(await page.locator('.pg-dialog[open]').count(),0);
 assert.ok((await page.locator('.viewlabel').textContent()).includes('Т-гайка'));
 await page.getByRole('button',{name:'Размеры',exact:true}).tap();await page.locator('.properties').waitFor();
 assert.ok(await page.locator('.field').count()>10);const field=page.locator('.properties input[aria-label]').filter({hasNot:page.locator('input[type=range]')}); // check panel actually scrolls
 const panel=await page.locator('.properties').boundingBox();assert.ok(panel.width>=388);
 const dims=await page.evaluate(()=>{const e=document.querySelector('.scrollpane');return [e.scrollWidth,e.clientWidth,e.scrollHeight,e.clientHeight]});
 assert.ok(dims[0]<=dims[1]+1);assert.ok(dims[2]>dims[3]);
 // Back closes the sheet; separate system back can dismiss other overlays.
 await page.locator('.mobile-sheet-close').tap();assert.equal(await page.locator('.properties').count(),0);
 await page.getByRole('button',{name:'Меню файла'}).tap();await page.getByRole('button',{name:'Открыть проект JSON'}).tap();
 await page.waitForFunction(()=>window.__bridge.opened===1&&document.querySelector('.viewlabel')?.textContent?.includes('защёлки'));
 await page.getByRole('button',{name:'Меню файла'}).tap();await page.getByRole('button',{name:'Сохранить проект'}).tap();await page.waitForFunction(()=>window.__bridge.records[0]?.done);
 // Binary data are sent as bounded base64 chunks through the exact native
 // interface; independently decode and check the exported JSON and STL.
 const jsonRecord=await page.evaluate(()=>window.__bridge.records[0]);const jsonBytes=Buffer.concat(jsonRecord.chunks.map(c=>Buffer.from(c,'base64')));
 assert.equal(jsonRecord.mime,'application/json');assert.equal(jsonBytes.length,jsonRecord.size);assert.equal(JSON.parse(jsonBytes.toString()).params.kind,49);
 await page.locator('.mobile-top-actions .orange').tap();await page.waitForFunction(()=>window.__bridge.records[1]?.done);
 const stl=await page.evaluate(()=>window.__bridge.records[1]);const binary=Buffer.concat(stl.chunks.map(c=>Buffer.from(c,'base64')));assert.equal(stl.mime,'model/stl');assert.equal(binary.length,stl.size);assert.equal(binary.length,84+50*binary.readUInt32LE(80));
 await page.getByRole('button',{name:'Каталог всех профилей'}).tap();assert.equal(await page.evaluate(()=>window.ppgHandleBack()),true);await page.locator('.pg-dialog[open]').waitFor({state:'detached'});
 await page.getByRole('button',{name:'Меню вида'}).tap();assert.equal(await page.evaluate(()=>window.ppgHandleBack()),true);
 await page.locator('.dropdown').waitFor({state:'detached'}); await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
 assert.equal(await page.evaluate(()=>window.ppgHandleBack()),false);
 await page.setViewportSize({width:844,height:390});await page.waitForTimeout(600);
 const landscape=await sizes();console.log('landscape canvas',landscape.canvas.width,landscape.canvas.height);assert.equal(landscape.w,844);
 await page.getByRole('button',{name:'Размеры',exact:true}).tap();const panelL=await page.locator('.properties').boundingBox();assert.ok(panelL.width<844*.65&&panelL.width>340);
 const horizontally=await page.evaluate(()=>{const e=document.querySelector('.scrollpane');return [e.scrollWidth,e.clientWidth]});assert.ok(horizontally[0]<=horizontally[1]+1);
 await page.locator('.mobile-sheet-close').tap();
 assert.equal(errors.length,0,errors.join('\n'));console.log('PASS mobile portrait+landscape, all gallery profiles, touch rotate/pinch, import, native JSON+STL export, native back, no horizontal overflow or console errors');
}finally{await browser.close();await new Promise(r=>server.close(r))}
