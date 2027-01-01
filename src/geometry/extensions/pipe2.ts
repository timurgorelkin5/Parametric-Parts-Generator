import type {Mesh} from '../model.ts';
import type {ExtensionParams,ExtensionResult} from './types.ts';
import type {Manifold} from 'manifold-3d';
import {Manifold as M,toManifold} from './manifold.ts';

const TAU=2*Math.PI;
const fail=(msg:string):never=>{throw new Error(msg)};
function finite(...v:number[]){if(!v.every(Number.isFinite))fail('Проверьте размеры переходника.');}
function radii(od:number,id:number,offset:number,clearance:number):[number,number]{finite(od,id,offset,clearance);const o=(od+offset)/2,i=(id+clearance)/2;if(od<=0||id<=0||i<=.025||o>500||o-i<=.025)fail('Наружный диаметр должен превышать внутренний; проверьте стенку и допуски.');return [o,i];}
function quality(p:ExtensionParams){if(!Number.isInteger(p.segments)||p.segments<24||p.segments>512)fail('Недопустимое качество сетки.');return p.segments;}
function volume(vertices:number[][],faces:number[][]){let v=0;for(const [a,b,c] of faces){const A=vertices[a],B=vertices[b],C=vertices[c],n=[(B[1]-A[1])*(C[2]-A[2])-(B[2]-A[2])*(C[1]-A[1]),(B[2]-A[2])*(C[0]-A[0])-(B[0]-A[0])*(C[2]-A[2]),(B[0]-A[0])*(C[1]-A[1])-(B[1]-A[1])*(C[0]-A[0])];if(Math.hypot(...n)<1e-12)fail('Вырожденная грань переходника.');v+=(A[0]*n[0]+A[1]*n[1]+A[2]*n[2])/6;}if(!Number.isFinite(v)||v<=0)fail('Ошибка формирования замкнутой сетки.');return v;}
function mesh(shape:Manifold):Mesh{
  if(shape.isEmpty()||shape.status()!=='NoError')fail('Булева операция не создала замкнутую модель.');
  const g=shape.getMesh(),V=g.vertProperties,T=g.triVerts,S=g.numProp;
  const parent:number[]=Array.from({length:V.length/S},(_,i)=>i),vertices:number[][]=[],faces:number[][]=[],map=new Map<number,number>();
  for(let i=0;i<g.mergeFromVert.length;i++)parent[g.mergeFromVert[i]]=g.mergeToVert[i];
  const get=(k:number)=>{while(parent[k]!==k)k=parent[k];let j=map.get(k);if(j===undefined){j=vertices.length;map.set(k,j);vertices.push([V[k*S],V[k*S+1],V[k*S+2]]);}return j;};
  for(let i=0;i<T.length;i+=3){const f=[get(T[i]),get(T[i+1]),get(T[i+2])];if(new Set(f).size!==3)fail('Вырожденная грань переходника.');faces.push(f);}
  return {vertices,faces,volume:volume(vertices,faces)};
}
function scoped<T>(fn:(own:(m:Manifold)=>Manifold)=>T):T{const stack:Manifold[]=[];function own(m:Manifold){stack.push(m);return m;}try{return fn(own);}finally{for(let i=stack.length-1;i>=0;i--)stack[i].delete();}}
function orient(m:Manifold,ang:number,own:(m:Manifold)=>Manifold){return own(own(m.rotate([0,90,0])).rotate([0,0,ang]));}
function axial(m:Manifold,ang:number,dist:number,own:(m:Manifold)=>Manifold){const a=ang*Math.PI/180;return own(orient(m,ang,own).translate([dist*Math.cos(a),dist*Math.sin(a),0]));}

