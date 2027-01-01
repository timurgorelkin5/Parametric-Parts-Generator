import type {Preset} from '../catalog.ts';
import type {Params} from '../model.ts';

/* Checked dimensional tables, not copies of standards. Only selected combinations
 * of diameter/pitch/length actually tabulated by the source are exposed. A CAD
 * reconstruction uses nominal or identified limiting dimensions, not class-of-fit
 * allowances, certified strength, mechanical testing or proprietary gauge contours.
 * mm throughout: headed L = under-head; countersunk L = overall in source, so
 * patch.fastenerL = source length - modeled head height. */
export const fastenerCatalog:Preset[]=[];
const common='Размерная CAD-модель для печати и примерки; не сертифицированный крепёж. Допуски, прочность, момент затяжки, технологические радиусы и калибровка привода не воспроизводятся.';
const old='Историческая размерная таблица; применимость этой редакции стандарта к новым изделиям следует проверить в Росстандарте.';
const tab='Размеры по таблице 1; длина из ряда таблицы стандарта.';
const m=(d:number,L:number)=>`M${d} × ${L}`;
const body=(d:number,L:number,P:number,T=0):Partial<Params>=>({fastenerD:d,fastenerL:L,fastenerPitch:P,fastenerDepth:0,fastenerThreadL:T,fastenerGripD:0,fastenerThreadType:0,fastenerLeft:false,fastenerTipStyle:1,fastenerTipLength:0,fastenerTipDiameter:0,fastenerTipRecess:0,fastenerChamfer:Math.min(.10,P*.12),clearance:0,outerOffset:0,shrink:0});
const head=(shape:number,D:number,H:number,c=0):Partial<Params>=>({fastenerHeadShape:shape,fastenerHeadD:D,fastenerHeadH:H,fastenerHeadSides:6,fastenerHeadAngle:0,fastenerHeadFlangeD:0,fastenerHeadFlangeH:0,fastenerHeadChamfer:c,fastenerCountersinkAngle:90,fastenerKnurls:24,fastenerKnurlDepth:0});
const drive=(type:number,W=0,t=0,B=0):Partial<Params>=>({fastenerDrive:type,fastenerDriveWidth:W,fastenerDriveDepth:t,fastenerDriveSlotWidth:B,fastenerDriveAngle:0,fastenerDriveClearance:0,fastenerDrivePinD:0,fastenerDriveSplines:12});
const add=(kind:number,name:string,source:string,url:string,patch:Partial<Params>,note:string)=>fastenerCatalog.push({kind,name,source,url,patch,note:`${note} ${common}`});
const set=(d:number,L:number,P:number,type:number,tipD=0,tipL=0,recess=0):Partial<Params>=>({...body(d,L,P),...head(3,0,0),fastenerTipStyle:type,fastenerTipDiameter:tipD,fastenerTipLength:tipL,fastenerTipRecess:recess,fastenerChamfer:Math.min(.04,.06*P)});
const capRows=[[3,.5,12,5.5,3,2.5,1.3,18],[4,.7,16,7,4,3,2,20],[5,.8,20,8.5,5,4,2.5,22],[6,1,20,10,6,5,3,24],[8,1.25,25,13,8,6,4,28],[10,1.5,30,16,10,8,5,32],[12,1.75,35,18,12,10,6,36]];
// Cylindrical cap, s is across flats, t is min tool penetration. Böllhoff
// DIN912 dimensional table corroborates ISO 4762 d/P/dk/k/s/t/b.
for(const [d,P,L,D,H,S,t,b] of capRows){
 add(56,`${m(d,L)} · цилиндрическая / HEX`,'ГОСТ Р ИСО 4762-2012 / ISO 4762','https://files.stroyinf.ru/Data2/1/4293777/4293777973.pdf#page=7',{...body(d,L,P,Math.min(L,b)),...head(3,D,H,Math.min(.15,d*.025)),...drive(2,S,t)},`${tab} dₖ/k — номинальные верхние размеры, s — номинал, t — минимум. Росстандарт: https://protect.gost.ru/gost/details/8b9ac7c2-f4a8-4d12-8bd8-12cc2919db9f`);
 if([4,6,8].includes(d))add(56,`${m(d,L)} · цилиндрическая / HEX (истор.)`,'ГОСТ 11738-84','https://www.spec-metiz.ru/upload/iblock/0e5/ti0obkmtj5q6w1wzo660nal66wzuppl9.pdf#page=4',{...body(d,L,P,Math.min(L,b)),...head(3,D,H,Math.min(.15,d*.025)),...drive(2,S,t)},`d/P/D/k/S/t/b и длина по таблицам 1–2. ${old} https://protect.gost.ru/gost/details/3d500900-643a-40f6-83a7-142a0b1cc095`);
}
// Slotted cheese head, n minimum clearance width/t minimum depth, actual allowed L.
for(const [d,P,L,D,H,n,t] of [[2,.4,8,3.8,1.4,.56,.6],[2.5,.45,10,4.5,1.8,.66,.7],[3,.5,10,5.5,2,.86,.85],[4,.7,12,7,2.6,1.26,1.1],[5,.8,20,8.5,3.3,1.26,1.3],[6,1,20,10,3.9,1.66,1.6],[8,1.25,25,13,5,2.06,2]])
 add(56,`${m(d,L)} · цилиндрическая / шлиц`,'ГОСТ Р ИСО 1207-2013 / ISO 1207','https://krepcom.ru/upload/iblock/c33/xiea22c30luqcslzg921rtim6j69wvbo/GOST_R_ISO_1207-2013.pdf#page=5',{...body(d,L,P),fastenerTipStyle:0,fastenerChamfer:0,...head(3,D,H),...drive(1,D+.04,t,n)},`${tab} dk/k — номинал; n/t — минимальные. Сквозной через края головки прямой шлиц. Конус боковой стенки и галтелей не копируется, конец RL. https://protect.gost.ru/gost/details/6f04eadd-b393-4f1f-8dde-b2a16868fcc1`);
