// Parametric Parts Generator 1.3.0 — separate OpenSCAD parametric edition.
// Independent 56-profile CSG implementation: original 1.2.0 forms + six 1.3.0 gear forms.
// 60 manufacturer dimensional references; independently editable; no industrial certification.
// Dimensions and constructions are editable; geometry/byte parity with desktop is not claimed.
// Threads and several machining details are simplified; MakerWorld online rendering is unverified.
// Units mm. -999 means use selected profile default. Nonapplicable settings are ignored.
// Not certified for safety-critical, pressure, braking, electrical or loaded uses.
/* [Profile] */
Profile = 0; // [0:Sleeve bushing, 1:Flanged bushing, 2:Spacer, 3:Stepped adapter, 4:Conical reducer, 5:Hose barb, 6:Threaded coupling, 7:Threaded reducer, 8:Eccentric bushing, 9:Split shaft collar, 10:Bolted flange, 11:Spline bushing, 12:Pipe elbow, 13:Tee connector, 14:Taper adapter sleeve, 15:Snap bushing, 16:Threaded standoff, 17:Keyed bushing, 18:Spherical bushing, 19:Ribbed tube plug, 20:Threaded tube insert, 21:Elliptical cap, 22:Four-way cross, 23:Y connector, 24:D-bore bushing, 25:Jaw coupling, 26:Rectangular-to-round duct, 27:Double threaded nipple, 28:Reducing female coupling, 29:Threaded cap, 30:Threaded plug, 31:Eccentric pipe reducer, 32:Double hose barb reducer, 33:Bulkhead barb union, 34:Two-bolt shaft support, 35:Split cable gland, 36:Star knob, 37:Cable tie saddle, 38:P-clip, 39:Hinge, 40:Bench dog, 41:T-slot nut, 42:Pull handle, 43:Angle gusset, 44:DIN rail adapter, 45:Leveling foot, 46:T5 timing pulley, 47:Guide roller, 48:Spoked handwheel, 49:Ball catch housing, 50:Spur gear, 51:Helical gear, 52:Herringbone gear, 53:Internal ring gear, 54:Rack, 55:Straight bevel gear]
Quality = 48; // [24:Preview, 48:Standard, 72:Fine, 96:Very fine]

/* [General dimensions] */
// Inner diameter (mm) (-999 auto)
id = -999;
// Outer diameter (mm) (-999 auto)
od = -999;
// Axial height (mm) (-999 auto)
height = -999;
// id2 (-999 auto)
id2 = -999;
// od2 (-999 auto)
od2 = -999;
// step (-999 auto)
step = -999;
// lead (-999 auto)
lead = -999;
// flange (-999 auto)
flange = -999;
// flange H (-999 auto)
flangeH = -999;
// rect Width (-999 auto)
rectWidth = -999;
// rect Length (-999 auto)
rectLength = -999;
// corner Radius (-999 auto)
cornerRadius = -999;
// grip (-999 auto)
grip = -999;
// 0 Round, 1 polygon grip (-999 auto)
gripHex = -999;

/* [Finish and fitting] */
// ch (-999 auto)
ch = -999;
// ich (-999 auto)
ich = -999;
// clearance (-999 auto)
clearance = -999;
// outer Offset (-999 auto)
outerOffset = -999;
// Scale compensation in percent (-999 auto)
shrink = -999;
// Separate nut fitting clearance (diametral) (-999 auto)
nutClearance = -999;

/* [Thread 1 / Internal] */
// thread D (-999 auto)
threadD = -999;
// pitch (-999 auto)
pitch = -999;
// Radial thread depth 1; 0 = formula (-999 auto)
threadDepth = -999;
// Thread form 1; 0 metric, 1 rounded Whitworth (-999 auto)
threadType = -999;
// 0 right-handed, 1 left-handed (-999 auto)
left = -999;
// thread Len (-999 auto)
threadLen = -999;
// inner Thread Len (-999 auto)
innerThreadLen = -999;
// blind Depth (-999 auto)
blindDepth = -999;

/* [Thread 2 / External] */
// thread D2 (-999 auto)
threadD2 = -999;
// pitch2 (-999 auto)
pitch2 = -999;
// Radial thread depth 2; 0 = formula (-999 auto)
threadDepth2 = -999;
// Thread form 2; 0 metric, 1 rounded Whitworth (-999 auto)
threadType2 = -999;
// 0 right-handed, 1 left-handed (-999 auto)
left2 = -999;
// thread Len2 (-999 auto)
threadLen2 = -999;
// male Length (-999 auto)
maleLength = -999;

/* [Pipes and barbs] */
// barb (-999 auto)
barb = -999;
// barbs (-999 auto)
barbs = -999;
// barb H (-999 auto)
barbH = -999;
// barb2 (-999 auto)
barb2 = -999;
// barbs2 (-999 auto)
barbs2 = -999;
// barb H2 (-999 auto)
barbH2 = -999;
// barb Len1 (-999 auto)
barbLen1 = -999;
// barb Len2 (-999 auto)
barbLen2 = -999;
// branch OD (-999 auto)
branchOD = -999;
// branch ID (-999 auto)
branchID = -999;
// branch Length (-999 auto)
branchLength = -999;
// run Length (-999 auto)
runLength = -999;
// branch Angle (-999 auto)
branchAngle = -999;
// angle (-999 auto)
angle = -999;
// bend Radius (-999 auto)
bendRadius = -999;
// eccentricity (-999 auto)
eccentricity = -999;
// tube Wall (-999 auto)
tubeWall = -999;
// 0 round, 1 square (-999 auto)
tubeShape = -999;
// ribs (-999 auto)
ribs = -999;
// rib Height (-999 auto)
ribHeight = -999;
// plug Head (-999 auto)
plugHead = -999;

/* [Bores and mounting] */
// bolt Diameter (-999 auto)
boltDiameter = -999;
// bolt Spacing (-999 auto)
boltSpacing = -999;
// pcd (-999 auto)
pcd = -999;
// holes (-999 auto)
holes = -999;
// Distance between D-flat and opposite bore wall (-999 auto)
flatDistance = -999;
// key Width (-999 auto)
keyWidth = -999;
// key Depth (-999 auto)
keyDepth = -999;
// spline Count (-999 auto)
splineCount = -999;
// spline Width (-999 auto)
splineWidth = -999;
// spline Major (-999 auto)
splineMajor = -999;
// split Gap (-999 auto)
splitGap = -999;
// slot Width (-999 auto)
slotWidth = -999;
// Secondary slot / neck width (-999 auto)
slotWidth2 = -999;
// panel Thickness (-999 auto)
panelThickness = -999;
// snap Height (-999 auto)
snapHeight = -999;
// snap Tabs (-999 auto)
snapTabs = -999;
// clamp Lug (-999 auto)
clampLug = -999;
// tap Depth (-999 auto)
tapDepth = -999;
// nut Across (-999 auto)
nutAcross = -999;
// nut Thickness (-999 auto)
nutThickness = -999;
// 0 circular, 1 square (-999 auto)
mountHoleShape = -999;
// 0 modeled thread, 1 metal nut pocket (-999 auto)
insertMode = -999;
// Part selection; 0 set, 1 A, 2 B, 3 insert/pin, 4 laid out jaw set (-999 auto)
couplingSide = -999;

/* [Fixtures and movement] */
// lobes (-999 auto)
lobes = -999;
// lobe Depth (-999 auto)
lobeDepth = -999;
// strap Width (-999 auto)
strapWidth = -999;
// strap Thickness (-999 auto)
strapThickness = -999;
// tie Width (-999 auto)
tieWidth = -999;
// tie Thickness (-999 auto)
tieThickness = -999;
// pin D (-999 auto)
pinD = -999;
// knuckles (-999 auto)
knuckles = -999;
// hinge Gap (-999 auto)
hingeGap = -999;
// leg Height (-999 auto)
legHeight = -999;
// arm Width (-999 auto)
armWidth = -999;
// arm Thickness (-999 auto)
armThickness = -999;
// mount Offset (-999 auto)
mountOffset = -999;
// tooth Count (-999 auto)
toothCount = -999;
// belt Pitch (-999 auto)
beltPitch = -999;
// belt Width (-999 auto)
beltWidth = -999;
// tooth Depth (-999 auto)
toothDepth = -999;
// groove Width (-999 auto)
grooveWidth = -999;
// groove Depth (-999 auto)
grooveDepth = -999;
// bearing OD (-999 auto)
bearingOD = -999;
// bearing Width (-999 auto)
bearingWidth = -999;
// spoke Count (-999 auto)
spokeCount = -999;
// spoke Width (-999 auto)
spokeWidth = -999;
// rim Thickness (-999 auto)
rimThickness = -999;
// handle Diameter (-999 auto)
handleDiameter = -999;
// handle Length (-999 auto)
handleLength = -999;
// rail Width (-999 auto)
railWidth = -999;
// rail Lip (-999 auto)
railLip = -999;
// ball Diameter (-999 auto)
ballDiameter = -999;
// spring Depth (-999 auto)
springDepth = -999;
// strike Gap (-999 auto)
strikeGap = -999;

/* [Jaw coupling] */
// jaw Count (-999 auto)
jawCount = -999;
// jaw Depth (-999 auto)
jawDepth = -999;
// jaw Gap (-999 auto)
jawGap = -999;
// Hub A: 0 round, 1 D, 2 keyed (-999 auto)
jawBoreA = -999;
// Hub B: 0 round, 1 D, 2 keyed (-999 auto)
jawBoreB = -999;
// D-flat distance for hub A (-999 auto)
jawFlatA = -999;
// jaw Key Width A (-999 auto)
jawKeyWidthA = -999;
// jaw Key Depth A (-999 auto)
jawKeyDepthA = -999;
// jaw Key Width B (-999 auto)
jawKeyWidthB = -999;
// jaw Key Depth B (-999 auto)
jawKeyDepthB = -999;
// jaw Screw Diameter A (-999 auto)
jawScrewDiameterA = -999;
// jaw Screw Diameter B (-999 auto)
jawScrewDiameterB = -999;
// jaw Screw Count A (-999 auto)
jawScrewCountA = -999;
// jaw Screw Count B (-999 auto)
jawScrewCountB = -999;
// jaw Screw Angle A (-999 auto)
jawScrewAngleA = -999;
// jaw Screw Angle B (-999 auto)
jawScrewAngleB = -999;
// jaw Screw Offset A (-999 auto)
jawScrewOffsetA = -999;
// jaw Screw Offset B (-999 auto)
jawScrewOffsetB = -999;
// jaw Screw Pitch A (-999 auto)
jawScrewPitchA = -999;
// jaw Screw Pitch B (-999 auto)
jawScrewPitchB = -999;
// jaw Screw Depth A (-999 auto)
jawScrewDepthA = -999;
// jaw Screw Depth B (-999 auto)
jawScrewDepthB = -999;
// Hub A screw: 0 helical, 1 tap pilot (-999 auto)
jawScrewModeA = -999;
// Hub B screw: 0 helical, 1 tap pilot (-999 auto)
jawScrewModeB = -999;


/* [Gear dimensional references] */
// Select a verified catalog row to override Profile and defaults; any explicit fields below still override it. 0 = manual profile.
GearPreset = 0; // [0:Manual,1:KHK SS1-20, 2:KHK SS1-24, 3:KHK SS1-25, 4:KHK SS1-30, 5:KHK SS1-40, 6:KHK SS1.5-18, 7:KHK SS1.5-20, 8:KHK SS1.5-24, 9:KHK SS1.5-30, 10:KHK SS1.5-40, 11:KHK SS2-18, 12:KHK SS2-20, 13:KHK SS2-25, 14:KHK SS2-30, 15:KHK SS2-42, 16:KHK KHG1.5-20R, 17:KHK KHG1.5-20L, 18:KHK KHG1.5-24R, 19:KHK KHG1.5-30L, 20:KHK KHG1.5-40R, 21:KHK KHG2-20R, 22:KHK KHG2-20L, 23:KHK KHG2-30L, 24:KHK KHG2-40R, 25:KHK SH2-20R, 26:KHK SH2-20L, 27:KHK SH2-30R, 28:KHK SH3-20R, 29:KHK SH3-30L, 30:Protogears mt1 z20 (pair 20 to 20), 31:Protogears mt1.5 z30 (pair 30 to 30), 32:Protogears mt2 z20 (pair 20 to 40), 33:Protogears mt2 z40 (pair 40 to 20), 34:KHK SI0.5-60, 35:KHK SI0.8-60, 36:KHK SI1-60, 37:KHK SI1-80, 38:KHK SI1-100, 39:KHK SI1.5-50, 40:KHK SI1.5-60, 41:KHK SI2-50, 42:KHK SI2-60, 43:KHK SR0.5-100, 44:KHK SR0.8-100, 45:KHK SR1-100, 46:KHK SR1.5-100, 47:KHK SR2-100, 48:KHK SR2.5-100, 49:KHK SR3-100, 50:KHK SM1-20 (1 to 1), 51:KHK SM1.25-20 (1 to 1), 52:KHK SM1.5-20 (1 to 1), 53:KHK SM2-20 (1 to 1), 54:KHK SM1-25 (1 to 1), 55:KHK SM1.5-25 (1 to 1), 56:KHK SM2-30 (1 to 1), 57:KHK SB1.5-4020 (аналог), 58:KHK SB1.5-2040 (аналог), 59:KHK SB2-4020 (аналог), 60:KHK SB2-2040 (аналог)]

/* [Gear tooth geometry] */
// Module mm in selected reference plane (-999 auto)
gearModule = -999;
// Module and pressure plane, 0 normal or 1 transverse (-999 auto)
gearModuleMode = -999;
// External wheel driver: 0 module + teeth or 1 diameter + teeth; internal/rack use module (-999 auto)
gearDimMode = -999;
// Nominal outside diameter; ring: independent outer diameter, 0 auto (-999 auto)
gearOD = -999;
// Number of teeth (-999 auto)
gearTeeth = -999;
// Pressure angle degrees in selected plane (-999 auto)
gearPressure = -999;
// Signed tooth helix degrees (positive and negative hands) (-999 auto)
gearHelix = -999;
// Face width mm (bevel: along cone generator) (-999 auto)
gearWidth = -999;
// Profile shift coefficient x (-999 auto)
gearShift = -999;
// Normal tooth thickness reduction mm (individual gear) (-999 auto)
gearBacklash = -999;
// Radial clearance mm (if dedendum coefficient is zero) (-999 auto)
gearClearance = -999;
// Addendum factor (-999 auto)
gearAddendum = -999;
// Dedendum factor (0: addendum + clearance) (-999 auto)
gearDedendum = -999;
// End/bore chamfer mm (radial approximation) (-999 auto)
gearChamfer = -999;
// Central relief groove width mm (-999 auto)
gearHerringGap = -999;

/* [Gear hubs and shaft aperture] */
// Hub outside diameter mm (bevel: 0 automatic) (-999 auto)
gearHubOD = -999;
// Hub axial length mm (0 no hub) (-999 auto)
gearHubH = -999;
// Bore shape: 0 round/keyway; 1 square; 2 hex; 3 octagonal; 4 D; 5 rectangular; 6 elliptical; 7 straight splines (-999 auto)
gearBoreShape = -999;
// Second dimension of rectangular/elliptical aperture (-999 auto)
gearBoreSize2 = -999;
// D-section width across flat and opposite circle side mm (-999 auto)
gearBoreFlat = -999;
// Shaft aperture rotation degrees (-999 auto)
gearBoreAngle = -999;
// Count of straight sided spline slots (-999 auto)
gearSplineCount = -999;
// Spline slot width mm (-999 auto)
gearSplineWidth = -999;
// Spline radial depth mm (-999 auto)
gearSplineDepth = -999;

/* [Gear ring / rack / bevel] */
// Minimum radial wall of internal ring (-999 auto)
gearRim = -999;
// Rack length mm; 0 automatic (-999 auto)
gearRackLength = -999;
// Rack height up to root line mm (-999 auto)
gearRackBase = -999;
// Minimum smooth margin at each rack end mm (-999 auto)
gearRackMargin = -999;
// Rack root fillet radius coefficient in normal plane (-999 auto)
gearRackFillet = -999;
// Mating bevel wheel tooth count (-999 auto)
gearMateTeeth = -999;
// Shaft intersection angle degrees (-999 auto)
gearShaftAngle = -999;

/* [Gear set screw] */
// Radial set-screw nominal diameter mm (0 off) (-999 auto)
gearScrewDiameter = -999;
// Radial screw pitch mm (-999 auto)
gearScrewPitch = -999;
// Radial screw depth mm (0 automatic metric) (-999 auto)
gearScrewDepth = -999;
// Radial screw count 1–4 (-999 auto)
gearScrewCount = -999;
// First radial screw direction degrees (-999 auto)
gearScrewAngle = -999;
// Distance from free hub end mm (0 center) (-999 auto)
gearScrewOffset = -999;
// 0 modeled sampled helical cutter or 1 smooth tap pilot (-999 auto)
gearScrewMode = -999;

