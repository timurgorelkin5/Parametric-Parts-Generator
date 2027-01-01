import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
const url=process.env.PPG_UI_URL||'http://127.0.0.1:8793/';
const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',headless:true,args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--ozone-platform=headless']});
const p=await b.newPage({viewport:{width:1440,height:900},acceptDownloads:true});
const errors=[];const network=[];p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(!r.url().startsWith(url)&&!r.url().startsWith('blob:')&&!r.url().startsWith('data:')) network.push(r.url())});
const selectKind=async(name)=>{await p.getByRole('button',{name,exact:true}).click();await p.locator('.gear-controls').waitFor();};
const field=label=>p.getByRole('textbox',{name:label,exact:true});
const edit=async(label,value)=>{const f=field(label);await f.fill(String(value));await f.press('Enter');};
const read=async(label)=>Number((await p.locator('output[aria-label="'+label+'"]').innerText()).replace(/\s/g,'').replace(',','.'));
const footer=()=>p.locator('footer').innerText();
const good=async(label)=>assert((await footer()).includes('Геометрия готова'),label+': '+await footer());
try {
 await p.goto(url);await p.locator('canvas').waitFor();await good('legacy startup');
 const names=['Прямозубая шестерня','Косозубая шестерня','Шевронная шестерня','Внутренняя шестерня','Зубчатая рейка','Коническая шестерня'];
 for(const name of names){await selectKind(name);await good(name);console.log('PASS default',name)}
 await selectKind(names[0]);assert.equal(await read('Расчётный наружный Ø Da'),52);
 await edit('Число зубьев z',30);assert.equal(await read('Расчётный наружный Ø Da'),64);
 await p.getByRole('combobox',{name:'Режим расчёта шестерни'}).selectOption('1');await edit('Наружный диаметр Da',80);assert.equal(await read('Расчётный модуль m'),2.5);await good('OD driven spur');
 const bore=p.getByRole('combobox',{name:'Форма отверстия шестерни'});
 assert.equal(await bore.locator('option').count(),8);
 for(let i=0;i<8;i++){
  await bore.selectOption(String(i));
  if(i===4)assert(await field('Размер D-отверстия по лыске').isVisible());
  if(i===5)assert(await field('Высота отверстия').isVisible());
  if(i===6)assert(await field('Малая ось отверстия').isVisible());
  if(i===7){assert(await field('Диаметр сердцевины шлицов').isVisible());assert(await field('Количество шлицов').isVisible());assert(await field('Ширина шлица').isVisible());assert(await field('Глубина шлица').isVisible());}
  assert.equal(await field('Ширина шпоночного паза (0 — нет)').count(),i===0?1:0);
  await good('bore '+i);
 }
 await bore.selectOption('0');
 await edit('Ширина шпоночного паза (0 — нет)',2);await edit('Глубина шпоночного паза (0 — нет)',1);await good('keyed round bore');
 const dl=await Promise.all([p.waitForEvent('download'),p.getByRole('button',{name:'Экспорт STL'}).click()]);assert.match(dl[0].suggestedFilename(),/^spur-gear-m/);console.log('PASS external dimensions, bores, keyway and STL export');
 await p.getByText('Фиксация на валу',{exact:true}).click();assert((await p.getByText('Сначала настройте диаметр и высоту ступицы в разделе «Геометрия».',{exact:true}).count())===1);
 await edit('Диаметр ступицы (0 — нет)',28);await edit('Высота ступицы (0 — нет)',10);
 const screw=field('Диаметр радиального винта (0 — нет)');if(!await screw.isVisible())await p.getByText('Фиксация на валу',{exact:true}).click();
 await edit('Диаметр радиального винта (0 — нет)',4);await edit('Шаг резьбы винта',.7);await good('threaded radial hub screw');
 await p.getByRole('combobox',{name:'Исполнение радиального винта'}).selectOption('1');await good('pilot radial hub screw');
 await edit('Количество винтов',2);await edit('Угол первого винта',35);await good('two radial hub screws angle');console.log('PASS actual radial screw thread/pilot, quantity and orientation');
 await selectKind(names[1]);await p.getByRole('combobox',{name:'Плоскость модуля и угла давления'}).selectOption('1');await edit('Угол β (− влево, + вправо)',-20);await good('negative helical angle');
 await selectKind(names[2]);assert(await field('Центральная канавка').isVisible());
 await selectKind(names[3]);assert.equal(await bore.count(),0);assert(await field('Наружный диаметр кольца (0 — авто)').isVisible());assert(await field('Минимальная толщина обода').isVisible());assert(await field('Угол β (− влево, + вправо)').isVisible());
 await selectKind(names[4]);assert.equal(await bore.count(),0);assert(await field('Число зубьев рейки z').isVisible());assert(await field('Длина рейки').isVisible());assert(await field('Коэффициент радиуса корня (0 — острый)').isVisible());assert(await field('Угол β (− влево, + вправо)').isVisible());
 await selectKind(names[5]);assert(await field('Число зубьев парной шестерни').isVisible());assert(await field('Угол пересечения осей').isVisible());
 await p.getByRole('button',{name:'Развернуть каталог профилей',exact:true}).click();await p.locator('.pg-card').first().waitFor();assert.equal(await p.locator('.pg-card').count(),59);await p.getByRole('button',{name:/Шестерни и рейки/}).click();assert.equal(await p.locator('.pg-card').count(),6);await p.locator('.pg-card').first().click();
 await p.getByTitle('Справочные размеры ГОСТ',{exact:true}).click();const filter=p.getByRole('combobox',{name:'Фильтр справочных модулей'});assert(await filter.isVisible());assert((await filter.locator('option').count())>1);const all=await p.locator('.catalogrow').count();await filter.selectOption({index:1});const subset=await p.locator('.catalogrow').count();assert(subset>0&&subset<all);await p.locator('.catalogrow').first().click();await good('catalog gear preset applied');
 assert.equal(errors.length,0,errors.join('; '));assert.equal(network.length,0,network.join('; '));console.log('PASS gallery 59 / gear category 6, signed helix/internal/rack/bevel, module preset filter, no JS/network errors');
} finally {await b.close()}
