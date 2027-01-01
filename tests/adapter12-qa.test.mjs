import test from 'node:test';
import assert from 'node:assert/strict';
import {defaults,geometry} from '../src/geometry/model.ts';
import {catalog,applyPreset} from '../src/geometry/catalog.ts';
import {stl} from '../src/geometry/export.ts';
import {buildThreadPair} from '../src/geometry/extensions/threadpair.ts';
import {buildThreadCap} from '../src/geometry/extensions/threadcap.ts';
import {buildReduce3} from '../src/geometry/extensions/reduce3.ts';
import {buildSupport} from '../src/geometry/extensions/support.ts';
import {buildBulkheads} from '../src/geometry/extensions/bulkheads.ts';
import {toManifold} from '../src/geometry/extensions/manifold.ts';

const common={...defaults(0),segments:72,outerOffset:0,clearance:0,shrink:0,nx:1,ny:1,ch:.1,ich:.1};
const near=(x,y,tol=1e-4)=>assert.ok(Math.abs(x-y)<=tol,`${x} ≠ ${y} (tol ${tol})`);
const pair={...common,id:8,height:46,threadLen:18,threadLen2:18,threadD:16,threadD2:20,
  pitch:1.5,pitch2:2,threadType:0,threadType2:0,threadDepth:.6,threadDepth2:.42,left:false,left2:false,
  grip:24,od:24,od2:28,ribs:2,ribHeight:.8};
const cap={...common,threadD:20.955,pitch:25.4/14,threadType:1,threadDepth:0,gripHex:true,
  height:19,grip:27,blindDepth:15,innerThreadLen:14,threadLen:14,kind:29};
const hose={...common,kind:33,height:36.51,barbLen1:8,barbLen2:8,threadLen:11,
  flangeH:2,flange:18,barb:4,barb2:4,barbH:1,barbH2:1,barbs:3,barbs2:3,id:2.46,id2:2.46,
  threadD:8,pitch:1.25,threadDepth:0,threadType:0,nutAcross:18,nutThickness:2.5,panelThickness:2,couplingSide:0};
const gland={...hose,kind:35,id:11,height:34.5,flange:40,threadD:20,pitch:1.5,threadLen:14,
  nutAcross:27,nutThickness:4.5,panelThickness:3,splitGap:.75};
const bearing={...common,kind:34,id:20,od:55,rectWidth:66,rectLength:90.5,boltSpacing:71.5,
  boltDiameter:8.7,height:20,flangeH:2,mountHoleShape:1};

// Intersect the actual exported surface, not construction-specific rings or poles.
// The noncentral x,y probes avoid singular rays on an axial fan or shared edge.
function crossings(mesh,x,y){
  const hits=[];
  for(const [ia,ib,ic] of mesh.faces){
    const a=mesh.vertices[ia],b=mesh.vertices[ib],c=mesh.vertices[ic];
    const ux=b[0]-a[0],uy=b[1]-a[1],vx=c[0]-a[0],vy=c[1]-a[1],d=ux*vy-uy*vx;
    if(Math.abs(d)<1e-9)continue;
    const dx=x-a[0],dy=y-a[1],u=(dx*vy-dy*vx)/d,v=(ux*dy-uy*dx)/d;
    if(u>=-1e-8&&v>=-1e-8&&u+v<=1.00000001)hits.push(a[2]+u*(b[2]-a[2])+v*(c[2]-a[2]));
  }
  hits.sort((a,b)=>a-b);return hits.filter((h,i)=>!i||h-hits[i-1]>1e-5);
}
function expectLevels(mesh,x,y,...levels){const h=crossings(mesh,x,y);assert.equal(h.length,levels.length,'vertical ray intersection count');h.forEach((v,i)=>near(v,levels[i]));}

test('QA: G1/2 cap stops at a real floor; square G1/2 plug has a solid core',()=>{
  const shell=buildThreadCap(cap).mesh,solid=buildThreadCap({...cap,kind:30,grip:14,height:26,threadLen:19}).mesh;
  for(const [x,y] of [[.301,.679],[2.25,3.54],[-4.12,-.63]]){
    expectLevels(shell,x,y,0,4);expectLevels(solid,x,y,0,26);
  }
  expectLevels(shell,12.01,.36,0,19);
});

function measureThread(mesh,z0,length,d){
  const points=mesh.vertices.filter(([x,y,z])=>x>0&&Math.abs(y)<1e-6&&z>z0+2.2&&z<z0+length-2.2&&x<=d/2+.001&&x>=d/2-2)
    .map(([r,,z])=>[z,r]).sort((a,b)=>a[0]-b[0]);
  const radii=points.map(p=>p[1]),lo=Math.min(...radii),hi=Math.max(...radii),mid=(lo+hi)/2,ascending=[];
  for(let i=1;i<points.length;i++){const [a,x]=points[i-1],[b,y]=points[i];if(x<=mid&&y>mid)ascending.push(a+(mid-x)*(b-a)/(y-x));}
  assert.ok(ascending.length>=4,'enough full turns for physical pitch measurement');
  return {pitch:(ascending.at(-1)-ascending[0])/(ascending.length-1),depth:hi-lo};
}
for(const kind of [27,28])test('QA: actual helical pitch and radial depth independently measured on both ends, kind '+kind,()=>{
  for(const overrides of [{},{pitch:1.8,threadDepth2:.73}]){
    const p={...pair,...overrides,kind},m=buildThreadPair(p).mesh;
    expectLevels(m,.43,.71);
    for(const [z,d,P,H] of [[0,p.threadD,p.pitch,p.threadDepth],[28,p.threadD2,p.pitch2,p.threadDepth2]]){
      const shape=measureThread(m,z,18,d);near(shape.pitch,P,.008);near(shape.depth,H,.008);
    }
  }
});