/* [Hidden] */
$fn=Quality;
E=0.01;
// Default values are copied numerically from the selected source profile.
keys = ["id","od","height","id2","od2","step","lead","flange","flangeH","rectWidth","rectLength","cornerRadius","grip","gripHex","ch","ich","clearance","outerOffset","shrink","nutClearance","threadD","pitch","threadDepth","threadType","left","threadLen","innerThreadLen","blindDepth","threadD2","pitch2","threadDepth2","threadType2","left2","threadLen2","maleLength","barb","barbs","barbH","barb2","barbs2","barbH2","barbLen1","barbLen2","branchOD","branchID","branchLength","runLength","branchAngle","angle","bendRadius","eccentricity","tubeWall","tubeShape","ribs","ribHeight","plugHead","boltDiameter","boltSpacing","pcd","holes","flatDistance","keyWidth","keyDepth","splineCount","splineWidth","splineMajor","splitGap","slotWidth","slotWidth2","panelThickness","snapHeight","snapTabs","clampLug","tapDepth","nutAcross","nutThickness","mountHoleShape","insertMode","couplingSide","lobes","lobeDepth","strapWidth","strapThickness","tieWidth","tieThickness","pinD","knuckles","hingeGap","legHeight","armWidth","armThickness","mountOffset","toothCount","beltPitch","beltWidth","toothDepth","grooveWidth","grooveDepth","bearingOD","bearingWidth","spokeCount","spokeWidth","rimThickness","handleDiameter","handleLength","railWidth","railLip","ballDiameter","springDepth","strikeGap","jawCount","jawDepth","jawGap","jawBoreA","jawBoreB","jawFlatA","jawKeyWidthA","jawKeyDepthA","jawKeyWidthB","jawKeyDepthB","jawScrewDiameterA","jawScrewDiameterB","jawScrewCountA","jawScrewCountB","jawScrewAngleA","jawScrewAngleB","jawScrewOffsetA","jawScrewOffsetB","jawScrewPitchA","jawScrewPitchB","jawScrewDepthA","jawScrewDepthB","jawScrewModeA","jawScrewModeB"];
default_values = [
 [10,16,20,16,25,10,3,23,3,55,110,4,24,1,0.3,0.3,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,4,1.8,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0], // 0 Sleeve bushing
 [10,16,15,16,25,10,3,20,3,55,110,4,24,1,0.3,0.3,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,4,1.8,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0], // 1 Flanged bushing
 [8,16,5,16,25,10,3,23,3,55,110,4,24,1,0.15,0.15,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,4,1.8,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0], // 2 Spacer
 [8,16,20,14,22,9,3,23,3,55,110,4,24,1,0.3,0.3,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,4,1.8,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0], // 3 Stepped adapter
 [12,18,30,28,34,10,5,23,3,55,110,4,24,1,0.3,0.3,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,4,1.8,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0], // 4 Conical reducer
 [5,14,26,16,25,5,2,23,3,55,110,4,24,1,0.3,0.2,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,4,1.8,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0], // 5 Hose barb
 [10,18,20,16,25,10,3,23,3,55,110,4,24,0,0.3,0.3,0.2,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,4,1.8,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0], // 6 Threaded coupling
 [10,16,20,16,25,10,3,23,3,55,110,4,24,1,0.3,0.3,0.2,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,4,1.8,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0], // 7 Threaded reducer
 [6,12,9.9,16,25,10,3,23,3,55,110,4,24,1,0.2,0.2,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,4,1.8,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0], // 8 Eccentric bushing
 [12,28,11,16,25,10,3,23,3,55,110,4,24,1,0.3,0.2,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,20,60,4,6.5,4,1.8,6,3,14,0.75,1,10,2,1,4,0,0,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0], // 9 Split shaft collar
 [15,90,12,16,25,10,3,23,3,55,110,4,24,1,0.3,0.3,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,14,10,60,4,6.5,4,1.8,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0], // 10 Bolted flange
 [11,22,20,16,25,10,3,23,3,55,110,4,24,1,0.3,0.3,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,4,1.8,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0], // 11 Spline bushing
 [51,57,20,16,25,10,0,23,3,55,110,4,24,1,0,0,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,75,2,2,0,3,0.8,5,4,10,60,4,6.5,4,1.8,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0], // 12 Pipe elbow
 [22.9,26.9,20,16,25,10,3,23,3,55,110,4,24,1,0,0,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,26.9,22.9,29,58,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,4,1.8,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0], // 13 Tee connector
 [25,30,38,16,25,10,3,23,3,55,110,4,24,1,0.2,0.3,0,0,0,0.3,30,1.5,0,0,0,8,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,4,1.8,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0], // 14 Taper adapter sleeve
 [7.1,9.5,10.3,16,25,10,3,11.9,1,55,110,4,24,1,0.2,0.3,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,4,1.8,6,3,14,0.75,0.6,10,4.3,0.6,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0], // 15 Snap bushing
 [10,16,10,16,25,10,3,23,3,55,110,4,6,1,0.15,0.15,0.1,0,0,0.3,3,0.5,0,0,0,14,0,6,3,0.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,4,1.8,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0], // 16 Threaded standoff
 [12,24,18,16,25,10,3,23,3,55,110,4,24,1,0.2,0.2,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,4,1.8,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0], // 17 Keyed bushing
 [6,12.7,9,16,25,10,3,23,3,55,110,4,24,1,0.1,0.1,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,4,1.8,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0], // 18 Spherical bushing
 [10,25,16.5,16,25,10,3,23,3,55,110,4,24,1,0.3,0.3,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.7,5,4,10,60,4,6.5,4,1.8,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0], // 19 Ribbed tube plug
 [10,25,33.5,16,25,10,3,23,3,55,110,4,24,1,0.2,0.3,0,0,0,0.3,8,1.25,0,0,0,14,16,16,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,4,0.7,2.5,4,10,60,4,6.5,4,1.8,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0], // 20 Threaded tube insert
 [10,57,30,16,25,10,0,23,3,55,110,4,24,1,0,0,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,3,0,3,0.8,5,4,10,60,4,6.5,4,1.8,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0], // 21 Elliptical cap
 [14,24,20,16,25,10,3,23,3,55,110,4,24,1,0.3,0.3,0,0,0,0.3,16.662,1.336842,0,1,0,14,5,6,16.662,1.336842,0,1,0,12,6,9,4,1,8,3,0.5,14.7,20.3,24,14,25,50,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,4,1.8,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0], // 22 Four-way cross
 [3.5814,7.1628,20,16,25,10,1,23,3,55,110,4,24,1,0.3,0.3,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,3,0.5,8,3,0.5,14.7,20.3,7.1628,3.5814,15.974,23.483,45,45,40,2,2,0,3,0.8,5,4,10,60,4,6.5,4,1.8,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0], // 23 Y connector
 [7,19.1,9.7,16,25,10,3,23,3,55,110,4,24,1,0.15,0.15,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,4,1.8,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0], // 24 D-bore bushing
 [8,19.1,27.2,6,25,10,3,23,3,55,110,4,24,1,0.2,0.3,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,5.5,4,1.8,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,7.04,0.3,0,1,7.5,2,1,2,0.8,3,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0], // 25 Jaw coupling
 [10,100,62,16,25,10,2,23,3,55,110,4,24,1,0,0,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,1.5,0,3,0.8,5,4,10,60,4,6.5,4,1.8,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0], // 26 Rectangular-to-round duct
 [20,16,47,16,25,10,3,23,3,55,110,4,30,1,0.35,0.2,0.1,0,0,0.3,26.441,1.8142857142857143,0,1,0,19.5,0,6,26.441,1.8142857142857143,0,1,0,19.5,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,4,1.8,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0], // 27 Double threaded nipple
 [10,34,39,16,28,10,3,23,3,55,110,4,24,1,0.3,0.25,0.1,0,0,0.3,26.441,1.8142857142857143,0,1,0,16,0,6,20.955,1.8142857142857143,0,1,0,14,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,2,0.8,5,4,10,60,4,6.5,4,1.8,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0], // 28 Reducing female coupling
 [10,27,19,16,25,10,3,23,3,55,110,4,27,1,0.3,0.25,0,0,0,0.3,20.955,1.8142857142857143,0,1,0,14,14,15,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,4,1.8,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0], // 29 Threaded cap
 [10,20,26,16,25,10,3,23,3,55,110,4,14,1,0.3,0.2,0,0,0,0.3,20.955,1.8142857142857143,0,1,0,19,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,4,1.8,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0], // 30 Threaded plug
 [51,57,45,34,38,10,2,23,3,55,110,4,24,1,0,0,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,9.5,2,0,3,0.8,5,4,10,60,4,6.5,4,1.8,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0], // 31 Eccentric pipe reducer
 [3.5,16,38.1,4.6,25,10,1,14.5,3.1,55,110,4,24,1,0.2,0.15,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,7.1,1,0.5,8.9,1,0.7,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,4,1.8,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0], // 32 Double hose barb reducer
 [2.46,16,36.51,2.46,25,10,3,18,2,55,110,4,24,1,0.1,0.1,0,0,0,0.3,8,1.25,0,0,0,8,0,6,20,2.5,0,0,0,12,6,4,1,1,4,1,1,13.255,13.255,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,4,1.8,6,3,14,0.75,1,10,3,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0], // 33 Bulkhead barb union
 [20,55,20,16,25,10,3,23,2,66,90.5,4,24,1,0.2,0.2,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,8.7,71.5,60,4,6.5,4,1.8,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,1,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0], // 34 Two-bolt shaft support
 [11,16,34.5,16,25,10,3,40,3,55,110,4,24,1,0.2,0.2,0.2,0,0,0.3,20,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,4,1.8,6,3,14,0.75,1,10,3,1,4,5,4,27,5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0], // 35 Split cable gland
 [10,40,22,16,25,10,3,23,3,55,110,4,13,1,0.75,0.3,0.2,0,0,0.3,8,1.25,0,0,0,14,0,9,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,4,1.8,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0], // 36 Star knob
 [10,16,9,16,25,10,3,23,3,12,18,4,24,1,0.35,0.3,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4.5,10,60,4,6.5,4,1.8,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0], // 37 Cable tie saddle
 [11,16,20,16,25,10,3,23,3,55,110,4,24,1,0.3,0.3,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,1,2,2,0,3,0.8,5,4.2,10,60,4,6.5,4,1.8,6,3,14,1,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,1.2,6,1.5,4,3,0.3,25,10,6,7.5,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0], // 38 P-clip
 [10,16,20,16,25,10,3,23,3,40,40,4,24,1,0.6,0.3,0.2,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4.4,24,60,4,6.5,4,1.8,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,5,0.4,25,12,3,13,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0], // 39 Hinge
 [0,19.9,30,16,25,10,3,25,10,55,110,4,24,1,0.5,0.3,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,4,1.8,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0], // 40 Bench dog
 [10,16,12,16,25,10,3,23,6,15,15,4,24,1,0.25,0.3,0.15,0,0,0.3,8,1.25,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,4,1.8,6,3,14,0.75,1,9.6,2,1,4,5,4,13,5.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0], // 41 T-slot nut
 [10,16,20,16,25,10,3,23,3,55,116,4,24,1,2,0.35,0,0,0,0.3,10,1.5,0,0,0,14,0,10,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,5,93.5,60,4,6.5,4,1.8,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,16,7,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0], // 42 Pull handle
 [10,16,18,16,25,10,3,23,3,18,18,4,24,1,0.2,0.3,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4.5,20,60,1,6.5,4,1.8,6,3,14,0.75,1,7,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,3,11.2,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0], // 43 Angle gusset
 [10,16,9.6,16,25,10,3,23,3,52,107,4,24,1,0.3,0.3,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4.5,60,60,4,6.5,4,1.8,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,3,10,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0], // 44 DIN rail adapter
 [10,40,16,16,25,10,3,23,5,55,110,1.5,18,1,1,0.3,0,0,0,0.3,8,1.25,0,0,0,14,0,10,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,4,1.8,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0], // 45 Leveling foot
 [6,16,20,16,25,10,3,28,1,55,110,4,24,1,0.2,0.2,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,4,1.8,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0], // 46 T5 timing pulley
 [5,22,7,16,25,10,3,23,3,55,110,4,24,1,0.2,0.2,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,4,1.8,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,4,0.6,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0], // 47 Guide roller
 [12,125,15,16,25,10,3,31,18,55,110,4,24,1,0.6,0.3,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,4,1.8,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,0,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0], // 48 Spoked handwheel
 [10,16,9.5,16,25,10,3,23,3,12,50,4,24,1,0.4,0.3,0.15,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4.4,36,60,4,6.5,4,1.8,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,4,6,0.3,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0] // 49 Ball catch housing
];
inputs = [id,od,height,id2,od2,step,lead,flange,flangeH,rectWidth,rectLength,cornerRadius,grip,gripHex,ch,ich,clearance,outerOffset,shrink,nutClearance,threadD,pitch,threadDepth,threadType,left,threadLen,innerThreadLen,blindDepth,threadD2,pitch2,threadDepth2,threadType2,left2,threadLen2,maleLength,barb,barbs,barbH,barb2,barbs2,barbH2,barbLen1,barbLen2,branchOD,branchID,branchLength,runLength,branchAngle,angle,bendRadius,eccentricity,tubeWall,tubeShape,ribs,ribHeight,plugHead,boltDiameter,boltSpacing,pcd,holes,flatDistance,keyWidth,keyDepth,splineCount,splineWidth,splineMajor,splitGap,slotWidth,slotWidth2,panelThickness,snapHeight,snapTabs,clampLug,tapDepth,nutAcross,nutThickness,mountHoleShape,insertMode,couplingSide,lobes,lobeDepth,strapWidth,strapThickness,tieWidth,tieThickness,pinD,knuckles,hingeGap,legHeight,armWidth,armThickness,mountOffset,toothCount,beltPitch,beltWidth,toothDepth,grooveWidth,grooveDepth,bearingOD,bearingWidth,spokeCount,spokeWidth,rimThickness,handleDiameter,handleLength,railWidth,railLip,ballDiameter,springDepth,strikeGap,jawCount,jawDepth,jawGap,jawBoreA,jawBoreB,jawFlatA,jawKeyWidthA,jawKeyDepthA,jawKeyWidthB,jawKeyDepthB,jawScrewDiameterA,jawScrewDiameterB,jawScrewCountA,jawScrewCountB,jawScrewAngleA,jawScrewAngleB,jawScrewOffsetA,jawScrewOffsetB,jawScrewPitchA,jawScrewPitchB,jawScrewDepthA,jawScrewDepthB,jawScrewModeA,jawScrewModeB];