for(const [d,P,L,D,H,n,t] of [[3,.5,10,5.5,2,.86,.9],[4,.7,12,7,2.6,1.06,1.2],[5,.8,16,8.5,3.3,1.26,1.5],[6,1,16,10,3.9,1.66,1.8],[8,1.25,20,13,5,2.06,2.3]])
 add(56,`${m(d,L)} · цилиндрическая / шлиц (истор.)`,'ГОСТ 1491-80 / ГОСТ 24669-81','https://files.stroyinf.ru/Data/28/2847.pdf#page=1',{...body(d,L,P),...head(3,D,H),...drive(1,D+.04,t,n)},`d/P/D/k/L по таблицам 1–2 ГОСТ 1491, ширина и глубина прямого шлица — минимальные по ГОСТ 24669-81: https://meganorm.ru/Data1/27/27055/index.htm. ${old}`);
// Pan head H/Z drive; source's gauge penetration is represented as CAD recess
// depth, not an ISO4757 punch. Secondary arm width uses geometric auto.
for(const [d,P,L,D,H,mH,tH,mZ,tZ] of [[3,.5,10,5.6,2.4,3,1.4,2.8,1.5],[4,.7,12,8,3.1,4.4,1.9,4.3,1.89],[5,.8,16,9.5,3.7,4.9,2.4,4.7,2.29],[6,1,20,12,4.6,6.9,3.1,6.7,3.03],[8,1.25,25,16,6,9,4,8.8,4.05]]){
 for(const [type,span,t] of [[3,mH,tH],[4,mZ,tZ]])add(56,`${m(d,L)} · скруглённая / ${type===3?'H':'Z'}`,'ГОСТ Р ИСО 7045-2013 / ISO 7045','https://krepcom.ru/upload/iblock/a6b/lkoy0ile8ahdob63rivngn0b8fn86v13/GOST_R_ISO_7045-2013.pdf#page=5',{...body(d,L,P),fastenerTipStyle:0,...head(5,D,H),...drive(type,span,t)},`${tab} dₖ,k,m; минимальная табличная глубина шлица. Углубление стиля ${type===3?'H (Phillips)':'Z (Pozidriv)'}, приближённая форма и ширина луча. https://protect.gost.ru/gost/details/e7f172b9-26f2-447a-8499-5b3505707fa5`);
}
for(const [d,P,L,D,H,n,t] of [[3,.5,10,5.5,2.1,.86,1],[4,.7,12,7,2.8,1.06,1.6],[5,.8,16,8.5,3.5,1.26,2.1],[6,1,16,10,4.2,1.66,2.3]])
 add(56,`${m(d,L)} · полукруглая / шлиц (истор.)`,'ГОСТ 17473-80 / ГОСТ 24669-81','https://files.stroyinf.ru/Data2/1/4294835/4294835289.htm',{...body(d,L,P),...head(4,D,H),...drive(1,D+.04,t,n)},`D/k/L по ГОСТ 17473; n/t по ГОСТ 24669-81 (https://meganorm.ru/Data1/27/27055/index.htm). Форма купола приближённая. ${old}`);
