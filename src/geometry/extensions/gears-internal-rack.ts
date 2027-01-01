/** Internal involute ring and straight/helical rack.
 * Basis: normal-module metric basic rack convention (user-adjustable
 * pressure angle). No claim of certified GOST tolerance class, generated
 * trochoidal fillets or guaranteed mesh with an arbitrary mating pinion.
 * Primary manufacturer references:
 * https://khkgears.net/new/gear_knowledge/gear-nomenclature/involute-curve.html
 * https://khkgears.net/new/gear_knowledge/gear-nomenclature/transverse-module.html
 * https://khkgears.net/new/gear_knowledge/gear-nomenclature/root-clearance.html
 * https://khkgears.net/pdf/2025/internal-gears.pdf#page=2
 * https://khkgears.net/pdf/2025/gear-rack.pdf#page=3
 */
import type {ExtensionParams,ExtensionResult} from './types.ts';
import type {Mesh} from '../model.ts';
import type {Manifold as Solid} from 'manifold-3d';
import {Manifold,toManifold,meshFromManifold} from './manifold.ts';
type GearParams=ExtensionParams & {
 gearModule:number;gearTeeth:number;gearPressure:number;gearHelix:number;gearWidth:number;
 gearShift:number;gearBacklash:number;gearClearance:number;gearAddendum:number;gearDedendum:number;
 gearOD:number;gearDimMode:number;gearModuleMode:number;gearRim:number;gearRackLength:number;gearRackBase:number;gearRackMargin:number;gearRackFillet:number;
};
const TAU=2*Math.PI,EPS=1e-8;
const fail=(s:string):never=>{throw Error(s)};
function req(ok:unknown,msg:string):asserts ok {if(!ok)fail(msg)}
function finite(...a:number[]){return a.every(Number.isFinite)}
function mm(v:number){return Number(v.toFixed(5)).toString()}
type Metric={m:number;z:number;w:number;beta:number;cosb:number;an:number;at:number;mt:number;pitch:number;
 shift:number;backlash:number;ha0:number;hf0:number;quality:number};
function spec(p:GearParams):Metric {
 const module=p.gearModule,z=p.gearTeeth,w=p.gearWidth,beta=p.gearHelix*Math.PI/180,alpha=p.gearPressure*Math.PI/180,mode=p.gearModuleMode??0,
  shift=p.gearShift,backlash=p.gearBacklash,ca=p.gearAddendum,cd=p.gearDedendum,clearance=p.gearClearance,quality=p.segments;
 req(finite(module,z,w,beta,alpha,shift,backlash,ca,cd,clearance,quality,mode)&&module>=.05&&module<=100&&[0,1].includes(mode)&&w>.025&&w<=700&&
   Number.isInteger(z)&&z>=1&&z<=2000&&p.gearPressure>=5&&p.gearPressure<=45&&Math.abs(p.gearHelix)<=60&&
   Math.abs(shift)<=3&&backlash>=0&&ca>0&&cd>=0&&clearance>=0&&[72,96,144,192,288].includes(quality),
   'Проверьте модуль, число зубьев, углы, ширину зубчатого венца, коэффициенты и зазоры.');
 const cosb=Math.cos(beta),m=mode===1?module*cosb:module,mt=m/cosb,an=mode===1?Math.atan(Math.tan(alpha)*cosb):alpha,at=Math.atan(Math.tan(an)/cosb),pitch=Math.PI*mt,
  ha0=ca*m,hf0=cd===0?ha0+clearance:cd*m;
 req(hf0>.025,'Глубина впадины должна быть положительной.');
 return {m,z,w,beta,cosb,an,at,mt,pitch,shift,backlash,ha0,hf0,quality};
}
function meshChecked(vertices:number[][],faces:number[][]):Mesh{
 let volume=0;
 for(const [a,b,c] of faces){
  const v=vertices[a],w=vertices[b],q=vertices[c],u=[w[0]-v[0],w[1]-v[1],w[2]-v[2]],t=[q[0]-v[0],q[1]-v[1],q[2]-v[2]];
  const x=u[1]*t[2]-u[2]*t[1],y=u[2]*t[0]-u[0]*t[2],z=u[0]*t[1]-u[1]*t[0];
  req(finite(x,y,z)&&Math.hypot(x,y,z)>1e-10,'Вырожденная грань зубчатой детали. Измените размеры или качество сетки.');
  volume+=(v[0]*x+v[1]*y+v[2]*z)/6;
 }
 req(Number.isFinite(volume)&&volume>0,'Неверный объём зубчатой детали.');
 return {vertices,faces,volume};
}
type Polar=[number,number];
const inv=(a:number)=>Math.tan(a)-a;
const fromRoll=(t:number)=>t-Math.atan(t);
/** Internal tooth flank is the opposite sense from a spur gear:
 * theta(rho)=theta_pitch+inv(acos(rb/rho))-inv(alpha_t).
 * Positive shift here follows the internal ring convention: tips and roots
 * move radially outward and reference tooth thickness becomes smaller.
 * Every flank sample lies on the underlying involute of the base circle.
 */
