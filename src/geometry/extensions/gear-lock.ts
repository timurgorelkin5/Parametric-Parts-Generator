import type {ExtensionParams,ExtensionResult} from './types.ts';
import type {Mesh} from '../model.ts';
import type {Manifold as Solid} from 'manifold-3d';
import {Manifold,toManifold,meshFromManifold} from './manifold.ts';
import {gearBoreOutline} from './gear-bore.ts';

/* Optional radial set-screw through passage in the actual hub. A metric
 * 60-degree, truncated-flank helical cutter (or tap pilot) travels along an
 * outward radial axis, independently of the gear tooth helix. The cut starts
 * inside the existing shaft aperture and ends beyond the outer hub surface.
 * It is a printed-fit prototype, not a certified thread or retention rating. */
const TAU=2*Math.PI;
const e=(ok:unknown,msg:string)=>{if(!ok)throw new Error(msg);};
const n=(x:unknown,d:number)=>x===undefined||x===null?d:Number(x);
const wrap=(a:number)=>((a%360)+360)%360;
type XY=[number,number];

function helixCutter(from:number,to:number,major:number,depth:number,pitch:number,segments:number):Mesh{
 const turns=(to-from)/pitch,steps=Math.max(8,Math.ceil(turns*25)),vertices:number[][]=[],faces:number[][]=[];
 e(steps<=1700,'Слишком много витков гужона. Увеличьте шаг или уменьшите толщину ступицы.');
 // The same truncated metric groove convention used for the jaw coupling.
 // Fade is outside the actual material: real full-depth helix in the wall.
 for(let j=0;j<=steps;j++){
  const z=from+(to-from)*j/steps,fade=Math.min(1,(z-from)/(.35*pitch),(to-z)/(.35*pitch));
  for(let i=0;i<segments;i++){
   const a=TAU*i/segments,phase=z/pitch-a/TAU+.013;
   const x=Math.abs(((phase+.5)%1+1)%1-.5);
   const flank=Math.max(0,Math.min(1,(x-.125)/(.5-.0625-.125)));
   const r=major-depth*fade*flank;
   vertices.push([Math.fround(r*Math.cos(a)),Math.fround(r*Math.sin(a)),Math.fround(z)]);
  }
 }
 for(let j=0;j<steps;j++)for(let i=0;i<segments;i++){const a=j*segments+i,b=j*segments+(i+1)%segments;faces.push([a,b,b+segments],[a,b+segments,a+segments]);}
 for(const top of [false,true]){const k=(top?steps:0)*segments,c=vertices.length;vertices.push([0,0,Math.fround(top?to:from)]);for(let i=0;i<segments;i++){const a=k+i,b=k+(i+1)%segments;faces.push(top?[c,a,b]:[c,b,a]);}}
 let volume=0;for(const [a,b,c] of faces){const x=vertices[a],y=vertices[b],z=vertices[c];volume+=(x[0]*(y[1]*z[2]-y[2]*z[1])+x[1]*(y[2]*z[0]-y[0]*z[2])+x[2]*(y[0]*z[1]-y[1]*z[0]))/6;}
 e(volume>0&&Number.isFinite(volume),'Не удалось создать твёрдое тело радиальной резьбы.');return {vertices,faces,volume};
}

/** Exact horizontal line intersections with a (possibly keyed/splined)
 * CCW bore polygon. The selected interval MUST contain the shaft centreline.
 * Samples include every polygon vertex ordinate so linear extrema between
 * adjacent vertices are accounted for; no assumption of a circular bore. */
