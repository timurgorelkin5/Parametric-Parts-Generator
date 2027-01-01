import type {Mesh} from '../model.ts';
import type {ExtensionParams,ExtensionResult} from './types.ts';

const TAU=2*Math.PI;
const fail=(msg:string):never=>{throw new Error(msg)};
function finite(...x:number[]){if(!x.every(Number.isFinite))fail('Проверьте размеры переходника.');}
function quality(p:ExtensionParams){if(!Number.isInteger(p.segments)||p.segments<24||p.segments>512)fail('Недопустимое качество сетки.');return p.segments;}
function radii(od:number,id:number,offset:number,clearance:number):[number,number]{finite(od,id,offset,clearance);const o=(od+offset)/2,i=(id+clearance)/2;if(od<=0||id<=0||i<=.025||o>500||o-i<=.025)fail('Наружный диаметр должен превышать внутренний; проверьте стенку и допуски.');return [o,i];}

type Ring={z:number;r:number;x?:number};
function meshVolume(vertices:number[][],faces:number[][]){let v=0;for(const [a,b,c] of faces){const A=vertices[a],B=vertices[b],C=vertices[c],n=[(B[1]-A[1])*(C[2]-A[2])-(B[2]-A[2])*(C[1]-A[1]),(B[2]-A[2])*(C[0]-A[0])-(B[0]-A[0])*(C[2]-A[2]),(B[0]-A[0])*(C[1]-A[1])-(B[1]-A[1])*(C[0]-A[0])];if(Math.hypot(...n)<1e-12)fail('Вырожденная грань переходника.');v+=(A[0]*n[0]+A[1]*n[1]+A[2]*n[2])/6;}if(!Number.isFinite(v)||v<=0)fail('Не удалось создать замкнутую сетку переходника.');return v;}
function ringMesh(outer:Ring[],inner:Ring[],n:number):Mesh{
  const vertices:number[][]=[],faces:number[][]=[];
  function surf(rings:Ring[],internal:boolean){
    const base=vertices.length;
    for(const {z,r,x=0} of rings){if(!Number.isFinite(r)||r<=.025)fail('Некорректный радиус переходника.');for(let k=0;k<n;k++){const a=TAU*k/n;vertices.push([Math.fround(x+r*Math.cos(a)),Math.fround(r*Math.sin(a)),Math.fround(z)]);}}
    for(let i=0;i<rings.length-1;i++)for(let k=0;k<n;k++){const a=base+i*n+k,b=base+i*n+(k+1)%n,f=[a,b,b+n],g=[a,b+n,a+n];faces.push(internal?f.reverse():f,internal?g.reverse():g);}
    return base;
  }
  const o=surf(outer,false),i=surf(inner,true),ot=o+(outer.length-1)*n,it=i+(inner.length-1)*n;
  for(let k=0;k<n;k++){const j=(k+1)%n;faces.push([o+k,i+k,i+j],[o+k,i+j,o+j],[ot+k,ot+j,it+j],[ot+k,it+j,it+k]);}
  return {vertices,faces,volume:meshVolume(vertices,faces)};
}
function uniq(r:Ring[]){return r.filter((q,k)=>k===0||Math.abs(q.z-r[k-1].z)>1e-8||Math.abs(q.r-r[k-1].r)>1e-8||Math.abs((q.x??0)-(r[k-1].x??0))>1e-8);}

/** ГОСТ 17378-2001: open-ended eccentric reducer. Both outer and inner
 * circles share a local axis, shifting together through the length. The
 * smoothstep law makes the central loft tangent to both straight ports;
 * at eccentricity=(D1-D2)/2 the +X generator stays exactly straight. */
function eccentric(p:ExtensionParams):ExtensionResult{
  const [ro,ri]=radii(p.od,p.id,p.outerOffset,p.clearance),[bo,bi]=radii(p.od2,p.id2,p.outerOffset,p.clearance),n=quality(p);
  const H=p.height,d=p.eccentricity,lead=p.lead,c=p.ch,ci=p.ich;
  finite(H,d,lead,c,ci);
  if(H<=.1||H>700||lead<0||c<0||ci<0||Math.abs(d)>500)fail('Проверьте длину, смещение оси и фаски перехода.');
  // When the user requests chamfers with no nominal straight lead, reserve
  // just the length necessary for them. This preserves the specified ODs.
  const l=Math.max(lead,c,ci);if(2*l>=H-.025)fail('Суммарная длина прямых концов и фасок должна быть меньше высоты перехода.');
  const radialWall=Math.min(ro-ri,bo-bi),edgeWall=radialWall-c-ci;if(edgeWall<=.025)fail('Фаски или допуски пересекают стенку перехода.');
  const steps=Math.max(8,Math.min(192,Math.ceil(n/5),Math.ceil((H-2*l)/1.5)));
  function surface(a:number,b:number,ch:number,internal:boolean):Ring[]{
    const sign=internal?1:-1,rings:Ring[]=[];
    if(ch>1e-8)rings.push({z:0,r:a+sign*ch,x:0},{z:ch,r:a,x:0});else rings.push({z:0,r:a,x:0});
    for(let j=0;j<=steps;j++){const u=j/steps,t=u*u*(3-2*u);rings.push({z:l+(H-2*l)*u,r:a+(b-a)*t,x:d*t});}
    if(ch>1e-8)rings.push({z:H-ch,r:b,x:d},{z:H,r:b+sign*ch,x:d});else rings.push({z:H,r:b,x:d});
    return uniq(rings);
  }
  const outer=surface(ro,bo,c,false),inner=surface(ri,bi,ci,true);
  // Conservative projected local wall for the inclined loft. End chamfers
  // are separately accounted for with their minimum annular radial widths.
  const slope=1.5*(Math.abs(d)+Math.max(Math.abs(bo-ro),Math.abs(bi-ri)))/(H-2*l);
  const wall=Math.min(edgeWall,radialWall/Math.hypot(1,slope));
  return {mesh:ringMesh(outer,inner,n),wall,note:'Эксцентрический полый переход ГОСТ 17378-2001; размеры и смещение оси регулируются. Смещение, равное половине разности наружных диаметров, выравнивает одну боковую образующую. Размерный прототип без допуска к работе под давлением.'};
}

