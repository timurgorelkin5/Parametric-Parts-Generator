import type {ExtensionParams,ExtensionResult} from './types.ts';
import type {Mesh} from '../model.ts';
import type {Manifold as Solid} from 'manifold-3d';
import {Manifold,toManifold,meshFromManifold} from './manifold.ts';

type XY=[number,number];
type Keep=(s:Solid)=>Solid;
const TAU=2*Math.PI;
const fail=(s:string):never=>{throw Error(s);};
const point=(r:number,a:number):XY=>[r*Math.cos(a),r*Math.sin(a)];
function arc(r:number,a:number,b:number,n:number):XY[]{
 return Array.from({length:n+1},(_,i)=>point(r,a+(b-a)*i/n));
}
// Each sector is a genuine annular jaw, with independent strict angular clearance.
function sector(r:number,R:number,a:number,half:number,n:number,gap:number):XY[]{
 // Bound chord sagitta below 1/4 of the real radial clearance. Even very
 // large diameters at low display tessellation retain separated geometry.
 const safeAngle=Math.acos(Math.max(-1,1-gap/(4*R)));
 const steps=Math.max(2,Math.ceil(n*2*half/TAU),Math.ceil(half/safeAngle));
 return [...arc(R,a-half,a+half,steps),...arc(r,a+half,a-half,steps)];
}
function loft(rows:{z:number;radius:number;flat?:number}[],n:number):Mesh{
 const vertices:number[][]=[],faces:number[][]=[];
 for(const {z,radius:r,flat} of rows){
  const closed=flat===undefined;
  const a=closed?0:Math.acos(flat!/r),end=TAU-a;
  const poly=closed?Array.from({length:n},(_,i)=>point(r,TAU*i/n)):Array.from({length:n},(_,i)=>point(r,a+(end-a)*i/(n-1)));
  for(const [x,y] of poly)vertices.push([Math.fround(x),Math.fround(y),Math.fround(z)]);
 }
 for(let k=0;k<rows.length-1;k++)for(let j=0;j<n;j++){
  const a=k*n+j,b=k*n+(j+1)%n;faces.push([a,b,b+n],[a,b+n,a+n]);
 }
 for(const top of [false,true]){
  const i=top?(rows.length-1)*n:0,c=vertices.length;vertices.push([0,0,Math.fround(top?rows.at(-1)!.z:rows[0].z)]);
  for(let j=0;j<n;j++){
   const a=i+j,b=i+(j+1)%n;faces.push(top?[c,a,b]:[c,b,a]);
  }
 }
 let volume=0;for(const [a,b,c] of faces){
  const u=vertices[a],v=vertices[b],w=vertices[c];
  volume+=(u[0]*(v[1]*w[2]-v[2]*w[1])+u[1]*(v[2]*w[0]-v[0]*w[2])+u[2]*(v[0]*w[1]-v[1]*w[0]))/6;
 }
 return {vertices,faces,volume};
}
const moved=(keep:Keep,s:Solid,z:number)=>keep(s.translate([0,0,z]));
function combine(meshes:Mesh[]):Mesh {
 const vertices:number[][]=[],faces:number[][]=[];let volume=0;
 for(const mesh of meshes){const offset=vertices.length;vertices.push(...mesh.vertices);for(const f of mesh.faces)faces.push(f.map(i=>i+offset));volume+=mesh.volume;}
 return {vertices,faces,volume};
}
type JawParams=ExtensionParams & {
 jawBoreA?:number;jawBoreB?:number;jawFlatA?:number;
 jawKeyWidthA?:number;jawKeyDepthA?:number;jawKeyWidthB?:number;jawKeyDepthB?:number;
 jawScrewDiameterA?:number;jawScrewDiameterB?:number;jawScrewCountA?:number;jawScrewCountB?:number;
 jawScrewAngleA?:number;jawScrewAngleB?:number;jawScrewOffsetA?:number;jawScrewOffsetB?:number;
 jawScrewPitchA?:number;jawScrewPitchB?:number;jawScrewDepthA?:number;jawScrewDepthB?:number;
 jawScrewModeA?:number;jawScrewModeB?:number;
};
type HubSettings={r:number;mode:number;flat:number;keyW:number;keyD:number;screwD:number;screwN:number;
 screwAngle:number;screwZ:number;pitch:number;threadDepth:number;screwMode:number};