// Hexalobular internal drive: exact A from product standard, B from the ISO
// 10664:2014 dimensional reference table. Older product tables give T45 A=7.95.
const sixTab='Размер A и минимум t по таблице 1, B по ISO 10664:2014 (https://cdn.standards.iteh.ai/samples/63207/b0c723df4cff4b6290d6d6fd8938e84c/ISO-10664-2014.pdf#page=6). Шесть лепестков построены сопряжёнными дугами; без гарантии посадки калибра.';
for(const [d,P,L,D,H,tx,A,B,t] of [[3,.5,12,5.5,3,10,2.8,2.05,1.01],[4,.7,16,7,4,20,3.95,2.85,1.42],[5,.8,20,8.5,5,25,4.5,3.25,1.65],[6,1,20,10,6,30,5.6,4.05,2.02],[8,1.25,25,13,8,45,7.95,5.64,2.92]])
 add(56,`${m(d,L)} · цилиндрическая / T${tx}`,'ГОСТ ISO 14579-2015 / ISO 14579','https://files.stroyinf.ru/Data/619/61999.pdf#page=7',{...body(d,L,P),...head(3,D,H),...drive(5,A,t,B)},`${tab} ${sixTab}`);
for(const [d,P,L,D,H,tx,A,B,t] of [[3,.5,10,5.6,2.4,10,2.8,2.05,1.01],[4,.7,12,8,3.1,20,3.95,2.85,1.27],[5,.8,16,9.5,3.7,25,4.5,3.25,1.52],[6,1,20,12,4.6,30,5.6,4.05,2.02],[8,1.25,25,16,6,45,7.95,5.64,2.79]])
 add(56,`${m(d,L)} · скруглённая / T${tx}`,'ГОСТ ISO 14583-2015 / ISO 14583','https://files.stroyinf.ru/Data/619/61997.pdf#page=7',{...body(d,L,P),...head(5,D,H),...drive(5,A,t,B)},`${tab} ${sixTab} Форма купола приближённая.`);
// Countersunk dimensions: use theoretical upper dk and k, relation to 90° cone
// and length L. Rounding D and k can yield tiny mismatch; source pairs are kept.
for(const [d,P,L,D,H,S,t] of [[3,.5,12,6.72,1.86,2,1.1],[4,.7,16,8.96,2.48,2.5,1.4],[5,.8,20,11.2,3.1,3,1.75],[6,1,25,13.44,3.72,4,2.2],[8,1.25,30,17.92,4.96,5,2.9],[10,1.5,40,22.4,6.2,6,3.5]])
 add(56,`${m(d,L)} · потайная 90° / HEX`,'ГОСТ Р ИСО 10642-2012 / ISO 10642 · Böllhoff','https://eshop.boellhoff.de/out/media/pdf/ISO_10642_Stahl_10.9___en.pdf',{...body(d,L-H,P),...head(6,D,H),...drive(2,S,t)},`Таблица производителя: предельные теоретический dₖ и k, номинал s, минимум t, конкретная длина. ${L} мм — общая длина; стержень ${Number((L-H).toFixed(4))} мм. https://protect.gost.ru/gost/details/6466d774-2445-4623-955e-850546c1579c`);
