/** Nominal dimension adaptations of GOST 8962-75 and GOST 8963-75.
 * GOST 8962-75: blind threaded cap, hex/round exterior.
 * GOST 8963-75: solid externally threaded plug, square/round wrench head.
 * No claim of pressure-service certification, catalogue material compatibility,
 * standardized engagement class or manufacturer-specific construction.
 */
import type {ExtensionParams,ExtensionResult} from './types.ts';
import type {Mesh} from '../model.ts';
type Ring={z:number;radius:(a:number)=>number};
type Thread={major:number;minor:number;depth:number;length:number;pitch:number;form:number;left:boolean;inner:boolean};
const TAU=Math.PI*2,EPS=1e-8;
const fail=(msg:string):never=>{throw new Error(msg)};
function fixed(z:number,r:number):Ring{return {z,radius:()=>r}}
function polygon(z:number,af:number,sides:number):Ring{
 return {z,radius:(a)=>{const span=TAU/sides,x=((a+span/2)%span+span)%span-span/2;return af/2/Math.cos(x)}};
}
function body(z:number,diam:number,sides:number):Ring{return sides?polygon(z,diam,sides):fixed(z,diam/2)}
function profile(phase:number,form:number,inner:boolean):number {
 const x=Math.abs(((phase+.5)%1+1)%1-.5);
 if(form===1){const fil=.137329,ang=62.5*Math.PI/180,tx=fil*Math.sin(ang),ty=fil*(1-Math.cos(ang)),depth=.640327;
  if(x<=tx)return (fil-Math.sqrt(Math.max(0,fil*fil-x*x)))/depth;
  if(x>=.5-tx)return 1-(fil-Math.sqrt(Math.max(0,fil*fil-(.5-x)**2)))/depth;
  return Math.max(0,Math.min(1,(ty+(x-tx)*Math.tan(ang))/depth));}
 const crest=inner?.125:.0625,root=.0625;
 return Math.max(0,Math.min(1,(x-crest)/(.5-root-crest)));
}
function thread(length:number,p:ExtensionParams,inner:boolean):Thread{
 const d=p.threadD,pitch=p.pitch,form=p.threadType,manual=p.threadDepth??0;
 if(![length,d,pitch,manual,p.clearance,p.outerOffset].every(Number.isFinite)||d<1||d>250||pitch<.1||pitch>10||length<pitch*1.25||manual<0||!(form===0||form===1))
  fail('Проверьте диаметр, шаг, глубину и длину резьбы (не менее 1,25 витка).');
 const depth=manual===0?pitch*(form===1?.640327:(inner?.541266:.613434)):manual;
 // Clearance is diametral: it expands a female socket and reduces male plugs.
 // External offset additionally adjusts the exterior only.
 const major=(d+(inner?p.clearance:p.outerOffset-p.clearance))/2,minor=major-depth;
 if(!(depth>0)||minor<=.025)fail('Глубина резьбы слишком велика для выбранного диаметра.');
 return {length,major,minor,depth,pitch,form,left:p.left,inner};
}
/** Normalized thread is an actual travelling helical surface, sampled with
 * 28 layers per turn. Its crest/root depth fades into circular lead-in and
 * runout surfaces; the pitch is unchanged. */
function threadPath(t:Thread,z0:number,first:number,last:number):Ring[]{
 const count=Math.ceil(t.length/t.pitch*28);
 if(count>2200)fail('Слишком много витков; измените шаг или длину резьбы.');
 return Array.from({length:count+1},(_,i)=>{const z=t.length*i/count;
  if(i===0)return fixed(z0,first);if(i===count)return fixed(z0+t.length,last);
  const w0=Math.max(0,1-z/(t.pitch*.6)),w1=Math.max(0,1-(t.length-z)/(t.pitch*.6));
  const w=1-w0-w1;
  return {z:z0+z,radius:(a)=>first*w0+last*w1+w*(t.major-t.depth*profile(z/t.pitch+(t.left?1:-1)*a/TAU,t.form,t.inner))};
 });
}
function common(p:ExtensionParams):void {
 if(![p.height,p.ch,p.ich,p.clearance,p.outerOffset,p.segments].every(Number.isFinite)||p.height<=.1||p.height>700||p.ch<0||p.ich<0||Math.abs(p.clearance)>3||Math.abs(p.outerOffset)>3)
  fail('Проверьте высоту, фаски и компенсации размеров.');
 if(![72,96,144,192,288].includes(p.segments))fail('Неподдерживаемое качество сетки.');
}
function validateWall(w:number):number{if(!Number.isFinite(w)||w<=.025)fail('Отверстие или фаска пересекают стенку.');return w}
/** Axisymmetric/polygonal ring mesh, including a blind cavity, or a wholly
 * solid plug. Both ends close with a single fan center (no zero-radius ring).
 * Optional inner cavity is closed at its bottom and annularly joined at mouth. */
