import type {ExtensionParams,ExtensionResult} from './types.ts';
import type {Mesh} from '../model.ts';
import type {Manifold as Solid} from 'manifold-3d';
import {Manifold,toManifold,meshFromManifold} from './manifold.ts';
import {buildFastenerHead,buildFastenerDrive} from './fastener-drives.ts';

const TAU=2*Math.PI,MIN=.025;
const fail=(s:string):never=>{throw Error(s)};
const ok=(b:boolean,m:string)=>{if(!b)fail(m);};
const finite=(...x:number[])=>x.every(Number.isFinite);
type Row={z:number;radius:(a:number)=>number};
type BodyDimensions={
 diameter:number;majorDiameter:number;minorDiameter:number;pitch:number;threadDepth:number;
 shaftLength:number;threadLength:number;gripLength:number;gripDiameter:number;
 tipLength:number;tipDiameter:number;tipRecess:number;turns:number;
 major:number;minor:number;gripR:number;tipR:number;topR:number;threadStart:number;
 threadForm:number;left:boolean;chamfer:number;tipStyle:number;n:number;
};
const fixed=(z:number,r:number):Row=>({z,radius:()=>r});

/** Radial thread-depth coefficient given the actual selected thread form.
 * ISO/Unified 60°: 17H/24 (external basic profile with truncated crest).
 * Whitworth 55°: 0.640327P and rounded root/crest.
 * Tr 30°: 0.5P simplified symmetric metric trapezoidal form, user depth adjustable.
 * These are modelable basic profiles, not clearance-class certification. */
function autoDepth(pitch:number,form:number){
 return pitch*(form===1?.640327:form===2?.5:.613434);
}
function profile(phase:number,form:number,pitch:number,depth:number):number{
 const x=Math.abs(((phase+.5)%1+1)%1-.5);
 if(form===1){
  const fil=.137329,ang=62.5*Math.PI/180,tx=fil*Math.sin(ang),ty=fil*(1-Math.cos(ang)),h=.640327;
  if(x<=tx)return (fil-Math.sqrt(Math.max(0,fil*fil-x*x)))/h;
  if(x>=.5-tx)return 1-(fil-Math.sqrt(Math.max(0,fil*fil-(.5-x)**2)))/h;
  return Math.max(0,Math.min(1,(ty+(x-tx)*Math.tan(ang))/h));
 }
 const crest=form===2?.1830127:.0625,
  flank=depth/(pitch*Math.tan((form===2?75:60)*Math.PI/180));
 return Math.max(0,Math.min(1,(x-crest)/flank));
}
/** Diametral positive fit allowance reduces an external screw thread and
 * its smooth shaft; outerOffset independently compensates outside size.
 * The point and thread runout are contained in the lower threadLength. */