// Independent 1.3.0 gear defaults; the exact legacy 50 rows above remain untouched.
gear_keys = ["gearModule","gearTeeth","gearPressure","gearHelix","gearWidth","gearShift","gearBacklash","gearClearance","gearAddendum","gearDedendum","gearOD","gearDimMode","gearHubOD","gearHubH","gearChamfer","gearHerringGap","gearModuleMode","gearRim","gearRackLength","gearRackBase","gearRackMargin","gearMateTeeth","gearShaftAngle","gearBoreShape","gearBoreSize2","gearBoreFlat","gearBoreAngle","gearSplineCount","gearSplineWidth","gearSplineDepth","gearScrewDiameter","gearScrewPitch","gearScrewDepth","gearScrewCount","gearScrewAngle","gearScrewOffset","gearScrewMode","gearRackFillet"];
gear_inputs = [gearModule,gearTeeth,gearPressure,gearHelix,gearWidth,gearShift,gearBacklash,gearClearance,gearAddendum,gearDedendum,gearOD,gearDimMode,gearHubOD,gearHubH,gearChamfer,gearHerringGap,gearModuleMode,gearRim,gearRackLength,gearRackBase,gearRackMargin,gearMateTeeth,gearShaftAngle,gearBoreShape,gearBoreSize2,gearBoreFlat,gearBoreAngle,gearSplineCount,gearSplineWidth,gearSplineDepth,gearScrewDiameter,gearScrewPitch,gearScrewDepth,gearScrewCount,gearScrewAngle,gearScrewOffset,gearScrewMode,gearRackFillet];
gear_defaults = [
 [8,16,20,16,25,10,3,23,3,55,110,4,24,1,0.3,0.3,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,0,0,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0,2,24,20,0,12,0,0.1,0.5,1,0,52,0,0,0,0,0,0,4,0,6,0,24,90,0,8,6.5,0,6,1.2,0.8,0,0.5,0,1,0,0,0,0.38],
 [8,16,20,16,25,10,3,23,3,55,110,4,24,1,0.3,0.3,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,0,0,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0,2,24,20,20,12,0,0.1,0.5,1,0,55.08053307884378,0,0,0,0,0,0,4,0,6,0,24,90,0,8,6.5,0,6,1.2,0.8,0,0.5,0,1,0,0,0,0.38],
 [8,16,20,16,25,10,3,23,3,55,110,4,24,1,0.3,0.3,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,0,0,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0,2,24,20,20,16,0,0.1,0.5,1,0,55.08053307884378,0,0,0,0,0,0,4,0,6,0,24,90,0,8,6.5,0,6,1.2,0.8,0,0.5,0,1,0,0,0,0.38],
 [0,16,20,16,25,10,3,23,3,55,110,4,24,1,0.3,0.3,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,0,0,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0,2,48,20,0,12,0,0.1,0.5,1,0,0,0,0,0,0,0,0,4,0,6,0,24,90,0,8,6.5,0,6,1.2,0.8,0,0.5,0,1,0,0,0,0.38],
 [0,16,20,16,25,10,3,23,3,55,110,4,24,1,0.3,0.3,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,0,0,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0,2,24,20,0,12,0,0.1,0.5,1,0,0,0,0,0,0,0,0,4,0,6,0,24,90,0,8,6.5,0,6,1.2,0.8,0,0.5,0,1,0,0,0,0.38],
 [8,16,20,16,25,10,3,23,3,55,110,4,24,1,0.3,0.3,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,0,0,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0,2,24,20,0,8,0,0.1,0.5,1,0,50.82842712474619,0,0,0,0,0,0,4,0,6,0,24,90,0,8,6.5,0,6,1.2,0.8,0,0.5,0,1,0,0,0,0.38]
];
ref_kind = [50,50,50,50,50,50,50,50,50,50,50,50,50,50,50,51,51,51,51,51,51,51,51,51,51,51,51,51,51,52,52,52,52,53,53,53,53,53,53,53,53,53,54,54,54,54,54,54,54,55,55,55,55,55,55,55,55,55,55,55];
ref_rows = [
 [8,16,20,16,25,10,3,23,3,55,110,4,24,1,0.3,0.3,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,0,0,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0,1,20,20,0,10,0,0.05,0.25,1,0,22,0,16,10,0,0,0,4,0,6,0,24,90,0,8,6.5,0,6,1.2,0.8,0,0.5,0,1,0,0,0,0.38], // KHK SS1-20; https://khkgears.net/pdf/2023/spur-gears.pdf#page=34
 [8,16,20,16,25,10,3,23,3,55,110,4,24,1,0.3,0.3,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,0,0,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0,1,24,20,0,10,0,0.05,0.25,1,0,26,0,20,10,0,0,0,4,0,6,0,24,90,0,8,6.5,0,6,1.2,0.8,0,0.5,0,1,0,0,0,0.38], // KHK SS1-24; https://khkgears.net/pdf/2023/spur-gears.pdf#page=34
 [8,16,20,16,25,10,3,23,3,55,110,4,24,1,0.3,0.3,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,0,0,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0,1,25,20,0,10,0,0.05,0.25,1,0,27,0,20,10,0,0,0,4,0,6,0,24,90,0,8,6.5,0,6,1.2,0.8,0,0.5,0,1,0,0,0,0.38], // KHK SS1-25; https://khkgears.net/pdf/2023/spur-gears.pdf#page=34
 [10,16,20,16,25,10,3,23,3,55,110,4,24,1,0.3,0.3,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,0,0,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0,1,30,20,0,10,0,0.05,0.25,1,0,32,0,25,10,0,0,0,4,0,6,0,24,90,0,8,6.5,0,6,1.2,0.8,0,0.5,0,1,0,0,0,0.38], // KHK SS1-30; https://khkgears.net/pdf/2023/spur-gears.pdf#page=34
 [10,16,20,16,25,10,3,23,3,55,110,4,24,1,0.3,0.3,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,0,0,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0,1,40,20,0,10,0,0.05,0.25,1,0,42,0,35,10,0,0,0,4,0,6,0,24,90,0,8,6.5,0,6,1.2,0.8,0,0.5,0,1,0,0,0,0.38], // KHK SS1-40; https://khkgears.net/pdf/2023/spur-gears.pdf#page=34
 [8,16,20,16,25,10,3,23,3,55,110,4,24,1,0.3,0.3,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,0,0,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0,1.5,18,20,0,15,0,0.07500000000000001,0.375,1,0,30,0,22,10,0,0,0,4,0,6,0,24,90,0,8,6.5,0,6,1.2,0.8,0,0.5,0,1,0,0,0,0.38], // KHK SS1.5-18; https://khkgears.net/pdf/2023/spur-gears.pdf#page=36
 [8,16,20,16,25,10,3,23,3,55,110,4,24,1,0.3,0.3,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,0,0,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0,1.5,20,20,0,15,0,0.07500000000000001,0.375,1,0,33,0,24,10,0,0,0,4,0,6,0,24,90,0,8,6.5,0,6,1.2,0.8,0,0.5,0,1,0,0,0,0.38], // KHK SS1.5-20; https://khkgears.net/pdf/2023/spur-gears.pdf#page=36
 [8,16,20,16,25,10,3,23,3,55,110,4,24,1,0.3,0.3,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,0,0,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0,1.5,24,20,0,15,0,0.07500000000000001,0.375,1,0,39,0,28,10,0,0,0,4,0,6,0,24,90,0,8,6.5,0,6,1.2,0.8,0,0.5,0,1,0,0,0,0.38], // KHK SS1.5-24; https://khkgears.net/pdf/2023/spur-gears.pdf#page=36
 [10,16,20,16,25,10,3,23,3,55,110,4,24,1,0.3,0.3,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,0,0,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0,1.5,30,20,0,15,0,0.07500000000000001,0.375,1,0,48,0,38,10,0,0,0,4,0,6,0,24,90,0,8,6.5,0,6,1.2,0.8,0,0.5,0,1,0,0,0,0.38], // KHK SS1.5-30; https://khkgears.net/pdf/2023/spur-gears.pdf#page=36
 [12,16,20,16,25,10,3,23,3,55,110,4,24,1,0.3,0.3,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,0,0,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0,1.5,40,20,0,15,0,0.07500000000000001,0.375,1,0,63,0,45,10,0,0,0,4,0,6,0,24,90,0,8,6.5,0,6,1.2,0.8,0,0.5,0,1,0,0,0,0.38], // KHK SS1.5-40; https://khkgears.net/pdf/2023/spur-gears.pdf#page=36
 [12,16,20,16,25,10,3,23,3,55,110,4,24,1,0.3,0.3,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,0,0,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0,2,18,20,0,20,0,0.1,0.5,1,0,40,0,30,10,0,0,0,4,0,6,0,24,90,0,8,6.5,0,6,1.2,0.8,0,0.5,0,1,0,0,0,0.38], // KHK SS2-18; https://khkgears.net/pdf/2023/spur-gears.pdf#page=38
 [12,16,20,16,25,10,3,23,3,55,110,4,24,1,0.3,0.3,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,0,0,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0,2,20,20,0,20,0,0.1,0.5,1,0,44,0,32,10,0,0,0,4,0,6,0,24,90,0,8,6.5,0,6,1.2,0.8,0,0.5,0,1,0,0,0,0.38], // KHK SS2-20; https://khkgears.net/pdf/2023/spur-gears.pdf#page=38
 [12,16,20,16,25,10,3,23,3,55,110,4,24,1,0.3,0.3,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,0,0,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0,2,25,20,0,20,0,0.1,0.5,1,0,54,0,40,10,0,0,0,4,0,6,0,24,90,0,8,6.5,0,6,1.2,0.8,0,0.5,0,1,0,0,0,0.38], // KHK SS2-25; https://khkgears.net/pdf/2023/spur-gears.pdf#page=38
 [12,16,20,16,25,10,3,23,3,55,110,4,24,1,0.3,0.3,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,0,0,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0,2,30,20,0,20,0,0.1,0.5,1,0,64,0,50,10,0,0,0,4,0,6,0,24,90,0,8,6.5,0,6,1.2,0.8,0,0.5,0,1,0,0,0,0.38], // KHK SS2-30; https://khkgears.net/pdf/2023/spur-gears.pdf#page=38
 [15,16,20,16,25,10,3,23,3,55,110,4,24,1,0.3,0.3,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,0,0,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0,2,42,20,0,20,0,0.1,0.5,1,0,88,0,55,10,0,0,0,4,0,6,0,24,90,0,8,6.5,0,6,1.2,0.8,0,0.5,0,1,0,0,0,0.38], // KHK SS2-42; https://khkgears.net/pdf/2023/spur-gears.pdf#page=38
 [12,16,20,16,25,10,3,23,3,55,110,4,24,1,0.3,0.3,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,0,0,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0,1.5,20,20,21.5,12,0,0.06978131759865186,0.375,1.0747862405144522,1.3434828006430652,33,0,24,12,0,0,1,4,0,6,0,24,90,0,8,6.5,0,6,1.2,0.8,0,0.5,0,1,0,0,0,0.38], // KHK KHG1.5-20R; https://khkgears.net/pdf/2023/helical-gears.pdf#page=5
 [12,16,20,16,25,10,3,23,3,55,110,4,24,1,0.3,0.3,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,0,0,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0,1.5,20,20,-21.5,12,0,0.06978131759865186,0.375,1.0747862405144522,1.3434828006430652,33,0,24,12,0,0,1,4,0,6,0,24,90,0,8,6.5,0,6,1.2,0.8,0,0.5,0,1,0,0,0,0.38], // KHK KHG1.5-20L; https://khkgears.net/pdf/2023/helical-gears.pdf#page=5
 [12,16,20,16,25,10,3,23,3,55,110,4,24,1,0.3,0.3,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,0,0,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0,1.5,24,20,21.5,12,0,0.06978131759865186,0.375,1.0747862405144522,1.3434828006430652,39,0,28,12,0,0,1,4,0,6,0,24,90,0,8,6.5,0,6,1.2,0.8,0,0.5,0,1,0,0,0,0.38], // KHK KHG1.5-24R; https://khkgears.net/pdf/2023/helical-gears.pdf#page=5
 [15,16,20,16,25,10,3,23,3,55,110,4,24,1,0.3,0.3,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,0,0,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0,1.5,30,20,-21.5,12,0,0.06978131759865186,0.375,1.0747862405144522,1.3434828006430652,48,0,38,12,0,0,1,4,0,6,0,24,90,0,8,6.5,0,6,1.2,0.8,0,0.5,0,1,0,0,0,0.38], // KHK KHG1.5-30L; https://khkgears.net/pdf/2023/helical-gears.pdf#page=5
 [15,16,20,16,25,10,3,23,3,55,110,4,24,1,0.3,0.3,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,0,0,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0,1.5,40,20,21.5,12,0,0.06978131759865186,0.375,1.0747862405144522,1.3434828006430652,63,0,50,12,0,0,1,4,0,6,0,24,90,0,8,6.5,0,6,1.2,0.8,0,0.5,0,1,0,0,0,0.38], // KHK KHG1.5-40R; https://khkgears.net/pdf/2023/helical-gears.pdf#page=5
 [15,16,20,16,25,10,3,23,3,55,110,4,24,1,0.3,0.3,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,0,0,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0,2,20,20,21.5,16,0,0.09304175679820247,0.5,1.0747862405144522,1.3434828006430652,44,0,32,13,0,0,1,4,0,6,0,24,90,0,8,6.5,0,6,1.2,0.8,0,0.5,0,1,0,0,0,0.38], // KHK KHG2-20R; https://khkgears.net/pdf/2023/helical-gears.pdf#page=6
 [15,16,20,16,25,10,3,23,3,55,110,4,24,1,0.3,0.3,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,0,0,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0,2,20,20,-21.5,16,0,0.09304175679820247,0.5,1.0747862405144522,1.3434828006430652,44,0,32,13,0,0,1,4,0,6,0,24,90,0,8,6.5,0,6,1.2,0.8,0,0.5,0,1,0,0,0,0.38], // KHK KHG2-20L; https://khkgears.net/pdf/2023/helical-gears.pdf#page=6
 [18,16,20,16,25,10,3,23,3,55,110,4,24,1,0.3,0.3,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,0,0,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0,2,30,20,-21.5,16,0,0.09304175679820247,0.5,1.0747862405144522,1.3434828006430652,64,0,50,13,0,0,1,4,0,6,0,24,90,0,8,6.5,0,6,1.2,0.8,0,0.5,0,1,0,0,0,0.38], // KHK KHG2-30L; https://khkgears.net/pdf/2023/helical-gears.pdf#page=6
 [20,16,20,16,25,10,3,23,3,55,110,4,24,1,0.3,0.3,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,0,0,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0,2,40,20,21.5,16,0,0.09304175679820247,0.5,1.0747862405144522,1.3434828006430652,84,0,60,13,0,0,1,4,0,6,0,24,90,0,8,6.5,0,6,1.2,0.8,0,0.5,0,1,0,0,0,0.38], // KHK KHG2-40R; https://khkgears.net/pdf/2023/helical-gears.pdf#page=6
 [12,16,20,16,25,10,3,23,3,55,110,4,24,1,0.3,0.3,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,0,0,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0,2,20,20,15,25,0,0.1,0.5,1,0,45.41,0,32,10,0,0,0,4,0,6,0,24,90,0,8,6.5,0,6,1.2,0.8,0,0.5,0,1,0,0,0,0.38], // KHK SH2-20R; https://khkgears.net/pdf/2023/helical-gears.pdf#page=8
 [12,16,20,16,25,10,3,23,3,55,110,4,24,1,0.3,0.3,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,0,0,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0,2,20,20,-15,25,0,0.1,0.5,1,0,45.41,0,32,10,0,0,0,4,0,6,0,24,90,0,8,6.5,0,6,1.2,0.8,0,0.5,0,1,0,0,0,0.38], // KHK SH2-20L; https://khkgears.net/pdf/2023/helical-gears.pdf#page=8
 [12,16,20,16,25,10,3,23,3,55,110,4,24,1,0.3,0.3,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,0,0,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0,2,30,20,15,25,0,0.1,0.5,1,0,66.12,0,50,10,0,0,0,4,0,6,0,24,90,0,8,6.5,0,6,1.2,0.8,0,0.5,0,1,0,0,0,0.38], // KHK SH2-30R; https://khkgears.net/pdf/2023/helical-gears.pdf#page=8
 [15,16,20,16,25,10,3,23,3,55,110,4,24,1,0.3,0.3,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,0,0,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0,3,20,20,15,35,0,0.15000000000000002,0.75,1,0,68.12,0,50,15,0,0,0,4,0,6,0,24,90,0,8,6.5,0,6,1.2,0.8,0,0.5,0,1,0,0,0,0.38], // KHK SH3-20R; https://khkgears.net/pdf/2023/helical-gears.pdf#page=8
 [20,16,20,16,25,10,3,23,3,55,110,4,24,1,0.3,0.3,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,0,0,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0,3,30,20,-15,35,0,0.15000000000000002,0.75,1,0,99.17,0,70,15,0,0,0,4,0,6,0,24,90,0,8,6.5,0,6,1.2,0.8,0,0.5,0,1,0,0,0,0.38], // KHK SH3-30L; https://khkgears.net/pdf/2023/helical-gears.pdf#page=8
 [5,16,20,16,25,10,3,23,3,55,110,4,24,1,0.3,0.3,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,0,0,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0,0.8660254037844387,20,20,30,10,0,0.04330127018922194,0.21650635094610968,1,0,21.73,0,0,0,0,0,0,4,0,6,0,20,90,0,8,6.5,0,6,1.2,0.8,0,0.5,0,1,0,0,0,0.38], // Protogears mₜ1 z20 (пара 20:20); https://protogears.com/herringbone-gear-pair-module-1-20-20-teeth
 [10,16,20,16,25,10,3,23,3,55,110,4,24,1,0.3,0.3,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,0,0,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0,1.299038105676658,30,20,30,15,0,0.0649519052838329,0.3247595264191645,1,0,47.6,0,0,0,0,0,0,4,0,6,0,30,90,0,8,6.5,0,6,1.2,0.8,0,0.5,0,1,0,0,0,0.38], // Protogears mₜ1.5 z30 (пара 30:30); https://protogears.com/herringbone-gear-pair-module-1.5-30-30-teeth
 [10,16,20,16,25,10,3,23,3,55,110,4,24,1,0.3,0.3,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,0,0,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0,1.7320508075688774,20,20,30,20,0,0.08660254037844388,0.43301270189221935,1,0,43.46,0,0,0,0,0,0,4,0,6,0,40,90,0,8,6.5,0,6,1.2,0.8,0,0.5,0,1,0,0,0,0.38], // Protogears mₜ2 z20 (пара 20:40); https://protogears.com/herringbone-gear-pair-module-2-20-40-teeth
 [12,16,20,16,25,10,3,23,3,55,110,4,24,1,0.3,0.3,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,0,0,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0,1.7320508075688774,40,20,-30,20,0,0.08660254037844388,0.43301270189221935,1,0,83.46,0,0,0,0,0,0,4,0,6,0,20,90,0,8,6.5,0,6,1.2,0.8,0,0.5,0,1,0,0,0,0.38], // Protogears mₜ2 z40 (пара 40:20); https://protogears.com/herringbone-gear-pair-module-2-20-40-teeth
 [0,16,20,16,25,10,3,23,3,55,110,4,24,1,0.3,0.3,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,0,0,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0,0.5,60,20,0,5,0,0.025,0.125,1,0,50,0,0,0,0,0,0,1,0,6,0,24,90,0,8,6.5,0,6,1.2,0.8,0,0.5,0,1,0,0,0,0.38], // KHK SI0.5-60; https://khkgears.net/pdf/2023/internal-gears.pdf#page=3
 [0,16,20,16,25,10,3,23,3,55,110,4,24,1,0.3,0.3,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,0,0,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0,0.8,60,20,0,8,0,0.04000000000000001,0.2,1,0,75,0,0,0,0,0,0,1.6,0,6,0,24,90,0,8,6.5,0,6,1.2,0.8,0,0.5,0,1,0,0,0,0.38], // KHK SI0.8-60; https://khkgears.net/pdf/2023/internal-gears.pdf#page=3
 [0,16,20,16,25,10,3,23,3,55,110,4,24,1,0.3,0.3,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,0,0,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0,1,60,20,0,10,0,0.05,0.25,1,0,90,0,0,0,0,0,0,2,0,6,0,24,90,0,8,6.5,0,6,1.2,0.8,0,0.5,0,1,0,0,0,0.38], // KHK SI1-60; https://khkgears.net/pdf/2023/internal-gears.pdf#page=3
 [0,16,20,16,25,10,3,23,3,55,110,4,24,1,0.3,0.3,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,0,0,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0,1,80,20,0,10,0,0.05,0.25,1,0,110,0,0,0,0,0,0,2,0,6,0,24,90,0,8,6.5,0,6,1.2,0.8,0,0.5,0,1,0,0,0,0.38], // KHK SI1-80; https://khkgears.net/pdf/2023/internal-gears.pdf#page=3
 [0,16,20,16,25,10,3,23,3,55,110,4,24,1,0.3,0.3,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,0,0,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0,1,100,20,0,10,0,0.05,0.25,1,0,130,0,0,0,0,0,0,2,0,6,0,24,90,0,8,6.5,0,6,1.2,0.8,0,0.5,0,1,0,0,0,0.38], // KHK SI1-100; https://khkgears.net/pdf/2023/internal-gears.pdf#page=3
 [0,16,20,16,25,10,3,23,3,55,110,4,24,1,0.3,0.3,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,0,0,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0,1.5,50,20,0,15,0,0.07500000000000001,0.375,1,0,115,0,0,0,0,0,0,3,0,6,0,24,90,0,8,6.5,0,6,1.2,0.8,0,0.5,0,1,0,0,0,0.38], // KHK SI1.5-50; https://khkgears.net/pdf/2023/internal-gears.pdf#page=3
 [0,16,20,16,25,10,3,23,3,55,110,4,24,1,0.3,0.3,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,0,0,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0,1.5,60,20,0,15,0,0.07500000000000001,0.375,1,0,130,0,0,0,0,0,0,3,0,6,0,24,90,0,8,6.5,0,6,1.2,0.8,0,0.5,0,1,0,0,0,0.38], // KHK SI1.5-60; https://khkgears.net/pdf/2023/internal-gears.pdf#page=3
 [0,16,20,16,25,10,3,23,3,55,110,4,24,1,0.3,0.3,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,0,0,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0,2,50,20,0,20,0,0.1,0.5,1,0,150,0,0,0,0,0,0,4,0,6,0,24,90,0,8,6.5,0,6,1.2,0.8,0,0.5,0,1,0,0,0,0.38], // KHK SI2-50; https://khkgears.net/pdf/2023/internal-gears.pdf#page=3
 [0,16,20,16,25,10,3,23,3,55,110,4,24,1,0.3,0.3,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,0,0,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0,2,60,20,0,20,0,0.1,0.5,1,0,170,0,0,0,0,0,0,4,0,6,0,24,90,0,8,6.5,0,6,1.2,0.8,0,0.5,0,1,0,0,0,0.38], // KHK SI2-60; https://khkgears.net/pdf/2023/internal-gears.pdf#page=3
 [0,16,20,16,25,10,3,23,3,55,110,4,24,1,0.3,0.3,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,0,0,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0,0.5,62,20,0,5,0,0.025,0.125,1,0,0,0,0,0,0,0,0,4,101,10.875,0,24,90,0,8,6.5,0,6,1.2,0.8,0,0.5,0,1,0,0,0,0.38], // KHK SR0.5-100; https://catalog.khkgears.us/item/racks/steel-racks-sr/sr0-5-100
 [0,16,20,16,25,10,3,23,3,55,110,4,24,1,0.3,0.3,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,0,0,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0,0.8,38,20,0,8,0,0.04000000000000001,0.2,1,0,0,0,0,0,0,0,0,4,101,10.5,0,24,90,0,8,6.5,0,6,1.2,0.8,0,0.5,0,1,0,0,0,0.38], // KHK SR0.8-100; https://catalog.khkgears.us/item/racks/steel-racks-sr/sr0-8-100
 [0,16,20,16,25,10,3,23,3,55,110,4,24,1,0.3,0.3,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,0,0,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0,1,29,20,0,10,0,0.05,0.25,1,0,0,0,0,0,0,0,0,4,98,9.75,0,24,90,0,8,6.5,0,6,1.2,0.8,0,0.5,0,1,0,0,0,0.38], // KHK SR1-100; https://catalog.khkgears.us/item/racks/steel-racks-sr/sr1-100
 [0,16,20,16,25,10,3,23,3,55,110,4,24,1,0.3,0.3,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,0,0,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0,1.5,20,20,0,15,0,0.07500000000000001,0.375,1,0,0,0,0,0,0,0,0,4,101,16.625,0,24,90,0,8,6.5,0,6,1.2,0.8,0,0.5,0,1,0,0,0,0.38], // KHK SR1.5-100; https://catalog.khkgears.us/item/racks/steel-racks-sr/sr1-5-100
 [0,16,20,16,25,10,3,23,3,55,110,4,24,1,0.3,0.3,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,0,0,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0,2,14,20,0,20,0,0.1,0.5,1,0,0,0,0,0,0,0,0,4,98,20.5,0,24,90,0,8,6.5,0,6,1.2,0.8,0,0.5,0,1,0,0,0,0.38], // KHK SR2-100; https://catalog.khkgears.us/item/racks/steel-racks-sr/sr2-100
 [0,16,20,16,25,10,3,23,3,55,110,4,24,1,0.3,0.3,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,0,0,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0,2.5,11,20,0,25,0,0.125,0.625,1,0,0,0,0,0,0,0,0,4,100,24.375,0,24,90,0,8,6.5,0,6,1.2,0.8,0,0.5,0,1,0,0,0,0.38], // KHK SR2.5-100; https://catalog.khkgears.us/item/racks/steel-racks-sr/sr2-5-100
 [0,16,20,16,25,10,3,23,3,55,110,4,24,1,0.3,0.3,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,0,0,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0,3,9,20,0,30,0,0.15000000000000002,0.75,1,0,0,0,0,0,0,0,0,4,101,28.25,0,24,90,0,8,6.5,0,6,1.2,0.8,0,0.5,0,1,0,0,0,0.38], // KHK SR3-100; https://catalog.khkgears.us/item/racks/steel-racks-sr/sr3-100
 [6,16,20,16,25,10,3,23,3,55,110,4,24,1,0.3,0.3,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,0,0,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0,1,20,20,0,5,0,0.05,0.25,1,0,21.41,0,0,0,0,0,0,4,0,6,0,20,90,0,8,6.5,0,6,1.2,0.8,0,0.5,0,1,0,0,0,0.38], // KHK SM1-20 (1:1); https://khkgears.net/pdf/2023/miter-gears.pdf#page=14
 [8,16,20,16,25,10,3,23,3,55,110,4,24,1,0.3,0.3,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,0,0,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0,1.25,20,20,0,6,0,0.0625,0.3125,1,0,26.77,0,0,0,0,0,0,4,0,6,0,20,90,0,8,6.5,0,6,1.2,0.8,0,0.5,0,1,0,0,0,0.38], // KHK SM1.25-20 (1:1); https://khkgears.net/pdf/2023/miter-gears.pdf#page=14
 [8,16,20,16,25,10,3,23,3,55,110,4,24,1,0.3,0.3,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,0,0,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0,1.5,20,20,0,8,0,0.07500000000000001,0.375,1,0,32.12,0,0,0,0,0,0,4,0,6,0,20,90,0,8,6.5,0,6,1.2,0.8,0,0.5,0,1,0,0,0,0.38], // KHK SM1.5-20 (1:1); https://khkgears.net/pdf/2023/miter-gears.pdf#page=14
 [12,16,20,16,25,10,3,23,3,55,110,4,24,1,0.3,0.3,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,0,0,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0,2,20,20,0,10,0,0.1,0.5,1,0,42.83,0,0,0,0,0,0,4,0,6,0,20,90,0,8,6.5,0,6,1.2,0.8,0,0.5,0,1,0,0,0,0.38], // KHK SM2-20 (1:1); https://khkgears.net/pdf/2023/miter-gears.pdf#page=14
 [6,16,20,16,25,10,3,23,3,55,110,4,24,1,0.3,0.3,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,0,0,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0,1,25,20,0,6,0,0.05,0.25,1,0,26.41,0,0,0,0,0,0,4,0,6,0,25,90,0,8,6.5,0,6,1.2,0.8,0,0.5,0,1,0,0,0,0.38], // KHK SM1-25 (1:1); https://khkgears.net/pdf/2023/miter-gears.pdf#page=14
 [10,16,20,16,25,10,3,23,3,55,110,4,24,1,0.3,0.3,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,0,0,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0,1.5,25,20,0,9,0,0.07500000000000001,0.375,1,0,39.62,0,0,0,0,0,0,4,0,6,0,25,90,0,8,6.5,0,6,1.2,0.8,0,0.5,0,1,0,0,0,0.38], // KHK SM1.5-25 (1:1); https://khkgears.net/pdf/2023/miter-gears.pdf#page=14
 [12,16,20,16,25,10,3,23,3,55,110,4,24,1,0.3,0.3,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,0,0,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0,2,30,20,0,12,0,0.1,0.5,1,0,62.83,0,0,0,0,0,0,4,0,6,0,30,90,0,8,6.5,0,6,1.2,0.8,0,0.5,0,1,0,0,0,0.38], // KHK SM2-30 (1:1); https://khkgears.net/pdf/2023/miter-gears.pdf#page=14
 [10,16,20,16,25,10,3,23,3,55,110,4,24,1,0.3,0.3,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,0,0,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0,1.5,40,20,0,10,0,0.07500000000000001,0.375,1,0,61.34164078649987,0,0,0,0,0,0,4,0,6,0,20,90,0,8,6.5,0,6,1.2,0.8,0,0.5,0,1,0,0,0,0.38], // KHK SB1.5-4020 (аналог); https://khkgears.net/pdf/2023/bevel-gears.pdf#page=13
 [8,16,20,16,25,10,3,23,3,55,110,4,24,1,0.3,0.3,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,0,0,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0,1.5,20,20,0,10,0,0.07500000000000001,0.375,1,0,32.683281572999746,0,0,0,0,0,0,4,0,6,0,40,90,0,8,6.5,0,6,1.2,0.8,0,0.5,0,1,0,0,0,0.38], // KHK SB1.5-2040 (аналог); https://khkgears.net/pdf/2023/bevel-gears.pdf#page=13
 [12,16,20,16,25,10,3,23,3,55,110,4,24,1,0.3,0.3,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,0,0,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0,2,40,20,0,15,0,0.1,0.5,1,0,81.78885438199983,0,0,0,0,0,0,4,0,6,0,20,90,0,8,6.5,0,6,1.2,0.8,0,0.5,0,1,0,0,0,0.38], // KHK SB2-4020 (аналог); https://khkgears.net/pdf/2023/bevel-gears.pdf#page=13
 [12,16,20,16,25,10,3,23,3,55,110,4,24,1,0.3,0.3,0,0,0,0.3,10,1.5,0,0,0,14,0,6,20,2.5,0,0,0,12,6,9,4,1,8,3,0.5,14.7,20.3,20,14,24,60,45,90,40,2,2,0,3,0.8,5,4,10,60,4,6.5,0,0,6,3,14,0.75,1,10,2,1,4,5,4,18,2.5,0,0,0,5,4,10,2,6,1.5,4,3,0.3,25,12,6,8,16,5,10,1.2,6,1,11,4,3,10,7,12,18,35,1.5,6,8,2,3,5,0.3,0,1,7.5,2,1,2,0.8,0,0,1,1,90,90,0,0,0.5,0.5,0,0,0,0,2,20,20,0,15,0,0.1,0.5,1,0,43.57770876399967,0,0,0,0,0,0,4,0,6,0,40,90,0,8,6.5,0,6,1.2,0.8,0,0.5,0,1,0,0,0,0.38] // KHK SB2-2040 (аналог); https://khkgears.net/pdf/2023/bevel-gears.pdf#page=13
];
activeProfile = GearPreset>0 ? ref_kind[GearPreset-1] : Profile;
function gear_row() = GearPreset>0 ? ref_rows[GearPreset-1] : gear_defaults[Profile-50];
function gx(k,i=0)=gear_keys[i]==k?i:gx(k,i+1);
function g(k)=let(i=gx(k)) gear_inputs[i]==-999 ? gear_row()[len(keys)+i] : gear_inputs[i];