function internal(p:GearParams):ExtensionResult{
 const g=spec(p),r=g.mt*g.z/2,rb=r*Math.cos(g.at),ha=g.ha0-g.shift*g.m,hf=g.hf0+g.shift*g.m,
  ra=r-ha,rf=r+hf,halfPitch=TAU/(2*g.z),
  s=(Math.PI*g.m/2-2*g.shift*g.m*Math.tan(g.an)-g.backlash)/g.cosb,halfRef=s/(2*r);
 req(g.z>=3&&ha>.025&&hf>.025&&s>.025&&r>.05,'Некорректная высота или толщина внутреннего зуба.');
 const minTeeth=Math.ceil(2*ha/(g.mt*(1-Math.cos(g.at)))-1e-9);
 req(ra>=rb-1e-8,'Вершина внутреннего зуба ниже основной окружности: для полной эвольвенты нужно не менее '+minTeeth+' зубьев при этих углах и высоте зуба. Измените число зубьев, угол давления или профиль.');
 req(rf>ra&&ra>0&&finite(p.gearOD,p.gearRim,p.outerOffset)&&p.gearOD>=0&&p.gearRim>.025,'Проверьте наружный диаметр кольца и толщину обода.');
 const R=(p.gearOD>0?p.gearOD/2:rf+p.gearRim)+p.outerOffset/2,wall=R-rf;
 req(R<=1500&&wall>=p.gearRim-1e-7,'Недостаточно места для наружного обода: увеличьте наружный диаметр или уменьшите требуемую толщину.');
 const t0=Math.sqrt(Math.max(0,(ra/rb)**2-1)),t1=Math.sqrt((rf/rb)**2-1),
  angle=(t:number)=>halfRef+fromRoll(t)-inv(g.at),a0=angle(t0),a1=angle(t1);
 req(a0>0&&2*ra*a0>.025,'Верхняя площадка внутреннего зуба исчезает. Уменьшите addendum/зазор или скорректируйте профиль.');
 req(a1<halfPitch&&2*rf*(halfPitch-a1)>.025,'Соседние эвольвентные зубья перекрывают впадину. Уменьшите высоту/толщину зуба или смещение.');
 const nFlank=Math.max(6,Math.ceil(g.quality/18));
 const nTip=Math.max(2,Math.ceil(2*a0*g.quality/TAU)),nRoot=Math.max(2,Math.ceil((2*halfPitch-2*a1)*g.quality/TAU));
 const rolls=Array.from({length:nFlank+1},(_,i)=>t0+(t1-t0)*i/nFlank);
 const tPitch=Math.tan(g.at);if(!rolls.some(t=>Math.abs(t-tPitch)<1e-8))rolls.push(tPitch);rolls.sort((a,b)=>a-b);
 const loop:Polar[]=[];
 for(let j=0;j<g.z;j++){
  const center=TAU*j/g.z;
  // Left flank descends from the dedendum circle to the inward tip.
  for(let k=rolls.length-1;k>=0;k--){
   const t=rolls[k];
   loop.push([center-angle(t),rb*Math.sqrt(1+t*t)]);
  }
  for(let k=1;k<=nTip;k++)loop.push([center-a0+2*a0*k/nTip,ra]);
  // Right involute ascends back to the root circle.
  for(let k=1;k<rolls.length;k++){
   const t=rolls[k];
   loop.push([center+angle(t),rb*Math.sqrt(1+t*t)]);
  }
  // Next tooth contributes final arc endpoint, avoiding duplicate vertices.
  for(let k=1;k<nRoot;k++)loop.push([center+a1+(2*halfPitch-2*a1)*k/nRoot,rf]);
 }
 const N=loop.length,twist=g.w*Math.tan(g.beta)/r,
  layers=Math.max(1,Math.ceil(Math.abs(twist)/(2*halfPitch)*Math.max(8,g.quality/18)));
 req(2*N*(layers+1)*(p.nx||1)*(p.ny||1)<=1500000,'Сетка слишком плотная: уменьшите ширину, число зубьев, наклон, качество или тираж.');
 const vertices:number[][]=[],faces:number[][]=[];
 for(let j=0;j<=layers;j++){
  const z=g.w*j/layers,t=twist*(j/layers-.5);
  for(const [a] of loop)vertices.push([Math.fround(R*Math.cos(a+t)),Math.fround(R*Math.sin(a+t)),Math.fround(z)]);
  for(const [a,rho] of loop)vertices.push([Math.fround(rho*Math.cos(a+t)),Math.fround(rho*Math.sin(a+t)),Math.fround(z)]);
 }
 for(let j=0;j<layers;j++)for(let k=0;k<N;k++){
  const q=(k+1)%N,a=j*2*N+k,b=j*2*N+q,aa=a+2*N,bb=b+2*N;
  faces.push([a,b,bb],[a,bb,aa]);
  const c=a+N,d=b+N,cc=aa+N,dd=bb+N;
  faces.push([c,dd,d],[c,cc,dd]);
 }
 for(let k=0;k<N;k++){
  const q=(k+1)%N,a=k,b=q,c=k+N,d=q+N,u=layers*2*N;
  faces.push([a,c,d],[a,d,b],[a+u,b+u,d+u],[a+u,d+u,c+u]);
 }
 const mesh=meshChecked(vertices,faces),
  note='Внутреннее эвольвентное кольцо: mₙ='+mm(g.m)+' мм, z='+g.z+', делительный Ø '+mm(2*r)+', основной Ø '+mm(2*rb)+', Ø вершин '+mm(2*ra)+', Ø впадин '+mm(2*rf)+', наружный Ø '+mm(2*R)+' мм. αₜ='+mm(g.at*180/Math.PI)+'°. Впадины замкнуты дугами без расчётной трохоиды; перед сопряжением с пиньоном проверьте эвольвентную, трохоидальную и торцевую интерференцию. Не сертифицированное зубчатое колесо.';
 return {mesh,wall:Math.min(wall,2*ra*a0),note,dimensions:{
  normalModule:g.m,transverseModule:g.mt,normalPressureAngle:g.an*180/Math.PI,transversePressureAngle:g.at*180/Math.PI,
  pitchDiameter:2*r,baseDiameter:2*rb,tipDiameter:2*ra,rootDiameter:2*rf,nominalOutsideDiameter:2*R-p.outerOffset,
  outsideDiameter:2*R,faceWidth:g.w,totalHeight:g.w,toothThickness:s*g.cosb,normalPitch:Math.PI*g.m,transversePitch:g.pitch,
  basePitch:g.pitch*Math.cos(g.at),minimumTeeth:minTeeth,lead:Math.abs(g.beta)<EPS?0:TAU*r/Math.tan(g.beta),
  addendum:ha,dedendum:hf,rimThickness:wall,toothCount:g.z,transverseBacklash:g.backlash/g.cosb
 }};
}
type XY=[number,number];
/** Section is x-monotone. Each vertical slice is a quad bounded by the
 * straight, analytical rack flank, not a series of triangles stuck onto
 * the base. Both end caps are triangulated without internal overlaps. */
