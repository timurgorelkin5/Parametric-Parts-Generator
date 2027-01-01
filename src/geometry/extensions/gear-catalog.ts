/** Dimensional reference presets for PPG 1.3.0 beta. Published manufacturer
 * sizes, not certified replacement components. Only modelable nominal rows
 * are listed; this is deliberately not a stock availability or load table.
 */
export type GearPreset={
 kind:number;name:string;source:string;url:string;series:string;
 params:Record<string,number>;note:string;
 /** Values transcribed from the published product tables (mm, degrees). 
  * Extra reference metadata is intentionally not an automatic model control. */
 reference:Record<string,number|string>;
};
const KHK='https://khkgears.net/pdf/2023/';
const SAFE='Размерный прототип; не сертифицированное заводское изделие. Припуски и боковой зазор модели редактируются, не выдаются за заводские допуски. Материал, прочность, способ изготовления и сопряжение проверяются отдельно.';
const make=(kind:number,name:string,series:string,source:string,url:string,params:Record<string,number>,reference:Record<string,number|string>,note=''):GearPreset=>({kind,name,series,source,url,params,reference,note:[note,SAFE].filter(Boolean).join(' ')});
const rows:GearPreset[]=[];
const cyl=(m:number,z:number,b:number,id:number,od:number,mode:number=0,beta:number=0,p:number=20)=>({gearModule:m,gearModuleMode:mode,gearTeeth:z,gearPressure:p,gearHelix:beta,gearWidth:b,id,gearOD:od,gearDimMode:0,gearShift:0,gearBacklash:.05*m,gearClearance:.25*m,gearAddendum:1,gearDedendum:0,gearHubOD:0,gearHubH:0,gearBoreShape:0,gearChamfer:0,gearHerringGap:0});
/** KHK SS 2023 dimensional charts, PDF pages 34/36/38, not guessed z ranges.
 * [z,bore,hubOD,faceWidth,hubWidth] from the S1 table. */
for(const [m,page,table] of [
 [1,34,[[20,8,16,10,10],[24,8,20,10,10],[25,8,20,10,10],[30,10,25,10,10],[40,10,35,10,10]]],
 [1.5,36,[[18,8,22,15,10],[20,8,24,15,10],[24,8,28,15,10],[30,10,38,15,10],[40,12,45,15,10]]],
 [2,38,[[18,12,30,20,10],[20,12,32,20,10],[25,12,40,20,10],[30,12,50,20,10],[42,15,55,20,10]]],
] as const)for(const [z,id,hub,b,hubW] of table){
 const d=m*z,da=m*(z+2),n=`SS${m}-${z}`;
 rows.push(make(50,`KHK ${n}`,'KHK SS',`KHK 2023 SS steel spur gears, таблица PDF стр. ${page}`,`${KHK}spur-gears.pdf#page=${page}`,{...cyl(m,z,b,id,da),gearHubOD:hub,gearHubH:hubW},{module:m,teeth:z,pressureAngle:20,pitchDiameter:d,outsideDiameter:da,faceWidth:b,bore:id,hubDiameter:hub,hubWidth:hubW,totalLength:b+hubW},`Номиналы венца: d=${d}, da=${da}; заводская ступица Ø${hub}×${hubW} мм имеет модельные размеры. Исходный профиль 20° без смещения.`));
}
/** KHK KHG: TRANSVERSE module and pressure angle, 21°30′. Their tabulated
 * outside diameter = m_t(z+2). The specified pressure angle is transverse.
 * [m,z,hand,bore,hub diameter,width,hub width,source page]. */
