import {test} from 'node:test';
import assert from 'node:assert/strict';
import {bevelDimensions,buildGearBevel} from '../src/geometry/extensions/gears-bevel.ts';

// Stand-alone profile defaults: match the public generator fields and units.
const base={kind:55,gearModule:2,gearTeeth:24,gearPressure:20,gearWidth:8,gearShift:0,
 gearBacklash:.1,gearClearance:.5,gearAddendum:1,gearDedendum:0,gearOD:0,gearDimMode:0,
 gearMateTeeth:24,gearShaftAngle:90,gearHubOD:0,gearHubH:0,gearChamfer:0,
 id:8,gearBoreShape:0,gearBoreSize2:5,gearBoreFlat:6.5,gearBoreAngle:0,gearSplineCount:6,gearSplineDepth:.8,gearSplineWidth:1.5,keyWidth:0,keyDepth:0,
 clearance:0,outerOffset:0,segments:96,nx:1,ny:1};
const near=(a,b,tol=1e-6)=>assert(Math.abs(a-b)<=tol,`${a} differs from ${b}`);
const maxRadius=m=>m.vertices.reduce((r,v)=>Math.max(r,Math.hypot(v[0],v[1])),0);
function closed(mesh,component=1){
 assert(mesh.volume>0 && Number.isFinite(mesh.volume));const edges=new Map(),parent=mesh.vertices.map((_,i)=>i);
 function root(i){while(parent[i]!==i){parent[i]=parent[parent[i]];i=parent[i]}return i;}
 for(const v of mesh.vertices)assert(v.length===3&&v.every(Number.isFinite));
 let volume=0;
 for(const f of mesh.faces){const [a,b,c]=f;assert.equal(new Set(f).size,3);assert(f.every(i=>i>=0&&i<mesh.vertices.length));
  const [x,y,z]=f.map(i=>mesh.vertices[i]),u=y.map((w,k)=>w-x[k]),v=z.map((w,k)=>w-x[k]);
  assert(Math.hypot(u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0])>1e-10);
  volume+=(x[0]*(y[1]*z[2]-y[2]*z[1])+x[1]*(y[2]*z[0]-y[0]*z[2])+x[2]*(y[0]*z[1]-y[1]*z[0]))/6;
  for(const [i,j] of [[a,b],[b,c],[c,a]]){parent[root(i)]=root(j);const k=i<j?i+':'+j:j+':'+i;let e=edges.get(k)||[0,0];e[0]++; e[1]+=i<j?1:-1;edges.set(k,e);}
 }
 assert.equal(new Set(parent.map((_,i)=>root(i))).size,component);assert([...edges.values()].every(e=>e[0]===2&&e[1]===0));near(volume,mesh.volume,1e-5);
}
test('miter 1:1, exact outside/root diameters and cone scaling',()=>{
 const m=buildGearBevel(base),d=m.dimensions;closed(m.mesh);near(d.coneAngle,45);near(d.pitchDiameter,48);near(d.outsideDiameter,48+4/Math.sqrt(2));near(d.rootDiameter,48-5/Math.sqrt(2));near(maxRadius(m.mesh)*2,d.outsideDiameter);near(d.coneDistance,24*Math.SQRT2);near(d.smallPitchDiameter/d.pitchDiameter,1-base.gearWidth/d.coneDistance);assert(d.miter===1);
 // No hub/chamfers: six equally-sized section loops.  Each tooth ray is
 // exactly collinear with the common cone apex, not merely a visual taper.
 const n=m.mesh.vertices.length/6;assert(Number.isInteger(n));const apex=d.dedendum*Math.sin(Math.PI/4)+d.coneDistance*Math.cos(Math.PI/4);
 for(let i=0;i<n;i++){const A=m.mesh.vertices[n+i],B=m.mesh.vertices[2*n+i];near(B[0],A[0]*d.scale);near(B[1],A[1]*d.scale);near((B[2]-d.scale*A[2])/(1-d.scale),apex);}
});
test('KHK standard straight bevel nominal example 20/40, module 3',()=>{
 const p={...base,gearTeeth:20,gearMateTeeth:40,gearModule:3,gearClearance:.75,gearWidth:20};const a=buildGearBevel(p),b=bevelDimensions({...p,gearTeeth:40,gearMateTeeth:20});closed(a.mesh);
 near(a.dimensions.coneAngle,26.5650511771);near(a.dimensions.coneDistance,67.082039325);near(a.dimensions.outsideDiameter,65.366563146);near(b.coneDistance,a.dimensions.coneDistance);near(b.coneAngle+a.dimensions.coneAngle,90);near(maxRadius(a.mesh)*2,a.dimensions.outsideDiameter);assert.equal(a.dimensions.miter,0);
});
test('OD input solves module with cone angle and profile shift',()=>{
 const p={...base,gearDimMode:1,gearOD:65.7,gearTeeth:30,gearMateTeeth:44,gearShift:.25,gearAddendum:1.1};const a=buildGearBevel(p);closed(a.mesh);near(a.dimensions.outsideDiameter,65.7);near(maxRadius(a.mesh)*2,65.7);
 const b=buildGearBevel({...p,gearDimMode:0,gearModule:a.dimensions.module});near(b.mesh.volume,a.mesh.volume,1e-5);near(b.dimensions.outsideDiameter,65.7);
});
test('non-right shaft angle and reciprocal cone-angle sum',()=>{
 const p={...base,gearMateTeeth:40,gearShaftAngle:65,gearWidth:6};const a=buildGearBevel(p),b=bevelDimensions({...p,gearTeeth:40,gearMateTeeth:24});closed(a.mesh);near(a.dimensions.coneAngle+b.coneAngle,65);near(a.dimensions.coneDistance,b.coneDistance);
});
for(const shape of [0,1,2,3,4,5,6,7]) test(`closed conical mesh, shaft opening shape ${shape}`,()=>{const p={...base,gearBoreShape:shape,gearBoreAngle:17,gearBoreFlat:6.5,gearBoreSize2:5.5};const a=buildGearBevel(p);closed(a.mesh);const b=buildGearBevel({...p,gearBoreAngle:32});closed(b.mesh);assert.deepEqual(a.dimensions.pitchDiameter,b.dimensions.pitchDiameter);});
test('keyway, hub and shaft/edge chamfer modify shape without changing outside diameter',()=>{
 const p={...base,keyWidth:2,keyDepth:1,gearHubH:4,gearHubOD:20,gearChamfer:.35};const a=buildGearBevel(p),b=buildGearBevel({...p,keyWidth:0,keyDepth:0}),c=buildGearBevel({...base});closed(a.mesh);closed(b.mesh);assert(a.mesh.volume<b.mesh.volume);near(a.dimensions.outsideDiameter,c.dimensions.outsideDiameter);assert(a.dimensions.totalHeight>c.dimensions.totalHeight);near(Math.min(...a.mesh.vertices.map(v=>v[2])),0);
});
test('solid-cap bevel (no shaft hole) and high-quality settings',()=>{
 const a=buildGearBevel({...base,id:0}),b=buildGearBevel({...base,id:0,segments:288});closed(a.mesh);closed(b.mesh);assert(b.mesh.faces.length>a.mesh.faces.length);assert(a.mesh.volume>buildGearBevel(base).mesh.volume);
});
test('actual tooth depth, pressure and backlash vary mesh independently',()=>{
 const a=buildGearBevel(base);const xs=[{gearAddendum:1.15},{gearDedendum:1.45},{gearShift:.2},{gearClearance:.6},{gearBacklash:.2},{gearPressure:25},{gearWidth:7},{gearTeeth:30}];for(const patch of xs){const b=buildGearBevel({...base,...patch});closed(b.mesh);assert(Math.abs(a.mesh.volume-b.mesh.volume)>.01,JSON.stringify(patch));}
});
test('reject face width beyond 0.4R, impossible OD, invalid bore and needle tips',()=>{
 for(const patch of [{gearWidth:40},{gearModule:0},{gearDimMode:1,gearOD:0},{gearTeeth:3},{gearShaftAngle:178},{id:60},{gearAddendum:3,gearShift:1},{gearBacklash:8}])assert.throws(()=>buildGearBevel({...base,...patch}),undefined,JSON.stringify(patch));
});

test('catalog miter face width can slightly exceed R/3 but is explicitly flagged',()=>{const p={...base,gearModule:1,gearTeeth:20,gearMateTeeth:20,gearClearance:.25,gearWidth:5,id:4};const a=buildGearBevel(p);closed(a.mesh);assert(a.dimensions.faceWidth>a.dimensions.recommendedFaceWidth);assert(a.dimensions.faceWidth<a.dimensions.maxFaceWidth);assert.match(a.note,/выше общего рекомендуемого предела/);assert.throws(()=>buildGearBevel({...p,gearWidth:6}));});