function rackPrism(top:XY[],w:number,shift:number):Mesh{
 const n=top.length,vertices:number[][]=[],faces:number[][]=[];
 for(const upper of [false,true]){
  const dx=shift*(upper?.5:-.5),z=upper?w:0;
  for(const [x,y] of top)vertices.push([Math.fround(x+dx),0,z]);
  for(const [x,y] of top)vertices.push([Math.fround(x+dx),Math.fround(y),z]);
 }
 for(let k=0;k<n-1;k++){
  const a=k,b=k+1,c=k+n,d=b+n,A=a+2*n,B=b+2*n,C=c+2*n,D=d+2*n;
  // Clockwise lower cap, CCW upper cap.
  faces.push([a,c,d],[a,d,b],[A,B,D],[A,D,C]);
  // Bottom and tooth-contour faces.
  faces.push([a,b,B],[a,B,A],[c,D,d],[c,C,D]);
 }
 const left=0,right=n-1;
 faces.push([left,left+2*n,left+3*n],[left,left+3*n,left+n],
  [right,right+n,right+3*n],[right,right+3*n,right+2*n]);
 return meshChecked(vertices,faces);
}
function rack(p:GearParams):ExtensionResult{
 const g=spec(p),B=p.gearRackBase,margin=p.gearRackMargin,span=g.z*g.pitch,
  L=p.gearRackLength===0?span+2*margin:p.gearRackLength,shift=g.w*Math.tan(g.beta);
 req(finite(B,margin,L)&&B>.025&&margin>=0&&L>=span+2*margin-1e-6&&L<=1500,
   'Длина рейки не вмещает указанное число зубьев и торцевые поля. Шаг не масштабируется: нужно не менее '+mm(span+2*margin)+' мм.');
 const ha=g.ha0+g.shift*g.m,hf=g.hf0-g.shift*g.m,sp=(Math.PI*g.m/2+2*g.shift*g.m*Math.tan(g.an)-g.backlash)/g.cosb,
  topHeight=B+ha+hf,tip=sp/2-ha*Math.tan(g.at),root=sp/2+hf*Math.tan(g.at);
 req(ha>.025&&hf>.025&&tip>.0125&&root<g.pitch/2-.0125&&sp>0,
   'Проверьте профиль рейки: вершина и впадина должны иметь положительную ширину.');
 // The circular reference root fillet is defined in the NORMAL plane;
 // scaling its x-coordinate by 1/cos(beta) gives the correct transverse
 // ellipse on a helical rack, still tangent to its true straight flank.
 const filletFactor=p.gearRackFillet??.38,filletR=filletFactor*g.m,
  turn=Math.PI/2-g.an,t=filletR*Math.tan(turn/2),tx=t/g.cosb,
  rise=t*Math.cos(g.an);
 req(finite(filletFactor)&&filletFactor>=0&&root+tx<g.pitch/2-.0125&&rise<ha+hf-.025,
   'Скругление впадины не помещается между соседними зубьями или целиком занимает боковую грань. Уменьшите радиус.');
 const arcSteps=Math.max(4,Math.min(32,Math.ceil(turn*g.quality/TAU)));
 const top:XY[]=[];
 function point(x:number,y:number){const last=top.at(-1);if(last&&Math.abs(last[0]-x)<EPS&&Math.abs(last[1]-y)<EPS)return;top.push([x,y]);}
 const straight=Math.abs(shift)<EPS;
 // On a helical rack the tooth-traces are sheared through the face width,
 // but the rectangular blank is not. Overrun extra teeth and clip the
 // periodic pattern at the exact end planes of the active section.
 const pad=straight?0:Math.ceil(Math.abs(shift)/(2*g.pitch))+2;
 const count=g.z+2*pad,ext=count*g.pitch;
 req(count*(p.nx||1)*(p.ny||1)<100000,'Слишком много зубьев в массиве.');
 point(straight?-L/2:-ext/2,B);
 for(let i=0;i<count;i++){
  const c=-ext/2+(i+.5)*g.pitch;
  if(filletR>EPS){
   const lc=c-root-tx,rc=c+root+tx;
   for(let j=0;j<=arcSteps;j++){
    const a=-Math.PI/2+turn*j/arcSteps;
    point(lc+filletR*Math.cos(a)/g.cosb,B+filletR*(1+Math.sin(a)));
   }
   point(c-tip,topHeight);point(c+tip,topHeight);
   for(let j=0;j<=arcSteps;j++){
    const a=-Math.PI+g.an+turn*j/arcSteps;
    point(rc+filletR*Math.cos(a)/g.cosb,B+filletR*(1+Math.sin(a)));
   }
  }else{
   point(c-root,B);point(c-tip,topHeight);point(c+tip,topHeight);point(c+root,B);
  }
 }
 point(straight?L/2:ext/2,B);
 let mesh:Mesh;
 if(straight)mesh=rackPrism(top,g.w,0);
 else{
  const kept:Solid[]=[];
  const keep=(s:Solid)=>{kept.push(s);return s};
  try{
   const raw=keep(toManifold(rackPrism(top,g.w,shift)));
   const clip=keep(keep(Manifold.cube([span,topHeight+2,g.w+2],false)).translate([-span/2,-1,-1]));
   const teeth=keep(Manifold.intersection([raw,clip]));
   const blank=keep(keep(Manifold.cube([L,B,g.w],false)).translate([-L/2,0,0]));
   const part=keep(Manifold.union([teeth,blank]));
   req(part.status()==='NoError'&&!part.isEmpty(),'Не удалось обрезать косозубую рейку по прямоугольной заготовке.');
   // Remove zero-area coplanar triangulation slivers introduced by the
   // clipped-tooth/base union, without changing millimetre geometry.
   mesh=meshFromManifold(keep(part.simplify(1e-6)));
  }finally{for(const t of Array.from(new Set(kept)).reverse())t.delete()}
 }
 return {mesh,wall:Math.min(B,tip*2*Math.cos(g.beta)),
  note:'Зубчатая рейка базового прямолинейного контура. mₙ='+mm(g.m)+', поперечный шаг '+mm(g.pitch)+', зубьев на средней линии '+g.z+', длина '+mm(L)+', высота делительной линии '+mm(B+hf)+', αₜ='+mm(g.at*180/Math.PI)+'°, наклон '+mm(p.gearHelix)+'°. Радиус впадины в нормальной плоскости '+mm(filletR)+' мм. Смещение меняет положение делительной линии, а боковой зазор — толщину зуба. Торцевые зубья косозубой рейки обрезаются прямоугольными границами рабочей зоны. Для печатной примерки.',dimensions:{
   normalModule:g.m,transverseModule:g.mt,normalPressureAngle:g.an*180/Math.PI,transversePressureAngle:g.at*180/Math.PI,
   rackLength:L,rackHeight:topHeight,rackBaseHeight:B,pitchLineHeight:B+hf,faceWidth:g.w,totalHeight:g.w,
   toothCount:g.z,toothThickness:sp*g.cosb,normalPitch:Math.PI*g.m,transversePitch:g.pitch,
   basePitch:g.pitch*Math.cos(g.at),addendum:ha,dedendum:hf,transverseBacklash:g.backlash/g.cosb,endMargin:(L-span)/2,rackFilletRadius:filletR,rackFilletCoefficient:filletFactor
  }};
}
export function buildGearsInternalRack(p:ExtensionParams):ExtensionResult{
 if(p.kind===53)return internal(p as GearParams);
 if(p.kind===54)return rack(p as GearParams);
 return fail('Неизвестный профиль внутреннего колеса/рейки.');
}
