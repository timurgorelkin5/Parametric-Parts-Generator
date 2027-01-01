import type {ExtensionParams,ExtensionResult} from './types.ts';
import type {Mesh} from '../model.ts';
import type {Manifold as Solid} from 'manifold-3d';
import {Manifold,toManifold,meshFromManifold} from './manifold.ts';

type XY=[number,number];
type Row={z:number;points:XY[]};
type Keep=(s:Solid)=>Solid;
const TAU=Math.PI*2;
const fail=(s:string):never=>{throw Error(s);};
const steps=(n:number,angle:number)=>Math.max(2,2*Math.ceil(n*angle/TAU/2));
function arc(r:number,a:number,b:number,n:number,y=0):XY[]{
 const count=steps(n,b-a);
 return Array.from({length:count+1},(_,i)=>{const t=a+(b-a)*i/count;return [r*Math.cos(t),y+r*Math.sin(t)];});
}
function disk(r:number,n:number):XY[]{return Array.from({length:n},(_,i)=>{const a=TAU*i/n;return [r*Math.cos(a),r*Math.sin(a)];});}
function square(r:number,y:number):XY[]{return [[r,y-r],[r,y+r],[-r,y+r],[-r,y-r]];}
/** Analytic tangent hull around one broad central disc and two fixing ears.
 * This is the rounded diamond silhouette seen on the RATY drawing, not an
 * ellipse, capsule or rectangle. All circles shift inwards by the same amount
 * at the plate chamfer, retaining exact tangent directions. */
function outline(R:number,E:number,d:number,a:number,n:number):XY[]{
 return [...arc(R,-a,a,n),...arc(E,a,Math.PI-a,n,d),
  ...arc(R,Math.PI-a,Math.PI+a,n),...arc(E,Math.PI+a,TAU-a,n,-d)];
}
/** Convex capped loft, shared ring indices, outward face winding. */
function loft(rows:Row[],cx=0,cy=0):Mesh{
 const n=rows[0].points.length,vertices:number[][]=[],faces:number[][]=[];
 for(const q of rows){
  if(q.points.length!==n)fail('Несогласованный профиль фаски.');
  for(const [x,y] of q.points)vertices.push([Math.fround(x),Math.fround(y),Math.fround(q.z)]);
 }
 for(let k=0;k<rows.length-1;k++)for(let j=0;j<n;j++){
  const a=k*n+j,b=k*n+(j+1)%n;faces.push([a,b,b+n],[a,b+n,a+n]);
 }
 for(const top of [false,true]){
  const i=top?(rows.length-1)*n:0,c=vertices.length;vertices.push([Math.fround(cx),Math.fround(cy),Math.fround(top?rows.at(-1)!.z:rows[0].z)]);
  for(let j=0;j<n;j++){const a=i+j,b=i+(j+1)%n;faces.push(top?[c,a,b]:[c,b,a]);}
 }
 let volume=0;for(const [a,b,c] of faces){
  const u=vertices[a],v=vertices[b],w=vertices[c];
  volume+=(u[0]*(v[1]*w[2]-v[2]*w[1])+u[1]*(v[2]*w[0]-v[0]*w[2])+u[2]*(v[0]*w[1]-v[1]*w[0]))/6;
 }
 if(!(volume>0))fail('Не удалось построить замкнутую сетку.');
 return {vertices,faces,volume};
}
function rows(h:number,ch:number,shape:(delta:number)=>XY[]):Row[]{
 return ch>1e-6?[{z:0,points:shape(ch)},{z:ch,points:shape(0)},{z:h-ch,points:shape(0)},{z:h,points:shape(ch)}]:
 [{z:0,points:shape(0)},{z:h,points:shape(0)}];
}
function cutter(keep:Keep,h:number,ch:number,shape:(delta:number)=>XY[],y=0):Solid{
 // Extend beyond both faces to guarantee through bores; chamfers enlarge the
 // hole at the outer surfaces, not inside the housing.
 const q=ch>1e-6?[{z:-1,points:shape(ch)},{z:0,points:shape(ch)},{z:ch,points:shape(0)},{z:h-ch,points:shape(0)},{z:h,points:shape(ch)},{z:h+1,points:shape(ch)}]:
 [{z:-1,points:shape(0)},{z:h+1,points:shape(0)}];
 return keep(toManifold(loft(q,0,y)));
}
/** Two-bolt flanged shaft support, dimensional analogue of Schaeffler/INA
 * RATY20-XL, https://uk.misumi-ec.com/pdf/ds/INA1/INA1_F4045550191_EN.pdf .
 * One fixed body for fit-testing; no rolling elements, races, mounting screws,
 * stamped halves or self-aligning ball, and no certified performance.
 */
