import test from 'node:test';
import assert from 'node:assert/strict';
import {defaults} from '../src/geometry/model.ts';
import {buildClamp} from '../src/geometry/extensions/clamp.ts';
const setup = (kind, patch) => ({...defaults(kind),kind,segments:72,...patch});
const ruland=setup(9,{id:12,od:28,height:11,splitGap:.75,boltDiameter:4,boltSpacing:20,clampLug:0,tapDepth:0,ch:.3,ich:.2,clearance:0,outerOffset:0});
const skf=setup(14,{id:25,od:30,height:38,threadD:30,pitch:1.5,threadLen:8,slotWidth:1,ch:.2,ich:.2,threadType:0,left:false,threadDepth:0,clearance:0,outerOffset:0});
const heyco=setup(15,{id:7.1,od:9.5,height:10.3,flange:11.9,flangeH:1,panelThickness:4.3,snapTabs:4,snapHeight:.6,slotWidth:.6,ch:.2,ich:.2,clearance:0,outerOffset:0});
function meshCheck(result, components){
 const {vertices,faces,volume}=result.mesh,edgeMap=new Map(),adj=vertices.map(()=>[]);let signed=0;
 for(const f of faces){
  assert.equal(f.length,3); assert.equal(new Set(f).size,3);
  for(const i of f){assert(i>=0&&i<vertices.length);assert(vertices[i].every(Number.isFinite));}
  const [a,b,c]=f.map(i=>vertices[i]),u=b.map((v,k)=>v-a[k]),v=c.map((w,k)=>w-a[k]);
  const normal=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
  assert(Math.hypot(...normal)>1e-10,'degenerate triangle');signed+=a.reduce((s,x,k)=>s+x*normal[k],0)/6;
  for(let k=0;k<3;k++){const a=f[k],b=f[(k+1)%3];if(a===b)throw Error('degenerate edge');const key=a<b?`${a}:${b}`:`${b}:${a}`;if(!edgeMap.has(key))edgeMap.set(key,[0,0]);const row=edgeMap.get(key);row[0]++;row[1]+=a<b?1:-1;adj[a].push(b);adj[b].push(a);}
 }
 assert([...edgeMap.values()].every(([n,s])=>n===2&&s===0),'closed oriented 2-manifold');
 assert(signed>0&&volume>0);assert(Math.abs(signed-volume)<Math.max(.001,volume*1e-5));
 assert(result.wall>0);
 const visited=new Set();let componentCount=0;
 for(let i=0;i<vertices.length;i++){if(visited.has(i))continue;componentCount++;const q=[i];visited.add(i);while(q.length){for(const j of adj[q.pop()])if(!visited.has(j)){visited.add(j);q.push(j)}}}
 assert.equal(componentCount,components);
 return result;
}
function bounds(m){const v=m.mesh.vertices;return [0,1,2].map(k=>Math.max(...v.map(p=>p[k]))-Math.min(...v.map(p=>p[k])));}
const near=(a,b,tol=.05)=>assert(Math.abs(a-b)<tol,`expected ${a} ≈ ${b}`);
test('Ruland MSP-12-P dimensional prototype: two split halves, two through bolts',()=>{
 const m=meshCheck(buildClamp(ruland),2),[x,y,z]=bounds(m);near(x,28);near(y,28);near(z,11);assert(m.mesh.vertices.some(v=>Math.abs(v[1]-.375)<.01));assert(m.mesh.vertices.some(v=>Math.abs(v[1]+.375)<.01));
});
test('Ruland independent bolt/slot/lug dimensions and diametral compensation',()=>{
 const b=meshCheck(buildClamp({...ruland,clampLug:1.5,boltSpacing:21,splitGap:1.1,clearance:.1,outerOffset:.2}),2);
 const [x,y,z]=bounds(b);near(x,31.2);near(z,11);assert(b.mesh.volume>0);
 const cb=meshCheck(buildClamp({...ruland,tapDepth:1.3}),2);assert(cb.mesh.volume<buildClamp(ruland).mesh.volume);
 assert.throws(()=>buildClamp({...ruland,boltSpacing:8}));assert.throws(()=>buildClamp({...ruland,splitGap:15}));
});
test('SKF H2306 and H2305 dimensional prototypes, 1:12 diameter taper, full axial slot',()=>{
 for(const p of [skf,{...skf,id:20,od:25,height:35,threadD:25}]){
  const m=meshCheck(buildClamp(p),1),[x,y,z]=bounds(m);near(y,p.od+(p.height-p.threadLen)/12);near(z,p.height);assert(x>p.od);assert(m.mesh.vertices.some(v=>v[0]>p.id/2&&Math.abs(v[1]-.5)<.001));
 }
});
test('SKF thread depth, pitch, and length are independent and measured',()=>{
 const a=meshCheck(buildClamp({...skf,threadDepth:.6}),1),b=meshCheck(buildClamp({...skf,threadDepth:1.1}),1),c=meshCheck(buildClamp({...skf,pitch:1.25,threadDepth:.6}),1),d=meshCheck(buildClamp({...skf,threadLen:10,threadDepth:.6}),1);
 assert(b.mesh.volume<a.mesh.volume);assert(Math.abs(c.mesh.volume-a.mesh.volume)>.1);assert(Math.abs(d.mesh.volume-a.mesh.volume)>.1);
 assert.throws(()=>buildClamp({...skf,threadDepth:4}));assert.throws(()=>buildClamp({...skf,threadLen:38}));
});
test('Heyco SB375-281 and SB625-500 dimensional prototypes: four separated fingers and head',()=>{
 for(const p of [heyco,{...heyco,id:12.7,od:15.9,height:13.5,flange:17.9,flangeH:1.2,panelThickness:6.4,snapHeight:.7,slotWidth:.8}]){
  const m=meshCheck(buildClamp(p),1);const [x,y,z]=bounds(m);near(x,p.flange);near(y,p.flange);near(z,p.height);assert(m.mesh.vertices.some(v=>Math.abs(v[2]-p.flangeH-p.panelThickness)<.01&&Math.hypot(v[0],v[1])>p.od/2+.1));
 }
});
test('Heyco independently set panel thickness and locking height; impossible fingers rejected',()=>{
 const a=meshCheck(buildClamp({...heyco,panelThickness:3,snapHeight:.4,snapTabs:3}),1),b=meshCheck(buildClamp({...heyco,panelThickness:4,snapHeight:.7,snapTabs:4}),1);
 assert(Math.abs(a.mesh.volume-b.mesh.volume)>.1);assert.throws(()=>buildClamp({...heyco,panelThickness:9.5}));assert.throws(()=>buildClamp({...heyco,snapTabs:1}));
});
