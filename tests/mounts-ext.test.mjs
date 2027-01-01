import {test} from 'node:test';
import assert from 'node:assert/strict';
import {defaults} from '../src/geometry/model.ts';
import {buildMounts} from '../src/geometry/extensions/mounts.ts';
import {Manifold,toManifold} from '../src/geometry/extensions/manifold.ts';
import {geometryExtended,extensionBuilders} from '../src/geometry/extensions/extended.ts';
const nominal={
 37:{rectLength:18,rectWidth:12,height:9,tieWidth:6,tieThickness:1.5,boltDiameter:4.5,ch:.35},
 38:{id:11,strapWidth:10,strapThickness:1.2,splitGap:1,boltDiameter:4.2,mountOffset:7.5,armWidth:10,bendRadius:1,ch:.3},
 43:{rectWidth:18,rectLength:18,height:18,armThickness:3,strapThickness:2,holes:1,boltDiameter:4.5,slotWidth2:7,boltSpacing:20,mountOffset:11.2,ch:.2},
 44:{rectWidth:52,rectLength:107,height:9.6,railWidth:35,railLip:1.5,strapThickness:2,armThickness:3,boltDiameter:4.5,boltSpacing:60,mountOffset:10,ch:.3,mountHoleShape:0}
};
const setup=(k,x={})=>({...defaults(0),kind:k,...nominal[k],...x});
const almost=(a,b)=>assert.ok(Math.abs(a-b)<.00015,`${a} != ${b}`);
const size=(mesh)=>[0,1,2].map(a=>Math.max(...mesh.vertices.map(v=>v[a]))-Math.min(...mesh.vertices.map(v=>v[a])));
const probe=(s,x,y,z,dx,dy,dz,filled=false)=>{const a=Manifold.cube([dx,dy,dz],true),b=a.translate([x,y,z]),c=Manifold.intersection(s,b);
 try{if(filled)assert.ok(c.volume()>.99*dx*dy*dz,'expected solid');else assert.ok(c.isEmpty(),'expected unbroken void');}finally{c.delete();b.delete();a.delete();}};
function shape(k,fn){const {mesh,wall}=buildMounts(setup(k)),s=toManifold(mesh),parts=s.decompose();
 try{assert.equal(parts.length,1);assert.equal(s.status(),'NoError');assert.ok(s.volume()>0&&wall>0);fn(s,mesh);}finally{parts.forEach(p=>p.delete());s.delete();}}
test('37: nominal KR6G5 envelope, tie path, recessed screw seat and through-bore',()=>{
 shape(37,(s,m)=>{size(m).forEach((a,i)=>almost(a,[18,12,9][i]));probe(s,0,0,3.8,20,5.98,.65);probe(s,0,0,4,.5,.5,10);probe(s,0,2.8,2.07,.2,.2,.2,true);probe(s,0,2.8,2.55,.2,.2,.2);});
});
test('38: true split P-clip with open cylindrical bundle space, paired lugs and coaxial eyes',()=>{
 shape(38,(s)=>{const R=6.1;probe(s,0,0,0,5,5,16);probe(s,13,-4.8,0,.2,9,.2);probe(s,13,-5,3.2,.25,.8,.25);probe(s,13,-6.1,3.2,.25,.8,.25,true);probe(s,13,-3.9,3.2,.25,.8,.25,true);probe(s,0,R,0,.2,.2,8,true);});
});
test('43: Bosch drawing 20/20: right-angle 18 mm body, twin webs, 4.5 x 7 through slots centred at 11.2',()=>{
 shape(43,(s,m)=>{size(m).forEach((a,i)=>almost(a,[18,18,18][i]));probe(s,0,11.2,1.5,3.8,6.6,4);probe(s,0,1.5,11.2,3.8,4,6.6);probe(s,0,6,6,.4,.4,.4);probe(s,8,6,6,.4,.4,.4,true);});
});
test('43: Bosch 20/40, second pair of slots at pitch 20; pitch independently changes second row only',()=>{
 const p=setup(43,{rectLength:38,height:38,holes:2}),first=buildMounts(p).mesh,shift=buildMounts({...p,boltSpacing:18}).mesh;
 for(const [m,v] of [[first,31.2],[shift,29.2]]){const s=toManifold(m);try{for(const pos of [11.2,v]){probe(s,0,pos,1.5,3.8,6.6,4);probe(s,0,1.5,pos,3.8,4,6.6);}}finally{s.delete();}}
 assert.notDeepEqual(first,shift);
});
test('44: open rail cavity and negative-angle undercut are real, four mounting holes penetrate plate',()=>{
 shape(44,(s,m)=>{size(m).forEach((a,i)=>almost(a,[52,107,9.6][i]));for(const x of [-16,16])for(const y of [-30,30])probe(s,x,y,8,2,2,4.2);probe(s,0,0,3,30,31,2);probe(s,1,16.9,.85,.25,.2,.25,true);probe(s,1,16.9,3.2,.25,.2,.25);probe(s,0,-18.5,3.2,.2,.3,.2);probe(s,14,-18.5,3.2,.2,.3,.2,true);});
});
const variants={
 37:{rectLength:20,rectWidth:14,height:10,tieWidth:7,tieThickness:1.8,boltDiameter:5,ch:.6,clearance:.15,outerOffset:.1},
 38:{id:14,strapWidth:11,strapThickness:1.6,bendRadius:1.3,splitGap:1.2,boltDiameter:4.5,mountOffset:9,armWidth:14,ch:.7,clearance:.15,outerOffset:.1},
 43:{rectWidth:24,rectLength:44,height:47,armThickness:4.5,strapThickness:2.3,boltDiameter:5.1,slotWidth2:8,mountOffset:10.1,ch:.5,clearance:.15,outerOffset:.1},
 44:{rectWidth:56,rectLength:99,height:11,railWidth:38,railLip:2,strapThickness:2.4,armThickness:3.2,boltDiameter:5,boltSpacing:64,mountOffset:12,ch:.5,mountHoleShape:1,clearance:.15,outerOffset:.1}
};
for(const [k0,vs] of Object.entries(variants)){const k=+k0;
 test(k+': all physical controls independently change the mesh, including at the UI transform/export gateway',()=>{
  const existing=extensionBuilders[k];extensionBuilders[k]=buildMounts;
  try{const orig=geometryExtended(setup(k),[256,256,256]);for(const [key,val] of Object.entries(vs)){
    const compare=geometryExtended(setup(k,{[key]:val}),[256,256,256]);assert.notDeepEqual(compare.mesh,orig.mesh,'no effect: '+key);}
    const mirror=geometryExtended(setup(k,{mirror:true,segments:288}),[256,256,256]);assert.ok(mirror.mesh.volume>0);
  }finally{if(existing)extensionBuilders[k]=existing;else delete extensionBuilders[k];}
 });}
test('reject invalid mount dimensions before returning exportable geometry',()=>{
 const bad=[[37,{tieWidth:14}],[37,{boltDiameter:13}],[38,{splitGap:12}],[38,{armWidth:3}],[43,{holes:2}],[43,{strapThickness:10}],[44,{railWidth:120}],[44,{boltSpacing:35}],[44,{railLip:20}]];
 for(const [k,v]of bad)assert.throws(()=>buildMounts(setup(k,v)),undefined,JSON.stringify([k,v]));
});
