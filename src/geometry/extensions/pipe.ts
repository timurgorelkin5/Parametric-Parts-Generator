import type {Mesh} from '../model.ts';
import type {ExtensionParams,ExtensionResult} from './types.ts';
import type {Manifold} from 'manifold-3d';
import {Manifold as M} from './manifold.ts';

const TAU=2*Math.PI;
const fail=(msg:string):never=>{throw new Error(msg)};
function finite(...values:number[]){if(!values.every(Number.isFinite))fail('Проверьте размеры трубной детали.');}
function radii(od:number,id:number,outerOffset:number,clearance:number):[number,number]{
  finite(od,id,outerOffset,clearance);
  const ro=(od+outerOffset)/2,ri=(id+clearance)/2;
  if(od<=0||id<=0||ri<=0.05||ro>500||ro-ri<=0.025)fail('Наружный диаметр должен превышать внутренний; проверьте стенку и допуски.');
  return [ro,ri];
}
function segments(p:ExtensionParams){if(!Number.isInteger(p.segments)||p.segments<24||p.segments>512)fail('Недопустимое качество сетки.');return p.segments;}
function meshVolume(vertices:number[][],faces:number[][]){
  let sum=0;
  for(const [a,b,c] of faces){
    const A=vertices[a],B=vertices[b],C=vertices[c];
    const n=[(B[1]-A[1])*(C[2]-A[2])-(B[2]-A[2])*(C[1]-A[1]),(B[2]-A[2])*(C[0]-A[0])-(B[0]-A[0])*(C[2]-A[2]),(B[0]-A[0])*(C[1]-A[1])-(B[1]-A[1])*(C[0]-A[0])];
    if(Math.hypot(...n)<1e-12)fail('Вырожденная грань трубной детали.');
    sum+=(A[0]*n[0]+A[1]*n[1]+A[2]*n[2])/6;
  }
  if(!Number.isFinite(sum)||sum<=0)fail('Ошибка формирования замкнутой сетки трубной детали.');
  return sum;
}

/** ГОСТ 17375-2001: analytical constant-wall swept circular elbow. The
 * cross section is perpendicular to the bent centreline at every ring,
 * and the only end faces are annular, so both bore openings stay clear. */
function elbow(p:ExtensionParams):ExtensionResult{
  const [ro,ri]=radii(p.od,p.id,p.outerOffset,p.clearance),n=segments(p);
  const R=p.bendRadius, angle=p.angle,lead=p.lead;
  finite(R,angle,lead);
  if(angle<1||angle>180||lead<0||lead>500||R>700)fail('Угол отвода должен быть 1–180°, длина прямых концов — 0–500 мм.');
  if(R<=ro+.025)fail('Радиус отвода по оси должен быть больше наружного радиуса трубы.');
  const end=angle*Math.PI/180, part=Math.max(2,Math.ceil(n*angle/360));
  const stations:{x:number;y:number;t:number}[]=[];
  if(lead>0.00001)stations.push({x:-lead,y:0,t:0});
  for(let i=0;i<=part;i++){
    const t=end*i/part;
    stations.push({x:R*Math.sin(t),y:R*(1-Math.cos(t)),t});
  }
  if(lead>0.00001)stations.push({x:R*Math.sin(end)+lead*Math.cos(end),y:R*(1-Math.cos(end))+lead*Math.sin(end),t:end});
  const m=stations.length,vertices:number[][]=[],faces:number[][]=[];
  // N = (-sin(t), cos(t), 0), B = (0,0,1), and N × B points along tangent.
  for(const r of [ro,ri])for(const s of stations)for(let k=0;k<n;k++){
    const phi=TAU*k/n, radial=r*Math.cos(phi);
    vertices.push([s.x-radial*Math.sin(s.t),s.y+radial*Math.cos(s.t),r*Math.sin(phi)]);
  }
  for(let surf=0;surf<2;surf++)for(let j=0;j<m-1;j++)for(let k=0;k<n;k++){
    const idx=surf*m*n+j*n+k, nxt=surf*m*n+j*n+(k+1)%n;
    const f1=[idx,nxt,nxt+n],f2=[idx,nxt+n,idx+n];
    faces.push(surf?f1.reverse():f1,surf?f2.reverse():f2);
  }
  for(let k=0;k<n;k++){
    const next=(k+1)%n, A=m*n+k,B=m*n+next;
    faces.push([k,A,B],[k,B,next]);
    const a=(m-1)*n+k,b=(m-1)*n+next,c=(2*m-1)*n+k,d=(2*m-1)*n+next;
    faces.push([a,b,d],[a,d,c]);
  }
  return {mesh:{vertices,faces,volume:meshVolume(vertices,faces)},wall:ro-ri,note:'Концентрический отвод; размерный прототип ГОСТ 17375-2001 без допуска к работе под давлением.'};
}

