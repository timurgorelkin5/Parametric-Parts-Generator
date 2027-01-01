import {test} from 'node:test';
import assert from 'node:assert/strict';
import {buildPipe2} from '../src/geometry/extensions/pipe2.ts';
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
const opts=kind=>({...defaults(),kind,segments:144,clearance:0,outerOffset:0,innerThreadLen:0});
for(const [od,id,L] of [[24,14.95,25],[28,18.632,28],[52,38.952,45]])test(`cross DN ${id}, L${L}`,()=>{const r=buildPipe2({...opts(22),od,id,branchOD:od,branchID:id,runLength:2*L,branchLength:L});validate(r.mesh,3);});
test('cross with adjustable helical female threads on all four ports',()=>{const r=buildPipe2({...opts(22),segments:72,od:24,id:14,branchOD:24,branchID:14,runLength:50,branchLength:25,innerThreadLen:5,pitch:1.337,threadD:16.662,threadDepth:.6,threadType:1});validate(r.mesh,3);});
for(const [od,id,ang,L,B,n] of [[7.1628,3.5814,45,23.483,15.474,0],[7.1628,3.5814,45,23.483,15.474,3],[8,4,30,22,18,3],[10,5,60,30,20,4]])test(`Y branch ${od} angle ${ang} barbs ${n}`,()=>{const r=buildPipe2({...opts(23),od,id,branchOD:od,branchID:id,runLength:L,branchLength:B,branchAngle:ang,barbs:n,barbH:.5,lead:1});validate(r.mesh,2);});
for(const [w,l,d,h,c] of [[55,110,100,62,4],[55,110,100,62,0],[60,120,125,70,6],[20,25,30,10,2]])test(`rect round ${w}x${l} to ${d}`,()=>{const r=buildPipe2({...opts(26),rectWidth:w,rectLength:l,od:d,height:h,cornerRadius:c,tubeWall:1.5,lead:2});validate(r.mesh,1);const bb=[0,1,2].map(k=>Math.max(...r.mesh.vertices.map(v=>v[k]))-Math.min(...r.mesh.vertices.map(v=>v[k])));assert.ok(Math.abs(bb[0]-Math.max(w,d))<.001);assert.ok(Math.abs(bb[1]-Math.max(l,d))<.001);assert.ok(Math.abs(bb[2]-h)<1e-8);});
test('reject invalid new shapes',()=>{assert.throws(()=>buildPipe2({...opts(22),od:25,id:30,branchOD:25,branchID:20,runLength:50,branchLength:25}));assert.throws(()=>buildPipe2({...opts(23),od:10,id:8,branchOD:10,branchID:8,runLength:30,branchLength:30,branchAngle:45,barbs:4,barbH:2}));assert.throws(()=>buildPipe2({...opts(26),rectWidth:55,rectLength:110,od:100,height:10,tubeWall:2,cornerRadius:4,lead:6}));});
