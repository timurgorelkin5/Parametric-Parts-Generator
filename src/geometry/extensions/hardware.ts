/** Editable *dimensional analogues*, not load-rated replacement hardware.
 * GN 237 leaf hinge, DIN 508 T-nut, and GN 4490 twin-ball door catch. */
import {Manifold,toManifold,meshFromManifold} from './manifold.ts';
import type {Manifold as Solid} from 'manifold-3d';
import type {ExtensionParams,ExtensionResult} from './types.ts';
type Extra=ExtensionParams & {armThickness:number;pinD:number;knuckles:number;hingeGap:number;mountOffset:number;slotWidth2:number;insertMode:number;ballDiameter:number;springDepth:number;strikeGap:number};
type V=[number,number,number];type XY=[number,number];
const TAU=2*Math.PI;
function req(value:unknown,msg:string):asserts value{if(!value)throw Error(msg);}
function positive(values:number[]){req(values.every(v=>Number.isFinite(v)&&v>.01&&v<=1000),'Проверьте положительные размеры детали.');}
function clippedRect(xmin:number,xmax:number,ymin:number,ymax:number,c:number):XY[]{
 req(c>=0&&2*c<Math.min(xmax-xmin,ymax-ymin),'Фаска больше детали.');
 return c>0?[[xmin+c,ymin],[xmax-c,ymin],[xmax,ymin+c],[xmax,ymax-c],[xmax-c,ymax],[xmin+c,ymax],[xmin,ymax-c],[xmin,ymin+c]]:[[xmin,ymin],[xmax,ymin],[xmax,ymax],[xmin,ymax]];
}
class Shapes{
 solids:Solid[]=[];
 own(s:Solid){this.solids.push(s);return s;}
 move(s:Solid,x:number,y:number,z:number){return this.own(s.translate([x,y,z]));}
 spin(s:Solid,a:V){return this.own(s.rotate(a));}
 extr(poly:XY[],h:number){return this.own(Manifold.extrude([poly],h));}
 box(x1:number,x2:number,y1:number,y2:number,z1:number,z2:number,c=0){
  return this.move(this.extr(clippedRect(x1,x2,y1,y2,c),z2-z1),0,0,z1);
 }
 cyl(r:number,len:number,n:number,x:number,y:number,z:number,axis:'x'|'y'|'z'='z'){
  let s=this.own(Manifold.cylinder(len,r,r,n));
  if(axis==='x')s=this.spin(s,[0,90,0]);if(axis==='y')s=this.spin(s,[-90,0,0]);
  return this.move(s,x,y,z);
 }
 union(...s:Solid[]){return this.own(Manifold.union(s));}
 cut(s:Solid,...holes:Solid[]){return this.own(Manifold.difference([s,...holes]));}
 close(){for(const s of Array.from(new Set(this.solids)).reverse())s.delete();}
}
const verifyWall=(v:number)=>{req(Number.isFinite(v)&&v>.025,'Недостаточно места для стенки, крепежа или выбранного зазора.');return v;};
type Built=[Solid,number,string];
function hinge(p:Extra,s:Shapes):Built{
 const W=p.rectWidth+p.outerOffset,L=p.rectLength+p.outerOffset,t=p.armThickness,pr=p.pinD/2,r=pr+p.clearance/2,
  R=r+Math.max(1.05,.68*t),c=p.ch,g=p.hingeGap,k=p.knuckles,x0=R+g,
  br=(p.boltDiameter+p.clearance)/2,off=p.mountOffset,spacing=p.boltSpacing,n=p.segments;
 positive([W,L,t,pr,r,R,g,br,off,spacing]);req(Number.isInteger(k)&&k>=3&&k<=15&&k%2===1,'Число звеньев петли должно быть нечётным (3–15).');
 req([0,1,2,3].includes(p.couplingSide)&&t<2*R&&p.clearance>=0,'Проверьте толщину створки, посадку оси и выбор части.');
 const pitch=L/k,w=pitch-g, headR=pr+Math.max(.7,.3*t);
 const wall=verifyWall(Math.min(off-x0-br-c,W/2-off-br-c,L/2-(spacing/2+br+c),w,t,R-r,spacing-2*br));
 function leaf(odd:boolean){
  let main=s.box(x0,W/2,-L/2,L/2,0,t,c);const ears:Solid[]=[];
  for(let i=odd?1:0;i<k;i+=2){
    const y0=-L/2+i*pitch+(i===0?0:g/2),y1=-L/2+(i+1)*pitch-(i===k-1?0:g/2);
    // The tongues bridge the root to each real barrel; clearance between
    // adjacent knuckles is axial, so a change in pin diameter doesn't steal it.
    ears.push(s.cyl(R,y1-y0,n,0,y0,R,'y'),s.box(0,x0+Math.min(t*.5,.8),y0,y1,0,t));
  }
  main=s.union(main,...ears);
  main=s.cut(main,s.cyl(r,L+2,n,0,-L/2-1,R,'y'),...[-1,1].map(a=>s.cyl(br,t+2,n,off,a*spacing/2,-1)));
  return odd? s.own(main.mirror([1,0,0])):main;
 }
 function pin(){return s.union(s.cyl(headR,Math.max(.9,.45*t),n,0,0,0),s.cyl(pr,L+g+Math.max(.9,.45*t),n,0,0,.02));}
 let solid:Solid;
 if(p.couplingSide===1)solid=leaf(false);else if(p.couplingSide===2)solid=leaf(true);else if(p.couplingSide===3)solid=pin();
 else {const dx=R+headR+2;solid=s.union(s.move(leaf(false),dx,0,0),s.move(leaf(true),-dx,0,0),pin());}
 return [solid,wall,'Размерный аналог GN 237: разборная петля; створки с чередующимися втулками и отдельный штифт. Не для несущих конструкций.'];
}
/** Manifold cutter with a genuinely travelling helical flank; 0 depth = default
 * nominal profile. Circular lead and relief reduce print interference. */
