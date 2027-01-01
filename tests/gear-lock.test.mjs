import {test} from 'node:test';
import assert from 'node:assert/strict';
import {defaults} from '../src/geometry/model.ts';
import {buildGearsSpur} from '../src/geometry/extensions/gears-spur.ts';
import {buildGearBevel} from '../src/geometry/extensions/gears-bevel.ts';
import {applyGearLock} from '../src/geometry/extensions/gear-lock.ts';

const specimen=(kind=50)=>({...defaults(kind),kind,id:8,gearHubOD:20,gearHubH:8,gearChamfer:0,keyWidth:0,keyDepth:0,gearScrewDiameter:3,gearScrewPitch:.5,gearScrewDepth:0,gearScrewCount:1,gearScrewAngle:0,gearScrewOffset:0,gearScrewMode:0,segments:72,clearance:0});
function meshTopology(m){
 assert(m.volume>0 && Number.isFinite(m.volume));const edges=new Map(),parent=m.vertices.map((_,i)=>i),used=new Set();let volume=0;
 function root(i){while(parent[i]!==i){parent[i]=parent[parent[i]];i=parent[i]}return i;}
 for(const f of m.faces){const [a,b,c]=f.map(i=>m.vertices[i]);const u=b.map((x,j)=>x-a[j]),v=c.map((x,j)=>x-a[j]);assert(Math.hypot(u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0])>1e-13);for(const [i,j] of [[f[0],f[1]],[f[1],f[2]],[f[2],f[0]]]){used.add(i);used.add(j);parent[root(i)]=root(j);const k=i<j?i+':'+j:j+':'+i;let e=edges.get(k)||[0,0];e[0]++;e[1]+=i<j?1:-1;edges.set(k,e);}volume+=(a[0]*(b[1]*c[2]-b[2]*c[1])+a[1]*(b[2]*c[0]-b[0]*c[2])+a[2]*(b[0]*c[1]-b[1]*c[0]))/6;}
 assert([...edges.values()].every(e=>e[0]===2&&e[1]===0));assert.equal(new Set([...used].map(root)).size,1);assert(Math.abs(volume-m.volume)<Math.max(.001,m.volume*1e-5));return used.size-edges.size+m.faces.length;
}
const radialPassageVertices=(mesh,angle,z0,low,high)=>{const a=angle*Math.PI/180,cs=Math.cos(a),sn=Math.sin(a);return mesh.vertices.map(([x,y,z])=>({x:x*cs+y*sn,r:Math.hypot(-x*sn+y*cs,z-z0)})).filter(p=>p.x>low&&p.x<high&&p.r<2);};

test('spur hub: closed real radial threaded hole through existing shaft bore',()=>{
 const p=specimen(),original=buildGearsSpur(p),r=applyGearLock(p,original);assert.equal(meshTopology(r.mesh),meshTopology(original.mesh)-2);assert(r.mesh.volume<original.mesh.volume-10);assert(r.mesh.faces.length>original.mesh.faces.length);assert.match(r.note,/винтовой профиль/);
 const inner=radialPassageVertices(r.mesh,0,p.gearWidth+p.gearHubH/2,4.7,9.3),radii=inner.map(v=>v.r);assert(inner.length>200);assert(Math.min(...radii)<1.25&&Math.max(...radii)>1.49,'Metric flank must reach both root and crest');
 const opposite=radialPassageVertices(r.mesh,180,p.gearWidth+p.gearHubH/2,4.7,9.3);assert.equal(opposite.length,0,'Must not drill opposite hub wall');
});
test('smooth pilot vs helix and independent pitch/depth variation',()=>{
 const p=specimen(),original=buildGearsSpur(p),a=applyGearLock(p,original),b=applyGearLock({...p,gearScrewMode:1},original),c=applyGearLock({...p,gearScrewPitch:.6,gearScrewDepth:.26},original);
 assert.equal(meshTopology(a.mesh),meshTopology(b.mesh));assert.equal(meshTopology(a.mesh),meshTopology(c.mesh));assert(a.mesh.volume<b.mesh.volume);assert(a.mesh.faces.length>b.mesh.faces.length*2);assert.notEqual(a.mesh.faces.length,c.mesh.faces.length);assert(Math.abs(a.mesh.volume-c.mesh.volume)>.01);assert.match(b.note,/гладкий пилот/);
});
test('bevel auto hub: two independent radial threads from the lower free end',()=>{
 const p={...specimen(55),gearHubOD:0,gearScrewCount:2,gearScrewAngle:35,gearScrewOffset:3.2,gearBoreShape:4,gearBoreFlat:6.5},original=buildGearBevel(p),r=applyGearLock(p,original);assert.equal(meshTopology(r.mesh),meshTopology(original.mesh)-4);assert(r.mesh.volume<original.mesh.volume-25);assert.match(r.note,/2 × M3/);assert(radialPassageVertices(r.mesh,35,3.2,4.8,8.5).length>100);assert(radialPassageVertices(r.mesh,215,3.2,4.8,8.5).length>100);assert.equal(radialPassageVertices(r.mesh,125,3.2,4.8,8.5).length,0);
});
for(const kind of [51,52])test(`helical/herring hub pilot through shaft, kind ${kind}`,()=>{const p={...specimen(kind),gearScrewMode:1,gearScrewAngle:73,gearBoreShape:2,gearBoreAngle:17,gearScrewOffset:2.7};const a=buildGearsSpur(p),b=applyGearLock(p,a);assert.equal(meshTopology(b.mesh),meshTopology(a.mesh)-2);assert(b.mesh.volume<a.mesh.volume-5);});
test('disabled lock returns identical object; clear validation for malformed options',()=>{
 const p=specimen(),a=buildGearsSpur(p);assert.equal(applyGearLock({...p,gearScrewDiameter:0},a),a);
 const xs=[{gearHubH:0},{id:0},{gearScrewDiameter:9},{gearScrewOffset:.15},{gearScrewCount:5},{gearScrewDepth:10},{gearScrewPitch:0},{kind:54}];for(const patch of xs)assert.throws(()=>applyGearLock({...p,...patch},a),undefined,JSON.stringify(patch));
});