for(const [m,z,hand,id,hub,b,hubW,page] of [
 [1.5,20,1,12,24,12,12,5],[1.5,20,-1,12,24,12,12,5],
 [1.5,24,1,12,28,12,12,5],[1.5,30,-1,15,38,12,12,5],
 [1.5,40,1,15,50,12,12,5],
 [2,20,1,15,32,16,13,6],[2,20,-1,15,32,16,13,6],
 [2,30,-1,18,50,16,13,6],
 [2,40,1,20,60,16,13,6],
] as const){
 const beta=21.5,d=m*z,da=m*(z+2),n=`KHG${m}-${z}${hand>0?'R':'L'}`;
 rows.push(make(51,`KHK ${n}`,'KHK KHG',`KHK 2023 ground helical gears KHG, PDF стр. ${page}`,`${KHK}helical-gears.pdf#page=${page}`,{...cyl(m,z,b,id,da,1,hand*beta),gearAddendum:1/Math.cos(beta*Math.PI/180),gearDedendum:1.25/Math.cos(beta*Math.PI/180),gearBacklash:.05*m*Math.cos(beta*Math.PI/180),gearHubOD:hub,gearHubH:hubW},{module:m,modulePlane:'transverse',teeth:z,pressureAngle:20,pressurePlane:'transverse',helixAngle:hand*beta,pitchDiameter:d,outsideDiameter:da,faceWidth:b,bore:id,hubDiameter:hub,hubWidth:hubW,totalLength:b+hubW},'Торцевой модуль mₜ и торцевой угол αₜ 20°, β=21°30′. Коэффициенты высоты зуба пересчитаны в нормальную систему для сохранения da=mₜ(z+2). Не смешивать с нормальномодульной серией SH. Ступица — размерный аналог заводского габарита.'));
}
/** SH: NORmal module, normal pressure angle 20°, beta=15°.
 * Catalog table PDF 2023 page 8. [m,z,hand,bore,hub,d,da,face,hubW]. */
for(const [m,z,hand,id,hub,d,da,b,hubW] of [
 [2,20,1,12,32,41.41,45.41,25,10],
 [2,20,-1,12,32,41.41,45.41,25,10],
 [2,30,1,12,50,62.12,66.12,25,10],
  [3,20,1,15,50,62.12,68.12,35,15],
 [3,30,-1,20,70,93.17,99.17,35,15],
] as const){
 const n=`SH${m}-${z}${hand>0?'R':'L'}`;
 rows.push(make(51,`KHK ${n}`,'KHK SH','KHK 2023 SH helical gears, PDF стр. 8',`${KHK}helical-gears.pdf#page=8`,{...cyl(m,z,b,id,da,0,hand*15),gearHubOD:hub,gearHubH:hubW},{module:m,modulePlane:'normal',teeth:z,pressureAngle:20,pressurePlane:'normal',helixAngle:hand*15,pitchDiameter:d,outsideDiameter:da,faceWidth:b,bore:id,hubDiameter:hub,hubWidth:hubW,totalLength:b+hubW},`Нормальный модуль mₙ, αₙ=20°, β=15°; d=${d}, da=${da} мм по таблице (округлены до 0,01 мм).`));
}
/** Commercial printed herringbone gear pair dimensions from the maker's
 * actual product spec. The catalog says transverse module but normal
 * pressure angle and addendum, so convert m_t to m_n instead of mixing systems.
 */
for(const [mt,z,mate,b,id,d,da,hand,path] of [
 [1,20,20,10,5,20,21.73,1,'1-20-20'],
 [1.5,30,30,15,10,45,47.60,1,'1.5-30-30'],
 [2,20,40,20,10,40,43.46,1,'2-20-40'],
 [2,40,20,20,12,80,83.46,-1,'2-20-40']
] as const){
 const mn=mt*Math.cos(Math.PI/6),url=`https://protogears.com/herringbone-gear-pair-module-${path}-teeth`;
 rows.push(make(52,`Protogears mₜ${mt} z${z} (пара ${z}:${mate})`,'Protogears HB','Protogears, печатные шевронные пары, карточка типоразмера',url,{...cyl(mn,z,b,id,da,0,hand*30),gearMateTeeth:mate},{module:mt,modulePlane:'transverse',normalModule:mn,teeth:z,mateTeeth:mate,pressureAngle:20,pressurePlane:'normal',helixAngle:hand*30,pitchDiameter:d,outsideDiameter:da,faceWidth:b,bore:id,centralGroove:0},`Оригинальный mₜ=${mt}, преобразован в mₙ=${mn.toFixed(6)} при β=30°; αₙ=20°, d=${d}, da=${da}. Две противоположные половины без центральной канавки. У парного колеса противоположное направление полушевронов; в каталоге продаётся парой.`));
}
/** SI internal involute ring. Source A is the INNER tooth-tip diameter,
 * not a shaft bore; D is the actual outside of the ring. [m,z,A,C,D,E].
 * gearRim is the model's minimum radial wall, not a catalog tolerance. */
