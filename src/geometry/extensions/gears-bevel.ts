import type { ExtensionParams, ExtensionResult } from './types.ts';
import { gearBoreOutline } from './gear-bore.ts';

/* Straight bevel (miter when z1=z2), geometric print prototype.
 * KHK Gear Technical Reference, §4.4, table 4.17, standard straight bevel:
 * https://khkgears.net/new/gear_knowledge/gear_technical_reference/calculation_gear_dimensions.html
 * https://khkgears.net/pdf/2023/bevel-gears.pdf
 * Uses a Tredgold/back-cone equivalent involute at the large end; each flank
 * point follows a straight generator towards the pitch-cone apex. This is
 * not a generated Gleason spherical flank or guaranteed mating pair.
 */
const TAU=2*Math.PI,EPS=1e-8;
const inv=(a:number)=>Math.tan(a)-a;
const rad=(d:number)=>d*Math.PI/180;
const deg=(a:number)=>a*180/Math.PI;
const mod=(a:number,n:number)=>((a%n)+n)%n;
function assert(ok:unknown,msg:string):asserts ok {if(!ok)throw new Error(msg);}
const num=(v:unknown,f:number)=>v===undefined||v===null?f:Number(v);
type XY=[number,number];
type Slice={r:number[];z:number[]};
type OutlinePoint={angle:number;u:number};

/** Outer module, dimensions along the actual pitch cone, not a cylindrical
 * gear shrunk arbitrarily about its face width.  OD inversion is exact for
 * a chosen tooth count, shaft angle, mating count, addendum and shift. */
export function bevelDimensions(p:ExtensionParams) {
 const z=num(p.gearTeeth,24),mate=num(p.gearMateTeeth,24),alpha=rad(num(p.gearPressure,20)),sigma=rad(num(p.gearShaftAngle,90)),width=num(p.gearWidth,8),shift=num(p.gearShift,0),ca=num(p.gearAddendum,1),cd=num(p.gearDedendum,0),clearance=num(p.gearClearance,.5),mode=num(p.gearDimMode,0),od=num(p.gearOD,0);
 assert([z,mate,alpha,sigma,width,shift,ca,cd,clearance,mode,od].every(Number.isFinite),'Параметры конической шестерни должны быть конечными числами.');
 assert(Number.isInteger(z)&&Number.isInteger(mate)&&z>=6&&z<=320&&mate>=6&&mate<=1000,'Введите целые числа зубьев: колесо 6–320, ответная деталь 6–1000.');
 assert(sigma>rad(5)&&sigma<rad(175)&&alpha>=rad(10)&&alpha<=rad(35),'Угол осей должен быть 5–175°, угол давления — 10–35°.');
 const coneAngle=Math.atan2(Math.sin(sigma),mate/z+Math.cos(sigma)),mateConeAngle=sigma-coneAngle;
 assert(coneAngle>rad(2)&&coneAngle<rad(88)&&mateConeAngle>rad(2)&&mateConeAngle<rad(88),'Для двух внешних конических колёс нужны делительные конусы между 2° и 88°. Коронные и внутренние передачи не поддерживаются.');
 const s=Math.sin(coneAngle),c=Math.cos(coneAngle),aCoef=ca+shift;
 assert(ca>0&&ca<=3&&cd>=0&&cd<=4&&Math.abs(shift)<=1&&aCoef>0&&clearance>=0,'Проверьте высоту головки, ножки, смещение и радиальный зазор.');
 assert(mode===0||mode===1,'Неизвестный режим задания диаметра.');
 const m=mode===1?od/(z+2*aCoef*c):num(p.gearModule,2);
 assert(Number.isFinite(m)&&m>=.1&&m<=50,'Полученный модуль должен быть от 0,1 до 50 мм.');
 const rp=m*z/2,addendum=m*aCoef,dedendum=cd>0?m*(cd-shift):m*(1-shift)+clearance;
 assert(dedendum>0&&addendum>0,'Головка и ножка зуба должны быть положительными.');
 const coneDistance=rp/s,recommendedFaceWidth=coneDistance/3,maxFaceWidth=.4*coneDistance,scale=1-width/coneDistance;
 assert(width>.05&&width<=maxFaceWidth+1e-7,'Ширина венца вдоль делительного конуса не должна превышать '+maxFaceWidth.toFixed(2)+' мм (0,4R); рекомендуемая ширина '+recommendedFaceWidth.toFixed(2)+' мм (R/3).');
 const rootR=rp-dedendum*c,tipR=rp+addendum*c;
 assert(rootR>EPS&&coneDistance*c-addendum*s>EPS,'Конус или ножка зуба пересекают ось/вершину конуса. Уменьшите высоту зуба.');
 assert(tipR<=350,'Слишком большой диаметр шестерни.');
 return {module:m,teeth:z,mateTeeth:mate,pressureAngle:deg(alpha),shaftAngle:deg(sigma),coneAngle:deg(coneAngle),mateConeAngle:deg(mateConeAngle),coneDistance,maxFaceWidth,recommendedFaceWidth,pitchDiameter:2*rp,outsideDiameter:2*tipR,rootDiameter:2*rootR,smallPitchDiameter:2*rp*scale,smallOutsideDiameter:2*tipR*scale,smallRootDiameter:2*rootR*scale,virtualTeeth:z/c,faceWidth:width,axialFaceWidth:width*c,addendum,dedendum,ratio:mate/z,miter:mate===z?1:0,scale,shift,alpha,s,c,rp,rootR,tipR};
}