function interval(poly:XY[],y:number):[number,number]|null{
 const x:number[]=[];
 for(let i=0;i<poly.length;i++){
  const a=poly[i],b=poly[(i+1)%poly.length];
  if((a[1]<=y&&b[1]>y)||(b[1]<=y&&a[1]>y))x.push(a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1]));
 }
 x.sort((a,b)=>a-b);
 for(let i=0;i+1<x.length;i+=2)if(x[i]<=-1e-8&&x[i+1]>=1e-8)return [x[i],x[i+1]];
 return null;
}
function channelPlan(poly:XY[],angle:number,major:number,hubR:number,pitch:number,threaded:boolean){
 const a=angle*Math.PI/180,cs=Math.cos(a),sn=Math.sin(a),q=poly.map(([x,y]):XY=>[x*cs+y*sn,-x*sn+y*cs]);
 // Extra small clearance ensures the cutter end cap is strictly inside the
 // shaft void, even at polygon corners and in non-circular bores.
 const margin=Math.max(.035,Math.min(.12,pitch*.2)),cover=major+margin;
 e(cover<hubR,'Установочный винт больше ступицы.');
 const values:number[]=[];for(let i=0;i<=40;i++)values.push(-cover+2*cover*i/40);
 for(const [,y] of q)if(y>-cover+1e-7&&y<cover-1e-7)values.push(y-Math.min(1e-6,(y+cover)/2),y+Math.min(1e-6,(cover-y)/2));
 let farMin=Infinity,nearMax=-Infinity,wallMin=Infinity;
 for(const y of values){const span=interval(q,y);e(span!==null,'Радиальный канал слишком широк для посадочного отверстия при выбранном угле. Уменьшите диаметр гужона или измените угол.');const [lo,hi]=span!;farMin=Math.min(farMin,hi);nearMax=Math.max(nearMax,lo);wallMin=Math.min(wallMin,Math.sqrt(Math.max(0,hubR*hubR-y*y))-hi);}
 e(wallMin>Math.max(.25,threaded?pitch*1.25:.25),'Недостаточная длина резьбы/стенка между посадочным отверстием и наружным краем ступицы. Увеличьте диаметр ступицы или уменьшите винт.');
 const overlap=Math.max(.18,pitch*.6),from=Math.max(0,farMin-overlap),to=hubR+overlap;
 e(from+margin<farMin&&from-margin>nearMax,'Невозможно безопасно довести радиальный канал до отверстия без пересечения противоположной стенки.');
 return {angle,from,to,wallMin,farMin};
}

function topology(mesh:Mesh){
 const edges=new Map<string,[number,number]>(),parents=mesh.vertices.map((_,i)=>i),used=new Set<number>();
 const root=(i:number):number=>{while(parents[i]!==i){parents[i]=parents[parents[i]];i=parents[i];}return i;};
 for(const f of mesh.faces){const [a,b,c]=f; e(new Set(f).size===3&&f.every(i=>Number.isInteger(i)&&i>=0&&i<mesh.vertices.length),'Вырожденная грань радиального канала.');const [x,y,z]=f.map(i=>mesh.vertices[i]);const u=y.map((w,k)=>w-x[k]),v=z.map((w,k)=>w-x[k]);e(Math.hypot(u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0])>1e-13,'Булева операция дала грань нулевой площади. Измените немного угол/смещение винта.');
  for(const [i,j] of [[a,b],[b,c],[c,a]]){parents[root(i)]=root(j);used.add(i);used.add(j);const id=i<j?i+':'+j:j+':'+i;const row=edges.get(id)||[0,0];row[0]++;row[1]+=i<j?1:-1;edges.set(id,row);}
 }
 e([...edges.values()].every(row=>row[0]===2&&row[1]===0),'Булева операция нарушила замкнутость поверхности.');
 return {chi:used.size-edges.size+mesh.faces.length,components:new Set([...used].map(root)).size};
}

/** Applies the actual set-screw cuts only when enabled. Parent UI owns the
 * fields and can surface validation text; the gear itself is not regenerated.
 * Offset is measured INWARD from the free hub end, zero = centered.
 */
