/** Second set of precision profiles:
 * ГОСТ 23360-78 keyed bore; igubal WKM spherical bushing;
 * ГОСТ 17379-2001 elliptical blind cap; Ruland D-bore bushing.
 * Dimensional geometry only. Not certification or a substitute for bearings,
 * pressure fittings, industrial load-bearing parts, or manufacturer validation.
 */
import {ShapeUtils,Vector2} from 'three';
import type {ExtensionParams,ExtensionResult} from './types.ts';
import type {Mesh} from '../model.ts';
type XY=[number,number];type Point=[number,number];type Contour=(z:number)=>XY[];
const TAU=Math.PI*2,EPS=1e-8;
function fail(msg:string):never {throw new Error(msg)}
function validate(p:ExtensionParams,fields:number[]):void {
 if(![...fields,p.height,p.ch,p.ich,p.clearance,p.outerOffset].every(Number.isFinite)||p.height<=.1||p.height>700||![72,96,144,192,288].includes(p.segments))fail('Проверьте размеры и качество сетки.');
 if(p.ch<0||p.ich<0||2*Math.max(p.ch,p.ich)>=p.height)fail('Фаски не должны пересекаться.');
}
function wall(v:number):number {if(!Number.isFinite(v)||v<=.025)fail('Отверстие пересекает стенку или фазу кромки.');return v;}
function edge(h:number,z:number,c:number):number{return Math.max(0,c-Math.min(z,h-z))}
function uniqueLayers(h:number,extra:number[]):number[]{return [0,...extra.filter(z=>z>EPS&&z<h-EPS).sort((a,b)=>a-b).filter((z,i,a)=>i===0||Math.abs(z-a[i-1])>EPS),h]}
function arc(r:number,a:number,b:number,n:number):XY[]{return Array.from({length:n+1},(_,i)=>{const t=a+(b-a)*i/n;return [r*Math.cos(t),r*Math.sin(t)]})}
function circle(r:number,n:number):XY[]{return arc(r,0,TAU,n).slice(0,-1)}
function finish(vertices:number[][],faces:number[][]):Mesh {
 let volume=0;for(const [a,b,c] of faces){
  const u=vertices[a],v=vertices[b],w=vertices[c];const x=v[0]-u[0],y=v[1]-u[1],z=v[2]-u[2],X=w[0]-u[0],Y=w[1]-u[1],Z=w[2]-u[2];
  const cx=y*Z-z*Y,cy=z*X-x*Z,cz=x*Y-y*X;
  if(Math.hypot(cx,cy,cz)<1e-10)fail('Вырожденная грань. Проверьте размеры.');volume+=(u[0]*cx+u[1]*cy+u[2]*cz)/6;
 }
 if(!Number.isFinite(volume)||volume<=0)fail('Не удалось построить замкнутую сетку.');return {vertices,faces,volume};
}
/** Closed solid with a single through hole. Outer and inner contours are CCW;
 * triangulated end faces share the exact same vertices as both wall shells. */
function through(zs:number[],outer:Contour,inner:Contour):Mesh {
 const vertices:number[][]=[],faces:number[][]=[],rows:number[][][]=[];
 for(const z of zs)rows.push([outer(z),inner(z)].map(loop=>loop.map(([x,y])=>{vertices.push([Math.fround(x),Math.fround(y),Math.fround(z)]);return vertices.length-1})));
 for(let k=0;k<rows.length-1;k++)for(let l=0;l<2;l++){
  const a=rows[k][l],b=rows[k+1][l];if(a.length!==b.length)fail('Несогласованный профиль.');
  for(let i=0;i<a.length;i++){const j=(i+1)%a.length;const f=[a[i],a[j],b[j]],g=[a[i],b[j],b[i]];if(l===0)faces.push(f,g);else faces.push(f.reverse(),g.reverse());}
 }
 function cap(row:number[][],top:boolean){
  const loops=row.map(ids=>ids.map(id=>new Vector2(vertices[id][0],vertices[id][1])));const flat=row.flat();
  for(const tri of ShapeUtils.triangulateShape(loops[0],loops.slice(1))){
   const f=tri.map(i=>flat[i]);const [a,b,c]=f.map(i=>vertices[i]);const cross=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);if((cross>0)!==top)f.reverse();faces.push(f);
  }
 }
 cap(rows[0],false);cap(rows[rows.length-1],true);return finish(vertices,faces);
}
/** A circular hole with a rectangular key seat opening at +X.
 * Groove flanks y=±b/2 are parallel; t2 is measured radially from the bore's
 * theoretical outermost tangent x=r, so groove root x=r+t2. */
