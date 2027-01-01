import type {ExtensionParams,ExtensionResult} from './types.ts';
import {ShapeUtils,Vector2} from 'three';
import {gearBoreOutline,gearBoreMaxRadius} from './gear-bore.ts';

type XY=[number,number];
type Point=[number,number,number];
type Loop={points:XY[];ids:number[];z:number};
const TAU=2*Math.PI,DEG=Math.PI/180,MIN=.025;
const fail=(s:string):never=>{throw Error(s)};
const ensure=(condition:boolean,message:string)=>{if(!condition)fail(message);};
const finite=(...numbers:number[])=>numbers.every(Number.isFinite);
const point=(r:number,a:number):XY=>[r*Math.cos(a),r*Math.sin(a)];
const inv=(a:number)=>Math.tan(a)-a;
const invR=(r:number,base:number)=>{const t=Math.sqrt(Math.max(0,(r/base)**2-1));return t-Math.atan(t);};
const round=(v:number)=>Math.round(v*10000)/10000;

type GearDims={
 normalModule:number;transverseModule:number;normalPressureAngle:number;transversePressureAngle:number;
 pitchDiameter:number;baseDiameter:number;tipDiameter:number;rootDiameter:number;
 nominalOutsideDiameter:number;outsideDiameter:number;faceWidth:number;totalHeight:number;
 toothThickness:number;tipThickness:number;normalPitch:number;basePitch:number;minimumProfileShift:number;lead:number;
 addendum:number;dedendum:number;transverseBacklash:number;beta:number;
 pitchR:number;baseR:number;tipR:number;rootR:number;scale:number;hubR:number;
 boreR:number;chamfer:number;gap:number;
};
/** For external, parallel-axis gears in normal or transverse reference systems.
 * Nominal involute dimensions use ISO-style basic rack proportions (ha*=1,
 * c*=0.25 by default). gearClearance is an actual length in mm, not a factor.
 * In OD mode we solve the exact nominal outside diameter for module.
 * Positive backlash removes the specified normal thickness of THIS tooth;
 * a mating gear has its own independent allowance.
 */