for(const [m,z,tip,d,outer,b] of [
 [.5,60,29,30,50,5],[.8,60,46.4,48,75,8],[1,60,58,60,90,10],
 [1,80,78,80,110,10],[1,100,98,100,130,10],[1.5,50,72,75,115,15],
 [1.5,60,87,90,130,15],[2,50,96,100,150,20],[2,60,116,120,170,20],
] as const){
 rows.push(make(53,`KHK SI${m}-${z}`,'KHK SI','KHK 2023 Steel Internal Gears SI, PDF стр. 3',`${KHK}internal-gears.pdf#page=3`,{...cyl(m,z,b,0,outer),gearRim:2*m},{module:m,teeth:z,pressureAngle:20,pitchDiameter:d,innerTipDiameter:tip,outsideDiameter:outer,faceWidth:b},`Внутренний венец: d=${d}, внутренний диаметр по вершинам ${tip}, внешний диаметр кольца ${outer}. Не считать внутренний диаметр отверстием под вал. Пара должна проверяться на эвольвентную, трохоидальную и монтажную интерференцию.`));
}
/** Straight steel racks; z is the number of EFFECTIVE complete teeth in
 * supplier table and may differ from teeth including partial end profiles.
 * Root-plane body = pitch line height − 1.25m for model's standard depth. */
for(const [m,z,l,b,h,p] of [
 [.5,62,101,5,12,11.5],[.8,38,101,8,12.3,11.5],
 [1,29,98,10,12,11],[1.5,20,101,15,20,18.5],
 [2,14,98,20,25,23],[2.5,11,100,25,30,27.5],[3,9,101,30,35,32],
] as const){
 const n=`SR${m}-100`,url=`https://catalog.khkgears.us/item/racks/steel-racks-sr/${n.toLowerCase().replace('.','-')}`;
 rows.push(make(54,`KHK ${n}`,'KHK SR','KHK USA Steel Racks SR, dimensional specifications',url,{gearModule:m,gearModuleMode:0,gearTeeth:z,gearPressure:20,gearHelix:0,gearWidth:b,gearRackLength:l,gearRackBase:p-1.25*m,gearClearance:.25*m,gearAddendum:1,gearDedendum:0,gearBacklash:.05*m,gearRackMargin:0,gearDimMode:0,gearShift:0,gearHubOD:0,gearHubH:0,gearBoreShape:0,gearChamfer:0,gearOD:0,id:0},{module:m,effectiveTeeth:z,pressureAngle:20,totalLength:l,faceWidth:b,overallHeight:h,pitchLineHeight:p,pitch:Math.PI*m},`В каталоге ${z} эффективных зубьев (краевые могут быть неполными); L=${l}, b=${b}, H=${h}, делительная линия ${p}. Толщина тела до впадины вычисляется из делительной высоты при стандартной ножке 1,25m. Краевые зоны моделируются как свободные поля.`));
}
/** 90° equal-tooth straight miter (Gleason datasheet). [m,z,bore,hub,d,da,
 * axial face width measured along tooth cone, hub width, total length]. */
for(const [m,z,id,hub,d,da,b,hubW,total] of [
 [1,20,6,16,20,21.41,5,8,13.94],[1.25,20,8,22,25,26.77,6,9,15.27],
 [1.5,20,8,26,30,32.12,8,13,21.24],[2,20,12,34,40,42.83,10,14,24.89],
 [1,25,6,20,25,26.41,6,8,15.16],[1.5,25,10,30,37.5,39.62,9,11.5,22.25],
 [2,30,12,45,60,62.83,12,12.5,29.42]
] as const){
 const n=`SM${m}-${z}`;
 rows.push(make(55,`KHK ${n} (1:1)`,'KHK SM','KHK 2023 Steel Miter Gears, PDF стр. 14',`${KHK}miter-gears.pdf#page=14`,{...cyl(m,z,b,id,da),gearMateTeeth:z,gearShaftAngle:90},{module:m,teeth:z,mateTeeth:z,shaftAngle:90,pitchConeAngle:45,pressureAngle:20,pitchDiameter:d,outsideDiameter:da,faceWidth:b,bore:id,hubDiameter:hub,hubWidth:hubW,totalLength:total},`Равнозубая коническая пара под 90°; δ=45°, d=${d}, da=${da}. Ширина вдоль образующей ${b}. Форма ступицы, теоретический размер Gleason и длина заводской детали приведены только для ориентира.`));
}
/** Straight bevel 2:1, manufacturer Gleason profile adjustments not copied.
 * The catalogue outside diameter is reference; simplified standard cone
 * model can produce a different tooth-tip diameter. [m,z,mate,bore,hub,d,da,b,hubW,total].
 */
