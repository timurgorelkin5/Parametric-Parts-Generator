import type {Mesh} from '../model.ts';
import type {ExtensionParams,ExtensionResult} from './types.ts';
import type {Manifold as Solid} from 'manifold-3d';
import {Manifold,toManifold,meshFromManifold} from './manifold.ts';

// Editable dimensional analogues. Runze barbed bulkhead union technical sheet:
// https://www.runzefluid.com/uploads/file/barbed-bulkhead-union.pdf
// icotek KVT split gland series: https://www.icotek.com/Produkte/PDFs/en_US/KVT.pdf
// Neither shape is a certified fluid/electrical fitting, and the optional insert
// remains a separate printable part (material must be selected by the user).
const TAU=Math.PI*2, EPS=1e-6;
type Radius=number|((angle:number)=>number);
type Ring={z:number;r:Radius};
type Thread={major:number;minor:number;depth:number;pitch:number;form:number;left:boolean};
const fail=(s:string):never=>{throw Error(s)};
function fixed(z:number,r:number):Ring{return {z,r};}
function rr(r:Radius,a:number){return typeof r==='number'?r:r(a)}
function compact(rows:Ring[]):Ring[]{return rows.filter((x,k)=>!k||Math.abs(x.z-rows[k-1].z)>EPS||typeof x.r!=='number'||typeof rows[k-1].r!=='number'||Math.abs(x.r-(rows[k-1].r as number))>EPS);}
function checkWall(...w:number[]){const result=Math.min(...w);if(!Number.isFinite(result)||result<=.025)fail('Недостаточная толщина стенки; проверьте проход, глубину резьбы и фаски.');return result;}
function validateMode(p:ExtensionParams){if(![0,1,2,3].includes(p.couplingSide)||![72,96,144,192,288].includes(p.segments)||!Number.isFinite(p.clearance+p.outerOffset)||Math.abs(p.clearance)>3||Math.abs(p.outerOffset)>3)fail('Проверьте режим комплекта, качество сетки и компенсации.');}
function annulus(outRows:Ring[],inRows:Ring[],n:number):Mesh{
 const o=compact(outRows),i=compact(inRows);if(o.length<2||i.length<2||Math.abs(o[0].z-i[0].z)>EPS||Math.abs(o.at(-1)!.z-i.at(-1)!.z)>EPS)fail('Некорректные торцы детали.');
 const vertices:number[][]=[],faces:number[][]=[];
 const add=(rows:Ring[],reverse:boolean)=>{const a=vertices.length;for(const row of rows)for(let k=0;k<n;k++){const theta=k*TAU/n,r=rr(row.r,theta);if(!Number.isFinite(r)||r<=.025)fail('Некорректный радиус детали.');vertices.push([Math.fround(r*Math.cos(theta)),Math.fround(r*Math.sin(theta)),Math.fround(row.z)]);}
  for(let j=0;j<rows.length-1;j++)for(let k=0;k<n;k++){const v=a+j*n+k,w=a+j*n+(k+1)%n;faces.push(reverse?[v,w+n,w]:[v,w,w+n],reverse?[v,v+n,w+n]:[v,w+n,v+n]);}return a;};
 const a=add(o,false),b=add(i,true),ot=(o.length-1)*n,it=b+(i.length-1)*n;
 for(let k=0;k<n;k++){const j=(k+1)%n;faces.push([a+k,b+k,b+j],[a+k,b+j,a+j],[ot+k,ot+j,it+j],[ot+k,it+j,it+k]);}
 let volume=0;for(const [a,b,c] of faces){const x=vertices[a],y=vertices[b],z=vertices[c],u=y.map((w,k)=>w-x[k]),v=z.map((w,k)=>w-x[k]),normal=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];if(Math.hypot(...normal)<1e-10)fail('Вырожденная грань. Проверьте согласованность размеров.');volume+=(x[0]*normal[0]+x[1]*normal[1]+x[2]*normal[2])/6;}
 if(!(volume>0)||!Number.isFinite(volume))fail('Не удалось построить замкнутую модель.');return {vertices,faces,volume};
}
function threadSpec(p:ExtensionParams):Thread{
 const {threadD:d,pitch,threadDepth:manual,threadType:form,left}=p,major=(d+p.outerOffset)/2;
 if(![d,pitch,manual,major].every(Number.isFinite)||d<=.5||d>250||pitch<.1||pitch>10||manual<0||![0,1].includes(form))fail('Проверьте диаметр, шаг и глубину резьбы.');
 const depth=manual===0?pitch*(form===1?.640327:.613434):manual,minor=major-depth;
 if(depth<=0||minor<=.025||depth>pitch*2)fail('Глубина резьбы слишком велика для выбранного шага или диаметра.');return {major,minor,depth,pitch,form,left};
}
function wave(phase:number,form:number){const x=Math.abs(((phase+.5)%1+1)%1-.5);if(form===1){const fil=.137329,a=62.5*Math.PI/180,tx=fil*Math.sin(a),ty=fil*(1-Math.cos(a)),d=.640327;if(x<=tx)return (fil-Math.sqrt(Math.max(0,fil*fil-x*x)))/d;if(x>=.5-tx)return 1-(fil-Math.sqrt(Math.max(0,fil*fil-(.5-x)**2)))/d;return Math.max(0,Math.min(1,(ty+(x-tx)*Math.tan(a))/d));}return Math.max(0,Math.min(1,(x-.0625)/.375));}
function threadRows(t:Thread,length:number,z0:number,inner:boolean,clear=0,n=144):Ring[]{
 if(!Number.isFinite(length)||length<t.pitch*1.25)fail('Длина резьбы должна вмещать не менее 1,25 витка.');
 const count=Math.ceil(length/t.pitch*28);if(count>2200||count*n>700000)fail('Слишком много витков резьбы.');
 const major=t.major+clear,minor=t.minor+clear,base=inner?major:minor;
 return Array.from({length:count+1},(_,j)=>{const z=j*length/count,fade=Math.min(1,z/(t.pitch*.6),(length-z)/(t.pitch*.6));return fade<=EPS?fixed(z0+z,base):{z:z0+z,r:(a:number)=>base+(major-t.depth*wave(z/t.pitch+(t.left?1:-1)*a/TAU,t.form)-base)*fade};});
}
function hexRadius(af:number,a:number){const phase=((a+Math.PI/6)%(Math.PI/3)+Math.PI/3)%(Math.PI/3)-Math.PI/6;return af/2/Math.cos(phase);}
function makeNut(p:ExtensionParams,t:Thread,scallop:boolean):ExtensionResult{
 const h=p.nutThickness,across=p.nutAcross+p.outerOffset,n=p.segments,c=p.ch;
 // A matching helical female profile derives from the actual adjusted male
 // crest/root; add a small baseline clearance so two printed bodies can mate.
 const fit=Math.max(0,p.nutClearance)/2+.08,groove=scallop?Math.min(across*.04,.75):0;
 if(![h,across,c].every(Number.isFinite)||h<=0||across<=0||c<0||2*c>=h)fail('Проверьте высоту, размер и фаски контргайки.');
 const minOuter=across/2-c-groove,wall=checkWall(minOuter-(t.major+fit));
 const outer=(z:number,delta:number):Ring=>({z,r:scallop?(a:number)=>(across/2-delta)-groove*(1-Math.cos(8*a))/2:(a:number)=>hexRadius(across-2*delta,a)});
 const out=c>EPS?[outer(0,c),outer(c,0),outer(h-c,0),outer(h,c)]:[outer(0,0),outer(h,0)];
 const inR=threadRows(t,h,0,true,fit,n);
 return {mesh:annulus(out,inR,n),wall};
}
function bounds(mesh:Mesh){const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];for(const v of mesh.vertices)for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],v[k]);hi[k]=Math.max(hi[k],v[k]);}return {lo,hi};}
function combineOnBed(parts:Mesh[],spacing=4):Mesh{
 const vertices:number[][]=[],faces:number[][]=[];let cursor=0,volume=0;
 for(const mesh of parts){const {lo,hi}=bounds(mesh),off=vertices.length,dx=cursor-lo[0],dy=-(lo[1]+hi[1])/2,dz=-lo[2];for(const v of mesh.vertices)vertices.push([v[0]+dx,v[1]+dy,v[2]+dz]);for(const f of mesh.faces)faces.push(f.map(k=>k+off));cursor+=hi[0]-lo[0]+spacing;volume+=mesh.volume;}
 return {vertices,faces,volume};
}
function slottedBarb(length:number,root:number,radial:number,count:number,tipChamfer:number):Ring[]{
 if(![length,root,radial,count,tipChamfer].every(Number.isFinite)||length<=.1||root<=.025||radial<=.025||!Number.isInteger(count)||count<1||count>15||tipChamfer<0||tipChamfer>=length/count*.5)fail('Проверьте длину и количество зубьев штуцера.');
 const step=length/count,rows:Ring[]=[];
 if(tipChamfer>EPS)rows.push(fixed(0,root-tipChamfer),fixed(tipChamfer,root));else rows.push(fixed(0,root));
 for(let j=0;j<count;j++){const z=j*step;rows.push(fixed(z+step*.67,root+radial),fixed(z+step*.79,root+radial),fixed(z+step*.87,root),fixed(z+step,root));}
 return compact(rows);
}
function bulkBody(p:ExtensionParams,t:Thread):ExtensionResult{
 const h=p.height,L1=p.barbLen1,L2=p.barbLen2,T=p.threadLen,Hf=p.flangeH,rf=(p.flange+p.outerOffset)/2,r1=(p.barb+p.outerOffset)/2,r2=(p.barb2+p.outerOffset)/2,i1=(p.id+p.clearance)/2,i2=(p.id2+p.clearance)/2,c=p.ch,ci=p.ich,n=p.segments;
 if(![h,L1,L2,T,Hf,rf,r1,r2,i1,i2,c,ci,p.panelThickness].every(Number.isFinite)||h<=0||h>700||L1<=0||L2<=0||T<=0||Hf<=0||rf<=0||i1<=.025||i2<=.025||c<0||ci<0||2*c>=Hf||ci>=Math.min(L1,L2)||p.panelThickness<0||p.panelThickness+p.nutThickness>T+EPS)fail('Проверьте габариты, толщину панели, резьбу и буртик: гайка должна помещаться на резьбе.');
 const extra=h-L1-L2-T-Hf;if(extra<-.001)fail('Суммарные длины ёлочек, наружной резьбы и буртика превышают общую длину.');
 const e=Math.max(0,extra)/2,zThread=L1+e,zFlange=zThread+T,zFlangeTop=zFlange+Hf,z2=h-L2;
 if(t.minor<=r1+.025)fail('Малый диаметр резьбы слишком мал для прохода первой ёлочки.');
 if(rf-c<=Math.max(t.major,r2+p.barbH2,r1+p.barbH))fail('Диаметр буртика должен превышать наружную резьбу и вершины ёлочек.');
 // The nut must slide over hose end 1 (the end adjacent to male threads).
 const fit=Math.max(0,p.nutClearance)/2+.08;if(r1+p.barbH>=t.minor+fit-.015)fail('Контргайка не проходит через первую ёлочку: уменьшите её вершину либо глубину резьбы.');
 const wall=checkWall(r1-i1-c-ci,r2-i2-c-ci,t.minor-i1,rf-c-Math.max(i1,i2));
 const out:Ring[]=slottedBarb(L1,r1,p.barbH,p.barbs,c);
 if(zThread>L1+EPS)out.push(fixed(zThread,r1));
 out.push(...threadRows(t,T,zThread,false,0,n));
 out.push(fixed(zFlange,rf-c));if(c>EPS)out.push(fixed(zFlange+c,rf),fixed(zFlangeTop-c,rf));out.push(fixed(zFlangeTop,rf-c));
 out.push(fixed(zFlangeTop,r2));if(z2>zFlangeTop+EPS)out.push(fixed(z2,r2));
 const second=slottedBarb(L2,r2,p.barbH2,p.barbs2,c).reverse().map(q=>({z:h-q.z,r:q.r}));out.push(...second);
 const inner:Ring[]=ci>EPS?[fixed(0,i1+ci),fixed(ci,i1)]:[fixed(0,i1)];
 inner.push(fixed(zFlange,i1),fixed(zFlangeTop,i2));if(ci>EPS)inner.push(fixed(h-ci,i2),fixed(h,i2+ci));else inner.push(fixed(h,i2));
 return {mesh:annulus(out,inner,n),wall};
}
const RZ=0.1;
function keepSolids<T>(f:(keep:(x:Solid)=>Solid)=>T):T{const all:Solid[]=[];const keep=(x:Solid)=>{all.push(x);return x;};try{return f(keep);}finally{for(const s of Array.from(new Set(all)).reverse())s.delete();}}
function prism(keep:(x:Solid)=>Solid,x:number,y:number,z:number,at:[number,number,number]){return keep(keep(Manifold.cube([x,y,z],false)).translate(at));}
function glandDims(p:ExtensionParams,t:Thread){
 const h=p.height,L=p.threadLen,head=h-L,r=(p.id+p.clearance)/2,fl=(p.flange+p.outerOffset)/2,c=p.ch,ci=p.ich,s=p.splitGap;
 if(![h,L,head,r,fl,c,ci,s,p.panelThickness].every(Number.isFinite)||h<=0||h>700||head<=.5||L<=0||r<=.025||fl<=t.major||c<0||ci<0||2*c>=head||ci>=L||s<=.05||s>=2*r||p.panelThickness<0||p.panelThickness+p.nutThickness>L+EPS)fail('Проверьте высоту корпуса, резьбу, прорезь и толщину панели.');
 const pocketDepth=Math.max(.35,Math.min(head-.3,head*.75)),pocketW=2*r+4; // dimensional analogue, not proprietary KT geometry
 const pocketR=pocketW/Math.sqrt(2);
 const wall=checkWall(t.minor-r-ci,fl-c-pocketR,(pocketW-.25)/2-r,head-pocketDepth);
 return {h,L,head,r,fl,c,ci,s,pocketDepth,pocketW,wall};
}
function glandBody(p:ExtensionParams,t:Thread):ExtensionResult{
 const {h,L,r,fl,c,ci,s,pocketDepth,pocketW,wall}=glandDims(p,t),n=p.segments;
 const out=threadRows(t,L,0,false,0,n);
 out.push(fixed(L,fl-c));if(c>EPS)out.push(fixed(L+c,fl),fixed(h-c,fl));out.push(fixed(h,fl-c));
 const inner=ci>EPS?[fixed(0,r+ci),fixed(ci,r),fixed(h,r)]:[fixed(0,r),fixed(h,r)];
 const raw=annulus(out,inner,n);
 const body=keepSolids(keep=>{
  const base=keep(toManifold(raw));
  const pocket=prism(keep,pocketW,pocketW,pocketDepth+1,[-pocketW/2,-pocketW/2,h-pocketDepth]);
  const split=prism(keep,2*fl+2,s,h+2,[-fl-1,-s/2,-1]);
  return meshFromManifold(keep(Manifold.difference([base,pocket,split])));
 });return {mesh:body,wall};
}
function glandInsert(p:ExtensionParams,t:Thread):ExtensionResult{
 const {r,s,pocketDepth,pocketW,wall}=glandDims(p,t),w=pocketW-.25,depth=pocketDepth-RZ,n=p.segments;
 if(depth<=.15||w<=2*r+.1)fail('Уплотнительная вставка не помещается в посадочной области.');
 const mesh=keepSolids(keep=>{
  const base=prism(keep,w,w,depth,[-w/2,-w/2,0]);
  const bore=keep(keep(Manifold.cylinder(depth+2,r,r,n)).translate([0,0,-1]));
  const slit=prism(keep,w+2,s,depth+2,[-w/2-1,-s/2,-1]);
  return meshFromManifold(keep(Manifold.difference([base,bore,slit])));
 });
 return {mesh,wall:Math.min(wall,w/2-r,depth)};
}
export function buildBulkheads(p:ExtensionParams):ExtensionResult {
 validateMode(p);if(p.kind!==33&&p.kind!==35)fail('Неизвестный тип проходной детали.');if(p.kind===33&&p.couplingSide===3)fail('У проходного штуцера нет кабельной вставки.');
 const t=threadSpec(p),scallop=p.kind===33;
 if(p.couplingSide===2){const nut=makeNut(p,t,scallop);return {...nut,note:scallop?'Контргайка проходного штуцера, независимая деталь с сопряжённой резьбой.':'Шестигранная контргайка кабельного ввода, независимая деталь с сопряжённой резьбой.'};}
 if(p.kind===35&&p.couplingSide===3){const q=glandInsert(p,t);return {...q,note:'Разъёмная вставка кабельного ввода, упрощённая форма под выбранное отверстие. Не сертифицированное уплотнение.'};}
 const body=p.kind===33?bulkBody(p,t):glandBody(p,t),note=p.kind===33?'Проходной штуцер типа Runze: две ёлочки, буртик и наружная резьба.':'Разъёмный кабельный ввод типа icotek KVT: две раздельные половины с наружной резьбой и квадратным посадочным карманом.';
 if(p.couplingSide===1)return {...body,note:note+' Размерный прототип, не для герметичных ответственных систем.'};
 const nut=makeNut(p,t,scallop);
 return {mesh:combineOnBed([body.mesh,nut.mesh]),wall:Math.min(body.wall,nut.wall),note:note+' Контргайка размещена отдельно на столе (комплект для печати);'+(scallop?'':' разъёмная вставка доступна отдельным режимом;')+' изделие не имеет сертификации.'};
}