export function gearSpurDimensions(p:ExtensionParams):GearDims{
 const z=p.gearTeeth,m=p.gearModule,alpha=p.gearPressure,x=p.gearShift,
  j=p.gearBacklash,clearance=p.gearClearance,hA=p.gearAddendum,hD=p.gearDedendum,
  w=p.gearWidth,mode=p.gearModuleMode,dimMode=p.gearDimMode,hHub=p.gearHubH,
  ch=p.gearChamfer,gap=p.kind===52?p.gearHerringGap:0;
 const beta=p.kind===50?0:p.gearHelix*DEG,C=Math.cos(beta),ha=hA+x;
 ensure([50,51,52].includes(p.kind)&&finite(z,m,alpha,x,j,clearance,hA,hD,w,mode,dimMode,hHub,ch,gap,beta,p.gearHubOD,p.gearOD,p.id,p.clearance,p.outerOffset,p.keyWidth,p.keyDepth,p.segments)&&
   Number.isInteger(z)&&z>=4&&z<=300&&m>0&&m<=50&&alpha>=10&&alpha<=40&&Math.abs(beta)<60*DEG+1e-10&&
   hA>.05&&hA<=2.5&&hD>=0&&hD<=4&&j>=0&&clearance>=0&&w>.1&&w<=350&&hHub>=0&&hHub<=350&&
   ch>=0&&gap>=0&&[0,1].includes(mode)&&[0,1].includes(dimMode)&&[72,96,144,192,288].includes(p.segments),
   'Проверьте модуль, число зубьев (4–300), угол давления, ширину венца, глубину зубьев и режим расчёта.');
 ensure(ha>.025,'Смещение и высота головки зуба дают отрицательную высоту.');
 if((p.kind===51||p.kind===52)&&Math.abs(beta)<1e-8)fail('Для косозубого или шевронного колеса задайте ненулевой угол наклона.');
 let mn=mode===0?m:m*C,mt=mn/C;
 if(dimMode===1){
  const k=z/C+2*ha;ensure(p.gearOD>0&&p.gearOD<=1000&&k>0,'Наружный диаметр не позволяет вычислить модуль.');
  mn=p.gearOD/k;mt=mn/C;
 }
 ensure(mn>=.05-1e-10&&mn<=60&&mt<=100,'Расчётный модуль слишком мал или слишком велик.');
 const an=mode===0?alpha*DEG:Math.atan(Math.tan(alpha*DEG)*C),
       at=mode===1?alpha*DEG:Math.atan(Math.tan(an)/C);
 const r=mt*z/2,rb=r*Math.cos(at),a=mn*ha,
   d=mn*((hD>0?hD:hA+clearance/mn)-x),ra=r+a,rf=r-d;
 const minX=hA-z*Math.sin(at)**2/(2*C);
 // Standard rack-generation undercut condition; nominal 17 teeth at 20°
 // is allowed with the usual ~0.006 rounded boundary tolerance.
 if(x<minX-.0101)fail('Подрезание зубьев: для этого числа зубьев нужен коэффициент смещения x ≥ '+round(minX)+' либо больше зубьев/другой угол. Подрезанный профиль не подменяется невырезанным.');
 ensure(d>.025&&rf>MIN&&ra<=500&&rb>MIN,'Диаметр впадин или высота ножки зуба недопустимы.');
 const backlash=j/C,s=mt*(Math.PI/2+2*x*Math.tan(an))-backlash,period=TAU/z;
 ensure(s>MIN&&s<mt*Math.PI-MIN,'Боковой зазор и смещение уничтожают толщину зуба или межзубовую впадину.');
 const hp=s/(2*r),hat=hp+inv(at)-invR(ra,rb),hr=hp+inv(at)-invR(Math.max(rf,rb),rb);
 ensure(hat>1e-6&&hat*2*ra>Math.max(.015,.02*mn),'Вершина зуба получается заострённой. Уменьшите смещение/головку или зазор.');
 ensure(hr<period/2-1e-6&&rf*(period-2*hr)>Math.max(.015,.02*mn),'Зубья пересекаются у впадин. Проверьте высоту ножки и смещение.');
 const compensatedTip=ra+p.outerOffset/2,scale=compensatedTip/ra;
 ensure(scale>.05&&compensatedTip<=500,'Наружная компенсация недопустима.');
 const boreR=gearBoreMaxRadius(p),boreMax=gearBoreMaxRadius(p,ch);
 const hubR=hHub>0?(p.gearHubOD+p.outerOffset)/2:0;
 ensure((hHub===0||hubR>boreMax+ch+MIN)&&
    (hHub===0||hubR<rf*scale-ch-MIN),'Ступица должна помещаться внутри впадин и оставлять стенку вокруг отверстия.');
 ensure(2*ch<w-MIN&&(hHub===0||ch<hHub-MIN)&&rf*scale-boreMax-ch>MIN,
  'Фаски или отверстие пересекают тело колеса.');
 ensure(gap<w-2*ch-MIN&&(p.kind===52||gap===0),'Центральная технологическая канавка длиннее допустимого участка венца.');
 const lead=Math.abs(beta)<1e-8?0:TAU*r/Math.tan(beta);
 return {normalModule:mn,transverseModule:mt,normalPressureAngle:an/DEG,transversePressureAngle:at/DEG,
  pitchDiameter:2*r,baseDiameter:2*rb,tipDiameter:2*ra,rootDiameter:2*rf,
  nominalOutsideDiameter:2*ra,outsideDiameter:2*compensatedTip,faceWidth:w,totalHeight:w+hHub,
  toothThickness:s*C,tipThickness:2*hat*ra*C,normalPitch:Math.PI*mn,basePitch:Math.PI*mt*Math.cos(at),minimumProfileShift:minX,
  lead,addendum:a,dedendum:d,transverseBacklash:backlash,beta,pitchR:r,baseR:rb,tipR:ra,rootR:rf,
  scale,hubR,boreR,chamfer:ch,gap};
}
/** The angular flank is derived from the exact involute: the polar angle is
 * half tooth thickness at pitch + inv(alpha_t) - inv(acos(rb/r)). Below
 * the base circle no involute exists; a disclosed smooth polar connection
 * leads to the actual dedendum circle. This is not a hob-specific trochoid.
 */