function ix(k,i=0)=keys[i]==k?i:ix(k,i+1);
function v(k)=let(i=ix(k)) inputs[i]==-999 ? (activeProfile<50 ? default_values[Profile][i] : gear_row()[i]) : inputs[i];
function R(k="od")=(v(k)+v("outerOffset"))/2;
function r(k="id")=(v(k)+v("clearance"))/2;
H=v("height"); C=v("ch"); I=v("ich");
function clamp(x,a,b)=min(max(x,a),b);
function Tmajor(d,inn)= (d+(inn?v("clearance"):v("outerOffset")-v("clearance")))/2;
function Tdepth(p,form,inn,custom)=custom>0?custom:p*(form==1?.640327:(inn?.541266:.613434));
function Tminor(d,p,f,inn,custom)=Tmajor(d,inn)-Tdepth(p,f,inn,custom);
module bore(rr,h,z=-E,face=0){
 assert(rr>0&&h>0);
 translate([0,0,z]) cylinder(r=rr,h=h+2*E);
 if(face>0){translate([0,0,z+E])cylinder(r1=rr+face,r2=rr,h=face);translate([0,0,z+h-face+E])cylinder(r1=rr,r2=rr+face,h=face);}
}
module cylch(rr,h,c=C,n=Quality){
 assert(rr>c&&h>2*c&&c>=0);
 if(c==0)cylinder(r=rr,h=h,$fn=n);
 else union(){cylinder(r1=rr-c,r2=rr,h=c,$fn=n);translate([0,0,c]) cylinder(r=rr,h=h-2*c,$fn=n);translate([0,0,h-c]) cylinder(r1=rr,r2=rr-c,h=c,$fn=n);}
}
module ring(rr,ri,h,c=C,ci=I){assert(rr-c-ri-ci>E&&ri>E&&h>2*max(c,ci));difference(){cylch(rr,h,c);bore(ri,h,-E,ci);}}
module rev(pts){rotate_extrude(convexity=10)polygon(pts);}
module bodypath(pts){rev(concat([[0,pts[0][1]]],pts,[[0,pts[len(pts)-1][1]]]));}
function wave(x,f,inn)=let(a=abs(((x+.5)%1+1)%1-.5),fil=.137329,t=fil*sin(62.5),y=fil*(1-cos(62.5))) f==1?clamp(a<=t?(fil-sqrt(max(0,fil*fil-a*a)))/.640327:a>=.5-t?1-(fil-sqrt(max(0,fil*fil-(.5-a)*(.5-a))))/.640327:(y+(a-t)*tan(62.5))/.640327,0,1):clamp((a-(inn?.125:.0625))/(.5-.0625-(inn?.125:.0625)),0,1);
// Actual sampled helix. Twist sign follows OpenSCAD's left-hand convention.
module threadsolid(major,p,f,inn,left,d,h){
 assert(p>=.25&&p<=30&&h>=p*1.25&&h/p<=100&&major-d>.05&&d>0,"Invalid thread dimensions or too many turns");
 n=max(32,min(72,Quality));
 linear_extrude(height=h,twist=(left?1:-1)*360*h/p,slices=ceil(h/p*18),convexity=18)
 polygon([for(j=[0:n-1])let(a=360*j/n,q=major-d*wave(j/n,f,inn))[q*cos(a),q*sin(a)]]);
}
module thread1(h,inn=true,z=0,offset=0){
 d=Tdepth(v("pitch"),v("threadType"),inn,v("threadDepth"));
 translate([0,0,z]) threadsolid(Tmajor(v("threadD"),inn)+offset,v("pitch"),v("threadType"),inn,v("left")==1,d,h);
}
module thread2(h,inn=true,z=0,offset=0){
 d=Tdepth(v("pitch2"),v("threadType2"),inn,v("threadDepth2"));
 translate([0,0,z]) threadsolid(Tmajor(v("threadD2"),inn)+offset,v("pitch2"),v("threadType2"),inn,v("left2")==1,d,h);
}
module hex(af,h,c=0,s=6){cylch(af/(2*cos(180/s)),h,c,s);}
module gripbody(d,h,c=C,s=6){if(v("gripHex")==1)hex(d+v("outerOffset"),h,c,s);else cylch((d+v("outerOffset"))/2,h,c);}
module inner1(h,len=0,z=0){
 a=len==0?h:len; rr=Tmajor(v("threadD"),true);
 assert(a<=h&&a>0);
 if(a<h)translate([0,0,z-E]) cylinder(r=rr,h=h-a+2*E);
 thread1(a+2*E,true,z+h-a-E);
}
module brad(rr,depth,count,h,z0=0){
 assert(rr>.05&&depth>0&&count>=1&&count<=20&&floor(count)==count&&h>count*.3);
 q=h/count;
 pts=concat([[rr,z0]], [for(j=[0:count-1])each [[rr+depth,z0+(j+.12)*q],[rr+depth,z0+(j+.23)*q],[rr,z0+(j+.95)*q],[rr,z0+(j+1)*q]]]);
 bodypath(pts);
}
module ccbox(x,y,h,c=0){assert(x>2*c&&y>2*c&&h>0);linear_extrude(h)polygon(c>0?[[-x/2+c,-y/2],[x/2-c,-y/2],[x/2,-y/2+c],[x/2,y/2-c],[x/2-c,y/2],[-x/2+c,y/2],[-x/2,y/2-c],[-x/2,-y/2+c]]:[[-x/2,-y/2],[x/2,-y/2],[x/2,y/2],[-x/2,y/2]]);}
module zbox(x,y,z,a,b,c){translate([x,y,z])cube([a,b,c]);}
module xz(pts,w){translate([0,w/2,0])rotate([90,0,0])linear_extrude(w)polygon(pts);}
module yz(pts,w){rotate([0,0,90])xz(pts,w);}
module cylY(rr,h,x,y,z){translate([x,y,z])rotate([-90,0,0])cylinder(r=rr,h=h);}
module cylX(rr,h,x,y,z){translate([x,y,z])rotate([0,90,0])cylinder(r=rr,h=h);}
module annsector(ri,ro,a,half,h){assert(ro>ri&&half>0);linear_extrude(h)polygon(concat([for(i=[0:12])let(t=a-half+2*half*i/12)[ro*cos(t),ro*sin(t)]],[for(i=[12:-1:0])let(t=a-half+2*half*i/12)[ri*cos(t),ri*sin(t)]]));}
module arcTube(rr,ri,b,a){assert(b>rr&&rr>ri&&a>0&&a<181);rotate_extrude(angle=a,convexity=10)translate([b,0])difference(){circle(rr);circle(ri);}}
module boreShape(rr,mode,flat,keyW,keyD,h){
 assert(mode==0||mode==1||mode==2);
 if(mode==1&&flat<2*rr){assert(flat>rr);intersection(){bore(rr,h);translate([-rr-1,-rr-1,-2*E])cube([flat+1,2*rr+2,h+.1]);}}
 else if(mode==2){assert(keyW>0&&keyW<2*rr&&keyD>0);union(){bore(rr,h);zbox(0,-keyW/2,-E,rr+keyD,keyW,h+2*E);}}
 else bore(rr,h);
}
module boreBushing(mode=0){
 rr=R();ri=r();flat=v("flatDistance")+v("clearance");kw=v("keyWidth")+v("clearance");kd=v("keyDepth");
 maxR=mode==2?sqrt(pow(ri+kd,2)+pow(kw/2,2)):ri;
 assert(rr-C-I-maxR>E);
 difference(){cylch(rr,H);boreShape(ri,mode,flat,kw,kd,H);}
}
module reducer(e=0){
 a=R();b=R("od2");ri=r();rj=r("id2");l=v("lead");
 assert(min(a-ri,b-rj)>C+I+E&&l>=0&&2*l<H);
 difference(){
  union(){if(l>0)cylinder(r=a,h=l);hull(){translate([0,0,l-E])cylinder(r=a,h=2*E);translate([e,0,H-l-E])cylinder(r=b,h=2*E);}if(l>0)translate([e,0,H-l])cylinder(r=b,h=l);}
  union(){translate([0,0,-E])cylinder(r=ri,h=l+2*E);hull(){translate([0,0,l-E])cylinder(r=ri,h=2*E);translate([e,0,H-l-E])cylinder(r=rj,h=2*E);}translate([e,0,H-l-E])cylinder(r=rj,h=l+2*E);}
 }
}
module portBarb(len,crest,depth,n,start,lead){
 assert(len>start+lead&&n>=0&&n<=20&&floor(n)==n);
 if(n==0||depth==0)cylinder(r=crest,h=len);
 else{root=crest-depth;assert(root>E&&len-start-lead>n*.15);
 bodypath([[root,0],[root,start]]);
 brad(root,depth,n,len-start-lead+E,start-E);
 if(lead>0)translate([0,0,len-lead-E])cylinder(r=root,h=lead+E);
 }
}
module pipeJoint(kind){
 rr=R();ri=r();br=R("branchOD");bi=r("branchID");len=v("runLength");bl=v("branchLength");a=kind==23?v("branchAngle"):90;
 assert(rr>ri&&br>bi&&len>2*rr&&bl>rr&&a>0&&a<180);
 module orient(a){rotate([0,0,a])rotate([0,90,0])children();}
 if(kind==23){
  n=v("barbs");dep=v("barbH");lead=v("lead");node=max(rr-(n>0?dep:0),br-(n>0?dep:0));nodeI=max(ri,bi);split=max(node,br/tan(a)+E);
  assert(a>=15&&a<=75&&node>nodeI&&len>node+lead&&bl>split+lead&&rr-dep>ri&&br-dep>bi);
  translate([0,0,max(rr,br)])difference(){
   union(){sphere(node);orient(180)portBarb(len,rr,dep,n,node,lead);for(t=[-a,a])orient(t)portBarb(bl,br,dep,n,split,lead);}
   union(){sphere(nodeI);orient(180)cylinder(r=ri,h=len+E);for(t=[-a,a])orient(t)cylinder(r=bi,h=bl+E);}
  }
 }else translate([0,0,max(rr,br)]) difference(){
  union(){cylX(rr,len,-len/2,0,0);cylY(br,bl,0,0,0);if(kind==22)cylY(br,bl,0,-bl,0);}
  union(){cylX(ri,len+2*E,-len/2-E,0,0);cylY(bi,bl+E,0,0,0);if(kind==22)cylY(bi,bl+E,0,-bl-E,0);
   if(kind==22&&v("innerThreadLen")>0){
    t=v("innerThreadLen");eq=v("od")==v("branchOD")&&v("id")==v("branchID");
    assert(t<min(len/2-br,bl-rr)&&Tmajor(v("threadD"),true)<rr&&Tminor(v("threadD"),v("pitch"),v("threadType"),true,v("threadDepth"))>=ri);
    for(a=[0,180])orient(a)thread1(t+E,true,len/2-t);
    if(eq){for(a=[90,270])orient(a)thread1(t+E,true,bl-t);}
    else{assert(Tmajor(v("threadD2"),true)<br&&Tminor(v("threadD2"),v("pitch2"),v("threadType2"),true,v("threadDepth2"))>=bi);
     for(a=[90,270])orient(a)thread2(t+E,true,bl-t);}
   }
  }
 }
}
module profile(k){
 rr=R();ri=r(); off=v("eccentricity"); b=r("boltDiameter");
 if(k==0||k==2)ring(rr,ri,H);
 else if(k==1){f=R("flange");fh=v("flangeH");assert(f>rr&&fh>2*C&&H>fh);difference(){union(){cylch(f,fh);translate([0,0,fh-E])cylinder(r=rr,h=H-fh+E);}bore(ri,H,-E,I);}}
 else if(k==3){s=v("step");assert(s>2*C&&H-s>2*C&&rr-ri>C+I&&R("od2")-r("id2")>C+I);difference(){union(){cylinder(r=rr,h=s);translate([0,0,s])cylinder(r=R("od2"),h=H-s);}union(){bore(ri,s);translate([0,0,s-E])bore(r("id2"),H-s+E);}}}
 else if(k==4||k==31)reducer(k==31?off:0);
 else if(k==5){s=v("step");l=v("lead");br=R("barb");assert(rr>ri&&br>ri&&H>s+l+E);difference(){union(){cylch(rr,s,0);brad(br,v("barbH"),v("barbs"),H-s-l,s-E);translate([0,0,H-l-E*2])cylinder(r=br,h=l+2*E);}bore(ri,H,-E,I);}}
 else if(k==6){assert(rr-Tmajor(v("threadD"),true)>C+E);difference(){gripbody(v("od"),H);inner1(H,v("innerThreadLen"));}}
 else if(k==7){l=v("threadLen");assert(l>0&&l<H&&Tminor(v("threadD2"),v("pitch2"),v("threadType2"),false,v("threadDepth2"))>Tmajor(v("threadD"),true)+E);difference(){union(){thread2(l+E,false);translate([0,0,l])gripbody(v("grip"),H-l);}inner1(H,v("innerThreadLen"));}}
 else if(k==8){assert(rr-ri-abs(off)>C+I);difference(){cylch(rr,H);translate([off,0,0])bore(ri,H,-E,I);}}
 else if(k==9){s=v("splitGap");sp=v("boltSpacing")/2;lug=v("clampLug");assert(rr>ri&&sp-b>ri&&sp+b<rr+lug&&s>0&&s<2*ri&&H>2*b);difference(){union(){ring(rr,ri,H);if(lug>0)for(x=[-1,1])translate([x*(rr+lug/2-.2),0,H/2])cube([lug+.5,4*b,H],center=true);}zbox(-rr-lug-1,-s/2,-E,2*(rr+lug+1),s,H+2*E);for(x=[-sp,sp]){cylY(b,2*(rr+lug+1),x,-rr-lug-1,H/2);if(v("tapDepth")>0)cylY(b*1.5,v("tapDepth")+2,x,sqrt(max(0,rr*rr-x*x))-v("tapDepth"),H/2);}}}
 else if(k==10){n=v("holes");pc=v("pcd")/2;assert(n>=2&&floor(n)==n&&pc-b>ri+I&&rr-C>pc+b+I&&2*pc*sin(180/n)>2*b);difference(){ring(rr,ri,H);for(i=[0:n-1])rotate([0,0,(i+.5)*360/n])translate([pc,0,0])bore(b,H,-E,I);}}
 else if(k==11){n=v("splineCount");w=v("splineWidth")+v("clearance");major=r("splineMajor");assert(n>=3&&floor(n)==n&&major>ri&&rr-C>major+I&&w<2*ri*sin(180/n));difference(){cylch(rr,H);bore(ri,H,-E,I);for(i=[0:n-1])rotate([0,0,i*360/n])zbox(0,-w/2,-E,sqrt(major*major-w*w/4),w,H+2*E);}}
 else if(k==12){bnd=v("bendRadius");a=v("angle");l=v("lead");translate([-bnd,0,rr])arcTube(rr,ri,bnd,a);if(l>0){translate([0,-l,rr])rotate([-90,0,0])ring(rr,ri,l+E,0,0);translate([-bnd+bnd*cos(a),bnd*sin(a),rr])rotate([0,0,a])rotate([-90,0,0])ring(rr,ri,l+E,0,0);}}
 else if(k==13||k==22||k==23)pipeJoint(k);
 else if(k==14){l=v("threadLen");major=Tmajor(v("threadD"),false);minor=Tminor(v("threadD"),v("pitch"),v("threadType"),false,v("threadDepth"));big=rr+(H-l)/24;assert(H>l&&big>=major&&minor>ri&&rr>ri);difference(){union(){cylinder(r1=rr,r2=big,h=H-l+E);thread1(l,false,H-l);}bore(ri,H,-E,I);zbox(0,-v("slotWidth")/2,-E,big+1,v("slotWidth"),H+2*E);}}
 else if(k==15){f=R("flange");fh=v("flangeH");sh=fh+v("panelThickness");s=v("snapHeight");n=v("snapTabs");sl=v("slotWidth");assert(f>rr&&H>sh+.2&&n>=2&&floor(n)==n&&rr>ri&&s>0&&sl<2*ri*sin(180/n));difference(){union(){cylinder(r=f,h=fh);translate([0,0,fh-E])cylinder(r=rr,h=H-fh+E);translate([0,0,sh])cylinder(r1=rr+s,r2=rr,h=H-sh);}bore(ri,H,-E,I);for(i=[0:n-1])rotate([0,0,360*i/n])zbox(0,-sl/2,fh+E,rr+s+1,sl,H-fh);}}
 else if(k==16){l=v("maleLength");dep=v("blindDepth");assert(dep<H&&v("grip")/2>Tmajor(v("threadD"),true)&&l>0);difference(){union(){thread2(l+E,false);translate([0,0,l])hex(v("grip"),H,C);}inner1(dep+E,v("innerThreadLen"),H+l-dep);}}
 else if(k==17||k==24)boreBushing(k==17?2:1);
 else if(k==18){assert(H<2*rr&&sqrt(rr*rr-H*H/4)>ri+I);difference(){intersection(){translate([0,0,H/2])sphere(rr);cylinder(r=rr+1,h=H);}bore(ri,H,-E,I);}}
 else if(k==19||k==20)tubePlug(k==20);
 else if(k==21){t=v("tubeWall");l=v("lead");z=H-l;assert(z>t&&rr>t&&l>=0);difference(){bodypath(concat([[rr,0]],[for(a=[0:3:90])[rr*cos(a),l+z*sin(a)]]));bodypath(concat([[(rr-t),-E]],[for(a=[0:3:90])let(N=sqrt(pow(cos(a)/rr,2)+pow(sin(a)/z,2)))[max(0,rr*cos(a)-t*cos(a)/rr/N),l+z*sin(a)-t*sin(a)/z/N]]));}}
 else if(k==25)jawSet();
 else if(k==26)duct();
 else if(k==27||k==28)threadPair(k);
 else if(k==29){dep=v("blindDepth");depT=v("innerThreadLen")==0?dep:v("innerThreadLen");d=v("gripHex")==1?v("grip"):v("od");assert(dep<H&&depT<=dep&&d/2>Tmajor(v("threadD"),true)+C);difference(){gripbody(d,H);inner1(dep,depT,H-dep+E);}}
 else if(k==30){l=v("threadLen");assert(l>0&&H>l+2*C);union(){thread1(l+E,false);translate([0,0,l])gripbody(v("gripHex")==1?v("grip"):v("od"),H-l,C,4);}}
 else if(k==32)doubleBarb();
 else if(k==33||k==35)bulkSet(k);
 else if(k==34)shaftSupport();
 else if(k==36)starKnob();
 else if(k==37)tieSaddle();
 else if(k==38)pclip();
 else if(k==39)hinge();
 else if(k==40){f=R("flange");fh=v("flangeH");assert(f>rr&&H>fh&&fh>2*C);difference(){union(){cylch(rr,H-fh,C);translate([0,0,H-fh-E])cylch(f,fh+E,C);}if(v("id")>0)bore(ri,H,-E,I);}}
 else if(k==41)tNut();
 else if(k==42)handle();
 else if(k==43)gusset();
 else if(k==44)dinRail();
 else if(k==45)foot();
 else if(k==46)pulley();
 else if(k==47)roller();
 else if(k==48)handwheel();
 else if(k==49)ballCatch();
}
module tubePlug(threaded){
 rr=R();w=v("tubeWall");hp=v("plugHead");crest=rr-w;rb=v("ribHeight");n=v("ribs");square=v("tubeShape")==1;insert=H-hp;core=crest-(n>0?rb:0);tip=core-min(.45,core*.08,w*.24);
 assert(core>E&&tip>0&&H>hp&&hp>2*C&&n>=0&&n<=64&&floor(n)==n&&C<w);
 module sh(rad,h,sq){if(sq)ccbox(rad*2,rad*2,h,min(C,rad/4));else cylinder(r=rad,h=h);}
 difference(){
  union(){translate([0,0,insert-E])sh(rr,hp+E,square);sh(core,insert,square&&!threaded);
   if(n>0)for(j=[0:n-1])translate([0,0,(j+.1)*insert/n])sh(crest,insert/n*.35,square&&!threaded);}
  if(threaded){dep=v("blindDepth");tlen=v("innerThreadLen")>0?v("innerThreadLen"):dep;assert(dep<H&&tlen<=dep&&core>Tmajor(v("threadD"),true));translate([0,0,0])inner1(dep+E,tlen,H-dep);}
  else{shell=min(2,max(.5,core*.20));ri=core-shell+v("clearance")/2;assert(ri>I&&tip>ri+I);translate([0,0,-E])sh(ri,insert+E,square);}
 }
}
module jawSet(){
 rr=R();d=v("jawDepth");g=v("jawGap");w=v("tubeWall");n=v("jawCount");base=(H-d-2*g)/2;core=rr-w-g;half=180/n/3;spHalf=90/n-half-asin(g/core);sel=v("couplingSide");
 assert(n>=2&&n<=6&&floor(n)==n&&base>0&&core>0&&spHalf>1&&g>0&&g<d/2&&sel>=0&&sel<=4);
 module hub(A){
  ri=A?r():r("id2");mode=v(A?"jawBoreA":"jawBoreB");flat=v(A?"jawFlatA":"flatDistance")+v("clearance");kw=v(A?"jawKeyWidthA":"jawKeyWidthB")+v("clearance");kd=v(A?"jawKeyDepthA":"jawKeyDepthB");
  sd=v(A?"jawScrewDiameterA":"jawScrewDiameterB");sp=v(A?"jawScrewPitchA":"jawScrewPitchB");td=v(A?"jawScrewDepthA":"jawScrewDepthB");sc=v(A?"jawScrewCountA":"jawScrewCountB");ang=v(A?"jawScrewAngleA":"jawScrewAngleB");z0=v(A?"jawScrewOffsetA":"jawScrewOffsetB");z=z0==0?base/2:z0;
  pilot=v(A?"jawScrewModeA":"jawScrewModeB")==1;
  maxR=mode==2?sqrt(pow(ri+kd,2)+pow(kw/2,2)):ri;
  assert(rr-w>maxR+I&&rr-C>maxR+I);
  difference(){union(){cylch(rr,base,min(C,base/3));
    for(j=[0:n-1])translate([0,0,base-E])annsector(rr-w,rr,j*360/n,half,d+E);}
   boreShape(ri,mode,flat,kw,kd,base+d);
   if(sd>0){assert(sc>=1&&sc<=3&&sd/2<min(z,base-z)&&floor(sc)==sc);
    for(j=[0:sc-1])rotate([0,0,ang+j*360/sc])translate([max(0,ri-sd/2-sp),0,z])rotate([0,90,0])
     if(pilot)cylinder(r=(sd+v("clearance"))/2-Tdepth(sp,0,true,td),h=rr+sd);
     else threadsolid((sd+v("clearance"))/2,sp,0,true,false,Tdepth(sp,0,true,td),rr+sd);
   }
  }
 }
 module spider(){union(){cylinder(r=core,h=d);for(j=[0:2*n-1])annsector(core-E,rr,(j+.5)*180/n,spHalf,d);}}
 if(sel==1)hub(true);else if(sel==2)hub(false);else if(sel==3)spider();else if(sel==4){translate([-2*rr-5,0,0])hub(true);spider();translate([2*rr+5,0,0])hub(false);}
 else{hub(true);translate([0,0,base+g])spider();translate([0,0,H])rotate([0,0,180/n])rotate([180,0,0])hub(false);}
}
module duct(){
 w=v("rectWidth");l=v("rectLength");rr=R();t=v("tubeWall");c=v("cornerRadius");lead=v("lead");
 assert(min(w,l)>2*t&&rr>t&&c>=0&&2*lead<H);
 // Polygon hulls create continuous rectangular-to-round transitions.
 module rectpoly(w,l,cr){if(cr>0)offset(r=cr) square([w-2*cr,l-2*cr],center=true);else square([w,l],center=true);}
 difference(){
  union(){linear_extrude(lead+E)rectpoly(w,l,c);hull(){translate([0,0,lead])linear_extrude(E)rectpoly(w,l,c);translate([0,0,H-lead])cylinder(r=rr,h=E);}translate([0,0,H-lead])cylinder(r=rr,h=lead);}
  union(){translate([0,0,-E])linear_extrude(lead+2*E)rectpoly(w-2*t,l-2*t,max(0,c-t));hull(){translate([0,0,lead])linear_extrude(E)rectpoly(w-2*t,l-2*t,max(0,c-t));translate([0,0,H-lead])cylinder(r=rr-t,h=E);}translate([0,0,H-lead])cylinder(r=rr-t,h=lead+E);}
 }
}
module threadPair(k){
 a=v("threadLen");b=v("threadLen2");m=H-a-b;ri=r();
 assert(m>0);
 if(k==27){assert(Tminor(v("threadD"),v("pitch"),v("threadType"),false,v("threadDepth"))>ri&&Tminor(v("threadD2"),v("pitch2"),v("threadType2"),false,v("threadDepth2"))>ri);
  difference(){union(){thread1(a+E,false);translate([0,0,a])hex(v("grip"),m,C);thread2(b+E,false,a+m-E);}bore(ri,H,-E,I);}}
 else{rr=R();r2=R("od2");rA=Tmajor(v("threadD"),true);rB=Tmajor(v("threadD2"),true);rh=v("ribs")>0?v("ribHeight"):0;ca=rr-rh;cb=r2-rh;assert(ca>rA+C&&cb>rB+C);
  difference(){union(){cylinder(r=ca,h=a+E);translate([0,0,a])cylinder(r1=ca,r2=cb,h=m+E);translate([0,0,a+m])cylinder(r=cb,h=b);
    if(rh>0){assert(floor(v("ribs"))==v("ribs")&&v("ribs")<=24);intersection(){cylinder(r=rr,h=a);union(){for(j=[0:v("ribs")-1])rotate([0,0,j*360/v("ribs")])zbox(ca-rh/4,-rh,a*.15,rh*1.5,2*rh,a*.7);}}intersection(){translate([0,0,a+m])cylinder(r=r2,h=b);union(){for(j=[0:v("ribs")-1])rotate([0,0,j*360/v("ribs")])zbox(cb-rh/4,-rh,a+m+b*.15,rh*1.5,2*rh,b*.7);}}}
    if(rh>0){cylinder(r=rr,h=min(1,a*.1));translate([0,0,H-min(1,b*.1)])cylinder(r=r2,h=min(1,b*.1));}}
   thread1(a+E,true,-E);translate([0,0,a-E])cylinder(r=min(rA,rB)-max(v("pitch"),v("pitch2"))*.7,h=m+2*E);thread2(b+E,true,a+m);
  }
 }
}
module doubleBarb(){
 a=v("barbLen1");b=v("barbLen2");fh=v("flangeH");rr=R("barb");rr2=R("barb2");ri=r();ri2=r("id2");h=a+b+fh;l=v("lead");n=v("barbs");n2=v("barbs2");dep=v("barbH");dep2=v("barbH2");
 assert(rr-dep>ri&&rr2-dep2>ri2&&fh>2*C&&a>l&&b>l&&R("flange")>max(rr,rr2));
 difference(){union(){translate([0,0,a])rotate([180,0,0])portBarb(a,rr,dep,n,min(.8,a*.08),l);translate([0,0,a-E])cylinder(r=R("flange"),h=fh+2*E);translate([0,0,a+fh])portBarb(b,rr2,dep2,n2,min(.8,b*.08),l);}
  translate([0,0,-E])cylinder(r=ri,h=a+2*E);translate([0,0,a])cylinder(r1=ri,r2=ri2,h=fh+E);translate([0,0,a+fh])cylinder(r=ri2,h=b+E);}
}
module bulkSet(k){
 a=v("barbLen1");b=v("barbLen2");l=v("threadLen");head=H-l;fh=v("flangeH");f=R("flange");rr=R("barb");rr2=R("barb2");ri=r();ri2=r("id2");nt=v("nutThickness");af=v("nutAcross");sel=v("couplingSide");s=v("splitGap");pw=2*ri+4;pd=min(head-.3,head*.75);major=Tmajor(v("threadD"),false);minor=Tminor(v("threadD"),v("pitch"),v("threadType"),false,v("threadDepth"));
 assert(minor>ri&&l>0&&nt>0&&af/2>major+v("nutClearance")/2&&sel>=0&&sel<=3);
 module nut(){difference(){hex(af,nt,min(C,nt/3));thread1(nt+2*E,true,-E,v("nutClearance")/2);}}
 module insert(){assert(pd>0&&pw>2*ri);difference(){ccbox(pw-.25,pw-.25,pd-.1);bore(ri,pd);zbox(-pw/2-1,-s/2,-E,pw+2,s,pd+2*E);}}
 module body(){
  if(k==33){
   zT=a+max(0,H-a-b-l-fh)/2;zF=zT+l;assert(H+.02>=a+b+l+fh&&rr>ri&&rr2>ri2&&f>major);
   difference(){union(){brad(rr,v("barbH"),v("barbs"),a);translate([0,0,a-E])cylinder(r=minor,h=zT-a+2*E);thread1(l+2*E,false,zT-E);translate([0,0,zF-E])cylinder(r=f,h=H-b-zF+2*E);translate([0,0,H])rotate([180,0,0])brad(rr2,v("barbH2"),v("barbs2"),b);}
    bore(ri,zF+fh/2);translate([0,0,zF+fh/2-E])bore(ri2,H-zF-fh/2+E);}
  }else{
   assert(head>0&&pd>0&&f>pw/sqrt(2)&&s>0);
   difference(){union(){thread1(l+E,false);translate([0,0,l])cylch(f,head,C);}bore(ri,H);translate([0,0,H-pd])ccbox(pw,pw,pd+E);zbox(-f-1,-s/2,-E,2*f+2,s,H+2*E);}
  }
 }
 if(sel==0){body();translate([f+af/2+5,0,0])nut();}
 else if(sel==1)body();else if(sel==2)nut();else if(k==35)insert();else assert(false,"No insert for this profile");
}
module shaftSupport(){
 w=v("rectWidth")+v("outerOffset");l=v("rectLength")+v("outerOffset");sp=v("boltSpacing");rr=R();ri=r();b=r("boltDiameter");fh=v("flangeH");ear=(l-sp)/2;
 assert(ear>(v("mountHoleShape")==1?sqrt(2)*(b+I):b+I)+C&&w/2>rr&&rr>ri+C&&H>fh);
 difference(){union(){hull(){cylinder(r=w/2,h=fh);for(y=[-sp/2,sp/2])translate([0,y,0])cylinder(r=ear,h=fh);}translate([0,0,fh-E])cylch(rr,H-fh+E,C);}
  bore(ri,H);for(y=[-sp/2,sp/2])translate([0,y,-E])if(v("mountHoleShape")==1)ccbox(2*b,2*b,fh+2*E);else cylinder(r=b,h=fh+2*E);}
}
module starKnob(){
 rr=R();neck=rr*.62;n=v("lobes");d=v("lobeDepth");h0=.32*H;dep=v("blindDepth");
 assert(n>=3&&n<=16&&floor(n)==n&&d>0&&rr-d>neck&&H>dep&&dep>0&&neck>(v("insertMode")==0?(v("grip")+v("clearance"))/sqrt(3):Tmajor(v("threadD"),true))&&v("insertMode")>=0&&v("insertMode")<=1);
 difference(){union(){cylinder(r=neck,h=h0+E);translate([0,0,h0])linear_extrude(H-h0)polygon([for(a=[0:360/(n*24):359.999])let(q=rr-d*(1-cos(n*a))/2)[q*cos(a),q*sin(a)]]);}
  if(v("insertMode")==0)translate([0,0,-E])hex(v("grip")+v("clearance"),dep+E);else translate([0,0,-E])inner1(dep+E,v("innerThreadLen"));}
}
module tieSaddle(){
 l=v("rectLength")+v("outerOffset");w=v("rectWidth")+v("outerOffset");tw=v("tieWidth")+v("clearance");tt=v("tieThickness")+v("clearance");b=r("boltDiameter");floor=.38*H;drop=.2*H;
 assert(w>max(tw,3.3*b)&&l>3.3*b&&H-drop-floor-tt>E);
 difference(){intersection(){xz(concat([[-l/2,0],[l/2,0]],[for(i=[0:24])let(u=1-i/12)[l*u/2,H-drop*(1-u*u)]]),w);ccbox(l,w,H+E,C);}
  zbox(-l/2-E,-tw/2,floor,l+2*E,tw,tt);bore(b,H);translate([0,0,.25*H])cylinder(r=1.65*b,h=H);}
}
module pclip(){
 id=r()*2;t=v("strapThickness")+v("outerOffset")/2;w=v("strapWidth")+v("outerOffset");aw=v("armWidth")+v("outerOffset");g=v("splitGap");R=(id+t)/2;lower=-R;upper=lower+t+g;br=v("bendRadius");xB=R+br;xb=id/2+v("mountOffset");b=r("boltDiameter");start=xB+(xb-b-xB)*.35;last=xb+b+min(aw*.25,2+t*.5);
 assert(br>t/2&&upper+br<0&&aw>2*b&&xb-b>xB&&C<(last-start)*.48);
 // Same strip-section construction as 1.2.0: 270 degree wrap and two tangent ears.
 path=concat([[start,lower,-1,0]],
    [for(i=[0:Quality*3/4])let(a=-(90+360*i/Quality))[R*cos(a),R*sin(a),sin(a),-cos(a)]],
    [for(i=[0:Quality/4])let(a=180+360*i/Quality)[xB+br*cos(a),upper+br+br*sin(a),-sin(a),cos(a)]],[[start,upper,1,0]]);
 pts=concat([for(q=path)[q[0]-q[3]*t/2,q[1]+q[2]*t/2]],[for(i=[len(path)-1:-1:0])let(q=path[i])[q[0]+q[3]*t/2,q[1]-q[2]*t/2]]);
 translate([0,0,aw/2])difference(){union(){translate([0,0,-w/2])linear_extrude(w)polygon(pts);for(y=[lower,upper])translate([0,y,0])xz([[start-.05,-aw/2],[last-C,-aw/2],[last,-aw/2+C],[last,aw/2-C],[last-C,aw/2],[start-.05,aw/2]],t);}
  cylY(b,2*t+g+2,xb,lower-t/2-1,0);}
}
module hinge(){
 W=v("rectWidth")+v("outerOffset");L=v("rectLength")+v("outerOffset");t=v("armThickness");pr=v("pinD")/2;ri=pr+v("clearance")/2;R=ri+max(1.05,.68*t);g=v("hingeGap");k=v("knuckles");x0=R+g;b=r("boltDiameter");off=v("mountOffset");sp=v("boltSpacing");q=L/k;sel=v("couplingSide");
 assert(k>=3&&k%2==1&&floor(k)==k&&g>0&&q>g&&off>x0+b+C&&W/2>off+b+C&&L/2>sp/2+b+C);
 module leaf(odd){
  mirror([odd?1:0,0,0])difference(){union(){translate([(x0+W/2)/2,0,0])ccbox(W/2-x0,L,t,C);
   for(i=[odd?1:0:2:k-1])let(y0=-L/2+i*q+(i==0?0:g/2),y1=-L/2+(i+1)*q-(i==k-1?0:g/2)){cylY(R,y1-y0,0,y0,R);zbox(0,y0,0,x0+min(t*.5,.8),y1-y0,t);}}
   cylY(ri,L+2*E,0,-L/2-E,R);for(y=[-sp/2,sp/2])translate([off,y,-E])cylinder(r=b,h=t+2*E);}
 }
 module pin(){union(){cylinder(r=pr+max(.7,.3*t),h=max(.9,.45*t));cylinder(r=pr,h=L+g+max(.9,.45*t));}}
 if(sel==1)leaf(false);else if(sel==2)leaf(true);else if(sel==3)pin();else{translate([R+pr+3,0,0])leaf(false);translate([-R-pr-3,0,0])leaf(true);pin();}
}
module tNut(){
 W=v("rectWidth")+v("outerOffset");L=v("rectLength")+v("outerOffset");N=v("slotWidth2")+v("outerOffset");hf=v("flangeH");rr=Tmajor(v("threadD"),true);assert(N<W&&N/2>rr&&hf<H&&L/2>rr);
 difference(){union(){ccbox(W,L,hf,C);translate([0,0,hf-E])ccbox(N,L,H-hf+E,C);}
 if(v("insertMode")==0)inner1(H,v("innerThreadLen"));
 else{nt=v("nutThickness");af=v("nutAcross")+v("clearance");assert(nt<hf&&af>2*rr);translate([0,0,-E])rotate([0,0,15])hex(af,nt+E);bore(rr,H);}}
}
module handle(){
 l=v("rectLength")+v("outerOffset");w=v("armWidth")+v("outerOffset");t=v("armThickness");leg=v("legHeight");sp=v("boltSpacing");b=r("boltDiameter");d=v("blindDepth");half=(l-sp)/2;inner=sp-l/2;
 assert(l>sp&&half>b+I&&w>2*b&&leg>0&&d<leg+t&&inner>0);
 difference(){xz([[-l/2,0],[-inner,0],[-inner,leg],[inner,leg],[inner,0],[l/2,0],[l/2,leg+t-C],[l/2-C,leg+t],[-l/2+C,leg+t],[-l/2,leg+t-C]],w);
  if(v("boltDiameter")>0)for(x=[-sp/2,sp/2])translate([x,0,-E])cylinder(r=b,h=d+E);}
}
module gusset(){
 w=v("rectWidth")+v("outerOffset");l=v("rectLength")+v("outerOffset");t=v("armThickness");rib=v("strapThickness");off=v("mountOffset");step=v("boltSpacing");slot=v("slotWidth2")+v("clearance");b=2*r("boltDiameter");n=v("holes");
 assert(n>=1&&floor(n)==n&&w>2*rib+b&&min(l,H)>off+(n-1)*step+slot/2+C&&off-slot/2>t&&step>slot);
 difference(){union(){translate([0,l/2,0])ccbox(w,l,t,C);translate([0,t/2,0])xz([[-w/2,0],[w/2,0],[w/2,H-C],[w/2-C,H],[-w/2+C,H],[-w/2,H-C]],t);for(x=[-w/2+rib/2,w/2-rib/2])translate([x,0,0])yz([[t*.6,t*.6],[l*.83,t*.6],[t*.6,H*.83]],rib);}
  for(i=[0:n-1])let(z=off+i*step){translate([0,z,-E])ccbox(b,slot,t+2*E,min(.45,b*.1));translate([0,t+E,z])rotate([90,0,0])ccbox(b,slot,t+2*E,min(.45,b*.1));}}
}
module dinRail(){
 w=v("rectWidth")+v("outerOffset");l=v("rectLength")+v("outerOffset");rail=v("railWidth")+v("clearance");lip=v("railLip");t=v("armThickness");web=v("strapThickness");off=v("mountOffset");sp=v("boltSpacing");z=H-t;toe=web*.62;side=rail/2;rowx=w/2-off;b=r("boltDiameter");
 assert(z>toe&&side>lip&&l/2>side+web&&off>b+C&&rowx>b&&l/2>sp/2+b+C&&sp/2-b>side+web);
 hook=[[side+web,0],[side+web,z+E],[side,z+E],[side,toe],[side-lip,toe],[side-lip,.5*toe],[side-.28*lip,0]];
 difference(){union(){translate([0,0,z])ccbox(w,l,t,C);yz(hook,.8*w);for(x=[-.24*w,.24*w])translate([x,0,0])yz([for(p=hook)[-p[0],p[1]]],.32*w);}
  for(x=[-rowx,rowx])for(y=[-sp/2,sp/2])translate([x,y,z-E])if(v("mountHoleShape")==1)ccbox(2*b,2*b,t+2*E);else cylinder(r=b,h=t+2*E);}
}
module foot(){
 rr=R();boss=R("grip");f=v("flangeH");dep=v("blindDepth");c=v("cornerRadius");
 assert(H>dep&&f>0&&f<H&&rr>boss&&boss>Tmajor(v("threadD"),true)&&c<f);
 difference(){union(){cylch(rr,f,min(c,f/2-E));translate([0,0,f-E])cylch(boss,H-f+E,C);}
  translate([0,0,H-dep])inner1(dep+E,v("innerThreadLen"));}
}
module pulley(){
 n=v("toothCount");p=v("beltPitch");d=v("toothDepth");w=v("beltWidth");hf=v("flangeH");f=R("flange");rr=(n*p/PI-.172*p+v("outerOffset"))/2;ri=r();h=w+2*hf;
 assert(n>=6&&n<=250&&floor(n)==n&&p>0&&d>0&&rr-d>ri&&hf>=0&&w>0&&(hf==0||f>rr));
 difference(){union(){if(hf>0)cylch(f,hf,min(C,hf/3));translate([0,0,max(0,hf-E)])linear_extrude(w+(hf>0?2*E:0))polygon([for(j=[0:n-1])for(q=[[0,0],[.15,0],[.26,1],[.5,1],[.74,1],[.85,0]])let(a=360*(j+q[0])/n,k=rr-d*q[1])[k*cos(a),k*sin(a)]]);if(hf>0)translate([0,0,hf+w])cylch(f,hf,min(C,hf/3));}bore(ri,h,-E,I);}
}
module roller(){
 rr=R();ri=r();g=v("grooveWidth");d=v("grooveDepth");rs=r("bearingOD");b=v("bearingWidth");
 assert(rr-d>max(ri,b>0?rs:0)&&g>=0&&g<H&&b>=0&&b<H&&2*C<H);
 difference(){bodypath(concat([[rr-C,0],[rr,C]],d>0?[for(i=[0:24])[rr-d*pow(sin(180*i/24),2),(H-g)/2+g*i/24]]:[],[[rr,H-C],[rr-C,H]]));bore(ri,H,-E,I);if(b>0)translate([0,0,H-b])cylinder(r=rs,h=b+E);}
}
module handwheel(){
 rr=R();ri=r();rim=v("rimThickness");f=R("flange");fh=v("flangeH");n=v("spokeCount");sw=v("spokeWidth");hi=min(fh,H);s=(f+ri)/2;end=rr-rim*.45;handleLen=v("handleLength");hr=R("handleDiameter");
 assert(rr-rim>f&&f>ri&&sw>0&&n>=2&&floor(n)==n&&sqrt(end*end+pow(.425*sw,2))<rr);
 difference(){union(){ring(rr,rr-rim,H,C,C);cylch(f,fh,C);for(i=[0:n-1])rotate([0,0,i*360/n])translate([0,0,hi*.24])linear_extrude(hi*.52)polygon([[s,-sw/2],[end,-sw*.425],[end,sw*.425],[s,sw/2]]);
 if(handleLen>0)translate([rr-max(hr+C,rim/2),0,H*.5])cylinder(r=hr,h=H*.5+handleLen);}
 bore(ri,fh,-E,I);}
}
module ballCatch(){
 l=v("rectLength")+v("outerOffset");w=v("rectWidth")+v("outerOffset");d=v("ballDiameter");seat=(d+v("clearance"))/2;dep=v("springDepth");g=v("strikeGap");b=r("boltDiameter");sp=v("boltSpacing");slot=d*.825;cy=w*.16;cz=H*.55;back=-w*.2;sel=v("couplingSide");
 assert(g>0&&g<d*.36&&dep>seat*1.12&&sp/2>b+slot+dep&&l/2>sp/2+b+C&&H-cz>seat&&cz>seat);
 module housing(){difference(){ccbox(l,w,H,C);zbox(-slot,back,-E,2*slot,w/2-back+E,H+2*E);for(sign=[-1,1]){translate([sign*sp/2,0,-E])cylinder(r=b,h=H+2*E);for(q=[[seat,seat*1.12],[seat*.74,dep]])cylX(q[0],q[1]+.1,sign>0?slot-.1:-slot-q[1],cy,cz);}}}
 module strike(){flank=slot-g;tip=flank*.62;neck=flank*.67;base=w*.49;pl=w*.6;ty=back+.15;difference(){union(){translate([0,base+pl/2,0])ccbox(l,pl,H,C);linear_extrude(H)polygon([[-flank,base+.075],[-neck,cy],[-flank,cy-(cy-ty)*.45],[-tip,ty],[tip,ty],[flank,cy-(cy-ty)*.45],[neck,cy],[flank,base+.075]]);}for(x=[-sp/2,sp/2])translate([x,base+pl/2,-E])cylinder(r=b,h=H+2*E);}}
 if(sel==1)housing();else if(sel==2)strike();else{housing();translate([0,w+4,0])strike();}
}
// --- 1.3.0 Gears: parameterized analytical involutes and swept geometry ---
function gp(r,a)=[r*cos(a),r*sin(a)];
function gi(a)=tan(a)*180/PI-a;
function giR(r,b)=let(t=sqrt(max(0,(r/b)*(r/b)-1)))t*180/PI-atan(t);
function grot(p,a)=[p[0]*cos(a)-p[1]*sin(a),p[0]*sin(a)+p[1]*cos(a)];
function grmax(p)=len(p)==0?0:max([for(q=p)norm(q)]);
function gcirc(r,n=Quality)=[for(i=[0:n-1])gp(r,i*360/n)];
function gring(a,r,z)=[for(t=a)let(p=gp(r,t))[p[0],p[1],z]];
function grow(p,z,phase=0,inset=0)=[for(q=p)let(t=grot(q,phase),k=(norm(t)-inset)/norm(t))[t[0]*k,t[1]*k,z]];
function gpolar(d)=[for(q=d)atan2(q[1],q[0])];
function ginc(a,b,n)=[for(i=[0:n])a+(b-a)*i/n];
// Exact face topology for a star-shaped path across several radial sections.
// OpenSCAD polyhedron faces wind clockwise from outside.
module gearSolidRows(rows){
 n=len(rows[0]);k=len(rows);N=n*k;assert(n>=3&&k>=2&&N<=350000,"Gear mesh exceeds SCAD preview/render budget.");
 polyhedron(points=concat([for(row=rows)each row],[[0,0,rows[0][0][2]],[0,0,rows[k-1][0][2]]]),
 faces=concat([for(j=[0:k-2])for(i=[0:n-1])let(a=j*n+i,b=j*n+(i+1)%n,u=a+n,vv=b+n)each [[a,vv,b],[a,u,vv]]],
 [for(i=[0:n-1])[N,i,(i+1)%n]],[for(i=[0:n-1])[N+1,(k-1)*n+(i+1)%n,(k-1)*n+i]]),convexity=12);
}
module gearRingRows(inners,outers){
 n=len(inners[0]);k=len(inners);N=n*k;assert(n>=3&&k>=2&&2*N<=350000,"Internal gear too dense.");
 polyhedron(points=concat([for(row=outers)each row],[for(row=inners)each row]),faces=concat(
 [for(j=[0:k-2])for(i=[0:n-1])let(a=j*n+i,b=j*n+(i+1)%n,u=a+n,t=b+n)each [[a,t,b],[a,u,t],[a+N,b+N,t+N],[a+N,t+N,u+N]]],
 [for(i=[0:n-1])let(a=i,b=(i+1)%n,c=(k-1)*n+i,d=(k-1)*n+(i+1)%n)each [[a,b,b+N],[a,b+N,a+N],[c,d+N,d],[c,c+N,d+N]]]),convexity=16);
}
// Shaft-shape polygons retain their explicit flats/notches and rotation.
function gshaft(ex=0)=let(id=v("id"),c=v("clearance")/2+ex,r=id/2+c,k=g("gearBoreShape"),n=Quality,sy=g("gearBoreSize2")/2+c,
 f=g("gearBoreFlat")-id/2+c,sw=g("gearSplineWidth")/2+c,dep=g("gearSplineDepth"),ns=g("gearSplineCount"),kw=v("keyWidth"),kd=v("keyDepth"),kh=kw/2+c)
 id==0?[]:
 assert(id>0&&r>.025&&k>=0&&k<=7&&floor(k)==k,"Invalid shaft aperture.")
 let(p=k==1||k==2||k==3?let(s=k==1?4:k==2?6:8) [for(i=[0:s-1])gp(r/cos(180/s),(i+.5)*360/s)]:
  k==4?assert(g("gearBoreFlat")>id/2+.025&&g("gearBoreFlat")<id-.025&&f>0&&f<r,"D-flat distance must be between radius and diameter.")let(a=acos(f/r))[for(t=ginc(a,360-a,n-1))gp(r,t)]:
  k==5||k==6?assert(sy>.025,"Second bore dimension must be positive.") (k==5?[[-r,-sy],[r,-sy],[r,sy],[-r,sy]]:[for(i=[0:n-1])[r*cos(i*360/n),sy*sin(i*360/n)]]):
  k==7?assert(ns>=3&&ns<=60&&floor(ns)==ns&&sw>.025&&sw<r-.025&&dep>.025&&asin(sw/r)<.47*360/ns&&atan2(sw,r+dep)<.49*360/ns,"Spline slots overlap; reduce their number or width.")
   [for(j=[0:ns-1])let(t=j*360/ns,aa=asin(sw/r),st=max(2,ceil(n/ns)))each concat([grot([r+dep,-sw],t),grot([r+dep,sw],t)],[for(a=ginc(t+aa,t+360/ns-aa,st))gp(r,a)])]:
  kw>0||kd>0?assert(kw>0&&kd>0&&kw<id&&kh>.025&&kh<r-.025,"Invalid keyway width/depth.")let(a=asin(kh/r))concat([for(t=ginc(a,360-a,n-1))gp(r,t)],[[r+kd,-kh],[r+kd,kh]]):
  gcirc(r,n))
 [for(q=p)grot(q,g("gearBoreAngle"))];