export function fastenerBodyDimensions(p:ExtensionParams):BodyDimensions{
 const diameter=p.fastenerD,L=p.fastenerL,pitch=p.fastenerPitch,manual=p.fastenerDepth,
  requested=p.fastenerThreadL,gripD=p.fastenerGripD,form=p.fastenerThreadType,left=p.fastenerLeft,
  ch=p.fastenerChamfer,tip=p.fastenerTipStyle,n=p.segments;
 const inputTL=p.fastenerTipLength,inputTD=p.fastenerTipDiameter,inputTR=p.fastenerTipRecess;
 ok([56,57,58].includes(p.kind)&&finite(diameter,L,pitch,manual,requested,gripD,form,ch,tip,n,inputTL,inputTD,inputTR,p.clearance,p.outerOffset)&&
   diameter>=.3&&diameter<=250&&L>.1&&L<=700&&pitch>=.1&&pitch<=20&&manual>=0&&requested>=0&&gripD>=0&&
   [0,1,2].includes(form)&&[0,1,2,3,4,5].includes(tip)&&ch>=0&&inputTL>=0&&inputTD>=0&&inputTR>=0&&
   [72,96,144,192,288].includes(n)&&typeof left==='boolean',
   'Проверьте диаметр, длину, шаг, форму резьбы, длину конца и фаски винта.');
 const length=requested===0?L:requested,gripLength=L-length;
 ok(length<=L+1e-8&&length>=pitch*1.1,'Длина резьбовой части должна помещаться в длину стержня и содержать не менее одного полного витка.');
 const major=(diameter+p.outerOffset-p.clearance)/2,depth=manual===0?autoDepth(pitch,form):manual,minor=major-depth;
 ok(major>MIN&&minor>MIN&&depth>.0125,'Резьба слишком глубока для диаметра с учётом компенсации.');
 if(form!==1){
  const crest=form===2?.1830127:.0625,flank=depth/(pitch*Math.tan((form===2?75:60)*Math.PI/180));
  ok(flank>0&&crest+flank<.49,'Глубина резьбы не помещается между витками выбранного шага и угла профиля.');
 }else ok(depth<pitch*.95,'Глубина округлённой резьбы Витворта слишком велика для шага.');
 const gripR=((gripD===0?diameter:gripD)+p.outerOffset-p.clearance)/2;
 ok(gripR>MIN,'Диаметр гладкой части слишком мал после компенсации.');
 const activeTip=[1,2,4,5].includes(tip)||(tip===0&&inputTD>0);
 let tl=0,tr=0,tipR=0,threadStart=0;
 if(activeTip){
  tl=inputTL>0?inputTL:Math.min(length*.24,(tip===0||tip===1)?pitch*.6:tip===2?major*.8:tip===4?diameter*.25:major);
  ok(tl>MIN&&tl<length-Math.max(pitch*.65,MIN),'Конец винта не оставляет места для резьбовой части.');
 }
 if(tip===1||(tip===0&&inputTD>0)){
  tipR=inputTD>0?(inputTD+p.outerOffset-p.clearance)/2:minor-ch;
  ok(tipR>MIN&&tipR<=minor+1e-8,'Плоская площадка кончика должна быть не шире корня резьбы.');

 }else if(tip===4){
  const nominal=inputTD>0?inputTD/2:(Math.min(diameter*.275,minor*.72));
  tipR=inputTD>0?nominal+(p.outerOffset-p.clearance)/2:nominal;
  ok(tipR>MIN&&tipR<minor-MIN&&ch<tipR-MIN&&ch<tl-MIN,'Конец типа цапфа должен быть уже корня резьбы, а его фаска — помещаться в цапфе.');
  threadStart=tl;
 }else if(tip===2){
  // Cone point tapers all the way to the axis, rather than a tiny artificial flat.
  tipR=inputTD>0?(inputTD+p.outerOffset-p.clearance)/2:0;
  ok(inputTD===0||(tipR>=MIN&&tipR<Math.min(minor,major*.5)),'Усечённый конус должен иметь малую площадку на вершине.');
 }else if(tip===5){
  ok(tl<=major+1e-8,'Высота сферического кончика не может превышать радиус винта.');
  tipR=0;
 }else{
  tipR=ch>0?minor-ch:minor;
  ok(tipR>MIN,'Фаска свободного торца слишком велика для корня резьбы.');
 }
 if((tip===0||tip===3)&&tl===0&&ch>0)ok(ch+depth<length-Math.max(MIN,pitch*.45),'Фаска занимает почти всю резьбовую часть.');
 if(tip===3){
  // Cup recess: user diameter, or 70% of the actual core radius after edge bevel.
  const opening=inputTD>0?(inputTD+p.clearance)/2:tipR*.7;
  tr=inputTR>0?inputTR:Math.min(pitch*.60,L*.20);
  ok(opening>MIN&&opening<tipR-MIN&&tr>MIN&&tr<length-Math.max(pitch*.5,MIN),
    'Чашечное углубление пересекает стенку или слишком глубоко.');
  tipR=opening;
 }
 if(tip===4)ok(length-threadStart>=pitch*.9,'Цапфа оставляет меньше одного витка резьбы.');
 const topR=gripLength>1e-8?gripR:major;
 if(p.kind===57)ok(ch<topR-MIN&&ch<L*.35,'Фаска торца гужона слишком велика.');
 const turns=(length-threadStart)/pitch;
 return {diameter,majorDiameter:2*major,minorDiameter:2*minor,pitch,threadDepth:depth,shaftLength:L,threadLength:length,
   gripLength:Math.max(0,gripLength),gripDiameter:2*gripR,tipLength:tl,tipDiameter:tip===5?0:2*tipR,
   tipRecess:tr,turns,major,minor,gripR,tipR,topR,threadStart,threadForm:form,left,chamfer:ch,tipStyle:tip,n};
}
/** A genuine travelling helical surface, sampled at the selected pitch.
 * Each normal cross-section advances phase with z/pitch. Lead/runout and
 * the chosen end envelope clip the actual flanks, not decorative grooves. */