function contour(p:ExtensionParams,d:GearDims):XY[]{
 const {pitchR:r,baseR:rb,rootR:rf,tipR:ra,transverseModule:mt,normalPressureAngle,transversePressureAngle,scale}=d,
   z=p.gearTeeth,period=TAU/z,an=normalPressureAngle*DEG,at=transversePressureAngle*DEG,
   hp=(mt*(Math.PI/2+2*p.gearShift*Math.tan(an))-d.transverseBacklash)/(2*r),
   half=(rr:number)=>hp+inv(at)-invR(rr,rb),start=Math.max(rb,rf),
   h0=half(start),ht=half(ra),flankSteps=Math.max(8,Math.min(32,Math.round(p.segments/12)));
 const hasTransition=rf<rb-1e-9;
 const hr=hasTransition?h0+Math.min((rb-rf)/r*.24,(period/2-h0)*.25):h0;
 ensure(hr<period/2&&rf*(period-2*hr)>MIN,'Впадина между зубьями исчезает в корневом переходе.');
 const arcStep=TAU/p.segments,res:XY[]=[];
 // Sample in the unwinding parameter t, rather than a sine or triangular
 // approximation. Sample at the exact pitch circle as well for metrology.
 const t0=Math.sqrt(Math.max(0,(start/rb)**2-1)),t1=Math.sqrt((ra/rb)**2-1),
   ts=Array.from({length:flankSteps+1},(_,i)=>t0+(t1-t0)*i/flankSteps);
 const pitchT=Math.tan(at);
 if(pitchT>t0+1e-9&&pitchT<t1-1e-9&&!ts.some(t=>Math.abs(t-pitchT)<1e-9))ts.push(pitchT);
 ts.sort((a,b)=>a-b);
 const radial=ts.map(t=>rb*Math.sqrt(1+t*t));
 const tr=hasTransition?Array.from({length:4},(_,i)=>{
   const u=i/4;return [rf+(start-rf)*u*u,h0+(hr-h0)*(1-u)**2] as XY;
 }):[];
 for(let k=0;k<z;k++){
  const a=k*period;
  for(const [rr,h] of tr)res.push(point(rr*scale,a-h));
  for(const rr of radial)res.push(point(rr*scale,a-half(rr)));
  const tipSteps=Math.max(4,2*Math.ceil(ht/arcStep)); // include the exact tooth crown centre
  for(let i=1;i<tipSteps;i++)res.push(point(ra*scale,a-ht+2*ht*i/tipSteps));
  for(let i=radial.length-1;i>=0;i--){
   const rr=radial[i];res.push(point(rr*scale,a+half(rr)));
  }
  for(let i=tr.length-1;i>=0;i--){const [rr,h]=tr[i];res.push(point(rr*scale,a+h));}
  const land=period-2*hr,landSteps=Math.max(3,Math.ceil(land/arcStep));
  for(let i=1;i<landSteps;i++)res.push(point(rf*scale,a+hr+land*i/landSteps));
 }
 return res;
}
function rotate(points:XY[],a:number):XY[]{
 const c=Math.cos(a),s=Math.sin(a);
 return points.map(([x,y])=>[x*c-y*s,x*s+y*c]);
}
function circle(r:number,n:number):XY[]{
 return Array.from({length:n},(_,i)=>point(r,TAU*i/n));
}
/** Mitered inward planar offset at an outer end face. It gives a real axial
 * 45° bevel relative to each polygonal flank; reject if the offset ceases
 * to be star-shaped or crosses the pitch sectors. */
