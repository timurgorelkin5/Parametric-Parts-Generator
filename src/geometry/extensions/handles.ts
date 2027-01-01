/** Printable dimensional adaptations of Elesa VCT.40 B-M8 / EBP.110-B M5,
 * Veritas Parf dogs and Ganter GN 40. Hardware/material/load ratings are NOT
 * reproduced. Raw geometry in mm before root mirror/shrink or bed placement. */
import type {Mesh} from '../model.ts';
import type {ExtensionParams,ExtensionResult} from './types.ts';
import {M,Manifold,meshFromManifold} from './manifold.ts';
import type {Manifold as Solid} from 'manifold-3d';
const TAU=2*Math.PI, E=1e-6;
const bad=(message:string):never=>{throw Error(message);};
function ok(value:boolean,message:string){if(!value)bad(message);}
const R=(z:number,r:number|((a:number)=>number))=>({z,r});
type Row=ReturnType<typeof R>;
const unit=(x:number)=>Math.max(0,Math.min(1,x));
function common(p:ExtensionParams){ok([72,96,144,192,288].includes(p.segments)&&[p.ch,p.ich,p.clearance,p.outerOffset].every(Number.isFinite)&&p.ch>=0&&p.ich>=0&&Math.abs(p.clearance)<=3&&Math.abs(p.outerOffset)<=3,'Проверьте качество, фаски и компенсации размеров.');}
function wall(t:number){ok(Number.isFinite(t)&&t>.025,'Параметры пересекают стенку или дно детали.');return t;}
/** Surface of revolution/generalized radial loft. Segments may be coplanar
 * at shoulders. Poles have one vertex, so solid ends contain no zero faces. */
function surface(rows:Row[],n:number,closed=false):Mesh{
 const vertices:number[][]=[],faces:number[][]=[];
 const loops=rows.map(({z,r})=>{const idx:number[]=[];if(r===0){idx.push(vertices.length);vertices.push([0,0,z]);return idx;}
  for(let i=0;i<n;i++){const a=TAU*i/n,v=typeof r==='number'?r:r(a);ok(Number.isFinite(v)&&v>.01,'Недопустимый радиус сечения.');idx.push(vertices.length);vertices.push([v*Math.cos(a),v*Math.sin(a),z]);}return idx;});
 for(let k=0;k<loops.length-1+(closed?1:0);k++){
  const A=loops[k],B=loops[(k+1)%loops.length];for(let i=0;i<n;i++){const j=(i+1)%n;
   if(A.length===1)faces.push([A[0],B[j],B[i]]);else if(B.length===1)faces.push([A[i],A[j],B[0]]);else faces.push([A[i],A[j],B[j]],[A[i],B[j],B[i]]);
  }}
 let volume=0;for(const [a,b,c] of faces){const [x,y,z]=vertices[a],[u,v,w]=vertices[b],[i,j,k]=vertices[c];volume+=(x*(v*k-w*j)+y*(w*i-u*k)+z*(u*j-v*i))/6;}
 ok(Number.isFinite(volume)&&volume>0,'Неверный объём модели.');return {vertices,faces,volume};
}
function roundedWhitworth(x:number){const r=.137329,a=62.5*Math.PI/180,t=r*Math.sin(a),y=r*(1-Math.cos(a));
 if(x<t)return (r-Math.sqrt(Math.max(0,r*r-x*x)))/.640327;if(x>.5-t)return 1-(r-Math.sqrt(Math.max(0,r*r-(.5-x)**2)))/.640327;return unit((y+(x-t)*Math.tan(a))/.640327);}
/** Inner cavity rows in order mouth -> blind floor. Handedness is in model
 * coordinates and independent of which face the socket opens on. */
