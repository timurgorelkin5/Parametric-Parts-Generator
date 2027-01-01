import test from 'node:test';
import assert from 'node:assert/strict';
import {buildFastenerHead,buildFastenerDrive} from '../src/geometry/extensions/fastener-drives.ts';
import {Manifold,meshFromManifold} from '../src/geometry/extensions/manifold.ts';
const BASE={segments:144,fastenerHeadShape:3,fastenerHeadD:0,fastenerHeadH:0,fastenerHeadAngle:0,fastenerHeadSides:6,fastenerHeadChamfer:.1,fastenerHeadFlangeD:0,fastenerHeadFlangeH:0,fastenerCountersinkAngle:90,fastenerKnurls:24,fastenerKnurlDepth:0,fastenerDrive:0,fastenerDriveWidth:0,fastenerDriveDepth:0,fastenerDriveAngle:0,fastenerDriveSlotWidth:0,fastenerDriveClearance:0,fastenerDrivePinD:0,fastenerDriveSplines:12,outerOffset:0,clearance:0};
const head=(p={},d=6,z=10)=>buildFastenerHead({...BASE,...p},z,d);
const drive=(p={},maxD=22,depth=5)=>buildFastenerDrive({...BASE,fastenerDrive:2,fastenerDriveWidth:5,fastenerDriveDepth:3,...p},10,depth,maxD);
const close=(a,b,tol=.015)=>assert.ok(Math.abs(a-b)<tol,`${a} ≠ ${b} ± ${tol}`);
const deg=x=>x*Math.PI/180;
function slice(s,z){const c=s.slice(z);try{return c.toPolygons().map(poly=>poly.map(p=>[p[0],p[1]]));}finally{c.delete();}}
function radial(poly,ang){const c=Math.cos(ang),s=Math.sin(ang);let best=0;for(const p of poly){for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],u=b[0]-a[0],v=b[1]-a[1],den=c*v-s*u;if(Math.abs(den)<1e-10)continue;const rr=(a[0]*v-a[1]*u)/den,t=(a[0]*s-a[1]*c)/den; // ray intersects a + t*(b-a), t sign from cross(a, ray)/cross(ray,edge)
 if(t>=-1e-6&&t<=1+1e-6&&rr>=0)best=Math.max(rr,best);}}return best;}
function inside(poly,x,y){let s=false;for(const p of poly){for(let i=0,j=p.length-1;i<p.length;j=i++){const [xi,yi]=p[i],[xj,yj]=p[j];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)s=!s;}}return s;}
function topology(s){assert.equal(s.status(),'NoError');assert.ok(s.volume()>0);const m=meshFromManifold(s),edges=new Map;assert.ok(m.vertices.every(v=>v.every(Number.isFinite)));for(const f of m.faces){const [a,b,c]=f.map(i=>m.vertices[i]),u=b.map((x,i)=>x-a[i]),v=c.map((x,i)=>x-a[i]);assert.ok(Math.hypot(u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0])>1e-14,'zero area');for(let j=0;j<3;j++){const a=f[j],b=f[(j+1)%3],k=a<b?`${a}:${b}`:`${b}:${a}`,e=edges.get(k)||[0,0];e[0]++;e[1]+=a<b?1:-1;edges.set(k,e);}}assert.ok([...edges.values()].every(e=>e[0]===2&&e[1]===0),'closed and consistently oriented');const parts=s.decompose();try{assert.equal(parts.length,1);}finally{parts.forEach(p=>p.delete());}}
function withSolid(s,fn){try{fn(s);}finally{s.delete();}}