for(const [d,P,L,D,H,n,t] of [[3,.5,10,5.6,1.65,.86,.6],[4,.7,12,7.4,2.2,1.06,.8],[5,.8,16,9.2,2.5,1.26,1],[6,1,20,11,3,1.66,1.2],[8,1.25,25,14.5,4,2.06,1.6]])
 add(56,`${m(d,L)} · потайная / шлиц (истор.)`,'ГОСТ 17475-80 / ГОСТ 24669-81','https://files.stroyinf.ru/Data2/1/4294835/4294835287.htm',{...body(d,L-H,P),...head(6,D,H),...drive(1,D+.04,t,n)},`Таблицы D/k/L и минимальные размеры шлица по ГОСТ 24669-81 (https://meganorm.ru/Data1/27/27055/index.htm). L общая; CAD-переход конуса к стержню упрощён. ${old}`);
// Hexagon bolts: AF s, k nominal, b nominal thread length; no implied proof load.
for(const [d,P,L,S,H,b] of [[6,1,30,10,4,18],[8,1.25,40,13,5.3,22],[10,1.5,50,16,6.4,26],[12,1.75,60,18,7.5,30]]){
 add(58,`${m(d,L)} · шестигранная / неполная резьба`,'ГОСТ Р ИСО 4014-2013 / ISO 4014','https://docs.cntd.ru/document/1200105611',{...body(d,L,P,b),...head(0,S,H,.15),...drive(0)},`Размер s/k, резьбовая длина b=2d+6 для диапазона l≤125 мм. Гладкая часть до головки. https://protect.gost.ru/gost/details/7396e35a-87a2-4930-9477-7ecdaade8347`);
 if(d!==10)add(58,`${m(d,L)} · шестигранная / неполная резьба (истор.)`,'ГОСТ 7798-70','https://krepcom.ru/upload/iblock/d7e/gost-7798-70.pdf#page=2',{...body(d,L,P,b),...head(0,S,H,.15),...drive(0)},`Исполнение 1 без отверстий. Таблицы 1–2 (d/s/k/l/b). ${old}`);
}
for(const [d,P,L,S,H] of [[4,.7,12,7,2.8],[5,.8,16,8,3.5],[6,1,20,10,4],[8,1.25,25,13,5.3],[10,1.5,30,16,6.4],[12,1.75,40,18,7.5]])
 add(58,`${m(d,L)} · шестигранная / полная резьба`,'ГОСТ Р ИСО 4017-2013 / ISO 4017 · Böllhoff','https://eshop-tr.boellhoff.com/out/media/pdf/ISO_4017_Stahl_8.8_zdpb1___en.pdf',{...body(d,L,P),...head(0,S,H,.15),...drive(0)},`s/k по размерной таблице и длина из ассортимента производителя; резьба до головки (сбег упрощён). https://protect.gost.ru/gost/details/801880e6-8b85-4949-bfee-4fba1da91093`);
for(const [d,P,L,S,H,F,c,b] of [[5,.8,20,7,5.6,11.4,1,0],[6,1,25,8,6.8,13.6,1.1,0],[8,1.25,30,10,8.5,17,1.2,0],[10,1.5,40,13,9.7,20.8,1.5,26],[12,1.75,45,15,11.9,24.7,1.8,30]])
 add(58,`${m(d,L)} · уменьшенный HEX с фланцем`,'ГОСТ ISO 4162-2014 / ISO 4162','https://files.stroyinf.ru/Data/605/60528.pdf#page=7',{...body(d,L,P,b),...head(8,S,H,.12),fastenerHeadFlangeD:F,fastenerHeadFlangeH:c,...drive(0)},`Таблица 1 (s,k,dc — верхние пределы; c — минимальная толщина, L/b — допустимые). Тип F, плоский цилиндрический фланец вместо нормативного скоса и галтели. https://protect.gost.ru/gost/details/5a44bc17-5bc8-46e9-b79d-276367d9f7c3`);
