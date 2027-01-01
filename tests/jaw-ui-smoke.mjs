// Run against Vite's locally served build, e.g. JAW_UI_URL=http://127.0.0.1:8792/ node tests/jaw-ui-smoke.mjs
// Optionally pass JAW_BROWSER=/path/to/chromium or provide Playwright Chromium via its normal install.
import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdir, mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const base = process.env.JAW_UI_URL || 'http://127.0.0.1:8792/';
const installedBrowser = resolve('buildtools/chromium/usr/lib/chromium/chromium-shell');
const path = process.env.JAW_BROWSER || (existsSync(installedBrowser) ? installedBrowser : undefined);
const temporary = await mkdtemp(join(tmpdir(), 'jaw-ui-'));
let ctx, browser;
const problems = [];
async function verifyMesh(file, expectedParts) {
  // Validate binary STL shape, finite vertices, closed triangle-edge incidence,
  // exact connected components and their individual bounds.
  const data = await readFile(file);
  assert(data.length > 84);
  const n = data.readUInt32LE(80);
  assert(n > 0);
  assert.equal(data.length, 84 + 50 * n);
  const parents = [], vertices = [], ids = new Map(), edges = new Map();
  function root(i) { while (parents[i] !== i) { parents[i] = parents[parents[i]]; i = parents[i]; } return i; }
  function merge(a, b) { parents[root(a)] = root(b); }
  for (let t = 0; t < n; t++) {
    const o = 84 + 50 * t;
    for (let k = 0; k < 12; k++) assert(Number.isFinite(data.readFloatLE(o + 4 * k)), `Nonfinite triangle ${t}`);
    const corners = [];
    for (let k = 0; k < 3; k++) {
      const v = Array.from({length:3}, (_, a) => data.readFloatLE(o + 12 + 12 * k + 4 * a));
      const key = v.join(',');
      if (!ids.has(key)) { const id = vertices.length; ids.set(key, id); vertices.push(v); parents.push(id); }
      corners.push(ids.get(key));
    }
    assert.equal(new Set(corners).size, 3, 'Degenerate triangle');
    for (let i = 0; i < 3; i++) {
      const a = corners[i], b = corners[(i + 1) % 3]; merge(a, b);
      const key = a < b ? `${a}/${b}` : `${b}/${a}`;
      edges.set(key, (edges.get(key) || 0) + 1);
    }
  }
  assert([...edges.values()].every(degree => degree === 2), 'STL surface is not manifold-closed');
  const groups = new Map();
  vertices.forEach((v, i) => {const r=root(i);const b=groups.get(r)||{min:[Infinity,Infinity,Infinity],max:[-Infinity,-Infinity,-Infinity]};for(let k=0;k<3;k++){b.min[k]=Math.min(b.min[k],v[k]);b.max[k]=Math.max(b.max[k],v[k]);}groups.set(r,b);});
  assert.equal(groups.size, expectedParts, 'Unexpected number of disconnected solid components');
  return { hash:createHash('sha256').update(data).digest('hex'), triangles:n, bounds:Array.from(groups.values()) };
}
try {
  browser = await chromium.launch({
    executablePath:path, headless:true,
    args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--ozone-platform=headless'], timeout:20000
  });
  ctx = await browser.newContext({viewport:{width:1600,height:1000},acceptDownloads:true});
  const page = await ctx.newPage();
  page.on('pageerror', e => problems.push(e.message));
  page.setDefaultTimeout(15000);
  await page.goto(base);
  await page.locator('canvas').waitFor();
  await page.getByRole('button',{name:'Кулачковая муфта',exact:true}).click();
  const footer = page.locator('footer');
  const part = page.getByRole('combobox',{name:'Деталь кулачковой муфты',exact:true});
  const bore = side => page.getByRole('combobox',{name:`Форма канала вала ${side}`,exact:true});
  const field = label => page.getByRole('textbox',{name:label,exact:true});
  const state = () => page.evaluate(() => JSON.parse(localStorage.getItem('adapter-project')).params);
  const material = page.locator('.duo').filter({has:page.locator('label',{hasText:/^Материал$/})}).locator('select');
  const ready = async label => {
    assert((await footer.innerText()).includes('Геометрия готова'), `${label}: ${await footer.innerText()}`);
    assert(await page.getByRole('button',{name:'Экспорт STL',exact:true}).isEnabled(), `${label}: STL disabled`);
  };
  async function setField(label, val) {
    const el = field(label); await el.fill(String(val)); await el.press('Enter');
    assert.equal(Number(await el.inputValue()), val, label); await ready(label);
  }
  async function exportSTL(suffix, componentCount) {
    await ready(suffix);
    const [download] = await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Экспорт STL',exact:true}).click()]);
    const name=download.suggestedFilename(); assert.match(name,new RegExp(`^jaw-coupling-${suffix}-[0-9.]+mm\\.stl$`));
    const file = join(temporary,name); await download.saveAs(file);
    return {name,...await verifyMesh(file,componentCount)};
  }
  await ready('default assembled jaw coupling');
  assert.equal(await part.inputValue(),'0');
  assert.equal(await bore('A').inputValue(),'0'); assert.equal(await bore('B').inputValue(),'1');
  assert.equal(Number(await field('Диаметр резьбы гужона A').inputValue()),3);
  assert.equal(Number(await field('Диаметр резьбы гужона B').inputValue()),0);
  console.log('PASS default A round / B D-flat, M3 threaded first set screw only');
  const assembled=await exportSTL('assembly',3);

  await bore('A').selectOption('1'); await ready('D-flat A');
  await setField('Размер лыски A',7.4);
  assert.equal(await bore('B').inputValue(),'1');
  await bore('B').selectOption('2'); await ready('keyway B');
  await setField('Ширина шпонки B',2.2); await setField('Глубина шпоночного паза B',.75);
  assert.equal(await bore('A').inputValue(),'1');
  const configured=await state();
  assert.equal(configured.jawFlatA,7.4); assert.equal(configured.jawKeyWidthB,2.2); assert.equal(configured.jawKeyDepthB,.75);
  await setField('Шаг резьбы гужона A',.6); await setField('Глубина витка (0 — авто) A',.27);
  await setField('Диаметр резьбы гужона B',2.5); await setField('Шаг резьбы гужона B',.45); await setField('Глубина витка (0 — авто) B',.22);
  const screws=await state();
  assert.equal(screws.jawScrewPitchA,.6); assert.equal(screws.jawScrewDepthA,.27); assert.equal(screws.jawScrewPitchB,.45); assert.equal(screws.jawScrewDepthB,.22);
  const mode = side => page.getByRole('combobox',{name:`Исполнение канала ${side}`,exact:true});
  await mode('B').selectOption('1'); await ready('smooth radial channel B');
  assert.equal(await mode('A').inputValue(),'0');
  await mode('B').selectOption('0'); await ready('threaded radial channel B');
  console.log('PASS independent bore, radial screw thread controls, and smooth/helix selection');

  await part.selectOption('4');
  await ready('print-layout');
  await page.getByTitle('Вписать модель',{exact:true}).click();
  await page.getByTitle('Приблизить',{exact:true}).click();
  await page.getByTitle('Приблизить',{exact:true}).click();
  await page.getByTitle('Параметры',{exact:true}).click();
  await page.locator('.toast').waitFor({state:'hidden',timeout:6000});
  // Show the actual assembly settings and build-plate layout, not a fictional mock-up.
  await page.locator('.scrollpane').evaluate(el=>{
    const selection=el.querySelector('select[aria-label="Деталь кулачковой муфты"]');
    if(selection){const label=selection.previousElementSibling || selection;el.scrollTop+=label.getBoundingClientRect().top-el.getBoundingClientRect().top-10;}
  });
  await page.waitForTimeout(500);
  await mkdir('docs/screenshots',{recursive:true});
  await page.screenshot({path:'docs/screenshots/jaw-coupling.png'});
  const layout=await exportSTL('print-layout',3);
  assert(layout.bounds.every(b=>Math.abs(b.min[2]) < .02),'Print layout must put all three components on Z=0');
  assert.notEqual(layout.hash,assembled.hash);
  console.log('PASS 3-solid print layout with all parts flat on bed');
  const output=[];
  await part.selectOption('1'); output.push(await exportSTL('hub-A',1));
  await part.selectOption('2'); output.push(await exportSTL('hub-B',1));
  await part.selectOption('3'); await ready('elastic spider');
  await page.getByTitle('Настройки печати',{exact:true}).click();
  assert.equal(await material.inputValue(),'TPU'); assert.equal((await state()).material,'TPU');
  output.push(await exportSTL('elastic-spider',1));
  assert.equal(new Set(output.map(o=>o.name)).size,3);
  assert.equal(new Set(output.map(o=>o.hash)).size,3);
  console.log('PASS separately named, nonempty, manifold STL exports and automatic TPU:',output.map(o=>`${o.name} (${o.triangles} faces)`).join(', '));
  assert.deepEqual(problems,[],'Page had JavaScript errors');
  console.log('Jaw UI smoke test passed');
} finally { await ctx?.close(); await browser?.close(); await rm(temporary,{recursive:true,force:true}); }
