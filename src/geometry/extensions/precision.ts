/** Precisely parameterized closed mesh profiles: eccentric bushing, bolt flange,
 * and straight-sided (parallel-flank) internal splined bushing.
 * Dimensional references: Ganter GN 715.2; ГОСТ 33259-2015; ГОСТ 1139-80.
 * Geometry only; references are not claims of certified tolerances, material,
 * pressure ratings or complete manufacturer's details (e.g. locks/fasteners).
 */
import { ShapeUtils, Vector2 } from 'three';
import type { ExtensionParams, ExtensionResult } from './types.ts';
import type { Mesh } from '../model.ts';

type XY=[number,number];
type Contour=(z:number)=>XY[];
const TAU=Math.PI*2;
const EPS=1e-8;
const fail=(msg:string):never=>{throw new Error(msg)};
function arc(r:number,a:number,b:number,n:number,cx=0,cy=0):XY[]{
 return Array.from({length:n+1},(_,i)=>{const t=a+(b-a)*i/n;return [cx+r*Math.cos(t),cy+r*Math.sin(t)]});
}
function circle(r:number,n:number,cx=0,cy=0):XY[]{
 return arc(r,0,TAU,n,cx,cy).slice(0,-1);
}
function check(p:ExtensionParams, params: number[]):void {
 if(!params.every(Number.isFinite)||!Number.isFinite(p.height)||p.height<=.1||p.height>700||!Number.isInteger(p.segments)||![72,96,144,192,288].includes(p.segments))fail('Проверьте размеры и качество сетки.');
 if(!Number.isFinite(p.ch)||!Number.isFinite(p.ich)||p.ch<0||p.ich<0||2*Math.max(p.ch,p.ich)>=p.height)fail('Фаски не должны пересекаться.');
 if(!Number.isFinite(p.clearance)||!Number.isFinite(p.outerOffset))fail('Компенсация размеров должна быть числом.');
}
function checkWall(w:number):number {
 if(!Number.isFinite(w)||w<=.025)fail('Проверьте размеры: отверстия пересекают друг друга или стенку.');
 return w;
}
function edgeAmount(h:number,z:number,c:number):number {return Math.max(0,c-Math.min(z,h-z));}
function layers(h:number,c:number,ci:number):number[]{
 return [0,...[c,ci,h-c,h-ci].filter(x=>x>EPS&&x<h-EPS).sort((a,b)=>a-b).filter((x,i,arr)=>i===0||Math.abs(x-arr[i-1])>EPS),h];
}
function signedVolume(vertices:number[][],faces:number[][]):number {
 let volume=0;
 for(const [a,b,c] of faces){
  const u=vertices[a],v=vertices[b],w=vertices[c];
  const x=v[0]-u[0],y=v[1]-u[1],z=v[2]-u[2],X=w[0]-u[0],Y=w[1]-u[1],Z=w[2]-u[2];
  const cx=y*Z-z*Y,cy=z*X-x*Z,cz=x*Y-y*X;
  if(Math.hypot(cx,cy,cz)<1e-10)fail('Сетка содержит вырожденный треугольник.');
  volume+=(u[0]*cx+u[1]*cy+u[2]*cz)/6;
 }
 if(!(volume>0)||!Number.isFinite(volume))fail('Не удалось построить замкнутую сетку.');
 return volume;
}
/** All loops are CCW in XY. Layer walls, top and bottom share the same vertices.
 * Triangulate each cap with the central opening and all other holes as holes,
 * not a union of rings; a flange therefore has true continuous bolt bores.
 */
