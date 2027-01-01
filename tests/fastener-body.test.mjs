import {test} from 'node:test';
import assert from 'node:assert/strict';
import {defaults,geometry} from '../src/geometry/model.ts';
import {buildFastenerBody,buildFastener,fastenerBodyDimensions} from '../src/geometry/extensions/fastener-body.ts';
import {toManifold} from '../src/geometry/extensions/manifold.ts';

const near=(a,b,tol=.0002)=>assert.ok(Math.abs(a-b)<=tol,`${a} vs ${b}`);
const p={...defaults(56),kind:56,fastenerD:6,fastenerL:12,fastenerPitch:1,fastenerDepth:0,fastenerThreadL:0,fastenerGripD:0,
 fastenerThreadType:0,fastenerLeft:false,fastenerTipStyle:0,fastenerTipLength:0,fastenerTipDiameter:0,fastenerTipRecess:0,
 fastenerChamfer:0,fastenerHeadShape:3,fastenerHeadD:10,fastenerHeadH:6,fastenerHeadChamfer:.15,
 fastenerDrive:2,fastenerDriveWidth:5,fastenerDriveDepth:3,clearance:0,outerOffset:0,segments:72};
const rad=v=>Math.hypot(v[0],v[1]);
const atZ=(m,z)=>m.vertices.filter(v=>Math.abs(v[2]-z)<1e-5);
const maxR=(m,z)=>Math.max(...atZ(m,z).map(rad));
const extent=(m,a)=>Math.max(...m.vertices.map(v=>v[a]))-Math.min(...m.vertices.map(v=>v[a]));
function sampleR(m,z,a){
 const pts=atZ(m,z).filter(v=>rad(v)>1e-5),err=v=>Math.abs(Math.atan2(Math.sin(Math.atan2(v[1],v[0])-a),Math.cos(Math.atan2(v[1],v[0])-a)));
 assert.ok(pts.length>0,'missing axial row '+z);const exact=pts.filter(v=>err(v)<1e-6);
 assert.ok(exact.length>0,'missing angular sample '+a);return Math.max(...exact.map(rad));
}
function verify(mesh,parts=1,useManifold=true){
 const edges=new Map();let signed=0;const n=mesh.vertices.length;
 for(const f of mesh.faces){
  const [a,b,c]=f.map(k=>mesh.vertices[k]),u=b.map((x,j)=>x-a[j]),v=c.map((x,j)=>x-a[j]);
  const w=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
  assert.ok(Math.hypot(...w)>1e-10,'zero-area triangle');
  signed+=w.reduce((s,d,i)=>s+d*a[i],0)/6;
  for(let i=0;i<3;i++){const x=f[i],y=f[(i+1)%3],k=Math.min(x,y)*n+Math.max(x,y),flag=x<y?1:2;assert.equal((edges.get(k)||0)&flag,0);edges.set(k,(edges.get(k)||0)|flag);}
 }
 near(signed,mesh.volume,Math.max(.0005,mesh.volume*.000002));assert.ok(signed>0);assert.ok([...edges.values()].every(v=>v===3),'open or incorrectly wound edges');
 if(useManifold){
  const b=toManifold(mesh),pieces=b.decompose();
  try{assert.equal(b.status(),'NoError');assert.equal(pieces.length,parts);assert.ok(pieces.every(s=>s.volume()>0));}
  finally{for(const s of pieces)s.delete();b.delete();}
 }
}
function inside(s,z,x,y){
 const cross=s.slice(z);try{const paths=cross.toPolygons();let hit=false;for(const pts of paths)for(let i=0,j=pts.length-1;i<pts.length;j=i++){const [xi,yi]=pts[i],[xj,yj]=pts[j];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)hit=!hit;}return hit;}finally{cross.delete();}
}
test('real external M6×1 helix with exact major/core, repeated pitch and handedness',()=>{
 const d=fastenerBodyDimensions(p),{mesh}=buildFastenerBody(p);
 near(d.majorDiameter,6);near(d.minorDiameter,6-2*.613434);near(extent(mesh,2),12);
 near(sampleR(mesh,3,0),d.major);near(sampleR(mesh,3.5,0),d.minor);near(sampleR(mesh,4,0),d.major);
 near(sampleR(mesh,3.25,Math.PI/2),d.major);near(sampleR(mesh,3.75,Math.PI/2),d.minor);
 const left=buildFastenerBody({...p,fastenerLeft:true}).mesh;
 near(sampleR(left,3.75,Math.PI/2),d.major);near(sampleR(left,3.25,Math.PI/2),d.minor);
 verify(mesh);verify(left);
});
test('all three genuine thread forms retain pitch, adjustable depth and precise cross-section',()=>{
 for(const [form,depth] of [[0,.613434],[1,.640327],[2,.5]]){
  const q={...p,fastenerThreadType:form},d=fastenerBodyDimensions(q),{mesh}=buildFastenerBody(q);
  near(d.threadDepth,depth);near(sampleR(mesh,3,0),d.major);near(sampleR(mesh,3.5,0),d.major-depth);near(sampleR(mesh,4,0),d.major);verify(mesh);
 }
 const custom={...p,fastenerDepth:.4};const d=fastenerBodyDimensions(custom),m=buildFastenerBody(custom).mesh;
 near(sampleR(m,3.5,0),2.6);near(d.threadDepth,.4);
 const compensated=fastenerBodyDimensions({...p,clearance:.2,outerOffset:.1});
 near(compensated.majorDiameter,5.9);near(compensated.minorDiameter,5.9-2*.613434);
});
test('real partial thread and independent smooth grip keep exact under-head length and grip Ø',()=>{
 const q={...p,fastenerL:15,fastenerThreadL:8,fastenerGripD:5,fastenerChamfer:.15},d=fastenerBodyDimensions(q),r=buildFastenerBody(q);
 near(d.gripLength,7);near(d.threadLength,8);near(maxR(r.mesh,15),2.5);near(extent(r.mesh,2),15);
 near(sampleR(r.mesh,3.5,0),d.minor);verify(r.mesh);
});
test('actual flat, chamfer, pointed and truncated cone, dog and spherical end surfaces',()=>{
 for(const q of [{fastenerTipStyle:0,fastenerTipDiameter:3.5,fastenerTipLength:.6},
  {fastenerTipStyle:1,fastenerTipDiameter:3.5,fastenerTipLength:.6},
  {fastenerTipStyle:2,fastenerTipDiameter:.4,fastenerTipLength:1.5},
  {fastenerTipStyle:4,fastenerTipDiameter:3,fastenerTipLength:1.5}]){
  const m=buildFastenerBody({...p,...q}).mesh;near(maxR(m,0),q.fastenerTipDiameter/2);near(extent(m,2),12);verify(m);
 }
 for(const fastenerTipStyle of [2,5]){
  const m=buildFastenerBody({...p,fastenerTipStyle,fastenerTipDiameter:0,fastenerTipLength:1.5}).mesh;
  const bottom=atZ(m,0);assert.equal(bottom.length,1);near(rad(bottom[0]),0);
  near(maxR(m,.75),fastenerTipStyle===2?1.5:2.25);verify(m);
 }
});
test('cup point has genuine blind negative conical cup, not a shallow cylinder painted on the face',()=>{
 const {mesh}=buildFastenerBody({...p,fastenerTipStyle:3,fastenerTipDiameter:3,fastenerTipRecess:.8});verify(mesh);
 const s=toManifold(mesh);try{
  assert.ok(!inside(s,.1,0,0));assert.ok(!inside(s,.1,1.1,0));assert.ok(inside(s,.1,1.6,0));
  assert.ok(inside(s,1,0,0));assert.ok(inside(s,.6,.75,0));
 }finally{s.delete();}
});
test('cylindrical socket, standard hex bolt and countersunk machine screw are single closed solids with exact lengths',()=>{
 for(const q of [{...p},{...p,kind:58,fastenerD:8,fastenerPitch:1.25,fastenerHeadShape:0,fastenerHeadD:13,fastenerHeadH:5.3,fastenerDrive:0},
  {...p,fastenerHeadShape:6,fastenerHeadD:12,fastenerHeadH:3.8,fastenerDrive:2,fastenerDriveWidth:3,fastenerDriveDepth:1.5,fastenerCountersinkAngle:90,fastenerHeadChamfer:0}]){
  const r=buildFastener(q);verify(r.mesh);near(r.dimensions.totalLength,q.fastenerL+r.dimensions.headHeight);
  near(r.dimensions.shankLength,q.fastenerL);assert.ok(r.dimensions.headDiameter>=q.fastenerD);
  if(q.fastenerDrive>0){const s=toManifold(r.mesh);try{
   const z=q.fastenerL+r.dimensions.headHeight;assert.ok(!inside(s,z-q.fastenerDriveDepth*.45,0,0));
   assert.ok(inside(s,q.fastenerL-.3,0,0));
  }finally{s.delete();}}
 }
});
test('headless M6 set screw has a real independent blind hex socket and a cup on the opposite end',()=>{
 const q={...p,kind:57,fastenerL:8,fastenerHeadH:0,fastenerDriveWidth:3,fastenerDriveDepth:2.5,fastenerTipStyle:3,fastenerTipDiameter:2.5,fastenerTipRecess:.6,fastenerChamfer:.15};
 const r=buildFastener(q);verify(r.mesh);near(extent(r.mesh,2),8);near(r.dimensions.headHeight,0);near(r.dimensions.driveDepth,2.5);
 const s=toManifold(r.mesh);try{
  assert.ok(!inside(s,7,0,0),'tool socket is hollow');
  assert.ok(inside(s,5,0,0),'socket has a solid floor');
  assert.ok(!inside(s,.2,0,0),'point cup is hollow');
  assert.ok(inside(s,1,0,0),'cup has a real floor');
 }finally{s.delete();}
});
test('full user entrypoint geometry preserves new profile IDs and rejects too-large printer bed',()=>{
 for(const kind of [56,57,58]){
  const params={...defaults(kind),segments:72};const m=geometry(params,[350,350,350]);assert.ok(m.mesh.volume>0);verify(m.mesh,1,false);
  assert.throws(()=>geometry({...params,fastenerL:30},[10,10,10]),/стол|объём|размер/i);
 }
});
test('invalid thread, points or dimensions cannot produce bogus solids',()=>{
 for(const v of [{fastenerD:1,fastenerPitch:2},{fastenerPitch:0},{fastenerThreadL:13},{fastenerDepth:1.2},{fastenerTipStyle:4,fastenerTipLength:2,fastenerTipDiameter:6},{fastenerTipStyle:3,fastenerTipDiameter:5},{fastenerTipStyle:2,fastenerTipLength:2,fastenerTipDiameter:5},{fastenerTipStyle:5,fastenerTipLength:5},{fastenerTipStyle:1,fastenerTipLength:15},{fastenerTipStyle:0,fastenerTipDiameter:6},{fastenerChamfer:3}]){
  assert.throws(()=>buildFastenerBody({...p,...v}),Error,JSON.stringify(v));
 }
});

test('manual micro fastener M0.3×0.1 with zero chamfer remains a real small helix',()=>{
 const q={...p,kind:57,fastenerD:.3,fastenerPitch:.1,fastenerL:.5,fastenerChamfer:0,fastenerDrive:0};
 const d=fastenerBodyDimensions(q),m=buildFastenerBody(q).mesh;near(d.majorDiameter,.3);near(d.minorDiameter,.3-2*.0613434);near(extent(m,2),.5);verify(m);
});