/** Parametric barb profile starts at the collar (z=0) and ends at the
 * free tip (z=L). A steep back shoulder retains the hose, a longer shallow
 * forward taper aids insertion. Crest OD is the maximum specified diameter. */
function arm(L:number,crest:number,depth:number,count:number,tip:number):Ring[]{
  if(count===0||depth<1e-8)return [{z:0,r:crest},{z:L,r:crest}];
  const root=crest-depth,base=Math.min(.8,L*.08),span=L-base-tip,pitch=span/count;
  if(root<=.025||pitch<.12)fail('Недостаточная длина или диаметр для заданного количества рёбер штуцера.');
  const a:Ring[]=[{z:0,r:root},{z:base,r:root}];
  for(let j=0;j<count;j++){const z=base+j*pitch;a.push({z:z+.10*pitch,r:crest},{z:z+.24*pitch,r:crest},{z:z+.94*pitch,r:root},{z:z+pitch,r:root});}
  if(tip>1e-8)a.push({z:L,r:root});
  return uniq(a);
}
/** CPC HSR8631 double hose barb reducer, two real separately-parameterized
 * ribbed stems with a central collar and a single open tapered bore. */
function doubleBarb(p:ExtensionParams):ExtensionResult{
  // Params are being extended by the caller in 1.2.0; aliases are explicitly
  // checked rather than silently reverting to unrelated prior fields.
  const q=p as ExtensionParams&{barb2:number;barbH2:number;barbs2:number;barbLen1:number;barbLen2:number};
  const [ro,ri]=radii(p.barb,p.id,p.outerOffset,p.clearance),[bo,bi]=radii(q.barb2,p.id2,p.outerOffset,p.clearance),n=quality(p);
  const L=q.barbLen1,B=q.barbLen2,F=p.flangeH,fr=(p.flange+p.outerOffset)/2,d1=p.barbH,d2=q.barbH2,N1=p.barbs,N2=q.barbs2,tip=p.lead,c=p.ch,ci=p.ich,H=L+F+B;
  finite(L,B,F,fr,d1,d2,N1,N2,tip,c,ci,H);
  if(L<=.1||B<=.1||F<=.1||H>700||fr>500||!Number.isInteger(N1)||!Number.isInteger(N2)||N1<0||N2<0||N1>50||N2>50||d1<0||d2<0||tip<0||c<0||ci<0||2*c>=F||ci>=Math.min(L,B)||tip>=Math.min(L,B))fail('Проверьте длины обоих штуцеров, бурт, рёбра и фаски.');
  const root1=ro-(N1?d1:0),root2=bo-(N2?d2:0);
  if(root1-ri-ci<=.025||root2-bi-ci<=.025)fail('Слишком глубокие рёбра или фаски: уменьшается стенка штуцера.');
  if(fr-c<=Math.max(ro,bo)+.025)fail('Диаметр бурта с фаской должен превышать диаметры обоих штуцеров.');
  const outer:Ring[]=arm(L,ro,d1,N1,tip).map(a=>({z:L-a.z,r:a.r})).reverse();
  outer.push({z:L,r:fr-c});
  if(c>1e-8)outer.push({z:L+c,r:fr},{z:L+F-c,r:fr});
  outer.push({z:L+F,r:fr-c});
  outer.push(...arm(B,bo,d2,N2,tip).map(a=>({z:L+F+a.z,r:a.r})));
  const inner:Ring[]=[{z:0,r:ri+ci}];
  if(ci>1e-8)inner.push({z:ci,r:ri});
  inner.push({z:L,r:ri},{z:L+F,r:bi});
  if(ci>1e-8)inner.push({z:H-ci,r:bi});
  inner.push({z:H,r:bi+ci});
  const wall=Math.min(root1-ri-ci,root2-bi-ci,fr-c-ri,fr-c-bi);
  return {mesh:ringMesh(uniq(outer),uniq(inner),n),wall,note:'Двухсторонний редукционный штуцер CPC HSR8631, независимые длины, максимальные диаметры и рёбра обоих концов; сквозной канал. Полная длина — сумма двух штуцеров и бурта. Размерный прототип без допуска к работе под давлением.'};
}
export function buildReduce3(p:ExtensionParams):ExtensionResult{if(p.kind===31)return eccentric(p);if(p.kind===32)return doubleBarb(p);return fail('Неизвестный тип редукционного переходника.');}
