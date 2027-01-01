import {test} from 'node:test';
import assert from 'node:assert/strict';
import {buildHardware} from '../src/geometry/extensions/hardware.ts';
import {geometryExtended,extensionBuilders} from '../src/geometry/extensions/extended.ts';
import {defaults} from '../src/geometry/model.ts';
import {toManifold} from '../src/geometry/extensions/manifold.ts';

const common={...defaults(0),segments:72,outerOffset:0,nx:1,ny:1};
const hinge={...common,kind:39,rectWidth:40,rectLength:40,armThickness:3,pinD:4,knuckles:5,hingeGap:.4,boltDiameter:4.4,boltSpacing:24,mountOffset:13,ch:.6,clearance:.2,couplingSide:0};
const nut={...common,kind:41,rectWidth:15,rectLength:15,height:12,slotWidth2:9.6,flangeH:6,threadD:8,pitch:1.25,threadDepth:0,innerThreadLen:0,threadType:0,left:false,insertMode:0,nutAcross:13,nutThickness:5.5,clearance:.15,ch:.25};
const latch={...common,kind:49,rectLength:50,rectWidth:12,height:9.5,ballDiameter:4,springDepth:6,boltDiameter:4.4,boltSpacing:36,strikeGap:.3,ch:.4,clearance:.15,couplingSide:0};
for(const i of [39,41,49])extensionBuilders[i]=buildHardware; // entry point independent of registration/update order
function inspect(p,fn){
 const {mesh,wall}=buildHardware(p);assert.ok(wall>.025);const s=toManifold(mesh),parts=s.decompose();
 try{assert.equal(s.status(),'NoError');assert.ok(s.volume()>0);for(const q of parts)assert.ok(q.volume()>0);fn(s,parts,mesh);}
 finally{for(const q of parts)q.delete();s.delete();}
}
const near=(a,b,tol=.001)=>assert.ok(Math.abs(a-b)<tol,`${a} vs ${b}`);
const hits=(s,a,b)=>s.rayCast(a,b).length;

test('leaf/pin kit: three independent solids, mating alternating knuckles and unobstructed hinge axis',()=>{
 inspect(hinge,(_,parts)=>assert.equal(parts.length,3));
 for(const side of [1,2])inspect({...hinge,couplingSide:side},(s,parts)=>{
  assert.equal(parts.length,1);const R=(4+.2)/2+3*.68;
  assert.equal(hits(s,[0,-22,R],[0,22,R]),0,'the horizontal axle must run through every barrel');
  assert.equal(hits(s,[0,-22,R+2.7],[0,22,R+2.7]),side===1?6:4,'3 interlocking barrels on one side, 2 on the other');
  const x=side===1?13:-13;
  for(const y of [-12,12])assert.equal(hits(s,[x,y,-1],[x,y,5]),0,'mounting hole');
  assert.equal(hits(s,[x,0,-1],[x,0,5]),2,'solid leaf');
 });
 inspect({...hinge,couplingSide:3},(s,parts)=>{assert.equal(parts.length,1);assert.equal(s.genus(),0);});
});
test('hinge dimensions, number of knuckles, bore, holes and corner cuts drive geometry',()=>{
 const p={...hinge,rectWidth:48,rectLength:51,armThickness:3.8,knuckles:7,pinD:5,hingeGap:.65,boltDiameter:5,boltSpacing:30,mountOffset:16,ch:1};
 const m=geometryExtended(p,[256,256,256]);assert.ok(m.mesh.faces.length>500);near(m.partY,51);
 assert.throws(()=>buildHardware({...hinge,knuckles:4}));assert.throws(()=>buildHardware({...hinge,mountOffset:20}));
});
test('DIN 508 dimensional fixture: 15×15×12, real open threaded bore and stepped T-section',()=>{
 inspect(nut,(s,parts,m)=>{
  assert.equal(parts.length,1);assert.equal(s.genus(),1);const b=s.boundingBox();near(b.max[0]-b.min[0],15);near(b.max[2]-b.min[2],12);
  assert.equal(hits(s,[0,0,-1],[0,0,13]),0);assert.equal(hits(s,[6.5,0,7],[6.5,0,15]),0);
  assert.equal(hits(s,[6.5,0,-1],[6.5,0,13]),2,'lower flange');
  const rs=m.vertices.filter(v=>Math.abs(v[2]-6.01)<.04&&Math.hypot(v[0],v[1])<4.4).map(v=>Math.hypot(v[0],v[1]));assert.ok(rs.length>25);assert.ok(Math.max(...rs)-Math.min(...rs)>.60);
 });
});
test('T-slot nut: pitch, handedness, depth/length, hex insert, mirror and build-envelope validation',()=>{
 const q={...nut,innerThreadLen:8,pitch:1.5,threadDepth:.55,left:true};
 const m=geometryExtended(q,[256,256,256]);assert.ok(m.mesh.volume>0);const mr=geometryExtended({...q,mirror:true},[256,256,256]);near(m.mesh.volume,mr.mesh.volume,.1);
 inspect({...q,insertMode:1},(s,parts)=>{assert.equal(parts.length,1);assert.equal(s.genus(),1);assert.equal(hits(s,[5,0,.2],[5,0,5.2]),0,'hex recess');assert.equal(hits(s,[5,0,5],[5,0,7]),2,'top of recess and shoulder');});
 assert.throws(()=>buildHardware({...nut,innerThreadLen:15}));assert.throws(()=>buildHardware({...nut,insertMode:1,nutAcross:18}));assert.throws(()=>geometryExtended(nut,[13,50,50]));
});
test('catch: paired blind ball and spring pockets, separate profiled keeper, two mounting holes per part',()=>{
 inspect(latch,(s,parts)=>assert.equal(parts.length,2));
 inspect({...latch,couplingSide:1},(s,parts)=>{
  assert.equal(parts.length,1);assert.equal(hits(s,[0,12,5.225],[0,-8,5.225]),2,'housing has a back wall');
  assert.equal(hits(s,[-7.5,1.92,5.225],[7.5,1.92,5.225]),0,'bilateral spring bores are open into central slot');
  assert.equal(hits(s,[-11,1.92,5.225],[11,1.92,5.225]),2,'stopped spring floors');
  assert.equal(hits(s,[18,0,-1],[18,0,11]),0,'mounting hole');
 });
 inspect({...latch,couplingSide:2},(s,parts)=>{assert.equal(parts.length,1);assert.equal(s.genus(),2);});
 const q={...latch,rectLength:60,rectWidth:16,height:12,ballDiameter:5,springDepth:8,boltDiameter:5,boltSpacing:43,strikeGap:.4,ch:.8,mirror:true};
 const m=geometryExtended(q,[256,256,256]);near(m.partX,60);near(m.height,12);assert.throws(()=>buildHardware({...latch,springDepth:28}));
});
