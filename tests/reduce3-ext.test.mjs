import {test} from 'node:test';
import assert from 'node:assert/strict';
import {buildReduce3} from '../src/geometry/extensions/reduce3.ts';
import {defaults} from '../src/geometry/model.ts';

// Check paired oppositely-oriented edges, triangle areas, connected surface
// and genus implied by the number of open tube ends. A tube/elbow has genus 1;
// a hollow tee with three connected open ports has genus 2 (Euler=-2).
function validate(mesh,genus){
  const {vertices,faces,volume}=mesh;
  assert.ok(volume>0);
  const edges=new Map(),adj=Array.from({length:vertices.length},()=>[]),used=new Set();
  let signed=0;
  for(const f of faces){assert.equal(new Set(f).size,3);const [a,b,c]=f;const A=vertices[a],B=vertices[b],C=vertices[c];const n=[(B[1]-A[1])*(C[2]-A[2])-(B[2]-A[2])*(C[1]-A[1]),(B[2]-A[2])*(C[0]-A[0])-(B[0]-A[0])*(C[2]-A[2]),(B[0]-A[0])*(C[1]-A[1])-(B[1]-A[1])*(C[0]-A[0])];assert.ok(Math.hypot(...n)>1e-10,'triangle area');signed+=(A[0]*n[0]+A[1]*n[1]+A[2]*n[2])/6;
    for(let i=0;i<3;i++){const u=f[i],v=f[(i+1)%3];assert.ok(vertices[u].every(Number.isFinite));used.add(u);adj[u].push(v);adj[v].push(u);const key=u<v?`${u}:${v}`:`${v}:${u}`;const row=edges.get(key)??{n:0,dir:0};row.n++;row.dir+=u<v?1:-1;edges.set(key,row);}
  }
  assert.equal(used.size,vertices.length,'all vertices used');
  for(const [key,row] of edges){assert.equal(row.n,2,`watertight edge ${key}`);assert.equal(row.dir,0,`consistent edge ${key}`);}
  assert.equal(vertices.length-edges.size+faces.length,2-2*genus,'Euler characteristic');
  assert.ok(Math.abs(signed-volume)<Math.max(.001,volume*1e-6),'signed volume');
  const seen=new Set([0]),queue=[0];for(let q=0;q<queue.length;q++)for(const v of adj[queue[q]])if(!seen.has(v)){seen.add(v);queue.push(v);}assert.equal(seen.size,vertices.length,'connected shell');
}
const base=kind=>({...defaults(),kind,segments:144,clearance:0,outerOffset:0,ch:0,ich:0,lead:3});
function bbox(verts){return [0,1,2].map(k=>[Math.min(...verts.map(v=>v[k])),Math.max(...verts.map(v=>v[k]))]);}
for(const [od,id,od2,id2,h] of [[57,51,38,34,45],[76,70,45,40,70],[108,100,57,51,60]]) test(`eccentric reducer ${od}×${(od-id)/2}->${od2}×${(od2-id2)/2} L${h}`,()=>{
 const shift=(od-od2)/2,r=buildReduce3({...base(31),od,id,od2,id2,height:h,eccentricity:shift});validate(r.mesh,1);const b=bbox(r.mesh.vertices);assert.ok(Math.abs(b[0][1]-od/2)<.0001);assert.ok(Math.abs(b[0][0]+od/2)<.0001);assert.ok(Math.abs(b[1][1]-od/2)<.0001);assert.equal(b[2][1],h);
 const outer=r.mesh.vertices.filter(v=>v[0]>od/2-1e-5);assert.ok(new Set(outer.map(v=>v[2])).size>=8,'flat side of eccentric reducer');
});
test('eccentric reverse offset, lead-in chamfer, compensation',()=>{const r=buildReduce3({...base(31),od:57,id:51,od2:38,id2:34,height:45,eccentricity:-9.5,lead:0,ch:.4,ich:.2,outerOffset:.2,clearance:.1});validate(r.mesh,1);const b=bbox(r.mesh.vertices);assert.ok(Math.abs(b[0][0]+28.6)<.0002);assert.ok(Math.abs(b[0][1]-28.6)<.0002);assert.ok(r.wall>0);});
const cpc={...base(32),barb:7.1,barb2:8.9,id:3.5,id2:4.6,barbLen1:14.7,barbLen2:20.3,flange:14.5,flangeH:3.1,barbs:4,barbs2:5,barbH:.5,barbH2:.7,lead:1,ch:.2,ich:.15};
test('CPC HSR8631 exact length and diameter, two ribbed open stems',()=>{const r=buildReduce3(cpc);validate(r.mesh,1);const b=bbox(r.mesh.vertices);assert.ok(Math.abs(b[2][1]-38.1)<.0001);assert.ok(Math.abs(b[0][1]*2-14.5)<.0001);const m1=Math.max(...r.mesh.vertices.filter(v=>v[2]<14.7-.001).map(v=>Math.hypot(v[0],v[1])));const m2=Math.max(...r.mesh.vertices.filter(v=>v[2]>17.8+.001).map(v=>Math.hypot(v[0],v[1])));assert.ok(Math.abs(2*m1-7.1)<.0001);assert.ok(Math.abs(2*m2-8.9)<.0001);});
test('double barb independently adjustable lengths, compensation and ridge count',()=>{const r=buildReduce3({...cpc,barbLen1:12,barbLen2:25,flangeH:5,barbs:2,barbs2:7,outerOffset:.2,clearance:.15});validate(r.mesh,1);const b=bbox(r.mesh.vertices);assert.ok(Math.abs(b[2][1]-42)<1e-6);assert.ok(Math.abs(b[0][1]*2-14.7)<1e-5);});
test('zero ridges creates two smooth stems',()=>{validate(buildReduce3({...cpc,barbs:0,barbs2:0,barbH:.1,barbH2:.1,ch:0,ich:0}).mesh,1);});
test('invalid geometry rejected',()=>{assert.throws(()=>buildReduce3({...cpc,barbH:3}));assert.throws(()=>buildReduce3({...cpc,flange:5}));assert.throws(()=>buildReduce3({...base(31),od:57,id:51,od2:38,id2:34,height:45,eccentricity:9.5,ch:2,ich:1}));});
