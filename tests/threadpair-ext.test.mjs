import test from 'node:test';
import assert from 'node:assert/strict';
import {buildThreadPair} from '../src/geometry/extensions/threadpair.ts';
const DN20={kind:27,height:47,grip:30,id:20,threadD:26.441,pitch:25.4/14,threadType:1,left:false,threadDepth:0,threadD2:26.441,pitch2:25.4/14,threadType2:1,left2:false,threadDepth2:0,threadLen:19.5,threadLen2:19.5,od:34,od2:28,ch:.3,ich:.2,clearance:0,outerOffset:0,segments:72,nx:1,ny:1,ribs:2,ribHeight:.8};
const M20x15={...DN20,kind:28,height:39,od:34,od2:28,threadD2:20.955,pitch2:25.4/14,threadLen:16,threadLen2:14};
const near=(x,y,e=.0001)=>Math.abs(x-y)<e;
function watertight(mesh){
  const edges=new Map();let signed=0;
  for(const f of mesh.faces){const [a,b,c]=f.map(k=>mesh.vertices[k]);const u=b.map((x,k)=>x-a[k]),v=c.map((x,k)=>x-a[k]);const norm=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
    assert(Math.hypot(...norm)>1e-10);signed+=a.reduce((s,x,k)=>s+x*norm[k],0)/6;
    for(let k=0;k<3;k++){const a=f[k],b=f[(k+1)%3];assert(a!==b);const key=a<b?`${a}:${b}`:`${b}:${a}`;const info=edges.get(key)??{count:0,sum:0};info.count++;info.sum+=a<b?1:-1;edges.set(key,info);}
  }
  assert([...edges.values()].every(e=>e.count===2&&e.sum===0),'each edge must have two opposite oriented faces');
  assert.equal(mesh.vertices.length-edges.size+mesh.faces.length,0,'a single solid with one through hole has genus one');
  assert(signed>0&&near(signed,mesh.volume,.001));
}
function bounds(mesh){let minZ=Infinity,maxZ=-Infinity,maxX=0,maxY=0;for(const [x,y,z] of mesh.vertices){minZ=Math.min(minZ,z);maxZ=Math.max(maxZ,z);maxX=Math.max(maxX,Math.abs(x));maxY=Math.max(maxY,Math.abs(y));assert(Math.hypot(x,y)>.025);}return {minZ,maxZ,maxX,maxY};}
for(const [dn,diam,pitch,L,S,H] of [[10,16.662,25.4/19,38,19,7],[20,26.441,25.4/14,47,30,8],[25,33.249,25.4/11,53,36,8]])test(`ГОСТ 8958 DN${dn} normative envelope`,()=>{
  const p={...DN20,id:dn,height:L,grip:S,threadD:diam,pitch,threadD2:diam,pitch2:pitch,threadLen:(L-H)/2,threadLen2:(L-H)/2};const {mesh,wall}=buildThreadPair(p);watertight(mesh);assert(wall>0);const x=bounds(mesh);assert(near(x.minZ,0)&&near(x.maxZ,L));assert(near(x.maxX,S/2)&&near(x.maxY,S/Math.sqrt(3)));const a=mesh.vertices.filter(v=>v[2]>pitch&&v[2]<p.threadLen-pitch).map(v=>Math.hypot(v[0],v[1]));assert(near(Math.max(...a),diam/2,.001));assert(mesh.vertices.some(v=>near(Math.hypot(v[0],v[1]),dn/2,.001)));
});
test('double nipple custom different sizes, pitch/depth, and hand are independent',()=>{
  const p={...DN20,height:30,grip:22,id:8,threadD:12,pitch:1.75,threadType:0,threadDepth:.55,threadLen:9,threadD2:16,pitch2:1.5,threadType2:0,threadDepth2:.42,threadLen2:12,clearance:.12,outerOffset:.2};const a=buildThreadPair(p).mesh,b=buildThreadPair({...p,left:true}).mesh,c=buildThreadPair({...p,left2:true}).mesh;watertight(a);watertight(b);watertight(c);
  function range(predicate){const r=a.vertices.filter(predicate).map(v=>Math.hypot(v[0],v[1]));return [Math.min(...r),Math.max(...r)];}
  const [a1,a2]=range(v=>v[2]>2&&v[2]<7&&Math.hypot(v[0],v[1])>5),[b1,b2]=range(v=>v[2]>20&&v[2]<28&&Math.hypot(v[0],v[1])>6);assert(near(a2,(p.threadD-p.clearance+p.outerOffset)/2,.002)&&near(a2-a1,p.threadDepth,.002));assert(near(b2,(p.threadD2-p.clearance+p.outerOffset)/2,.002)&&near(b2-b1,p.threadDepth2,.002));
  assert(a.vertices.some((v,i)=>v[2]>0&&v[2]<p.threadLen&&!near(v[0],b.vertices[i][0])));assert(a.vertices.some((v,i)=>v[2]>p.height-p.threadLen2&&v[2]<p.height&&!near(v[0],c.vertices[i][0])));assert(a.vertices.every((v,i)=>v[2]<=p.threadLen||v.every((x,j)=>near(x,b.vertices[i][j]))));assert(a.vertices.every((v,i)=>v[2]>=p.height-p.threadLen2||v.every((x,j)=>near(x,c.vertices[i][j]))));
});
for(const [name,p] of [['DN20×15',M20x15],['DN25×10',{...M20x15,height:45,threadD:33.249,pitch:25.4/11,threadD2:16.662,pitch2:25.4/19,threadLen:19,threadLen2:15,od:41,od2:24,ribs:4}],['equal ends',{...M20x15,threadD2:26.441,od2:34}]])test(`ГОСТ 8957 ${name} double female through topology`,()=>{
  const {mesh,wall}=buildThreadPair(p);watertight(mesh);assert(wall>0);const x=bounds(mesh);assert(near(x.minZ,0)&&near(x.maxZ,p.height));const mid=p.threadLen+(p.height-p.threadLen-p.threadLen2)/2;const core=mesh.vertices.filter(v=>near(v[2],mid,1e-4));assert.equal(core.length,p.segments);const throat=Math.min(p.threadD/2-.640327*p.pitch,p.threadD2/2-.640327*p.pitch2);assert(core.every(v=>near(Math.hypot(v[0],v[1]),throat,.001)));
});
test('socket custom radial depth, pitch and handedness are independent with true external ribs',()=>{
  const p={...M20x15,threadDepth:.41,threadDepth2:.31,pitch:1.5,pitch2:2,threadType:0,threadType2:0,clearance:.14,outerOffset:.1,ribs:4,ribHeight:1.5};const a=buildThreadPair(p).mesh,b=buildThreadPair({...p,left:true}).mesh,c=buildThreadPair({...p,left2:true}).mesh,flat=buildThreadPair({...p,ribs:0}).mesh;watertight(a);watertight(b);watertight(c);assert(a.volume>flat.volume);
  function range(predicate){const r=a.vertices.filter(predicate).map(v=>Math.hypot(v[0],v[1]));return [Math.min(...r),Math.max(...r)];}
  const [a1,a2]=range(v=>v[2]>2&&v[2]<13&&Math.hypot(v[0],v[1])<14),[b1,b2]=range(v=>v[2]>28&&v[2]<36&&Math.hypot(v[0],v[1])<11);assert(near(a2,(p.threadD+p.clearance)/2,.002)&&near(a2-a1,p.threadDepth,.002));assert(near(b2,(p.threadD2+p.clearance)/2,.002)&&near(b2-b1,p.threadDepth2,.002));
  assert(a.vertices.some((v,i)=>v[2]>0&&v[2]<p.threadLen&&!near(v[0],b.vertices[i][0])));assert(a.vertices.some((v,i)=>v[2]>p.height-p.threadLen2&&v[2]<p.height&&!near(v[0],c.vertices[i][0])));assert(a.vertices.every((v,i)=>v[2]<=p.threadLen||v.every((x,j)=>near(x,b.vertices[i][j]))));assert(a.vertices.every((v,i)=>v[2]>=p.height-p.threadLen2||v.every((x,j)=>near(x,c.vertices[i][j]))));
});
test('invalid bore, hex, wall, length/overlap, rib and thread depth guards',()=>{
  for(const c of [{id:26},{grip:26},{threadLen:40},{threadDepth:16},{threadDepth2:-1},{pitch:20},{ch:4.1},{ich:10}])assert.throws(()=>buildThreadPair({...DN20,...c}));
  for(const c of [{od:25},{od2:20},{threadDepth:16},{threadDepth2:-1},{ribs:17},{ribHeight:-1},{threadLen2:25},{ich:14},{ch:8}])assert.throws(()=>buildThreadPair({...M20x15,...c}));
});
