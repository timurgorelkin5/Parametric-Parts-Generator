import {test} from 'node:test';
import assert from 'node:assert/strict';
import {defaults} from '../src/geometry/model.ts';
import {buildJaw} from '../src/geometry/extensions/jaw.ts';
import {Manifold,toManifold} from '../src/geometry/extensions/manifold.ts';

const near=(a,b,tol=.001)=>assert.ok(Math.abs(a-b)<tol,`${a} vs ${b}`);
const p={...defaults(25),od:19.1,id:8,id2:6,height:27.2,jawCount:3,jawDepth:7.04,jawGap:.3,tubeWall:2,
 jawBoreA:0,jawBoreB:1,jawFlatA:7.5,flatDistance:5.5,jawKeyWidthA:2,jawKeyDepthA:1,jawKeyWidthB:2,jawKeyDepthB:.8,
 jawScrewDiameterA:3,jawScrewDiameterB:0,jawScrewCountA:1,jawScrewCountB:1,jawScrewAngleA:0,jawScrewAngleB:90,
 jawScrewOffsetA:0,jawScrewOffsetB:0,jawScrewPitchA:.5,jawScrewPitchB:.5,jawScrewDepthA:0,jawScrewDepthB:0,jawScrewModeA:0,jawScrewModeB:0};
