import type {ExtensionParams,ExtensionResult} from './types.ts';

// ГОСТ 8958-75: double nipple with two exposed cylindrical helical threads,
// central hex wrench grip and a single through passage.
// ГОСТ 8957-75: reducing socket with two independent female cylindrical
// helices, a tapered body, annular end collars and longitudinal grip ribs.
// Both are dimensioned print-fit prototypes, not certified fittings.
const TAU=2*Math.PI;
type Ring={z:number;radius:(a:number)=>number};
type Thread={length:number;pitch:number;major:number;minor:number;depth:number;form:number;left:boolean;inner:boolean};
const fail=(s:string):never=>{throw new Error(s)};
function fixed(z:number,r:number):Ring{return {z,radius:()=>r};}
function hex(z:number,af:number):Ring {return {z,radius:(a)=>{const x=((a+Math.PI/6)%(Math.PI/3)+Math.PI/3)%(Math.PI/3)-Math.PI/6;return af/(2*Math.cos(x));}};}
function profile(phase:number,form:number,inner:boolean):number{
  const x=Math.abs(((phase+.5)%1+1)%1-.5);
  if(form===1){const fil=.137329,ang=62.5*Math.PI/180,tx=fil*Math.sin(ang),ty=fil*(1-Math.cos(ang)),depth=.640327;if(x<=tx)return (fil-Math.sqrt(Math.max(0,fil*fil-x*x)))/depth;if(x>=.5-tx)return 1-(fil-Math.sqrt(Math.max(0,fil*fil-(.5-x)**2)))/depth;return Math.max(0,Math.min(1,(ty+(x-tx)*Math.tan(ang))/depth));}
  const crest=inner?.125:.0625,root=.0625;
  return Math.max(0,Math.min(1,(x-crest)/(.5-root-crest)));
}
function makeThread(length:number,d:number,pitch:number,form:number,left:boolean,manual:number,inner:boolean,clearance:number,offset:number):Thread{
  if(![length,d,pitch,manual,clearance,offset].every(Number.isFinite)||length<=0||d<2||d>250||pitch<.35||pitch>10||length<pitch*1.25||manual<0||manual>20||!(form===0||form===1))
    fail('Проверьте параметры обеих резьб: диаметр, шаг, глубину и длину (не менее 1,25 витка).');
  const depth=manual===0?pitch*(form===1?.640327:(inner?.541266:.613434)):manual;
  const major=(d+(inner?clearance:-clearance+offset))/2,minor=major-depth;
  if(!(depth>0)||minor<=.025)fail('Глубина резьбы слишком велика для выбранного диаметра.');
  return {length,pitch,major,minor,depth,form,left,inner};
}
function threadPath(t:Thread,z0:number):Ring[]{
  const count=Math.ceil(t.length/t.pitch*28);
  if(count>2200)fail('Слишком много витков; увеличьте шаг или сократите длину.');
  return Array.from({length:count+1},(_,i)=>{
    const z=t.length*i/count,fade=Math.min(1,z/(t.pitch*.6),(t.length-z)/(t.pitch*.6)),edge=t.inner?t.major:t.minor;
    return {z:z0+z,radius:(a:number)=>edge+(t.major-t.depth*profile(z/t.pitch+(t.left?1:-1)*a/TAU,t.form,t.inner)-edge)*fade};
  });
}
function ribbed(z:number,r:number,rib:number,count:number,n:number):Ring{
  if(rib<=0||count<=0)return fixed(z,r);
  // Longitudinal rounded/trapezoidal ribs: their number and radial height are
  // selectable; width is a modeling estimate (dimension isn't in the table).
  const sector=TAU/count,half=Math.min(sector*.43,Math.max(TAU/n*1.6,Math.atan2(Math.max(.9,rib*1.2),r)));
  return {z,radius:(a:number)=>{const delta=Math.abs(((a+sector/2)%sector+sector)%sector-sector/2);const u=Math.max(0,Math.min(1,1-delta/half));return r+rib*Math.min(1,u*2);}};
}