function shaftRaw(d:BodyDimensions,p:ExtensionParams,extend=0):Mesh{
 const {shaftLength:L,threadLength:T,major,minor,pitch,threadDepth:depth,threadForm:form,left,
   tipStyle:tip,tipLength:TL,tipR,threadStart:start,gripLength,gripR,chamfer:ch,n}=d;
 const apex=(tip===2&&tipR===0)||tip===5;
 const run=Math.min(.60*pitch,(T-start)*.25);
 const direction=left?1:-1;
 const topChamfer=p.kind===57&&ch>0?ch:0;
 const threadRadius=(z:number,a:number)=>{
  const fade=Math.min(1,Math.max(0,(T-z)/run));
  let r=major-depth*profile(z/pitch+direction*a/TAU,form,pitch,depth)*fade;
  // Radius envelope for real thread entry and end-point forms.
  if((tip===0||tip===1)&&TL>0&&z<TL)r=Math.min(r,tipR+(major-tipR)*z/TL);
  if(tip===2&&z<TL)r=Math.min(r,tipR+(major-tipR)*z/TL);
  if(tip===5&&z<TL){const capR=(major*major+TL*TL)/(2*TL);r=Math.min(r,Math.sqrt(Math.max(0,2*capR*z-z*z)));}
  if((tip===0||tip===3)&&TL===0&&ch>0&&z<depth+ch)r=Math.min(r,minor-ch+z);
  // A small bevel on the FREE socket end of a headless set screw.
  if(topChamfer>0&&gripLength<1e-8&&z>L-topChamfer)
   r=Math.min(r,major-(z-(L-topChamfer)));
  return r;
 };
 const stepsPerTurn=Math.max(24,Math.min(40,Math.round(n/6))),steps=Math.max(16,Math.ceil((T-start)/pitch*stepsPerTurn));
 ok(steps<=5000&&n*(steps+24)<1_250_000,'Слишком плотная винтовая сетка. Уменьшите детализацию, длину резьбы или число витков.');
 const zs=[start,T,T-run];
 for(let i=1;i<steps;i++)zs.push(start+(T-start)*i/steps);
 if([0,1,2,5].includes(tip)&&TL>0)for(let i=1;i<=8;i++)zs.push(TL*i/8);
 if((tip===0||tip===3)&&TL===0&&ch>0)zs.push(depth+ch);
 if(topChamfer>0&&gripLength<1e-8)zs.push(L-topChamfer);
 const sorted=zs.filter(z=>z>=start-1e-9&&z<=T+1e-9).sort((a,b)=>a-b).filter((z,i,a)=>i===0||z-a[i-1]>1e-8);
 const rows:Row[]=[];
 if(tip===4){
  if(ch>1e-8)rows.push(fixed(0,tipR-ch),fixed(ch,tipR));else rows.push(fixed(0,tipR));
  rows.push(fixed(TL,tipR));
 }
 for(const z of sorted){
  if(apex&&z<1e-9)continue;
  rows.push({z,radius:a=>threadRadius(z,a)});
 }
 if(gripLength>1e-8){
  // A genuine smooth grip above the helical runout. The shoulder may
  // be bevelled, but thread length T and overall shank L remain exact.
  const tr=Math.min(ch,Math.abs(gripR-major),gripLength*.25);
  if(Math.abs(gripR-major)>1e-7){
   rows.push(fixed(T+tr,gripR));
  }
  if(topChamfer>0){
   const start=L-Math.min(topChamfer,gripLength*.3);
   if(rows.at(-1)!.z<start-1e-8)rows.push(fixed(start,gripR));
   rows.push(fixed(L,gripR-topChamfer));
  }else if(L>rows.at(-1)!.z+1e-8)rows.push(fixed(L,gripR));
 }
 // For headed assembly the smooth body extends minimally into the solid
 // underside to guarantee a reliable boolean union; no change in visible length.
 if(extend>0)rows.push(fixed(L+extend,d.topR));
 const vertices:number[][]=[],faces:number[][]=[];
 for(const row of rows)for(let j=0;j<n;j++){
  const a=TAU*j/n,r=row.radius(a);
  ok(Number.isFinite(r)&&r>0,'Нулевой радиус на винтовой поверхности.');
  vertices.push([Math.fround(r*Math.cos(a)),Math.fround(r*Math.sin(a)),Math.fround(row.z)]);
 }
 for(let k=0;k<rows.length-1;k++)for(let j=0;j<n;j++){
  const a=k*n+j,b=k*n+(j+1)%n;faces.push([a,b,b+n],[a,b+n,a+n]);
 }
 for(const top of [false,true]){
  const offset=top?(rows.length-1)*n:0,c=vertices.length,z=top?rows.at(-1)!.z:0;
  vertices.push([0,0,Math.fround(z)]);
  for(let j=0;j<n;j++){
   const a=offset+j,b=offset+(j+1)%n;faces.push(top?[c,a,b]:[c,b,a]);
  }
 }
 let volume=0;
 for(const [a,b,c] of faces){
  const u=vertices[a],v=vertices[b],w=vertices[c],x1=v[0]-u[0],y1=v[1]-u[1],z1=v[2]-u[2],x2=w[0]-u[0],y2=w[1]-u[1],z2=w[2]-u[2],
   x=y1*z2-z1*y2,y=z1*x2-x1*z2,z=x1*y2-y1*x2;
  ok(Math.hypot(x,y,z)>1e-10,'Вырожденная грань резьбы; проверьте глубину, фаски и шаг.');
  volume+=(u[0]*x+u[1]*y+u[2]*z)/6;
 }
 ok(volume>0,'Неправильная ориентация винтовой сетки.');
 return {vertices,faces,volume};
}
type Keep=(s:Solid)=>Solid;
function shaftSolid(d:BodyDimensions,p:ExtensionParams,keep:Keep,extend=0){
 let body=keep(toManifold(shaftRaw(d,p,extend)));
 ok(body.status()==='NoError'&&!body.isEmpty(),'Стержень не образует замкнутую сетку.');
 if(d.tipStyle===3){
  const epsilon=Math.min(.03,d.tipRecess*.2),opening=d.tipR,limit=opening*(1+epsilon/d.tipRecess);
  const cone=keep(Manifold.cylinder(d.tipRecess+epsilon,limit,0,d.n));
  const cutter=keep(cone.translate([0,0,-epsilon]));
  body=keep(body.subtract(cutter));
 }
 return body;
}
function bodyWall(d:BodyDimensions){
 let wall=d.minor;
 if(d.gripLength>0)wall=Math.min(wall,d.gripR);
 if(d.tipStyle===4)wall=Math.min(wall,d.tipR-d.chamfer);
 if(d.tipStyle===3)wall=Math.min(wall,d.minor-d.chamfer-d.tipR);
 if(d.tipStyle===1||d.tipStyle===0)wall=Math.min(wall,d.tipR);
 return wall;
}
function bodyNote(d:BodyDimensions){
 const form=d.threadForm===0?'60° метрическая/Unified':d.threadForm===1?'55° Витворт, скруглённая':'30° трапецеидальная';
 return 'Наружная винтовая резьба '+form+' с действительным шагом '+d.pitch+' мм, '+(d.left?'левая':'правая')+
  '. Резьбовая зона измеряется от конца стержня и включает форму кончика; сбег резьбы моделируется плавно. '+
  (d.threadForm===1?'При ручной глубине профиль и скругления масштабируются. ':'')+
  'Модель для 3D-печати/примерки; не заявлены класс допуска, прочность, момент затяжки и взаимозаменяемость с заводом.';
}
function dimensions(d:BodyDimensions){
 return {nominalDiameter:d.diameter,majorDiameter:d.majorDiameter,minorDiameter:d.minorDiameter,threadMajorDiameter:d.majorDiameter,threadMinorDiameter:d.minorDiameter,
  pitch:d.pitch,threadPitch:d.pitch,threadDepth:d.threadDepth,shankLength:d.shaftLength,shaftLength:d.shaftLength,threadLength:d.threadLength,
  gripLength:d.gripLength,gripDiameter:d.gripDiameter,tipLength:d.tipLength,tipDiameter:d.tipDiameter,
  tipRecess:d.tipRecess,threadTurns:d.turns,leftHand:d.left};
}
/** Exposed for independent geometric regression and dimension metrology. */
export function buildFastenerBody(p:ExtensionParams):ExtensionResult{
 const d=fastenerBodyDimensions(p),all:Solid[]=[],keep:Keep=s=>{all.push(s);return s;};
 try{
  const mesh=d.tipStyle===3?meshFromManifold(shaftSolid(d,p,keep)):shaftRaw(d,p);
  return {mesh,wall:bodyWall(d),note:bodyNote(d),dimensions:{...dimensions(d),totalLength:d.shaftLength,totalHeight:d.shaftLength}};
 }finally{for(const s of Array.from(new Set(all)).reverse())s.delete();}
}
export function buildFastener(p:ExtensionParams):ExtensionResult{
 const d=fastenerBodyDimensions(p),hasHead=p.kind!==57,all:Solid[]=[],keep:Keep=s=>{all.push(s);return s;};
 let headH=0,headD=0,headAcrossFlats=0,driveDepth=0,wall=bodyWall(d);
 try{
  // Head helpers own their intermediate operands. We own all returned solids.
  const overlap=hasHead?Math.min(.035,p.fastenerHeadH>0?p.fastenerHeadH*.10:.035,d.topR*.1):0;
  let body=shaftSolid(d,p,keep,overlap);
  if(hasHead){
   const head=buildFastenerHead(p,d.shaftLength,2*d.topR);
   keep(head.solid);headH=head.headHeight;headD=head.headDiameter;driveDepth=head.driveDepth;
   if('headAcrossFlats' in head&&typeof head.headAcrossFlats==='number')headAcrossFlats=head.headAcrossFlats;
   ok(headH>overlap&&headD>=d.topR*2-MIN,'Головка не покрывает стержень.');
   body=keep(Manifold.union([body,head.solid]));
  }else if(p.fastenerDrive!==0){
   // Socket recess must not penetrate the specified cone/dog/cup/rounded end.
   // Preserve the actual core diameter at the threaded portion of the hole.
   const endZone=Math.max(d.tipRecess,d.tipLength),safeDepth=d.shaftLength-endZone-Math.max(.08,d.threadDepth*.20);
   ok(safeDepth>.05,'Углубление под инструмент не помещается в гужон.');
   const core=Math.min(d.minor,d.gripLength>0?d.gripR:d.major,d.topR-d.chamfer);
   // Simple slot is intentionally open-sided at the end; other socket
   // shapes must stay entirely inside the minimum shaft core.
   const availD=p.fastenerDrive===1?2*(d.topR-d.chamfer):2*core;
   const cutter=buildFastenerDrive(p,d.shaftLength,safeDepth,availD);
   if(cutter){
    keep(cutter);const box=cutter.boundingBox();driveDepth=Math.min(safeDepth,d.shaftLength-box.min[2]);
    body=keep(body.subtract(cutter));
   }
  }
  ok(body.status()==='NoError'&&!body.isEmpty(),'Не удалось объединить замкнутый стержень и головку.');
  const mesh=meshFromManifold(body),pieces=body.decompose();
  try{ok(pieces.length===1,'Головка и стержень получились отдельными телами; проверьте размеры.');}
  finally{for(const s of pieces)s.delete();}
  const finalHeight=mesh.vertices.reduce((m,v)=>Math.max(m,v[2]),-Infinity)-mesh.vertices.reduce((m,v)=>Math.min(m,v[2]),Infinity);
  return {mesh,wall,note:bodyNote(d)+(hasHead?' Форма головки и углубление под инструмент построены геометрически.':p.fastenerDrive!==0?' Реальное углубление инструмента в торце гужона.':' Гужон без углубления.'),
    dimensions:{...dimensions(d),headDiameter:headD,headHeight:headH,headAcrossFlats,driveDepth,totalLength:finalHeight,totalHeight:finalHeight}};
 }finally{for(const s of Array.from(new Set(all)).reverse())s.delete();}
}
