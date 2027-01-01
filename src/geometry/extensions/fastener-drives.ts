import type {CrossSection as Section,Manifold as Solid} from 'manifold-3d';
import type {ExtensionParams} from './types.ts';
import {M,Manifold,toManifold} from './manifold.ts';

/* Parametric fit/prototype heads and tool recesses, not a standards-certified
 * punch, gauge, engagement or load rating. Dimensional references:
 * ISO 10664:2014 (A/B of hexalobular internal driving feature,
 * https://www.iso.org/standard/63207.html); ISO 4757:1983 H/Z cross recesses
 * (https://www.iso.org/standard/10742.html); Bossard tool sizes F-077
 * (https://media.bossard.com/ca-en/-/media/bossard-group/website/documents/technical-resources/en/f-077-en.pdf);
 * DIN 34824 12-point socket (https://www.dinmedia.de/en/standard/din-34824/324265342);
 * manufactured square drive (https://www.aspenfasteners.com/content/pdf/square_drive_specification.pdf);
 * three asymmetric wings (https://www.phillips-screw.com/drive_systems/tri-wing/);
 * two-hole spanner (https://www.fastenright.com/product/2-hole-mush-head-security-machine-screw-12mmm5);
 * external 12-point/bi-hex (https://arp-bolts.com/kit/771-1005).
 * Proprietary recess contours are independently generated style profiles; no
 * trademarked punch geometry/tolerance or exact bit mating is asserted. */