// Headless set screws: actual selected lengths below shaded short region of
// the table, so t is long minimum. dp/dt/dz are maxima. Geometry derives the
// ideal axial length from tabulated diameter and specified angle, not a quoted
// additional table field. Nominal s, not gauge tolerance.
for(const [d,P,L,S,t,dp] of [[3,.5,8,1.5,2,2],[4,.7,10,2,2.5,2.5],[5,.8,12,2.5,3,3.5],[6,1,12,3,3.5,4],[8,1.25,16,4,5,5.5]])
 add(57,`${m(d,L)} · плоский конец / HEX`,'ГОСТ Р ИСО 4026-2013 / ISO 4026','https://titrit.ru/docs/gost-ost/4026-2013.pdf#page=5',{...set(d,L,P,1,dp,(d-dp)/2),...drive(2,S,t)},`Таблица 1, dp max, s ном., t min для выбранной длины. Усечённый плоский конец с номинальным переходом 45°; высота перехода расчётная. https://protect.gost.ru/gost/details/d56ecd57-8d51-42ca-a128-16dedd6dccce`);
for(const [d,P,L,S,t,dt] of [[3,.5,8,1.5,2,.75],[4,.7,10,2,2.5,1],[5,.8,12,2.5,3,1.25],[6,1,12,3,3.5,1.5],[8,1.25,16,4,5,2]])
 add(57,`${m(d,L)} · конический конец / HEX`,'ГОСТ Р ИСО 4027-2013 / ISO 4027','https://files.stroyinf.ru/Data2/1/4293773/4293773953.pdf#page=5',{...set(d,L,P,2,dt,(d-dt)/2),...drive(2,S,t)},`Таблица 1 и рисунок 1, dt max и s ном., t min для длинной серии. Угол конца 90°, его осевая длина расчётная по d/dt; геометрия усечённого конуса. https://protect.gost.ru/gost/details/0fab9c4b-b2fe-47db-8ed6-1da3c98de013`);
for(const [d,P,L,S,t,dp,z] of [[3,.5,8,1.5,2,2,1.5],[4,.7,10,2,2.5,2.5,2],[5,.8,12,2.5,3,3.5,2.5],[6,1,16,3,3.5,4,3],[8,1.25,20,4,5,5.5,4]])
 add(57,`${m(d,L)} · цилиндрический конец / HEX`,'ГОСТ Р ИСО 4028-2013 / ISO 4028','https://files.stroyinf.ru/Data2/1/4293773/4293773952.pdf#page=5',{...set(d,L,P,4,dp,z),...drive(2,S,t)},`Таблица 1: dp max, z min длинного цилиндрического конца, s ном., t min для выбранной длины. https://protect.gost.ru/gost/details/ed4e45ae-01e7-4aed-8ffa-9d3c61d9a1ce`);
for(const [d,P,L,S,t,dz] of [[3,.5,8,1.5,2,1.4],[4,.7,10,2,2.5,2],[5,.8,12,2.5,3,2.5],[6,1,12,3,3.5,3],[8,1.25,16,4,5,5]])
 add(57,`${m(d,L)} · чашечный конец / HEX`,'ГОСТ Р ИСО 4029-2013 / ISO 4029','https://krepcom.ru/upload/iblock/0d1/qe2fru2bwlok98p02vsn3urx3a2d3jeo/GOST_R_ISO_4029-2013.pdf#page=5',{...set(d,L,P,3,dz,0,dz/(2*Math.tan(Math.PI/3))),...drive(2,S,t)},`Таблица 1: dz max входное отверстие, s ном., t min для выбранной длины. Глубина чашки рассчитана как идеальный конус 120°, не самостоятельный нормативный размер.`);
