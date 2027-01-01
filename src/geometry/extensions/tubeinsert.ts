import type {ExtensionParams,ExtensionResult} from './types.ts';

// Reference families GN 991 (PE closure plug, hollow from insertion end)
// and GN 992 (lamellated threaded insert, blind threaded from exposed head).
// Nominal OD/side and tube wall are for the host tube.  Overall height and
// head thickness retain the catalogue dimensions; ribs are printable models.
const TAU=2*Math.PI;
type Ring={z:number;radius:(a:number)=>number};
const fail=(s:string):never=>{throw new Error(s)};
function roundedSquare(a:number,half:number):number {
  // Square with softly rounded corners.  The flats remain exactly 2*half apart.
  const fillet=Math.min(1.5,half*.13),c=half-fillet;
  const x=Math.abs(Math.cos(a)),y=Math.abs(Math.sin(a)),side=half/Math.max(x,y);
  if(side*Math.min(x,y)<=c)return side;
  const dot=c*(x+y),disc=dot*dot-2*c*c+fillet*fillet;
  return dot+Math.sqrt(Math.max(0,disc));
}
function level(z:number,r:number,square:boolean):Ring {return {z,radius:square?(a:number)=>roundedSquare(a,r):()=>r};}
function normalizedThread(phase:number,form:number):number {
  const x=Math.abs(((phase+.5)%1+1)%1-.5);
  if(form===1){const fil=.137329,ang=62.5*Math.PI/180,tx=fil*Math.sin(ang),ty=fil*(1-Math.cos(ang)),depth=.640327;if(x<=tx)return (fil-Math.sqrt(Math.max(0,fil*fil-x*x)))/depth;if(x>=.5-tx)return 1-(fil-Math.sqrt(Math.max(0,fil*fil-(.5-x)**2)))/depth;return Math.max(0,Math.min(1,(ty+(x-tx)*Math.tan(ang))/depth));}
  return Math.max(0,Math.min(1,(x-.125)/(.5-.0625-.125)));
}
function ribPath(insert:number,core:number,crest:number,count:number,tip:number,square:boolean):Ring[]{
  const rows:Ring[]=[];
  const add=(z:number,r:number)=>{rows.push(level(z,r,square));};
  add(0,tip);
  // A lead-in land on the entering end and a small un-ribbed shoulder land.
  const margin=Math.min(insert*.10,1.3);
  add(margin,core);
  if(count>0&&crest>core){
    const pitch=(insert-2*margin)/count;
    for(let i=0;i<count;i++){
      const z=margin+i*pitch;
      if(i>0)add(z,core);
      // Insertion-facing long ramp, short flat crest, and steep extraction flank.
      add(z+pitch*.55,crest);add(z+pitch*.68,crest);add(z+pitch*.84,core);
    }
  }
  add(insert,core);
  return rows;
}
export function buildTubeInsert(p:ExtensionParams):ExtensionResult {
  if(p.kind!==19&&p.kind!==20)fail('Неизвестный тип трубной вставки.');
  const threaded=p.kind===20,square=p.tubeShape===1;
  const {height:h,plugHead:headH,tubeWall:w,ribs:nRibs,ribHeight:ribH,ch:c,ich:ci}=p;
  if(![h,headH,w,nRibs,ribH,c,ci,p.od,p.outerOffset,p.clearance].every(Number.isFinite)||!(p.tubeShape===0||p.tubeShape===1)||p.od<=0||p.od>500||h<=.1||h>700||headH<=.05||headH>=h-.05||w<=0||2*w>=p.od||nRibs<0||nRibs>64||!Number.isInteger(nRibs)||ribH<0||c<0||ci<0||2*c>=headH||Math.abs(p.outerOffset)>3||Math.abs(p.clearance)>3)
    fail('Проверьте размер трубы, толщину стенки и шляпки, длину вставки, рёбра и фаски.');
  if(![72,96,144,192,288].includes(p.segments))fail('Неподдерживаемое качество сетки.');
  const insert=h-headH,headRad=(p.od+p.outerOffset)/2,crest=headRad-w,core=crest-(nRibs>0?ribH:0);
  if(core<=.1||headRad-c<=crest+.025)fail('Рёбра не помещаются в трубу либо фаска пересекает посадочный уступ.');
  const tip=core-Math.min(.45,core*.08,w*.24);
  if(tip<=.1)fail('Конус ввода пересекает ось.');
  // D and V in GN 991 have matching round/square lamella forms.  In GN 992
  // the square flange version has a circular ribbed shank (as in the drawing).
  const shankSquare=square&&!threaded;
  const outside=ribPath(insert,core,crest,nRibs,tip,shankSquare);
  outside.push(level(insert,headRad-c,square));
  if(c>1e-8)outside.push(level(insert+c,headRad,square),level(h-c,headRad,square));
  outside.push(level(h,headRad-c,square));
  let inside:Ring[],wall:number;
  if(!threaded){
    // GN 991 is hollow, not a solid cylinder: opening on the tube-facing end,
    // with an unbroken solid closure cap.  Shell gauge is an estimate, as the
    // drawing gives mating tube wall rather than moulded plug wall thickness.
    const shell=Math.min(2,Math.max(.5,core*.20));
    const bore=core-shell+p.clearance/2;
    if(bore<=.025||tip-bore-ci<=.025||ci>=insert*.5)fail('Внутренняя полость или фаска пересекает стенку заглушки.');
    inside=[level(0,bore+ci,shankSquare)];
    if(ci>1e-8)inside.push(level(ci,bore,shankSquare));
    inside.push(level(insert,bore,shankSquare));
    wall=Math.min(tip-bore-ci,headH);
  }else{
    // l3 is the nominal depth of the blind thread measured from the head.
    // innerThreadLen=0 uses the full available depth; a shorter length leaves a
    // smaller smooth cylindrical section at the bottom of the blind bore.
    const b=p.blindDepth,len=p.innerThreadLen||b,pitch=p.pitch,form=p.threadType,custom=p.threadDepth;
    if(![b,len,pitch,custom,p.threadD].every(Number.isFinite)||b<=.1||b>=h-.025||len<=0||len>b||pitch<.1||pitch>10||len-ci<pitch*1.25||custom<0||p.threadD<1||p.threadD>250||!(form===0||form===1))
      fail('Проверьте глухое отверстие, длину и шаг внутренней резьбы (не менее 1,25 витка).');
    const major=(p.threadD+p.clearance)/2,depth=custom||pitch*(form===1?.640327:.541266),minor=major-depth;
    if(minor<=.025||depth<=0)fail('Глубина резьбы слишком велика для выбранного диаметра.');
    const floor=h-b,threadZ=h-len,threadH=len-ci;
    const coreMin=floor<Math.min(insert*.1,1.3)?tip:core;
    // If the cavity fits wholly in the head it need not satisfy shank width.
    wall=Math.min(floor,headRad-c-major-ci,...(floor<insert?[coreMin-major]:[]));
    if(wall<=.025)fail('Внутренняя резьба или фаска пересекает наружную стенку вставки.');
    const steps=Math.ceil(threadH/pitch*28);
    if(steps>2200)fail('Слишком много витков; увеличьте шаг или сократите длину.');
    inside=[];
    if(floor<threadZ-1e-8)inside.push(level(floor,major,false));
    for(let i=0;i<=steps;i++){
      const z=threadH*i/steps,fade=Math.min(1,z/(pitch*.6),(threadH-z)/(pitch*.6));
      inside.push({z:threadZ+z,radius:(a:number)=>major-depth*normalizedThread(z/pitch+(p.left?1:-1)*a/TAU,form)*fade});
    }
    if(ci>1e-8)inside.push(level(h,major+ci,false));
  }
  const n=p.segments;
  if((outside.length+inside.length)*n*p.nx*p.ny>3_000_000)fail('Сетка слишком плотная для выбранного массива: уменьшите качество или количество деталей.');
  const vertices:number[][]=[],faces:number[][]=[];
  function addRings(rings:Ring[],invert:boolean){
    const start=vertices.length;
    for(const ring of rings)for(let k=0;k<n;k++){
      const a=k*TAU/n,r=ring.radius(a);vertices.push([Math.fround(r*Math.cos(a)),Math.fround(r*Math.sin(a)),Math.fround(ring.z)]);
    }
    for(let j=0;j<rings.length-1;j++)for(let k=0;k<n;k++){
      const i=start+j*n+k,q=start+j*n+(k+1)%n,a=[i,q,q+n],b=[i,q+n,i+n];faces.push(invert?a.reverse():a,invert?b.reverse():b);
    }
    return start;
  }
  const o=addRings(outside,false),i=addRings(inside,true),ot=o+(outside.length-1)*n,it=i+(inside.length-1)*n;
  if(!threaded){
    // Exposed insertion end is an annular lip (-Z), inner blind ceiling -Z,
    // and solid outer cap +Z. This makes one closed, genus-zero shell.
    const a=vertices.length;vertices.push([0,0,Math.fround(insert)]);
    const b=vertices.length;vertices.push([0,0,Math.fround(h)]);
    for(let k=0;k<n;k++){const q=(k+1)%n;faces.push([o+k,i+k,i+q],[o+k,i+q,o+q],[a,it+q,it+k],[b,ot+k,ot+q]);}
  }else{
    const a=vertices.length;vertices.push([0,0,0]);
    const b=vertices.length;vertices.push([0,0,Math.fround(inside[0].z)]);
    for(let k=0;k<n;k++){const q=(k+1)%n;faces.push([a,o+q,o+k],[b,i+k,i+q],[ot+k,ot+q,it+q],[ot+k,it+q,it+k]);}
  }
  let volume=0;
  for(const [a,b,c] of faces){
    const v=vertices[a],w=vertices[b],q=vertices[c];const x1=w[0]-v[0],y1=w[1]-v[1],z1=w[2]-v[2],x2=q[0]-v[0],y2=q[1]-v[1],z2=q[2]-v[2];
    const x=y1*z2-z1*y2,y=z1*x2-x1*z2,z=x1*y2-y1*x2;
    if(!Number.isFinite(x+y+z)||Math.hypot(x,y,z)<1e-10)fail('Вырожденная грань. Проверьте размеры и фаски.');
    volume+=(v[0]*x+v[1]*y+v[2]*z)/6;
  }
  if(!(volume>0)||!Number.isFinite(volume))fail('Неверная ориентация сетки.');
  return {mesh:{vertices,faces,volume},wall,note:threaded?'Размерный прототип GN 992. Посадочные рёбра и фаски моделируются приближённо; применение зависит от материала и прочности.':'Размерный прототип GN 991 с полостью. Толщина собственной оболочки, радиусы углов и форма рёбер оценочные; посадку проверьте на образце трубы.'};
}