const TAU=2*Math.PI,RAD=Math.PI/180,EPS=1e-7;
type XY=[number,number];
type Ring={z:number;r:number};
const fail=(ok:unknown,msg:string)=>{if(!ok)throw new Error(msg);};
const num=(v:unknown,d:number)=>v===undefined||v===null?d:Number(v);
const polar=(r:number,a:number):XY=>[r*Math.cos(a),r*Math.sin(a)];
const rotate=(points:XY[],deg:number):XY[]=>{const a=deg*RAD,c=Math.cos(a),s=Math.sin(a);return points.map(([x,y])=>[x*c-y*s,x*s+y*c]);};
const regular=(n:number,r=1):XY[]=>Array.from({length:n},(_,i)=>polar(r,TAU*i/n));
function nrange(v:number,lo:number,hi:number,label:string){fail(Number.isFinite(v)&&v>=lo&&v<=hi,`Проверьте ${label}: допустимо ${lo}–${hi}.`);return v;}
function integer(v:number,lo:number,hi:number,label:string){nrange(v,lo,hi,label);fail(Number.isInteger(v),`${label}: необходимо целое число.`);return v;}
function quality(p:ExtensionParams){return Math.max(48,Math.min(288,Math.round(num(p.segments,144)/12)*12));}
function positive(v:number,label:string){fail(Number.isFinite(v)&&v>0,`${label} должен быть больше нуля.`);return v;}
function maxR(poly:XY[]){return poly.reduce((r,[x,y])=>Math.max(r,Math.hypot(x,y)),0);}
function edgeDistance(a:XY,b:XY){const dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,-(a[0]*dx+a[1]*dy)/(dx*dx+dy*dy)));return Math.hypot(a[0]+t*dx,a[1]+t*dy);}
function minR(poly:XY[]){return poly.reduce((r,a,i)=>Math.min(r,edgeDistance(a,poly[(i+1)%poly.length])),Infinity);}
function signedArea(poly:XY[]){return poly.reduce((s,[x,y],i)=>{const [u,v]=poly[(i+1)%poly.length];return s+x*v-y*u;},0)/2;}
const rectangle=(l:number,w:number):XY[]=>[[-l/2,-w/2],[l/2,-w/2],[l/2,w/2],[-l/2,w/2]];
const plus=(l:number,w:number):XY[]=>{const a=l/2,b=w/2;return [[b,a],[-b,a],[-b,b],[-a,b],[-a,-b],[-b,-b],[-b,-a],[b,-a],[b,-b],[a,-b],[a,b],[b,b]];};
function status(s:Solid,msg:string){fail(!s.isEmpty()&&s.status()==='NoError'&&s.volume()>0,msg);}
function loft(poly:XY[],ringsIn:Ring[]):Solid{
 // A star-shaped, CCW, fixed-order outline and positive, non-duplicated Z rings.
 fail(poly.length>=3&&signedArea(poly)>0&&ringsIn.length>=2,'Некорректный контур головки.');
 const rings=ringsIn.filter((q,i,a)=>i===0||Math.abs(q.z-a[i-1].z)>EPS);
 fail(rings.length>=2&&rings.every((q,i)=>Number.isFinite(q.r)&&q.r>0&&Number.isFinite(q.z)&&(i===0||q.z>rings[i-1].z)), 'Высота переходов головки недопустима.');
 const vertices:number[][]=[],faces:number[][]=[],k=poly.length;
 for(const q of rings)for(const [x,y] of poly)vertices.push([Math.fround(q.r*x),Math.fround(q.r*y),Math.fround(q.z)]);
 for(let j=0;j+1<rings.length;j++)for(let i=0;i<k;i++){const a=j*k+i,b=j*k+(i+1)%k;faces.push([a,b,b+k],[a,b+k,a+k]);}
 const bot=vertices.length,top=bot+1,last=(rings.length-1)*k;vertices.push([0,0,Math.fround(rings[0].z)],[0,0,Math.fround(rings.at(-1)!.z)]);
 for(let i=0;i<k;i++){const j=(i+1)%k;faces.push([bot,j,i],[top,last+i,last+j]);}
 return toManifold({vertices,faces,volume:0});
}
function radialSpline(n:number,ratio:number,seg:number):XY[]{
 fail(ratio>.2&&ratio<.98,'Малый диаметр шлицев должен быть меньше большого и больше 20% от него.');
 const pts:XY[]=[];const m=Math.max(2,Math.ceil(seg/n/4));
 // Actual crest/root arcs joined by straight flanks, not sinusoidal decorative teeth.
 for(let i=0;i<n;i++){
  const a=TAU*i/n,p=TAU/n;
  for(let j=0;j<=m;j++)pts.push(polar(1,a+p*(-.18+.36*j/m)));
  for(let j=0;j<=m;j++)pts.push(polar(ratio,a+p*(.28+.44*j/m)));
 }
 return pts;
}
function doublePolygon(n:number):XY[]{
 // Union of two n-gons, rotated by half a tooth pitch. Their actual edge
 // intersections give 2n sharp points + 2n concave valleys, not a regular 2n-gon.
 const pts:XY[]=[],v=Math.cos(Math.PI/n)/Math.cos(Math.PI/(2*n));
 for(let i=0;i<2*n;i++){pts.push(polar(1,i*Math.PI/n));pts.push(polar(v,(i+.5)*Math.PI/n));}
 return pts;
}
function hexalobular(a:number,b:number,q:number):XY[]{
 // Six convex lobe arcs and six concave valleys with exactly tangent circles.
 // A/B are diameters. Use an independently chosen lobe radius; this is a
 // dimensional A/B model, not an ISO 10664 GO/NO-GO gauge contour.
 const R=a/2,r=b/2,theta=Math.PI/6,cs=Math.cos(theta),sn=Math.sin(theta);
 fail(b/a>=.58&&b/a<=.88,'Для 6-лепесткового углубления малый диаметр B должен быть 58–88% большого A.');
 const rl=Math.min(a*.12,(R-r)*.86),c=R-rl;
 const den=2*(r-c*cs-rl),rv=(rl*rl-c*c-r*r+2*c*r*cs)/den,v=r+rv;
 fail(Number.isFinite(rv)&&rv>0,'Невозможно сопрячь дуги шести лепестков при этих диаметрах.');
 const phi=Math.atan2(rl*v*sn/(rl+rv),c+rl*(v*cs-c)/(rl+rv));
 fail(phi>0&&phi<theta,'Неправильные пропорции дуг шестилепесткового углубления.');
 const count=Math.max(3,Math.floor(q/24)),out:XY[]=[];
 const radius=(t:number)=>{
  const u=Math.abs(t);
  if(u<=phi+EPS)return c*Math.cos(u)+Math.sqrt(Math.max(0,rl*rl-(c*Math.sin(u))**2));
  const w=u-theta;return v*Math.cos(w)-Math.sqrt(Math.max(0,rv*rv-(v*Math.sin(w))**2));
 };
 // Include exact tip, transition, and valley along each half-sector, so the
 // analytic A/B extrema are present even at low mesh resolution.
 for(let i=0;i<6;i++){
  const knots=[-theta,-phi,0,phi,theta];
  for(let k=0;k<4;k++)for(let j=0;j<count;j++){const u=knots[k]+(knots[k+1]-knots[k])*j/count;out.push(polar(radius(u),i*2*theta+u));}
 }
 fail(out.every(p=>Number.isFinite(p[0])&&Number.isFinite(p[1]))&&signedArea(out)>0,'Не удалось построить контур шести лепестков.');
 return out;
}