test('QA: offset reducer and HSR8631 hose are through shells; no accidental internal caps',()=>{
  const eccentric=buildReduce3({...common,kind:31,od:57,id:51,od2:38,id2:34,height:45,eccentricity:9.5,lead:3}).mesh;
  expectLevels(eccentric,9.3,.51);assert.ok(Math.abs(crossings(eccentric,-15.73,.19).length)===2);
  const barb=buildReduce3({...common,kind:32,barb:7.1,barb2:8.9,id:3.5,id2:4.6,barbLen1:14.7,
    barbLen2:20.3,flange:14.5,flangeH:3.1,barbs:1,barbs2:1,barbH:.5,barbH2:.7,lead:1}).mesh;
  expectLevels(barb,.251,.22);expectLevels(barb,6.1,.19,14.7,17.8);
});

test('QA: RATY20 two actual fixing holes, square corners and visible shaft bore',()=>{
  const m=buildSupport(bearing).mesh;
  expectLevels(m,.7,.83);for(const y of [-35.75,35.75])expectLevels(m,4.0,y+3.8);
  expectLevels(m,.71,30.85,0,2);
});

// Independent manifold decomposition also detects silently nested reversed shells.
function parts(mesh){
  const shape=toManifold(mesh),pieces=shape.decompose();
  try{
    assert.equal(shape.status(),'NoError');
    const boxes=pieces.map(p=>{assert.equal(p.status(),'NoError');assert.ok(p.volume()>0);near(p.boundingBox().min[2],0,.001);return p.boundingBox();});
    for(let i=0;i<boxes.length;i++)for(let j=i+1;j<boxes.length;j++)
      assert.ok([0,1,2].some(k=>boxes[i].max[k]<boxes[j].min[k]-.01||boxes[j].max[k]<boxes[i].min[k]-.01),'bounding boxes overlap or touch');
    near(pieces.reduce((a,p)=>a+p.volume(),0),mesh.volume,Math.max(.003,mesh.volume*1e-5));
    return pieces.length;
  }finally{pieces.forEach(p=>p.delete());shape.delete();}
}
test('QA: bulkhead assembly has disjoint nut and body; gland housing and insert each split in two',()=>{
  for(const [p,mode,count] of [[hose,0,2],[hose,1,1],[hose,2,1],[gland,0,3],[gland,1,2],[gland,2,1],[gland,3,2]])
    assert.equal(parts(buildBulkheads({...p,couplingSide:mode}).mesh),count);
});

test('QA: valid dense M8×1.25 body can be laid out next to nut without JS argument overflow',()=>{
  const set=buildBulkheads({...hose,segments:144,height:65,threadLen:40}).mesh;
  assert.ok(set.vertices.length>128000);assert.ok(set.volume>0);
});

test('QA: production bed check matches actual binary STL, including mirrors, shrink and copies',()=>{
  const p={...bearing,mirror:true,shrink:2,nx:2,ny:1,gap:6};
  const m=geometry(p,[256,256,256]),bytes=stl(m),dv=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
  const count=dv.getUint32(80,true);assert.equal(bytes.length,84+50*count);assert.equal(count,m.mesh.faces.length*2);
  const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
  for(let i=0;i<count;i++)for(let j=0;j<3;j++)for(let k=0;k<3;k++){
    const v=dv.getFloat32(84+50*i+12+12*j+k*4,true);lo[k]=Math.min(lo[k],v);hi[k]=Math.max(hi[k],v);
  }
  near(lo[2],0);near(hi[2],20/.98);near(hi[0]-lo[0],m.sx);near(hi[1]-lo[1],m.sy);
  for(const [i,s] of [[0,m.sx],[1,m.sy],[2,m.height]]){let b=[256,256,256];b[i]=s-.02;assert.throws(()=>geometry(p,b),/стола/);}
});

// Documentary regression: the manufacturer's mounting height EXCLUDES the thread.
// Legacy KVT dimensional drawing explicitly separates 21/35 mm (current 20.5/34.5).
test('QA: physical reference preset mapping for KVT 20 / HSR8631',()=>{
  const reference=(kind,rx)=>{const entry=catalog.find(row=>row.kind===kind&&rx.test(row.name));assert.ok(entry);return applyPreset(entry,defaults());};
  const p=reference(35,/KVT 20/);near(p.height-p.threadLen,20.5);near(p.threadLen,14);
  const c=reference(32,/HSR8631/);assert.equal(c.barbs,1);assert.equal(c.barbs2,1);near(c.barbLen1+c.flangeH+c.barbLen2,38.1);
});