test('133 legal combinations of 12 external heads and 12 real drives remain closed, single and outward-oriented',()=>{
 let count=0;for(let h=0;h<=11;h++)for(let d=0;d<=11;d++){if(h===10&&d!==0)continue;const v=head({fastenerHeadShape:h,fastenerHeadSides:5,fastenerHeadAngle:11,fastenerDrive:d,fastenerDriveAngle:9});try{topology(v.solid);const box=v.solid.boundingBox();close(box.min[2],10,1e-4);close(box.max[2],10+v.headHeight,1e-4);assert.ok(v.headDiameter>6);assert.ok(d===0?v.driveDepth===0:v.driveDepth>0);count++;}catch(e){throw Error(`head ${h}, drive ${d}: ${e.message}`,{cause:e});}finally{v.solid.delete();}}assert.equal(count,133);
});
test('regular pentagon/octagon and actual external bi-hex have correct sizes and corners',()=>{
 for(const n of [5,8]){const v=head({fastenerHeadShape:2,fastenerHeadSides:n,fastenerHeadD:10,fastenerHeadH:4,fastenerHeadChamfer:0,fastenerHeadAngle:17});try{const p=slice(v.solid,12),R=5/Math.cos(Math.PI/n);close(v.headAcrossFlats,10);close(v.headDiameter,R*2);for(let i=0;i<n;i++){close(radial(p,deg(17+i*360/n)),R);close(radial(p,deg(17+(i+.5)*360/n)),5);}}finally{v.solid.delete();}}
 const v=head({fastenerHeadShape:11,fastenerHeadD:10,fastenerHeadH:4,fastenerHeadChamfer:0});try{const p=slice(v.solid,12),R=5/Math.cos(deg(30));for(let i=0;i<12;i++){close(radial(p,deg(i*30)),R);close(radial(p,deg(i*30+15)),5/Math.cos(deg(15)));}assert.ok(radial(p,deg(15))<R-.3);}finally{v.solid.delete();}
 for(const d of [6,8,10,12]){const v=head({fastenerHeadShape:1,fastenerHeadD:d,fastenerHeadH:4,fastenerHeadChamfer:0},d);try{close(v.headAcrossFlats,d);topology(v.solid);}finally{v.solid.delete();}}
});
test('hex, square and triangle sockets use across flats/inscribed diameter, angle and exact wall offsets',()=>{
 for(const [style,n] of [[2,6],[6,4],[7,3]]){const w=3.5,ang=13,clear=.15;withSolid(drive({fastenerDrive:style,fastenerDriveWidth:w,fastenerDriveAngle:ang,fastenerDriveClearance:clear,clearance:.2}),s=>{const p=slice(s,8.5),ri=w/2+clear+.1,R=ri/Math.cos(Math.PI/n);for(let i=0;i<n;i++){close(radial(p,deg(ang+i*360/n)),R);close(radial(p,deg(ang+(i+.5)*360/n)),ri);}});}
});
test('6-lobe sockets have six smooth lobes with independent A/B and XZN has twelve actual triple-square corners',()=>{
 for(const [A,B] of [[5.6,4.05],[8.95,6.45],[6,3.8],[6,4.8]]){withSolid(drive({fastenerDrive:5,fastenerDriveWidth:A,fastenerDriveSlotWidth:B,fastenerDriveAngle:19}),s=>{const p=slice(s,8.5);for(let i=0;i<6;i++){close(radial(p,deg(19+i*60)),A/2,.006);close(radial(p,deg(19+i*60+30)),B/2,.006); // nonflat continuous tangent-arc variation within the sector
 const r1=radial(p,deg(19+i*60+10)),r2=radial(p,deg(19+i*60+20));assert.ok(r1>r2&&r1<A/2&&r2>B/2);}});}
 withSolid(drive({fastenerDrive:8,fastenerDriveWidth:8}),s=>{const p=slice(s,8.5),v=4*Math.cos(deg(45))/Math.cos(deg(30));for(let i=0;i<12;i++){close(radial(p,deg(i*30)),4);close(radial(p,deg(i*30+15)),v);}});
});
test('straight spline recess count and major/root diameters vary independently',()=>{
 for(const n of [5,7,12,16,24]){withSolid(drive({fastenerDrive:9,fastenerDriveWidth:8,fastenerDriveSlotWidth:5,fastenerDriveSplines:n,fastenerDriveAngle:-23}),s=>{const p=slice(s,8.5);for(let i=0;i<n;i++){close(radial(p,deg(-23+i*360/n)),4,.025);close(radial(p,deg(-23+(i+.5)*360/n)),2.5,.025);}});}
});
test('slot, tapered H-cross, Z-style shallow diagonal ribs, and three offset wings are distinct',()=>{
 withSolid(drive({fastenerDrive:1,fastenerDriveWidth:8,fastenerDriveSlotWidth:1.5,fastenerDriveAngle:30}),s=>{const p=slice(s,8.5);close(radial(p,deg(30)),4);close(radial(p,deg(120)),.75);});
 withSolid(drive({fastenerDrive:3,fastenerDriveWidth:8,fastenerDriveSlotWidth:2}),s=>{const bot=slice(s,7.1),top=slice(s,9.95);assert.ok(radial(top,0)>radial(bot,0)*1.8);close(radial(top,Math.PI/4),Math.sqrt(2)*1,.04);});
 withSolid(drive({fastenerDrive:4,fastenerDriveWidth:8,fastenerDriveSlotWidth:2}),s=>{const bot=slice(s,7.1),top=slice(s,9.95);assert.ok(radial(top,Math.PI/4)>3.4);assert.ok(radial(bot,Math.PI/4)<1.2);});
 withSolid(drive({fastenerDrive:11,fastenerDriveWidth:8,fastenerDriveSlotWidth:1.5}),s=>{const p=slice(s,9.95);let asym=false;for(let i=0;i<15;i++){const a=deg(i*3),r=radial(p,a),m=radial(p,-a);if(Math.abs(r-m)>.2)asym=true;close(r,radial(p,a+2*Math.PI/3),.02);}assert.ok(asym,'wing asymmetry');});
});
test('central security pin is solid and attached, and the spanner has two distinct holes rather than a slot',()=>{
 for(const style of [2,5,6,8,9]){const v=head({fastenerHeadShape:3,fastenerHeadD:14,fastenerHeadH:5,fastenerHeadChamfer:0,fastenerDrive:style,fastenerDriveWidth:6,fastenerDriveDepth:2,fastenerDrivePinD:1.5});try{const upper=slice(v.solid,14.5),below=slice(v.solid,12.9);assert.ok(inside(upper,0,0)&&inside(upper,.5,0));assert.ok(!inside(upper,1.3,0));assert.ok(inside(below,1.3,0));topology(v.solid);}finally{v.solid.delete();}}
 withSolid(drive({fastenerDrive:10,fastenerDriveWidth:8,fastenerDriveSlotWidth:2,fastenerDriveAngle:25}),s=>{const p=slice(s,8.5),a=deg(25);assert.equal(p.length,2);assert.ok(inside(p,3*Math.cos(a),3*Math.sin(a)));assert.ok(inside(p,-3*Math.cos(a),-3*Math.sin(a)));assert.ok(!inside(p,0,0));});
});
test('flange, conical countersink, raised dome, knurl depth and wing grip are actual geometry',()=>{
 const fl=head({fastenerHeadShape:8,fastenerHeadD:10,fastenerHeadH:6,fastenerHeadFlangeD:15,fastenerHeadFlangeH:1.5});try{close(radial(slice(fl.solid,11),0),7.5);close(radial(slice(fl.solid,13),0),5/Math.cos(deg(30)));close(fl.headDiameter,15);}finally{fl.solid.delete();}
 const cone=head({fastenerHeadShape:6,fastenerHeadD:12,fastenerHeadH:3,fastenerHeadChamfer:0,fastenerCountersinkAngle:90});try{close(radial(slice(cone.solid,11.5),0),4.5);close(radial(slice(cone.solid,12.8),0),5.8);}finally{cone.solid.delete();}
 const oval=head({fastenerHeadShape:7,fastenerHeadD:12,fastenerHeadH:5,fastenerHeadChamfer:0});try{close(radial(slice(oval.solid,11.5),0),4.5);assert.ok(radial(slice(oval.solid,14.8),0)<5);assert.ok(radial(slice(oval.solid,13.2),0)>5.9);}finally{oval.solid.delete();}
 const pan=head({fastenerHeadShape:5,fastenerHeadD:12,fastenerHeadH:4,fastenerHeadChamfer:0,fastenerDrive:3,fastenerDriveWidth:8.5,fastenerDriveDepth:2.1});try{topology(pan.solid);assert.ok(!inside(slice(pan.solid,13.8),3.7,0),'wide real cross in dome');}finally{pan.solid.delete();}
 for(const depth of [.35,.8]){const v=head({fastenerHeadShape:9,fastenerHeadD:14,fastenerHeadH:4,fastenerHeadChamfer:0,fastenerKnurls:12,fastenerKnurlDepth:depth});try{const p=slice(v.solid,12);for(let i=0;i<12;i++){close(radial(p,deg(i*30+15)),7-depth);close(radial(p,deg(i*30+5.4)),7);}}finally{v.solid.delete();}}
 const wing=head({fastenerHeadShape:10,fastenerHeadD:20,fastenerHeadH:6,fastenerHeadChamfer:.1});try{topology(wing.solid);const low=slice(wing.solid,11),high=slice(wing.solid,15.4);assert.ok(inside(low,0,0));assert.ok(!inside(high,0,0));assert.ok(inside(high,8,0)&&inside(high,-8,0));assert.ok(!inside(high,0,5));}finally{wing.solid.delete();}
});
test('blind recesses stay within available depth; slot cutter actually crosses the outer diameter',()=>{
 const v=head({fastenerHeadShape:3,fastenerHeadD:10,fastenerHeadH:6,fastenerHeadChamfer:0,fastenerDrive:2,fastenerDriveWidth:4,fastenerDriveDepth:2.4});try{assert.ok(inside(slice(v.solid,13.5),0,0));assert.ok(!inside(slice(v.solid,13.8),0,0));close(v.driveDepth,2.4);}finally{v.solid.delete();}
 const base=Manifold.cylinder(6,5,5,144).translate([0,0,4]),c=drive({fastenerDrive:1,fastenerDriveWidth:0,fastenerDriveDepth:2,fastenerDriveSlotWidth:1.4},10),s=base.subtract(c);try{topology(s);assert.ok(!inside(slice(s,9.5),4.8,0)&&inside(slice(s,7.5),4.8,0));}finally{s.delete();c.delete();base.delete();}
});
test('invalid incompatible values rejected rather than silently clipping or leaving disconnected material',()=>{
 assert.throws(()=>head({fastenerDrive:2,fastenerHeadD:8,fastenerHeadH:4,fastenerDriveWidth:9,fastenerDriveDepth:2}));
 assert.throws(()=>head({fastenerDrive:2,fastenerHeadH:2,fastenerDriveWidth:2,fastenerDriveDepth:3}));
 assert.throws(()=>head({fastenerHeadShape:10,fastenerDrive:2}));
 assert.throws(()=>head({fastenerHeadShape:6,fastenerHeadD:15,fastenerHeadH:2,fastenerHeadChamfer:0}));
 assert.throws(()=>head({fastenerHeadShape:8,fastenerHeadD:12,fastenerHeadFlangeD:10}));
 assert.throws(()=>head({fastenerHeadShape:9,fastenerHeadD:10,fastenerKnurlDepth:3}));
 assert.throws(()=>drive({fastenerDrive:5,fastenerDriveWidth:6,fastenerDriveSlotWidth:1}));
 assert.throws(()=>drive({fastenerDrive:10,fastenerDriveWidth:6,fastenerDriveSlotWidth:4}));
 assert.throws(()=>drive({fastenerDrive:1,fastenerDrivePinD:1}));
 assert.throws(()=>drive({fastenerDrive:2,fastenerDrivePinD:5}));
 assert.equal(buildFastenerDrive({...BASE,fastenerDrive:0},10,0,0),null);
});