/* Width = across flats for hex/square/triangle, A (outer diameter) for
 * other sockets, overall length for slot/spanner. Secondary width = B for
 * 6-lobe, root Ø for straight spline, slot/arm width or spanner hole Ø.
 * Clearance is radial wall offset (+ optional common diameter fit /2).
 * Depth measures from the actual top face to deepest point of the recess. */
type DrivePlan={solid:Solid|null;depth:number;bottomFootprints:{depth:number;radius:number}[]};
function drivePlan(p:ExtensionParams,zTop:number,availableDepth:number,availableDiameter:number,slotSpan=availableDiameter,autoDiameter=availableDiameter):DrivePlan{
 const style=integer(num(p.fastenerDrive,0),0,11,'тип углубления');
 if(!style)return {solid:null,depth:0,bottomFootprints:[]};
 positive(availableDepth,'Допустимая глубина углубления');positive(availableDiameter,'Диаметр под углубление');
 fail(Number.isFinite(zTop),'Неверное положение торца крепежа.');
 const wInput=nrange(num(p.fastenerDriveWidth,0),0,500,'размер привода, мм'),dep=nrange(num(p.fastenerDriveDepth,0),0,500,'глубину углубления, мм'),secondary=nrange(num(p.fastenerDriveSlotWidth,0),0,500,'вторичный размер привода, мм');
 const rotation=nrange(num(p.fastenerDriveAngle,0),-36000,36000,'угол привода, °'),clear=nrange(num(p.fastenerDriveClearance,0),0,10,'боковой зазор, мм')+num(p.clearance,0)/2;
 fail(Number.isFinite(clear)&&clear>=0,'Суммарный зазор углубления не может быть отрицательным.');
 const q=quality(p),pin=nrange(num(p.fastenerDrivePinD,0),0,500,'диаметр защитного штифта, мм');
 const margin=Math.max(.035,availableDiameter*.018),w=wInput||(style===1?slotSpan+Math.max(.02,clear*2):autoDiameter*({2:.55,6:.48,7:.32}[style]??.69));
 const depth=dep||Math.min(availableDepth*.68,Math.max(.10,w*.48));
 fail(depth>0&&depth<=availableDepth+1e-7,'Углубление слишком глубокое: сохраните материал под приводом.');
 fail(w>0&&w<=(style===1?Math.max(slotSpan*2,availableDiameter*2):availableDiameter*1.05)+EPS,'Уменьшите размер углубления или увеличьте головку.');
 fail(pin===0||[2,5,6,7,8,9].includes(style),'Защитный центральный штифт допустим только для цельного многогранного, шестилепесткового или шлицевого гнезда.');
 const sections:Section[]=[],solids:Solid[]=[],bottomFootprints:{depth:number;radius:number}[]=[];let result:Solid|null=null;
 const sec=(s:Section)=>{sections.push(s);return s;};const solid=(s:Solid)=>{solids.push(s);return s;};
 const from=(poly:XY[])=>sec(new M.CrossSection([poly]));
 const transformed=(s:Section,angle=rotation)=>angle?sec(s.rotate(angle)):s;
 const offset=(s:Section)=>clear>EPS?sec(s.offset(clear,'Miter',4,q)):s;
 const eps=Math.min(.025,depth*.04),availableR=availableDiameter/2;
 function fit(s:Section,slot=false){
  const poly=s.toPolygons() as XY[][];fail(poly.length>0&&s.area()>0,'Пустой профиль углубления.');
  if(!slot){const r=Math.max(...poly.map(maxR));fail(r<availableR-margin,'Углубление выходит за край головки или оставляет слишком тонкую стенку. Уменьшите размер/зазор привода.');}
 }
 function cut(s:Section,dp=depth,taper=1){
  // Extend strictly above top to avoid coincident faces. Taper is applied
  // over the real depth, not the overcut extension.
  const start=zTop-dp,base=taper===1?s:sec(s.scale(taper));
  bottomFootprints.push({depth:dp,radius:Math.max(...(base.toPolygons() as XY[][]).map(maxR))});
  const scaleTop=taper===1?1:(1+(1-taper)*eps/dp)/taper;
  return solid(solid(base.extrude(dp+eps,0,0,scaleTop)).translate([0,0,start]));
 }
 try{
  if(style===1){const slit=secondary||Math.min(w*.21,availableDiameter*.26);fail(slit>0&&slit<w&&slit+2*clear<availableDiameter-2*margin,'Ширина прямого шлица чрезмерна: отсутствуют боковые стенки.');
   // A through-to-edge radial slot is intentionally allowed, as in actual slotted heads.
   const s=offset(from(rectangle(w,slit)));fit(s,true);result=cut(transformed(s));
  }else if(style===3||style===4){
   const arm=secondary||w*.28;fail(arm>0&&arm<w*.85,'Ширина крестообразного шлица должна быть меньше его полного размера.');
   const primary=offset(from(plus(w,arm)));fit(primary);const a=cut(transformed(primary),depth,style===3?.48:.73);
   if(style===4){ // Type Z style: four supplemental shallower ribs at 45 degrees.
    const rib=offset(from(plus(w*.91,arm*.35)));fit(rib);const b=cut(transformed(rib,rotation+45),depth*.42,.63);result=solid(a.add(b));
   }else result=a;
  }else if(style===10){
   const hd=secondary||w*.24,spacing=w-hd,rr=hd/2+clear;
   fail(hd>0&&spacing>0&&spacing>2*rr+margin,'Отверстия двухштырьевого привода пересекаются; уменьшите их диаметр.');
   fail(spacing/2+rr<availableR-margin,'Двухштырьевой привод выходит за края головки.');
   const c=sec(M.CrossSection.circle(rr,q/2)),a=sec(c.translate([-spacing/2,0])),b=sec(c.translate([spacing/2,0]));const s=sec(a.add(b));result=cut(transformed(s));
  }else if(style===11){
   // Three asymmetric slotted wings offset from their radial axes around a
   // central recess, not a symmetric Y and not a claimed proprietary punch.
   const arm=secondary||w*.19;fail(arm>0&&arm<w*.38,'Слишком широкие крылья трёхлопастного привода.');
   const center=sec(M.CrossSection.circle(w*.19,q/4)),off=arm*.62,tip=w*.46;
   const wing:XY[]=[[-w*.06,off-arm/2],[tip,off-arm/2],[tip,off+arm/2],[-w*.06,off+arm/2]];
   let s=center;for(let i=0;i<3;i++){const w1=from(rotate(wing,i*120));s=sec(s.add(w1));}
   const rmax=Math.max(...(s.toPolygons() as XY[][]).map(maxR));s=sec(s.scale(w/(2*rmax)));s=offset(s);fit(s);result=cut(transformed(s),depth,.72);
  }else{
   let poly:XY[];
   if(style===2||style===6||style===7){const n=style===2?6:style===6?4:3;poly=regular(n,w/(2*Math.cos(Math.PI/n)));}
   else if(style===5)poly=hexalobular(w,secondary||w*.72,q);
   else if(style===8)poly=[]; // triple-square below
   else {const spl=integer(num(p.fastenerDriveSplines,12),5,24,'количество шлицев');poly=radialSpline(spl,(secondary||w*.75)/w,q).map(([x,y])=>[x*w/2,y*w/2]);}
   if(style===8){ // triple-square exact union, three squares 30° apart.
    poly=[];const valley=Math.cos(Math.PI/4)/Math.cos(Math.PI/6);
    for(let i=0;i<12;i++){poly.push(polar(w/2,i*TAU/12));poly.push(polar(w/2*valley,(i+.5)*TAU/12));}
   }
   let s=offset(from(poly));fit(s);
   if(pin){const inset=Math.min(...(s.toPolygons() as XY[][]).map(minR));fail(pin/2+margin<inset,'Штифт перекрывает гнездо привода; уменьшите его диаметр.');const center=sec(M.CrossSection.circle(pin/2,q/2));s=sec(s.subtract(center));}
   result=cut(transformed(s));
  }
  fail(result!==null&&!result.isEmpty()&&result.status()==='NoError'&&result.volume()>0,'Не удалось сформировать замкнутое углубление привода.');
  return {solid:result,depth,bottomFootprints};
 }catch(err){if(result){result.delete();solids.splice(solids.indexOf(result),1);}throw err;}
 finally{for(const s of Array.from(new Set(solids)).reverse())if(s!==result)s.delete();for(const s of Array.from(new Set(sections)).reverse())s.delete();}
}
/** Caller owns returned cutter. For headless screws available diameter is the
 * conservative thread-core diameter at the drive end, not the crest Ø. */