for(const [m,z,mate,id,hub,d,da,b,hubW,total] of [
 [1.5,40,20,10,38,60,60.88,10,15,25.01],
 [1.5,20,40,8,25,30,33.61,10,14.75,25.54],
 [2,40,20,12,40,80,81.17,15,18,32.37],
 [2,20,40,12,32,40,44.81,15,18,34.16]
] as const){
 const n=`SB${m}-${z}${mate}`,delta=Math.atan(z/mate),approxOutside=d+2*m*Math.cos(delta);
 rows.push(make(55,`KHK ${n} (аналог)`,'KHK SB','KHK 2023 Steel Bevel Gears, PDF стр. 13',`${KHK}bevel-gears.pdf#page=13`,{...cyl(m,z,b,id,approxOutside),gearMateTeeth:mate,gearShaftAngle:90},{module:m,teeth:z,mateTeeth:mate,shaftAngle:90,pitchConeAngle:delta*180/Math.PI,pressureAngle:20,pitchDiameter:d,outsideDiameter:da,faceWidth:b,bore:id,hubDiameter:hub,hubWidth:hubW,totalLength:total},`Размерный аналог Gleason: исходный d=${d}, da=${da}; упрощённый конический зуб модели без распределённого смещения Gleason даёт расчётный da≈${approxOutside.toFixed(2)} мм. Не заявляется совместимость с заводской парой.`));
}
export const gearPresets:GearPreset[]=rows;
/** Group exactly the presets implemented above. A module option only offers
 * the teeth that actually occur in this dimensional series and selected
 * profile; it is not a universal GOST-mandated tooth-count interval.
 */
export type GearSeries={kind:number;name:string;module:number;moduleMode:number;teeth:number[];presets:string[];source:string;url:string};
const buckets=new Map<string,GearSeries>();
for(const row of gearPresets){
 const {gearModule:module,gearModuleMode:moduleMode,gearTeeth:z}=row.params;
 const key=[row.kind,row.series,module,moduleMode].join('|');
 if(!buckets.has(key))buckets.set(key,{kind:row.kind,name:row.series,module,moduleMode,teeth:[],presets:[],source:row.source,url:row.url});
 const group=buckets.get(key)!;if(!group.teeth.includes(z))group.teeth.push(z);group.presets.push(row.name);
}
export const gearSeries:GearSeries[]=[...buckets.values()].map(q=>({...q,teeth:q.teeth.sort((a,b)=>a-b)}));
/** Verified normal-module standards. ISO/GOST do not prescribe a universal
 * tooth count for a given module: diameter, geometry and pairing determine z.
 * 9563's complete numeric series include sizes beyond practical desktop FDM.
 */
export const gearModuleStandards={
 source:'ГОСТ 9563-60, таблица нормальных модулей (для прямозубых конических — внешний окружной делительный модуль)',
 url:'https://protect.gost.ru/gost/details/899785af-144a-4c06-ac60-c90b790b3381',
 fullText:'https://files.stroyinf.ru/Data/273/27366.pdf',
 preferred:[.05,.06,.08,.1,.12,.15,.2,.25,.3,.4,.5,.6,.8,1,1.25,1.5,2,2.5,3,4,5,6,8,10,12,16,20,25,32,40,50,60,80,100],
 secondary:[.055,.07,.09,.11,.14,.18,.22,.28,.35,.45,.55,.7,.9,1.125,1.375,1.75,2.25,2.75,3.5,4.5,5.5,7,9,11,14,18,22,28,36,45,55,70,90],
 basicRack:{source:'ГОСТ 13755-2015 (ISO 53:1998), таблица 2, исходный контур',url:'https://protect.gost.ru/gost/details/d46b7865-aedd-4ed8-9147-24024e35f962',fullText:'https://files.stroyinf.ru/Data/611/61113.pdf',minModule:1,pressureAngle:20,addendumFactor:1,dedendumFactor:1.25,clearanceFactor:.25,rackFilletFactor:.38},
 miniature:{source:'ГОСТ 9587-81, исходный контур мелкомодульных зубчатых передач: 0,1≤m<1',url:'https://protect.gost.ru/gost/details/7e1365b5-337c-4f34-b227-e2d07217de79'},
 helical:{source:'ГОСТ 16531-83, геометрия и обозначения цилиндрических передач. ГОСТ 1643-81 охватывает в т.ч. шевронные передачи, допуски; не заявлять степень точности печати.',url:'https://protect.gost.ru/gost/details/b63e99cd-e223-43e4-9804-d00e58836de3',toleranceURL:'https://protect.gost.ru/gost/details/3554c807-318d-49a3-bede-677d81354c5f'},
 bevel:{source:'ГОСТ 9563-60: внешний окружной делительный модуль прямозубых конических колёс; за геометрию заводского Gleason отвечают его профильные коррекции, не заменять их формулой цилиндрической шестерни.'},
};