function threadCutter(p:Extra,s:Shapes,h:number):Solid{
 const n=p.segments,len=p.innerThreadLen||h,pitch=p.pitch,major=(p.threadD+p.clearance)/2,
  depth=p.threadDepth||pitch*(p.threadType===1?.640327:.541266);
 positive([major,pitch,depth,len]);req(depth<major-.1&&len<=h&&len>=1.25*pitch&&[0,1].includes(p.threadType),'Проверьте шаг, глубину и длину внутренней резьбы.');
 const layers=Math.ceil(len/pitch*22);
 req(layers<1500&&(layers+5)*n*(p.nx||1)*(p.ny||1)<2500000,'Уменьшите число витков, качество сетки или массив.');
 const v:number[][]=[],f:number[][]=[];const rows:{z:number,u:number}[]=[{z:-.5,u:-1}];
 if(h-len>.00001)rows.push({z:0,u:-1});
 for(let j=0;j<=layers;j++)rows.push({z:h-len+len*j/layers,u:len*j/layers});
 rows.push({z:h+.5,u:-1});
 for(const row of rows)for(let k=0;k<n;k++){
   const a=TAU*k/n,u=row.u,phi=u/pitch+(p.left?1:-1)*k/n;
   const x=Math.abs(((phi+.5)%1+1)%1-.5);
   let level=Math.max(0,Math.min(1,(x-.125)/(.5-.0625-.125)));
   if(p.threadType===1){
    const fil=.137329,ang=62.5*Math.PI/180,tx=fil*Math.sin(ang),ty=fil*(1-Math.cos(ang));
    level=x<tx?(fil-Math.sqrt(Math.max(0,fil*fil-x*x)))/.640327:x>.5-tx?1-(fil-Math.sqrt(Math.max(0,fil*fil-(.5-x)**2)))/.640327:(ty+(x-tx)*Math.tan(ang))/.640327;
   }
   const fade=u<0?0:Math.min(1,u/(pitch*.48),(len-u)/(pitch*.48));const r=major-depth*fade*level;
   v.push([r*Math.cos(a),r*Math.sin(a),row.z]);
 }
 for(let j=0;j<rows.length-1;j++)for(let k=0;k<n;k++){const a=j*n+k,b=j*n+(k+1)%n;f.push([a,b,b+n],[a,b+n,a+n]);}
 for(let k=1;k<n-1;k++){const off=(rows.length-1)*n;f.push([0,k+1,k],[off,off+k,off+k+1]);}
 return s.own(toManifold({vertices:v,faces:f,volume:0}));
}
function nut(p:Extra,s:Shapes):Built{
 const W=p.rectWidth+p.outerOffset,L=p.rectLength+p.outerOffset,N=p.slotWidth2+p.outerOffset,h=p.height,hf=p.flangeH,c=p.ch,r=(p.threadD+p.clearance)/2;
 positive([W,L,N,h,hf,r]);req(hf<h&&N<W-.1&&[0,1].includes(p.insertMode),'Проверьте высоту и ширину ножки Т-гайки или режим вставки.');
 let wall=verifyWall(Math.min(N/2-r,L/2-r,hf,h-hf,(W-N)/2));
 const body=s.union(s.box(-W/2,W/2,-L/2,L/2,0,hf,c),s.box(-N/2,N/2,-L/2,L/2,hf-.025,h,c));
 let m:Solid;
 if(p.insertMode===0)m=s.cut(body,threadCutter(p,s,h));
 else{
  // Orient the hexagon midway between the principal axes to fit a 13 mm
  // across-flats insert in a square 15 mm footprint.
  const across=p.nutAcross+p.clearance,a=across/Math.sqrt(3),t=p.nutThickness;
  positive([across,t]);req(t<hf-.05&&across>2*r+.1,'Металлическая гайка не помещается в основание.');
  wall=verifyWall(Math.min(wall,W/2-a*Math.cos(Math.PI/12),L/2-a*Math.cos(Math.PI/12),hf-t));
  const points:XY[]=Array.from({length:6},(_,i)=>[a*Math.cos(Math.PI/12+i*TAU/6),a*Math.sin(Math.PI/12+i*TAU/6)]);
  m=s.cut(body,s.move(s.extr(points,t+.5),0,0,-.5),s.cyl(r,h+1,p.segments,0,0,-.5));
 }
 return [m,wall,'Размерный прототип Т-гайки DIN 508 для проверки посадки. Не применять печатную гайку для станочного зажима.'];
}
function catchSet(p:Extra,s:Shapes):Built{
 const L=p.rectLength+p.outerOffset,W=p.rectWidth+p.outerOffset,H=p.height,d=p.ballDiameter,
  fit=p.clearance,seat=(d+fit)/2,depth=p.springDepth,g=p.strikeGap,br=(p.boltDiameter+fit)/2,
  spacing=p.boltSpacing,n=p.segments,c=p.ch,slot=d*1.65,w=slot/2,cy=W*.16,cz=H*.55,back=-W*.20;
 positive([L,W,H,d,seat,depth,g,br,spacing]);req(fit>=0&&g<d*.36&&[0,1,2].includes(p.couplingSide),'Проверьте зазор и выбор детали фиксатора.');
 const wall=verifyWall(Math.min(H-cz-seat,cz-seat,W/2-cy-seat,cy-back-seat,W/2+back,
  L/2-spacing/2-br-c,spacing/2-br-w-depth,.30*W-br,w-g,d*.28-g,depth-seat));
 function housing(){
  let b=s.cut(s.box(-L/2,L/2,-W/2,W/2,0,H,c),s.box(-w,w,back,W/2+1,-1,H+1));
  const holes:Solid[]=[s.cyl(br,H+1,n,-spacing/2,0,-.5),s.cyl(br,H+1,n,spacing/2,0,-.5)];
  for(const sign of [-1,1]){
    // Stepped blind pockets: the larger seat accepts the separate ball/guide,
    // the smaller concentric bore supports its return spring against the floor.
    const ballLen=seat*1.12;req(depth>ballLen+.1,'Гнездо пружины короче посадки шарика.');
    const make=(rad:number,len:number)=>s.cyl(rad,len+.15,n,sign>0?w-.15:-w-len,cy,cz,'x');
    holes.push(make(seat,ballLen),make(seat*.74,depth));
  }
  b=s.cut(b,...holes);return b;
 }
 function strike(){
  const flank=w-g,tip=flank*.62,neck=flank*.67,plateW=W*.6,base=W*.49,seatY=cy,tipY=back+.15;
  const tongue:XY[]=[[-flank,base+.075],[-neck,seatY],[-flank,seatY-(seatY-tipY)*.45],[-tip,tipY],[tip,tipY],[flank,seatY-(seatY-tipY)*.45],[neck,seatY],[flank,base+.075]];
  const baseplate=s.box(-L/2,L/2,base,base+plateW,0,H,c);
  let b=s.union(baseplate,s.extr(tongue,H));
  b=s.cut(b,...[-1,1].map(sign=>s.cyl(br,H+1,n,spacing/2*sign,base+plateW/2,-.5)));
  return b;
 }
 const m=p.couplingSide===1?housing():p.couplingSide===2?strike():s.union(housing(),s.move(strike(),0,W+4,0));
 return [m,wall,'Прототип корпуса и ответной планки семейства GN 4490, не заводская копия. Пружины, шарики и удерживающие втулки приобретаются отдельно.'];
}
export function buildHardware(p:ExtensionParams):ExtensionResult{
 const s=new Shapes(),q=p as Extra;try{
 req([72,96,144,192,288].includes(p.segments),'Неподдерживаемое качество сетки.');
 const [part,wall,note]=p.kind===39?hinge(q,s):p.kind===41?nut(q,s):p.kind===49?catchSet(q,s):(()=>{throw Error('Неизвестный профиль фурнитуры.');})();
 return {mesh:meshFromManifold(part),wall,note};
 }finally{s.close();}
}
