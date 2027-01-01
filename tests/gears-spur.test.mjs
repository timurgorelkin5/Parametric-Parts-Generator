import {test} from 'node:test';
import assert from 'node:assert/strict';
import {defaults,synchronizeGear} from '../src/geometry/model.ts';
import {gearPresets} from '../src/geometry/extensions/gear-catalog.ts';
import {buildGearsSpur,gearSpurDimensions} from '../src/geometry/extensions/gears-spur.ts';
import {toManifold} from '../src/geometry/extensions/manifold.ts';

const TAU=2*Math.PI,DEG=Math.PI/180;
const near=(a,b,tol=1e-4)=>assert.ok(Math.abs(a-b)<=tol,`${a} vs ${b}`);
const p={...defaults(0),kind:50,gearModule:2,gearTeeth:24,gearPressure:20,gearHelix:20,gearWidth:12,gearShift:0,
 gearBacklash:.1,gearClearance:.5,gearAddendum:1,gearDedendum:0,gearOD:52,gearDimMode:0,gearHubOD:0,gearHubH:0,
 gearChamfer:0,gearHerringGap:0,gearModuleMode:0,id:8,keyWidth:0,keyDepth:0,gearBoreShape:0,gearBoreAngle:0,
 gearBoreSize2:6,gearBoreFlat:6.5,clearance:0,outerOffset:0,segments:144};
