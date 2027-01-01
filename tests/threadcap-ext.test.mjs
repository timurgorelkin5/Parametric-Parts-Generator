import {test} from 'node:test';
import assert from 'node:assert/strict';
import { buildThreadCap } from '../src/geometry/extensions/threadcap.ts';
import {defaults} from '../src/geometry/model.ts';
const base=defaults(0);
function near(a,b,tol=1e-4){return Math.abs(a-b)<tol}
function meshValid(p){
 const {mesh,wall}=buildThreadCap(p);assert.ok(mesh.volume>0);assert.ok(wall>.025);
 const edges=new Map(),orient=new Map();let min=Infinity,max=-Infinity;
 for(const v of mesh.vertices){assert.ok(v.every(Number.isFinite));min=Math.min(min,v[2]);max=Math.max(max,v[2]);}
 for(const f of mesh.faces){assert.equal(f.length,3);assert.equal(new Set(f).size,3);for(let i=0;i<3;i++){const a=f[i],b=f[(i+1)%3];const e=[Math.min(a,b),Math.max(a,b)].join(',');edges.set(e,(edges.get(e)||0)+1);orient.set(e,(orient.get(e)||0)+(a<b?1:-1));}}
 for(const [e,v] of edges){assert.equal(v,2,'edge count '+e);assert.equal(orient.get(e),0,'edge orientation '+e);}
 assert.equal(mesh.vertices.length-edges.size+mesh.faces.length,2,'closed topology chi=2');assert.ok(near(min,0));assert.ok(near(max,p.height));
 return mesh;
}
for(const [d,pitch,L,S,b] of [[20.955,25.4/14,19,27,15],[26.441,25.4/14,22,32,18],[33.249,25.4/11,24,41,20]])test('GOST blind cap '+d,()=>{
 const p={...base,kind:29,threadD:d,pitch,threadDepth:0,threadType:1,height:L,grip:S,gripHex:true,blindDepth:b,innerThreadLen:b-1,threadLen:b-1,ch:.2,ich:.2};
 const m=meshValid(p);const poles=m.vertices.filter(v=>v[0]===0&&v[1]===0).map(v=>v[2]).sort((a,b)=>a-b);assert.equal(poles.length,2);assert.ok(near(poles[0],0));assert.ok(near(poles[1],L-b));
 const samples=m.vertices.filter(v=>near(v[2],L-p.innerThreadLen+(p.innerThreadLen-p.ich)*.5,.04)&&Math.hypot(v[0],v[1])<d/2+.1);assert.ok(samples.length>0); // threads have nonconstant radial coordinate
 const radii=samples.map(v=>Math.hypot(v[0],v[1]));assert.ok(Math.max(...radii)-Math.min(...radii)>.5);
});
for(const [d,pitch,L,S,H] of [[20.955,25.4/14,26,14,7],[26.441,25.4/14,32,17,9],[33.249,25.4/11,36,19,10]])test('GOST solid plug '+d,()=>{
 const p={...base,kind:30,threadD:d,pitch,threadDepth:0,threadType:1,height:L,grip:S,gripHex:true,threadLen:L-H,ch:.2,ich:.2};const m=meshValid(p);
 const poles=m.vertices.filter(v=>v[0]===0&&v[1]===0).map(v=>v[2]).sort((a,b)=>a-b);assert.equal(poles.length,2);assert.ok(near(poles[0],0));assert.ok(near(poles[1],L));
 const head=m.vertices.filter(v=>near(v[2],L-.2,.001));assert.ok(near(Math.max(...head.map(v=>v[0]))-Math.min(...head.map(v=>v[0])),S));
});
test('manual pitch and depth, left-hand, cylindrical exterior',()=>{
 const p={...base,threadD:15,pitch:2,threadType:0,threadDepth:.5,left:true,height:24,od:24,gripHex:false,threadLen:14,innerThreadLen:8,blindDepth:10,clearance:.2,outerOffset:.1,ch:.3,ich:.2};
 const c=meshValid({...p,kind:29});const v=meshValid({...p,kind:30});
 const x=c.vertices.filter(q=>near(q[2],18,.08)&&Math.hypot(q[0],q[1])<8);const rr=x.map(q=>Math.hypot(q[0],q[1]));assert.ok(near(Math.max(...rr)-Math.min(...rr),.5,.03));
 assert.ok(v.volume>0);
 meshValid({...p,kind:30,gripHex:true,grip:13,ch:0,ich:0}); // square corners straddle threaded diameter: safe positive-height shoulder
 meshValid({...p,kind:30,gripHex:false,od:14.7,ch:0,ich:0}); // equal/matching circular radius, no zero-area transition
});
test('reject invalid blind floor, over-depth and length',()=>{
 assert.throws(()=>buildThreadCap({...base,kind:29,height:10,blindDepth:10,grip:30,gripHex:true,threadD:20}));
 assert.throws(()=>buildThreadCap({...base,kind:29,height:15,blindDepth:10,innerThreadLen:11,grip:30,gripHex:true,threadD:20}));
 assert.throws(()=>buildThreadCap({...base,kind:30,height:10,threadLen:11,grip:14,threadD:20}));
 assert.throws(()=>buildThreadCap({...base,kind:30,height:30,threadLen:15,grip:14,threadD:20,threadDepth:11}));
});
