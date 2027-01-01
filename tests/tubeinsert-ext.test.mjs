import test from 'node:test';
import assert from 'node:assert/strict';
import {buildTubeInsert} from '../src/geometry/extensions/tubeinsert.ts';
// Nominal dimensions from Ganter GN 991/992 primary drawings.
const base={kind:19,od:25,height:16.5,tubeShape:0,tubeWall:2,ribs:4,ribHeight:.7,plugHead:5,ch:.15,ich:.15,clearance:0,outerOffset:0,segments:72,nx:1,ny:1,blindDepth:16,innerThreadLen:16,threadD:8,pitch:1.25,threadDepth:0,threadType:0,left:false};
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
function bounds(mesh){let minZ=Infinity,maxZ=-Infinity,maxX=0,maxY=0;const centres=[];for(const [x,y,z] of mesh.vertices){minZ=Math.min(minZ,z);maxZ=Math.max(maxZ,z);maxX=Math.max(maxX,Math.abs(x));maxY=Math.max(maxY,Math.abs(y));if(near(x,0)&&near(y,0))centres.push(z)}return {minZ,maxZ,maxX,maxY,centres};}
for(const [label,od,w,head,depth,square] of [['D25',25,2,5,11.5,0],['V25',25,2,5,11.5,1],['D40',40,2,5,11.5,0],['V40',40,2,5,14.5,1],['D60',60,4,5,17.5,0],['V60',60,2.5,5,15,1]])test(`GN 991 ${label}: overall envelope and hollow insertion`,()=>{
  const p={...base,od,tubeWall:w,plugHead:head,height:head+depth,tubeShape:square};const {mesh,wall}=buildTubeInsert(p);watertight(mesh);assert(wall>0);const b=bounds(mesh);assert(near(b.minZ,0)&&near(b.maxZ,p.height)&&near(b.maxX,od/2)&&near(b.maxY,od/2));assert.deepEqual(b.centres,[depth,p.height]);
  // At least the rib crests and shell are distinct from the host tube diameter.
  const axial=mesh.vertices.filter(([x,y,z])=>Math.abs(y)<1e-5&&x>0&&z>0&&z<depth).map(v=>v[0]);assert(near(Math.max(...axial),(od-2*w)/2,.001));
});
for(const [label,od,h,b,d,pitch,square] of [['D25-M8',25,33.5,16,8,1.25,0],['V25-M10',25,33.5,16,10,1.5,1],['D35-M10',35,37.5,24,10,1.5,0],['V35-M12',35,37.5,24,12,1.75,1]])test(`GN 992 ${label}: true threaded blind socket`,()=>{
  const p={...base,kind:20,od,height:h,plugHead:2.5,tubeShape:square,blindDepth:b,innerThreadLen:b,threadD:d,pitch};const {mesh,wall}=buildTubeInsert(p);watertight(mesh);assert(wall>0);const x=bounds(mesh);assert(near(x.minZ,0)&&near(x.maxZ,h)&&near(x.maxX,od/2)&&near(x.maxY,od/2));assert.deepEqual(x.centres,[0,h-b]);
});
test('clearance, custom radial depth, partial thread and handedness are independent',()=>{
  const p={...base,kind:20,height:33.5,plugHead:2.5,blindDepth:16,innerThreadLen:13,threadD:8,pitch:1.25,threadDepth:.38,clearance:.24,outerOffset:.2};const a=buildTubeInsert(p).mesh,b=buildTubeInsert({...p,left:true}).mesh;watertight(a);watertight(b);const s=p.height-p.innerThreadLen;const rad=a.vertices.filter(([x,y,z])=>z>s+1&&z<p.height-1&&Math.hypot(x,y)<5).map(([x,y])=>Math.hypot(x,y));assert(near(Math.max(...rad),(p.threadD+p.clearance)/2,.001));assert(near(Math.max(...rad)-Math.min(...rad),p.threadDepth,.001));assert(a.vertices.some((v,i)=>v[2]>s&&v[2]<p.height&&!near(v[0],b.vertices[i][0])));assert(near(bounds(a).maxX,(p.od+p.outerOffset)/2));
  assert(a.vertices.filter(([x,y,z])=>z===p.height-p.blindDepth&&Math.hypot(x,y)>0&&Math.hypot(x,y)<5).length===p.segments);
});
test('invalid throat, head, ribs, and blind/thread sizes are rejected',()=>{
  for(const changes of [{tubeShape:2},{ribs:65},{tubeWall:13},{ribHeight:20},{plugHead:17},{ich:10},{ch:3}])assert.throws(()=>buildTubeInsert({...base,...changes}));
  const p={...base,kind:20,height:33.5,plugHead:2.5};for(const changes of [{blindDepth:33.5},{innerThreadLen:20},{threadDepth:8},{threadD:30},{threadDepth:-1},{pitch:20}])assert.throws(()=>buildTubeInsert({...p,...changes}));
});