/** Half tooth drawn in a virtual spur plane tangent to the back cone.
 * At pitch radius angular tooth thickness really is (pi*m/2+2*x*m*tan(alpha)-backlash)/rp.
 * The root zone below the base circle is a smooth approximate joining fillet;
 * the active flank above the base circle uses the mathematical involute.
 */
function toothHalf(d:ReturnType<typeof bevelDimensions>,backlash:number,quality:number):OutlinePoint[] {
 const {rp,c,teeth:z,module:m,alpha,addendum:ha,dedendum:hf,shift}=d;
 const rv=rp/c,rb=rv*Math.cos(alpha),va=rv+ha,vf=rv-hf,halfPitch=Math.PI/z;
 assert(vf>EPS&&va>rb&&backlash>=0&&Number.isFinite(backlash),'Некорректная эвольвента или боковой зазор.');
 const halfThickness=(Math.PI*m/2+2*shift*m*Math.tan(alpha)-backlash)/(2*rv);
 assert(halfThickness>EPS,'Боковой зазор убирает всю толщину зуба.');
 const theta=(r:number)=>(halfThickness+inv(alpha)-inv(Math.acos(Math.min(1,rb/Math.max(rb,r)))))/c;
 const top=theta(va),involuteStart=Math.min(va,Math.max(rb,vf)),bottom=theta(involuteStart);
 assert(top>EPS&&bottom>top&&bottom<halfPitch-1e-7,'Вершина зуба получилась острой или соседние зубья пересекаются. Измените коэффициенты зуба, смещение или модуль/число зубьев.');
 const steps=Math.max(6,Math.ceil(quality/24)),points:OutlinePoint[]=[];
 const add=(angle:number,u:number)=>{const prev=points.at(-1); if(!prev||angle>prev.angle+EPS)points.push({angle,u});};
 // Actual exterior tip arc, followed by the curved involute flank from addendum to base/root.
 const tipSteps=Math.max(2,Math.ceil(quality/(z*6)));
 for(let j=0;j<=tipSteps;j++)add(top*j/tipSteps,ha);
 // Sample in the involute parameter t, rather than equal angle or radius.
 const t0=Math.sqrt(Math.max(0,(involuteStart/rb)**2-1)),t1=Math.sqrt((va/rb)**2-1);
 for(let j=1;j<=steps;j++){const t=t1+(t0-t1)*j/steps,r=rb*Math.sqrt(1+t*t);add(theta(r),r-rv);}
 if(vf<rb-EPS){
   // Below base circle the cutter trochoid is not specified; use a blended,
   // monotone transition into the root instead of pretending an involute exists there.
   const gap=halfPitch-bottom,fillet=Math.min(gap*.42,.16*m/rp);
   for(let j=1;j<=Math.max(3,Math.floor(steps/2));j++){const t=j/Math.max(3,Math.floor(steps/2));add(bottom+fillet*t*t,rb+(vf-rb)*t-rv);}
 }
 const start=points.at(-1)!.angle;
 for(let j=1;j<=tipSteps;j++)add(start+(halfPitch-start)*j/tipSteps,-hf);
 assert(points.length>=8&&Math.abs(points[0].u-ha)<EPS&&Math.abs(points.at(-1)!.u+hf)<1e-6,'Не удалось построить контур профиля зуба.');
 return points;
}
function radialAt(points:XY[],a:number):number {
 const dx=Math.cos(a),dy=Math.sin(a);let best=0;
 for(let i=0;i<points.length;i++){const [x,y]=points[i], [u,v]=points[(i+1)%points.length], ex=u-x,ey=v-y,den=dx*ey-dy*ex;if(Math.abs(den)<1e-13)continue;const t=(x*ey-y*ex)/den,k=(x*dy-y*dx)/den;if(t>=0&&k>=-1e-7&&k<=1+1e-7)best=Math.max(best,t);}
 assert(best>0,'Форма внутреннего отверстия должна охватывать ось вращения.');
 return best;
}
function uniqueAngles(a:number[]):number[]{const s=a.map(x=>mod(x,TAU)).sort((x,y)=>x-y),r:number[]=[];for(const x of s)if(!r.length||x-r.at(-1)!>1e-9)r.push(x);if(r.length>1&&TAU-r.at(-1)!+r[0]<1e-9)r.pop();return r;}
function buildSurface(angles:number[],rows:Slice[],solid:boolean) {
 const points:number[][]=[],faces:number[][]=[],n=angles.length;
 assert(rows.length>=2&&n>=12&&rows.length*n<500000,'Слишком сложная сетка конической шестерни.');
 const clean:Slice[]=[];
 for(const row of rows){const prev=clean.at(-1);if(!prev||row.r.some((r,i)=>Math.abs(r-prev.r[i])>1e-8||Math.abs(row.z[i]-prev.z[i])>1e-8))clean.push(row);}
 for(const row of clean)for(let k=0;k<n;k++)points.push([row.r[k]*Math.cos(angles[k]),row.r[k]*Math.sin(angles[k]),row.z[k]]);
 const count=clean.length;
 for(let i=0;i<(solid?count-1:count);i++){const next=(i+1)%count;for(let j=0;j<n;j++){const k=(j+1)%n,a=i*n+j,b=i*n+k,c=next*n+k,d=next*n+j;faces.push([a,b,c],[a,c,d]);}}
 if(solid){const bottom=points.length,top=bottom+1;points.push([0,0,clean[0].z[0]],[0,0,clean.at(-1)!.z[0]]);for(let j=0;j<n;j++){const k=(j+1)%n;faces.push([bottom,k,j],[top,(count-1)*n+j,(count-1)*n+k]);}}
 let volume=0;
 for(const [a,b,c] of faces){const x=points[a],y=points[b],z=points[c];const u=y.map((v,k)=>v-x[k]),v=z.map((v,k)=>v-x[k]);const cross=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];assert(Math.hypot(...cross)>1e-10&&cross.every(Number.isFinite),'Вырожденная грань. Раздвиньте параметры конического венца.');volume+=(x[0]*(y[1]*z[2]-y[2]*z[1])+x[1]*(y[2]*z[0]-y[0]*z[2])+x[2]*(y[0]*z[1]-y[1]*z[0]))/6;}
 assert(volume>0&&Number.isFinite(volume),'Не удалось создать замкнутое тело.');return {vertices:points,faces,volume};
}