// Closed, outward-wound helical cutter for an actual female threaded bore.
// Form uses the same ISO metric or rounded 55° profile conventions as the
// original threaded bushings; zero manual depth selects the standard profile.
function threadProfile(phase:number,form:number){const x=Math.abs(((phase+.5)%1+1)%1-.5);if(form===1){const fil=.137329,tx=fil*Math.sin(62.5*Math.PI/180),ty=fil*(1-Math.cos(62.5*Math.PI/180)),d=.640327;if(x<=tx)return 1-(fil-Math.sqrt(Math.max(0,fil*fil-x*x)))/d;if(x>=.5-tx)return (fil-Math.sqrt(Math.max(0,fil*fil-(.5-x)**2)))/d;return 1-(ty+(x-tx)*Math.tan(62.5*Math.PI/180))/d;}return 1-Math.max(0,Math.min(1,(x-.125)/(.5-.0625-.125)));}
function threadedCut(L:number,ri:number,ro:number,d:number,pitch:number,form:number,manual:number,left:boolean,clearance:number,n:number):{mesh:Mesh;radius:number}{
  finite(L,d,pitch,manual);if(pitch<.1||pitch>10||d<=0||L<pitch*1.25||manual<0||!(form===0||form===1))fail('Проверьте параметры внутренней резьбы крестовины.');
  const depth=manual===0?(form===1?.640327:.541266)*pitch:manual,major=(d+clearance)/2,minor=major-depth;
  if(major>=ro-.025||minor<ri-1e-6||minor<=.025)fail('Резьба не помещается между отверстием и наружной стенкой крестовины.');
  const count=Math.ceil(L/pitch*24),vertices:number[][]=[],faces:number[][]=[];if(count*n>200000)fail('Слишком много витков резьбы; сократите длину или увеличьте шаг.');
  for(let j=0;j<=count+1;j++){
    const z=j<=count?L*j/count:L+.2;
    for(let k=0;k<n;k++){
      const a=TAU*k/n,entry=Math.min(1,z/(pitch*.6)),exit=Math.min(1,Math.max(0,(L-z)/(pitch*.6)));
      // Begins at the minor cylinder, opens to the major diameter at mouth.
      const crest=threadProfile(z/pitch+(left?1:-1)*a/TAU,form);
      const r=j>=count?major:minor+entry*depth*(1+(crest-1)*exit);
      vertices.push([r*Math.cos(a),r*Math.sin(a),z]);
    }
  }
  for(let j=0;j<count+1;j++)for(let k=0;k<n;k++){const a=j*n+k,b=j*n+(k+1)%n;faces.push([a,b,b+n],[a,b+n,a+n]);}
  const bottom=vertices.length;vertices.push([0,0,0]);const top=vertices.length;vertices.push([0,0,L+.2]);const start=(count+1)*n;
  for(let k=0;k<n;k++){const j=(k+1)%n;faces.push([bottom,j,k],[top,start+k,start+j]);}
  return {mesh:{vertices,faces,volume:volume(vertices,faces)},radius:major};
}
/** Four-port cross. Join two full outer tubes; subtract two full bore
 * cylinders, plus optional helical threaded mouth cutters. All four ports
 * communicate, no internal walls remain. */
function cross(p:ExtensionParams):ExtensionResult{
  const [ro,ri]=radii(p.od,p.id,p.outerOffset,p.clearance),[bo,bi]=radii(p.branchOD,p.branchID,p.outerOffset,p.clearance),n=quality(p);
  const run=p.runLength,branch=p.branchLength;
  finite(run,branch,p.innerThreadLen);
  if(run<=2*(bo+.025)||branch<=ro+.025||run>1000||branch>500)fail('Удлините проходы крестовины за зону пересечения труб.');
  if(p.innerThreadLen<0)fail('Длина резьбы не может быть отрицательной.');
  return scoped(own=>{
    const A=orient(own(M.cylinder(run,ro,ro,n,true)),0,own),B=orient(own(M.cylinder(branch*2,bo,bo,n,true)),90,own),outside=own(A.add(B));
    const eps=Math.max(.12,Math.min(ro,bo)*.005),Ai=orient(own(M.cylinder(run+2*eps,ri,ri,n,true)),0,own),Bi=orient(own(M.cylinder(2*(branch+eps),bi,bi,n,true)),90,own);
    let channel=own(Ai.add(Bi)),wall=Math.min(ro-ri,bo-bi);
    const L=p.innerThreadLen;
    if(L>0){
      if(L>Math.min(run/2-bo,branch-ro))fail('Резьбовой участок не должен заходить в зону пересечения труб крестовины.');
      const first=threadedCut(L,ri,ro,p.threadD,p.pitch,p.threadType,p.threadDepth,p.left,p.clearance,n);
      // Equal-size arms use the first thread specification; branch-specific
      // second specification applies only when its nominal dimensions differ.
      const equal=Math.abs(p.od-p.branchOD)<1e-8&&Math.abs(p.id-p.branchID)<1e-8;
      const second=equal?first:threadedCut(L,bi,bo,p.threadD2,p.pitch2,p.threadType2,p.threadDepth2,p.left2,p.clearance,n);
      const c1=own(toManifold(first.mesh)),c2=equal?c1:own(toManifold(second.mesh));
      const mouths=[axial(c1,0,run/2-L,own),axial(c1,180,run/2-L,own),axial(c2,90,branch-L,own),axial(c2,270,branch-L,own)];
      channel=own(M.union([channel,...mouths]));wall=Math.min(wall,ro-first.radius,bo-second.radius);
    }
    return {mesh:mesh(own(outside.subtract(channel))),wall,note:L>0?'Крестовина ГОСТ 8951-75, параметрическая резьбовая модель (для печати; без допуска к давлению).':'Крестовина ГОСТ 8951-75; упрощённый размерный прототип с гладкими проходами. Резьбу можно включить длиной резьбового участка.'};
  });
}