function inset(points:XY[],amount:number,teeth:number):XY[]{
 if(amount===0)return points;
 const n=points.length,res:XY[]=[];
 const normal=(a:XY,b:XY):XY=>{const x=b[0]-a[0],y=b[1]-a[1],l=Math.hypot(x,y);ensure(l>1e-10,'Вырожденная вершина зуба.');return [-y/l,x/l];};
 for(let i=0;i<n;i++){
  const a=points[i],left=normal(points[(i+n-1)%n],a),right=normal(a,points[(i+1)%n]);
  const dot=left[0]*right[0]+left[1]*right[1],div=1+dot;
  ensure(div>.025,'Фаска не помещается на остром краю зуба.');
  const offset:XY=[amount*(left[0]+right[0])/div,amount*(left[1]+right[1])/div];
  ensure(Math.hypot(...offset)<=Math.max(4*amount,1e-8),'Слишком большая фаска для острого профиля.');
  res.push([a[0]+offset[0],a[1]+offset[1]]);
 }
 // The outline is periodic. Limit phase movement so that only a tooth
 // and its immediate neighbours can overlap; then check every non-adjacent
 // segment near one full period. Unlike a polar-only test, this accepts
 // valid bevels whose curved flank wraps slightly back in polar angle.
 const k=n/teeth,period=TAU/teeth;
 ensure(Number.isInteger(k),'Нарушена периодичность контура.');
 for(let i=0;i<n;i++){
  const a=res[i],b=res[(i+1)%n],old=points[i],angle=Math.atan2(old[0]*a[1]-old[1]*a[0],old[0]*a[0]+old[1]*a[1]);
  ensure(Math.hypot(b[0]-a[0],b[1]-a[1])>1e-8&&Math.hypot(...a)>MIN&&Math.abs(angle)<period/5,'Фаска уничтожает часть зуба.');
 }
 const cross=(a:XY,b:XY,c:XY)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
 const box=(x:number,y:number,u:number,v:number)=>Math.max(Math.min(x,y),Math.min(u,v))<=Math.min(Math.max(x,y),Math.max(u,v))+1e-9;
 const intersects=(a:XY,b:XY,c:XY,d:XY)=>{
  if(!box(a[0],b[0],c[0],d[0])||!box(a[1],b[1],c[1],d[1]))return false;
  const u=cross(a,b,c),v=cross(a,b,d),w=cross(c,d,a),x=cross(c,d,b);
  return u*v<=1e-16&&w*x<=1e-16;
 };
 const idx=(i:number)=>(i%n+n)%n;
 for(let i=0;i<k;i++)for(let j=-k;j<2*k;j++){
  const u=idx(j);if(u===i||u===idx(i-1)||u===idx(i+1))continue;
  ensure(!intersects(res[i],res[(i+1)%n],res[u],res[(u+1)%n]),'Фаска пересекает контур зуба. Уменьшите её значение.');
 }

 return res;
}
class MeshBuilder{
 vertices:Point[]=[];faces:number[][]=[];
 loop(points:XY[],z:number):Loop{
  const ids=points.map(([x,y])=>this.vertices.push([Math.fround(x),Math.fround(y),Math.fround(z)])-1);
  return {points,ids,z};
 }
 side(a:Loop,b:Loop,inner=false){
  ensure(a.ids.length===b.ids.length,'Несовпадение числа точек соседних сечений.');
  for(let i=0,n=a.ids.length;i<n;i++){
   const j=(i+1)%n,x=a.ids[i],y=a.ids[j],u=b.ids[i],v=b.ids[j];
   if(inner)this.faces.push([x,v,y],[x,u,v]);else this.faces.push([x,y,v],[x,v,u]);
  }
 }
 cap(outer:Loop,inner:Loop|null,top:boolean){
  if(inner===null&&outer.points.every((a,i)=>{const b=outer.points[(i+1)%outer.points.length];return a[0]*b[1]-a[1]*b[0]>1e-10;})){
   const c=this.vertices.push([0,0,Math.fround(outer.z)])-1;
   for(let i=0;i<outer.ids.length;i++){
    const a=outer.ids[i],b=outer.ids[(i+1)%outer.ids.length];
    this.faces.push(top?[c,a,b]:[c,b,a]);
   }
   return;
  }
  // Independent contours permit a world-aligned keyway while each helical
  // face rotates and a different-radius hub can have its own circle samples.
  const toVec=(q:Loop)=>q.points.map(([x,y])=>new Vector2(x,y));
  const tris=ShapeUtils.triangulateShape(toVec(outer),inner?[toVec(inner)]:[]);
  ensure(tris.length>0,'Не удалось триангулировать торец зубчатого колеса.');
  const ids=[...outer.ids,...(inner?.ids||[])];
  for(const t of tris){
   const f=t.map(i=>ids[i]),[a,b,c]=f.map(i=>this.vertices[i]);
   const cross=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
   ensure(Math.abs(cross)>1e-10,'Вырожденная грань торца зубчатого колеса.');
   if((cross>0)!==top)f.reverse();this.faces.push(f);
  }
 }
 finish(){
  let volume=0;const edges=new Map<number,number>(),n=this.vertices.length;
  for(const f of this.faces){
   const [a,b,c]=f.map(i=>this.vertices[i]),u=b.map((x,i)=>x-a[i]),v=c.map((x,i)=>x-a[i]),
    w=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
   ensure(Math.hypot(...w)>1e-10,'Вырожденный треугольник. Уменьшите детализацию или фаску.');
   volume+=(a[0]*w[0]+a[1]*w[1]+a[2]*w[2])/6;
   for(let j=0;j<3;j++){
    const a=f[j],b=f[(j+1)%3],k=Math.min(a,b)*n+Math.max(a,b),flag=a<b?1:2,old=edges.get(k)||0;
    ensure(!(old&flag),'Повторное ребро зубчатого колеса.');edges.set(k,old|flag);
   }
  }
  ensure(volume>0&&[...edges.values()].every(v=>v===3),'Сетка зубчатого колеса не замкнута.');
  return {vertices:this.vertices,faces:this.faces,volume};
 }
}
export function buildGearsSpur(p:ExtensionParams):ExtensionResult{
 const d=gearSpurDimensions(p),raw=contour(p,d),n=p.segments,h=d.faceWidth,c=d.chamfer,
  hub=d.hubR,fullHeight=d.totalHeight,root=d.rootR*d.scale,gap=d.gap,herring=p.kind===52,
  beta=d.beta,rate=Math.tan(beta)/d.pitchR,toothAngle=TAU/p.gearTeeth,
  // Keep the angular sampling small relative to actual tooth pitch.
  stepMax=toothAngle/Math.max(8,Math.round(n/14));
 let radialChamfer=false,endFace:XY[];
 try{endFace=inset(raw,c,p.gearTeeth);}
 catch(err){
  // A true normal-offset bevel cannot always follow a tiny root-transition
  // fillet without intersecting itself. A concentric radial bevel retains
  // the exact tooth phase and full-width involute on the inner face.
  ensure(c>0&&c<=Math.min(d.normalModule*.25,(d.addendum+d.dedendum)*.15),
    'Фаска пересекает корневой переход. Уменьшите значение фаски.');
  radialChamfer=true;
  endFace=raw.map(([x,y])=>{const r=Math.hypot(x,y),k=(r-c)/r;ensure(k>0,'Фаска уничтожает профиль.');return [x*k,y*k];});
 }
 const q=new MeshBuilder();
 const maxBore=gearBoreMaxRadius(p,c);
 const minVertexRadius=(pts:XY[])=>Math.min(...pts.map(x=>Math.hypot(...x)));
 const minEnd=Math.min(minVertexRadius(endFace),root);
 let wall=minEnd-maxBore;
 ensure(wall>MIN&&(hub===0||hub-c-maxBore>MIN),'Фаска или шпоночный паз пересекает наружную стенку.');
 if(hub>0)wall=Math.min(wall,hub-c-maxBore);
 if(gap>0)wall=Math.min(wall,root-Math.min(.18*d.normalModule,root*.025)-d.boreR);
 ensure(wall>MIN,'Технологическая канавка пересекает внутренний канал.');
 let lower:Loop|null=null,upper:Loop|null=null;
 const segment=(za:number,zb:number,phase:(z:number)=>number,bevelStart:boolean,bevelEnd:boolean):[Loop,Loop]=>{
  const rows:number[]=[za,zb];
  if(c>0&&bevelStart)rows.push(za+c);
  if(c>0&&bevelEnd)rows.push(zb-c);
  const twist=Math.abs(phase(zb)-phase(za)),steps=Math.max(1,Math.ceil(twist/stepMax));
  ensure(steps<=320&&raw.length*(steps+5)<1_000_000,'Слишком плотная винтовая сетка. Уменьшите ширину, число зубьев, угол или детализацию.');
  for(let i=1;i<steps;i++)rows.push(za+(zb-za)*i/steps);
  rows.sort((a,b)=>a-b);
  const unique=rows.filter((x,i)=>i===0||x-rows[i-1]>1e-8);
  let first:Loop|null=null,last:Loop|null=null;
  for(const z of unique){
   // During the bevel interval interpolate the true offset contour, not a
   // sinusoidal or arbitrary change of tooth phase.
   let t=0;
   if(c>0){if(bevelStart)t=Math.max(t,1-(z-za)/c);if(bevelEnd)t=Math.max(t,1-(zb-z)/c);}
   const src=t>0?raw.map((a,i)=>[a[0]*(1-t)+endFace[i][0]*t,a[1]*(1-t)+endFace[i][1]*t] as XY):raw;
   const a=q.loop(rotate(src,phase(z)),z);
   if(last)q.side(last,a);else first=a;last=a;
  }
  return [first!,last!];
 };
 if(!herring){
  [lower,upper]=segment(0,h,z=>z*rate,true,true);
 }else{
  const a=(h-gap)/2,b=a+gap,midPhase=a*rate;
  ensure(a>c+MIN,'Половины шеврона слишком узкие для фаски.');
  if(gap===0){
   // Join at exactly one shared middle row: no seam or coincident caps.
   // Build all tooth rings in a single sequence with the central cusp.
   const phase=(z:number)=>z<=a?z*rate:(h-z)*rate;
   const steps=Math.max(1,Math.ceil(Math.abs(midPhase)/stepMax)),rows=[0,a,h];
   if(c>0)rows.push(c,h-c);
   ensure(steps<=320&&raw.length*(2*steps+8)<1_000_000,'Слишком плотная сетка шеврона.');
   for(let i=1;i<steps;i++)rows.push(a*i/steps,h-a*i/steps);
   rows.sort((u,v)=>u-v);let prev:Loop|null=null;
   for(const z of rows.filter((z,i)=>!i||z-rows[i-1]>1e-8)){
    const t=c>0?Math.max(0,1-z/c,1-(h-z)/c):0,
      src=t>0?raw.map((a,i)=>[a[0]*(1-t)+endFace[i][0]*t,a[1]*(1-t)+endFace[i][1]*t] as XY):raw;
    const row=q.loop(rotate(src,phase(z)),z);
    if(prev)q.side(prev,row);else lower=row;prev=row;
   }
   upper=prev;
  }else{
   const [l,atA]=segment(0,a,z=>z*rate,true,false),
     [atB,u]=segment(b,h,z=>midPhase-(z-b)*rate,false,true);
   lower=l;upper=u;
   const relief=root-Math.min(.18*d.normalModule,root*.025);
   const rA=q.loop(circle(relief,n),a),rB=q.loop(circle(relief,n),b);
   q.cap(atA,rA,true);q.side(rA,rB);q.cap(atB,rB,false);
  }
 }
 ensure(lower!==null&&upper!==null,'Не удалось создать венец.');
 const bottom=lower!;
 let top=upper!;
 if(hub>0){
  const h0=q.loop(circle(hub,n),h);
  q.cap(top,h0,true);
  let prev=h0;
  if(c>0){const v=q.loop(circle(hub,n),fullHeight-c);q.side(prev,v);prev=v;}
  const end=q.loop(circle(hub-c,n),fullHeight);q.side(prev,end);top=end;
 }
 // Key orientation is fixed in world coordinates, even as the teeth wind.
 let holeBottom:Loop|null=null,holeTop:Loop|null=null;
 if(d.boreR>0){
  const rows:[number,number][]=c>0?[[0,c],[c,0],[fullHeight-c,0],[fullHeight,c]]:[[0,0],[fullHeight,0]];
  let prev:Loop|null=null;
  for(const [z,e] of rows){
   const v=q.loop(gearBoreOutline(p,e),z);
   if(prev)q.side(prev,v,true);else holeBottom=v;prev=v;
  }
  holeTop=prev;
 }
 q.cap(bottom,holeBottom,false);q.cap(top,holeTop,true);
 const mesh=q.finish(),fmt=(x:number)=>round(x).toString(),
  type=p.kind===50?'Прямозубое':p.kind===51?'Косозубое':'Шевронное',
  toothWarning=(d.tipThickness<.25*d.normalModule?' Тонкий зуб: проверьте печать.':'');
 const bevelNote=radialChamfer?' Торцевой скос выполнен радиальным способом: нормальный скос пересекал бы корневой переход.':'';
 const note=type+' колесо: настоящие эвольвентные боковые грани. Нормальный модуль '+fmt(d.normalModule)+', поперечный '+fmt(d.transverseModule)+
  '; делительный Ø '+fmt(d.pitchDiameter)+'; основной Ø '+fmt(d.baseDiameter)+'; Ø вершин '+fmt(d.tipDiameter)+'; Ø впадин '+fmt(d.rootDiameter)+
  ' мм (номинальные). Компенсация наружного размера равномерно масштабирует зубчатый контур, не отверстие. Корневой переход ниже основной окружности упрощён (не траектория конкретного инструмента).'+toothWarning+bevelNote+
  ' Модель для примерки и печати; рабочий зацеп, прочность, зазоры и нагрузку пары необходимо проверить отдельно.';
 return {mesh,wall,note,dimensions:{
  normalModule:d.normalModule,transverseModule:d.transverseModule,normalPressureAngle:d.normalPressureAngle,
  transversePressureAngle:d.transversePressureAngle,pitchDiameter:d.pitchDiameter,baseDiameter:d.baseDiameter,
  tipDiameter:d.tipDiameter,rootDiameter:d.rootDiameter,nominalOutsideDiameter:d.nominalOutsideDiameter,
  outsideDiameter:d.outsideDiameter,faceWidth:d.faceWidth,totalHeight:d.totalHeight,toothThickness:d.toothThickness,
  tipThickness:d.tipThickness,normalPitch:d.normalPitch,transversePitch:Math.PI*d.transverseModule,basePitch:d.basePitch,
  minimumProfileShift:d.minimumProfileShift,minimumTeeth:Math.ceil(Math.max(0,2*Math.cos(d.beta)*(p.gearAddendum-p.gearShift)/Math.sin(d.transversePressureAngle*DEG)**2)),
  lead:d.lead,addendum:d.addendum,dedendum:d.dedendum,toothCount:p.gearTeeth,transverseBacklash:d.transverseBacklash,
  shaftMaxRadius:d.boreR,wallThickness:wall,radialChamfer
 }};
}