function meshSolid(zs:number[],contours:Contour[]):Mesh {
 const vertices:number[][]=[],faces:number[][]=[],rows:number[][][]=[];
 for(const z of zs){
  const row=contours.map(fn=>fn(z).map(([x,y])=>{vertices.push([Math.fround(x),Math.fround(y),Math.fround(z)]);return vertices.length-1}));
  rows.push(row);
 }
 for(let k=0;k<rows.length-1;k++)for(let l=0;l<contours.length;l++){
  const lower=rows[k][l],upper=rows[k+1][l];
  if(lower.length!==upper.length)fail('Несогласованный профиль фаски.');
  for(let j=0;j<lower.length;j++){
   const t=(j+1)%lower.length;
   const f1=[lower[j],lower[t],upper[t]],f2=[lower[j],upper[t],upper[j]];
   if(l===0)faces.push(f1,f2);else faces.push(f1.reverse(),f2.reverse());
  }
 }
 function cap(row:number[][],top:boolean){
  const loops=row.map(ids=>ids.map(id=>new Vector2(vertices[id][0],vertices[id][1])));
  const flat=row.flat();
  for(const tri of ShapeUtils.triangulateShape(loops[0],loops.slice(1))){
   const f=tri.map(i=>flat[i]);const [a,b,c]=f.map(i=>vertices[i]);
   const cross=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
   if((cross>0)!==top)f.reverse();
   faces.push(f);
  }
 }
 cap(rows[0],false);cap(rows[rows.length-1],true);
 return {vertices,faces,volume:signedVolume(vertices,faces)};
}
function eccentric(p:ExtensionParams):ExtensionResult {
 check(p,[p.id,p.od,p.eccentricity]);
 const R=(p.od+p.outerOffset)/2,r=(p.id+p.clearance)/2,h=p.height,e=Math.abs(p.eccentricity),n=p.segments;
 if(r<=.025||e<0||R-p.ch<=.025)fail('Внутренний, наружный диаметры и фаски должны быть допустимыми.');
 const wall=checkWall((R-p.ch)*Math.cos(Math.PI/n)-r-p.ich-e);
 const outer:Contour=z=>circle(R-edgeAmount(h,z,p.ch),n);
 const inner:Contour=z=>circle(r+edgeAmount(h,z,p.ich),n,p.eccentricity,0);
 return {mesh:meshSolid(layers(h,p.ch,p.ich),[outer,inner]),wall,note:'GN 715.2: эксцентрическая геометрия; без крепёжного паза и винта.'};
}
function flange(p:ExtensionParams):ExtensionResult {
 check(p,[p.id,p.od,p.pcd,p.boltDiameter,p.holes]);
 const R=(p.od+p.outerOffset)/2,r=(p.id+p.clearance)/2,h=p.height,bc=p.pcd/2,br=(p.boltDiameter+p.clearance)/2,n=p.segments;
 if(!Number.isInteger(p.holes)||p.holes<2||p.holes>64||r<=.025||br<=.025||bc<=0||R-p.ch<=.025)fail('Проверьте диаметры, окружность и количество болтовых отверстий (2–64).');
 const rt=r+p.ich,bt=br+p.ich,ot=(R-p.ch)*Math.cos(Math.PI/n);
 const wall=checkWall(Math.min(ot-rt,ot-bc-bt,bc-bt-rt,2*bc*Math.sin(Math.PI/p.holes)-2*bt));
 const outer:Contour=z=>circle(R-edgeAmount(h,z,p.ch),n);
 const bore:Contour=z=>circle(r+edgeAmount(h,z,p.ich),n);
 const bolts:Contour[]=Array.from({length:p.holes},(_,i)=>{
  const a=TAU*(i+.5)/p.holes,cx=bc*Math.cos(a),cy=bc*Math.sin(a);
  return z=>circle(br+edgeAmount(h,z,p.ich),n,cx,cy);
 });
 return {mesh:meshSolid(layers(h,p.ch,p.ich),[outer,bore,...bolts]),wall,note:'ГОСТ 33259-2015: плоский фланец, проходные болтовые отверстия; без сертификации давления.'};
}
/** Shaft-side major radius and minor radius meet two parallel groove flank
 * lines y=±b/2 in the rotated coordinate frame of each slot. This is a true
 * rectangular straight-sided spline (not teeth interpolating radii/starlike).
 * Circular arcs have constant vertex count for matching across axial chamfers.
 */
function splineContour(r:number,R:number,width:number,count:number,arcSteps:number):XY[]{
 const theta=TAU/count, yi=width/2, ai=Math.asin(yi/r),ao=Math.asin(yi/R);
 const points:XY[]=[];
 for(let i=0;i<count;i++){
  const phi=i*theta;
  // CCW path: minor-circle arc starts after the previous groove, then
  // outward parallel flank, major-circle arc, inward parallel flank.
  points.push(...arc(r,phi-theta+ai,phi-ai,arcSteps));
  points.push(...arc(R,phi-ao,phi+ao,arcSteps));
 }
 return points;
}
function spline(p:ExtensionParams):ExtensionResult {
 check(p,[p.id,p.od,p.splineMajor,p.splineWidth,p.splineCount]);
 const R=(p.od+p.outerOffset)/2,r=(p.id+p.clearance)/2,major=(p.splineMajor+p.clearance)/2,b=p.splineWidth+p.clearance;
 const h=p.height,n=p.segments,z=p.splineCount;
 if(!Number.isInteger(z)||z<3||z>32||r<=.025||major-r<=.025||b<=.025||R-p.ch<=.025)fail('Проверьте диаметры, ширину шлица и количество шлицев (3–32).');
 // The two flanks must not cross adjacent grooves even at the chamfer.
 const ratio=(b+2*p.ich)/(2*(r+p.ich));
 const baseRatio=b/(2*r);
 if(ratio>=1||baseRatio>=1||Math.max(Math.asin(ratio),Math.asin(baseRatio))>=Math.PI/z-1e-5)fail('Шлицы слишком широкие и пересекаются.');
 const wall=checkWall((R-p.ch)*Math.cos(Math.PI/n)-major-p.ich);
 const steps=Math.max(2,Math.ceil(n/(2*z)));
 const outer:Contour=k=>circle(R-edgeAmount(h,k,p.ch),n);
 const inner:Contour=k=>{const c=edgeAmount(h,k,p.ich);return splineContour(r+c,major+c,b+2*c,z,steps)};
 return {mesh:meshSolid(layers(h,p.ch,p.ich),[outer,inner]),wall,note:'ГОСТ 1139-80: прямобочное шлицевое отверстие; ширина между параллельными гранями b.'};
}
export function buildPrecision(p:ExtensionParams):ExtensionResult {
 if(p.kind===8)return eccentric(p);
 if(p.kind===10)return flange(p);
 if(p.kind===11)return spline(p);
 return fail('Неизвестный точный профиль.');
}