const baseHeight=(p.height-p.jawDepth-2*p.jawGap)/2;
function solidFor(q){return toManifold(buildJaw({...p,...q}).mesh)}
function inside(s,z,x,y){
 const o=s.slice(z);try{const paths=o.toPolygons();let hit=false;for(const pts of paths)for(let i=0,j=pts.length-1;i<pts.length;j=i++){const [xi,yi]=pts[i],[xj,yj]=pts[j];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)hit=!hit;}return hit;}finally{o.delete();}
}
function meshChecks(m,num,flat=false){
 const edges=new Map();let signed=0,bottomCount=0;const lo=Math.min(...m.vertices.map(v=>v[2]));near(lo,0);
 for(const face of m.faces){
  const [a,b,c]=face.map(i=>m.vertices[i]),u=b.map((v,i)=>v-a[i]),v=c.map((v,i)=>v-a[i]);
  const w=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
  assert.ok(Math.hypot(...w)>1e-10,'zero-area triangle');
  if([a,b,c].every(x=>Math.abs(x[2]-lo)<1e-6)){assert.ok(w[2]<0,'bottom normal points inward');bottomCount++;}
  signed+=a.reduce((r,x,i)=>r+x*w[i],0)/6;
  for(let i=0;i<3;i++){const a=face[i],b=face[(i+1)%3],k=Math.min(a,b)*m.vertices.length+Math.max(a,b),flag=a<b?1:2;assert.equal((edges.get(k)||0)&flag,0);edges.set(k,(edges.get(k)||0)|flag);}
 }
 near(signed,m.volume,Math.max(.0005,m.volume*.000002));assert.ok(bottomCount);
 assert.ok([...edges.values()].every(v=>v===3),'open or misoriented edge');
 const a=toManifold(m),parts=a.decompose();
 try{
  assert.equal(parts.length,num);
  for(const s of parts){
   assert.equal(s.status(),'NoError');
   if(flat){const g=s.getMesh();let z=Infinity;for(let i=2;i<g.vertProperties.length;i+=g.numProp)z=Math.min(z,g.vertProperties[i]);near(z,0);}
  }
  for(let i=0;i<parts.length;i++)for(let j=i+1;j<parts.length;j++){
    const c=Manifold.intersection(parts[i],parts[j]);try{assert.ok(c.isEmpty());}finally{c.delete();}
  }
 }finally{for(const s of parts)s.delete();a.delete();}
}
test('default round A has an M3 threaded set screw, B stays D-shaped; all five export modes have proper topology',()=>{
 const volumes=[];
 for(let i=0;i<=4;i++){
  const m=buildJaw({...p,couplingSide:i}).mesh;meshChecks(m,[0,4].includes(i)?3:1,i!==0);volumes.push(m.volume);
  if(i===4){
   near(Math.max(...m.vertices.map(x=>x[0]))-Math.min(...m.vertices.map(x=>x[0])),3*p.od+2*p.gap);
   near(Math.max(...m.vertices.map(x=>x[2])),baseHeight+p.jawDepth);
  }
 }
 near(volumes[0],volumes[1]+volumes[2]+volumes[3],.005);near(volumes[0],volumes[4],.005);
});
test('both D bores use independent distances and a straight flat wall',()=>{
 const qa=solidFor({couplingSide:1,jawBoreA:1,jawFlatA:7.1,jawScrewDiameterA:0});
 const qb=solidFor({couplingSide:2,jawBoreB:1,flatDistance:5.2});
 try{
  assert.ok(!inside(qa,3,3.0,0));assert.ok(inside(qa,3,3.2,0));assert.ok(!inside(qa,3,-3.9,0));
  assert.ok(!inside(qb,3,2.1,0));assert.ok(inside(qb,3,2.3,0));assert.ok(!inside(qb,3,-2.9,0));
 }finally{qa.delete();qb.delete();}
});
test('independent keyways have correct actual side and root boundaries',()=>{
 const qa=solidFor({couplingSide:1,jawBoreA:2,jawKeyWidthA:2.4,jawKeyDepthA:1.2,jawScrewDiameterA:0});
 const qb=solidFor({couplingSide:2,jawBoreB:2,jawKeyWidthB:1.4,jawKeyDepthB:.65});
 try{
  assert.ok(!inside(qa,3,5.1,1.1));assert.ok(inside(qa,3,5.3,1.1));assert.ok(inside(qa,3,5.1,1.3));
  assert.ok(!inside(qb,3,3.55,.6));assert.ok(inside(qb,3,3.75,.6));assert.ok(inside(qb,3,3.55,.8));
 }finally{qa.delete();qb.delete();}
});
test('radial thread is physically open to the shaft, on the selected side and no hole through the opposite wall',()=>{
 const a=solidFor({couplingSide:1});
 try{
  assert.ok(!inside(a,baseHeight/2,4.2,0));assert.ok(!inside(a,baseHeight/2,9.3,0));
  assert.ok(inside(a,baseHeight/2,-7,0));assert.ok(inside(a,baseHeight/2,0,7));
  assert.ok(inside(a,baseHeight/2+2,7,0));assert.ok(inside(a,baseHeight/2-2,7,0));
 }finally{a.delete();}
 // Independently rotate and offset the other shaft's screw channel.
 const b=solidFor({couplingSide:2,jawBoreB:0,jawScrewDiameterB:3,jawScrewAngleB:90,jawScrewOffsetB:3.3});
 try{
  assert.ok(!inside(b,3.3,0,3.2));assert.ok(!inside(b,3.3,0,9.3));assert.ok(inside(b,3.3,7,0));
  assert.ok(inside(b,5.2,0,7));assert.ok(inside(b,3.3,0,-7));
 }finally{b.delete();}
});
test('thread has real periodic ridges: at a fixed angular point along the screw axis, wall radius alternates and repeats at edited pitch',()=>{
 for(const pitch of [.5,.8]){
  const raw=solidFor({couplingSide:1,jawScrewPitchA:pitch,jawScrewDepthA:.3}),rot=raw.rotate([0,-90,0]);
  try{
   const z0=baseHeight/2,S=6.2;
   let states=[],states2=[];
   for(let i=0;i<16;i++){
    const x=S+pitch*i/16;
    states.push(inside(rot,x,-z0,1.33));
    states2.push(inside(rot,x+pitch,-z0,1.33));
   }
   assert.ok(states.some(Boolean)&&states.some(s=>!s),'thread must not collapse into a plain cylinder');
   assert.ok(states.filter((v,i)=>v===states2[i]).length>=14,'thread should repeat at configured pitch');
  }finally{rot.delete();raw.delete();}
 }
 const thread=buildJaw({...p,couplingSide:1}).mesh,
  pilot=buildJaw({...p,couplingSide:1,jawScrewModeA:1}).mesh,
  off=buildJaw({...p,couplingSide:1,jawScrewDiameterA:0}).mesh;
 assert.ok(thread.volume<pilot.volume&&pilot.volume<off.volume);
 meshChecks(pilot,1,true);
});
test('two independent screw holes, keyways, topology and compensation remain valid in an assembly',()=>{
 const q={...p,kind:25,od:28,id:10,id2:8,height:37,jawDepth:8,jawGap:.4,tubeWall:4,ch:.3,ich:.2,
  jawBoreA:2,jawBoreB:1,jawKeyWidthA:3,jawKeyDepthA:1,flatDistance:7.6,clearance:.1,outerOffset:.2,
  jawScrewDiameterA:4,jawScrewPitchA:.7,jawScrewCountA:2,jawScrewAngleA:90,
  jawScrewDiameterB:3,jawScrewPitchB:.5,jawScrewCountB:2,jawScrewAngleB:45,jawScrewModeB:1,couplingSide:4};
 const m=buildJaw(q).mesh;meshChecks(m,3,true);
});
test('impossible screws, oversized keyways, and incomplete bores are rejected instead of punching through an end',()=>{
 for(const x of [{jawScrewDiameterA:8},{jawScrewOffsetA:1},{jawScrewOffsetA:baseHeight-1},{jawScrewPitchA:5},{jawScrewDepthA:2},{jawScrewCountA:4},{jawBoreB:3},{jawBoreA:2,jawKeyWidthA:9},{jawBoreB:2,jawKeyDepthB:10},{jawScrewModeA:2}]){
  assert.throws(()=>buildJaw({...p,...x}),Error,JSON.stringify(x));
 }
});