export function buildFastenerDrive(p:ExtensionParams,zTop:number,availableDepth:number,availableDiameter:number):Solid|null{
 return drivePlan(p,zTop,availableDepth,availableDiameter).solid;
}

function dome(rings:Ring[],start:number,top:number,R:number,flatFraction:number,q:number){
 const count=Math.max(8,Math.min(24,Math.round(q/12))),k=Math.sqrt(1-flatFraction*flatFraction);
 for(let i=1;i<=count;i++){const t=i/count;rings.push({z:start+(top-start)*t,r:R*Math.sqrt(1-k*k*t*t)});}
}
function wingHead(p:ExtensionParams,z:number,d:number,D:number,H:number,ch:number,angle:number,q:number):Solid{
 // Real two projecting opposed finger-grip tabs with sloped gussets, no
 // central tool recess. The low cylindrical core is joined to each tab.
 const R=D/2,coreR=Math.min(R*.54,Math.max(d*.62,R*.35));
 fail(R>coreR+.12&&H>.25&&coreR>d/2,'Головка-барашек должна быть шире стержня и иметь место для двух крыльев.');
 const baseH=H*.42,tabHalf=Math.max(.13,Math.min(coreR*.54,H*.22));
 fail(ch<Math.min(baseH/2,coreR-d/2)+EPS,'Фаска барашка слишком велика для его основания.');
 const solids:Solid[]=[],sections:Section[]=[];const keep=(s:Solid)=>{solids.push(s);return s;};const sec=(s:Section)=>{sections.push(s);return s;};let result:Solid|null=null;
 try{
  const rings:Ring[]=[{z,r:coreR-ch}];if(ch>EPS)rings.push({z:z+ch,r:coreR});rings.push({z:z+baseH,r:coreR});
  let body=keep(loft(regular(q),rings));
  // In the local X/Y plane, Y becomes axial Z after rotation, extrusion is
  // the wing thickness along global -Y. Tabs intersect the core by volume.
  const wing:XY[]=[[coreR*.38,baseH*.10],[R*.83,baseH*.10],[R,H*.62],[R*.83,H],[coreR*.57,H*.94],[coreR*.36,H*.60]];
  for(const a of [0,180]){const poly=sec(new M.CrossSection([wing]));const slab=keep(poly.extrude(2*tabHalf));const placed=keep(keep(keep(slab.rotate([90,0,0])).translate([0,tabHalf,z])).rotate([0,0,a]));body=keep(body.add(placed));}
  result=angle?keep(body.rotate([0,0,angle])):body;status(result,'Не удалось соединить крылья и основание головки.');const parts=result.decompose();try{fail(parts.length===1,'Крылья головки не соединены с основанием.');}finally{for(const part of parts)part.delete();}return result;
 }catch(err){if(result){result.delete();solids.splice(solids.indexOf(result),1);result=null;}throw err;}
 finally{for(const s of Array.from(new Set(solids)).reverse())if(s!==result)s.delete();for(const s of sections)s.delete();}
}