function socket(p:ExtensionParams,mouth:number,dir:1|-1,threaded:boolean){
 const d=p.blindDepth,ci=p.ich,z=(s:number)=>mouth+dir*s;
 ok(Number.isFinite(d)&&d>ci+.025&&d<p.height-.025,'Глухое гнездо должно оставлять дно. Фаска не может быть глубже гнезда.');
 if(!threaded){const ap=(p.grip+p.clearance)/2;ok(ap>.05&&Number.isFinite(ap),'Укажите размер гайки под ключ.');const hex=(s:number)=>(a:number)=>s/Math.cos(((a+Math.PI/6)%(Math.PI/3))-Math.PI/6);
  const rows=[R(z(0),hex(ap+ci))];if(ci>E)rows.push(R(z(ci),hex(ap)));rows.push(R(z(d),hex(ap)));return {rows,r:(ap+ci)/Math.cos(Math.PI/6)};}
 const pitch=p.pitch,major=(p.threadD+p.clearance)/2,depth=p.threadDepth===0?(p.threadType===1?.640327:.541266)*pitch:p.threadDepth,minor=major-depth;
 const len=p.innerThreadLen===0?d:p.innerThreadLen;
 ok([pitch,major,minor,depth,len].every(Number.isFinite)&&pitch>=.1&&pitch<=10&&depth>0&&minor>.05&&len<=d&&len-ci>=pitch*1.25&&[0,1].includes(p.threadType),'Проверьте диаметр, тип, фактическую длину, шаг и глубину резьбы; требуется минимум 1,25 витка.');
 const count=Math.ceil((len-ci)*28/pitch);ok(count*p.segments*p.nx*p.ny<2000000,'Уменьшите качество сетки, число витков или размеры массива.');
 const rows=[R(z(0),major+ci)];if(ci>E)rows.push(R(z(ci),major));
 for(let k=1;k<count;k++){const s=ci+(len-ci)*k/count,zr=z(s),start=unit(1-(s-ci)/(.55*pitch)),end=unit(1-(len-s)/(.55*pitch));
  rows.push(R(zr,a=>{const v=zr/pitch+(p.left?1:-1)*a/TAU,x=Math.abs(v-Math.round(v));const f=p.threadType===1?roundedWhitworth(x):unit((x-.125)/.3125);return start*major+end*minor+(1-start-end)*(major-depth*f);}));}
 rows.push(R(z(len),minor));if(d-len>E)rows.push(R(z(d),minor));return {rows,r:major+ci};
}
function star(p:ExtensionParams):ExtensionResult{
 const r=(p.od+p.outerOffset)/2,h=p.height,c=p.ch,l=p.lobes,d=p.lobeDepth,neck=.62*r,shoulder=.32*h;
 ok([r,h,l,d].every(Number.isFinite)&&r>0&&h>.1&&h<=700&&Number.isInteger(l)&&l>=3&&l<=24&&d>.01&&d<r-.05&&c<Math.min(shoulder,h*.2,r-d),'Проверьте диаметр, высоту, число и глубину лепестков или наружную фаску.');
 ok([0,1].includes(p.insertMode),'Выберите гайку или внутреннюю резьбу.');const b=socket(p,0,1,p.insertMode===1);
 const t=wall(Math.min(neck-c-b.r,r-d-c-b.r,h-p.blindDepth));
 const scallop=(off:number)=>(a:number)=>r-off-d*(1-Math.cos(l*a))*.5;
 const rows=[R(p.blindDepth,0),...b.rows.reverse(),R(0,neck-c)];if(c>E)rows.push(R(c,neck));
 rows.push(R(shoulder,neck),R(shoulder+h*.11,scallop(0)),R(h-c,scallop(0)));if(c>E)rows.push(R(h,scallop(c)));rows.push(R(h,0));
 // 12*l subdivisions puts exact vertices on hex flats/corners and all lobe extrema.
 const q=12*l,n=q*Math.ceil(p.segments/q);return {mesh:surface(rows,n),wall:t,note:'Ручка Ø40/M8 по мотивам Elesa VCT; гнездо под покупную гайку либо глухая модельная резьба.'};
}
function dog(p:ExtensionParams):ExtensionResult{
 const s=(p.od+p.outerOffset)/2,r=(p.flange+p.outerOffset)/2,h=p.height,f=p.flangeH,c=p.ch,ci=p.id>0?p.ich:0,b=p.id>0?(p.id+p.clearance)/2:0;
 ok([s,r,h,f,b,p.id].every(Number.isFinite)&&r>s&&p.id>=0&&s>0&&f>0&&h<=700&&h>f&&c>=0&&2*c<f&&c<h-f&&c<r-s&&2*ci<h&&(p.id===0||b>.025),'Проверьте длину штифта, высоту и диаметр шляпки, отверстие и фаски.');
 const t=wall(Math.min(s-c-b-ci,r-c-b-ci,f));
 const rows=[R(0,s-c)];if(c>E)rows.push(R(c,s));rows.push(R(h-f,s),R(h-f,r-c));if(c>E)rows.push(R(h-f+c,r),R(h-c,r));rows.push(R(h,r-c));
 if(b===0){rows.unshift(R(0,0));rows.push(R(h,0));}else{rows.push(R(h,b+ci));if(ci>E)rows.push(R(h-ci,b),R(ci,b));rows.push(R(0,b+ci));}
 return {mesh:surface(rows,p.segments,b!==0),wall:t,note:'Верстачный упор для MFT: ориентир Veritas Parf Dog Ø19,90 мм, шляпка Ø25×10 мм. Отверстие отключается значением 0.'};
}
function foot(p:ExtensionParams):ExtensionResult{
 const r=(p.od+p.outerOffset)/2,boss=(p.grip+p.outerOffset)/2,c=p.ch,round=p.cornerRadius,h=p.height,f=p.flangeH;
 ok([r,boss,round,h,f].every(Number.isFinite)&&round>=0&&h<=700&&f>0&&f<h&&round+c<f&&2*c<h-f&&round<r&&boss<r-c&&boss>c,'Проверьте подошву, диаметр ступицы, высоту, радиус и фаски опоры.');
 const b=socket(p,h,-1,true),t=wall(Math.min(boss-c-b.r,h-p.blindDepth));
 const rows=[R(0,0),R(0,r-round)];if(round>E){const count=Math.max(4,Math.ceil(p.segments/12));for(let j=1;j<=count;j++){const a=j*Math.PI/(2*count);rows.push(R(round*(1-Math.cos(a)),r-round+round*Math.sin(a)));}}
 if(c>E)rows.push(R(f-c,r));rows.push(R(f,r-c),R(f,boss));if(c>E)rows.push(R(h-c,boss));rows.push(R(h,boss-c),...b.rows,R(h-p.blindDepth,0));
 return {mesh:surface(rows,p.segments),wall:t,note:'Размерный аналог подошвы GN 40: только лёгкие устройства. Печатная глухая резьба, без шарнирного шпинделя и паспортной нагрузки.'};
}
function handle(p:ExtensionParams):ExtensionResult{
 const L=p.rectLength+p.outerOffset,W=p.armWidth+p.outerOffset,T=p.armThickness,H=p.legHeight,h=H+T,s=p.boltSpacing,c=p.ch,ci=p.ich,b=p.boltDiameter>0?(p.boltDiameter+p.clearance)/2:0,d=p.blindDepth,half=(L-s)/2,inner=s-L/2;
 ok([L,W,T,H,s,c,ci,b,d,p.boltDiameter].every(Number.isFinite)&&L<=700&&W>0&&T>.1&&H>.1&&inner>.1&&half>.1&&p.boltDiameter>=0&&c<Math.min(T,H,inner/2,half)&&
  (p.boltDiameter===0||(b>.025&&d>ci+.025&&d<h-.025)),'Проверьте длину рукоятки, межосевое расстояние, ширину стоек, фаски и глубину двух гнёзд.');
 const t=wall(Math.min(T,W/2,half,...(b?[half-b-ci,W/2-b-ci,h-d]:[])));
 type V=[number,number];const pts:V[]=[];const point=(x:number,y:number)=>{const prev=pts.at(-1);if(!prev||Math.hypot(x-prev[0],y-prev[1])>1e-7)pts.push([x,y]);};
 const arc=(x:number,y:number,r:number,aa:number,bb:number)=>{if(r<E){point(x,y);return;}const n=Math.max(4,Math.ceil(p.segments/8));for(let i=0;i<=n;i++){const a=aa+(bb-aa)*i/n;point(x+r*Math.cos(a),y+r*Math.sin(a));}};
 // True U bridge, extruded across its width. Inner concave radii meet the
 // horizontal grip continuously, unlike three overlapping cuboids.
 point(-L/2,0);point(-inner,0);arc(-inner+c,H-c,c,Math.PI,Math.PI/2);arc(inner-c,H-c,c,Math.PI/2,0);point(inner,0);point(L/2,0);
 arc(L/2-c,h-c,c,0,Math.PI/2);arc(-L/2+c,h-c,c,Math.PI/2,Math.PI);
 const cross=new M.CrossSection([pts]),all:Solid[]=[],keep=(v:Solid)=>{all.push(v);return v;};
 try{const shell=keep(keep(keep(cross.extrude(W)).rotate([90,0,0])).translate([0,W/2,0]));const cuts:Solid[]=[];
  if(b>0)for(const x of [-s/2,s/2]){cuts.push(keep(keep(Manifold.cylinder(d+.1,b,b,p.segments)).translate([x,0,-.1])));if(ci>E){cuts.push(keep(keep(Manifold.cylinder(ci+.1,b+ci+.1,b,p.segments)).translate([x,0,-.1])));}}
  const final=cuts.length?keep(Manifold.difference([shell,...cuts])):shell;
  return {mesh:meshFromManifold(final),wall:t,note:'П-образная рукоять с двумя независимыми от перемычки крепёжными гнёздами: L116 / шаг 93,5 / M5 по Elesa EBP.110-B. Металлические вставки не входят.'};
 }finally{for(const m of [...new Set(all)].reverse())m.delete();cross.delete();}
}
export function buildHandles(p:ExtensionParams):ExtensionResult{common(p);switch(p.kind){case 36:return star(p);case 40:return dog(p);case 42:return handle(p);case 45:return foot(p);default:return bad('Неизвестный профиль ручки или опоры.');}}