export function buildSupport(p:ExtensionParams):ExtensionResult{
 const R=(p.rectWidth+p.outerOffset)/2,L=p.rectLength+p.outerOffset,S=(p.od+p.outerOffset)/2,
  E=(L-p.boltSpacing)/2,d=p.boltSpacing/2,r=(p.id+p.clearance)/2,
  bolt=(p.boltDiameter+p.clearance)/2,h=p.height,t=p.flangeH,c=p.ch,ci=p.ich,n=p.segments,
  squareHole=p.mountHoleShape===1;
 if(![R,L,S,E,d,r,bolt,h,t,c,ci,n,p.mountHoleShape].every(Number.isFinite)||
    R<=0||R>250||L>500||S<=0||r<=.025||bolt<=.025||E<=.025||d<=.025||
    h<=.1||h>700||t<=.1||h<=t||c<0||ci<0||2*c>=t||2*ci>=t||c>=h-t||
    ![72,96,144,192,288].includes(n)||![0,1].includes(p.mountHoleShape))fail('Проверьте габариты опоры, толщину фланца, крепёжные отверстия и фаски.');
 if(E>=R||R-E>=d)fail('Расстояние между крепёжными отверстиями не соответствует габаритам фланца.');
 const a=Math.asin((R-E)/d),fac=(squareHole?Math.SQRT2:1);
 // The entire bore and its chamfer fit inside each ear circle, conservatively
 // ensuring a positive wall also in the tapered sides of the flange.
 const wall=Math.min((S-c)*Math.cos(Math.PI/n)-r-ci,R-c-S,
  (E-c)*Math.cos(Math.PI/n)-fac*(bolt+ci),d-bolt-ci-S,t/2);
 if(wall<=.025)fail('Отверстие или уступ пересекает внешнюю стенку, соседнее отверстие либо фаску.');
 const all:Solid[]=[];
 const keep:Keep=s=>{all.push(s);return s;};
 try{
  const plate=keep(toManifold(loft(rows(t,c,delta=>outline(R-delta,E-delta,d,a,n)))));
  const join=Math.min(.05,t/4);
  const shoulder=c>1e-6?[{z:t-join,points:disk(S,n)},{z:h-c,points:disk(S,n)},{z:h,points:disk(S-c,n)}]:
   [{z:t-join,points:disk(S,n)},{z:h,points:disk(S,n)}];
  const seat=keep(toManifold(loft(shoulder)));
  const body=keep(Manifold.union([plate,seat]));
  const holes:Solid[]=[cutter(keep,h,ci,delta=>disk(r+delta,n))];
  for(const y of [-d,d]){
   holes.push(cutter(keep,t,ci,delta=>squareHole?square(bolt+delta,y):disk(bolt+delta,n).map(([x,v])=>[x,v+y]),y));
  }
  const part=keep(Manifold.difference([body,...holes]));
  return {mesh:meshFromManifold(part),wall,note:'Двухболтовая фланцевая опора типа INA RATY / igubal EFOM: размерный аналог монтажного фланца и фиксированного посадочного места, без самоустановки, подшипника, крепежа и гарантий несущей способности.'};
 }finally{for(const solid of Array.from(new Set(all)).reverse())solid.delete();}
}