// Slotted dog and cup points, GOST 1478/1479. n,t chosen within published limits.
for(const [d,P,L,dp,z,n,t,dz] of [[4,.7,10,2.5,2,.73,1.27,2],[5,.8,12,3.5,2.5,.93,1.455,2.5],[6,1,16,4,3,1.13,1.8,3]]){
 add(57,`${m(d,L)} · цилиндрический конец / шлиц`,'ГОСТ 1478-93','https://files.stroyinf.ru/Data2/1/4294836/4294836966.pdf#page=4',{...set(d,L,P,4,dp,z),...drive(1,d+.04,t,n)},`dp max, z min, n/t середины допустимых интервалов. Длина из таблицы; шлиц сквозь торец. https://protect.gost.ru/gost/details/4e7fc5e1-150c-4696-9187-e70823c79670`);
 add(57,`${m(d,L)} · чашечный конец / шлиц`,'ГОСТ 1479-93','https://files.stroyinf.ru/Data2/1/4294836/4294836959.pdf#page=4',{...set(d,L,P,3,dz,0,dz/(2*Math.tan(Math.PI/3))),...drive(1,d+.04,t,n)},`dz max, n/t середины допустимых интервалов, глубина идеальной лунки 120° расчётная. https://protect.gost.ru/gost/details/4d038df8-d560-43f3-bd23-b81dffad59d3`);
}
// Square-headed setting screws must keep their actual head, not be conflated
// with a headless set screw. GOST 12414-94 is the historical cross-reference.
for(const [d,P,L,S,H,dp,z,dz] of [[6,1,20,7,6,4,3,3],[8,1.25,25,8,7,5.5,4,5],[10,1.5,25,10,8,7,5,6],[12,1.75,30,12,10,8.5,6,7]]){
 const pt='Концы по исторической ссылке ГОСТ 12414-94: https://files.stroyinf.ru/Data2/1/4294838/4294838625.pdf#page=3. Размер S под ключ и k по таблице; угловые срезы и радиусы упрощены.';
 add(58,`${m(d,L)} · квадратная / цапфа`,'ГОСТ 1482-84','https://krepcom.ru/upload/iblock/e5a/1482-84.pdf',{...set(d,L,P,4,dp,z),...head(1,S,H),...drive(0)},`${pt} dp,z2 длинной цапфы. https://protect.gost.ru/gost/details/c57a8ae3-cf53-49ff-9109-40417bd5c5c0`);
 add(58,`${m(d,L)} · квадратная / лунка`,'ГОСТ 1485-84','https://istock.info/api/files/standard-documents/fe64d2d7-54be-4bdb-8a02-4ff4ebb2cff5/%D0%93%D0%9E%D0%A1%D0%A2%201485-84.pdf',{...set(d,L,P,3,dz,0,dz/(2*Math.tan(Math.PI/3))),...head(1,S,H),...drive(0)},`${pt} dz по таблице конца, глубина лунки идеального конуса 120° расчётная. https://protect.gost.ru/gost/details/acd285a2-da83-4ed5-ba72-ca5652063e13`);
}
// Manufactured bi-hex head reference. ARP specifies wrench size, overall head
// height and collar diameter; integrated collar not yet modeled by head type11.
// This and other incomplete/combined forms are not selectable presets.
export type FastenerReference={name:string;source:string;url:string;note:string};
export const fastenerReferenceOnly:FastenerReference[]=[
 {name:'Головка 12-point с фланцем M8×1.25×40',source:'ARP 771-1005',url:'https://arp-bolts.com/kit/771-1005',note:'Фактические резьбовая часть 22, гладкая 18, ключ 10, головка h7.4, фланец Ø15. Это би-шестигранник, не правильный двенадцатиугольник. Комбинация головки и фланца не воспроизводится текущей формой 11.'},
 {name:'Пятиугольная наружная головка',source:'CNC Parts Manufacture · Pentagon bolts',url:'https://cncpartsmanufacture.com/products/pentagon-bolts/',note:'Реальная номенклатура M8–M20, точных размеров головки в источнике нет. В ручной модели можно задать правильный пятиугольник, не присваивая ГОСТ.'},
 {name:'Трёхгранная головка с фланцем M8×30',source:'Accu STHS-M8-30-A2',url:'https://www.accu.co.uk/tri-head-security-machine-screw/618823-STHS-M8-30-A2',note:'Реальная головка с фланцем; составная форма и нормативный контур не воспроизводятся одним ручным многоугольником.'},
 {name:'Button / шестигранник со штифтом M2.5×12',source:'Fastenright',url:'https://www.fastenright.com/product/pin-hex-button-security-machine-screw-a2-stainless-steel-12mmm2-5',note:'P0.45, dk4.6, k1.5, s1.5. Глубина и диаметр штифта не опубликованы; редактируемая ручная геометрия, не точная копия.'},
 {name:'Головка с двумя отверстиями M5×12',source:'Fastenright',url:'https://www.fastenright.com/product/2-hole-mush-head-security-machine-screw-12mmm5',note:'P0.8, D max13.55, k max3.30. Отсутствуют диаметр, расстояние и глубина отверстий.'},
 {name:'Button / T20 со штифтом M4×10',source:'Fastenright',url:'https://www.fastenright.com/product/m4-x-10mm-6-lobe-pin-tx-button-security-machine-screw',note:'P0.7, dk7.6, k2.2. Не опубликованы глубина гнезда и диаметр штифта.'},
 {name:'Пятилепестковое гнездо со штифтом M5×10',source:'Fastenright',url:'https://www.fastenright.com/product/5-lobe-pin-button-security-screws-a4-70-stainless-steel-10mmm5',note:'P0.8, dk9.3, k2.6. Это не шестилепестковый профиль ISO 10664; точные размеры углубления отсутствуют.'},
 {name:'Square drive SQ2 (#8/#10)',source:'Aspen Fasteners · square drive spec',url:'https://www.aspenfasteners.com/content/pdf/square_drive_specification.pdf#page=2',note:'Номинальная группа #8/#10 SQ2: AF2.8194–2.8600 мм, глубина 3.0226–3.556 мм. Нет полной привязанной таблицы головки выбранного артикула.'},
 {name:'Внутренний XZN 12-point',source:'DIN 34824:2020',url:'https://www.dinmedia.de/en/standard/din-34824/324265342',note:'Стандарт реального многозубого гнезда. Полные размеры недоступны; ручное гнездо — приближённый контур.'},
 {name:'Смещённый крестообразный привод',source:'Phillips Screw Company TORQ-SET',url:'https://www.phillips-screw.com/drive_systems/torq-set/',note:'Документированный фирменный профиль, без открытых полных размеров. Не эквивалент H или Z.'},
 {name:'Трёхлопастный привод',source:'Phillips Screw Company TRI-WING',url:'https://www.phillips-screw.com/drive_systems/tri-wing/',note:'Фирменная система привода; ручная форма 11 по стилю, не калибр или лицензированное точное воспроизведение.'},
 {name:'Установочный квадрат с буртиком',source:'ГОСТ 1488-84',url:'https://protect.gost.ru/gost/details/42223cbb-3d47-447e-8ab6-07e8a16daeff',note:'M5–M20. Квадратная головка с буртиком не совпадает с простой квадратной головкой или фланцевым шестигранником.'}
];
// Additional manufacturers' own dimensional tables. DIN653 is the flat type,
// unlike DIN464 high shoulders. GN431 fixes external span/H only; internal
// split parts and exact tab/core slopes are not copied.
for(const [d,P,L,D,H,S,t] of [[3,.5,10,5.7,1.65,2,1.04],[4,.7,12,7.6,2.2,2.5,1.3],[5,.8,16,9.5,2.75,3,1.56],[6,1,20,10.5,3.3,4,2.08]])
 add(56,`${m(d,L)} · полукруглая / HEX`,'ГОСТ ISO 7380-1-2014 / ISO 7380-1 · Böllhoff','https://eshop.boellhoff.de/out/media/pdf/ISO_7380-1_Stahl_10.9_Innensechskant___de.pdf',{...body(d,L,P),...head(4,D,H),...drive(2,S,t)},`d/P/dk/k/s/t из таблицы производителя, конкретная длина в матрице. Размеры dk/k max, s ном., t min. Купол упрощён. https://protect.gost.ru/gost/details/32519d19-e704-47bb-90d5-521fcb4bcc6a`);
