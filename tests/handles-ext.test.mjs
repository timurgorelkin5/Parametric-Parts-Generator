import {test} from 'node:test';
import assert from 'node:assert/strict';
import {buildHandles} from '../src/geometry/extensions/handles.ts';
import {Manifold,toManifold} from '../src/geometry/extensions/manifold.ts';
import {defaults} from '../src/geometry/model.ts';
const base={...defaults(0),segments:72,ch:.5,ich:.3,threadD:8,pitch:1.25,threadDepth:0,innerThreadLen:0};
const presets={36:{kind:36,od:40,height:22,lobes:5,lobeDepth:4,grip:13,blindDepth:9,insertMode:0},40:{kind:40,od:19.9,id:0,flange:25,flangeH:10,height:30},42:{kind:42,rectLength:116,boltSpacing:93.5,boltDiameter:5,armWidth:16,armThickness:7,legHeight:25,blindDepth:10,ch:2},45:{kind:45,od:40,height:16,flangeH:5,grip:18,blindDepth:10,cornerRadius:2,ch:1}};
const gen=(id,p={})=>buildHandles({...base,...presets[id],...p});
const near=(x,y,t=.00002)=>assert.ok(Math.abs(x-y)<t,`${x} != ${y}`);
const radialZ=(m,z)=>m.vertices.filter(v=>Math.abs(v[2]-z)<1e-6).map(([x,y])=>Math.hypot(x,y));
function verify(id,patch={}){const {mesh,wall}=gen(id,patch),s=toManifold(mesh),parts=s.decompose();
 try{assert.equal(s.status(),'NoError');assert.equal(parts.length,1);near(s.volume(),mesh.volume,mesh.volume*1e-5);assert.ok(wall>.025);
  const edges=new Map();for(const f of mesh.faces){const [a,b,c]=f.map(k=>mesh.vertices[k]);const i=b.map((v,k)=>v-a[k]),j=c.map((v,k)=>v-a[k]); const cross=i.map((_,k)=>i[(k+1)%3]*j[(k+2)%3]-i[(k+2)%3]*j[(k+1)%3]);assert.ok(Math.hypot(...cross)>1e-10,'zero-area triangle');
   for(let k=0;k<3;k++){const a=f[k],b=f[(k+1)%3],key=Math.min(a,b)+','+Math.max(a,b);const [n,w]=edges.get(key)??[0,0];edges.set(key,[n+1,w+(a<b?1:-1)]);}}
  for(const [n,w] of edges.values()){assert.equal(n,2);assert.equal(w,0);}return mesh;
 }finally{parts.forEach(p=>p.delete());s.delete();}}
function overlap(m,xyz,dimensions){const a=toManifold(m),cube=Manifold.cube(dimensions,true),p=cube.translate(xyz),c=Manifold.intersection(a,p);try{return c.volume();}finally{[c,p,cube,a].forEach(v=>v.delete());}}
function ext(m,i){let lo=Infinity,hi=-Infinity;for(const v of m.vertices){lo=Math.min(lo,v[i]);hi=Math.max(hi,v[i]);}return hi-lo;}
test('VCT knob: nominal Ø40, five lobes, true blind 13 mm across-flats cavity',()=>{const m=verify(36);const radii=radialZ(m,22*.43);near(Math.max(...radii),20);near(Math.min(...radii),16);assert.equal(radii.filter(r=>Math.abs(r-20)<1e-8).length,5);
 const hex=radialZ(m,9).filter(r=>r>0);near(Math.min(...hex),6.5);near(Math.max(...hex),6.5/Math.cos(Math.PI/6));near(overlap(m,[0,0,4],[5,5,7]),0);assert.ok(overlap(m,[0,0,10],[3,3,1])>8);
 const other=verify(36,{lobes:7,lobeDepth:3,grip:14,blindDepth:11});const rr=radialZ(other,22*.43);near(Math.min(...rr),17);assert.equal(rr.filter(r=>Math.abs(r-20)<1e-8).length,7);});