function keyOutline(r:number,b:number,far:number,n:number):XY[]{
 const a=Math.asin(b/(2*r));
 // The CCW long circular arc ends at the lower key flank; go out to the
 // rectangular bottom and then up, closing to the upper flank.
 return [...arc(r,a,TAU-a,n),[far,-b/2],[far,b/2]];
}
function keyed(p:ExtensionParams):ExtensionResult {
 validate(p,[p.id,p.od,p.keyWidth,p.keyDepth]);
 const h=p.height,n=p.segments,r=(p.id+p.clearance)/2,R=(p.od+p.outerOffset)/2,b=p.keyWidth+p.clearance,d=p.keyDepth;
 if(r<=.025||R<=.025||b<=.025||d<=.025||b>=2*r||b+2*p.ich>=2*(r+p.ich))fail('Проверьте диаметр, ширину и глубину шпоночного паза.');
 const far=r+d, farEnd=far+p.ich, bEnd=b+2*p.ich;
 const w=wall((R-p.ch)*Math.cos(Math.PI/n)-Math.hypot(farEnd,bEnd/2));
 const out:Contour=z=>circle(R-edge(h,z,p.ch),n);
 const inn:Contour=z=>{const c=edge(h,z,p.ich);return keyOutline(r+c,b+2*c,far+c,n)};
 return {mesh:through(uniqueLayers(h,[p.ch,p.ich,h-p.ch,h-p.ich]),out,inn),wall:w,note:'ГОСТ 23360-78: паз под призматическую шпонку, t₂ — глубина в ступице.'};
}
function spherical(p:ExtensionParams):ExtensionResult {
 validate(p,[p.id,p.od]);
 const h=p.height,n=p.segments,R=(p.od+p.outerOffset)/2,r=(p.id+p.clearance)/2;
 if(r<=.025||R<=.025||h/2>=R)fail('Шаровая втулка: высота должна быть меньше диаметра сферы.');
 const endR=Math.sqrt(R*R-h*h/4);
 const w=wall((endR-p.ch)*Math.cos(Math.PI/n)-r-p.ich);
 const count=Math.max(24,Math.ceil(n/3));const zs=uniqueLayers(h,[...Array.from({length:count-1},(_,i)=>(i+1)*h/count),h/2,p.ch,p.ich,h-p.ch,h-p.ich]);
 const out:Contour=z=>circle(Math.sqrt(R*R-(z-h/2)**2)-edge(h,z,p.ch),n);
 const inn:Contour=z=>circle(r+edge(h,z,p.ich),n);
 return {mesh:through(zs,out,inn),wall:w,note:'igubal WKM: усечённый сферический наружный профиль и сквозное осевое отверстие; только геометрия.'};
}
function dOutline(r:number,xflat:number,n:number):XY[]{
 const a=Math.acos(xflat/r);
 // The implicit closing chord joins lower and upper points on x=xflat.
 return arc(r,a,TAU-a,n);
}
function dHole(p:ExtensionParams):ExtensionResult {
 validate(p,[p.id,p.od,p.flatDistance]);
 const h=p.height,n=p.segments,R=(p.od+p.outerOffset)/2,r=(p.id+p.clearance)/2;
 const af=p.flatDistance+p.clearance,xflat=af-r;
 if(R<=.025||r<=.025||!(xflat>-r+.025&&xflat<r-.025))fail('Размер от плоской грани до противоположной стенки должен быть меньше диаметра отверстия.');
 const w=wall((R-p.ch)*Math.cos(Math.PI/n)-r-p.ich);
 const out:Contour=z=>circle(R-edge(h,z,p.ch),n);
 const inn:Contour=z=>{const c=edge(h,z,p.ich);return dOutline(r+c,xflat+c,n)};
 return {mesh:through(uniqueLayers(h,[p.ch,p.ich,h-p.ch,h-p.ich]),out,inn),wall:w,note:'Ruland: отверстие с одной плоской гранью; размер от плоскости до противоположной точки окружности.'};
}
/** Blind cap has a genuine annular rim and closed outer dome with an inner
 * hollow dome. Inner curve is the normal offset of the outer ellipse, not
 * a pair of arbitrary concentric scaled ellipses. At each pole use one
 * topological vertex, avoiding degenerate faces in STL/3MF. */
