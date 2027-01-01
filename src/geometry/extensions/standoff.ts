import type {ExtensionParams,ExtensionResult} from './types.ts';

// A male–female hex spacer has a solid threaded stud on the lower face and a
// blind, separately threaded socket on the upper face.  The body is dimensioned
// by its across-flats size and length (not including the stud).
// Nominal reference: Würth WA-SSTIE 971100361, 971130321, 971250321.
const TAU=2*Math.PI;
type Ring={z:number;radius:(a:number)=>number};
type Thread={major:number;minor:number;depth:number;pitch:number;form:number;left:boolean;inner:boolean;length:number};
const fail=(msg:string):never=>{throw new Error(msg)};
function fixed(z:number,r:number):Ring{return {z,radius:()=>r};}
function hex(z:number,af:number):Ring {
  return {z,radius:(a)=>{const x=((a+Math.PI/6)%(Math.PI/3)+Math.PI/3)%(Math.PI/3)-Math.PI/6;return af/(2*Math.cos(x));}};
}
function threadDepthAuto(pitch:number,form:number,inner:boolean){return pitch*(form===1?.640327:(inner?.541266:.613434));}
function profile(phase:number,form:number,inner:boolean){
  const x=Math.abs(((phase+.5)%1+1)%1-.5);
  if(form===1){
    // Normalized rounded Whitworth crest/root profile; the separately selected
    // depth scales its radial coordinate without changing the selected pitch.
    const fil=.137329,ang=62.5*Math.PI/180,tx=fil*Math.sin(ang),ty=fil*(1-Math.cos(ang)),depth=.640327;
    if(x<=tx)return (fil-Math.sqrt(Math.max(0,fil*fil-x*x)))/depth;
    if(x>=.5-tx)return 1-(fil-Math.sqrt(Math.max(0,fil*fil-(.5-x)**2)))/depth;
    return Math.max(0,Math.min(1,(ty+(x-tx)*Math.tan(ang))/depth));
  }
  const crest=inner?.125:.0625,root=.0625;
  return Math.max(0,Math.min(1,(x-crest)/(.5-root-crest)));
}
function makeThread(length:number,d:number,pitch:number,form:number,left:boolean,manual:number,inner:boolean,clearance:number,offset:number):Thread{
  if(![length,d,pitch,manual,clearance,offset].every(Number.isFinite)||length<=0||d<1||d>250||pitch<.1||pitch>10||length<pitch*1.25||manual<0||!(form===0||form===1))
    fail('Проверьте диаметр, шаг, глубину и длину резьбы (не менее 1,25 витка).');
  const depth=manual===0?threadDepthAuto(pitch,form,inner):manual;
  // Positive clearance enlarges the socket and reduces the stud diametrically;
  // the outer offset applies additionally to exterior diameters only.
  const major=(d+(inner?clearance:-clearance+offset))/2,minor=major-depth;
  if(!(depth>0)||minor<=.025)fail('Глубина резьбы слишком велика для выбранного диаметра.');
  return {length,major,minor,depth,pitch,form,left,inner};
}
function threadPath(t:Thread,z0:number):Ring[]{
  const count=Math.ceil(t.length/t.pitch*28);
  if(count>2200)fail('Слишком много витков; увеличьте шаг или сократите длину.');
  return Array.from({length:count+1},(_,i)=>{
    const z=t.length*i/count;
    // Taper the height of the thread (not its pitch) into the socket base and
    // opening, and into the male lead-in and shoulder.  End radii are circular.
    const fade=Math.min(1,z/(t.pitch*.6),(t.length-z)/(t.pitch*.6));
    const edge=t.inner?t.major:t.minor;
    return {z:z0+z,radius:(a:number)=>edge+(t.major-t.depth*profile(z/t.pitch+(t.left?1:-1)*a/TAU,t.form,t.inner)-edge)*fade};
  });
}

