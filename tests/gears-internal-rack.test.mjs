import {test} from 'node:test';
import assert from 'node:assert/strict';
import {buildGearsInternalRack} from '../src/geometry/extensions/gears-internal-rack.ts';
import {toManifold} from '../src/geometry/extensions/manifold.ts';
import {defaults} from '../src/geometry/model.ts';
import {extensionBuilders,geometryExtended} from '../src/geometry/extensions/extended.ts';
const tau=2*Math.PI;
const d53={...defaults(53),segments:96,gearModule:2,gearTeeth:48,gearPressure:20,gearHelix:0,gearWidth:12,gearShift:0,gearBacklash:.1,gearClearance:.5,gearAddendum:1,gearDedendum:0,gearOD:0,gearRim:4,gearModuleMode:0};
const d54={...defaults(54),segments:96,gearModule:2,gearTeeth:24,gearPressure:20,gearHelix:0,gearWidth:12,gearShift:0,gearBacklash:.1,gearClearance:.5,gearAddendum:1,gearDedendum:0,gearRackLength:0,gearRackBase:6,gearRackMargin:0,gearRackFillet:.38,gearModuleMode:0};
extensionBuilders[53]=buildGearsInternalRack;extensionBuilders[54]=buildGearsInternalRack;
const near=(a,b,tol=1e-4)=>assert.ok(Math.abs(a-b)<tol,'expected '+a+' ≈ '+b);
function extent(m,k){return Math.max(...m.vertices.map(v=>v[k]))-Math.min(...m.vertices.map(v=>v[k]));}
function validate(p,genus){
 const result=buildGearsInternalRack(p),{mesh,wall}=result;assert.ok(wall>.025&&mesh.volume>0);
 const edge=new Map(),orient=new Map();
 for(const f of mesh.faces){assert.equal(f.length,3);assert.equal(new Set(f).size,3);
  const a=mesh.vertices[f[0]],b=mesh.vertices[f[1]],c=mesh.vertices[f[2]],u=b.map((x,k)=>x-a[k]),v=c.map((x,k)=>x-a[k]);
  assert.ok(Math.hypot(u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0])>1e-10);
  for(let k=0;k<3;k++){const a=f[k],b=f[(k+1)%3],e=[Math.min(a,b),Math.max(a,b)].join(',');edge.set(e,(edge.get(e)||0)+1);orient.set(e,(orient.get(e)||0)+(a<b?1:-1));}
 }
 for(const [e,v] of edge){assert.equal(v,2,'edge count '+e);assert.equal(orient.get(e),0,'edge winding '+e);}
 const s=toManifold(mesh),pieces=s.decompose();
 try{assert.equal(s.status(),'NoError');assert.equal(pieces.length,1);assert.equal(s.genus(),genus);assert.ok(s.volume()>0);}finally{pieces.forEach(q=>q.delete());s.delete();}
 return result;
}
const wrap=(a,q)=>((a+q/2)%q+q)%q-q/2;
test('internal ring: full analytic involute, independent OD and correct z root/tip periods',()=>{
 const {mesh,dimensions:d}=validate(d53,1),r=d.pitchDiameter/2,rb=d.baseDiameter/2,ra=d.tipDiameter/2,rf=d.rootDiameter/2,R=d.outsideDiameter/2;
 near(r,48);near(ra,46);near(rf,50.5);near(R,54.5);
 const halfRef=(Math.PI*d53.gearModule/2-d53.gearBacklash)/(2*r),a=d53.gearPressure*Math.PI/180,q=tau/d53.gearTeeth;
 const hole=mesh.vertices.filter(v=>v[2]===0&&Math.hypot(v[0],v[1])<R-.01);
 const tips=hole.filter(v=>Math.abs(Math.hypot(v[0],v[1])-ra)<1e-5);
 const centers=new Set(tips.map(v=>Math.round(Math.atan2(v[1],v[0])/q)%d53.gearTeeth).map(x=>(x+d53.gearTeeth)%d53.gearTeeth));
 assert.equal(centers.size,d53.gearTeeth);
 const flank=hole.filter(v=>{const rr=Math.hypot(v[0],v[1]);return rr>ra+.01&&rr<rf-.01});
 assert.ok(flank.length>d53.gearTeeth*4);
 for(const [x,y] of flank){const rr=Math.hypot(x,y),alpha=Math.acos(rb/rr);near(Math.abs(wrap(Math.atan2(y,x),q)),halfRef+Math.tan(alpha)-alpha-(Math.tan(a)-a),1e-6);}
 const wider=validate({...d53,gearOD:126},1);
 near(wider.dimensions.pitchDiameter,d.pitchDiameter);near(wider.dimensions.tipDiameter,d.tipDiameter);near(wider.dimensions.outsideDiameter,126);assert.ok(wider.mesh.volume>mesh.volume);
 const backlash=validate({...d53,gearBacklash:.4},1);assert.ok(backlash.mesh.volume<mesh.volume);near(backlash.dimensions.rootDiameter,d.rootDiameter);
});
test('internal tip below base rejected dynamically, profile shift can restore actual involute',()=>{
 assert.throws(()=>buildGearsInternalRack({...d53,gearTeeth:24}),/основной окружности/);
 const m=validate({...d53,gearTeeth:24,gearShift:.5},1);
 assert.ok(m.dimensions.tipDiameter>=m.dimensions.baseDiameter);
 assert.throws(()=>buildGearsInternalRack({...d53,gearOD:100}),/обода/);
 assert.throws(()=>buildGearsInternalRack({...d53,gearTeeth:70,gearBacklash:3}),/высота|толщина|площадка/);
});
test('helical internal ring: real signed axial twist, module-plane conversion and watertight solid',()=>{
 for(const helix of [25,-25]){
  const p={...d53,gearHelix:helix},m=validate(p,1),d=m.dimensions,q=tau/p.gearTeeth,r=d.pitchDiameter/2,
   shift=p.gearWidth*Math.tan(helix*Math.PI/180)/r,tip=d.tipDiameter/2;
  for(const z of [0,p.gearWidth]){
   const tips=m.mesh.vertices.filter(v=>Math.abs(v[2]-z)<1e-5&&Math.abs(Math.hypot(v[0],v[1])-tip)<.00001);
   assert.ok(tips.length>p.gearTeeth);
   // Each tooth has a center tip vertex; those are shared in both end sectors.
   const expect=shift*(z/p.gearWidth-.5);
   assert.ok(tips.some(v=>Math.abs(wrap(Math.atan2(v[1],v[0])-expect,q))<1e-6));
  }
  near(d.transverseModule,2/Math.cos(helix*Math.PI/180));
 }
 const p={...d53,gearModuleMode:1,gearHelix:25},m=validate(p,1);
 near(m.dimensions.transverseModule,2);near(m.dimensions.normalModule,2*Math.cos(25*Math.PI/180));near(m.dimensions.transversePressureAngle,20);
});
test('straight rack has exact tooth count, transverse pitch and straight pressure-angle flanks',()=>{
 const {mesh,dimensions:d}=validate(d54,0),P=Math.PI*d54.gearModule,H=d54.gearRackBase+2+2.5;
 near(extent(mesh,0),24*P,.0001);near(extent(mesh,1),H);near(extent(mesh,2),12);
 const tips=mesh.vertices.filter(v=>v[2]===0&&Math.abs(v[1]-H)<1e-5).sort((a,b)=>a[0]-b[0]);assert.equal(tips.length,2*24);
 const centers=[];for(let i=0;i<tips.length;i+=2)centers.push((tips[i][0]+tips[i+1][0])/2);
 for(let i=1;i<centers.length;i++)near(centers[i]-centers[i-1],P,.0001);
 const radius=.38*d54.gearModule,alpha=20*Math.PI/180,turn=Math.PI/2-alpha,t=radius*Math.tan(turn/2),
  rootHalf=(Math.PI*d54.gearModule/2-d54.gearBacklash)/2+2.5*Math.tan(alpha),
  leftRoot=centers[0]-rootHalf,centerX=leftRoot-t,centerY=6+radius;
 const midArc=mesh.vertices.filter(v=>v[2]===0&&v[0]>=centerX-.00001&&v[0]<=leftRoot+t*Math.sin(alpha)+1e-5&&v[1]>=6-1e-5&&v[1]<=6+t*Math.cos(alpha)+1e-5);
 assert.ok(midArc.length>6);
 for(const [x,y] of midArc)near(Math.hypot(x-centerX,y-centerY),radius,2e-5);
 const tangent=midArc.at(-1), tangentX=leftRoot+t*Math.sin(alpha),tangentY=6+t*Math.cos(alpha);
 // Measure the actual straight flank slope from the exact arc tangent.
 assert.ok(midArc.some(v=>Math.abs(v[0]-tangentX)<1e-5&&Math.abs(v[1]-tangentY)<1e-5));
 near((tips[0][0]-tangentX)/(H-tangentY),Math.tan(alpha),3e-6);
 const sharp=validate({...d54,gearRackFillet:0},0);assert.ok(mesh.volume>sharp.mesh.volume);
 near(d.rackFilletRadius,radius);assert.throws(()=>buildGearsInternalRack({...d54,gearRackFillet:1.5}),/Скругление/);
 const manual=validate({...d54,gearRackLength:170,gearRackMargin:3},0);near(extent(manual.mesh,0),170);near(manual.dimensions.transversePitch,P);
 assert.throws(()=>buildGearsInternalRack({...d54,gearRackLength:100}),/Длина рейки/);
 assert.ok(validate({...d54,gearBacklash:.3},0).mesh.volume<mesh.volume);
});
test('helical rack cuts the periodic tooth traces at fixed rectangular end planes; no skewed blank',()=>{
 for(const beta of [-25,25]){
  const p={...d54,gearHelix:beta,gearRackMargin:4},m=validate(p,0),g=m.dimensions,span=p.gearTeeth*g.transversePitch;
  near(extent(m.mesh,0),span+8,.0001);near(extent(m.mesh,1),10.5);near(extent(m.mesh,2),12);
  const H=g.rackHeight,period=g.transversePitch,dx=p.gearWidth*Math.tan(beta*Math.PI/180),
   top=m.mesh.vertices.filter(v=>Math.abs(v[1]-H)<1e-5&&Math.abs(v[0])<span/2-2*period);
  const lower=top.filter(v=>Math.abs(v[2])<1e-5),upper=top.filter(v=>Math.abs(v[2]-p.gearWidth)<1e-5);
  assert.ok(lower.length>20&&upper.length>20);
  assert.ok(lower.every(v=>upper.some(u=>Math.abs(wrap(u[0]-v[0]-dx,period))<.00005)));
  const out=geometryExtended(p,[256,256,256]);assert.ok(out.mesh.volume>0);near(out.partX,span+8,.001);
 }
});
test('production transforms preserve shape, topology and enforce print bounds',()=>{
 for(const p of [d53,d54]){
  const g=geometryExtended({...p,mirror:true,shrink:1.5},[256,256,256]);assert.ok(g.mesh.volume>0);assert.throws(()=>geometryExtended(p,[20,20,20]));
 }
});
