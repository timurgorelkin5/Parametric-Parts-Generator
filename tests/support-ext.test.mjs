import {test} from 'node:test';
import assert from 'node:assert/strict';
import {buildSupport} from '../src/geometry/extensions/support.ts';
import {toManifold,Manifold} from '../src/geometry/extensions/manifold.ts';
import {defaults} from '../src/geometry/model.ts';
const base={...defaults(0),kind:34,id:20,od:55,rectWidth:66,rectLength:90.5,boltSpacing:71.5,boltDiameter:8.7,height:20,flangeH:2,mountHoleShape:1,ch:.2,ich:.2};
const near=(a,b,tol=.0002)=>assert.ok(Math.abs(a-b)<tol,`${a} != ${b}`);
const extent=(mesh,axis)=>Math.max(...mesh.vertices.map(v=>v[axis]))-Math.min(...mesh.vertices.map(v=>v[axis]));
function verify(res){
 const {mesh,wall}=res;assert.ok(mesh.volume>0&&wall>.025);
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
 assert.equal(mesh.vertices.length-edge.size+mesh.faces.length,-4,'Euler characteristic of single shell with three through holes');
 const body=toManifold(mesh),parts=body.decompose();
 try{assert.equal(parts.length,1);assert.equal(body.status(),'NoError');assert.ok(body.volume()>0);}
 finally{for(const s of parts)s.delete();body.delete();}
 return mesh;
}
function assertHoles(mesh,p){
 const s=toManifold(mesh),d=p.boltSpacing/2,shapes=[];
 try{
  // Cylinders are slightly smaller than the selected nominal bores.  A true
  // through-hole has no overlap with this probe anywhere along the shaft axis.
  shapes.push(Manifold.cylinder(p.height+2,(p.id+p.clearance)/2-.02).translate([0,0,-1]));
  for(const y of [-d,d]){
   const h=p.flangeH+2,w=p.boltDiameter+p.clearance-.04;
   const probe=p.mountHoleShape===1?Manifold.cube([w,w,h],true).translate([0,y,p.flangeH/2]):Manifold.cylinder(h,w/2).translate([0,y,-1]);shapes.push(probe);
  }
  for(const probe of shapes){const i=Manifold.intersection(s,probe);try{assert.ok(i.isEmpty(),'unobstructed through hole');}finally{i.delete();}}
 }finally{shapes.forEach(s=>s.delete());s.delete();}
}
test('INA RATY20-XL dimensions: true square fixing bores, two ears and central shoulder',()=>{
 const mesh=verify(buildSupport(base));
 near(extent(mesh,0),66);near(extent(mesh,1),90.5);near(extent(mesh,2),20);
 const centerTop=mesh.vertices.filter(v=>Math.abs(v[2]-20)<1e-5);
 near(Math.max(...centerTop.map(v=>Math.hypot(v[0],v[1]))),27.3);
 const boltVerts=mesh.vertices.filter(v=>Math.abs(v[2]-base.ich)<.00001&&v[1]>30&&Math.hypot(v[0],v[1]-35.75)<8);
 const corner=boltVerts.find(v=>Math.abs(Math.abs(v[0])-4.35)<.0001&&Math.abs(Math.abs(v[1]-35.75)-4.35)<.0001);assert.ok(corner);
 assertHoles(mesh,base);
});
test('custom round mounting holes, offsets and three qualities',()=>{
 for(const n of [72,144,288]){
  const p={...base,id:12,od:34,rectWidth:48,rectLength:80,boltSpacing:60,boltDiameter:6,
   height:15,flangeH:3,mountHoleShape:0,clearance:.2,outerOffset:.4,segments:n,ch:.4,ich:.35};
  const mesh=verify(buildSupport(p));near(extent(mesh,0),48.4);near(extent(mesh,1),80.4);near(extent(mesh,2),15);
  assertHoles(mesh,p);
 }
});
test('unchamfered independent shoulder and flange',()=>{
 const p={...base,ch:0,ich:0};const mesh=verify(buildSupport(p));assertHoles(mesh,p);
 near(Math.max(...mesh.vertices.filter(v=>v[2]>2.1).map(v=>Math.hypot(v[0],v[1]))),27.5);
});
test('reject intersecting and invisible or impossible geometry',()=>{
 for(const q of [{boltSpacing:50},{boltDiameter:20},{od:70},{rectLength:70},{rectWidth:40},{flangeH:20},{ch:1},{ich:1},{id:55},{mountHoleShape:2}]){
  assert.throws(()=>buildSupport({...base,...q}));
 }
});