export function buildThreadPair(p:ExtensionParams):ExtensionResult {
  const male=p.kind===27;
  if(!male&&p.kind!==28)fail('Неизвестный тип двухстороннего резьбового переходника.');
  const h=p.height,la=p.threadLen,lb=p.threadLen2,c=p.ch,ci=p.ich,central=h-la-lb;
  if(![h,la,lb,c,ci,p.clearance,p.outerOffset].every(Number.isFinite)||h<=.1||h>700||la<=.1||lb<=.1||central<=.05||c<0||ci<0||Math.abs(p.clearance)>3||Math.abs(p.outerOffset)>3)
    fail('Проверьте общую длину, длины обеих резьб, фаски и средний участок.');
  const n=p.segments;
  if(![72,96,144,192,288].includes(n))fail('Неподдерживаемое качество сетки.');
  const ta=makeThread(la-(male?0:ci),p.threadD,p.pitch,p.threadType,p.left,p.threadDepth,!male,p.clearance,p.outerOffset);
  const tb=makeThread(lb-(male?0:ci),p.threadD2,p.pitch2,p.threadType2,p.left2,p.threadDepth2,!male,p.clearance,p.outerOffset);
  let outer:Ring[],inner:Ring[],wall:number;
  if(male){
    const af=p.grip+p.outerOffset,gripR=af/2-c,bore=(p.id+p.clearance)/2;
    if(![af,p.id].every(Number.isFinite)||af<=.1||p.id<=0||bore<=.025||2*c>=central||2*ci>=h||ci>=Math.min(la,lb))
      fail('Проверьте проходной диаметр, шестигранник, средний участок и фаски.');
    if(gripR<=Math.max(ta.major,tb.major)+.025)fail('Размер шестигранника недостаточен для обеих наружных резьб.');
    wall=Math.min(ta.minor-bore-ci,tb.minor-bore-ci,gripR-bore);
    if(wall<=.025)fail('Сквозной канал пересекает наружную резьбу. Уменьшите диаметр прохода или глубину резьбы.');
    outer=threadPath(ta,0);
    outer.push(hex(la,af-2*c));
    if(c>1e-8)outer.push(hex(la+c,af),hex(h-lb-c,af));
    outer.push(hex(h-lb,af-2*c),...threadPath(tb,h-lb));
    inner=[fixed(0,bore+ci)];
    if(ci>1e-8)inner.push(fixed(ci,bore),fixed(h-ci,bore));
    inner.push(fixed(h,bore+ci));
  }else{
    const ra=(p.od+p.outerOffset)/2,rb=(p.od2+p.outerOffset)/2;
    const count=p.ribs??0,ribHeight=p.ribHeight??0;
    if(![ra,rb,count,ribHeight].every(Number.isFinite)||p.od<=0||p.od2<=0||ra<=0||rb<=0||!Number.isInteger(count)||count<0||count>16||ribHeight<0||ribHeight>20||c>=Math.min(la,lb)*.4||ci>=Math.min(la,lb))
      fail('Проверьте наружные диаметры, размеры фасок и число наружных рёбер (0–16).');
    const availableA=ra-ta.major,availableB=rb-tb.major;
    // OD values are the nominal end-collar widths, not normative GOST values.
    // Shallow recessed body and collar lengths are derived; additional ribs
    // project from that body.  All locations preserve wall clearance.
    if(availableA-c-ci<=.025||availableB-c-ci<=.025)fail('Фаска или внутренняя резьба пересекает наружную стенку муфты.');
    const liftA=Math.min(.85,availableA*.23),liftB=Math.min(.85,availableB*.23),ba=ra-liftA,bb=rb-liftB;
    const collarA=Math.min(la*.34,Math.max(c+.12,1.3)),collarB=Math.min(lb*.34,Math.max(c+.12,1.3));
    const rampA=Math.min(.65,(la-collarA)*.15),rampB=Math.min(.65,(lb-collarB)*.15);
    const ampA=ra>=rb-1e-6?ribHeight:0,ampB=rb>=ra-1e-6?ribHeight:0;
    const centerRadius=Math.min(ta.minor,tb.minor),mid=la+central/2;
    const centerOuter=(ba+bb)/2;
    wall=Math.min(availableA-c-ci,availableB-c-ci,ba-ta.major,bb-tb.major,centerOuter-centerRadius);
    if(wall<=.025)fail('Внутренний проход пересекает наружную стенку муфты.');
    outer=[fixed(0,ra-c)];
    if(c>1e-8)outer.push(fixed(c,ra));
    outer.push(fixed(collarA,ra),ribbed(collarA+rampA,ba,ampA,count,n),ribbed(la-rampA,ba,ampA,count,n),fixed(la,ba));
    outer.push(fixed(h-lb,bb),ribbed(h-lb+rampB,bb,ampB,count,n),ribbed(h-collarB-rampB,bb,ampB,count,n),fixed(h-collarB,rb));
    if(c>1e-8)outer.push(fixed(h-c,rb));
    outer.push(fixed(h,rb-c));
    inner=[];
    if(ci>1e-8)inner.push(fixed(0,ta.major+ci));
    inner.push(...threadPath(ta,ci),fixed(mid,centerRadius),...threadPath(tb,h-lb));
    if(ci>1e-8)inner.push(fixed(h,tb.major+ci));
  }
  if((outer.length+inner.length)*n*p.nx*p.ny>3_000_000)fail('Сетка слишком плотная для выбранного массива: уменьшите качество или количество деталей.');
  const vertices:number[][]=[],faces:number[][]=[];
  function addRings(rows:Ring[],invert:boolean){const start=vertices.length;
    for(const row of rows)for(let k=0;k<n;k++){const a=k*TAU/n,r=row.radius(a);vertices.push([Math.fround(r*Math.cos(a)),Math.fround(r*Math.sin(a)),Math.fround(row.z)]);}
    for(let j=0;j<rows.length-1;j++)for(let k=0;k<n;k++){const v=start+j*n+k,w=start+j*n+(k+1)%n,a=[v,w,w+n],b=[v,w+n,v+n];faces.push(invert?a.reverse():a,invert?b.reverse():b);}
    return start;
  }
  const o=addRings(outer,false),i=addRings(inner,true),ot=o+(outer.length-1)*n,it=i+(inner.length-1)*n;
  // Both ends are annuli, never disks: the passage is continuous through the
  // entire fitting. Caps have opposite outward directions (-Z, +Z).
  for(let k=0;k<n;k++){const q=(k+1)%n;faces.push([o+k,i+k,i+q],[o+k,i+q,o+q],[ot+k,ot+q,it+q],[ot+k,it+q,it+k]);}
  let volume=0;
  for(const [a,b,c] of faces){const v=vertices[a],w=vertices[b],q=vertices[c];const x1=w[0]-v[0],y1=w[1]-v[1],z1=w[2]-v[2],x2=q[0]-v[0],y2=q[1]-v[1],z2=q[2]-v[2];const x=y1*z2-z1*y2,y=z1*x2-x1*z2,z=x1*y2-y1*x2;if(!Number.isFinite(x+y+z)||Math.hypot(x,y,z)<1e-10)fail('Вырожденная грань. Проверьте размеры и фаски.');volume+=(v[0]*x+v[1]*y+v[2]*z)/6;}
  if(!(volume>0)||!Number.isFinite(volume))fail('Неверная ориентация сетки.');
  const note=male?'Размерный прототип ГОСТ 8958-75 с двумя наружными резьбами. Общая длина и шестигранник по таблице; длины участков, канал и фаски настраиваемые.':'Размерный прототип ГОСТ 8957-75 с двумя внутренними резьбами. Диаметры корпуса, форма перехода, размеры буртов и рёбер модельные и настраиваемые.';
  return {mesh:{vertices,faces,volume},wall,note};
}