const rad=v=>Math.hypot(v[0],v[1]);
const wrap=(a,period)=>((a+period/2)%period+period)%period-period/2;
function topology(mesh,useManifold=false){
 let vol=0;const edges=new Map(),n=mesh.vertices.length;
 for(const f of mesh.faces){
  const [a,b,c]=f.map(k=>mesh.vertices[k]),u=b.map((x,i)=>x-a[i]),v=c.map((x,i)=>x-a[i]);
  const w=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
  assert.ok(Math.hypot(...w)>1e-10,'degenerate face');
  vol+=a.reduce((s,x,i)=>s+x*w[i],0)/6;
  for(let i=0;i<3;i++){const a=f[i],b=f[(i+1)%3],flag=a<b?1:2,key=Math.min(a,b)*n+Math.max(a,b);assert.ok(!((edges.get(key)||0)&flag),'repeated edge');edges.set(key,(edges.get(key)||0)|flag);}
 }
 near(vol,mesh.volume,Math.max(.0005,mesh.volume*.000002));
 assert.ok(vol>0);assert.ok([...edges.values()].every(x=>x===3),'open boundary');
 if(useManifold){
  const shape=toManifold(mesh),parts=shape.decompose();
  try{assert.equal(shape.status(),'NoError');assert.equal(parts.length,1);near(shape.volume(),mesh.volume,mesh.volume*.00002);}
  finally{for(const t of parts)t.delete();shape.delete();}
 }
}
const atZ=(m,z)=>m.vertices.filter(v=>Math.abs(v[2]-z)<1e-5);
function maxR(m,z){return Math.max(...atZ(m,z).map(rad));}
function actualFlank(p,d,m,z=0,phase=0){
 const period=TAU/p.gearTeeth,rb=d.baseDiameter/2,r=d.pitchDiameter/2,ra=d.tipDiameter/2,
 alpha=d.transversePressureAngle*DEG,inv=a=>Math.tan(a)-a,hp=d.toothThickness/(Math.cos(d.beta)*2*r);
 const rows=atZ(m,z);
 const flank=rows.filter(v=>{const rr=rad(v)/d.scale;return rr>Math.max(rb,d.rootDiameter/2)+1e-4&&rr<ra-1e-4;});
 assert.ok(flank.length>p.gearTeeth*8,'many actual involute flank sampling points');
 for(const v of flank){const rr=rad(v)/d.scale,a=Math.atan2(v[1],v[0])-phase;
  const half=Math.abs(wrap(a,period)),expected=hp+inv(alpha)-inv(Math.acos(rb/rr));near(half,expected,.00001);}
 return flank.length;
}
function phaseAt(m,z,tip,zCount){
 const pts=atZ(m,z).filter(v=>Math.abs(rad(v)-tip)<.0001);
 assert.ok(pts.length>=zCount*4);
 const sum=pts.reduce((a,v)=>{const t=zCount*Math.atan2(v[1],v[0]);return [a[0]+Math.cos(t),a[1]+Math.sin(t)];},[0,0]);
 return Math.atan2(sum[1],sum[0])/zCount;
}
test('standard external m=2 z=24 at 20 degrees: 48 pitch, 52 tip, 43 root, 24 actual crowns',()=>{
 const d=gearSpurDimensions(p),{mesh}=buildGearsSpur(p);topology(mesh,true);
 near(d.pitchDiameter,48);near(d.baseDiameter,48*Math.cos(20*DEG));near(d.tipDiameter,52);near(d.rootDiameter,43);
 near(maxR(mesh,0),26);near(Math.max(...mesh.vertices.map(v=>v[0]))-Math.min(...mesh.vertices.map(v=>v[0])),52);near(Math.min(...atZ(mesh,0).map(rad).filter(x=>x>20)),21.5);
 const pts=atZ(mesh,0).filter(v=>Math.abs(rad(v)-26)<1e-4),ids=new Set(pts.map(v=>((Math.round(Math.atan2(v[1],v[0])/(TAU/24))%24+24)%24)));
 assert.equal(ids.size,24);actualFlank(p,d,mesh);
 const pitch=atZ(mesh,0).filter(v=>Math.abs(rad(v)-24)<.0001);
 assert.equal(pitch.length,48);for(const v of pitch)near(Math.abs(wrap(Math.atan2(v[1],v[0]),TAU/24)),d.toothThickness/(2*24),1e-6);
});
test('module/OD modes are exact inverses in normal and transverse systems, independent root clearance and profile shift',()=>{
 for(const mode of [0,1]){
  const q={...p,kind:51,gearHelix:30,gearModuleMode:mode,gearShift:.25};
  const d=gearSpurDimensions(q),m=buildGearsSpur(q).mesh;
  near(d.normalModule,mode===0?2:2*Math.cos(30*DEG));near(d.transverseModule,mode===0?2/Math.cos(30*DEG):2);
  near(mode===0?d.normalPressureAngle:d.transversePressureAngle,20);
  near(maxR(m,0),d.tipDiameter/2);actualFlank(q,d,m);
  const inverse=gearSpurDimensions({...q,gearDimMode:1,gearOD:d.tipDiameter,gearModule:1});
  near(inverse.normalModule,d.normalModule);near(inverse.transverseModule,d.transverseModule);
 }
 const d=gearSpurDimensions(p),dc=gearSpurDimensions({...p,gearClearance:1.0});
 near(dc.tipDiameter,d.tipDiameter);near(dc.rootDiameter,d.rootDiameter-1);
 near(gearSpurDimensions({...p,gearDedendum:1.5}).rootDiameter,42);
 const shifted=gearSpurDimensions({...p,gearShift:.25});near(shifted.tipDiameter,53);near(shifted.rootDiameter,44);assert.ok(shifted.toothThickness>d.toothThickness);
});
test('true right and left helical twists measured on tooth tips; bore orientation stays fixed',()=>{
 for(const gearHelix of [-25,25]){
  const q={...p,kind:51,gearHelix,gearWidth:8,keyWidth:3,keyDepth:1};
  const d=gearSpurDimensions(q),{mesh}=buildGearsSpur(q);topology(mesh,true);
  const expected=q.gearWidth*Math.tan(gearHelix*DEG)/d.pitchR,period=TAU/q.gearTeeth;
  const phase=phaseAt(mesh,q.gearWidth,d.tipR,q.gearTeeth);
  near(wrap(phase-expected,period),0,.00002);actualFlank(q,d,mesh,q.gearWidth,expected);
  // Keyway corner coordinates are invariant even while teeth rotate.
  for(const z of [0,8])assert.ok(atZ(mesh,z).some(v=>Math.abs(v[0]-5)<1e-5&&Math.abs(v[1]-1.5)<1e-5));
 }
});
test('unbroken herringbone changes helix hand at the actual middle, with no central seam',()=>{
 const q={...p,kind:52,gearHelix:25,gearWidth:12},d=gearSpurDimensions(q),{mesh}=buildGearsSpur(q);
 topology(mesh,true);near(wrap(phaseAt(mesh,6,d.tipR,q.gearTeeth)-6*Math.tan(25*DEG)/d.pitchR,TAU/q.gearTeeth),0,.00002);
 near(phaseAt(mesh,12,d.tipR,q.gearTeeth),0,.00002);
 actualFlank(q,d,mesh,6,6*Math.tan(25*DEG)/d.pitchR);
});
test('double helix with true central relief groove, attached hub and bevels',()=>{
 const q={...p,kind:52,gearHerringGap:2,gearHubOD:20,gearHubH:4,gearChamfer:.15,gearBoreShape:1};
 const d=gearSpurDimensions(q),{mesh}=buildGearsSpur(q);topology(mesh,true);
 near(Math.max(...mesh.vertices.map(v=>v[2])),16);near(maxR(mesh,16),9.85,.0001);
 const body=toManifold(mesh);
 try{const cross=body.slice(6);try{const loops=cross.toPolygons();const r=Math.max(...loops.flat().map(v=>Math.hypot(...v)));
  assert.ok(r<d.rootR);near(r,d.rootR-Math.min(.18*d.normalModule,d.rootR*.025),.0005);}finally{cross.delete();}}finally{body.delete();}
});
test('all seven actual shaft channels, orientations, hub and independent compensation leave manifold closed',()=>{
 for(const k of [50,51,52])for(let gearBoreShape=0;gearBoreShape<=6;gearBoreShape++){
  const q={...p,kind:k,gearBoreShape,gearBoreAngle:17,gearBoreSize2:6,gearBoreFlat:6.5,gearChamfer:.15,
    gearHerringGap:k===52?1.5:0,gearHubH:4,gearHubOD:20,segments:72,clearance:.2,outerOffset:.2};
  const {mesh}=buildGearsSpur(q);topology(mesh);
  const low=atZ(mesh,0),bore=low.filter(v=>rad(v)<10);assert.ok(bore.length>=4);
  if(gearBoreShape===1){assert.equal(bore.length,4);const a=17*DEG;
   const coords=bore.map(v=>[v[0]*Math.cos(a)+v[1]*Math.sin(a),-v[0]*Math.sin(a)+v[1]*Math.cos(a)]);
   near(Math.max(...coords.map(v=>v[0]))-Math.min(...coords.map(v=>v[0])),8.5,.0001);}
 }
 const solid=buildGearsSpur({...p,id:0,gearChamfer:.2}).mesh;topology(solid,true);
});
test('backlash affects true tooth thickness and volume, and positive shift permits a small pinion without a fictional undercut',()=>{
 const a=gearSpurDimensions(p),b=gearSpurDimensions({...p,gearBacklash:.3});near(a.toothThickness-b.toothThickness,.2);
 assert.ok(buildGearsSpur({...p,gearBacklash:.3}).mesh.volume<buildGearsSpur(p).mesh.volume);
 const small={...p,gearTeeth:12,gearShift:.4,id:4};const d=gearSpurDimensions(small),{mesh}=buildGearsSpur(small);topology(mesh,true);actualFlank(small,d,mesh);
});
test('invalid/undercut combinations cannot create a misleading or open gear',()=>{
 for(const q of [{gearTeeth:12},{gearBacklash:5},{gearPressure:0},{gearModule:0},{gearDimMode:1,gearOD:2},
  {gearHubH:4,gearHubOD:51},{id:44},{gearChamfer:7},{gearTeeth:4},{kind:51,gearHelix:0},
  {kind:52,gearHerringGap:13},{gearAddendum:0},{gearShift:1.5}]){
  assert.throws(()=>buildGearsSpur({...p,...q}),Error,JSON.stringify(q));
 }
});

