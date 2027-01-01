import {test} from 'node:test';
import assert from 'node:assert/strict';
import {defaults} from '../src/geometry/model.ts';
import {buildMotion} from '../src/geometry/extensions/motion.ts';
import {toManifold} from '../src/geometry/extensions/manifold.ts';

const common={...defaults(0),segments:96,ch:.2,ich:.2};
const P={...common,kind:46,id:6,toothCount:16,beltPitch:5,beltWidth:10,toothDepth:1.2,flange:28,flangeH:1};
const G={...common,kind:47,id:5,od:22,height:7,bearingOD:11,bearingWidth:4,grooveWidth:4,grooveDepth:.6};
const W={...common,kind:48,od:125,id:12,height:15,rimThickness:7,spokeCount:3,spokeWidth:10,flange:31,flangeH:18,handleDiameter:12,handleLength:0,ch:.6,ich:.3};
const nearly=(a,b,tol=1e-4)=>assert.ok(Math.abs(a-b)<=tol,`${a} vs ${b}`);
const extent=(m,i)=>Math.max(...m.vertices.map(v=>v[i]))-Math.min(...m.vertices.map(v=>v[i]));
function edgesAndWinding(m){
 const edges=new Map();let signed=0;
 for(const f of m.faces){
  const [a,b,c]=f.map(k=>m.vertices[k]),u=b.map((x,j)=>x-a[j]),v=c.map((x,j)=>x-a[j]);
  const w=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
  assert.ok(Math.hypot(...w)>1e-10,'zero-area triangle');
  signed+=w.reduce((s,d,i)=>s+d*a[i],0)/6;
  for(let i=0;i<3;i++){const x=f[i],y=f[(i+1)%3],k=Math.min(x,y)*m.vertices.length+Math.max(x,y),flag=x<y?1:2;
   assert.equal((edges.get(k)||0)&flag,0);edges.set(k,(edges.get(k)||0)|flag);}
 }
 for(const v of edges.values())assert.equal(v,3,'open edge');
 assert.ok(signed>0);nearly(signed,m.volume,Math.max(.0005,m.volume*.000002));
 const solid=toManifold(m),pieces=solid.decompose();
 try{assert.equal(solid.status(),'NoError');assert.equal(pieces.length,1);assert.ok(pieces[0].volume()>0);}
 finally{for(const s of pieces)s.delete();solid.delete();}
}
const triangleAt=(solid,z,x,y)=>{const s=solid.slice(z);
 try {const loops=s.toPolygons();let inside=false;for(const vertices of loops)for(let i=0,j=vertices.length-1;i<vertices.length;j=i++){
   const [xi,yi]=vertices[i],[xj,yj]=vertices[j];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)inside=!inside;
 }return inside;}finally{s.delete();}};

