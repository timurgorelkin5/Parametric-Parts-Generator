import {test} from 'node:test';
import assert from 'node:assert/strict';
import {buildJaw} from '../src/geometry/extensions/jaw.ts';
import {toManifold,Manifold} from '../src/geometry/extensions/manifold.ts';
import {defaults} from '../src/geometry/model.ts';
const base={...defaults(0),kind:25,id:8,id2:6,flatDistance:5.5,od:19.1,height:27.2,jawCount:3,jawDepth:5,jawGap:.3,tubeWall:2,couplingSide:0,ch:.15,ich:.15};
const near=(a,b,tol=.0002)=>assert.ok(Math.abs(a-b)<tol,`${a} != ${b}`);
function extent(mesh,axis){const arr=mesh.vertices.map(v=>v[axis]);return Math.max(...arr)-Math.min(...arr);}
function verify(mesh,qty){
 assert.ok(mesh.volume>0&&Number.isFinite(mesh.volume));
 const edge=new Map(),ori=new Map();let signed=0;
 for(const f of mesh.faces){
  const [a,b,c]=f.map(k=>mesh.vertices[k]);assert.equal(new Set(f).size,3);
  assert.ok([a,b,c].flat().every(Number.isFinite));
  const cross=[(b[1]-a[1])*(c[2]-a[2])-(b[2]-a[2])*(c[1]-a[1]),(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]),(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])];
  assert.ok(Math.hypot(...cross)>1e-10,'degenerated triangle');
  signed+=a.reduce((sum,v,i)=>sum+v*cross[i],0)/6;
  for(let i=0;i<3;i++){let x=f[i],y=f[(i+1)%3];const k=x<y?`${x},${y}`:`${y},${x}`;edge.set(k,(edge.get(k)||0)+1);ori.set(k,(ori.get(k)||0)+(x<y?1:-1));}
 }
 near(signed,mesh.volume,Math.max(.0005,mesh.volume*.000002));
 for(const [k,v] of edge){assert.equal(v,2,'edge incidence '+k);assert.equal(ori.get(k),0,'edge winding '+k);}
 const body=toManifold(mesh),parts=body.decompose();
 try{
  assert.equal(parts.length,qty);
  for(const s of parts){assert.ok(s.volume()>0);assert.equal(s.status(),'NoError');}
  for(let i=0;i<parts.length;i++)for(let j=i+1;j<parts.length;j++){
    const isect=Manifold.intersection(parts[i],parts[j]);
    try{assert.ok(isect.isEmpty(),'assembly parts must not intersect');}finally{isect.delete();}
  }
 }finally{for(const s of parts)s.delete();body.delete();}
}
test('nominal 3-jaw assembly with six spider lobes, all exported parts closed and disjoint',()=>{
 const parts=[];
 for(let mode=0;mode<4;mode++){
  const m=buildJaw({...base,couplingSide:mode});assert.ok(m.wall>.025);
  verify(m.mesh,mode===0?3:1);parts.push(m.mesh);
 }
 near(parts[0].volume,parts.slice(1).reduce((a,p)=>a+p.volume,0));
 near(extent(parts[0],2),27.2);
 const b=(base.height-base.jawDepth-2*base.jawGap)/2;
 near(extent(parts[1],2),b+base.jawDepth);near(extent(parts[2],2),b+base.jawDepth);
 near(extent(parts[3],2),base.jawDepth);
 near(extent(parts[0],0),base.od);
});
test('second hub D bore has exact flat at 5.5 mm across',()=>{
 const {mesh}=buildJaw({...base,couplingSide:2,ch:0,ich:0});
 // External end face at z=0. Inner edge extrema are x=+2.5 and x=-3.
 const bore=mesh.vertices.filter(v=>Math.abs(v[2])<1e-6&&Math.hypot(v[0],v[1])<4);
 near(Math.max(...bore.map(v=>v[0])),2.5);
 near(Math.min(...bore.map(v=>v[0])),-3,.001);
 assert.ok(bore.filter(v=>Math.abs(v[0]-2.5)<.00001).length>=2);
});
test('independent diameter, length, jaw count/depth/gap, compensation and round B bore',()=>{
 for(const n of [72,144,288]){
  const p={...base,id:12,id2:10,flatDistance:10,od:34,height:41,tubeWall:5,jawCount:4,jawDepth:9,jawGap:.45,clearance:.2,outerOffset:.4,segments:n,ch:.4,ich:.35};
  const {mesh}=buildJaw(p);verify(mesh,3);
  near(extent(mesh,2),41);near(extent(mesh,0),34.4);
 }
});
test('reject invalid jaw geometry',()=>{
 for(const q of [{jawCount:1},{jawGap:0},{jawGap:5},{jawDepth:28},{tubeWall:9},{flatDistance:1},{id:18},{couplingSide:5},{ch:12}]){
  assert.throws(()=>buildJaw({...base,...q}));
 }
});
test('manufacturer nominal hub width 9.78 and reference assembly length 27.2',()=>{
 const p={...base,jawDepth:7.04,jawGap:.3};
 const {mesh}=buildJaw(p);verify(mesh,3);
 near(extent(mesh,2),27.2);
 const a=buildJaw({...p,couplingSide:1}).mesh;
 near(extent(a,2)-p.jawDepth,9.78);
});