/** A sampled, metric-form 60° internal screw thread. The cutter is an
 * outward-oriented SOLID whose boundary describes the actual helical
 * groove to subtract. Flat root and crown and runout are deliberately
 * simplified; diameter, pitch and radial depth are independently editable.
 * The cutting axis moves radially into the shaft bore after transformation.
 */
function radialThread(from:number,to:number,major:number,depth:number,pitch:number,n:number):Mesh{
 const vertices:number[][]=[],faces:number[][]=[];
 const turns=(to-from)/pitch,steps=Math.max(8,Math.ceil(turns*25));
 if(steps>1800)fail('Слишком много витков радиальной резьбы; увеличьте её шаг.');
 for(let j=0;j<=steps;j++){
  const z=from+(to-from)*j/steps;
  // Circular full-diameter entry and exit, blending solely over the ends
  // of the solid cutter (outside the actual wall of the hub).
  const fade=Math.min(1,(z-from)/(.35*pitch),(to-z)/(.35*pitch));
  for(let i=0;i<n;i++){
   const a=TAU*i/n,phase=z/pitch-a/TAU+.013;
   const wave=Math.abs(((phase+.5)%1+1)%1-.5);
   const form=Math.min(1,Math.max(0,(wave-.125)/(.5-.0625-.125)));
   const r=major-depth*fade*form;
   vertices.push([Math.fround(r*Math.cos(a)),Math.fround(r*Math.sin(a)),Math.fround(z)]);
  }
 }
 for(let j=0;j<steps;j++)for(let i=0;i<n;i++){
  const a=j*n+i,b=j*n+(i+1)%n;faces.push([a,b,b+n],[a,b+n,a+n]);
 }
 for(const upper of [false,true]){
  const offset=upper?steps*n:0,c=vertices.length;vertices.push([0,0,Math.fround(upper?to:from)]);
  for(let i=0;i<n;i++){
   const a=offset+i,b=offset+(i+1)%n;faces.push(upper?[c,a,b]:[c,b,a]);
  }
 }
 let volume=0;for(const [a,b,c] of faces){
  const u=vertices[a],v=vertices[b],w=vertices[c];
  volume+=(u[0]*(v[1]*w[2]-v[2]*w[1])+u[1]*(v[2]*w[0]-v[0]*w[2])+u[2]*(v[0]*w[1]-v[1]*w[0]))/6;
 }
 return {vertices,faces,volume};
}
function settings(p:JawParams,r:number,side:'A'|'B',b:number):HubSettings{
 const A=side==='A',mode=A?(p.jawBoreA??0):(p.jawBoreB??1);
 const flat=((A?(p.jawFlatA??p.id*.9):p.flatDistance)+p.clearance)-r;
 const keyW=(A?(p.jawKeyWidthA??2):(p.jawKeyWidthB??2))+p.clearance,
       keyD=A?(p.jawKeyDepthA??1):(p.jawKeyDepthB??.8);
 const sd=A?(p.jawScrewDiameterA??0):(p.jawScrewDiameterB??0);
 const screwD=sd===0?0:sd+p.clearance;
 const screwN=A?(p.jawScrewCountA??1):(p.jawScrewCountB??1);
 const screwAngle=A?(p.jawScrewAngleA??90):(p.jawScrewAngleB??90);
 const requestedZ=A?(p.jawScrewOffsetA??0):(p.jawScrewOffsetB??0);
 const screwZ=requestedZ===0?b/2:requestedZ;
 const screwMode=A?(p.jawScrewModeA??0):(p.jawScrewModeB??0);
 const pitch=A?(p.jawScrewPitchA??.5):(p.jawScrewPitchB??.5),
       td=A?(p.jawScrewDepthA??0):(p.jawScrewDepthB??0);
 const threadDepth=td===0?.541266*pitch:td;
 if(![mode,flat,keyW,keyD,sd,screwD,screwN,screwAngle,requestedZ,pitch,td,screwMode].every(Number.isFinite)||
    ![0,1,2].includes(mode)||sd<0||screwD<0||requestedZ<0)fail('Проверьте тип фиксации, отверстие под гужон и параметры ступицы '+side+'.');
 if(mode===1&&flat<=.025)fail('Лыска D-отверстия на стороне '+side+' слишком глубока.');
 if(mode===2&&(keyW<=.05||keyW>=2*r-.05||keyD<=.025))fail('Шпоночный паз '+side+': ширина должна быть меньше диаметра отверстия, глубина положительна.');
 if(sd>0&&(screwD<=.1||pitch<.2||pitch>10||threadDepth<=0||screwD/2-threadDepth<=.025||
    !Number.isInteger(screwN)||screwN<1||screwN>3||![0,1].includes(screwMode)))
   fail('Проверьте диаметр, шаг, глубину резьбы и число гужонов стороны '+side+'.');
 return {r,mode,flat,keyW,keyD,screwD,screwN,screwAngle,screwZ,pitch,threadDepth,screwMode};
}
function boreMin(q:HubSettings){return q.mode===1?Math.min(q.r,q.flat):q.r;}
function boreMax(q:HubSettings){return q.mode===2?Math.hypot(q.r+q.keyD,q.keyW/2):q.r;}

