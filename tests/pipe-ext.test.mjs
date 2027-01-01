import {test} from 'node:test';
import assert from 'node:assert/strict';
import {buildPipe} from '../src/geometry/extensions/pipe.ts';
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
const opts=kind=>({...defaults(),kind,segments:144,clearance:0,outerOffset:0});
for(const [od,id,R,angle,lead] of [[57,51,75,90,0],[57,51,75,45,0],[76,69,100,90,0],[20,15,40,180,4],[20,14,30,17,5]])test(`elbow ${od}/${id} R${R} ${angle}°`,()=>{
  const result=buildPipe({...opts(12),od,id,bendRadius:R,angle,lead});validate(result.mesh,1);const expected=Math.PI*((od/2)**2-(id/2)**2)*(R*angle*Math.PI/180+lead*2);assert.ok(Math.abs(result.mesh.volume/expected-1)<.01,'swept wall volume');
});
for(const [od,id,branchOD,branchID,runLength,branchLength] of [[26.9,22.9,26.9,22.9,58,29],[33.7,29.1,21.3,17.3,76,38],[40,32,20,14,60,24],[28,24,28,21,100,40],[50,41,20,15,80,40]])test(`tee ${od}×${branchOD}`,()=>{const result=buildPipe({...opts(13),od,id,branchOD,branchID,runLength,branchLength});validate(result.mesh,2);});
test('reject invalid tube geometry',()=>{assert.throws(()=>buildPipe({...opts(12),od:30,id:20,bendRadius:10,angle:90,lead:0}));assert.throws(()=>buildPipe({...opts(13),od:20,id:25,branchOD:15,branchID:10,runLength:60,branchLength:30}));assert.throws(()=>buildPipe({...opts(13),od:30,id:20,branchOD:20,branchID:15,runLength:15,branchLength:30}));});
test('compensation adjusts inner and outer diameter separately',()=>{const r=buildPipe({...opts(12),od:20,id:14,bendRadius:40,angle:90,lead:0,outerOffset:1,clearance:.4});assert.ok(Math.abs(r.wall-(10.5-7.2))<1e-9);validate(r.mesh,1);});