export function applyGearLock(p:ExtensionParams,result:ExtensionResult):ExtensionResult {
 const diameter=n(p.gearScrewDiameter,0);
 if(diameter===0)return result;
 const h=n(p.gearHubH,0),pitch=n(p.gearScrewPitch,.5),depthInput=n(p.gearScrewDepth,0),count=n(p.gearScrewCount,1),theta=n(p.gearScrewAngle,0),off=n(p.gearScrewOffset,0),mode=n(p.gearScrewMode,0),ch=n(p.gearChamfer,0);
 e([50,51,52,55].includes(p.kind),'Установочный винт доступен только на внешней шестерне со ступицей.');
 e(h>0&&p.id>0,'Для установочного винта нужны ступица положительной высоты и сквозное посадочное отверстие.');
 e([diameter,h,pitch,depthInput,count,theta,off,mode,ch,p.clearance].every(Number.isFinite)&&diameter>0&&diameter<=50&&pitch>=.15&&pitch<=8&&depthInput>=0&&Number.isInteger(count)&&count>=1&&count<=4&&off>=0&&[0,1].includes(mode),'Проверьте диаметр, шаг, глубину, число и угол гужонов.');
 const depth=depthInput||pitch*.541266,major=(diameter+p.clearance)/2,minor=major-depth;
 e(major>0&&depth>0&&minor>.025,'Глубина витка больше допустимого радиуса резьбы.');
 const axial=off||h/2,edgeMargin=Math.min(axial-ch-major,h-axial-major);
 e(edgeMargin>=Math.max(.12,.12*pitch),'Радиальный канал пересекает торец, фаску или зубчатый венец. Увеличьте высоту ступицы или сместите винт.');
 // Spur/helical/herringbone generators place the hub above the active face,
 // bevel puts its hub below the heel. Read the actual free-end plane from
 // the already-generated mesh, including automatic bevel hub diameter.
 const bevel=p.kind===55;
 const free=result.mesh.vertices.reduce((z,v)=>bevel?Math.min(z,v[2]):Math.max(z,v[2]),bevel?Infinity:-Infinity);
 const freeRadius=result.mesh.vertices.reduce((r,v)=>Math.abs(v[2]-free)<1e-5?Math.max(r,Math.hypot(v[0],v[1])):r,0);
 const hubR=freeRadius+ch,z0=free+(bevel?axial:-axial);
 e(Number.isFinite(hubR)&&hubR>major&&freeRadius>0,'Не удалось определить фактическую наружную поверхность ступицы.');
 const bore=gearBoreOutline(p),plans=Array.from({length:count},(_,i)=>channelPlan(bore,wrap(theta+i*360/count),major,hubR,pitch,mode===0));
 const separation=count===1?Infinity:2*Math.min(...plans.map(v=>v.farMin))*Math.sin(Math.PI/count)-2*major;
 // Opposite set screws may merge inside the already empty bore, but must
 // never merge with one another's passage through the material wall.
 e(count===1||separation>.08,'Каналы гужонов пересекаются. Уменьшите их количество/диаметр или увеличьте посадочное отверстие.');
 const sides=Math.max(32,Math.min(72,p.segments)),estimated=plans.reduce((a,b)=>a+Math.ceil((b.to-b.from)/pitch*25)*sides,count*sides);
 e(mode!==0||estimated<400000,'Слишком сложная радиальная резьба. Уменьшите число витков или установочных винтов.');
 const before=topology(result.mesh);e(before.components===1,'Установочный винт требует одного замкнутого тела ступицы.');
 const solids:Solid[]=[],keep=(s:Solid)=>{solids.push(s);return s;};
 try{
  let body=keep(toManifold(result.mesh));e(!body.isEmpty()&&body.status()==='NoError','Исходная шестерня не допускает булеву обработку.');
  for(const plan of plans){
   const local=mode===0?keep(toManifold(helixCutter(plan.from,plan.to,major,depth,pitch,sides))):keep(keep(Manifold.cylinder(plan.to-plan.from,minor,minor,sides)).translate([0,0,plan.from]));
   const x=keep(local.rotate([0,90,0])),rotated=keep(x.rotate([0,0,plan.angle])),placed=keep(rotated.translate([0,0,z0]));
   body=keep(body.subtract(placed));e(!body.isEmpty()&&body.status()==='NoError','Не удалось построить радиальное отверстие. Измените угол, шаг или размер гужона.');
  }
  const mesh=meshFromManifold(body),after=topology(mesh);
  // Every true through passage from the outer wall into the shaft aperture
  // contributes a handle: Euler characteristic decreases by 2 per channel.
  // Enforces actual drill-through, no blind false holes or connected cuts.
  e(after.components===1&&after.chi===before.chi-2*count&&mesh.volume<result.mesh.volume-.001,'Радиальный канал не прошёл в отверстие вала или пересёкся с соседним. Проверьте угол, размер и посадку.');
  const fmt=(v:number)=>Number(v.toFixed(3));const note=(result.note||'')+` Установочные винты: ${count} × M${fmt(diameter)}, ${mode===0?'винтовой профиль с шагом '+fmt(pitch)+' мм и радиальной глубиной '+fmt(depth)+' мм':'гладкий пилот Ø'+fmt(2*minor)+' мм под последующую нарезку'}. Смещение отсчитано от свободного торца ступицы; 0 — центр. Геометрический прототип, винты отдельно, фиксацию испытать на пробной печати.`;
  return {...result,mesh,wall:Math.min(result.wall,edgeMargin,separation,...plans.map(v=>v.wallMin)),note};
 }finally{for(const s of Array.from(new Set(solids)).reverse())s.delete();}
}