function buildMesh(outer:Ring[],inner:Ring[]|undefined,p:ExtensionParams):Mesh {
 const n=p.segments;
 if((outer.length+(inner?.length||0))*n*p.nx*p.ny>3_000_000)fail('Сетка слишком плотная для выбранного массива: уменьшите качество или количество деталей.');
 const vertices:number[][]=[],faces:number[][]=[];
 function add(rows:Ring[],reverse:boolean):number{const start=vertices.length;
  for(const row of rows)for(let k=0;k<n;k++){const a=k*TAU/n,r=row.radius(a);if(!Number.isFinite(r)||r<=.025)fail('Радиус детали недопустим.');vertices.push([Math.fround(r*Math.cos(a)),Math.fround(r*Math.sin(a)),Math.fround(row.z)]);}
  for(let j=0;j<rows.length-1;j++)for(let k=0;k<n;k++){const v=start+j*n+k,w=start+j*n+(k+1)%n;const f=[v,w,w+n],g=[v,w+n,v+n];faces.push(reverse?f.reverse():f,reverse?g.reverse():g);}
  return start;
 }
 const out=add(outer,false),outTop=out+(outer.length-1)*n;
 const bottom=vertices.length;vertices.push([0,0,Math.fround(outer[0].z)]);
 for(let k=0;k<n;k++)faces.push([bottom,out+(k+1)%n,out+k]);
 if(inner){
  const inStart=add(inner,true),inTop=inStart+(inner.length-1)*n,c=vertices.length;vertices.push([0,0,Math.fround(inner[0].z)]);
  for(let k=0;k<n;k++){const j=(k+1)%n;faces.push([c,inStart+k,inStart+j]);faces.push([outTop+k,outTop+j,inTop+j],[outTop+k,inTop+j,inTop+k]);}
 }else{const top=vertices.length;vertices.push([0,0,Math.fround(outer.at(-1)!.z)]);for(let k=0;k<n;k++)faces.push([top,outTop+k,outTop+(k+1)%n]);}
 let volume=0;
 for(const [a,b,c] of faces){const v=vertices[a],w=vertices[b],q=vertices[c],dx=w[0]-v[0],dy=w[1]-v[1],dz=w[2]-v[2],ex=q[0]-v[0],ey=q[1]-v[1],ez=q[2]-v[2];
  const x=dy*ez-dz*ey,y=dz*ex-dx*ez,z=dx*ey-dy*ex;
  if(!Number.isFinite(x+y+z)||Math.hypot(x,y,z)<1e-10)fail('Вырожденная грань. Проверьте размеры и фаски.');volume+=(v[0]*x+v[1]*y+v[2]*z)/6;}
 if(!(volume>0)||!Number.isFinite(volume))fail('Неверная ориентация сетки.');return {vertices,faces,volume};
}
function cap(p:ExtensionParams):ExtensionResult {
 common(p);
 const h=p.height,b=p.blindDepth,c=p.ch,ci=p.ich,diam=(p.gripHex?p.grip:p.od)+p.outerOffset,sides=p.gripHex?6:0;
 const requested=p.innerThreadLen>0?p.innerThreadLen:(p.threadLen>0?Math.min(p.threadLen,b):b);
 if(![b,diam,requested].every(Number.isFinite)||b<=.1||b>=h-.025||requested>b+EPS||requested<=ci||diam<=.1||2*c>=h)
  fail('Колпак: глухое отверстие должно оставаться внутри корпуса, а длина резьбы и фаска внутри отверстия.');
 const t=thread(requested-ci,p,true),floor=h-b;
 const radial=validateWall(diam/2-c-t.major-ci);
 const outer=[body(0,diam-2*c,sides)];if(c>EPS)outer.push(body(c,diam,sides),body(h-c,diam,sides));outer.push(body(h,diam-2*c,sides));
 const inner=threadPath(t,h-requested,t.minor,t.major);
 if(requested<b-EPS)inner.unshift(fixed(floor,t.minor));
 if(ci>EPS)inner.push(fixed(h,t.major+ci));
 return {mesh:buildMesh(outer,inner,p),wall:Math.min(radial,floor),note:'ГОСТ 8962-75: глухой резьбовой колпак; наружная форма, фаски и плоское дно — размерная адаптация. Не для давления.'};
}
function plug(p:ExtensionParams):ExtensionResult {
 common(p);
 const h=p.height,m=p.threadLen,c=p.ch,ci=p.ich,headH=h-m,diam=(p.gripHex?p.grip:p.od)+p.outerOffset,sides=p.gripHex?4:0;
 if(![m,headH,diam].every(Number.isFinite)||m<=.1||headH<=.05||diam-2*c<=.05||2*c>=headH||m-ci<=.1)
  fail('Пробка: длина резьбы должна быть меньше общей высоты. Проверьте высоту головки и фаски.');
 const t=thread(m-ci,p,false);
 if(t.minor-ci<=.025)fail('Фаска захода слишком велика для наружной резьбы.');
 const outer=threadPath(t,ci,t.minor,t.major);
 if(ci>EPS)outer.unshift(fixed(0,t.minor-ci));
 // The wrench head may be smaller than, larger than, or straddle the major
 // circle (especially at square corners). A small positive-height shoulder
 // transition when loops cross prevents coplanar overlapping triangles.
 const lo=(diam-2*c)/2,hi=sides?lo/Math.cos(Math.PI/sides):lo;
 const cross=lo<=t.major+1e-5&&hi>=t.major-1e-5;
 if(cross){const rise=c>EPS?c:Math.min(.05,headH/4);outer.push(body(m+rise,diam,sides));}
 else {outer.push(body(m,diam-2*c,sides));if(c>EPS)outer.push(body(m+c,diam,sides));}
 if(c>EPS)outer.push(body(h-c,diam,sides));
 outer.push(body(h,diam-2*c,sides));
 return {mesh:buildMesh(outer,undefined,p),wall:Math.min(t.minor-ci,(diam-2*c)/2),note:'ГОСТ 8963-75: сплошная резьбовая пробка с квадратной головкой (или круглой модельной). Выбранная длина резьбы и форма — размерная адаптация. Не для давления.'};
}
export function buildThreadCap(p:ExtensionParams):ExtensionResult {
 if(p.kind===29)return cap(p);
 if(p.kind===30)return plug(p);
 return fail('Неизвестный профиль резьбовой заглушки.');
}