// Distance from the axis to nearest bore edge (conservative for screw channel).
function gminwall(p)=min([for(i=[0:len(p)-1])let(a=p[i],b=p[(i+1)%len(p)],u=b-a,t=clamp(-(a*u)/(u*u),0,1))norm(a+t*u)]);
module gearAperture(h,ch=0){
 if(v("id")>0){
  p=gshaft();assert(h>2*ch+E);
  if(ch==0)translate([0,0,-E])linear_extrude(h+2*E,convexity=10)polygon(p);
  else{
   q=gshaft(ch);
   // Extend end chamfers beyond the gear, keep all notch boundaries.
   // Loft between equal-topology contours, preserving flats/spline widths.
   assert(len(p)==len(q),"Bore chamfer would change topology.");
   gearSolidRows([grow(q,-E),grow(q,0),grow(p,ch),grow(p,h-ch),grow(q,h),grow(q,h+E)]);
  }
 }
}
module gearSetScrew(hubR,hubH,zEnd,bevel=false){
 d=g("gearScrewDiameter");p=g("gearScrewPitch");n=g("gearScrewCount");off=g("gearScrewOffset");m=g("gearScrewMode");ch=g("gearChamfer");
 if(d>0){
  rr=(d+v("clearance"))/2;dep=g("gearScrewDepth")>0?g("gearScrewDepth"):p*.541266;
  axial=off==0?hubH/2:off;zc=zEnd+(bevel?axial:-axial);safe=gminwall(gshaft());
  assert(v("id")>0&&hubH>0&&p>=.25&&p<=8&&d<=50&&dep>0&&rr-dep>.025&&n>=1&&n<=4&&floor(n)==n&&(m==0||m==1)&&min(axial-ch-rr,hubH-axial-rr)>=max(.12,.12*p),"Set screw requires a hub, valid thread and axial wall.");
  assert(safe>rr+.12&&hubR-grmax(gshaft())>max(.25,m==0?p*1.25:.25)&&
    (n==1||2*safe*sin(180/n)>2*rr+.12),"Set screw would break shaft wall or merge channels; increase bore or hub.");
  // A conservative start cap at the axis lies entirely in shaft void.
  len=hubR+max(.2,p);assert(m==1||len/p<=100,"Too many set-screw turns.");
  for(i=[0:n-1])translate([0,0,zc])rotate([0,0,g("gearScrewAngle")+i*360/n])rotate([0,90,0])
    if(m==1)cylinder(r=rr-dep,h=len);
    else threadsolid(rr,p,0,true,false,dep,len);
 }
}
// Externally toothed cylindrical gears: involute in the transverse plane,
// normal/transverse module conversion. Below base circle use an approximate
// smooth root blend, not a tool-hob trochoid.
function gout(z,r,rb,ra,rf,hp,at,scale=1)=
 let(per=360/z,start=max(rb,rf),h0=hp+gi(at)-giR(start,rb),ht=hp+gi(at)-giR(ra,rb),
 has=rf<rb-1e-8,hr=has?h0+min((rb-rf)/r*.24*180/PI,(per/2-h0)*.25):h0,
 nf=max(6,ceil(Quality/8)),t0=sqrt(max(0,pow(start/rb,2)-1)),t1=sqrt(pow(ra/rb,2)-1),
 radial=[for(t=ginc(t0,t1,nf))rb*sqrt(1+t*t)],
 tr=has?[for(i=[0:3])let(u=i/4)[rf+(start-rf)*u*u,h0+(hr-h0)*(1-u)*(1-u)]]:[],
 nt=max(4,2*ceil(ht/(360/Quality))),land=per-2*hr,nl=max(3,ceil(land/(360/Quality))))
 assert(ht>0&&ra*ht*PI/90>max(.015,.02*ra/z)&&land>0&&rf*land*PI/180>.015,"Pointed tips or overlapping roots. Change shift/thickness/height.")
 [for(j=[0:z-1])let(a=j*per)each concat([for(q=tr)gp(q[0]*scale,a-q[1])],[for(rr=radial)gp(rr*scale,a-(hp+gi(at)-giR(rr,rb)))],
 [for(i=[1:nt-1])gp(ra*scale,a-ht+2*ht*i/nt)],[for(i=[len(radial)-1:-1:0])let(rr=radial[i])gp(rr*scale,a+hp+gi(at)-giR(rr,rb))],
 len(tr)>0?[for(i=[len(tr)-1:-1:0])let(q=tr[i])gp(q[0]*scale,a+q[1])]:[],
 [for(i=[1:nl-1])gp(rf*scale,a+hr+land*i/nl)])];
