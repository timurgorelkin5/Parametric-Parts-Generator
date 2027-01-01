import test from 'node:test';
import assert from 'node:assert/strict';
import {defaults} from '../src/geometry/model.ts';
import {buildBulkheads} from '../src/geometry/extensions/bulkheads.ts';
const setup = (kind, patch) => ({...defaults(0),kind,segments:72,...patch});
const m8=setup(33,{id:2.46,id2:2.46,barb:4,barb2:4,barbH:1,barbH2:1,barbs:1,barbs2:1,threadD:8,pitch:1.25,threadLen:8,flange:18,flangeH:2,height:36.51,barbLen1:13.255,barbLen2:13.255,nutThickness:2.5,nutAcross:18,panelThickness:3,ch:.1,ich:.1,clearance:.2,outerOffset:0});
const m8wide={...m8,id:3.94,id2:3.94,barb:4.8,barb2:4.8,height:37.3,barbLen1:13.65,barbLen2:13.65,clearance:.3};
const m8reducing={...m8wide,id2:5.42,barb2:6.4,height:39.9,barbLen1:14,barbLen2:15.9};
const m10={...m8,id:5.42,id2:5.42,barb:6.4,barb2:6.4,threadD:10,pitch:1.5,height:48.7,barbLen1:19.35,barbLen2:19.35};
const kvt20=setup(35,{id:11,threadD:20,pitch:1.5,height:20.5,threadLen:14,flange:40,splitGap:.75,nutAcross:27,nutThickness:5,panelThickness:3,ch:.2,ich:.2,clearance:.2,outerOffset:0});
function meshCheck(result, componentCount){
 const {vertices,faces,volume}=result.mesh,edges=new Map(),adj=vertices.map(()=>[]);let signed=0;
 for(const f of faces){assert.equal(f.length,3);assert.equal(new Set(f).size,3);for(const i of f){assert(i>=0&&i<vertices.length);assert(vertices[i].every(Number.isFinite));}const [a,b,c]=f.map(k=>vertices[k]),u=b.map((x,j)=>x-a[j]),v=c.map((x,j)=>x-a[j]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];assert(Math.hypot(...n)>1e-10,'nondegenerate triangle');signed+=a.reduce((s,x,j)=>s+x*n[j],0)/6;
  for(let k=0;k<3;k++){const a=f[k],b=f[(k+1)%3],key=a<b?`${a}:${b}`:`${b}:${a}`;if(!edges.has(key))edges.set(key,[0,0]);const row=edges.get(key);row[0]++;row[1]+=a<b?1:-1;adj[a].push(b);adj[b].push(a);}}
 assert([...edges.values()].every(([n,s])=>n===2&&s===0),'closed oriented mesh');assert(signed>0&&volume>0);assert(Math.abs(signed-volume)<Math.max(.001,volume*1e-5));assert(result.wall>0);
 const comps=[],seen=new Set();for(let i=0;i<vertices.length;i++){if(seen.has(i))continue;const q=[i],part=[];seen.add(i);while(q.length){const a=q.pop();part.push(vertices[a]);for(const b of adj[a])if(!seen.has(b)){seen.add(b);q.push(b);}}comps.push(part);}assert.equal(comps.length,componentCount);return comps.map(bbox);
}
function bbox(vertices){const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];for(const v of vertices)for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],v[k]);hi[k]=Math.max(hi[k],v[k]);}return {lo,hi};}
const near=(x,y,t=.07)=>assert(Math.abs(x-y)<t,`expected ${x} ≈ ${y}`);
const dim=(b,k)=>b.hi[k]-b.lo[k];
const apart=(a,b)=>a.hi.some((x,k)=>x<b.lo[k]-.01||b.hi[k]<a.lo[k]-.01);
const verifyNonIntersect=(boxes)=>{for(let i=0;i<boxes.length;i++)for(let j=i+1;j<boxes.length;j++)assert(apart(boxes[i],boxes[j]),'distinct printable parts have disjoint bounding boxes');};
test('Runze M8/M10 equal and reducing nominal dimensions, all three printable modes',()=>{
 for(const p of [m8,m8wide,m8reducing,m10]){
  const b=buildBulkheads({...p,couplingSide:1}),n=buildBulkheads({...p,couplingSide:2}),both=buildBulkheads({...p,couplingSide:0});
  const bb=meshCheck(b,1)[0],nb=meshCheck(n,1)[0],all=meshCheck(both,2);
  near(dim(bb,2),p.height);near(dim(bb,0),p.flange);near(dim(nb,2),p.nutThickness);near(dim(nb,0),p.nutAcross);verifyNonIntersect(all);near(both.mesh.volume,b.mesh.volume+n.mesh.volume,.0001);
 }
});
test('Bulkhead independently editable thread pitch, radial depth, and opposite barb dimensions',()=>{
 const a=buildBulkheads({...m8,couplingSide:1,threadDepth:.55}),b=buildBulkheads({...m8,couplingSide:1,threadDepth:.8}),c=buildBulkheads({...m8,couplingSide:1,threadDepth:.55,pitch:1}),d=buildBulkheads({...m8,couplingSide:1,barbH2:.5,barbs2:3});
 for(const x of [a,b,c,d])meshCheck(x,1);assert(b.mesh.volume<a.mesh.volume);assert(Math.abs(c.mesh.volume-a.mesh.volume)>.1);assert(Math.abs(d.mesh.volume-a.mesh.volume)>.1);
 assert.throws(()=>buildBulkheads({...m8,height:20}));assert.throws(()=>buildBulkheads({...m8,panelThickness:7}));assert.throws(()=>buildBulkheads({...m8,barbH:3}));assert.throws(()=>buildBulkheads({...m8,couplingSide:3}));
});
test('KVT20 / 25 / 32 / 40 / 50 nominal split bodies have two genuine detached halves',()=>{
 const variants=[kvt20,{...kvt20,id:15,threadD:25,nutAcross:32},{...kvt20,id:17,threadD:32,nutAcross:40},{...kvt20,id:17,threadD:40,nutAcross:50,flange:50},{...kvt20,id:17,threadD:50,nutAcross:60,flange:60}];
 for(const p of variants){const m=buildBulkheads({...p,couplingSide:1}),parts=meshCheck(m,2);verifyNonIntersect(parts);const all=bbox(m.mesh.vertices);near(dim(all,0),p.flange);near(dim(all,1),p.flange);near(dim(all,2),p.height);assert(m.mesh.vertices.some(v=>Math.abs(v[1]-p.splitGap/2)<.01));assert(m.mesh.vertices.some(v=>Math.abs(v[1]+p.splitGap/2)<.01));}
});
test('KVT complete kit, independent hex nut, split insert and adjustment validation',()=>{
 const b=buildBulkheads({...kvt20,couplingSide:1}),n=buildBulkheads({...kvt20,couplingSide:2}),i=buildBulkheads({...kvt20,couplingSide:3}),all=buildBulkheads({...kvt20,couplingSide:0});
 meshCheck(b,2);const nn=meshCheck(n,1)[0];near(dim(nn,0),kvt20.nutAcross);near(dim(nn,2),kvt20.nutThickness);verifyNonIntersect(meshCheck(i,2));verifyNonIntersect(meshCheck(all,3));near(all.mesh.volume,b.mesh.volume+n.mesh.volume,.0001);
 const deeper=buildBulkheads({...kvt20,couplingSide:1,threadDepth:1.3});meshCheck(deeper,2);assert(deeper.mesh.volume<b.mesh.volume);const pitch=buildBulkheads({...kvt20,couplingSide:1,pitch:1.25,threadDepth:1.3});meshCheck(pitch,2);assert(Math.abs(pitch.mesh.volume-deeper.mesh.volume)>.1);
 assert.throws(()=>buildBulkheads({...kvt20,id:25}));assert.throws(()=>buildBulkheads({...kvt20,splitGap:18}));assert.throws(()=>buildBulkheads({...kvt20,threadLen:2,panelThickness:4}));
});
test('Long-thread multipart set exceeds one JS call argument limit but remains valid',()=>{
 const p={...m8,couplingSide:0,segments:144,height:65,threadLen:40,barbLen1:11,barbLen2:12};
 const m=buildBulkheads(p);assert(m.mesh.vertices.length>130000);verifyNonIntersect(meshCheck(m,2));
});