export type FastenerHeadResult={solid:Solid;headHeight:number;headDiameter:number;driveDepth:number;headAcrossFlats?:number};
/** Head underside at z, top z+height. d is effective compensated shaft Ø.
 * Head D = AF for polygon/bi-hex, diameter elsewhere, full span for wing.
 * H=0 auto; for conical heads H cannot be less than required cone height.
 * The result includes a blind tool recess and is owned by the caller. */
export function buildFastenerHead(p:ExtensionParams,z:number,d:number):FastenerHeadResult{
 positive(d,'Диаметр стержня');fail(Number.isFinite(z),'Неверное основание головки.');
 const style=integer(num(p.fastenerHeadShape,0),0,11,'тип головки'),D0=nrange(num(p.fastenerHeadD,0),0,700,'размер головки, мм'),H0=nrange(num(p.fastenerHeadH,0),0,700,'высоту головки, мм');
 const ch=nrange(num(p.fastenerHeadChamfer,0),0,50,'фаску головки, мм'),angle=nrange(num(p.fastenerHeadAngle,0),-36000,36000,'угол головки, °'),q=quality(p),outer=num(p.outerOffset,0);
 const D=D0?D0+outer:d*[1.65,1.4,1.6,1.67,1.78,1.84,2,2,1.65,2.1,2.7,1.6][style];
 fail(Number.isFinite(D)&&([0,1,2,8,11].includes(style)?D>=d-.001:D>d+.02),'Размер головки должен быть не меньше диаметра стержня (у круглой головки — больше).');
 const R=D/2,alpha=nrange(num(p.fastenerCountersinkAngle,90),60,120,'угол потая, °'),coneH=(R-d/2)/Math.tan(alpha*RAD/2),rounded=style===4||style===5||style===7;
 const H=H0||(style===6?coneH+ch:style===7?coneH+Math.max(.2*d,2*ch):d*[.65,.72,.68,1,.46,.58,.65,.82,.80,.62,.9,.72][style]);
 positive(H,'Высота головки');fail(H>.06&&ch<H/2+EPS,'Фаска слишком велика для высоты головки.');
 let poly=regular(q),baseR=R,outlineMin=1,maxRadius=R,af:number|undefined;
 if([0,1,2,8,11].includes(style)){
  const sides=style===1?4:style===2?integer(num(p.fastenerHeadSides,6),3,16,'число граней головки'):6;
  poly=style===11?doublePolygon(6):regular(sides);outlineMin=minR(poly);baseR=R/Math.cos(Math.PI/sides);maxRadius=baseR;af=D;
 }
 if(style===9){
  const count=integer(num(p.fastenerKnurls,24),6,96,'число насечек'),depth0=nrange(num(p.fastenerKnurlDepth,0),0,100,'глубину насечки, мм'),depth=depth0||Math.min(.4,R*.07);
  fail(depth>0&&depth<R-d/2-.03&&depth<R*.28,'Насечка слишком глубокая для головки.');
  poly=[];for(let i=0;i<count;i++){const a=i*TAU/count;poly.push(polar(1,a-.18*TAU/count),polar(1,a+.18*TAU/count),polar(1-depth/R,a+.5*TAU/count));}outlineMin=minR(poly);
 }
 poly=rotate(poly,angle);
 const solids:Solid[]=[];const keep=(s:Solid)=>{solids.push(s);return s;};let result:Solid|null=null;
 try{
  let body:Solid,topRadius=baseR,bodyRings:Ring[]|null=null;
  if(style===10){fail(num(p.fastenerDrive,0)===0,'Для головки-барашка используйте ручной хват без углубления; выберите другую головку для отвёртки.');body=keep(wingHead(p,z,d,D,H,ch,angle,q));const raw=body.getMesh();for(let i=0;i<raw.vertProperties.length;i+=raw.numProp)maxRadius=Math.max(maxRadius,Math.hypot(raw.vertProperties[i],raw.vertProperties[i+1]));result=body;return {solid:result,headHeight:H,headDiameter:2*maxRadius,driveDepth:0};}
  if(style===8){
   const fh0=nrange(num(p.fastenerHeadFlangeH,0),0,700,'высоту фланца, мм'),fd0=nrange(num(p.fastenerHeadFlangeD,0),0,700,'диаметр фланца, мм'),fh=fh0||H*.24,fr=fd0?(fd0+outer)/2:baseR*1.19;
   fail(fh>0&&fh<H-.06&&fr>baseR+.025,'Фланец должен быть шире шестигранника, а его высота меньше высоты головки.');
   fail(ch<Math.min((H-fh)/2,fr-baseR)+EPS,'Фаска фланца слишком велика.');
   const flangeRings:Ring[]=[{z,r:fr-ch}];if(ch>EPS)flangeRings.push({z:z+ch,r:fr});flangeRings.push({z:z+fh,r:fr});
   const flange=keep(loft(regular(q),flangeRings)),overlap=Math.min(.02,fh*.2),topCh=ch/Math.cos(Math.PI/6),headRings:Ring[]=[{z:z+fh-overlap,r:baseR}];if(ch>EPS)headRings.push({z:z+H-ch,r:baseR});headRings.push({z:z+H,r:baseR-topCh});
   const hex=keep(loft(poly,headRings));body=keep(flange.add(hex));topRadius=baseR-topCh;maxRadius=fr;
  }else if(style===6||style===7){
   fail(H>=coneH+(style===7?.06:ch)-EPS,'Высота потайной головки недостаточна для заданного диаметра и угла. Увеличьте высоту или угол.');
   const rings:Ring[]=[{z,r:d/2},{z:z+coneH,r:R}];
   if(style===6){if(H>coneH+EPS){if(ch>EPS&&H-ch>coneH+EPS)rings.push({z:z+H-ch,r:R});rings.push({z:z+H,r:R-ch});}else fail(ch<EPS,'Для плоской потайной головки без цилиндрической кромки установите фаску 0.');topRadius=R-ch;}
   else {const base=z+coneH;fail(ch<H-coneH-EPS,'Фаска овальной головки больше её выпуклой части.');if(ch>EPS){dome(rings,base,z+H-ch,R,.62,q);fail(R*.62>ch+.05,'Фаска овальной головки слишком велика.');rings.push({z:z+H,r:R*.62-ch});topRadius=R*.62-ch;}else{dome(rings,base,z+H,R,.62,q);topRadius=R*.62;}}
   body=keep(loft(poly,rings));bodyRings=rings;
  }else if(rounded){
   const rim=style===4?H*.12:H*.46;fail(ch<rim+EPS&&R-ch>d/2,'Фаска нижней кромки больше прямой части или размера круглой головки.');
   const rings:Ring[]=[{z,r:R-ch}];if(ch>EPS)rings.push({z:z+ch,r:R});if(rim>ch+EPS)rings.push({z:z+rim,r:R});const flat=style===4?.66:.65;dome(rings,z+rim,z+H,R,flat,q);body=keep(loft(poly,rings));bodyRings=rings;topRadius=R*flat;
  }else{
   const bevel=ch/(af!==undefined?Math.cos(Math.PI/(style===1?4:style===2?num(p.fastenerHeadSides,6):6)):1);
   fail(baseR-bevel>d/2&&outlineMin*(baseR-bevel)>d/2-.001,'Фаска головки превышает доступный размер вокруг стержня.');
   const rings:Ring[]=[{z,r:baseR-bevel}];if(ch>EPS){rings.push({z:z+ch,r:baseR});if(H>2*ch+EPS)rings.push({z:z+H-ch,r:baseR});}rings.push({z:z+H,r:baseR-bevel});
   body=keep(loft(poly,rings));topRadius=baseR-bevel;
  }
  status(body,'Не удалось построить замкнутую головку.');
  // The drive cannot exit the side wall at any depth, except explicitly
  // slotted heads. The cone narrows below its top; account for this at the
  // deepest selected point rather than only testing the surface diameter.
  const floor=Math.max(.035,Math.min(.20,H*.075));const maxDepth=H-floor;
  // Rounded and conical head openings can legitimately extend into the
  // upper dome. Check the actual outer radius and each cut's deepest cross
  // section against the corresponding head ring: never artificially limit
  // a button-head socket to the small flat plateau, nor break a cone wall.
  const usableR=bodyRings?R:topRadius*outlineMin;
  const autoR=(style===6||style===7)?Math.min(topRadius,d/2+Math.min(coneH,Math.max(0,H-maxDepth*.68))*Math.tan(alpha*RAD/2)):usableR;
  const plan=drivePlan(p,z+H,maxDepth,2*usableR,2*maxRadius,2*autoR);
  if(plan.solid){const cutter=keep(plan.solid),before=body.volume();
   if(bodyRings&&num(p.fastenerDrive,0)!==1){
    const radAt=(zz:number)=>{for(let i=1;i<bodyRings!.length;i++){const a=bodyRings![i-1],b=bodyRings![i];if(zz<=b.z+EPS)return a.r+(b.r-a.r)*Math.max(0,Math.min(1,(zz-a.z)/(b.z-a.z)));}return bodyRings!.at(-1)!.r;};
    for(const f of plan.bottomFootprints){const r=radAt(z+H-f.depth);fail(f.radius<r-Math.max(.035,R*.018),'Дно углубления выходит за боковую поверхность головки. Уменьшите глубину или размер привода.');}
   }
   result=keep(body.subtract(cutter));status(result,'Углубление разрушило головку.');fail(result.volume()<before-1e-9,'Углубление не пересекает головку.');}
  else result=body;
  // A positive-volume single body ensures a pin/cap or a through slot never
  // creates an isolated loose piece. Manifold decompose results are owned.
  const parts=result.decompose();try{fail(parts.length===1,'Углубление разделило головку на отдельные части.');}finally{for(const part of parts)part.delete();}
  return {solid:result,headHeight:H,headDiameter:2*maxRadius,driveDepth:plan.depth,...(af===undefined?{}:{headAcrossFlats:af})};
 }catch(err){if(result){result.delete();solids.splice(solids.indexOf(result),1);result=null;}throw err;}
 finally{for(const s of Array.from(new Set(solids)).reverse())if(s!==result)s.delete();}
}
