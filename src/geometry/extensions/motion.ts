import type {ExtensionParams, ExtensionResult} from './types.ts';
import type {Mesh} from '../model.ts';
import type {Manifold as Solid} from 'manifold-3d';
import {Manifold, toManifold, meshFromManifold} from './manifold.ts';

type Row=[number,number,number?]; // radius, height, normalised tooth-depth multiplier
type Sample=[number,number];      // angle, depth (0=land, 1=groove)
const TAU=2*Math.PI, eps=.025;
const ok=(v:boolean,why:string)=>{if(!v)throw Error(why);};
const finite=(...x:number[])=>x.every(Number.isFinite);
const circle=(n:number):Sample[]=>Array.from({length:n},(_,i)=>[i*TAU/n,0]);

/** Sweep a closed, counterclockwise radial section; a tooth row optionally
 * follows the trapezoidal contour instead of a circle. Each shoulder and
 * chamfer is shared by adjacent faces (no overlapping shells or caps). */
function sweep(section:Row[],angles:Sample[]):Mesh{
 const rows=section.filter((r,i)=>!i||r.some((v,j)=>v!==section[i-1][j]));
 const verts:number[][]=[],faces:number[][]=[]; let volume=0;
 for(const [R,z,d=0] of rows)for(const [a,f] of angles){
  const r=R-d*f;verts.push([Math.fround(r*Math.cos(a)),Math.fround(r*Math.sin(a)),Math.fround(z)]);
 }
 const n=angles.length,k=rows.length;
 for(let j=0;j<k;j++)for(let i=0;i<n;i++){
  const a=j*n+i,b=j*n+(i+1)%n,c=((j+1)%k)*n+(i+1)%n,d=((j+1)%k)*n+i;
  faces.push([a,b,c],[a,c,d]);
 }
 for(const [a,b,c] of faces){
  const u=verts[a],v=verts[b],w=verts[c];
  volume+=(u[0]*(v[1]*w[2]-v[2]*w[1])+u[1]*(v[2]*w[0]-v[0]*w[2])+u[2]*(v[0]*w[1]-v[1]*w[0]))/6;
 }
 return {vertices:verts,faces,volume};
}
function boreTopDown(r:number,h:number,c:number):Row[]{
 return c>0?[[r+c,h],[r,h-c],[r,c],[r+c,0]]:[[r,h],[r,0]];
}
function outer(R:number,h:number,c:number,d?:number):Row[]{
 return c>0?[[R-c,0,d],[R,c,d],[R,h-c,d],[R-c,h,d]]:[[R,0,d],[R,h,d]];
}
function teeth(n:number,segments:number):Sample[]{
 // Flat root and crown arcs with straight chords for trapezoidal flanks.
 const res:Sample[]=[],steps=Math.max(1,Math.ceil(segments/(4*n)));
 for(let j=0;j<n;j++){
  const put=(f:number,d:number)=>res.push([TAU*(j+f)/n,d]);
  put(0,0);
  for(let i=1;i<=steps;i++)put(.15*i/steps,0);
  for(let i=0;i<=2*steps;i++)put(.26+.48*i/(2*steps),1);
  for(let i=0;i<steps;i++)put(.85+.15*i/steps,0);
 }
 return res;
}
function pulley(p:ExtensionParams,r:number):ExtensionResult{
 const n=p.toothCount,pitch=p.beltPitch,d=p.toothDepth,w=p.beltWidth,c=p.ch,ci=p.ich,
  hF=p.flangeH,rf=(p.flange+p.outerOffset)/2;
 ok(finite(n,pitch,d,w,c,ci,hF,rf)&&Number.isInteger(n)&&n>=6&&n<=250&&pitch>=.5&&pitch<=30&&w>.1&&w<=300&&d>eps&&d<pitch*.65&&hF>=0&&hF<=100,'Проверьте число зубьев, шаг, глубину, ширину дорожки и толщину буртов.');
 // Effective addendum deduction is 0.86 mm / diameter for T5-16;
 // other pitches are custom, scaled approximations, not catalogue fittings.
 const R=(n*pitch/Math.PI-.172*pitch+p.outerOffset)/2,h=w+2*hF;
 const has=hF>0;
 ok(R>eps&&R<=350&&(!has||(rf>R+eps&&rf<=350&&hF>c))&&2*ci<h&&2*c<(has?2*hF:w),
    'Бурты должны выступать за зубья; фаски не должны перекрывать рабочую ширину или бурты.');
 const wall=R-d-r-ci-(has?0:c);
 ok(wall>eps,'Впадины зубьев или фаска пересекают посадочное отверстие.');
 const out:Row[]=has
  ?[...(c>0?[[rf-c,0],[rf,c]] as Row[]:[[rf,0]] as Row[]),[rf,hF],[R,hF,d],[R,hF+w,d],[rf,hF+w],
      ...(c>0?[[rf,h-c],[rf-c,h]] as Row[]:[[rf,h]] as Row[])]
  :outer(R,h,c,d);
 return {mesh:sweep([...out,...boreTopDown(r,h,ci)],teeth(n,p.segments)),wall,
  note:'T5: 16 зубьев, шаг 5 мм дают Ø делительной 25,46 мм и Ø по вершинам 24,60 мм. Регулируемый трапецеидальный контур без инструментальных скруглений. Иной шаг даёт пользовательскую геометрию. Установите толщину буртов 0, чтобы убрать их. Для примерки, не для силовой передачи.'};
}
function roller(p:ExtensionParams,r:number):ExtensionResult{
 const R=(p.od+p.outerOffset)/2,h=p.height,g=p.grooveWidth,d=p.grooveDepth,c=p.ch,ci=p.ich,
  rs=(p.bearingOD+p.clearance)/2,b=p.bearingWidth;
 ok(finite(R,h,g,d,c,ci,rs,b)&&R<=350&&h>.1&&h<=700&&d>=0&&b>=0&&g>=0,'Проверьте габариты ролика, канавку и размеры посадки.');
 const has=d>0,seat=b>0;
 ok(2*c<h&&(!has||(g>eps&&g+2*c<h))&&(!seat||(rs>r+eps&&b>ci&&b+ci<h))&&2*ci<h,
  'Канавка, встречные фаски или глубина посадки не помещаются между торцами.');
 const wall=Math.min(R-d-(seat?rs:r),R-c-(seat?rs:r)-ci,seat?h-b:Infinity);
 ok(wall>eps,'Между канавкой, подшипником и корпусом не остаётся материала.');
 const out:Row[]=c>0?[[R-c,0],[R,c]]:[[R,0]];
 if(has){
   const steps=Math.max(12,2*Math.ceil(p.segments/16));
   for(let i=0;i<=steps;i++){
    const t=i/steps;out.push([R-d*Math.sin(Math.PI*t)**2,(h-g)/2+g*t]);
   }
 }
 out.push(...(c>0?[[R,h-c],[R-c,h]] as Row[]:[[R,h]] as Row[]));
 const inner:Row[]=seat
   ?[...(ci>0?[[rs+ci,h],[rs,h-ci]] as Row[]:[[rs,h]] as Row[]),[rs,h-b],[r,h-b],...(ci>0?[[r,ci],[r+ci,0]] as Row[]:[[r,0]] as Row[])]
   :boreTopDown(r,h,ci);
 return {mesh:sweep([...out,...inner],circle(p.segments)),wall,note:'Габаритный ориентир GN 753.1: Ø22 × 7 мм, ось Ø5 мм. Профиль дорожки и гнездо проектные: глубина канавки 0 даёт цилиндр, глубина гнезда 0 отключает посадку подшипника. Диаметральный зазор применяется к обоим отверстиям. Подшипник и его нагрузочные характеристики не моделируются.'};
}
function wheel(p:ExtensionParams,r:number):ExtensionResult{
 const R=(p.od+p.outerOffset)/2,h=p.height,rim=p.rimThickness,Ri=R-rim,hub=(p.flange+p.outerOffset)/2,H=p.flangeH,
  n=p.spokeCount,w=p.spokeWidth,c=p.ch,ci=p.ich,len=p.handleLength,rr=(p.handleDiameter+p.outerOffset)/2,
  use=len>0&&p.handleDiameter>0;
 ok(finite(R,h,rim,hub,H,n,w,c,ci,len,rr)&&R<=350&&h>.1&&h<=700&&H>.1&&H<=700&&rim>eps&&
  Ri>hub+eps&&hub>r+ci+c+eps&&2*c<Math.min(rim,h,H)&&2*ci<H&&Number.isInteger(n)&&n>=2&&n<=30&&
  w>eps&&w<2*Ri*Math.sin(Math.PI/n)&&len>=0&&len<=250&&p.handleDiameter>=0&&(!use||(rr>eps&&rr<Ri/2)),
  'Проверьте обод, ступицу, число и ширину спиц, фаски и размер рукоятки.');
 const wall=Math.min(rim-2*c,hub-r-ci-c,w*.85,h*.5);
 ok(wall>eps,'Обод, спица или ступица слишком тонкие.');
 const all:Solid[]=[],keep=(s:Solid)=>{all.push(s);return s;};
 try{
  const a=circle(p.segments);
  const rimSolid=keep(toManifold(sweep([...outer(R,h,c),...boreTopDown(Ri,h,c)],a)));
  const hubSolid=keep(toManifold(sweep([...outer(hub,H,c),...boreTopDown(r,H,ci)],a)));
  const parts=[rimSolid,hubSolid],re=R-rim*.45,rs=(r+ci+hub-c)/2;
  const halfW=w/2,endW=.85*halfW;
  const hs=.52*Math.min(h,H),zb=(Math.min(h,H)-hs)/2;
  const poly:[number,number][]=[[rs,-halfW],[re,-endW],[re,endW],[rs,halfW]];
  // Never punch the shaft with a spoke or let a wide tip protrude through the rim.
  ok(Math.hypot(re,endW)<R-c,'Концы спиц выходят через обод. Уменьшите их ширину.');
  const spoke=keep(keep(Manifold.extrude([poly],hs)).translate([0,0,zb]));
  for(let i=0;i<n;i++)parts.push(keep(spoke.rotate([0,0,i*360/n])));
  if(use){
   // Static integral peg. Real GN 322-R uses a separate revolving handle.
   const x=R-Math.max(rr+Math.max(c,.05),rim/2);
   ok(x-rr>hub,'Рукоятка пересекает ступицу: уменьшите её диаметр.');
   const z0=Math.min(h*.5,zb+hs/2),ht=h+len-z0;
   const rod=keep(Manifold.cylinder(ht,rr,rr,p.segments));
   parts.push(keep(rod.translate([x,0,z0])));
  }
  const whole=keep(Manifold.union(parts));
  return {mesh:meshFromManifold(whole),wall,note:'Маховик с открытыми спицами по габаритам GN 322. Обод, ступица, спицы и необязательная неподвижная рукоятка составляют одно тело. Длина рукоятки 0 отключает её. Печатный прототип не имеет расчётного момента.'};
 }finally{for(let i=all.length-1;i>=0;i--)all[i].delete();}
}
export function buildMotion(p:ExtensionParams):ExtensionResult{
 const r=(p.id+p.clearance)/2;
 ok(finite(r,p.ch,p.ich,p.outerOffset,p.clearance)&&r>eps&&p.ch>=0&&p.ich>=0&&[72,96,144,192,288].includes(p.segments),
    'Проверьте отверстие, фаски, компенсацию и детализацию.');
 if(p.kind===46)return pulley(p,r);
 if(p.kind===47)return roller(p,r);
 if(p.kind===48)return wheel(p,r);
 throw Error('Неизвестная деталь вращения.');
}
