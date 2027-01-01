import {test} from 'node:test';
import assert from 'node:assert/strict';
import { buildPrecision } from '../src/geometry/extensions/precision.ts';
import { defaults } from '../src/geometry/model.ts';
function valid(p){
 const {mesh,wall}=buildPrecision(p);assert.ok(mesh.volume>0);assert.ok(wall>.025);
 const edges=new Map();const oriented=new Map();
 for(const f of mesh.faces){assert.equal(f.length,3);assert.equal(new Set(f).size,3);for(let i=0;i<3;i++){const a=f[i],b=f[(i+1)%3];assert.ok(mesh.vertices[a].every(Number.isFinite));const key=[Math.min(a,b),Math.max(a,b)].join(',');edges.set(key,(edges.get(key)||0)+1);oriented.set(key,(oriented.get(key)||0)+(a<b?1:-1));}}
 for(const [e,v] of edges){assert.equal(v,2,'edge count '+e);assert.equal(oriented.get(e),0,'edge orientation '+e);}
 assert.equal(Math.max(...mesh.vertices.map(v=>v[2]))-Math.min(...mesh.vertices.map(v=>v[2])),Math.fround(p.height));
 return mesh;
}
const base=defaults(0);
for(const [id,od,height,e] of [[6,12,9.9,2],[8,14,9.9,2],[10,16,11.9,2],[12,18,13.9,2],[16,25,17.9,3]])test('eccentric bushing '+id,()=>{
 for(const c of [0,.2])valid({...base,kind:8,id,od,height,eccentricity:e,ch:c,ich:c,clearance:.05,outerOffset:.1});
 const p={...base,kind:8,id,od,height,eccentricity:e,ch:0,ich:0};const mesh=valid(p);const expected=Math.PI/4*(od*od-id*id)*height;assert.ok(Math.abs(mesh.volume/expected-1)<.001);
});
for(const [id,od,h,pcd,b,cnt] of [[15,90,12,60,14,4],[19,95,12,65,14,4],[30,120,14,90,12,8]])test('bolt flange '+id,()=>{
 for(const c of [0,.3,1])valid({...base,kind:10,id,od,height:h,pcd,boltDiameter:b,holes:cnt,ch:c,ich:c});
 const mesh=valid({...base,kind:10,id,od,height:h,pcd,boltDiameter:b,holes:cnt,ch:0,ich:0});const expected=Math.PI/4*(od**2-id**2-cnt*b**2)*h;assert.ok(Math.abs(mesh.volume/expected-1)<.001);assert.equal(mesh.vertices.length-mesh.faces.length/2,-cnt*2,'Euler characteristic for flange through holes');
});
for(const [z,d,D,b,od] of [[6,11,14,3,22],[6,13,16,3.5,26],[8,36,42,7,60]])test('splined bushing '+d,()=>{
 const p={...base,kind:11,id:d,od,height:20,splineMajor:D,splineWidth:b,splineCount:z,ch:0,ich:0};
 for(const c of [0,.3,.5])valid({...p,ch:c,ich:c});
 const mesh=valid(p);const v=mesh.vertices.filter(q=>q[2]===0&&Math.hypot(q[0],q[1])<od/2-.01);
 assert.ok(v.some(([x,y])=>Math.abs(y-b/2)<.00001&&x>0&&Math.abs(Math.hypot(x,y)-d/2)<.0001));
 assert.ok(v.some(([x,y])=>Math.abs(y-b/2)<.00001&&x>0&&Math.abs(Math.hypot(x,y)-D/2)<.0001));
});
test('invalid precision profiles',()=>{
 assert.throws(()=>buildPrecision({...base,kind:8,id:10,od:12,height:10,eccentricity:2}));
 assert.throws(()=>buildPrecision({...base,kind:10,id:10,od:60,height:10,pcd:45,boltDiameter:12.5,holes:16}));
 assert.throws(()=>buildPrecision({...base,kind:11,id:11,splineMajor:14,od:20,height:10,splineWidth:8,splineCount:6}));
});