export function buildStandoff(p:ExtensionParams):ExtensionResult {
  // Thread depth 0 means the same automatic depth convention as profiles 6–7.
  const d=(p as ExtensionParams&{threadDepth?:number;threadDepth2?:number});
  const depthF=d.threadDepth??0,depthM=d.threadDepth2??0;
  const h=p.height,m=p.maleLength,b=p.blindDepth,c=p.ch,ci=p.ich,af=p.grip+p.outerOffset;
  const femaleLen=p.innerThreadLen||b;
  if(![h,m,b,c,ci,af,p.grip,p.clearance,p.outerOffset,p.segments,femaleLen].every(Number.isFinite)||h<=.1||m<=.1||b<=.1||h>700||m>700||p.grip<=0||af<=.1||c<0||ci<0||2*c>=h||b>=h-.025||femaleLen>b||femaleLen<=0||ci>=femaleLen||Math.abs(p.clearance)>3||Math.abs(p.outerOffset)>3)
    fail('Проверьте длину шестигранника, глухого отверстия, шпильки и фаски. Дно отверстия должно оставаться внутри корпуса.');
  if(![72,96,144,192,288].includes(p.segments))fail('Неподдерживаемое качество сетки.');
  const female=makeThread(femaleLen-ci,p.threadD,p.pitch,p.threadType,p.left,depthF,true,p.clearance,0);
  const male=makeThread(m,p.threadD2,p.pitch2,p.threadType2,p.left2,depthM,false,p.clearance,p.outerOffset);
  const edgeR=af/2-c,radialWall=edgeR-female.major-ci,floor=h-b;
  if(edgeR<=male.major+.025)fail('Шестигранник у уступа должен быть шире наружной резьбы; уменьшите фаску или увеличьте размер под ключ.');
  if(radialWall<=.025)fail('Внутренняя резьба или фаска пересекает стенку шестигранника.');
  const top=m+h,floorZ=top-b;
  const outer=threadPath(male,0);
  outer.push(hex(m,af-2*c));
  if(c>1e-8)outer.push(hex(m+c,af),hex(top-c,af));
  outer.push(hex(top,af-2*c));
  const inner=threadPath(female,top-femaleLen);
  if(femaleLen<b-1e-8)inner.unshift(fixed(floorZ,female.major));
  if(ci>1e-8)inner.push(fixed(top,female.major+ci));
  const n=p.segments;
  if((outer.length+inner.length)*n*p.nx*p.ny>3_000_000)fail('Сетка слишком плотная для выбранного массива: уменьшите качество или количество деталей.');
  const vertices:number[][]=[],faces:number[][]=[];
  function addRings(rows:Ring[],reverse:boolean):number{
    const start=vertices.length;
    for(const row of rows)for(let k=0;k<n;k++){
      const a=k*TAU/n,r=row.radius(a);
      vertices.push([Math.fround(r*Math.cos(a)),Math.fround(r*Math.sin(a)),Math.fround(row.z)]);
    }
    for(let j=0;j<rows.length-1;j++)for(let k=0;k<n;k++){
      const v=start+j*n+k,w=start+j*n+(k+1)%n;
      const a=[v,w,w+n],b=[v,w+n,v+n];
      faces.push(reverse?a.reverse():a,reverse?b.reverse():b);
    }
    return start;
  }
  const out=addRings(outer,false),inside=addRings(inner,true);
  const capTip=vertices.length;vertices.push([0,0,0]);
  const capBlind=vertices.length;vertices.push([0,0,Math.fround(floorZ)]);
  // Final cap orientation is -Z on the solid stud tip, +Z on blind bore floor;
  // at the upper face an annulus connects the outer hex and female opening.
  const outTop=out+(outer.length-1)*n,inTop=inside+(inner.length-1)*n;
  for(let k=0;k<n;k++){
    const j=(k+1)%n;
    faces.push([capTip,out+j,out+k],[capBlind,inside+k,inside+j]);
    faces.push([outTop+k,outTop+j,inTop+j],[outTop+k,inTop+j,inTop+k]);
  }
  let volume=0;
  for(const [a,b,c] of faces){
    const v=vertices[a],w=vertices[b],q=vertices[c];
    const dx=w[0]-v[0],dy=w[1]-v[1],dz=w[2]-v[2],ex=q[0]-v[0],ey=q[1]-v[1],ez=q[2]-v[2];
    const x=dy*ez-dz*ey,y=dz*ex-dx*ez,z=dx*ey-dy*ex;
    if(!Number.isFinite(x+y+z)||Math.hypot(x,y,z)<1e-10)fail('Вырожденная грань. Проверьте размеры и фаски.');
    volume+=(v[0]*x+v[1]*y+v[2]*z)/6;
  }
  if(!(volume>0)||!Number.isFinite(volume))fail('Неверная ориентация сетки.');
  return {mesh:{vertices,faces,volume},wall:Math.min(radialWall,floor),note:'Размерный прототип стойки с глухим резьбовым отверстием; фаски и плоское дно — модельные. Проверяйте посадку распечатанного изделия.'};
}