/** Editable dimensional analogue of Ruland MJC19 + JD12/19 jaw coupling.
 * Source: https://www.ruland.com/mjc19-8-a-jd12-19-92y-mjc19-6-5-5d-a.html
 * Round, D and keyway shafts with independent radial screw channels are
 * user-defined alternatives, not supplier-certified load-bearing geometry.
 */
export function buildJaw(p:JawParams):ExtensionResult{
 const R=(p.od+p.outerOffset)/2,h=p.height,r1=(p.id+p.clearance)/2,r2=(p.id2+p.clearance)/2,
  n=p.segments,count=p.jawCount,d=p.jawDepth,g=p.jawGap,w=p.tubeWall,c=p.ch,ci=p.ich;
 if(![R,h,r1,r2,n,count,d,g,w,c,ci,p.couplingSide].every(Number.isFinite)||
    R<=0||R>250||h<=.1||h>700||r1<=.025||r2<=.025||d<=.1||g<.025||w<=.025||c<0||ci<0||
    !Number.isInteger(count)||count<2||count>6||![72,96,144,192,288].includes(n)||
    ![0,1,2,3,4].includes(p.couplingSide))fail('Проверьте размеры муфты, число кулачков и зазор.');
 const b=(h-d-2*g)/2,jr=R-w,core=jr-g,spR=R;
 if(b<=.1||c>=b||2*ci>=b||g>=d/2||core<=.1||spR<=core)
   fail('Кулачки или фаски не помещаются между торцами.');
 const pitch=Math.PI/count,jawHalf=pitch/3,delta=Math.asin(g/core),spHalf=pitch/2-jawHalf-delta;
 if(!Number.isFinite(spHalf)||spHalf<=.02)fail('Зазор слишком большой для выбранного количества кулачков.');
 const QA=settings(p,r1,'A',b),QB=settings(p,r2,'B',b),rmax=Math.max(boreMax(QA),boreMax(QB));
 let wall=Math.min(R-c-rmax-ci,jr-rmax-ci,w,b,core,2*jr*Math.sin(jawHalf),2*core*Math.sin(spHalf));
 if(wall<=.025)fail('Слишком тонкая стенка муфты; уменьшите отверстия или увеличьте диаметр.');
 for(const [q,side] of [[QA,'A'],[QB,'B']] as const){
  if(q.screwD===0)continue;
  const rr=q.screwD/2-(q.screwMode===1?q.threadDepth:0),sz=q.screwZ;
  // Keep the entire circular screw channel on the cylindrical hub, not
  // breaking into an end face, bore chamfer, jaw or flexible insert.
  const margin=Math.min(sz-rr-Math.max(c,ci),b-sz-rr-ci,
    boreMin(q)-rr,R-c-boreMax(q)-1.25*q.pitch,
    q.screwN===1?Infinity:boreMin(q)*Math.sin(Math.PI/q.screwN)-rr);
  if(margin<=.025)fail('Резьба гужона стороны '+side+' выходит за пределы ступицы, пересекает соседнее отверстие или не имеет достаточной длины.');
  wall=Math.min(wall,margin);
 }
 const all:Solid[]=[];
 const keep:Keep=s=>{all.push(s);return s;};
 try{
  const eps=Math.min(.05,b/4,core/4,w/4);
  function hub(q:HubSettings){
   const {r,flat}=q;
   const outer=c>1e-6?[{z:0,radius:R-c},{z:c,radius:R},{z:b,radius:R}]:[{z:0,radius:R},{z:b,radius:R}];
   const barrel=keep(toManifold(loft(outer,n)));
   const jaws:Solid[]=[];
   for(let j=0;j<count;j++){
    // The overlap below the base cap makes each hub a single connected shell.
    const rib=sector(jr,R,j*2*pitch,jawHalf,n,g);
    jaws.push(moved(keep,keep(Manifold.extrude([rib],d+eps)),b-eps));
   }
   const body=keep(Manifold.union([barrel,...jaws]));
   const D=q.mode===1&&flat<r-.00001;
   const bore=(z:number,add:number)=>({z,radius:r+add,flat:D?flat+add:undefined});
   const rows=ci>1e-6?[bore(-1,ci+1),bore(0,ci),bore(ci,0),bore(b-ci,0),bore(b,ci),bore(b+d+1,ci)]:[bore(-1,0),bore(b+d+1,0)];
   const cutter=keep(toManifold(loft(rows,n)));
   let result=keep(body.subtract(cutter));
   if(q.mode===2){
    // True rectangular longitudinal slot. Its extension into the bore
    // guarantees that the notch is part of the one through opening.
    const a=q.keyW/2,x=r+q.keyD;
    const slot=keep(Manifold.extrude([[[0,-a],[x,-a],[x,a],[0,a]]],b+d+2));
    result=keep(result.subtract(moved(keep,slot,-1)));
   }
   if(q.screwD>0){
    // Start/finish beyond the wall. The shaft lies on the radial screw
    // axis, so after subtracting the helix it will accept a set screw.
    const sr=q.screwD/2,start=Math.max(0,boreMin(q)-sr-q.pitch),end=R+q.pitch+sr;
    const cutterLocal=q.screwMode===0?keep(toManifold(radialThread(start,end,sr,q.threadDepth,q.pitch,Math.min(n,72))))
      :moved(keep,keep(Manifold.cylinder(end-start,sr-q.threadDepth,sr-q.threadDepth,Math.min(n,72))),start);
    const radial=keep(cutterLocal.rotate([0,90,0]));
    for(let i=0;i<q.screwN;i++){
     const angle=q.screwAngle+360*i/q.screwN;
     const oriented=keep(radial.rotate([0,0,angle]));
     const atHeight=keep(oriented.translate([0,0,q.screwZ]));
     result=keep(result.subtract(atHeight));
    }
   }
   return result;
  }
  function spider(){
   const base=keep(Manifold.cylinder(d,core,core,n));
   const fins:Solid[]=[];
   for(let j=0;j<2*count;j++){
    const rib=sector(core-eps,spR,(j+.5)*pitch,spHalf,n,g);
    fins.push(keep(Manifold.extrude([rib],d)));
   }
   return keep(Manifold.union([base,...fins]));
  }
  // Alternate hub jaws by half a pitch in the assembly, or give all
  // three elements flat bottoms and a real XY gap on the build plate.
  // Avoid constructing other solids in single-piece export mode.
  let selected:Mesh[];
  if(p.couplingSide===1)selected=[meshFromManifold(hub(QA))];
  else if(p.couplingSide===2)selected=[meshFromManifold(hub(QB))];
  else if(p.couplingSide===3)selected=[meshFromManifold(spider())];
  else{
   const a=hub(QA),localB=hub(QB),s=spider();
   if(p.couplingSide===4){
    const shift=2*R+Math.max(.5,p.gap);
    selected=[meshFromManifold(keep(a.translate([-shift,0,0]))),meshFromManifold(keep(localB.translate([shift,0,0]))),meshFromManifold(s)];
   }else{
    const inverted=keep(localB.rotate([180,0,0])),turned=keep(inverted.rotate([0,0,180/count]));
    const upper=moved(keep,turned,h),insert=moved(keep,s,b+g);
    selected=[meshFromManifold(a),meshFromManifold(upper),meshFromManifold(insert)];
   }
  }
  return {mesh:combine(selected),wall,note:'Муфта типа Ruland MJC19 с эластомерной звездой JD12/19: три отдельных тела, согласованные межкулачковые зазоры, упрощённые кулачки. Независимые круглые, D-образные и шпоночные отверстия; радиальные каналы с реальной упрощённой метрической резьбой для гужонов либо гладкие цилиндрические отверстия под нарезку. Металлические винты не моделируются. Выбирайте каждую деталь отдельно: для звезды — гибкий материал. Для макетов и проверки посадки; не для силовых передач.'};
 }finally{for(const solid of Array.from(new Set(all)).reverse())solid.delete();}
}