test('Helical knob socket and leveling foot: actual depth, handedness, independent pitch/length, solid floor',()=>{
 for(const id of [36,45]){const args={insertMode:1,threadDepth:.6,innerThreadLen:7},m=verify(id,args);const variants=[{left:true},{pitch:1.0},{threadType:1},{threadDepth:.75},{innerThreadLen:5},{blindDepth:id===36?11:12}];for(const patch of variants){const m2=gen(id,{...args,...patch}).mesh;assert.notDeepEqual(m2.vertices,m.vertices,'ineffective parameter '+Object.keys(patch));}
 const z0=id===36?0:16,dir=id===36?1:-1;near(overlap(m,[0,0,z0+4*dir],[2,2,2]),0);assert.ok(overlap(m,[0,0,z0+(presets[id].blindDepth+1)*dir],[2,2,1])>3.9);
 const inside=m.vertices.filter(v=>Math.hypot(v[0],v[1])<4.2&&Math.abs(v[2]-z0)>2&&Math.abs(v[2]-z0)<5);const radius=inside.map(([x,y])=>Math.hypot(x,y));near(Math.max(...radius),4);near(Math.min(...radius),3.4);}
});
test('Parf bench dog preserves shaft 19.90, Ø25 x 10 head; solid or axial-hole variants',()=>{const m=verify(40);near(ext(m,0),25);near(ext(m,2),30);const radii=radialZ(m,20);near(Math.min(...radii),9.95);assert.ok(overlap(m,[0,0,15],[3,3,25])>224);
 const drilled=verify(40,{id:5,ich:.5});near(overlap(drilled,[0,0,15],[2,2,31]),0);const other=verify(40,{od:18,flange:27,flangeH:8,height:32,ch:0});near(ext(other,0),27);near(ext(other,2),32);near(Math.min(...radialZ(other,24)),9);});
test('EBP handle has 116 length, hole centers 93.5 apart, working open arch and positive blind floors',()=>{const m=verify(42);near(ext(m,0),116);near(ext(m,1),16);near(ext(m,2),32);near(overlap(m,[0,0,12],[56,20,23]),0);assert.ok(overlap(m,[0,0,29],[30,5,3])>449);
 for(const x of [-46.75,46.75]){near(overlap(m,[x,0,5],[2,2,9]),0);assert.ok(overlap(m,[x,0,11],[2,2,1])>3.9);}
 const other=verify(42,{boltDiameter:0,ch:0});assert.ok(overlap(other,[46.75,0,5],[2,2,9])>35);for(const q of [{armWidth:18},{rectLength:120},{boltSpacing:90},{legHeight:23},{armThickness:8},{boltDiameter:6},{ch:0},{ich:0},{blindDepth:12}])assert.notDeepEqual(gen(42,q).mesh.vertices,m.vertices,Object.keys(q).join(','));});
test('GN40 base: independent Ø40 sole, Ø18 boss, top/edge geometry, flange thickness',()=>{const m=verify(45);near(ext(m,0),40);near(ext(m,2),16);near(Math.max(...radialZ(m,0)),18);near(Math.max(...radialZ(m,15)),9);for(const q of [{cornerRadius:0},{grip:19},{flangeH:6},{od:42},{ch:0},{height:17}])assert.notEqual(gen(45,q).mesh.volume,m.volume);});
test('Nonsensical and intersecting printed geometry is blocked',()=>{for(const [id,q] of [[36,{grip:40}],[36,{blindDepth:22}],[36,{lobes:0}],[36,{insertMode:3}],[36,{insertMode:1,pitch:11}],[40,{id:26}],[40,{flangeH:31}],[42,{boltSpacing:115}],[42,{legHeight:0}],[45,{threadD:40}],[45,{cornerRadius:8}],[45,{blindDepth:16}]])assert.throws(()=>gen(id,q));});