export function buildGearBevel(p:ExtensionParams):ExtensionResult & {dimensions:ReturnType<typeof bevelDimensions>&{totalHeight:number;wallThickness:number;crownDistance:number}} {
 const d=bevelDimensions(p),{teeth:z,module:m,faceWidth:b,scale:q,s,c,rp,rootR,tipR,addendum:ha,dedendum:hf}=d;
 const bore=num(p.id,0),quality=num(p.segments,96),backlash=num(p.gearBacklash,.1),hubH=num(p.gearHubH,0),hubOD=num(p.gearHubOD,0),ch=num(p.gearChamfer,0);
 assert([bore,quality,backlash,hubH,hubOD,ch].every(Number.isFinite)&&bore>=0&&quality>=24&&quality<=720&&hubH>=0&&hubH<=350&&hubOD>=0&&ch>=0,'Проверьте отверстие, качество сетки, ступицу, фаску и зазор.');
 const hasBore=bore>EPS,hasHub=hubH>EPS;
 if(!hasBore)assert(num(p.keyWidth,0)===0&&num(p.keyDepth,0)===0,'Шпоночный паз требует отверстия.');
 if(ch>EPS)assert(hasBore||hasHub,'Фаска предназначена для отверстия или ступицы.');
 const poly:XY[]=hasBore?gearBoreOutline(p).map(v=>[v[0],v[1]] as XY):[];
 const expanded:XY[]=hasBore&&ch>EPS?gearBoreOutline(p,ch).map(v=>[v[0],v[1]] as XY):poly;
 const boreMax=Math.max(0,...poly.map(v=>Math.hypot(...v))), chamferMax=Math.max(0,...expanded.map(v=>Math.hypot(...v)));
 const inset=Math.min(.12*m,.025*q*rootR),largeFlat=rootR-inset,smallFlat=q*rootR-inset;
 assert(smallFlat>chamferMax+.02,'Отверстие или его фаска пересекает ножку зуба малого торца.');
 const hubR=hasHub?(hubOD>0?hubOD/2:Math.min(largeFlat*.85,Math.max(largeFlat*.55,chamferMax+.75*m))):0;
 if(hasHub){assert(hubR<largeFlat-EPS&&hubR>chamferMax+ch+.02&&hubH>ch+EPS,'Ступица/фаска пересекает отверстие или конический венец, либо высота ступицы слишком мала.');}
 const half=toothHalf(d,backlash,quality),pitch=TAU/z,angles:number[]=[];
 for(let i=0;i<z;i++)for(const p of half){angles.push(i*pitch+p.angle,i*pitch-p.angle);}
 for(const v of [...poly,...expanded])angles.push(Math.atan2(v[1],v[0]));
 for(let i=0;i<quality;i++)angles.push(TAU*i/quality);
 const a=uniqueAngles(angles);const u=a.map(angle=>{const x=Math.abs(mod(angle+pitch/2,pitch)-pitch/2);let lo=0,hi=half.length-1;while(hi-lo>1){const mid=(lo+hi)>>1;if(half[mid].angle<x)lo=mid;else hi=mid;}const left=half[lo],right=half[hi],t=Math.max(0,Math.min(1,(x-left.angle)/(right.angle-left.angle)));return left.u+(right.u-left.u)*t;});
 const rows:Slice[]=[];const arr=(v:number)=>a.map(()=>v);const ring=(r:number,z:number)=>rows.push({r:arr(r),z:arr(z)});
 // Back-side hub and planar support land, followed by two proportional conic tooth rows.
 const H=hasHub?hubH:0;
 if(hasHub){ring(hubR-ch,0);if(ch>EPS)ring(hubR,ch);ring(hubR,H);}
 ring(largeFlat,H);
 rows.push({r:u.map(x=>rp+x*c),z:u.map(x=>H+(hf+x)*s)});
 rows.push({r:u.map(x=>q*(rp+x*c)),z:u.map(x=>H+hf*s+b*c+q*x*s)});
 const front=H+b*c+(1-q)*hf*s;
 ring(smallFlat,front);
 if(hasBore){const hole=a.map(x=>radialAt(poly,x));const lip=ch>EPS?a.map(x=>radialAt(expanded,x)):hole;
  assert(front>2*ch+EPS,'Фаски отверстия пересекаются по высоте.');
  rows.push({r:lip,z:arr(front)});if(ch>EPS)rows.push({r:hole,z:arr(front-ch)});
  rows.push({r:hole,z:arr(ch)});if(ch>EPS)rows.push({r:lip,z:arr(0)});
 }
 const mesh=buildSurface(a,rows,!hasBore),wall=Math.min(smallFlat-chamferMax,hasHub?hubR-ch-chamferMax:Infinity);
 const dimensions={...d,totalHeight:mesh.vertices.reduce((a,v)=>Math.max(a,v[2]),0),wallThickness:wall,crownDistance:d.coneDistance*c-ha*s};
 const low=d.virtualTeeth<2/Math.sin(d.alpha)**2;
 const note=(d.miter?'Коническая прямозубая пара 1:1 (miter). ':'Коническое прямозубое колесо. ')+
  'Делительный конус по расчёту KHK; эвольвента в эквивалентном обратном конусе (приближение Тредгольда), линейные образующие зубьев. ' +
  'Ножка и фаски — геометрические приближения. Не точное станочное профилирование; обязательно проверить зацепление пары на пробной печати. '+
  (d.faceWidth>d.recommendedFaceWidth+1e-7?'Ширина выше общего рекомендуемого предела R/3; геометрическая ширина до 0,4R допустима как паспортная или экспериментальная деталь, без оценки прочности. ':'')+(low?'Малое эквивалентное число зубьев: возможна подрезка ножки/интерференция. ':'')+(ch?'Фаска кромок отверстия/ступицы.':'');
 return {mesh,wall,note,dimensions};
}
