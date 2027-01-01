import {test} from 'node:test';
import assert from 'node:assert/strict';
import {gearPresets,gearSeries,gearModuleStandards} from '../src/geometry/extensions/gear-catalog.ts';
import {defaults} from '../src/geometry/model.ts';
import {geometryExtended} from '../src/geometry/extensions/extended.ts';
import {gearSpurDimensions} from '../src/geometry/extensions/gears-spur.ts';

const near=(a,b,tol=.015)=>assert.ok(Number.isFinite(a)&&Math.abs(a-b)<=tol,`expected ${a} ≈ ${b}`);
test('catalog uses only named dimensional references; every series enumerates actually selectable z',()=>{
 assert.equal(gearPresets.length,60);
 assert.equal(new Set(gearPresets.map(q=>q.name)).size,60);
 assert.deepEqual([...new Set(gearPresets.map(q=>q.kind))],[50,51,52,53,54,55]);
 for(const q of gearPresets){
  assert.match(q.url,/^https:\/\//);assert.match(q.note,/Размерный прототип/);
  assert.ok(Object.values(q.params).every(Number.isFinite));
  assert.ok(gearSeries.some(g=>g.kind===q.kind&&g.name===q.series&&g.module===q.params.gearModule&&g.moduleMode===q.params.gearModuleMode&&g.teeth.includes(q.params.gearTeeth)&&g.presets.includes(q.name)));
 }
 for(const g of gearSeries){
  const rs=gearPresets.filter(q=>q.kind===g.kind&&q.series===g.name&&q.params.gearModule===g.module&&q.params.gearModuleMode===g.moduleMode);
  assert.deepEqual(g.teeth,[...new Set(rs.map(q=>q.params.gearTeeth))].sort((a,b)=>a-b));
 }
 assert.ok(gearModuleStandards.preferred.includes(1.25));assert.ok(gearModuleStandards.secondary.includes(55));
 assert.ok(!gearModuleStandards.secondary.includes(53));assert.equal(gearModuleStandards.basicRack.pressureAngle,20);
});
for(const q of gearPresets)test('verified catalog geometry '+q.name,()=>{
 const p={...defaults(q.kind),...q.params,kind:q.kind,segments:72},
  m=geometryExtended(p,[350,350,350]),ref=q.reference;
 assert.ok(m.mesh.volume>0&&m.wall>0&&m.mesh.faces.length>20);
 if(q.kind===54){
  near(m.partX,ref.totalLength);near(m.partY,ref.overallHeight);near(m.height,ref.faceWidth);
  near(m.dimensions.pitchLineHeight,ref.pitchLineHeight);assert.equal(m.dimensions.toothCount,ref.effectiveTeeth);
 }else{
  const d=q.kind<=52?gearSpurDimensions(p):m.dimensions;
  near(d.pitchDiameter,ref.pitchDiameter);
  const target=q.series==='KHK SB'?p.gearOD:ref.outsideDiameter;
  near(d.outsideDiameter,target);near(d.faceWidth,ref.faceWidth);
  if(q.kind===50||q.kind===51){near(m.height,ref.totalLength);assert.equal(p.id,ref.bore);}
  if(q.kind===53){near(d.tipDiameter,ref.innerTipDiameter);}
  if(q.series==='KHK SB')assert.match(q.note,/без распределённого смещения Gleason/);
 }
});
