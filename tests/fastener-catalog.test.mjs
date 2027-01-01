import {test} from 'node:test';
import assert from 'node:assert/strict';
import {fastenerCatalog,fastenerReferenceOnly} from '../src/geometry/extensions/fastener-catalog.ts';
import {defaults} from '../src/geometry/model.ts';
import {buildFastener} from '../src/geometry/extensions/fastener-body.ts';
import {toManifold} from '../src/geometry/extensions/manifold.ts';
const near=(a,b,tol=.001)=>assert.ok(Number.isFinite(a)&&Math.abs(a-b)<tol,`${a} vs ${b}`);
const key=r=>`${r.source}/${r.name}`;
test('Fastener references are distinct; selectable dimensions and source combinations are explicit',()=>{
 assert.equal(fastenerCatalog.length,126);assert.equal(fastenerReferenceOnly.length,14);
 assert.equal(new Set(fastenerCatalog.map(key)).size,fastenerCatalog.length);
 assert.deepEqual([...new Set(fastenerCatalog.map(r=>r.kind))].sort(),[56,57,58]);
 for(const row of fastenerCatalog){assert.match(row.url,/^https:\/\//);assert.match(row.note,/не сертифицированный крепёж/);assert.ok(row.source);assert.ok(row.patch.fastenerD>0&&row.patch.fastenerL>0&&row.patch.fastenerPitch>0);assert.ok(Object.values(row.patch).every(v=>typeof v==='boolean'||Number.isFinite(v)));}
 for(const row of fastenerReferenceOnly){assert.match(row.url,/^https:\/\//);assert.equal('patch'in row,false);}
 assert.ok(fastenerCatalog.some(r=>r.source.includes('1482-84')&&r.kind===58&&r.patch.fastenerHeadShape===1&&r.patch.fastenerTipStyle===4));
 assert.ok(fastenerCatalog.some(r=>r.source.includes('1485-84')&&r.kind===58&&r.patch.fastenerHeadShape===1&&r.patch.fastenerTipStyle===3));
 assert.ok(fastenerCatalog.some(r=>r.source.includes('7045-2013')&&r.patch.fastenerDrive===3));
 assert.ok(fastenerCatalog.some(r=>r.source.includes('7045-2013')&&r.patch.fastenerDrive===4));
 assert.ok(fastenerCatalog.some(r=>r.source.includes('14583-2015')&&r.patch.fastenerDrive===5));
 assert.ok(fastenerCatalog.some(r=>r.source.includes('10642-2012')&&Math.abs(r.patch.fastenerL+r.patch.fastenerHeadH-12)<.00001));
 assert.ok(fastenerCatalog.some(r=>r.source.includes('2010-2013')&&Math.abs(r.patch.fastenerL+r.patch.fastenerHeadH-10.7)<.00001));
});
// Default regression: one verified row per family (and both H/Z); optional
// PPG_FULL_FASTENER_CATALOG=1 reconstructs all 126 nominal models. The latter
// is independent of the UI or any downloaded supplier CAD geometry.
const variants=process.env.PPG_FULL_FASTENER_CATALOG==='1'?fastenerCatalog:fastenerCatalog.filter((r,i,a)=>a.findIndex(t=>t.source===r.source&&t.patch.fastenerDrive===r.patch.fastenerDrive)===i);
for(const r of variants)test('verified geometry '+key(r),()=>{
 const p={...defaults(r.kind),...r.patch,segments:72};const q=buildFastener(p);
 assert.ok(q.mesh.volume>0);assert.ok(q.mesh.faces.length>20);assert.ok(q.mesh.vertices.every(v=>v.every(Number.isFinite)));
 near(q.dimensions.shaftLength,p.fastenerL);near(q.dimensions.threadPitch,p.fastenerPitch);
 near(q.dimensions.threadLength,p.fastenerThreadL||p.fastenerL);near(q.dimensions.totalHeight,p.fastenerL+(r.kind===57?0:p.fastenerHeadH));
 assert.ok(q.dimensions.driveDepth>=0);
 const mesh=toManifold(q.mesh);const pieces=mesh.decompose();
 try{assert.equal(mesh.status(),'NoError');assert.ok(mesh.volume()>0);assert.equal(pieces.length,1);}
 finally{for(const t of pieces)t.delete();mesh.delete();}
});