test('T5-16 reference: 16 genuine lands, root diameter, separate tracking lips and bore',()=>{
 const {mesh}=buildMotion(P);edgesAndWinding(mesh);nearly(extent(mesh,0),28);nearly(extent(mesh,2),12);
 const R=(80/Math.PI-.86)/2,solid=toManifold(mesh);
 nearly(2*R,24.6,.005);
 const inside=(z,r,a)=>triangleAt(solid,z,r*Math.cos(a),r*Math.sin(a));
 try{
  for(let i=0;i<16;i++){
   const t=i*2*Math.PI/16,offset=Math.PI/16;
   assert.ok(inside(5,R-.2,t));assert.ok(!inside(5,R-.2,t+offset));assert.ok(inside(5,R-1.3,t+offset));
  }
  assert.ok(inside(.5,13,0));assert.ok(!inside(5,13,0));assert.ok(!inside(5,2.9,0));assert.ok(inside(5,3.1,0));
 }finally{solid.delete();}
});
test('pulley track width, count, custom pitch, depth, compensation, chamfers, optional flanges change geometry',()=>{
 const a={...P,flangeH:0,toothCount:24,beltPitch:4,beltWidth:13,clearance:.4,outerOffset:.2,ch:.4,ich:.4};
 const m=buildMotion(a).mesh;edgesAndWinding(m);nearly(extent(m,2),13);nearly(extent(m,0),24*4/Math.PI-.172*4+.2);
 assert.ok(buildMotion({...a,toothDepth:1.4}).mesh.volume<m.volume);
 assert.ok(buildMotion({...a,ch:0,ich:0}).mesh.volume>m.volume);
});
test('roller has a through shaft, shoulder and an actual front bearing recess, and a centered circumferential groove',()=>{
 const m=buildMotion(G).mesh;edgesAndWinding(m);nearly(extent(m,0),22);nearly(extent(m,2),7);
 const s=toManifold(m);try{
  assert.ok(!triangleAt(s,1,2.4,0));assert.ok(triangleAt(s,1,2.7,0));assert.ok(triangleAt(s,2.9,4,0));
  assert.ok(!triangleAt(s,3.1,4,0));assert.ok(triangleAt(s,4,5.6,0));
  assert.ok(!triangleAt(s,3.5,10.6,0));assert.ok(triangleAt(s,.8,10.6,0));
 }finally{s.delete();}
});
test('roller groove and bearing pocket disable independently, clearances change the actual volume',()=>{
 const m=buildMotion(G).mesh;
 for(const diff of [{grooveDepth:0},{grooveWidth:2},{bearingWidth:0},{bearingWidth:3},{bearingOD:10},{ch:0},{ich:0},{outerOffset:.2},{clearance:-.2}]){
  const other=buildMotion({...G,...diff}).mesh;assert.ok(other.volume>m.volume);edgesAndWinding(other);
 }
});
test('handwheel with GN322 nominal envelope has shaft bore, open sectors, rim and three spokes',()=>{
 const m=buildMotion(W).mesh;edgesAndWinding(m);nearly(extent(m,0),125);nearly(extent(m,2),18);
 const s=toManifold(m);try{
  for(let i=0;i<3;i++){const t=2*Math.PI*i/3;assert.ok(triangleAt(s,7,33*Math.cos(t),33*Math.sin(t)));assert.ok(!triangleAt(s,7,33*Math.cos(t+Math.PI/3),33*Math.sin(t+Math.PI/3)));}
  assert.ok(!triangleAt(s,7,5.9,0));assert.ok(triangleAt(s,7,6.1,0));assert.ok(triangleAt(s,7,-59,0));
 }finally{s.delete();}
});
test('optional handwheel grip, hub height, rim thickness, hub diameter, spoke count/width and bore work independently',()=>{
 const m=buildMotion(W).mesh;
 for(const q of [{handleLength:18},{handleLength:18,handleDiameter:16},{spokeCount:5},{spokeWidth:12},{rimThickness:8},{flangeH:20},{flange:34},{outerOffset:.4},{height:16},{ch:0},{ich:0},{clearance:-.3}]){
  const change=buildMotion({...W,...q}).mesh;assert.ok(change.volume>m.volume,JSON.stringify(q));edgesAndWinding(change);
  if(q.handleLength)nearly(extent(change,2),33);
 }
});
test('reject intersecting parts and invalid numeric settings with readable errors',()=>{
 for(const [base,q] of [[P,{toothCount:5}],[P,{toothDepth:7}],[P,{flange:22}],[P,{flangeH:.1}],[P,{id:24}],[G,{bearingWidth:7}],[G,{grooveWidth:7}],[G,{bearingOD:21,grooveDepth:1}],[W,{rimThickness:60}],[W,{spokeCount:1}],[W,{spokeWidth:110}],[W,{flange:12}],[W,{handleDiameter:140,handleLength:3}],[G,{ch:NaN}]]){
   assert.throws(()=>buildMotion({...base,...q}),Error);
 }
});
