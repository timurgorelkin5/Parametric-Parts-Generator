import type {Mesh} from '../model.ts';
import type {ExtensionParams,ExtensionResult} from './types.ts';
import type {Manifold as Solid} from 'manifold-3d';
import {Manifold,toManifold,meshFromManifold} from './manifold.ts';

type Ring={z:number;r:number|((a:number)=>number)};
const TAU=2*Math.PI;
const EPS=.08;
const gap=(s:string):never=>{throw new Error(s)};
const finite=(...x:number[])=>x.every(Number.isFinite);
function validateWall(...x:number[]) {const w=Math.min(...x);if(!Number.isFinite(w)||w<=.025)gap('Недостаточная толщина стенки. Проверьте диаметры, прорези, фаски и резьбу.');return w;}
function radial(z:number,r:number|((a:number)=>number)):Ring{return {z,r};}
function rings(points:[number,number][]):Ring[]{return points.filter((a,j)=>!j||a[0]!==points[j-1][0]||a[1]!==points[j-1][1]).map(([z,r])=>radial(z,r));}
function innerRings(h:number,ri:number,c:number):Ring[]{return rings(c>EPS/10?[[0,ri+c],[c,ri],[h-c,ri],[h,ri+c]]:[[0,ri],[h,ri]]);}
function cylinderRings(h:number,r:number,c:number):Ring[]{return rings(c>EPS/10?[[0,r-c],[c,r],[h-c,r],[h,r-c]]:[[0,r],[h,r]]);}
/** Construct connected closed annulus. Ring transitions at equal z form shoulders. */
function annulus(outer:Ring[],inner:Ring[],n:number):Mesh{
 const vertices:number[][]=[],faces:number[][]=[];
 const add=(rows:Ring[],reverse:boolean)=>{
  const base=vertices.length;
  for(const row of rows)for(let k=0;k<n;k++){const a=k*TAU/n,r=typeof row.r==='number'?row.r:row.r(a);vertices.push([Math.fround(r*Math.cos(a)),Math.fround(r*Math.sin(a)),Math.fround(row.z)]);}
  for(let j=0;j<rows.length-1;j++)for(let k=0;k<n;k++){
   const a=base+j*n+k,b=base+j*n+(k+1)%n;
   if(reverse)faces.push([a,b+n,b],[a,a+n,b+n]);else faces.push([a,b,b+n],[a,b+n,a+n]);
  }
  return base;
 };
 const o=add(outer,false),i=add(inner,true),ot=(outer.length-1)*n,it=i+(inner.length-1)*n;
 for(let k=0;k<n;k++){const m=(k+1)%n;faces.push([o+k,i+k,i+m],[o+k,i+m,o+m],[ot+k,ot+m,it+m],[ot+k,it+m,it+k]);}
 let volume=0;for(const [a,b,c] of faces){const x=vertices[a],y=vertices[b],z=vertices[c];volume+=(x[0]*(y[1]*z[2]-y[2]*z[1])+x[1]*(y[2]*z[0]-y[0]*z[2])+x[2]*(y[0]*z[1]-y[1]*z[0]))/6;}
 if(!(volume>0))gap('Некорректная геометрия втулки.');
 return {vertices,faces,volume};
}
function solidScope<T>(run:(keep:(s:Solid)=>Solid)=>T):T {const all:Solid[]=[];const keep=(s:Solid)=>{all.push(s);return s};try{return run(keep)}finally{for(const s of Array.from(new Set(all)).reverse())s.delete();}}
function profilesBase(p:ExtensionParams){
 if(!finite(p.od,p.id,p.clearance,p.outerOffset,p.height,p.ch,p.ich)||p.height<=.1||p.height>500||p.od<=0||p.id<=0||p.ch<0||p.ich<0||Math.max(p.ch,p.ich)*2>=p.height)gap('Проверьте размеры втулки и фаски.');
 if(![72,96,144,192,288].includes(p.segments))gap('Неподдерживаемое качество сетки.');
 const R=(p.od+p.outerOffset)/2,ri=(p.id+p.clearance)/2,h=p.height;
 if(ri<=.025||R<=.025)gap('Отверстие и наружный диаметр должны быть положительными.');
 return {R,ri,h,n:p.segments,c:p.ch,ci:p.ich};
}
function box(keep:(s:Solid)=>Solid,size:[number,number,number],at:[number,number,number]):Solid{return keep(keep(Manifold.cube(size,false)).translate(at));}
function transverseHole(keep:(s:Solid)=>Solid,r:number,length:number,x:number,z:number,y=0):Solid {
 const s=keep(Manifold.cylinder(length,r,r,48,true));return keep(keep(s.rotate([90,0,0])).translate([x,y,z]));
}
function splitClamp(p:ExtensionParams):ExtensionResult {
 const {R,ri,h,n,c,ci}=profilesBase(p),slot=p.splitGap,b=p.boltDiameter/2,x=p.boltSpacing/2,lug=p.clampLug,cb=p.tapDepth;
 if(!finite(slot,b,x,lug,cb)||slot<=.05||slot>=2*ri||b<=0||x<=0||lug<0||cb<0||cb>R)gap('Проверьте ширину разреза, крепёж и размеры ушек.');
 // The two transverse fasteners do not break into the shaft opening or axial end face.
 let wall=validateWall(R-ri-c-ci,x-b-ri-ci,h/2-b,R+lug-x-b);
 if(x>=R+lug || slot/2>=R)gap('Крепёж выходит за границы зажима.');
 return solidScope(keep=>{
  let body=keep(toManifold(annulus(cylinderRings(h,R,c),innerRings(h,ri,ci),n)));
  // Optional external ears, flush to the central barrel and symmetrically mirrored at +/-X.
  if(lug>EPS/10){
   const lip=Math.min(R*.25,Math.max(b*1.6,.5)),halfY=Math.min(R,Math.max(b*1.6,Math.sqrt(Math.max(0,R*R-Math.min(R-.02,x)**2))));
   const a=box(keep,[lug+lip,2*halfY,h-c],[R-lip,-halfY,c*.5]);
   const b2=box(keep,[lug+lip,2*halfY,h-c],[-R-lug,-halfY,c*.5]);
   body=keep(Manifold.union([body,a,b2]));
  }
  const bbox=R+lug+2;
  const split=box(keep,[2*bbox,slot,h+2],[-bbox,-slot/2,-1]);
  const holes:Solid[]=[split];
  for(const bx of [-x,x]){
   holes.push(transverseHole(keep,b,2*bbox,bx,h/2));
   if(cb>EPS/10){
    const headR=1.5*b;
    if(headR>=h/2 || x-headR<=ri+ci)gap('Углубление головки пересекает торец или основное отверстие.');
    const outerY=Math.sqrt(Math.max(0,R*R-Math.min(R,x)**2));
    const seat=outerY-cb;
    if(seat<=slot/2+.1)gap('Углубление головки слишком глубокое.');
    const start=bbox,center=(start+seat)/2;
    holes.push(transverseHole(keep,headR,start-seat+.02,bx,h/2,bx<0?center:-center));
    wall=Math.min(wall,x-headR-ri-ci,h/2-headR);
   }
  }
  const result=keep(Manifold.difference([body,...holes]));
  return {mesh:meshFromManifold(result),wall,note:'Двухсоставное разрезное кольцо типа Ruland MSP с поперечными отверстиями. Нарезка и закладные винтовые элементы уточняются под фактический крепёж; ненагруженный прототип.'};
 });
}
function threadWave(phase:number,form:number){
 const x=Math.abs(((phase+.5)%1+1)%1-.5);
 if(form===1){const fil=.137329,tx=fil*Math.sin(62.5*Math.PI/180),ty=fil*(1-Math.cos(62.5*Math.PI/180)),d=.640327;if(x<=tx)return (fil-Math.sqrt(Math.max(0,fil*fil-x*x)))/d;if(x>=.5-tx)return 1-(fil-Math.sqrt(Math.max(0,fil*fil-(.5-x)**2)))/d;return Math.max(0,Math.min(1,(ty+(x-tx)*Math.tan(62.5*Math.PI/180))/d));}
 return Math.max(0,Math.min(1,(x-.0625)/.375));
}
function taperedSleeve(p:ExtensionParams):ExtensionResult {
 const {R,ri,h,n,c,ci}=profilesBase(p),slot=p.slotWidth,length=p.threadLen,pitch=p.pitch,major=(p.threadD+p.outerOffset)/2;
 const depth=p.threadDepth===0?(p.threadType===1?.640327:.613434)*pitch:p.threadDepth,minor=major-depth;
 if(!finite(slot,length,pitch,major,depth)||slot<=.05||slot>=ri*2||pitch<.35||pitch>10||length<pitch*1.25||length>=h||depth<=0||depth>pitch*2||major>500)gap('Проверьте прорезь, глубину, шаг и длину наружной резьбы.');
 const coneL=h-length,slope=1/24; // 1:12 is the diameter taper, radius grows by L/24.
 const large=R+coneL*slope;
 if(c>=coneL || major>large+1e-6)gap('Резьба не помещается на конусе 1:12. Проверьте малый диаметр конуса или наружный диаметр резьбы.');
 const wall=validateWall(R-ri-c-ci,minor-ri-ci);
 const outer:Ring[]=c>EPS/10?rings([[0,R-c],[c,R+c*slope],[coneL,large]]):rings([[0,R],[coneL,large]]);
 const count=Math.ceil(length/pitch*28);if(count>2200||count*n>800000)gap('Слишком много витков резьбы.');
 // Smooth root-diameter runout at each end, then complete sinusoidal helical phase.
 for(let j=0;j<=count;j++){
  const z=j*length/count,fade=Math.min(1,z/(pitch*.6),(length-z)/(pitch*.6));
  const rr=fade===0?minor:(a:number)=>minor+depth*(1-threadWave(z/pitch+(p.left?1:-1)*a/TAU,p.threadType))*fade;
  if(j===0&&Math.abs(minor-large)<1e-8)continue;
  outer.push(radial(coneL+z,rr));
 }
 const inner=innerRings(h,ri,ci),bound=Math.max(large,major)+2;
 return solidScope(keep=>{
  const raw=keep(toManifold(annulus(outer,inner,n)));
  const slit=box(keep,[bound,slot,h+2],[0,-slot/2,-1]);
  const result=keep(raw.subtract(slit));
  return {mesh:meshFromManifold(result),wall,note:'Коническая втулка типа SKF H: конусность по диаметру 1:12, сквозной продольный разрез и наружная винтовая резьба. Гайка и стопорная шайба не входят; размерный прототип.'};
 });
}
function snapBushing(p:ExtensionParams):ExtensionResult{
 const {R,ri,h,n,c,ci}=profilesBase(p),fl=(p.flange+p.outerOffset)/2,fh=p.flangeH,panel=p.panelThickness,tabs=p.snapTabs,step=p.snapHeight,w=p.slotWidth;
 if(!finite(fl,fh,panel,tabs,step,w)||fl<=R||fh<=0||panel<=0||!Number.isInteger(tabs)||tabs<2||tabs>12||step<=.025||w<=.05||c>=fh)gap('Проверьте буртик, количество защёлок, высоту уступа и прорези.');
 const shoulder=fh+panel,tip=Math.max(.35,Math.min(step*.8,R-ri-.12)),baseZ=fh+Math.max(.15,Math.min(panel*.25,1.0));
 if(shoulder>=h-.35||baseZ>=shoulder||w>=TAU*ri/tabs*.65||R+step>fl+.05)gap('Защёлки не помещаются: уменьшите толщину панели, ширину прорезей или высоту выступа.');
 const wall=validateWall(R-ri,fl-ri-c-ci,R-tip-ri-ci);
 const points:[number,number][]=[];
 if(c>EPS/10)points.push([0,fl-c],[c,fl]);else points.push([0,fl]);
 points.push([fh,fl],[fh,R],[shoulder,R],[shoulder,R+step],[h,R-tip]);
 const outer=rings(points),inner=innerRings(h,ri,ci),bound=Math.max(R+step,fl)+2;
 return solidScope(keep=>{
  const raw=keep(toManifold(annulus(outer,inner,n)));
  const slots:Solid[]=[];
  for(let k=0;k<tabs;k++){
   const cut=box(keep,[bound,w,h-baseZ+1],[0,-w/2,baseZ]);
   slots.push(keep(cut.rotate([0,0,k*360/tabs])));
  }
  const result=keep(Manifold.difference([raw,...slots]));
  return {mesh:meshFromManifold(result),wall,note:'Защёлкивающаяся втулка типа Heyco SB, радиальные фиксаторы с раздельными прорезями и регулируемым уступом. Геометрия упрощена для печати; гибкость зависит от материала и ориентации слоёв.'};
 });
}
export function buildClamp(p:ExtensionParams):ExtensionResult {
 if(p.kind===9)return splitClamp(p);
 if(p.kind===14)return taperedSleeve(p);
 if(p.kind===15)return snapBushing(p);
 return gap('Неизвестный профиль втулки.');
}
