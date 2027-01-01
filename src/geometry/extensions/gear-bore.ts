import type {ExtensionParams} from './types.ts';
type Pt=[number,number];
const TAU=Math.PI*2;
const error=(msg:string):never=>{throw new Error(msg)};
/**
 * Actual counterclockwise shaft opening in mm. id is nominal diameter, full rectangular
 * width, or regular polygon across-flats size. Secondary dimension is independent.
 * Optional extra is the radial expansion at a chamfer, with stable topology.
 */
export function gearBoreOutline(p:ExtensionParams,extra=0):Pt[]{
 const kind=p.gearBoreShape??0;
 if(p.id===0)return [];
 if(![p.id,p.clearance,extra,p.gearBoreSize2,p.gearBoreFlat,p.gearBoreAngle,p.keyWidth,p.keyDepth].every(Number.isFinite)||extra<0||![0,1,2,3,4,5,6,7].includes(kind)||p.id<0)error('Проверьте размеры и форму посадочного отверстия.');
 const c=p.clearance/2+extra,r=p.id/2+c;
 if(r<=.025)error('Посадочное отверстие слишком маленькое после компенсации.');
 const n=Math.max(24,Math.min(288,p.segments)), pts:Pt[]=[];
 const xy=(a:number,b:number):Pt=>[a,b];
 if(kind===1||kind===2||kind===3){
   const sides=kind===1?4:kind===2?6:8, R=r/Math.cos(Math.PI/sides);
   for(let j=0;j<sides;j++){const a=(j+.5)*TAU/sides;pts.push(xy(R*Math.cos(a),R*Math.sin(a)))}
 }else if(kind===5||kind===6){
   const sy=p.gearBoreSize2/2+c;
   if(sy<=.025)error('Вторая сторона отверстия должна быть положительной.');
   if(kind===5)pts.push([-r,-sy],[r,-sy],[r,sy],[-r,sy]);
   else for(let j=0;j<n;j++){const a=j*TAU/n;pts.push(xy(r*Math.cos(a),sy*Math.sin(a)))}
 }else if(kind===4){
   const f=p.gearBoreFlat-p.id/2+c;
   if(!(p.gearBoreFlat>p.id/2+.025&&p.gearBoreFlat<p.id-.025&&f>0&&f<r))error('Размер D-лыски должен быть больше радиуса и меньше диаметра отверстия.');
   const a=Math.acos(f/r);
   for(let j=0;j<n;j++){const t=a+(TAU-2*a)*j/(n-1);pts.push(xy(r*Math.cos(t),r*Math.sin(t)))}
 }else if(kind===7){
   // Straight-sided spline slots in a single piece, not an ornamental radial pattern.
   const count=p.gearSplineCount, half=p.gearSplineWidth/2+c, depth=p.gearSplineDepth;
   if(!Number.isInteger(count)||count<3||count>60||!Number.isFinite(half)||!Number.isFinite(depth)||half<=.025||half>=r-.025||depth<=.025)error('Проверьте число, ширину и глубину прямобочных шлицев.');
   const period=TAU/count,a=Math.asin(half/r),steps=Math.max(2,Math.ceil(n/count)),ex=r+depth;
   if(a>=period*.47||Math.atan2(half,ex)>=period*.49)error('Шлицевые пазы пересекаются; уменьшите ширину или количество.');
   for(let j=0;j<count;j++){
    const angle=j*period,ca=Math.cos(angle),sa=Math.sin(angle);
    const local=(x:number,y:number):Pt=>[x*ca-y*sa,x*sa+y*ca];
    // CCW path: follow circular lands between notches and insert parallel flanks and flat bottom.
    pts.push(local(ex,-half),local(ex,half));
    for(let i=0;i<=steps;i++){const t=angle+a+(period-2*a)*i/steps;pts.push(xy(r*Math.cos(t),r*Math.sin(t)))}
   }
 }else if(p.keyWidth>0||p.keyDepth>0){
   if(p.keyWidth<=0||p.keyDepth<=0||p.keyWidth>=p.id)error('Шпоночный паз требует положительных ширины и глубины; ширина меньше диаметра.');
   const half=p.keyWidth/2+c;
   if(half<=.025||half>=r-.025)error('Шпоночный паз шире вала.');
   const a=Math.asin(half/r),ex=r+p.keyDepth;
   for(let j=0;j<n;j++){const t=a+(TAU-2*a)*j/(n-1);pts.push(xy(r*Math.cos(t),r*Math.sin(t)))}
   pts.push([ex,-half],[ex,half]);
 }else{
   for(let j=0;j<n;j++){const t=j*TAU/n;pts.push(xy(r*Math.cos(t),r*Math.sin(t)))}
 }
 const a=p.gearBoreAngle*Math.PI/180,cs=Math.cos(a),sn=Math.sin(a);
 return pts.map(([x,y])=>[x*cs-y*sn,x*sn+y*cs]);
}
export function gearBoreMaxRadius(p:ExtensionParams,extra=0):number{let max=0;for(const [x,y] of gearBoreOutline(p,extra))max=Math.max(max,Math.hypot(x,y));return max;}