function inside(shape,z,x,y){
 const cross=shape.slice(z);try{const paths=cross.toPolygons();let hit=false;for(const pts of paths)for(let i=0,j=pts.length-1;i<pts.length;j=i++){const [xi,yi]=pts[i],[xj,yj]=pts[j];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)hit=!hit;}return hit;}finally{cross.delete();}
}
test('real six-slot straight-sided spline at 20 degrees in all three gear bodies, chamfer, shifted teeth and OD driver',()=>{
 for(const kind of [50,51,52]){
  const q={...p,kind,gearBoreShape:7,gearSplineCount:6,gearSplineWidth:1.2,gearSplineDepth:.8,gearBoreAngle:20,
   gearBoreSize2:6,gearBoreFlat:6.5,gearShift:.2,gearChamfer:.1,gearDimMode:1,gearOD:54,
   gearModuleMode:kind===51?1:0,gearHerringGap:kind===52?1:0,gearHubOD:20,gearHubH:4};
  const d=gearSpurDimensions(q),result=buildGearsSpur(q),mesh=result.mesh;topology(mesh,true);
  near(d.tipDiameter,54);near(result.dimensions.shaftMaxRadius,Math.hypot(4.8,.6));
  const body=toManifold(mesh);
  try{
   for(let j=0;j<6;j++){
    const a=(20+j*60)*DEG;
    const radial=(r,angle)=>inside(body,6,r*Math.cos(angle),r*Math.sin(angle));
    assert.ok(!radial(4.6,a),'the spline slot must be cut, not solid');
    assert.ok(radial(4.6,a+Math.PI/6),'between spline slots remains solid');
    assert.ok(radial(4.95,a),'slot depth must not exceed 0.8 mm');
    const x=4.8*Math.cos(a)-.6*Math.sin(a),y=4.8*Math.sin(a)+.6*Math.cos(a);
    // Exact straight-slot corner in an unchamfered row.
    assert.ok(mesh.vertices.some(v=>Math.abs(v[2]-q.gearChamfer)<1e-5&&Math.abs(v[0]-x)<1e-5&&Math.abs(v[1]-y)<1e-5));
   }
  }finally{body.delete();}
 }
});
test('shared synchronized controls agree with independent formulas and all KHG/SH catalogue dimensions',()=>{
 for(const kind of [50,51,52])for(const gearModuleMode of [0,1]){
  const a=synchronizeGear({...p,kind,gearModuleMode,gearHelix:31,gearShift:.2,gearWidth:10,gearModule:1.75,gearDimMode:0},{gearTeeth:32});
  const d=gearSpurDimensions(a);near(a.gearOD,d.tipDiameter);
  const c=synchronizeGear(a,{gearDimMode:1,gearOD:47.5});
  const dc=gearSpurDimensions(c);near(dc.tipDiameter,47.5);
  near(c.gearModule,gearModuleMode===0?dc.normalModule:dc.transverseModule);
  const e=synchronizeGear(c,{gearTeeth:25,gearShift:.1,gearHelix:20});
  const de=gearSpurDimensions(e);near(de.tipDiameter,47.5);
  near(e.gearModule,gearModuleMode===0?de.normalModule:de.transverseModule);
 }
 const rows=gearPresets.filter(q=>['KHK KHG','KHK SH','KHK SS','Protogears HB'].includes(q.series));
 assert.ok(rows.length>=30);
 for(const row of rows){
  const q=synchronizeGear({...defaults(row.kind),...row.params}),d=gearSpurDimensions(q);
  near(d.pitchDiameter,Number(row.reference.pitchDiameter),.015);
  near(d.tipDiameter,Number(row.reference.outsideDiameter),.015);
  near(q.gearOD,d.tipDiameter);const back=synchronizeGear(q,{gearDimMode:1,gearOD:q.gearOD});near(back.gearModule,q.gearModule);
  const {mesh}=buildGearsSpur(q);topology(mesh);
 }
});

test('manual miniature .1 mm module stays valid with independently scaled clearance and bore',()=>{
 const q={...p,gearModule:.1,gearTeeth:32,gearClearance:.025,gearBacklash:.005,id:.5,gearWidth:1,gearChamfer:0};
 const d=gearSpurDimensions(q),{mesh}=buildGearsSpur(q);near(d.tipDiameter,3.4);near(d.rootDiameter,2.95);topology(mesh,true);
});