for(const [d,P,L,D,k,f,n,t] of [[3,.5,10,5.5,1.65,.7,.86,1.2],[4,.7,12,8.4,2.7,1,1.26,1.6],[5,.8,16,9.3,2.7,1.2,1.26,2],[6,1,20,11.3,3.3,1.4,1.66,2.4]])
 add(56,`${m(d,L)} · полупотайная / шлиц`,'ГОСТ Р ИСО 2010-2013 / ISO 2010','https://krepcom.ru/upload/iblock/a95/8ig0q8xukkje7o7nqreaw61bi7u9jutp/GOST_R_ISO_2010-2013.pdf#page=5',{...body(d,L-k,P),fastenerTipStyle:0,...head(7,D,k+f),...drive(1,D+.04,t,n)},`${tab} Номинальный действительный dk, k и справочная высота выпуклости f. По рисунку 1 длина ${L} мм не включает купол f=${f} мм: стержень L-k, полная высота L+f. Радиус купола и переход под головкой упрощены; n/t минимальные. https://protect.gost.ru/gost/details/87766165-1439-4d49-a705-1e7d9d903515`);
for(const [d,P,L,D,H] of [[3,.5,10,12,2.5],[4,.7,12,16,3.5],[5,.8,16,20,4],[6,1,20,24,5],[8,1.25,25,30,6]])
 add(56,`DIN 653-${m(d,L)} · накатанная плоская`,'DIN 653 · Ganter','https://www.ganternorm.com/en/products/product-family/Stainless-Steel-Quality-Class-1/DIN-653-Knurled-Screws-Stainless-Steel-Flat-Type',{...body(d,L,P),...head(9,D,H),fastenerKnurls:Math.round(D*1.5),fastenerKnurlDepth:.3,...drive(0)},`Фактические варианты d, l, d₂, k по изготовителю Ganter. Шаг крупной метрической резьбы по ISO 261; число/глубина зубьев накатки выбраны для CAD и настраиваются (не табличные размеры).`);
