import {test} from 'node:test';
import assert from 'node:assert/strict';
import {buildPrecision2} from '../src/geometry/extensions/precision2.ts';
import {defaults} from '../src/geometry/model.ts';
const base=defaults(0);
function valid(p,chi=0){
 const {mesh,wall}=buildPrecision2(p);assert.ok(mesh.volume>0);assert.ok(wall>.025);
 const edges=new Map(),orient=new Map();
 for(const f of mesh.faces){assert.equal(f.length,3);assert.equal(new Set(f).size,3);for(let i=0;i<3;i++){const a=f[i],b=f[(i+1)%3];assert.ok(mesh.vertices[a].every(Number.isFinite));const e=[Math.min(a,b),Math.max(a,b)].join(',');edges.set(e,(edges.get(e)||0)+1);orient.set(e,(orient.get(e)||0)+(a<b?1:-1));}}
 for(const [e,v] of edges){assert.equal(v,2,'edge count '+e);assert.equal(orient.get(e),0,'edge orientation '+e);}
 assert.equal(mesh.vertices.length-edges.size+mesh.faces.length,chi);assert.ok(Math.abs(Math.max(...mesh.vertices.map(v=>v[2]))-Math.min(...mesh.vertices.map(v=>v[2]))-p.height)<1e-4);
 return mesh;
}
for(const [d,od,h,b,t] of [[12,22,18,4,1.8],[20,35,25,6,2.8]])test('key seat '+d,()=>{
 const p={...base,kind:17,id:d,od,height:h,keyWidth:b,keyDepth:t,ch:0,ich:0};const m=valid(p);
 assert.ok(m.vertices.some(v=>Math.abs(v[0]-(d/2+t))<1e-5&&Math.abs(v[1]-b/2)<1e-5&&v[2]===0));
 assert.ok(m.vertices.some(v=>Math.abs(v[0]-(d/2+t))<1e-5&&Math.abs(v[1]+b/2)<1e-5&&v[2]===0));
 valid({...p,ch:.2,ich:.2,clearance:.1,outerOffset:.1});
});
for(const [d,D,B] of [[6,12.7,9],[10,19,14],[12,22.2,16]])test('WKM sphere '+d,()=>{
 const p={...base,kind:18,id:d,od:D,height:B,ch:0,ich:0};const m=valid(p);const maxR=Math.max(...m.vertices.map(([x,y])=>Math.hypot(x,y)));assert.ok(Math.abs(maxR-D/2)<1e-5);
 const e=Math.sqrt((D/2)**2-(B/2)**2);assert.ok(m.vertices.some(([x,y,z])=>z===0&&Math.abs(Math.hypot(x,y)-e)<1e-5));
 valid({...p,ch:.2,ich:.2,clearance:.1,outerOffset:.1});
});
for(const [od,t,h] of [[32,2,15],[57,3,30],[89,3.5,45]])test('elliptic cap '+od,()=>{
 for(const lead of [0,2,3])for(const c of [0,.2]){const p={...base,kind:21,od,tubeWall:t,height:h,lead,ch:c,ich:c};const m=valid(p,2);
 const poles=m.vertices.filter(v=>Math.hypot(v[0],v[1])<.000001).map(v=>v[2]).sort((a,b)=>a-b);assert.equal(poles.length,2);assert.ok(Math.abs(poles[1]-poles[0]-t)<1e-5);}
});
test('Ruland D bore d7',()=>{
 const p={...base,kind:24,id:7,od:19.1,height:9.7,flatDistance:6.5,ch:0,ich:0};const m=valid(p);
 const hole=m.vertices.filter(v=>v[2]===0&&Math.hypot(v[0],v[1])<4);assert.ok(Math.abs(Math.max(...hole.map(v=>v[0]))-3)<1e-5);assert.ok(Math.abs(Math.min(...hole.map(v=>v[0]))+3.5)<1e-5);
 valid({...p,ch:.3,ich:.3,clearance:.1,outerOffset:.2});
});
test('invalid precision2 geometry',()=>{
 assert.throws(()=>buildPrecision2({...base,kind:17,id:12,od:14,height:18,keyWidth:4,keyDepth:1.8}));
 assert.throws(()=>buildPrecision2({...base,kind:18,id:10,od:12,height:14}));
 assert.throws(()=>buildPrecision2({...base,kind:21,od:32,height:15,tubeWall:20,lead:0}));
 assert.throws(()=>buildPrecision2({...base,kind:24,id:7,od:19.1,height:9.7,flatDistance:8}));
});
