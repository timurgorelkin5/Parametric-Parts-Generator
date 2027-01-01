/** Dimensionally editable print-study shapes, not replicas of the referenced
 * mouldings nor certified structural/electrical parts. All dimensions in mm. */
import type {Manifold as Solid} from 'manifold-3d';
import type {ExtensionParams,ExtensionResult} from './types.ts';
import {Manifold,meshFromManifold} from './manifold.ts';
type V2=[number,number];type V3=[number,number,number];
const eps=.025;
function check(b:boolean,msg:string){if(!b)throw Error(msg);}
function positive(...values:number[]){check(values.every(x=>Number.isFinite(x)&&x>eps&&x<=1000),'Размеры крепления должны быть положительными и конечными.');}
function corner(w:number,l:number,c:number):V2[]{
 const x=w/2,y=l/2;return c>0?[[-x+c,-y],[x-c,-y],[x,-y+c],[x,y-c],[x-c,y],[-x+c,y],[-x,y-c],[-x,-y+c]]:[[-x,-y],[x,-y],[x,y],[-x,y]];
}
export function buildMounts(p:ExtensionParams):ExtensionResult{
 const track:Solid[]=[];const keep=(s:Solid)=>{track.push(s);return s;};
 const mov=(s:Solid,v:V3)=>keep(s.translate(v)),rot=(s:Solid,v:V3)=>keep(s.rotate(v));
 const prism=(p2:V2[],h:number)=>{const a=p2.reduce((s,[x,y],i)=>{const [w,v]=p2[(i+1)%p2.length];return s+x*v-y*w;},0);return keep(Manifold.extrude([a>0?p2:[...p2].reverse()],h));};
 const box=(x:number,y:number,z:number,dx:number,dy:number,dz:number)=>mov(keep(Manifold.cube([dx,dy,dz])),[x,y,z]);
 const cyl=(d:number,h:number,x:number,y:number,z:number)=>mov(keep(Manifold.cylinder(h,d/2,d/2,p.segments)),[x,y,z]);
 const xz=(points:V2[],yLo:number,yHi:number)=>mov(rot(prism(points,yHi-yLo),[90,0,0]),[0,yHi,0]);
 const yz=(points:V2[],xLo:number,xHi:number)=>mov(rot(rot(prism(points,xHi-xLo),[90,0,0]),[0,0,90]),[xLo,0,0]);
 const union=(ss:Solid[])=>keep(Manifold.union(ss)),cut=(s:Solid,holes:Solid[])=>keep(Manifold.difference([s,...holes]));
 const output=(body:Solid,wall:number,note:string):ExtensionResult=>{check(body.status()==='NoError'&&wall>eps,'Некорректная геометрия крепления.');return{mesh:meshFromManifold(body),wall,note};};
 const comp=p.outerOffset,clear=p.clearance,ch=p.ch,b=p.boltDiameter+clear;
 positive(b);check(Number.isFinite(ch)&&ch>=0&&Number.isFinite(comp)&&Number.isFinite(clear)&&[72,96,144,192,288].includes(p.segments),'Проверьте фаску, компенсацию, качество сетки.');
 try{
  if(p.kind===37){
   // KR6G5 reference 18 x 12 x 9, tie <=6 and 4.5 screw bore. The top is
   // a shallow parabolic cable cradle; a head well lowers the screw below the
   // tie path. The path penetrates both end faces, not a cosmetic recess.
   const l=p.rectLength+comp,w=p.rectWidth+comp,h=p.height,tw=p.tieWidth+clear,tt=p.tieThickness+clear;
   positive(l,w,h,tw,tt);const floor=.38*h,drop=.20*h,head=b*1.65;
   const wall=Math.min((w-Math.max(tw,head))*.5,(l-head)*.5,h-drop-floor-tt,floor-.13*h,.5*Math.min(l,w)-ch);
   check(wall>eps&&ch<Math.min(l,w)*.3,'Канал стяжки или расточка винта выходит за стенки седла.');
   const profile:V2[]=[[-l/2,0],[l/2,0]];
   for(let i=0;i<=24;i++){const u=1-i/12;profile.push([l*u/2,h-drop*(1-u*u)]);}
   const shape=xz(profile,-w/2,w/2),foot=prism(corner(l,w,ch),h+1);
   const body=keep(Manifold.intersection(shape,foot));
   const out=cut(body,[box(-l/2-1,-tw/2,floor,l+2,tw,tt),cyl(b,h+2,0,0,-1),cyl(head,h+2,0,0,.25*h)]);
   return output(out,wall,'Седло в габаритах KR6G5: сквозной проход для стяжки и колодец под крепёж. Высоту головки винта проверяют отдельно.');
  }
  if(p.kind===38){
   // Cross-section of a bent strip, with a circular 270° wrap, two tangent
   // limbs and a reverse-radius ankle on the upper ear; the two eyes stay
   // physically separated by splitGap, not a permanently closed collar.
   const id=p.id+clear,t=p.strapThickness+comp/2,w=p.strapWidth+comp,aw=p.armWidth+comp,gap=p.splitGap,offset=p.mountOffset;
   positive(id,t,w,aw,gap,offset);const R=(id+t)/2;
   const lower=-R,upper=lower+t+gap,br=p.bendRadius,xB=R+br,xb=id/2+offset;
   const start=xB+(xb-b/2-xB)*.35,last=xb+b/2+Math.min(aw*.25,2+t*.5);
   const wall=Math.min(t,(aw-b)/2,w/2,br-t/2,xb-b/2-xB,last-xb-b/2,.5*Math.min(aw,last-start)-ch);
   check(wall>eps&&upper+br<-.01&&ch<(last-start)*.48,'Разрез, ухо, радиус гиба или отверстие вышли за допустимые границы.');
   type Knot=[number,number,number,number];const path:Knot[]=[[start,lower,-1,0]];
   for(let i=0;i<=3*p.segments/4;i++){
    const a=-(Math.PI/2+2*Math.PI*i/p.segments),sx=Math.round(Math.sin(a)*1e10)/1e10,cx=Math.round(Math.cos(a)*1e10)/1e10;
    path.push([R*cx,R*sx,sx,-cx]);
   }
   for(let i=0;i<=p.segments/4;i++){
    const a=Math.PI+2*Math.PI*i/p.segments,sx=Math.round(Math.sin(a)*1e10)/1e10,cx=Math.round(Math.cos(a)*1e10)/1e10;
    path.push([xB+br*cx,upper+br+br*sx,-sx,cx]);
   }
   path.push([start,upper,1,0]);
   const flank=(s:number):V2[]=>path.map(([x,y,dx,dy])=>[x-s*dy*t/2,y+s*dx*t/2]);
   const bend=mov(prism([...flank(1),...flank(-1).reverse()],w),[0,0,-w/2]);
   const ears=[lower,upper].map(y=>{
    const xa=start-.05,shape:V2[]=ch>0?[[xa,-aw/2],[last-ch,-aw/2],[last,-aw/2+ch],[last,aw/2-ch],[last-ch,aw/2],[xa,aw/2]]:[[xa,-aw/2],[last,-aw/2],[last,aw/2],[xa,aw/2]];
    return xz(shape,y-t/2,y+t/2);
   });
   const eye=mov(rot(keep(Manifold.cylinder(t*2+gap+2,b/2,b/2,p.segments)),[90,0,0]),[xb,upper+t/2+1,0]);
   return output(cut(union([bend,...ears]),[eye]),wall,'Открытая P-скоба под один сквозной винт. Предусмотрены отдельные проушины; пригодность материала к изгибу проверяется на образце.');
  }
  if(p.kind===43){
   const w=p.rectWidth+comp,l=p.rectLength+comp,h=p.height,t=p.armThickness,rib=p.strapThickness,off=p.mountOffset,step=p.boltSpacing;
   const count=p.holes,slot=p.slotWidth2+clear;
   positive(w,l,h,t,rib,off,step,slot);
   check(Number.isInteger(count)&&count>=1&&count<=8,'Допустимо от одного до восьми окон на полке.');
   const wall=Math.min(t,rib,w/2-rib-b/2,Math.min(l,h)-off-step*(count-1)-slot/2-ch,off-slot/2-t,count>1?step-slot:Infinity,w/2-ch);
   check(wall>eps&&t<Math.min(l,h)*.45,'Полки, отверстия или боковые косынки кронштейна пересекаются.');
   // Rounded-off outer tips, straight inside corner. Two gussets leave the
   // middle of both flanges free for a screw and its driver.
   const outline=(len:number):V2[]=>ch>0?[[-w/2,0],[w/2,0],[w/2,len-ch],[w/2-ch,len],[-w/2+ch,len],[-w/2,len-ch]]:[[-w/2,0],[w/2,0],[w/2,len],[-w/2,len]];
   const parts=[prism(outline(l),t),xz(outline(h),0,t)];
   const tri:V2[]=[[t*.6,t*.6],[l*.83,t*.6],[t*.6,h*.83]];
   parts.push(yz(tri,-w/2,-w/2+rib),yz(tri,w/2-rib,w/2));
   const holes:Solid[]=[];
   // The reference calls for one rectangular 4.5 x 7 opening per flange;
   // a second at 20 mm pitch is the 20/40 family. Keep width and length independent.
   const sh=corner(b,slot,Math.min(.10*Math.min(slot,b),.55));
   for(let i=0;i<count;i++){const v=off+i*step;
    holes.push(mov(prism(sh,t+2),[0,v,-1]),mov(rot(prism(sh,t+2),[90,0,0]),[0,t+1,v]));}

   return output(cut(union(parts),holes),wall,'Прямой кронштейн с двумя боковыми косынками; размерный прототип для конструкционного профиля, без расчётной грузоподъёмности.');
  }
  if(p.kind===44){
   const w=p.rectWidth+comp,l=p.rectLength+comp,h=p.height,rail=p.railWidth+clear,lip=p.railLip,t=p.armThickness,web=p.strapThickness,off=p.mountOffset,spacing=p.boltSpacing;
   positive(w,l,h,rail,lip,t,web,off,spacing);
   check([0,1].includes(p.mountHoleShape),'Неизвестный вид крепёжного отверстия.');
   const z=h-t,toe=web*.62,side=rail/2,rowx=w/2-off,rr=b/2;
   const wall=Math.min(t,web,z-toe,lip,side-lip,off-rr-ch,rowx-rr,(l-spacing)/2-rr-ch,l/2-side-web,w/2-ch);
   check(wall>eps&&side>lip+.1&&toe<z-.1&&spacing/2-rr>side+web+.05,'Проверьте ширину рейки, зацепы, толщину площадки и положение отверстий.');
   const plate=mov(prism(corner(w,l,ch),t),[0,0,z]),parts=[plate];
   // In the Y/Z plane, each opposing hook undercuts the rail flange.
   // Fixed rail grooves permit sliding installation from an open rail end.
   // Split pads on the opposite side reduce footprint; not an approved latch.
   const hook:V2[]=[[side+web,0],[side+web,z+.08],[side,z+.08],[side,toe],[side-lip,toe],[side-lip,.5*toe],[side-.28*lip,0]];
   const rev:V2[]=hook.map(([y,zz])=>[-y,zz]);parts.push(yz(hook,-.40*w,.40*w),yz(rev,-.40*w,-.08*w),yz(rev,.08*w,.40*w));
   const holes:Solid[]=[];
   for(const x of [-rowx,rowx])for(const y of [-spacing/2,spacing/2]){
    holes.push(p.mountHoleShape===1?box(x-rr,y-rr,z-1,b,b,t+2):cyl(b,t+2,x,y,z-1));
   }
   return output(cut(union(parts),holes),wall,'Площадка в габаритах UTA 107 с направляющими и поднутрением под края DIN-рейки. Вариант надвигается с торца; не штатная защёлка, не электроизоляционный или силовой компонент.');
  }
  throw Error('Этот профиль не относится к креплениям.');
 }finally{for(const s of Array.from(new Set(track)).reverse())s.delete();}
}