/** Revolved saw-tooth hose barb profile with exact max OD and adjustable
 * count and radial height. A single solid per port is subsequently joined. */
function barbedPort(length:number,maxR:number,core:number,count:number,start:number,lead:number,n:number,own:(m:Manifold)=>Manifold):Manifold{
  if(count===0)return own(M.cylinder(length,maxR,maxR,n,false));
  const span=length-start-lead;if(span/count<.15)fail('Не хватает длины для заданного количества рёбер штуцера.');
  const pitch=span/count,path:[number,number][]=[[0,0],[core,0],[core,start]];
  for(let k=0;k<count;k++){
    const z=start+k*pitch;
    // Rear steep shoulder, front shallow insertion ramp; no zero-area steps.
    path.push([maxR,z+.12*pitch],[maxR,z+.25*pitch],[core,z+.95*pitch],[core,z+pitch]);
  }
  if(lead>0)path.push([core,length]);
  path.push([0,length]);
  return own(M.revolve([path],n));
}
/** Y fitting with three connected ports. branchAngle is angle of each arm
 * from the trunk's positive continuation, giving 2*branchAngle included. */
function ybranch(p:ExtensionParams):ExtensionResult{
  const [ro,ri]=radii(p.od,p.id,p.outerOffset,p.clearance),[bo,bi]=radii(p.branchOD,p.branchID,p.outerOffset,p.clearance),n=quality(p);
  const L=p.runLength,B=p.branchLength,angle=p.branchAngle,barbs=p.barbs,h=p.barbH,lead=p.lead;
  finite(L,B,angle,barbs,h,lead);
  if(angle<15||angle>75||L<=ro||B<=bo||L>500||B>500||!Number.isInteger(barbs)||barbs<0||barbs>20||lead<0||h<0)fail('Проверьте длины, угол каждого ответвления (15–75°) и рёбра Y-штуцера.');
  const theta=angle*Math.PI/180,radCore=ro-(barbs?h:0),brCore=bo-(barbs?h:0),nodeR=Math.max(radCore,brCore),nodeI=Math.max(ri,bi);
  if(radCore<=ri+.025||brCore<=bi+.025||nodeR<=nodeI+.025)fail('Рёбра штуцера уменьшают стенку: уменьшите их высоту.');
  // The arms must be clearly separated at their outlet ends. Start ribs past
  // the elbow intersection so their geometry cannot obstruct the next port.
  const split=Math.max(nodeR,bo/Math.tan(theta)+.025);
  if(B<=split+.025||L<=nodeR+.025)fail('Ответвления Y-штуцера пересекаются у торцов; увеличьте их длину.');
  if(barbs&&(B-split-lead<barbs*.15||L-nodeR-lead<barbs*.15))fail('Удлините штуцер, уменьшите число рёбер или длину гладкого конца.');
  return scoped(own=>{
    const a=orient(barbedPort(L,ro,radCore,barbs,nodeR,lead,n,own),180,own),bp=orient(barbedPort(B,bo,brCore,barbs,split,lead,n,own),angle,own),bm=orient(barbedPort(B,bo,brCore,barbs,split,lead,n,own),-angle,own);
    const blend=own(M.sphere(nodeR,Math.min(n,96))),outside=own(M.union([a,bp,bm,blend]));
    const eps=.15,ai=orient(own(M.cylinder(L+eps,ri,ri,n,false)),180,own),bpi=orient(own(M.cylinder(B+eps,bi,bi,n,false)),angle,own),bmi=orient(own(M.cylinder(B+eps,bi,bi,n,false)),-angle,own),innerBlend=own(M.sphere(nodeI,Math.min(n,96))),channel=own(M.union([ai,bpi,bmi,innerBlend]));
    return {mesh:mesh(own(outside.subtract(channel))),wall:Math.min(radCore-ri,brCore-bi,nodeR-nodeI),note:'Y-образный проходной штуцер по типу Nordson; размеры и рёбра настраиваются. Модель не предназначена для работы под давлением.'};
  });
}