function domedCap(p:ExtensionParams):ExtensionResult {
 validate(p,[p.od,p.tubeWall,p.lead]);
 const R=(p.od+p.outerOffset)/2,h=p.height,n=p.segments,c=p.ch,ci=p.ich,lead=p.lead;
 const thick=p.tubeWall+(p.outerOffset-p.clearance)/2,Z=h-lead;
 if(R<=.025||thick<=.025||lead<0||Z<=0||R-thick<=.025||Z-thick<=.025||thick>=Math.min(Z*Z/R,R*R/Z)-.001)fail('Проверьте толщину стенки, высоту эллиптической части и прямой край.');
 if(c+ci>=thick-.025)fail('Фаски пересекают стенку открытого края.');
 const axial=Math.max(24,Math.ceil(n/3));
 function profile(inner:boolean):Point[]{
  const c0=inner?ci:c;const rr=R-(inner?thick:0);const points:Point[]=[];
  // Ring at opening. Add the straight cylindrical rim, if one is selected.
  const baseC=inner?c0:-c0;
  points.push([rr+baseC,0]);
  if(lead>0){if(c0>EPS&&c0<lead-EPS)points.push([rr,c0]);const fade=Math.max(0,c0-lead);points.push([rr+(inner?fade:-fade),lead]);}
  for(let i=1;i<=axial;i++){
   const a=Math.PI*.5*i/axial;const cos=Math.cos(a),sin=Math.sin(a);const r=R*cos,z=lead+Z*sin;
   if(i===axial){points.push([0,h-(inner?thick:0)]);continue;}
   const norm=Math.hypot(cos/R,sin/Z);const x=inner?r-thick*cos/R/norm:r;const y=inner?z-thick*sin/Z/norm:z;
   const fade=Math.max(0,c0-y);
   points.push([x+(inner?fade:-fade),y]);
  }
  return points;
 }
 const vertices:number[][]=[],faces:number[][]=[];
 function shell(rows:Point[],inner:boolean){
  const ids=rows.map(([r,z])=>{
   const points=r<=EPS?[[0,0]]:circle(r,n);return points.map(([x,y])=>{vertices.push([Math.fround(x),Math.fround(y),Math.fround(z)]);return vertices.length-1});
  });
  for(let k=0;k<ids.length-1;k++){
   const a=ids[k],b=ids[k+1];
   if(b.length===1){for(let i=0;i<a.length;i++){const f=[a[i],a[(i+1)%a.length],b[0]];faces.push(inner?f.reverse():f);}}
   else for(let i=0;i<n;i++){const j=(i+1)%n;const f=[a[i],a[j],b[j]],g=[a[i],b[j],b[i]];if(inner)faces.push(f.reverse(),g.reverse());else faces.push(f,g);}
  }
  return ids[0];
 }
 const outer=profile(false),inner=profile(true);
 if([...outer,...inner].some(([r,z],i)=>!Number.isFinite(r)||!Number.isFinite(z)||r<0||z<0))fail('Эллиптический профиль недопустим.');
 const A=shell(outer,false),B=shell(inner,true);
 for(let i=0;i<n;i++){const j=(i+1)%n;faces.push([A[i],B[i],B[j]],[A[i],B[j],A[j]]);}
 return {mesh:finish(vertices,faces),wall:wall(thick-c-ci),note:'ГОСТ 17379-2001: эллиптическая заглушка, открытый край и закрытое дно, внутренняя оболочка смещена по нормали. Не для давления.'};
}
export function buildPrecision2(p:ExtensionParams):ExtensionResult {
 if(p.kind===17)return keyed(p);
 if(p.kind===18)return spherical(p);
 if(p.kind===21)return domedCap(p);
 if(p.kind===24)return dHole(p);
 return fail('Неизвестный точный профиль.');
}