function gface(p,z,phase,ch,w)=grow(p,z,phase,ch>0?max(0,ch-z,ch-(w-z)):0);
// Include rows at the end chamfers; avoid duplicate rows.
function gzs(w,c,n)=concat([0],c>0?[c]:[],n>1?[for(j=[1:n-1])let(t=j*w/n)if(t>c+1e-8&&t<w-c-1e-8)t]:[],c>0?[w-c]:[],[w]);
function gzsrange(a,b,c1,c2,n)=concat([a],c1>0?[a+c1]:[],n>1?[for(j=[1:n-1])let(t=a+(b-a)*j/n)if(t>a+c1+1e-8&&t<b-c2-1e-8)t]:[],c2>0?[b-c2]:[],[b]);
module gearExternal(k){
 z=g("gearTeeth");alpha=g("gearPressure");beta=k==50?0:g("gearHelix");cb=cos(beta);mode=g("gearModuleMode");dm=g("gearDimMode");m0=g("gearModule");w=g("gearWidth");x=g("gearShift");ha=g("gearAddendum")+x;
 mn=dm==1?g("gearOD")/(z/cb+2*ha):(mode==0?m0:m0*cb);mt=mn/cb;an=mode==0?alpha:atan(tan(alpha)*cb);at=mode==1?alpha:atan(tan(an)/cb);
 pr=mt*z/2;rb=pr*cos(at);ra=pr+mn*ha;hf=(g("gearDedendum")>0?g("gearDedendum"):g("gearAddendum")+g("gearClearance")/mn)-x;rf=pr-mn*hf;
 hp=(mt*(PI/2+2*x*tan(an))-g("gearBacklash")/cb)/(2*pr)*180/PI;
 minx=g("gearAddendum")-z*pow(sin(at),2)/(2*cb);
 hhub=g("gearHubH");hub=(g("gearHubOD")+v("outerOffset"))/2;ch=g("gearChamfer");gap=k==52?g("gearHerringGap"):0;scale=(ra+v("outerOffset")/2)/ra;
 bo=grmax(gshaft(ch));rt=rf*scale;relief=rt-min(.18*mn,.025*rt);
 assert(z>=4&&z<=300&&z==floor(z)&&abs(beta)<=60&&(k==50||beta!=0)&&alpha>=10&&alpha<=40&&mn>=.05&&mn<=60&&mt<=100&&w>.1&&w<=350&&
 (mode==0||mode==1)&&(dm==0||dm==1)&&g("gearAddendum")>.05&&g("gearAddendum")<=2.5&&g("gearDedendum")>=0&&g("gearDedendum")<=4&&
 g("gearBacklash")>=0&&g("gearClearance")>=0&&ha>0&&hf>0&&rf>.025&&ra>rb&&ra*scale<=500&&scale>.05&&x>=minx-.0101,
 "Invalid geometry or undercut. Increase tooth count/shift or change pressure angle. No fake undercut profile.");
 assert(ch>=0&&2*ch<w-E&&ch<=min(.25*mn,.15*mn*(ha+hf))&&rt-bo-ch>.025&&hhub>=0&&hhub<=350&&
 (hhub==0||hub>bo+ch+.025&&hub<rt-ch-.025&&hhub>ch+E)&&gap>=0&&gap<w-2*ch-E&&(gap==0||relief>bo+.025),
 "Chamfer, bore, relief or hub crosses gear wall.");
 p=gout(z,pr,rb,ra,rf,hp,at,scale);angles=gpolar(p);rate=tan(beta)/pr*180/PI;herring=k==52;a=(w-gap)/2;b=a+gap;
 steps=max(1,ceil(abs(rate)*(herring?a:w)*z/360*max(8,Quality/8)));assert(steps<=320);
 l=herring?[for(t=gzsrange(0,a,ch,0,steps))gface(p,t,rate*t,ch,w)]:[for(t=gzs(w,ch,steps))gface(p,t,rate*t,ch,w)];
 u=herring?(gap>0?[for(t=gzsrange(b,w,0,ch,steps))gface(p,t,rate*(w-t),ch,w)]:[for(t=gzsrange(a,w,0,ch,steps))if(t>a+1e-9)gface(p,t,rate*(w-t),ch,w)]):[];
 phaseEnd=herring?0:w*rate;
 rows=concat(l,gap>0?[gring([for(t=angles)t+a*rate],relief,a),gring([for(t=angles)t+a*rate],relief,b)]:[],u,
 hhub>0?concat([gring([for(t=angles)t+phaseEnd],hub,w)],ch>0?[gring([for(t=angles)t+phaseEnd],hub,w+hhub-ch)]:[],[gring([for(t=angles)t+phaseEnd],hub-ch,w+hhub)]):[]);
 echo(gear_kind=k,module_normal=mn,module_transverse=mt,teeth=z,pitch_D=2*pr,outside_D=2*ra*scale,root_D=2*rt);
 difference(){gearSolidRows(rows);gearAperture(w+hhub,ch);if(g("gearScrewDiameter")>0)gearSetScrew(hub,hhub,w+hhub);}
}
// Internal involute gear: inward tip and larger dedendum; ring OD independent.
module gearInternal(){
 z=g("gearTeeth");w=g("gearWidth");beta=g("gearHelix");cb=cos(beta);mode=g("gearModuleMode");m=g("gearModule")*(mode==0?1:cb);mt=m/cb;alpha=g("gearPressure");an=mode==0?alpha:atan(tan(alpha)*cb);at=atan(tan(an)/cb);
 x=g("gearShift");ha=m*(g("gearAddendum")-x);hf=(g("gearDedendum")>0?g("gearDedendum")*m:g("gearAddendum")*m+g("gearClearance"))+x*m;
 pr=mt*z/2;rb=pr*cos(at);ra=pr-ha;rf=pr+hf;rr=(g("gearOD")>0?g("gearOD")/2:rf+g("gearRim"))+v("outerOffset")/2;
 hp=(PI*m/2-2*x*m*tan(an)-g("gearBacklash"))/cb/(2*pr)*180/PI;
 a0=hp+giR(ra,rb)-gi(at);a1=hp+giR(rf,rb)-gi(at);per=360/z;
 assert(z>=3&&z<=300&&z==floor(z)&&m>=.05&&m<=100&&w>.025&&w<=700&&ra>=rb-1e-8&&ha>.025&&hf>.025&&rr<=1500&&g("gearRim")>.025&&rr-rf>=g("gearRim")-1e-7&&
 a0>0&&a0*ra*PI/90>.025&&a1<per/2&&(per-2*a1)*rf*PI/180>.025&&abs(beta)<=60&&alpha>=5&&alpha<=45&&(mode==0||mode==1)&&g("gearBacklash")>=0&&g("gearClearance")>=0&&g("gearDedendum")>=0&&g("gearAddendum")>0,
 "Invalid internal gear: tip must reach base circle, ring must have wall, and spaces must remain open.");
 nf=max(6,ceil(Quality/8));ts=ginc(sqrt(max(0,pow(ra/rb,2)-1)),sqrt(pow(rf/rb,2)-1),nf);
 rad=[for(t=ts)rb*sqrt(1+t*t)];nt=max(4,ceil(2*a0/(360/Quality)));nr=max(3,ceil((per-2*a1)/(360/Quality)));
 p=[for(j=[0:z-1])let(a=j*per)each concat([for(i=[len(rad)-1:-1:0])let(r=rad[i])gp(r,a-hp-giR(r,rb)+gi(at))],
 [for(i=[1:nt-1])gp(ra,a-a0+2*a0*i/nt)],[for(r=rad)gp(r,a+hp+giR(r,rb)-gi(at))],[for(i=[1:nr-1])gp(rf,a+a1+(per-2*a1)*i/nr)])];
 twist=w*tan(beta)/pr*180/PI;steps=max(1,ceil(abs(twist)/per*max(8,Quality/8)));assert(steps<=320);
 angles=gpolar(p);inner=[for(i=[0:steps])grow(p,w*i/steps,twist*(i/steps-.5))];
 outer=[for(i=[0:steps])gring([for(t=angles)t+twist*(i/steps-.5)],rr,w*i/steps)];
 echo(gear_kind=53,pitch_D=2*pr,inner_tip_D=2*ra,inner_root_D=2*rf,ring_OD=rr*2);
 gearRingRows(inner,outer);
}
// Rack with actual straight flanks and tangent circular fillet in normal
// plane. A helical rack uses a shear and rectangular clipping at the ends.
module gearRack(){
 z=g("gearTeeth");w=g("gearWidth");beta=g("gearHelix");cb=cos(beta);mode=g("gearModuleMode");m=g("gearModule")*(mode==0?1:cb);mt=m/cb;alpha=g("gearPressure");an=mode==0?alpha:atan(tan(alpha)*cb);at=atan(tan(an)/cb);pitch=PI*mt;
 x=g("gearShift");ha=m*(g("gearAddendum")+x);hf=(g("gearDedendum")>0?g("gearDedendum")*m:g("gearAddendum")*m+g("gearClearance"))-x*m;
 B=g("gearRackBase");margin=g("gearRackMargin");span=z*pitch;L=g("gearRackLength")==0?span+2*margin:g("gearRackLength");
 t=(PI*m/2+2*x*m*tan(an)-g("gearBacklash"))/cb/2;tip=t-ha*tan(at);root=t+hf*tan(at);top=B+ha+hf;
 R=g("gearRackFillet")*m;turn=90-an;tx=R*tan(turn/2)/cb;rise=R*tan(turn/2)*cos(an);
 assert(z>=1&&z<=300&&z==floor(z)&&m>=.05&&m<=100&&w>.025&&w<=700&&B>.025&&margin>=0&&L>=span+2*margin-1e-6&&L<=1500&&ha>.025&&hf>.025&&tip>.0125&&
 root+tx<pitch/2-.0125&&R>=0&&rise<ha+hf-.025&&abs(beta)<=60&&alpha>=5&&alpha<=45&&(mode==0||mode==1)&&g("gearBacklash")>=0&&g("gearClearance")>=0&&g("gearDedendum")>=0&&g("gearAddendum")>0,
 "Rack length, pitch, flank or root fillet is invalid.");
 sh=w*tan(beta);pad=abs(sh)>1e-8?ceil(abs(sh)/(2*pitch))+2:0;count=z+2*pad;ext=count*pitch;arcN=max(4,ceil(turn*Quality/360));
 pts=concat([[-ext/2,0],[-ext/2,B]],[for(i=[0:count-1])let(c=-ext/2+(i+.5)*pitch,lc=c-root-tx,rc=c+root+tx)each
 R>0?concat([for(a=ginc(-90,-an,arcN))[lc+R*cos(a)/cb,B+R*(1+sin(a))]],[[c-tip,top],[c+tip,top]],
 [for(a=ginc(-180+an,-90,arcN))[rc+R*cos(a)/cb,B+R*(1+sin(a))]]):[[c-root,B],[c-tip,top],[c+tip,top],[c+root,B]]],[[ext/2,B],[ext/2,0]]);
 echo(gear_kind=54,pitch=pitch,rack_L=L,rack_H=top,pitch_line=B+hf,teeth=z,fillet_normal=R);
 if(abs(sh)<1e-8){
  if(L<=ext+1e-7)linear_extrude(w)polygon(pts);
  else linear_extrude(w)polygon(concat([[-L/2,0],[-L/2,B]],[for(i=[1:len(pts)-2])pts[i]],[[L/2,B],[L/2,0]]));
 }else union(){
  intersection(){translate([-sh/2,0,0])multmatrix([[1,0,sh/w,0],[0,1,0,0],[0,0,1,0],[0,0,0,1]])linear_extrude(w)polygon(pts);translate([-span/2,-E,-E])cube([span,top+2*E,w+2*E]);}
  translate([-L/2,0,0])cube([L,B-E,w]); // overlap into tooth prism, fixed blank end faces
 }
}
// Straight bevel: Tredgold/back-cone equivalent involute. Two conical
// tooth rows share straight generators to the cone apex; not Gleason cutting.
module gearBevel(){
 z=g("gearTeeth");mate=g("gearMateTeeth");alpha=g("gearPressure");sigma=g("gearShaftAngle");b=g("gearWidth");x=g("gearShift");ha=g("gearAddendum")+x;dm=g("gearDimMode");
 delta=atan2(sin(sigma),mate/z+cos(sigma));s=sin(delta);c=cos(delta);m=dm==1?g("gearOD")/(z+2*ha*c):g("gearModule");
 rp=m*z/2;R=rp/s;q=1-b/R;hf=g("gearDedendum")>0?m*(g("gearDedendum")-x):m*(1-x)+g("gearClearance");
 add=m*ha;ra=rp+add*c;rf=rp-hf*c;h=g("gearHubH");ch=g("gearChamfer");inset=min(.12*m,.025*q*rf);large=rf-inset;small=q*rf-inset;
 br=grmax(gshaft(ch));hub=h>0?(g("gearHubOD")>0?g("gearHubOD")/2:min(large*.85,max(large*.55,br+.75*m))):0;
 assert(z>=6&&z<=300&&z==floor(z)&&mate>=6&&mate<=1000&&mate==floor(mate)&&sigma>5&&sigma<175&&delta>2&&delta<88&&sigma-delta>2&&sigma-delta<88&&alpha>=10&&alpha<=35&&m>=.1&&m<=50&&
 b>.05&&b<=.4*R+1e-7&&ha>0&&hf>0&&rf>E&&ra<=350&&R*c-add*s>0&&g("gearBacklash")>=0&&g("gearClearance")>=0&&g("gearAddendum")>0&&g("gearAddendum")<=3&&g("gearDedendum")>=0&&g("gearDedendum")<=4&&abs(x)<=1&&(dm==0||dm==1)&&
 h>=0&&ch>=0&&small>br+.025&&(h==0||hub<large-E&&hub>br+ch+.025&&h>ch+E)&& (ch==0||h>0||v("id")>0),
 "Invalid bevel cone, face width, hub or bore. Width may not exceed 0.4 cone distance.");
 if(b>R/3)echo("NOTICE: bevel width exceeds R/3; reference prototype only.");
 rv=rp/c;rb=rv*cos(alpha);va=rv+add;vf=rv-hf;hp=(PI*m/2+2*x*m*tan(alpha)-g("gearBacklash"))/(2*rv)*180/PI;
 // The external involute constructor expands angular width by 1/c
 // to account for the virtual back cone. Draw it in a z/c virtual gear,
 // then transform the individual tooth's local phase back into real pitch.
 per=360/z;h0=(hp+gi(alpha)-giR(max(rb,vf),rb))/c;ht=(hp+gi(alpha)-giR(va,rb))/c;
 htRad=va;start=max(rb,vf);nf=max(6,ceil(Quality/8));t0=sqrt(max(0,pow(start/rb,2)-1));t1=sqrt(pow(va/rb,2)-1);
 rad=[for(t=ginc(t0,t1,nf))rb*sqrt(1+t*t)];has=vf<rb-1e-8;fil=has?min((per/2-h0)*.42,.16*m/rp*180/PI):0;
 hr=h0+fil;assert(ht>0&&hr<per/2&&hf>0,"Bevel tooth flanks overlap or tip is pointed.");
 tr=has?[for(i=[0:3])let(t=i/4)[vf+(start-vf)*t,h0+fil*(1-t)*(1-t)]]:[];nt=4;nl=3;
 // Rows store axial tooth height u and polar angle measured on real wheel.
 p=[for(j=[0:z-1])let(a=j*per)each concat([for(t=tr)[a-t[1],t[0]-rv]],[for(rr=rad)[a-(hp+gi(alpha)-giR(rr,rb))/c,rr-rv]],
 [for(i=[1:nt-1])[a-ht+2*ht*i/nt,add]],[for(i=[len(rad)-1:-1:0])let(rr=rad[i])[a+(hp+gi(alpha)-giR(rr,rb))/c,rr-rv]],
 len(tr)>0?[for(i=[len(tr)-1:-1:0])[a+tr[i][1],tr[i][0]-rv]]:[],[for(i=[1:nl-1])[a+hr+(per-2*hr)*i/nl,-hf]])];
 angles=[for(t=p)t[0]];front=h+b*c+(1-q)*hf*s;top=h+b*c+(hf+q*add)*s;
 rows=concat(h>0?concat([gring(angles,hub-ch,0)],ch>0?[gring(angles,hub,ch)]:[],[gring(angles,hub,h)]):[],[gring(angles,large,h)],
 [[for(t=p)let(r=rp+t[1]*c,a=t[0])[r*cos(a),r*sin(a),h+(hf+t[1])*s]]],
 [[for(t=p)let(r=q*(rp+t[1]*c),a=t[0])[r*cos(a),r*sin(a),h+hf*s+b*c+q*t[1]*s]]],[gring(angles,small,front)]);
 echo(gear_kind=55,module_outer=m,teeth=z,mate=mate,pitch_cone_angle=delta,pitch_D=2*rp,large_tip_D=2*ra,cone_distance=R,nominal_face_width=b);
 // Desktop outerOffset is not applied to conical profile; do not silently distort cone.
 assert(v("outerOffset")==0,"Bevel does not support outerOffset; use nominal gearOD/module or shrink.");
 difference(){gearSolidRows(rows);gearAperture(front,ch);if(g("gearScrewDiameter")>0)gearSetScrew(hub,h,0,true);}
}
module gearProfile(k){
 if(k>=50&&k<=52)gearExternal(k);
 else if(k==53)gearInternal();
 else if(k==54)gearRack();
 else if(k==55)gearBevel();
}

assert(Profile>=0&&Profile<=55&&floor(Profile)==Profile,"Choose a supported profile 0..55.");
assert(GearPreset>=0&&GearPreset<=60&&GearPreset==floor(GearPreset),"Select a valid catalog row 0..60.");
assert(min([for(i=gear_inputs)is_num(i)&&abs(i)<=2000?1:0])==1,"Invalid gear control.");
assert(min([for(i=inputs)is_num(i)&&abs(i)<=2000?1:0])==1,"Numeric values only; set -999 for profile default.");
assert(Quality>=24&&Quality<=96&&Quality%4==0,"Choose supported quality 24,48,72,96.");
assert(v("shrink")>=0&&v("shrink")<=10&&abs(v("clearance"))<=3&&abs(v("outerOffset"))<=3&&C>=0&&I>=0&&H>.1&&H<=700,"Invalid compensation, chamfer, height.");
scale([1,1,1]/(1-v("shrink")/100)){if(activeProfile<50)profile(Profile);else gearProfile(activeProfile);}