/** ГОСТ 17376-2001: one continuous branching hollow solid. Outer shells
 * are united FIRST, inner ports united SECOND, then the entire connected
 * flow passage is subtracted. This removes internal overlap and walls at
 * the branch junction that separate-cylinder meshes would leave behind. */
function tee(p:ExtensionParams):ExtensionResult{
  const [ro,ri]=radii(p.od,p.id,p.outerOffset,p.clearance),[bo,bi]=radii(p.branchOD,p.branchID,p.outerOffset,p.clearance),n=segments(p);
  const run=p.runLength, branch=p.branchLength;
  finite(run,branch);
  if(run<=2*(bo+.025)||branch<=ro+.025||run>1000||branch>700)fail('Удлините прямой участок и отвод тройника за зону пересечения труб.');
  if(bo>ro+.000001)fail('Диаметр ответвления не должен превышать диаметр прохода тройника.');
  const solids:Manifold[]=[];
  function own(o:Manifold){solids.push(o);return o;}
  try{
    // Run along X (both sides of the origin), branch along +Y.
    const R=own(own(M.cylinder(run,ro,ro,n,true)).rotate([0,90,0]));
    const B=own(own(M.cylinder(branch,bo,bo,n,false)).rotate([-90,0,0]));
    const outside=own(R.add(B));
    // Overcut end faces using a small absolute tolerance. The cap of the
    // branch bore starts inside the main bore, not at the outside wall.
    const eps=Math.max(.1,Math.min(ro,bo)*.01);
    const runBore=own(own(M.cylinder(run+2*eps,ri,ri,n,true)).rotate([0,90,0]));
    const branchBore=own(own(M.cylinder(branch+eps,bi,bi,n,false)).rotate([-90,0,0]));
    const channel=own(runBore.add(branchBore));
    const part=own(outside.subtract(channel));
    if(part.isEmpty()||part.status()!=='NoError')fail('Не удалось построить сплошной тройник. Проверьте стенку и размеры.');
    const result=part.getMesh();
    const V=result.vertProperties,T=result.triVerts,S=result.numProp;
    // If a future Manifold version splits property seams, respect its
    // explicit topological merge map instead of welding near coordinates.
    const parent:number[]=Array.from({length:V.length/S},(_,i)=>i);
    for(let i=0;i<result.mergeFromVert.length;i++)parent[result.mergeFromVert[i]]=result.mergeToVert[i];
    const root=(i:number):number=>{while(parent[i]!==i)i=parent[i];return i;};
    const map=new Map<number,number>(),vertices:number[][]=[],faces:number[][]=[];
    function vertex(i:number){const j=root(i);let k=map.get(j);if(k===undefined){k=vertices.length;map.set(j,k);vertices.push([V[j*S],V[j*S+1],V[j*S+2]]);}return k;}
    for(let i=0;i<T.length;i+=3){const f=[vertex(T[i]),vertex(T[i+1]),vertex(T[i+2])];if(new Set(f).size!==3)fail('Вырожденная грань тройника.');faces.push(f);}
    const mesh:Mesh={vertices,faces,volume:meshVolume(vertices,faces)};
    return {mesh,wall:Math.min(ro-ri,bo-bi),note:'Равнопроходный или переходный тройник; размерный прототип ГОСТ 17376-2001 без допуска к работе под давлением.'};
  }finally{for(let i=solids.length-1;i>=0;i--)solids[i].delete();}
}
export function buildPipe(p:ExtensionParams):ExtensionResult{
  if(p.kind===12)return elbow(p);
  if(p.kind===13)return tee(p);
  return fail('Неизвестный тип трубной детали.');
}
