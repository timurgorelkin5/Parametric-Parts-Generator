import test from 'node:test';
import assert from 'node:assert/strict';
import {buildStandoff} from '../src/geometry/extensions/standoff.ts';
// Nominal Würth WA-SSTIE values; model is a prototype, not a certified part.
const base={kind:16,height:10,grip:6,maleLength:6,blindDepth:6,threadD:3,pitch:.5,threadType:0,left:false,threadD2:3,pitch2:.5,threadType2:0,left2:false,threadDepth:0,threadDepth2:0,ch:.15,ich:.15,clearance:0,outerOffset:0,segments:72,nx:1,ny:1};
const near=(x,y,e=.0001)=>Math.abs(x-y)<e;
function watertight(mesh){
  const edges=new Map();let signed=0;
  for(const f of mesh.faces){const [a,b,c]=f.map(k=>mesh.vertices[k]);const u=b.map((x,k)=>x-a[k]),v=c.map((x,k)=>x-a[k]);const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
    assert(Math.hypot(...n)>1e-10);signed+=a.reduce((s,x,k)=>s+x*n[k],0)/6;
    for(let k=0;k<3;k++){const a=f[k],b=f[(k+1)%3];assert(a!==b);const key=a<b?`${a}:${b}`:`${b}:${a}`;const info=edges.get(key)??{count:0,sum:0};info.count++;info.sum+=a<b?1:-1;edges.set(key,info);}
  }
  assert([...edges.values()].every(e=>e.count===2&&e.sum===0),'each edge must have two opposite oriented faces');
  assert.equal(mesh.vertices.length-edges.size+mesh.faces.length,2,'a single solid with a blind hole has genus zero');
  assert(signed>0&&near(signed,mesh.volume,.001));
}
for(const [part,h,sw,b] of [['971100361',10,6,6],['971130321',13,5.5,7],['971250321',25,5.5,10]])test(`Würth ${part}: real dimensions and blind topology`,()=>{
  const p={...base,height:h,grip:sw,blindDepth:b};const {mesh,wall}=buildStandoff(p);watertight(mesh);assert(wall>0);
  let maxZ=-Infinity,minZ=Infinity,maxX=0,maxY=0;const centres=[];for(const [x,y,z] of mesh.vertices){maxZ=Math.max(maxZ,z);minZ=Math.min(minZ,z);maxX=Math.max(maxX,Math.abs(x));maxY=Math.max(maxY,Math.abs(y));if(near(x,0)&&near(y,0))centres.push(z)}
  assert(near(maxZ,h+p.maleLength));assert(near(minZ,0));assert(near(maxX,sw/2));assert(near(maxY,sw/Math.sqrt(3)));assert.deepEqual(centres,[0,h+p.maleLength-b]);
});
test('manual inner and outer depths are radial and independently adjustable',()=>{
  const p={...base,pitch:.5,pitch2:.75,threadDepth:.18,threadDepth2:.33,clearance:.12,outerOffset:.06};const {mesh}=buildStandoff(p);watertight(mesh);
  const maxZ=p.maleLength+p.height,minZ=maxZ-p.blindDepth;
  const get=(predicate)=>mesh.vertices.filter(predicate).map(([x,y])=>Math.hypot(x,y));
  const male=get(([x,y,z])=>z>1&&z<5);const fem=get(([x,y,z])=>z>minZ+1&&z<maxZ-1&&Math.hypot(x,y)<2.1);
  assert(near(Math.max(...male),(p.threadD2-p.clearance+p.outerOffset)/2,.002));assert(near(Math.max(...male)-Math.min(...male),p.threadDepth2,.002));
  assert(near(Math.max(...fem),(p.threadD+p.clearance)/2,.002));assert(near(Math.max(...fem)-Math.min(...fem),p.threadDepth,.002));
});
test('forms and handedness affect independent helical surfaces',()=>{
  const p={...base,threadType:1,threadType2:1,threadDepth:.21,threadDepth2:.29};const a=buildStandoff(p).mesh,b=buildStandoff({...p,left:true}).mesh,c=buildStandoff({...p,left2:true}).mesh;
  assert.equal(a.vertices.length,b.vertices.length);assert.equal(a.vertices.length,c.vertices.length);
  assert(a.vertices.some((v,i)=>v[2]>p.maleLength+p.height-p.blindDepth&&v[2]<p.maleLength+p.height&& !near(v[0],b.vertices[i][0])));
  assert(a.vertices.some((v,i)=>v[2]>0&&v[2]<p.maleLength&& !near(v[0],c.vertices[i][0])));
  assert(a.vertices.every((v,i)=>v[2]>=p.maleLength||v.every((x,j)=>near(x,b.vertices[i][j]))));
  assert(a.vertices.every((v,i)=>v[2]<=p.maleLength||v.every((x,j)=>near(x,c.vertices[i][j]))));
  watertight(a);watertight(b);watertight(c);
});
test('invalid depths, open-through socket, wall/chamfer and impossible thread pitch rejected',()=>{
  for(const p of [{threadDepth:2},{threadDepth2:2},{threadDepth:-1},{blindDepth:10},{grip:3},{height:1},{ich:6},{pitch2:8},{ch:4}])assert.throws(()=>buildStandoff({...base,...p}));
});

test('shorter innerThreadLen creates an independent smooth blind-bore extension',()=>{
 const p={...base,innerThreadLen:4,blindDepth:6};const mesh=buildStandoff(p).mesh;watertight(mesh);const floor=p.maleLength+p.height-p.blindDepth;const t=p.maleLength+p.height-p.innerThreadLen;
 const floorR=mesh.vertices.filter(([x,y,z])=>near(z,floor)&&Math.hypot(x,y)>.01&&Math.hypot(x,y)<2).map(([x,y])=>Math.hypot(x,y));assert.equal(floorR.length,p.segments);assert(floorR.every(x=>near(x,p.threadD/2)));
 const internal=mesh.vertices.filter(([x,y,z])=>z>floor&&z<t&&Math.hypot(x,y)<2);assert.equal(internal.length,0);assert.throws(()=>buildStandoff({...p,innerThreadLen:7}));
});