for(const [d,P,L,D,H,core,b] of [[6,1,16,25,10,8,8],[6,1,20,30,12,10,10],[8,1.25,20,36,14.5,12,12],[10,1.5,30,36,14.5,12,12]])
 add(56,`GN 431-${D}-${m(d,L)} · барашек`,'Ganter GN 431','https://www.ganternorm.com/en/products/product-family/Stainless-Steel/GN-431-Wing-screws-Stainless-Steel',{...body(d,L,P),...head(10,D,H),...drive(0)},`Артикул из таблицы изготовителя. d₁=${D} (размах), d₂=M${d}, l=${L}, h=${H}; d₃=${core} и b=${b} справочно. Модель двух крыльев воспроизводит внешний размах и высоту, пропорции ступицы и толщины приближённые, общий цельный стержень вместо составного металлического изделия.`);
fastenerReferenceOnly.push({name:'Потайная головка с глубоким H/Z шлицем',source:'ГОСТ Р ИСО 7046-1-2013',url:'https://files.stroyinf.ru/Data/556/55671.pdf#page=5',note:'Таблица проверена. Некоторые минимальные глубины H/Z равны или превышают k головки (например M3 H=1.7 против k=1.65). Текущий генератор сохраняет материал под приводом внутри головки; стандарт требует иной общей геометрии углубления.'},{name:'Полукруглая головка с буртом и HEX',source:'ГОСТ ISO 7380-2-2014',url:'https://protect.gost.ru/gost/details/6b7525b5-e232-4cc1-b998-b51bf1c32767',note:'Комбинированная круглая головка с отдельным буртом; текущая головка 8 — фланцевый шестигранник, не эта форма.'});