// Radius of the boundary of a centered rounded rectangle along a polar ray.
function roundedRect(w:number,l:number,c:number,a:number){const x=Math.abs(Math.cos(a)),y=Math.abs(Math.sin(a)),t=Math.min(w/Math.max(x,1e-15),l/Math.max(y,1e-15));if(c<=1e-12||t*x<=w-c+1e-10||t*y<=l-c+1e-10)return t;const cx=w-c,cy=l-c,dot=cx*x+cy*y;return dot+Math.sqrt(Math.max(0,dot*dot-(cx*cx+cy*cy-c*c)));}
/** Smooth, hollow rectangular-to-round loft (e.g. VENTS air ducts). End
 * contours are exact sampled outlines, both cross sections share one axis.
 * Matching polar perimeter stations prevent twist or mismatched corner seams. */
function rectRound(p:ExtensionParams):ExtensionResult{
  const W=p.rectWidth,L=p.rectLength,H=p.height,wall=p.tubeWall,c=p.cornerRadius,lead=p.lead;
  finite(W,L,H,wall,c,lead,p.od,p.outerOffset,p.clearance);
  const [ro,ri]=radii(p.od,p.od-2*wall,p.outerOffset,p.clearance),n=quality(p),wo=(W+p.outerOffset)/2,lo=(L+p.outerOffset)/2,wi=(W-2*wall+p.clearance)/2,li=(L-2*wall+p.clearance)/2,co=Math.max(0,c+p.outerOffset/2),ci=Math.max(0,c-wall+p.clearance/2);
  if(W<=0||L<=0||H<=.1||H>700||wall<=0||c<0||lead<0||lead*2>=H||wo>500||lo>500||wi<=.025||li<=.025||co>=Math.min(wo,lo)||ci>=Math.min(wi,li)||wo<=wi+.025||lo<=li+.025)fail('Проверьте прямоугольное сечение, стенку, радиусы углов и длину перехода.');
  const angles=Array.from({length:n},(_,i)=>i*TAU/n);
  // Include exact rectangular corner/tangency rays for both the outer and
  // inner outlines, even when segment quality doesn't hit those positions.
  for(const [w,l,r] of [[wo,lo,co],[wi,li,ci]])for(const u of [Math.atan2(l,w),Math.atan2(l-r,w),Math.atan2(l,w-r)])for(const t of [u,Math.PI-u,Math.PI+u,TAU-u])angles.push((t+TAU)%TAU);
  angles.sort((a,b)=>a-b);const A=angles.filter((a,i)=>i===0||a-angles[i-1]>1e-6),N=A.length;
  const out=A.map(a=>roundedRect(wo,lo,co,a)),inside=A.map(a=>roundedRect(wi,li,ci,a));
  const gap=Math.min(ro-ri,...out.map((x,i)=>x-inside[i]));if(gap<=.025)fail('Стенка переходника пересекает внутренний канал.');
  const steps=Math.max(8,Math.min(240,Math.ceil(n/5),Math.ceil(H/1.5))),stations:{z:number;t:number}[]=[];
  if(lead>1e-7)stations.push({z:0,t:0});for(let j=0;j<=steps;j++){const x=j/steps,t=x*x*(3-2*x);stations.push({z:lead+(H-2*lead)*x,t});}if(lead>1e-7)stations.push({z:H,t:1});
  const m=stations.length,vertices:number[][]=[],faces:number[][]=[];
  for(const [profile,circle] of [[out,ro],[inside,ri]] as [number[],number][]){for(const s of stations)for(let k=0;k<N;k++){const r=profile[k]*(1-s.t)+circle*s.t,a=A[k];vertices.push([r*Math.cos(a),r*Math.sin(a),s.z]);}}
  for(let surf=0;surf<2;surf++)for(let j=0;j<m-1;j++)for(let k=0;k<N;k++){const a=surf*m*N+j*N+k,b=surf*m*N+j*N+(k+1)%N,f=[a,b,b+N],g=[a,b+N,a+N];faces.push(surf?f.reverse():f,surf?g.reverse():g);}
  for(let k=0;k<N;k++){const j=(k+1)%N,A=m*N+k,B=m*N+j;faces.push([k,A,B],[k,B,j]);const a=(m-1)*N+k,b=(m-1)*N+j,c=(2*m-1)*N+k,d=(2*m-1)*N+j;faces.push([a,b,d],[a,d,c]);}
  return {mesh:{vertices,faces,volume:volume(vertices,faces)},wall:gap,note:'Плавный полый переход прямоугольник–круг по типу VENTS. Номинальная толщина стенок на торцах; размеры регулируются.'};
}
export function buildPipe2(p:ExtensionParams):ExtensionResult{
  if(p.kind===22)return cross(p);if(p.kind===23)return ybranch(p);if(p.kind===26)return rectRound(p);return fail('Неизвестный тип трубной детали.');
}
