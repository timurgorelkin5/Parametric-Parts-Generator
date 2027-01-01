import { fastenerReferenceOnly } from "./geometry/extensions/fastener-catalog";
import {
  FastenerControls,
  FastenerIcon,
  fastenerKind,
} from "./ui/FastenerControls";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Box,
  Cylinder,
  Layers,
  Settings2,
  MousePointer2,
  Move,
  RotateCcw,
  ZoomIn,
  ZoomOut,
  Grid2X2,
  Eye,
  EyeOff,
  Scan,
  Scissors,
  Download,
  FileCode2,
  FolderOpen,
  Save,
  CheckCircle2,
  AlertTriangle,
  ChevronDown,
  ChevronRight,
  Sun,
  Moon,
  PanelRight,
  BookOpen,
  FlipVertical2,
  Search,
  Maximize2,
  Package,
  SquareDashed,
  Blend,
  Camera,
  History,
  Copy,
  ExternalLink,
  X,
} from "lucide-react";
import { scene, initial } from "./viewer/scene";
import { printers, sizes } from "./viewer/bed";
import {
  profiles,
  profileEN,
  descriptions,
  geometry,
  defaults,
  densities,
  synchronizeGear,
  type Params,
  type Model,
} from "./geometry/model";
import { catalog, applyPreset, THREADS } from "./geometry/catalog";
import { stl, obj, scad } from "./geometry/export";
import "./style.css";
import { ProfileGallery } from "./ui/ProfileGallery";
import { mobile, getAndroidBridge, nativeExport } from "./mobile";
import "./mobile.css";
const APP = "Parametric Parts Generator";
const fmt = (x: number) =>
  x.toLocaleString("ru-RU", { maximumFractionDigits: 3 });
const shape = (k: number) =>
  [
    "adapter-sleeve",
    "adapter-flange",
    "adapter-spacer",
    "adapter-step",
    "adapter-cone",
    "adapter-barb",
    "adapter-thread",
    "adapter-reducer",
    "eccentric-bushing",
    "split-clamp",
    "bolted-flange",
    "spline-bushing",
    "pipe-elbow",
    "pipe-tee",
    "mounting-sleeve",
    "snap-bushing",
    "threaded-standoff",
    "keyed-bushing",
    "spherical-bushing",
    "tube-end-plug",
    "threaded-insert",
    "elliptical-cap",
    "four-way-cross",
    "y-branch",
    "d-bore",
    "jaw-coupling",
    "duct-transition",
    "double-threaded-nipple",
    "reducing-female-coupling",
    "threaded-cap",
    "threaded-plug",
    "eccentric-pipe-reducer",
    "double-hose-barb",
    "bulkhead-union",
    "two-bolt-shaft-support",
    "split-cable-gland",
    "star-knob",
    "cable-tie-mount",
    "p-clip",
    "hinge",
    "bench-dog",
    "t-slot-nut",
    "pull-handle",
    "angle-gusset",
    "din-rail-adapter",
    "leveling-foot",
    "timing-pulley-t5",
    "guide-roller",
    "spoked-handwheel",
    "ball-catch",
    "spur-gear",
    "helical-gear",
    "herringbone-gear",
    "internal-gear",
    "gear-rack",
    "bevel-gear",
    "machine-screw",
    "set-screw",
    "bolt",
  ][k];
const iconPaths = [
  "M10 6H22V28H10Z M28 6H40V28H28Z",
  "M7 25H19V5H24V31H7Z M43 25H31V5H26V31H43Z",
  "M7 15H21V25H7Z M29 15H43V25H29Z",
  "M9 29H21V19H16V6H6V19H9Z M41 29H29V19H34V6H44V19H41Z",
  "M7 28H18L23 10V4H16L7 24Z M43 28H32L27 10V4H34L43 24Z",
  "M6 27H21V4H14L8 10L14 10L8 16L14 16Z M44 27H29V4H36L42 10L36 10L42 16L36 16Z",
  "M8 5H20L16 9L20 13L16 17L20 21L16 25L20 29H8Z M42 5H30L34 9L30 13L34 17L30 21L34 25L30 29H42Z",
  "M5 6H20L16 10L20 14L16 18L20 22L20 29H11L7 25L11 21L7 17L11 13L5 13Z M45 6H30L34 10L30 14L34 18L30 22L30 29H39L43 25L39 21L43 17L39 13L45 13Z",
];
iconPaths.push(
  "M10 5H25V30H10Z M30 5H40V30H30Z",
  "M7 6H21V14H7Z M7 21H21V30H7Z M29 6H43V14H29Z M29 21H43V30H29Z",
  "M4 13H21V24H4Z M29 13H46V24H29Z M8 16H13V21H8Z M37 16H42V21H37Z",
  "M7 5H21V8H17V13H21V19H17V25H21V31H7Z M43 5H29V8H33V13H29V19H33V25H29V31H43Z",
  "M8 28V18Q8 5 21 5H42V14H22Q17 14 17 20V28Z",
  "M5 10H45V20H29V32H19V20H5Z",
  "M10 5H21V31H6Z M39 5H29V31H44Z",
  "M6 4H21V9H17V25H13V30H8V9H6Z M44 4H29V9H33V25H37V30H42V9H44Z",
  "M7 8H21V25H16V34H12V25H7Z M43 8H29V25H34V34H38V25H43Z",
  "M9 5H21V12H15V20H21V31H9Z M30 5H41V31H30Z",
  "M21 5Q4 17 21 31H24V5Z M29 5Q46 17 29 31H26V5Z",
  "M6 4H44V10H39V28H34V23H29V16H21V23H16V28H11V10H6Z",
  "M6 4H21V28H11V23H15V18H11V13H15V10H6Z M44 4H29V28H39V23H35V18H39V13H35V10H44Z",
  "M6 5H14Q14 24 25 24Q36 24 36 5H44Q44 32 25 32Q6 32 6 5Z",
  "M5 13H17V3H28V13H45V24H28V33H17V24H5Z",
  "M22 33V19L6 7L13 2L25 14L37 2L44 7L28 19V33Z",
  "M7 5H21V31H7Z M29 5H43V31H29Z M21 9H29V27H21Z",
  "M5 5H21V14H13V22H21V31H5Z M29 5H45V31H29V22H37V14H29Z",
  "M7 6H43V12L34 30H16L7 12Z",
);
// Section paths 27–35 in generator profile order, coordinates in the 50×36 icon viewBox.
iconPaths.push(
  // Double male nipple: through bore, outside threads on both ends, central hex.
  "M21 3H15L12 6H15L12 9H15L12 12H15V14H8V22H15L12 25H15L12 28H15L12 31H15V33H21Z M29 3H35L38 6H35L38 9H35L38 12H35V14H42V22H35L38 25H35L38 28H35L38 31H35V33H29Z",
  // Stepped female/female reducing coupling; grooves face inward.
  "M6 3H14L17 6H14L17 9H14L17 12H14V14L21 21H18L21 24H18L21 27H18L21 30V33H12V28L11 21L6 15Z M44 3H36L33 6H36L33 9H36L33 12H36V14L29 21H32L29 24H32L29 27H32L29 30V33H38V28L39 21L44 15Z",
  // Blind internal threaded cap with closed top.
  "M8 31V10L13 5H37L42 10V31H34L31 28H34L31 25H34L31 22H34L31 19H34V13H16V19H19L16 22H19L16 25H19L16 28H19L16 31Z",
  // Blind plug with solid shank and a broad wrench head.
  "M9 4H41L44 7V12H33V14L36 16L33 18L36 20L33 22L36 24L33 26L36 28L32 32H18L14 28L17 26L14 24L17 22L14 20L17 18L14 16L17 14V12H6V7Z",
  // Eccentric reducer: one straight side, opposite taper.
  "M5 5H11V31H5Z M42 5H35V9L20 26V31H26V28L42 11Z",
  // Double barbed hose reducer, with different barb & bore diameters.
  "M20 3H15L10 9H14L9 16H13V18H10V21H16L13 26H16L14 31H21V22L20 18Z M30 3H35L40 9H36L41 16H37V18H40V21H34L37 26H34L36 31H29V22L30 18Z",
  // Barbed bulkhead union with central flange and locknut.
  "M21 3H17L13 8H16L12 13H15V14H5V18H15V20H9V24H15L12 28H16L13 32H21Z M29 3H33L37 8H34L38 13H35V14H45V18H35V20H41V24H35L38 28H34L37 32H29Z",
  // Two-bolt mounting flange seen face-on, opposite through holes.
  "M4 13L16 6Q25 1 34 6L46 13Q51 18 46 23L34 30Q25 35 16 30L4 23Q-1 18 4 13Z M31 18A6 6 0 1 0 19 18A6 6 0 1 0 31 18Z M10 18A2 2 0 1 0 6 18A2 2 0 1 0 10 18Z M44 18A2 2 0 1 0 40 18A2 2 0 1 0 44 18Z",
  // Split cable gland, end view: divided housing and cable passage.
  "M23 3V11Q16 12 16 18Q16 24 23 25V33H15L6 24V12L15 3Z M27 3H35L44 12V24L35 33H27V25Q34 24 34 18Q34 12 27 11Z",
);

// Profile paths (IDs 36–49), viewBox 0 0 50 36.
iconPaths.push(
  // 36: Star knob
  "M20.0 9.3Q17.5 5.0 21.6 3.4Q25.0 -1.0 28.4 3.4Q32.5 5.0 30.0 9.3Q32.5 5.0 36.0 7.8Q41.5 8.5 39.3 13.6Q40.0 18.0 35.0 18.0Q40.0 18.0 39.3 22.4Q41.5 27.5 36.0 28.2Q32.5 31.0 30.0 26.7Q32.5 31.0 28.4 32.6Q25.0 37.0 21.6 32.6Q17.5 31.0 20.0 26.7Q17.5 31.0 14.0 28.2Q8.5 27.5 10.7 22.4Q10.0 18.0 15.0 18.0Q10.0 18.0 10.7 13.6Q8.5 8.5 14.0 7.8Q17.5 5.0 20.0 9.3Z M29 18A4 4 0 1 0 21 18A4 4 0 1 0 29 18Z",
  // 37: Cable-tie mount
  "M4 28V25H10V17Q12 11 18 11H32Q38 11 40 17V25H46V28Z M15 25H35V19Q34 16 31 16H19Q16 16 15 19Z M8.8 26.4A0.8 0.8 0 1 0 7.2 26.4A0.8 0.8 0 1 0 8.8 26.4Z M42.8 26.4A0.8 0.8 0 1 0 41.2 26.4A0.8 0.8 0 1 0 42.8 26.4Z",
  // 38: P-clip
  "M9 17A12 12 0 1 1 33 17Q33 22 29 26H44V32H19Q9 28 9 17Z M28 17A7 7 0 1 0 14 17A7 7 0 1 0 28 17Z M40.7 29A1.7 1.7 0 1 0 37.3 29A1.7 1.7 0 1 0 40.7 29Z",
  // 39: Hinge
  "M4 5H20V31H4Q2 31 2 29V7Q2 5 4 5Z M13.4 11A2.4 2.4 0 1 0 8.6 11A2.4 2.4 0 1 0 13.4 11Z M13.4 25A2.4 2.4 0 1 0 8.6 25A2.4 2.4 0 1 0 13.4 25Z M30 5H46Q48 5 48 7V29Q48 31 46 31H30Z M41.4 11A2.4 2.4 0 1 0 36.6 11A2.4 2.4 0 1 0 41.4 11Z M41.4 25A2.4 2.4 0 1 0 36.6 25A2.4 2.4 0 1 0 41.4 25Z M22 3H28V10H20V8H22Z M22 11H30V18H22Z M20 19H28V26H22V24H20Z M22 27H30V33H22Z",
  // 40: Bench dog
  "M12 5H38L40 7V12H33V29L30 33H20L17 29V12H10V7Z M12 8L14 10H36L38 8",
  // 41: T-slot nut
  "M7 29V21H14V9H36V21H43V29H30V24L33 22L30 19L33 16L30 13H20L17 16L20 19L17 22L20 24V29Z",
  // 42: Pull handle
  "M4 30V26H8V11Q8 5 14 5H36Q42 5 42 11V26H46V30H34V26H36V12Q36 11 35 11H15Q14 11 14 12V26H16V30Z",
  // 43: Angle gusset
  "M8 5H14V24H42V30H8Z M14 24V12L27 24Z M12.2 10A1.2 1.2 0 1 0 9.8 10A1.2 1.2 0 1 0 12.2 10Z M36.2 27A1.2 1.2 0 1 0 33.8 27A1.2 1.2 0 1 0 36.2 27Z",
  // 44: DIN rail adapter
  "M5 8H45V14H39L42 18L38 21H33V17H37L35 14H15L12 17H17V23H9L7 20L10 15H5Z M20 25H30V28H20Z",
  // 45: Leveling foot
  "M22 3H28L30 5L28 7L30 9L28 11L30 13L28 15L30 17L28 19L30 21H20L22 19L20 17L22 15L20 13L22 11L20 9L22 7L20 5Z M21 21H29L32 25H39L44 29V33H6V29L11 25H18Z",
  // 46: T5 timing pulley
  "M23.6 2.4L26.4 2.4L26.7 4.5L28.6 4.9L29.7 3.0L32.2 4.1L31.7 6.2L33.4 7.3L35.1 6.0L37.0 7.9L35.7 9.6L36.8 11.3L38.9 10.8L40.0 13.3L38.1 14.4L38.5 16.3L40.6 16.6L40.6 19.4L38.5 19.7L38.1 21.6L40.0 22.7L38.9 25.2L36.8 24.7L35.7 26.4L37.0 28.1L35.1 30.0L33.4 28.7L31.7 29.8L32.2 31.9L29.7 33.0L28.6 31.1L26.7 31.5L26.4 33.6L23.6 33.6L23.3 31.5L21.4 31.1L20.3 33.0L17.8 31.9L18.3 29.8L16.6 28.7L14.9 30.0L13.0 28.1L14.3 26.4L13.2 24.7L11.1 25.2L10.0 22.7L11.9 21.6L11.5 19.7L9.4 19.4L9.4 16.6L11.5 16.3L11.9 14.4L10.0 13.3L11.1 10.8L13.2 11.3L14.3 9.6L13.0 7.9L14.9 6.0L16.6 7.3L18.3 6.2L17.8 4.1L20.3 3.0L21.4 4.9L23.3 4.5Z M30.1 18A5.1 5.1 0 1 0 19.9 18A5.1 5.1 0 1 0 30.1 18Z",
  // 47: Guide roller
  "M10 5H20V11H22V31H11L9 29V23Q17 18 9 13V7Z M40 5H30V11H28V31H39L41 29V23Q33 18 41 13V7Z",
  // 48: Spoked handwheel
  "M25 2A16 16 0 1 1 25 34A16 16 0 1 1 25 2Z M36.8 21.8A12.4 12.4 0 0 0 27.6 5.9L26.2 12.1A6 6 0 0 1 30.7 19.9Z M15.8 26.3A12.4 12.4 0 0 0 34.2 26.3L29.5 22.0A6 6 0 0 1 20.5 22.0Z M22.4 5.9A12.4 12.4 0 0 0 13.2 21.8L19.3 19.9A6 6 0 0 1 23.8 12.1Z M27.6 18A2.6 2.6 0 1 0 22.4 18A2.6 2.6 0 1 0 27.6 18Z",
  // 49: Ball catch housing
  "M6 4H44V32H6Z M20 4H30V12H32V28H18V12H20Z M29 9A4 4 0 1 1 21 9A4 4 0 1 1 29 9Z M22 26L28 23L22 20L28 17L22 14",
);

const gearKind = (kind: number) => kind >= 50 && kind <= 55;
const externalGear = (kind: number) => [50, 51, 52, 55].includes(kind);
function wheelOutline(
  cx: number,
  cy: number,
  teeth: number,
  root: number,
  outer: number,
) {
  let points: string[] = [];
  for (let i = 0; i < teeth; i++)
    for (const [f, r] of [
      [-0.5, root],
      [-0.32, root],
      [-0.23, outer],
      [0.23, outer],
      [0.32, root],
      [0.5, root],
    ]) {
      const a = ((i + f) * Math.PI * 2) / teeth - Math.PI / 2;
      points.push(
        `${(cx + Math.cos(a) * r).toFixed(2)} ${(cy + Math.sin(a) * r).toFixed(2)}`,
      );
    }
  return "M" + points.join("L") + "Z";
}
function holeOutline(cx: number, cy: number, r: number) {
  return `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
}
function GearIcon({ kind }: { kind: number }) {
  const face = wheelOutline(25, 18, 12, 12.4, 16),
    hole = holeOutline(25, 18, 5.2),
    teeth = [10, 16, 22, 28, 34, 40];
  const fill = "currentColor";
  return (
    <svg
      viewBox="0 0 50 36"
      width="44"
      height="32"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      {kind === 50 && (
        <>
          <path
            d={face + " " + hole}
            fill={fill}
            fillOpacity=".18"
            fillRule="evenodd"
          />
          <circle
            cx="25"
            cy="18"
            r="10.8"
            strokeDasharray="2 2"
            opacity=".55"
          />
        </>
      )}
      {(kind === 51 || kind === 52) && (
        <>
          <path
            d="M9 10V24C9 35 41 35 41 24V10"
            fill={fill}
            fillOpacity=".16"
          />
          <g opacity=".82">
            {teeth.map((x, i) => (
              <path
                key={x}
                d={
                  kind === 51
                    ? `M${x} 13L${Math.max(9, Math.min(41, x - 7))} 28`
                    : `M${x} 13L${Math.max(9, Math.min(41, x - 5))} 20L${x} 28`
                }
                strokeWidth={i === 0 || i === 5 ? 1.1 : 1.55}
              />
            ))}
          </g>
          <g transform="translate(0 1) translate(25 8.5) scale(1 .47) translate(-25 -18)">
            <path
              d={face + " " + hole}
              fill={fill}
              fillOpacity=".23"
              fillRule="evenodd"
              strokeWidth="2.05"
            />
          </g>
          <ellipse cx="25" cy="10" rx="5.2" ry="2.5" />
        </>
      )}
      {kind === 53 && (
        <>
          <path
            d={
              holeOutline(25, 18, 16) +
              " " +
              wheelOutline(25, 18, 12, 8.5, 11.3)
            }
            fill={fill}
            fillOpacity=".18"
            fillRule="evenodd"
          />
          <circle cx="25" cy="18" r="13.6" strokeDasharray="2 2" opacity=".5" />
        </>
      )}
      {kind === 54 && (
        <>
          <path
            d="M3 28V18H6L8 9H12L14 18H16L18 9H22L24 18H26L28 9H32L34 18H36L38 9H42L44 18H47V28Z"
            fill={fill}
            fillOpacity=".18"
          />
          <path d="M4 20H46" strokeDasharray="3 2" opacity=".55" />
        </>
      )}
      {kind === 55 && (
        <>
          <path d="M14 7L5 27Q25 37 45 27L36 7" fill={fill} fillOpacity=".16" />
          <ellipse cx="25" cy="27" rx="20" ry="6" />
          <path d="M14 7Q25 12 36 7" />
          <g opacity=".9">
            {[10, 15, 20, 25, 30, 35, 40].map((x, i) => (
              <path
                key={i}
                d={`M${x} ${i === 0 || i === 6 ? 25 : 28}L${25 + (x - 25) * 0.56} 9`}
              />
            ))}
          </g>
          <g transform="translate(25 7) scale(.71 .28) translate(-25 -18)">
            <path
              d={face + " " + hole}
              fill={fill}
              fillOpacity=".24"
              fillRule="evenodd"
              strokeWidth="2.1"
            />
          </g>
        </>
      )}
    </svg>
  );
}
function SectionIcon({ kind }: { kind: number }) {
  if (fastenerKind(kind)) return <FastenerIcon kind={kind} />;
  if (gearKind(kind)) return <GearIcon kind={kind} />;
  return (
    <svg viewBox="0 0 50 36" width="44" height="32">
      <path
        d={iconPaths[kind] || iconPaths[0]}
        fill="currentColor"
        fillOpacity=".19"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path
        d="M25 1V35"
        stroke="currentColor"
        strokeOpacity=".45"
        strokeDasharray="3 2"
      />
    </svg>
  );
}
function Field({
  label,
  value,
  onChange,
  min = 0.1,
  max = 350,
  step = 0.1,
  unit = "мм",
  integer = false,
}: {
  label: string;
  value: number;
  onChange: (x: number) => void;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  integer?: boolean;
}) {
  const [draft, D] = useState(String(+value.toFixed(5)));
  useEffect(() => D(String(+value.toFixed(5))), [value]);
  return (
    <div className="field">
      <label>{label}</label>
      <div className="valuebox">
        <button
          title="Уменьшить"
          onClick={() => onChange(Math.max(min, +(value - step).toFixed(5)))}
        >
          −
        </button>
        <input
          aria-label={label}
          type="text"
          inputMode="decimal"
          value={draft}
          onChange={(e) => D(e.target.value)}
          onBlur={() => {
            const x = Number(draft.replace(",", "."));
            if (Number.isFinite(x) && draft.trim()) {
              const next = Math.min(
                max,
                Math.max(min, integer ? Math.round(x) : x),
              );
              if (integer) D(String(next));
              onChange(next);
            } else D(String(value));
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") e.currentTarget.blur();
            if (e.key === "Escape") {
              D(String(value));
              e.currentTarget.blur();
            }
          }}
        />
        <span>{unit}</span>
        <button
          title="Увеличить"
          onClick={() => onChange(Math.min(max, +(value + step).toFixed(5)))}
        >
          +
        </button>
      </div>
      <input
        aria-label={label + " ползунок"}
        className="range"
        type="range"
        min={min}
        max={Math.max(min, Math.min(max, Math.max(value * 2, 20)))}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </div>
  );
}
const dimFields: Record<string, [string, number, number, number?]> = {
  fastenerD: ["Номинальный Ø резьбы", 0.3, 250, 0.1],
  fastenerL: ["Длина стержня", 0.5, 700, 0.1],
  fastenerPitch: ["Шаг резьбы", 0.1, 20, 0.01],
  fastenerDepth: ["Глубина резьбы (0 — авто)", 0, 70, 0.01],
  fastenerThreadL: ["Резьбовая длина (0 — полностью)", 0, 700, 0.1],
  fastenerGripD: ["Ø гладкого стержня (0 — авто)", 0, 250, 0.1],
  fastenerTipLength: ["Длина конца (0 — авто)", 0, 350, 0.1],
  fastenerTipDiameter: ["Диаметр конца (0 — авто)", 0, 250, 0.1],
  fastenerTipRecess: ["Глубина чашки (0 — авто)", 0, 350, 0.1],
  fastenerChamfer: ["Фаска резьбы / стержня", 0, 30, 0.05],
  fastenerHeadD: ["Размер головки", 0.3, 400, 0.1],
  fastenerHeadH: ["Высота головки", 0.15, 350, 0.1],
  fastenerHeadSides: ["Количество граней", 3, 16, 1],
  fastenerHeadAngle: ["Поворот головки", -360, 360, 1],
  fastenerHeadFlangeD: ["Диаметр фланца (0 — авто)", 0, 400, 0.1],
  fastenerHeadFlangeH: ["Толщина фланца (0 — авто)", 0, 350, 0.1],
  fastenerHeadChamfer: ["Фаска головки", 0, 50, 0.05],
  fastenerCountersinkAngle: ["Угол потая", 60, 120, 1],
  fastenerKnurls: ["Количество насечек", 6, 100, 1],
  fastenerKnurlDepth: ["Глубина насечки (0 — авто)", 0, 25, 0.05],
  fastenerDriveWidth: ["Размер шлица (0 — авто)", 0, 300, 0.1],
  fastenerDriveDepth: ["Глубина шлица (0 — авто)", 0, 350, 0.1],
  fastenerDriveAngle: ["Поворот шлица", -360, 360, 1],
  fastenerDriveClearance: ["Припуск шлица по стороне", 0, 3, 0.01],
  fastenerDriveSlotWidth: ["Ширина паза (0 — авто)", 0, 300, 0.1],
  fastenerDrivePinD: ["Диаметр защитного штифта (0 — нет)", 0, 100, 0.1],
  fastenerDriveSplines: ["Количество зубцов шлица", 4, 24, 1],
  jawFlatA: ["Размер лыски A", 0.1, 350, 0.1],
  jawKeyWidthA: ["Ширина шпонки A", 0.1, 100, 0.1],
  jawKeyDepthA: ["Глубина шпоночного паза A", 0.1, 100, 0.1],
  jawKeyWidthB: ["Ширина шпонки B", 0.1, 100, 0.1],
  jawKeyDepthB: ["Глубина шпоночного паза B", 0.1, 100, 0.1],
  jawScrewDiameterA: ["Диаметр резьбы гужона A", 0, 50, 0.1],
  jawScrewPitchA: ["Шаг резьбы гужона A", 0.15, 8, 0.01],
  jawScrewDepthA: ["Глубина витка (0 — авто) A", 0, 10, 0.01],
  jawScrewCountA: ["Количество винтов A", 1, 3, 1],
  jawScrewAngleA: ["Угол первого винта A", 0, 359, 1],
  jawScrewOffsetA: ["Отступ от наружного торца (0 — авто) A", 0, 200, 0.1],
  jawScrewDiameterB: ["Диаметр резьбы гужона B", 0, 50, 0.1],
  jawScrewPitchB: ["Шаг резьбы гужона B", 0.15, 8, 0.01],
  jawScrewDepthB: ["Глубина витка (0 — авто) B", 0, 10, 0.01],
  jawScrewCountB: ["Количество винтов B", 1, 3, 1],
  jawScrewAngleB: ["Угол первого винта B", 0, 359, 1],
  jawScrewOffsetB: ["Отступ от наружного торца (0 — авто) B", 0, 200, 0.1],
  id: ["Внутренний Ø", 0.1, 350],
  od: ["Наружный Ø", 0.2, 400],
  height: ["Высота / длина", 0.2, 700],
  id2: ["Внутренний Ø 2", 0.1, 350],
  od2: ["Наружный Ø 2", 0.2, 400],
  step: ["Высота первой ступени", 0.1, 350],
  flange: ["Диаметр бурта", 0.2, 400],
  flangeH: ["Толщина бурта", 0.1, 350],
  lead: ["Длина прямых концов", 0, 200],
  ch: ["Наружная фаска 45°", 0, 30],
  ich: ["Внутренняя фаска 45°", 0, 30],
  barb: ["Ø основания зуба", 0.2, 150],
  barbH: ["Высота зуба (радиальная)", 0.05, 30],
  barbs: ["Количество зубьев", 1, 20, 1],
  pitch: ["Шаг резьбы", 0.35, 10, 0.001],
  threadD: ["Номинальный Ø резьбы", 2, 250, 0.001],
  pitch2: ["Шаг наружной резьбы", 0.35, 10, 0.001],
  threadD2: ["Номинальный Ø наружной", 2, 250, 0.001],
  threadLen: ["Длина наружной резьбы", 0.2, 350],
  grip: ["Размер под ключ / Ø", 0.2, 400],
  clearance: ["Припуск отверстия/резьбы", -3, 3, 0.01],
  outerOffset: ["Припуск наружного Ø", -3, 3, 0.01],
  shrink: ["Усадка материала", 0, 10, 0.1],
  nx: ["Столбцы", 1, 12, 1],
  ny: ["Ряды", 1, 12, 1],
  gap: ["Расстояние между деталями", 0.1, 100, 0.1],
  threadLen2: ["Длина резьбы B", 0.2, 350, 0.1],
  barb2: ["Диаметр второй ёлочки", 0.2, 150, 0.01],
  barbH2: ["Радиальная высота зуба B", 0.05, 30, 0.05],
  barbs2: ["Количество зубьев B", 1, 20, 1],
  barbLen1: ["Длина ёлочки A", 0.2, 350, 0.01],
  barbLen2: ["Длина ёлочки B", 0.2, 350, 0.01],
  nutThickness: ["Толщина контргайки", 0.2, 100, 0.1],
  nutAcross: ["Габарит контргайки", 0.2, 350, 0.1],
  nutClearance: ["Посадочный зазор гайки", 0, 3, 0.01],
  lobes: ["Количество лопастей", 3, 12, 1],
  lobeDepth: ["Глубина впадин рукоятки", 0.1, 30, 0.1],
  strapWidth: ["Ширина скобы", 0.3, 100, 0.1],
  strapThickness: ["Толщина скобы", 0.3, 30, 0.1],
  tieWidth: ["Ширина стяжки", 0.2, 50, 0.1],
  tieThickness: ["Толщина стяжки", 0.1, 15, 0.1],
  pinD: ["Диаметр оси", 0.3, 40, 0.1],
  knuckles: ["Число звеньев шарнира", 3, 11, 2],
  hingeGap: ["Зазор шарнира", 0.05, 5, 0.05],
  legHeight: ["Высота просвета", 0.5, 150, 0.1],
  armWidth: ["Ширина полки/ручки", 0.5, 200, 0.1],
  armThickness: ["Толщина полки/ручки", 0.3, 100, 0.1],
  mountOffset: ["Смещение крепления", 0, 150, 0.1],
  toothCount: ["Количество зубьев", 8, 200, 1],
  beltPitch: ["Шаг зубчатого ремня", 0.5, 20, 0.1],
  beltWidth: ["Ширина дорожки ремня", 0.5, 100, 0.1],
  toothDepth: ["Глубина зуба", 0.05, 20, 0.05],
  grooveWidth: ["Ширина канавки", 0.1, 100, 0.1],
  grooveDepth: ["Глубина канавки", 0, 30, 0.05],
  bearingOD: ["Наружный Ø подшипника", 0.1, 250, 0.1],
  bearingWidth: ["Глубина гнезда подшипника", 0, 100, 0.1],
  spokeCount: ["Количество спиц", 2, 16, 1],
  spokeWidth: ["Ширина спицы", 0.2, 100, 0.1],
  rimThickness: ["Толщина обода", 0.2, 100, 0.1],
  handleDiameter: ["Диаметр ручки", 0.2, 100, 0.1],
  handleLength: ["Длина ручки (0 — нет)", 0, 100, 0.1],
  railWidth: ["Ширина DIN-рейки", 5, 100, 0.1],
  railLip: ["Высота зацепа рейки", 0.1, 10, 0.1],
  ballDiameter: ["Диаметр шарика", 0.2, 40, 0.1],
  springDepth: ["Глубина гнезда пружины", 0.1, 50, 0.1],
  strikeGap: ["Зазор ответной части", 0.05, 20, 0.05],
  slotWidth2: ["Ширина шейки Т-гайки", 0.1, 100, 0.1],
  eccentricity: ["Смещение оси", -100, 100, 0.01],
  splitGap: ["Ширина разреза", 0.1, 20, 0.05],
  boltDiameter: ["Диаметр отверстия под винт", 0.5, 50, 0.1],
  boltSpacing: ["Межосевое расстояние винтов", 1, 300, 0.1],
  clampLug: ["Высота крепёжных приливов", 0, 100, 0.1],
  tapDepth: ["Глубина углубления под головку", 0, 20, 0.1],
  pcd: ["Диаметр окружности отверстий", 1, 400],
  holes: ["Число отверстий", 1, 32, 1],
  splineCount: ["Число шлицов", 2, 40, 1],
  splineWidth: ["Ширина шлица", 0.1, 100, 0.1],
  splineMajor: ["Наружный Ø шлицов", 0.2, 350, 0.1],
  angle: ["Угол отвода", 1, 180, 1],
  bendRadius: ["Радиус отвода по оси", 0.5, 500, 0.1],
  branchOD: ["Диаметр ответвления", 0.2, 350, 0.1],
  branchID: ["Отверстие ответвления", 0.1, 350, 0.1],
  branchLength: ["Длина ответвления от оси", 0.5, 300, 0.1],
  runLength: ["Длина основного прохода", 0.5, 500, 0.1],
  slotWidth: ["Ширина прорези", 0.05, 30, 0.05],
  snapTabs: ["Количество лапок", 2, 16, 1],
  snapHeight: ["Высота выступа", 0.1, 20, 0.1],
  panelThickness: ["Толщина панели", 0.2, 100, 0.1],
  blindDepth: ["Глубина глухого отверстия", 0.2, 200, 0.1],
  maleLength: ["Длина выступающей резьбы", 0.2, 200, 0.1],
  threadDepth: ["Глубина резьбы (0 — авто)", 0, 20, 0.01],
  threadDepth2: ["Глубина наруж. / второй резьбы", 0, 20, 0.01],
  innerThreadLen: ["Длина резьбового участка (0 — авто)", 0, 350, 0.1],
  keyWidth: ["Ширина шпоночного паза", 0.1, 100, 0.1],
  keyDepth: ["Глубина шпоночного паза", 0.1, 100, 0.1],
  flatDistance: ["Размер отверстия по лыске", 0.1, 350, 0.01],
  tubeWall: ["Толщина стенки трубы", 0.2, 100, 0.1],
  ribs: ["Количество ламелей", 1, 20, 1],
  ribHeight: ["Высота ламели", 0.05, 20, 0.05],
  plugHead: ["Толщина головки", 0.1, 100, 0.1],
  rectWidth: ["Ширина прямоугольника", 0.5, 350, 0.1],
  rectLength: ["Длина прямоугольника", 0.5, 350, 0.1],
  cornerRadius: ["Радиус углов", 0, 100, 0.1],
  jawCount: ["Число кулачков", 2, 12, 1],
  jawDepth: ["Глубина кулачка", 0.2, 100, 0.1],
  jawGap: ["Монтажный зазор", 0.01, 10, 0.01],
  branchAngle: ["Угол каждой ветви", 10, 80, 1],
};
Object.assign(dimFields, {
  gearModule: ["Модуль m", 0.05, 50, 0.05],
  gearTeeth: ["Число зубьев z", 6, 300, 1],
  gearPressure: ["Угол давления α", 10, 35, 0.5],
  gearHelix: ["Угол наклона β", -60, 60, 0.5],
  gearWidth: ["Ширина зубчатого венца", 0.5, 350, 0.1],
  gearShift: ["Коэффициент смещения x", -1, 1.5, 0.05],
  gearBacklash: ["Боковой зазор", 0, 10, 0.01],
  gearClearance: ["Радиальный зазор", 0, 10, 0.01],
  gearAddendum: ["Коэффициент головки зуба", 0.06, 2.5, 0.05],
  gearDedendum: ["Коэффициент ножки (0 — авто)", 0, 4, 0.05],
  gearOD: ["Наружный диаметр Da", 1, 700, 0.1],
  gearHubOD: ["Диаметр ступицы (0 — нет)", 0, 400, 0.1],
  gearHubH: ["Высота ступицы (0 — нет)", 0, 300, 0.1],
  gearChamfer: ["Фаска зубчатого венца", 0, 15, 0.05],
  gearHerringGap: ["Центральная канавка", 0, 80, 0.1],
  gearRim: ["Толщина наружного обода", 0.2, 150, 0.1],
  gearRackLength: ["Длина рейки", 5, 700, 0.1],
  gearRackBase: ["Толщина основания рейки", 0.5, 200, 0.1],
  gearRackMargin: ["Торцевой отступ", 0, 100, 0.1],
  gearMateTeeth: ["Число зубьев парной шестерни", 6, 1000, 1],
  gearShaftAngle: ["Угол пересечения осей", 6, 174, 0.5],
  gearBoreSize2: ["Второй размер отверстия", 0.1, 350, 0.1],
  gearBoreFlat: ["Размер D-отверстия по лыске", 0.1, 350, 0.1],
  gearBoreAngle: ["Поворот отверстия", -180, 180, 1],
  gearSplineCount: ["Количество шлицов", 3, 60, 1],
  gearSplineWidth: ["Ширина шлица", 0.1, 100, 0.05],
  gearSplineDepth: ["Глубина шлица", 0.05, 100, 0.05],
  gearRackFillet: ["Коэффициент скругления впадины", 0, 1.5, 0.01],
  gearScrewDiameter: ["Диаметр радиального винта (0 — нет)", 0, 50, 0.1],
  gearScrewPitch: ["Шаг резьбы винта", 0.15, 8, 0.01],
  gearScrewDepth: ["Глубина резьбы (0 — авто)", 0, 10, 0.01],
  gearScrewCount: ["Количество винтов", 1, 4, 1],
  gearScrewAngle: ["Угол первого винта", 0, 359, 1],
  gearScrewOffset: [
    "Отступ от наружного торца ступицы (0 — авто)",
    0,
    200,
    0.1,
  ],
} satisfies Record<string, [string, number, number, number?]>);
const extraGeometry: Record<number, [keyof Params, string?][]> = {
  8: [["id"], ["od"], ["height"], ["eccentricity"], ["ch"], ["ich"]],
  9: [
    ["id"],
    ["od"],
    ["height"],
    ["splitGap"],
    ["boltDiameter"],
    ["boltSpacing"],
    ["clampLug"],
    ["tapDepth"],
    ["ch"],
    ["ich"],
  ],
  10: [
    ["id"],
    ["od"],
    ["height"],
    ["pcd"],
    ["holes"],
    ["boltDiameter"],
    ["ch"],
    ["ich"],
  ],
  11: [
    ["id", "Внутренний Ø шлицов"],
    ["od"],
    ["height"],
    ["splineMajor"],
    ["splineWidth"],
    ["splineCount"],
    ["ch"],
    ["ich"],
  ],
  12: [["od"], ["id"], ["bendRadius"], ["angle"], ["lead"]],
  13: [
    ["od"],
    ["id"],
    ["runLength"],
    ["branchOD"],
    ["branchID"],
    ["branchLength"],
  ],
  14: [
    ["id"],
    ["od", "Малый Ø конуса"],
    ["height"],
    ["threadLen"],
    ["slotWidth"],
    ["ch"],
  ],
  15: [
    ["id"],
    ["od", "Ø отверстия панели"],
    ["height"],
    ["flange"],
    ["flangeH"],
    ["panelThickness"],
    ["snapTabs"],
    ["snapHeight"],
    ["slotWidth"],
    ["ch"],
  ],
  16: [
    ["grip", "Ширина под ключ"],
    ["height", "Длина корпуса"],
    ["maleLength"],
    ["blindDepth"],
    ["ch"],
    ["ich"],
  ],
  17: [["id"], ["od"], ["height"], ["keyWidth"], ["keyDepth"], ["ch"], ["ich"]],
  18: [["id"], ["od", "Диаметр сферы"], ["height"], ["ch"], ["ich"]],
  19: [
    ["od", "Наружный размер трубы"],
    ["tubeWall"],
    ["height", "Полная высота"],
    ["plugHead"],
    ["ribs"],
    ["ribHeight"],
    ["ch"],
  ],
  20: [
    ["od", "Наружный размер трубы"],
    ["tubeWall"],
    ["height", "Полная высота"],
    ["plugHead"],
    ["ribs"],
    ["ribHeight"],
    ["blindDepth"],
    ["ch"],
    ["ich"],
  ],
  21: [["od"], ["tubeWall"], ["height"], ["lead"], ["ch"], ["ich"]],
  22: [
    ["od"],
    ["id"],
    ["runLength"],
    ["branchOD"],
    ["branchID"],
    ["branchLength"],
  ],
  23: [
    ["od"],
    ["id"],
    ["runLength"],
    ["branchOD"],
    ["branchID"],
    ["branchLength"],
    ["branchAngle"],
    ["barbs"],
    ["barbH"],
    ["lead", "Длина гладкого кончика"],
  ],
  24: [["id"], ["od"], ["height"], ["flatDistance"], ["ch"], ["ich"]],
  25: [
    ["id", "Отверстие полумуфты A"],
    ["id2", "Отверстие полумуфты B"],
    ["od"],
    ["height", "Длина сборки"],
    ["jawCount"],
    ["jawDepth"],
    ["tubeWall", "Радиальная толщина кулачков"],
    ["jawGap"],
    ["ch"],
    ["ich"],
  ],
  26: [
    ["rectWidth"],
    ["rectLength"],
    ["od", "Диаметр круглого выхода"],
    ["tubeWall"],
    ["height"],
    ["cornerRadius"],
    ["lead"],
  ],
  27: [
    ["id", "Диаметр сквозного канала"],
    ["height"],
    ["grip", "Размер под ключ"],
    ["threadLen"],
    ["threadLen2"],
    ["ch"],
    ["ich"],
  ],
  28: [
    ["od", "Диаметр корпуса A"],
    ["od2", "Диаметр корпуса B"],
    ["height"],
    ["threadLen"],
    ["threadLen2"],
    ["ribs"],
    ["ribHeight"],
    ["ch"],
    ["ich"],
  ],
  29: [
    ["height"],
    ["blindDepth"],
    ["grip", "Размер головки под ключ"],
    ["od", "Ø круглого корпуса"],
    ["ch"],
    ["ich"],
  ],
  30: [
    ["height"],
    ["threadLen"],
    ["grip", "Сторона квадратной головки"],
    ["od", "Ø круглой головки"],
    ["ch"],
    ["ich"],
  ],
  31: [
    ["od"],
    ["id"],
    ["od2"],
    ["id2"],
    ["height"],
    ["eccentricity"],
    ["lead"],
    ["ch"],
    ["ich"],
  ],
  32: [
    ["id", "Проход A"],
    ["id2", "Проход B"],
    ["barb", "Наружный Ø гребня A"],
    ["barb2", "Наружный Ø гребня B"],
    ["barbH"],
    ["barbH2"],
    ["barbs"],
    ["barbs2"],
    ["barbLen1"],
    ["barbLen2"],
    ["flange"],
    ["flangeH"],
    ["lead", "Гладкий кончик"],
    ["ch"],
    ["ich"],
  ],
  33: [
    ["id", "Проход A"],
    ["id2", "Проход B"],
    ["barb", "Ø корня ёлочки A"],
    ["barb2", "Ø корня ёлочки B"],
    ["barbH"],
    ["barbH2"],
    ["barbs"],
    ["barbs2"],
    ["barbLen1"],
    ["barbLen2"],
    ["threadLen"],
    ["flange"],
    ["flangeH"],
    ["panelThickness"],
    ["nutAcross", "Наружный Ø контргайки"],
    ["nutThickness"],
    ["nutClearance"],
    ["ch"],
    ["ich"],
  ],
  34: [
    ["id"],
    ["od", "Диаметр бурта опоры"],
    ["rectWidth", "Ширина фланца"],
    ["rectLength", "Длина фланца"],
    ["height"],
    ["flangeH", "Толщина монтажной полки"],
    ["boltSpacing"],
    ["boltDiameter", "Размер крепёжных отверстий"],
    ["ch"],
    ["ich"],
  ],
  35: [
    ["id", "Диаметр кабеля"],
    ["flange", "Наружный Ø рамки"],
    ["height", "Полная высота"],
    ["threadLen"],
    ["splitGap"],
    ["panelThickness"],
    ["nutAcross", "Размер гайки под ключ"],
    ["nutThickness"],
    ["nutClearance"],
    ["ch"],
    ["ich"],
  ],
  36: [
    ["od"],
    ["height"],
    ["lobes"],
    ["lobeDepth"],
    ["grip", "Размер кармана под гайку"],
    ["blindDepth"],
    ["ch"],
    ["ich"],
  ],
  37: [
    ["rectLength"],
    ["rectWidth"],
    ["height"],
    ["tieWidth"],
    ["tieThickness"],
    ["boltDiameter"],
    ["ch"],
  ],
  38: [
    ["id", "Диаметр кабеля"],
    ["strapWidth"],
    ["strapThickness"],
    ["splitGap"],
    ["boltDiameter"],
    ["mountOffset"],
    ["armWidth"],
    ["bendRadius", "Радиус гиба проушины"],
    ["ch"],
  ],
  39: [
    ["rectWidth"],
    ["rectLength"],
    ["armThickness"],
    ["pinD"],
    ["knuckles"],
    ["hingeGap"],
    ["boltDiameter"],
    ["boltSpacing"],
    ["mountOffset"],
    ["ch"],
  ],
  40: [
    ["od", "Диаметр хвостовика"],
    ["flange"],
    ["flangeH"],
    ["height"],
    ["id", "Отверстие (0 — сплошной упор)"],
    ["ch"],
    ["ich"],
  ],
  41: [
    ["rectWidth"],
    ["rectLength"],
    ["height"],
    ["slotWidth2"],
    ["flangeH", "Высота Т-основания"],
    ["nutAcross", "Размер металлической гайки"],
    ["nutThickness"],
    ["ch"],
  ],
  42: [
    ["rectLength", "Полная длина ручки"],
    ["boltSpacing"],
    ["legHeight"],
    ["armWidth"],
    ["armThickness"],
    ["boltDiameter"],
    ["blindDepth"],
    ["ch"],
    ["ich"],
  ],
  43: [
    ["rectWidth"],
    ["rectLength", "Длина горизонтальной полки"],
    ["height", "Длина вертикальной полки"],
    ["armThickness"],
    ["strapThickness", "Толщина рёбер"],
    ["holes", "Отверстий на полке"],
    ["boltDiameter", "Ширина окна"],
    ["slotWidth2", "Длина окна"],
    ["boltSpacing"],
    ["mountOffset"],
    ["ch"],
  ],
  44: [
    ["rectWidth"],
    ["rectLength"],
    ["height"],
    ["railWidth"],
    ["railLip"],
    ["strapThickness"],
    ["armThickness"],
    ["boltDiameter"],
    ["boltSpacing"],
    ["mountOffset"],
    ["ch"],
  ],
  45: [
    ["od", "Диаметр пятки"],
    ["height"],
    ["flangeH", "Высота основания"],
    ["grip", "Диаметр втулки"],
    ["blindDepth"],
    ["cornerRadius"],
    ["ch"],
    ["ich"],
  ],
  46: [
    ["toothCount"],
    ["beltPitch"],
    ["toothDepth"],
    ["beltWidth"],
    ["id"],
    ["flange", "Наружный Ø бортика"],
    ["flangeH", "Толщина бортика (0 — нет)"],
    ["ch"],
    ["ich"],
  ],
  47: [
    ["od"],
    ["id", "Диаметр оси"],
    ["height"],
    ["grooveWidth"],
    ["grooveDepth"],
    ["bearingOD"],
    ["bearingWidth"],
    ["ch"],
    ["ich"],
  ],
  48: [
    ["od"],
    ["id"],
    ["height", "Толщина обода и спиц"],
    ["rimThickness"],
    ["spokeCount"],
    ["spokeWidth"],
    ["flange", "Диаметр ступицы"],
    ["flangeH", "Высота ступицы"],
    ["handleDiameter"],
    ["handleLength"],
    ["ch"],
    ["ich"],
  ],
  49: [
    ["rectLength"],
    ["rectWidth"],
    ["height"],
    ["ballDiameter"],
    ["springDepth"],
    ["boltDiameter"],
    ["boltSpacing"],
    ["strikeGap"],
    ["ch"],
  ],
};
function Fold({
  title,
  children,
  open = true,
}: {
  title: string;
  children: React.ReactNode;
  open?: boolean;
}) {
  return (
    <details className="fold" open={open}>
      <summary>
        <ChevronDown size={14} />
        {title}
      </summary>
      <div className="fold-body">{children}</div>
    </details>
  );
}
const gearBoreNames = [
  "Круглое",
  "Квадратное",
  "Шестигранное",
  "Восьмигранное",
  "D-образное (лыска)",
  "Прямоугольное",
  "Овальное",
  "Прямобочное шлицевое",
];
function GearReadOnly({
  label,
  value,
  unit = "мм",
}: {
  label: string;
  value: number;
  unit?: string;
}) {
  return (
    <div className="field gear-derived">
      <label>{label}</label>
      <div className="valuebox">
        <output aria-label={label}>
          {Number.isFinite(value)
            ? value.toLocaleString("ru-RU", { maximumFractionDigits: 5 })
            : "—"}
        </output>
        <span className="gear-derived-unit">{unit} · расчёт</span>
      </div>
    </div>
  );
}
function GearControls({
  p,
  f,
  set,
}: {
  p: Params;
  f: (name: keyof Params, label?: string) => React.ReactNode;
  set: (patch: Partial<Params>) => void;
}) {
  const ext = externalGear(p.kind),
    helical = [51, 52, 53, 54].includes(p.kind),
    internal = p.kind === 53,
    rack = p.kind === 54,
    bevel = p.kind === 55;
  return (
    <div className="gear-controls">
      <h4>Размерный ряд</h4>
      {ext && (
        <>
          <label className="selectlabel">Способ расчёта</label>
          <select
            aria-label="Режим расчёта шестерни"
            value={p.gearDimMode}
            onChange={(e) => set({ gearDimMode: +e.target.value })}
          >
            <option value={0}>Модуль и число зубьев</option>
            <option value={1}>Наружный Ø и число зубьев</option>
          </select>
        </>
      )}
      {helical && (
        <>
          <label className="selectlabel">Плоскость параметров</label>
          <select
            aria-label="Плоскость модуля и угла давления"
            value={p.gearModuleMode}
            onChange={(e) => set({ gearModuleMode: +e.target.value })}
          >
            <option value={0}>Нормальная — mn / αn</option>
            <option value={1}>Торцовая — mt / αt</option>
          </select>
        </>
      )}
      {ext && p.gearDimMode === 1 ? (
        <>
          {f("gearOD", bevel ? "Наружный Ø большого торца" : undefined)}
          <GearReadOnly
            label={
              helical && p.gearModuleMode === 0
                ? "Расчётный модуль mn"
                : "Расчётный модуль m"
            }
            value={p.gearModule}
          />
        </>
      ) : (
        <>
          {f(
            "gearModule",
            helical
              ? p.gearModuleMode === 0
                ? "Нормальный модуль mn"
                : "Торцовый модуль mt"
              : undefined,
          )}
          {ext && (
            <GearReadOnly
              label={
                bevel ? "Расчётный Ø большого торца" : "Расчётный наружный Ø Da"
              }
              value={p.gearOD}
            />
          )}
        </>
      )}
      {f("gearTeeth", rack ? "Число зубьев рейки z" : undefined)}
      {bevel && (
        <>
          {f("gearMateTeeth")}
          {f("gearShaftAngle")}
        </>
      )}
      {f(
        "gearPressure",
        helical
          ? p.gearModuleMode === 0
            ? "Нормальный угол давления αn"
            : "Торцовый угол давления αt"
          : undefined,
      )}
      {helical && f("gearHelix", "Угол β (− влево, + вправо)")}
      {f(
        "gearWidth",
        rack
          ? "Ширина рейки"
          : bevel
            ? "Ширина венца по образующей"
            : undefined,
      )}
      {p.kind === 52 && f("gearHerringGap")}
      {internal && (
        <>
          {f("gearOD", "Наружный диаметр кольца (0 — авто)")}
          {f("gearRim", "Минимальная толщина обода")}
          <p className="subtext">
            Зубчатое отверстие определяется модулем и числом зубьев. Наружный
            диаметр кольца можно задать отдельно или оставить 0 для авторасчёта
            по минимальной толщине обода.
          </p>
        </>
      )}
      {rack && (
        <>
          {f("gearRackLength")}
          {f("gearRackBase")}
          {f("gearRackMargin")}
          <p className="subtext">
            Длина рейки не может быть меньше длины ряда зубьев плюс два торцевых
            отступа. Дополнительная длина даёт гладкие концы; число зубьев
            остаётся независимым.
          </p>
        </>
      )}
      <p className="subtext">
        Для наружных шестерён модуль, число зубьев и наружный диаметр
        взаимосвязаны: выберите ведущий размер. Для стандартного модуля
        используйте справочные ряды на вкладке «Каталог размеров».
      </p>
      <h4>Профиль зуба</h4>
      {f("gearShift")}
      {f("gearBacklash")}
      {f("gearClearance")}
      {f("gearAddendum")}
      {f("gearDedendum")}
      {rack && f("gearRackFillet", "Коэффициент радиуса корня (0 — острый)")}
      {ext && f("gearChamfer")}
      {ext && (
        <>
          <h4>Отверстие и ступица</h4>
          <label className="selectlabel">Форма отверстия под вал</label>
          <select
            aria-label="Форма отверстия шестерни"
            value={p.gearBoreShape}
            onChange={(e) => set({ gearBoreShape: +e.target.value })}
          >
            {gearBoreNames.map((name, i) => (
              <option value={i} key={i}>
                {name}
              </option>
            ))}
          </select>
          {f(
            "id",
            p.gearBoreShape === 0 || p.gearBoreShape === 4
              ? "Диаметр отверстия"
              : p.gearBoreShape === 1 ||
                  p.gearBoreShape === 2 ||
                  p.gearBoreShape === 3
                ? "Размер между гранями"
                : p.gearBoreShape === 5
                  ? "Ширина отверстия"
                  : p.gearBoreShape === 7
                    ? "Диаметр сердцевины шлицов"
                    : "Большая ось отверстия",
          )}
          {(p.gearBoreShape === 5 || p.gearBoreShape === 6) &&
            f(
              "gearBoreSize2",
              p.gearBoreShape === 5
                ? "Высота отверстия"
                : "Малая ось отверстия",
            )}
          {p.gearBoreShape === 4 && f("gearBoreFlat")}
          {p.gearBoreShape === 7 && (
            <>
              {f("gearSplineCount")}
              {f("gearSplineWidth")}
              {f("gearSplineDepth")}
            </>
          )}
          {(p.gearBoreShape !== 0 || p.keyWidth > 0) && f("gearBoreAngle")}
          {p.gearBoreShape === 0 && (
            <>
              {f("keyWidth", "Ширина шпоночного паза (0 — нет)")}
              {f("keyDepth", "Глубина шпоночного паза (0 — нет)")}
            </>
          )}
          {f("gearHubOD")}
          {f("gearHubH")}
        </>
      )}
      <p className="subtext">
        Эвольвентная геометрия для прототипов. Сверяйте зацепление, зазор и
        печатный допуск; выбор справочного ряда не сертифицирует деталь.
      </p>
    </div>
  );
}
function GearFixation({
  p,
  f,
  set,
}: {
  p: Params;
  f: (name: keyof Params, label?: string) => React.ReactNode;
  set: (patch: Partial<Params>) => void;
}) {
  const canFix = p.gearHubH > 0 && p.gearHubOD > 0 && p.id > 0;
  return (
    <Fold title="Фиксация на валу" open={p.gearScrewDiameter > 0}>
      <p className="subtext">
        Радиальное отверстие под установочный винт (гужон) в ступице. Для
        построения требуется ступица с ненулевой высотой и сквозное отверстие
        под вал.
      </p>
      {canFix || p.gearScrewDiameter > 0 ? (
        <>
          {f("gearScrewDiameter")}
          {!canFix && (
            <p className="subtext">
              Добавьте ступицу и отверстие под вал или установите диаметр винта
              0.
            </p>
          )}
          {p.gearScrewDiameter > 0 && (
            <>
              <label className="selectlabel">Радиальный канал</label>
              <select
                aria-label="Исполнение радиального винта"
                value={p.gearScrewMode}
                onChange={(e) => set({ gearScrewMode: +e.target.value })}
              >
                <option value={0}>Винтовая резьба</option>
                <option value={1}>Гладкий канал под нарезку</option>
              </select>
              {f("gearScrewPitch")}
              {p.gearScrewMode === 0 && f("gearScrewDepth")}
              {f("gearScrewCount")}
              {f("gearScrewAngle")}
              {f("gearScrewOffset")}
              <p className="subtext">
                Затягивание на валу, срез резьбы, усталость пластика и прочность
                ступицы определяются материалом и реальной нагрузкой; печатный
                макет нужно испытать.
              </p>
            </>
          )}
        </>
      ) : (
        <p className="subtext">
          Сначала настройте диаметр и высоту ступицы в разделе «Геометрия».
        </p>
      )}
    </Fold>
  );
}
const gearDimensionLabels: Record<string, [string, string]> = {
  module: ["Модуль", "мм"],
  normalModule: ["Нормальный модуль mn", "мм"],
  transverseModule: ["Торцовый модуль mt", "мм"],
  normalPressureAngle: ["Нормальный угол давления", "°"],
  transversePressureAngle: ["Торцовый угол давления", "°"],
  pressureAngle: ["Угол давления", "°"],
  pitchDiameter: ["Делительный диаметр", "мм"],
  baseDiameter: ["Основной диаметр", "мм"],
  outsideDiameter: ["Наружный диаметр", "мм"],
  tipDiameter: ["Диаметр вершин зубьев", "мм"],
  rootDiameter: ["Диаметр впадин", "мм"],
  normalPitch: ["Нормальный шаг", "мм"],
  transversePitch: ["Торцовый шаг", "мм"],
  basePitch: ["Основной шаг", "мм"],
  toothThickness: ["Толщина зуба", "мм"],
  faceWidth: ["Ширина венца", "мм"],
  addendum: ["Высота головки зуба", "мм"],
  dedendum: ["Высота ножки зуба", "мм"],
  rimThickness: ["Толщина обода", "мм"],
  rackLength: ["Длина рейки", "мм"],
  rackHeight: ["Высота рейки", "мм"],
  pitchLineHeight: ["Высота делительной линии", "мм"],
  endMargin: ["Фактический торцевой отступ", "мм"],
  shaftAngle: ["Угол осей", "°"],
  coneAngle: ["Угол делительного конуса", "°"],
  coneDistance: ["Конусное расстояние", "мм"],
  smallOutsideDiameter: ["Ø малого торца", "мм"],
  maxFaceWidth: ["Предельная ширина венца", "мм"],
  minimumTeeth: ["Минимальное z", "шт."],
  lead: ["Ход винтовой линии", "мм"],
};
function GearCalculated({ model }: { model?: Model }) {
  if (!model?.dimensions && !model?.note) return null;
  return (
    <Fold title="Расчётные параметры зацепления">
      <div className="gear-dimensions">
        {Object.entries(gearDimensionLabels)
          .filter(([key]) => typeof model.dimensions?.[key] === "number")
          .map(([key, [label, unit]]) => (
            <GearReadOnly
              key={key}
              label={label}
              unit={unit}
              value={Number(model.dimensions![key])}
            />
          ))}
        {model.note && <p className="subtext">{model.note}</p>}
      </div>
    </Fold>
  );
}
function App() {
  const [profileFilter, PF] = useState("");
  const [gearCatalogModule, GCM] = useState("all");
  const [fastenerCatalogFilter, FCF] = useState("all");
  const [gallery, G] = useState(false);
  const [p, P] = useState<Params>(() => {
    try {
      const v = JSON.parse(localStorage.getItem("adapter-project") || "null");
      return v && v.schema === 1
        ? synchronizeGear({ ...defaults(v.params.kind), ...v.params })
        : defaults();
    } catch {
      return defaults();
    }
  });
  const [opt, O] = useState(initial),
    [printer, B] = useState(() => {
      let n = Number(localStorage.getItem("adapter-printer") || 0);
      return Number.isInteger(n) && n >= 0 && n < printers.length ? n : 0;
    }),
    [custom, C] = useState<number[]>(() => {
      try {
        const a = JSON.parse(localStorage.getItem("adapter-bed") || "null");
        return Array.isArray(a) &&
          a.length === 3 &&
          a.every((x) => Number.isFinite(x) && x >= 50 && x <= 700)
          ? a
          : [220, 220, 250];
      } catch {
        return [220, 220, 250];
      }
    }),
    [mode, M] = useState(0),
    [tab, T] = useState("profile"),
    [query, Q] = useState(""),
    [menu, U] = useState(""),
    [toast, S] = useState(""),
    [sectionAxis, A] = useState(1),
    [sectionPos, SP] = useState(0),
    [hidden, H] = useState(mobile),
    [busy, BUSY] = useState(false);
  const exportLock = useRef(false);
  const sceneRef = useRef<ReturnType<typeof scene> | null>(null),
    viewport = useRef<HTMLDivElement>(null),
    gizmo = useRef<SVGSVGElement>(null),
    importer = useRef<HTMLInputElement>(null);
  const limits = sizes[printer] || custom;
  const key = JSON.stringify({ ...p, color: "", material: "", ref: "" });
  const result = useMemo<{ model?: Model; error?: string }>(() => {
    try {
      return { model: geometry(p, limits) };
    } catch (e) {
      return { error: String(e).replace(/^Error: /, "") };
    }
  }, [key, printer, ...limits]);
  const model = result.model;
  const set = (a: Partial<Params>) =>
    P((old) => ({
      ...synchronizeGear(old, a),
      ...(old.kind === 33 &&
      ["barbLen1", "barbLen2", "threadLen", "flangeH"].some((k) => k in a)
        ? {
            height:
              (a.barbLen1 ?? old.barbLen1) +
              (a.barbLen2 ?? old.barbLen2) +
              (a.threadLen ?? old.threadLen) +
              (a.flangeH ?? old.flangeH),
          }
        : {}),
      ref:
        "ref" in a
          ? a.ref!
          : Object.keys(a).some(
                (k) =>
                  ![
                    "color",
                    "material",
                    "nx",
                    "ny",
                    "gap",
                    "segments",
                    "mirror",
                  ].includes(k),
              )
            ? ""
            : old.ref,
    }));
  useEffect(() => {
    try {
      sceneRef.current = scene(viewport.current!, gizmo.current!);
      return () => sceneRef.current?.dispose();
    } catch (e) {
      S("Не удалось запустить WebGL: " + String(e));
    }
  }, []);
  useEffect(() => {
    sceneRef.current?.update(
      model?.mesh,
      model,
      printer,
      limits,
      p.color,
      { ...opt, axis: sectionAxis, pos: sectionPos },
      true,
    );
  }, [model, printer, limits.join(","), p.color, opt, sectionAxis, sectionPos]);
  useEffect(() => {
    sceneRef.current?.snap("Перспектива");
    GCM("all");
  }, [p.kind]);
  useEffect(() => {
    try {
      localStorage.setItem(
        "adapter-project",
        JSON.stringify({ schema: 1, params: p }),
      );
    } catch {}
  }, [p]);
  useEffect(() => {
    try {
      localStorage.setItem("adapter-printer", String(printer));
      localStorage.setItem("adapter-bed", JSON.stringify(custom));
    } catch {}
  }, [printer, custom]);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => S(""), 4000);
    return () => clearTimeout(t);
  }, [toast]);
  const choose = (kind: number) => {
    P({ ...defaults(kind), color: p.color, material: p.material });
    T(mobile ? "params" : "profile");
    if (mobile) H(true);
    M(0);
    O((prev) => ({ ...prev, cut: false, wire: false, bounds: false }));
  };
  const reset = () => {
    P({ ...defaults(p.kind), material: p.material, color: p.color });
    S("Параметры восстановлены");
  };
  const view = (n: number) => {
    M(n);
    O((prev) => ({
      ...prev,
      wire: n === 1,
      cut: n === 2,
      bounds: n === 3,
      xray: n === 4,
    }));
  };
  const snap = (s: string) => sceneRef.current?.snap(s);
  async function output(format: string) {
    if (exportLock.current) return;
    if (!model) {
      S(result.error || "Нет модели");
      return;
    }
    const name = fastenerKind(p.kind)
      ? `${shape(p.kind)}-${["M", "W", "Tr"][p.fastenerThreadType] || "D"}${p.fastenerD}x${p.fastenerPitch}-L${p.fastenerL}mm${p.fastenerLeft ? "-LH" : ""}`
      : gearKind(p.kind)
        ? `${shape(p.kind)}-m${p.gearModule.toFixed(5).replace(/\.?0+$/, "")}${p.kind === 54 ? "-L" + p.gearRackLength : "-z" + p.gearTeeth}`
        : p.kind === 25
          ? `jaw-coupling-${["assembly", "hub-A", "hub-B", "elastic-spider", "print-layout"][p.couplingSide] || "part"}-${p.od}mm`
          : `${shape(p.kind)}-${p.kind >= 6 ? p.threadD : p.id}mm`;
    try {
      exportLock.current = true;
      BUSY(true);
      const data =
        format === "stl"
          ? stl(model)
          : format === "obj"
            ? obj(model)
            : format === "scad"
              ? scad(model)
              : JSON.stringify(
                  { schema: 1, app: APP, params: p, printer, custom },
                  null,
                  2,
                );
      const mime =
        format === "stl"
          ? "model/stl"
          : format === "obj"
            ? "model/obj"
            : format === "json"
              ? "application/json"
              : "text/plain";
      U("");
      if (getAndroidBridge()) {
        const bytes =
          typeof data === "string"
            ? new TextEncoder().encode(data)
            : new Uint8Array(data);
        await nativeExport(name + "." + format, mime, bytes);
        S("Выберите место сохранения " + format.toUpperCase());
      } else {
        const blob = new Blob(
          [typeof data === "string" ? data : new Uint8Array(data).buffer],
          { type: mime },
        );
        const url = URL.createObjectURL(blob),
          a = document.createElement("a");
        a.href = url;
        a.download = name + "." + format;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 2000);
        S("Экспорт " + format.toUpperCase() + " запущен");
      }
    } catch (e) {
      S("Ошибка экспорта: " + String(e));
    } finally {
      exportLock.current = false;
      BUSY(false);
    }
  }
  function readText(text: string) {
    try {
      if (text.length > 4 * 1024 * 1024) throw Error("Проект больше 4 МБ.");
      const q = JSON.parse(text);
      if (
        q.schema !== 1 ||
        !q.params ||
        !Number.isInteger(q.params.kind) ||
        q.params.kind < 0 ||
        q.params.kind >= profiles.length
      )
        throw Error("Это не проект генератора.");
      const v = defaults(q.params.kind);
      for (const k of Object.keys(v) as (keyof Params)[]) {
        if (typeof q.params[k] === typeof v[k]) (v as any)[k] = q.params[k];
      }
      const pr =
        Number.isInteger(q.printer) &&
        q.printer >= 0 &&
        q.printer < printers.length
          ? q.printer
          : 0;
      const cb =
        Array.isArray(q.custom) &&
        q.custom.length === 3 &&
        q.custom.every(
          (x: any) =>
            typeof x === "number" && Number.isFinite(x) && x >= 50 && x <= 700,
        )
          ? q.custom
          : [220, 220, 250];
      const next = synchronizeGear(v);
      geometry(next, sizes[pr] || cb);
      P(next);
      B(pr);
      C(cb);
      if (mobile) {
        G(false);
        U("");
        H(true);
      }
      S("Проект открыт");
    } catch (e) {
      S("Ошибка проекта: " + String(e));
    }
  }
  async function read(f?: File) {
    if (!f) return;
    if (f.size > 4 * 1024 * 1024) {
      S("Проект больше 4 МБ.");
      return;
    }
    try {
      readText(await f.text());
    } catch (e) {
      S(String(e));
    }
  }
  function openProject() {
    U("");
    const bridge = getAndroidBridge();
    if (bridge) {
      try {
        if (!bridge.openProject()) S("Не удалось открыть выбор файла.");
      } catch (e) {
        S("Ошибка открытия: " + String(e));
      }
    } else importer.current?.click();
  }
  function openPanel(section: string) {
    T(section);
    H(false);
    U("");
  }
  useEffect(() => {
    if (!mobile) return;
    window.ppgNativeImport = readText;
    window.ppgNativeNotice = (message: string) => {
      if (typeof message === "string") S(message);
    };
    return () => {
      delete window.ppgNativeImport;
      delete window.ppgNativeNotice;
    };
  }, []);
  useEffect(() => {
    if (!mobile) return;
    window.ppgHandleBack = () => {
      const active = document.activeElement;
      if (
        active instanceof HTMLElement &&
        active.matches("input,textarea,select")
      ) {
        active.blur();
        return true;
      }
      if (gallery) {
        G(false);
        return true;
      }
      if (menu) {
        U("");
        return true;
      }
      if (!hidden) {
        H(true);
        return true;
      }
      return false;
    };
    return () => {
      delete window.ppgHandleBack;
    };
  }, [gallery, menu, hidden]);
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (gallery) return;
      if ((e.target as HTMLElement)?.matches("input,select,textarea")) return;
      if (e.key === "Escape") {
        if (mobile && window.ppgHandleBack?.()) return;
        U("");
      }
      if (e.key === "Home") snap("Перспектива");
      if (e.code === "Numpad1") snap("Спереди");
      if (e.code === "Numpad3") snap("Профиль");
      if (e.code === "Numpad7") snap("Сверху");
      if (e.code === "NumpadDecimal") snap("Перспектива");
      if (e.ctrlKey && e.key === "s") {
        e.preventDefault();
        output("json");
      }
    };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, [model, p, gallery]);
  const f = (name: keyof Params, label?: string) => {
    const [l, baseMin, baseMax, step = 0.1] = dimFields[name];
    let min = baseMin,
      max = baseMax;
    if (gearKind(p.kind)) {
      if (name === "gearTeeth") {
        min = p.kind === 54 ? 1 : p.kind === 53 ? 3 : p.kind === 55 ? 6 : 4;
        max = p.kind === 53 || p.kind === 54 ? 2000 : p.kind === 55 ? 320 : 300;
      }
      if (name === "gearPressure") {
        min = p.kind === 53 || p.kind === 54 ? 5 : 10;
        max = p.kind === 53 || p.kind === 54 ? 45 : p.kind === 55 ? 35 : 40;
      }
      if (name === "gearModule") {
        min = p.kind === 55 ? 0.1 : 0.05;
        max = p.kind === 53 || p.kind === 54 ? 100 : 50;
      }
      if (name === "gearShift" && (p.kind === 53 || p.kind === 54)) {
        min = -3;
        max = 3;
      }
      if (name === "gearWidth" && (p.kind === 53 || p.kind === 54)) max = 700;
    }
    return (
      <Field
        key={name}
        label={label || l}
        value={Number(p[name])}
        integer={
          (gearKind(p.kind) &&
            [
              "gearTeeth",
              "gearMateTeeth",
              "gearSplineCount",
              "gearScrewCount",
            ].includes(name)) ||
          [
            "fastenerHeadSides",
            "fastenerKnurls",
            "fastenerDriveSplines",
          ].includes(name)
        }
        min={
          (["id"].includes(name) && p.kind === 40) ||
          (["boltDiameter"].includes(name) && p.kind === 42) ||
          (["flangeH"].includes(name) && p.kind === 46) ||
          (["barbs", "barbs2"].includes(name) && p.kind === 32)
            ? 0
            : gearKind(p.kind) &&
                (["keyWidth", "keyDepth"].includes(name) ||
                  (name === "gearOD" && p.kind === 53))
              ? 0
              : min
        }
        max={max}
        step={step}
        unit={
          [
            "fastenerHeadSides",
            "fastenerKnurls",
            "fastenerDriveSplines",
            "gearTeeth",
            "gearMateTeeth",
            "gearSplineCount",
            "gearScrewCount",
            "nx",
            "ny",
            "barbs",
            "holes",
            "splineCount",
            "snapTabs",
            "ribs",
            "jawCount",
            "barbs2",
            "lobes",
            "knuckles",
            "jawScrewCountA",
            "jawScrewCountB",
            "toothCount",
            "spokeCount",
          ].includes(name)
            ? "шт."
            : name === "shrink"
              ? "%"
              : [
                    "angle",
                    "branchAngle",
                    "jawScrewAngleA",
                    "jawScrewAngleB",
                    "gearPressure",
                    "gearHelix",
                    "gearShaftAngle",
                    "gearBoreAngle",
                    "gearScrewAngle",
                    "fastenerHeadAngle",
                    "fastenerDriveAngle",
                    "fastenerCountersinkAngle",
                  ].includes(name)
                ? "°"
                : [
                      "gearShift",
                      "gearAddendum",
                      "gearDedendum",
                      "gearRackFillet",
                    ].includes(name)
                  ? "коэф."
                  : "мм"
        }
        onChange={(x) => set({ [name]: x })}
      />
    );
  };
  const check = (
    label: string,
    key: "mirror" | "left" | "left2" | "gripHex",
  ) => (
    <label className="check" key={key}>
      <input
        type="checkbox"
        checked={p[key]}
        onChange={(e) => set({ [key]: e.target.checked })}
      />
      {label}
    </label>
  );
  const threadPanel = (outer = false) => {
    const dk = outer ? "threadD2" : "threadD",
      pk = outer ? "pitch2" : "pitch",
      fk = outer ? "threadType2" : "threadType";
    const match = THREADS.find(
      (t) =>
        Math.abs(t.d - Number(p[dk])) < 1e-5 &&
        Math.abs(t.p - Number(p[pk])) < 1e-5 &&
        t.form === p[fk],
    );
    return (
      <>
        <label className="selectlabel">Стандартная резьба</label>
        <select
          aria-label={
            outer ? "Стандарт наружной резьбы" : "Стандарт внутренней резьбы"
          }
          value={match?.name || ""}
          onChange={(e) => {
            const t = THREADS.find((t) => t.name === e.target.value);
            if (t)
              set({
                [dk]: t.d,
                [pk]: t.p,
                [fk]: t.form,
                [outer ? "threadDepth2" : "threadDepth"]: 0,
              });
          }}
        >
          <option value="">Свои размеры</option>
          {THREADS.map((t) => (
            <option key={t.name}>{t.name}</option>
          ))}
        </select>
        <label className="selectlabel">Форма профиля</label>
        <select value={p[fk]} onChange={(e) => set({ [fk]: +e.target.value })}>
          <option value={0}>Метрическая · 60°</option>
          <option value={1}>G / BSPP · 55°</option>
        </select>
        {f(
          dk,
          [27, 28].includes(p.kind)
            ? "Номинальный Ø резьбы " + (outer ? "B" : "A")
            : undefined,
        )}
        {f(
          pk,
          [27, 28].includes(p.kind)
            ? "Шаг резьбы " + (outer ? "B" : "A")
            : undefined,
        )}
        {f(
          outer ? "threadDepth2" : "threadDepth",
          [27, 28].includes(p.kind)
            ? "Глубина витка " + (outer ? "B" : "A") + " (0 — авто)"
            : undefined,
        )}
        <p className="subtext">
          0 = базовая глубина по профилю; вручную задаётся радиальное расстояние
          от вершины до впадины. Шаг не меняется.
        </p>
        {!outer &&
          [6, 7, 16, 20, 22, 29, 36, 41, 45].includes(p.kind) &&
          f("innerThreadLen")}
        {check("Левая резьба", outer ? "left2" : "left")}
      </>
    );
  };
  return (
    <main
      className={(opt.light ? "light " : "") + (mobile ? "mobile-app" : "")}
    >
      <header className="appbar">
        <div className="brand">
          <svg viewBox="0 0 40 40" width="36" height="36">
            <path fill="#ec8733" d="M20 2 36 11v18l-16 9L4 29V11Z" />
            <path fill="#2a2a2a" d="M20 10 29 15v10l-9 5-9-5V15Z" />
            <circle cx="20" cy="20" r="4" fill="#ec8733" />
          </svg>
          <div>
            {APP}
            <small>CAD WORKSPACE · 1.4</small>
          </div>
        </div>
        {mobile ? (
          <div className="mobile-top-actions">
            <button
              title="Файл"
              aria-label="Меню файла"
              className={menu === "file" ? "on" : ""}
              onClick={() => U(menu === "file" ? "" : "file")}
            >
              <FolderOpen size={20} />
            </button>
            <button
              title="Виды камеры"
              aria-label="Меню вида"
              className={menu === "view" ? "on" : ""}
              onClick={() => U(menu === "view" ? "" : "view")}
            >
              <Camera size={20} />
            </button>
            <button
              className="orange"
              disabled={!model || busy}
              onClick={() => output("stl")}
            >
              <Download size={19} />
              STL
            </button>
          </div>
        ) : (
          <>
            <div className="topmenus">
              <button onClick={() => U(menu === "file" ? "" : "file")}>
                Файл <ChevronDown size={13} />
              </button>
              <button onClick={() => U(menu === "view" ? "" : "view")}>
                Вид <ChevronDown size={13} />
              </button>
              <button
                onClick={() => {
                  T("library");
                  H(false);
                }}
              >
                Библиотека
              </button>
              <button
                onClick={() => {
                  T("help");
                  H(false);
                }}
              >
                Справка
              </button>
            </div>
            <div className="spacer" />
            <button title="Сброс параметров" onClick={reset}>
              <RotateCcw size={17} />
            </button>
            <button
              title="Тема"
              onClick={() => O({ ...opt, light: !opt.light })}
            >
              {opt.light ? <Moon size={17} /> : <Sun size={17} />}
            </button>
            <button
              className="topborder"
              onClick={() => output("scad")}
              disabled={!model}
            >
              <FileCode2 size={16} />
              SCAD
            </button>
            <button
              className="orange"
              disabled={!model}
              onClick={() => output("stl")}
            >
              <Download size={16} /> Экспорт STL
            </button>
          </>
        )}
      </header>
      {menu && (
        <>
          <div className="dismiss" onClick={() => U("")} />
          <div
            className="dropdown"
            style={mobile ? undefined : { left: menu === "file" ? 355 : 410 }}
          >
            {menu === "file" ? (
              <>
                <button onClick={openProject}>
                  <FolderOpen size={16} /> Открыть проект JSON
                </button>
                <button
                  disabled={!model || busy}
                  onClick={() => output("json")}
                >
                  <Save size={16} /> Сохранить проект
                </button>
                <hr />
                {["stl", "obj", "scad"].map((x) => (
                  <button
                    key={x}
                    disabled={!model || busy}
                    onClick={() => output(x)}
                  >
                    <Download size={16} /> Экспорт {x.toUpperCase()}
                  </button>
                ))}
                {mobile && (
                  <>
                    <hr />
                    <button
                      onClick={() => {
                        reset();
                        U("");
                      }}
                    >
                      <RotateCcw size={19} />
                      Сброс параметров
                    </button>
                    <button
                      onClick={() => {
                        O((prev) => ({ ...prev, light: !prev.light }));
                        U("");
                      }}
                    >
                      {opt.light ? <Moon size={19} /> : <Sun size={19} />}
                      Сменить тему
                    </button>
                    <button onClick={() => openPanel("help")}>
                      <BookOpen size={19} />О программе
                    </button>
                  </>
                )}
              </>
            ) : (
              [
                "Стол",
                "Перспектива",
                "Сверху",
                "Снизу",
                "Спереди",
                "Профиль",
              ].map((x) => (
                <button
                  key={x}
                  onClick={() => {
                    if (x === "Снизу") O((o) => ({ ...o, hideBed: true }));
                    snap(x);
                    U("");
                  }}
                >
                  {x}
                </button>
              ))
            )}
          </div>
        </>
      )}
      <input
        type="file"
        ref={importer}
        hidden
        accept=".json"
        onChange={(e) => {
          read(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
      <div className="workspace">
        <div className="toolrail">
          <div className="railgroup">
            <button
              title="Перспектива / центр"
              className="on"
              onClick={() => snap("Перспектива")}
            >
              <MousePointer2 />
            </button>
            <button title="Вид спереди" onClick={() => snap("Спереди")}>
              <Move />
            </button>
            <button title="Вид сбоку" onClick={() => snap("Профиль")}>
              <RotateCcw />
            </button>
            <button title="Показать весь стол" onClick={() => snap("Стол")}>
              <Grid2X2 />
            </button>
            <button title="Вид сверху" onClick={() => snap("Сверху")}>
              <Camera />
            </button>
          </div>
          <hr />
          <button
            title="Сетка"
            className={mode === 1 ? "on" : ""}
            onClick={() => view(mode === 1 ? 0 : 1)}
          >
            <Layers />
          </button>
          <button
            title="Разрез"
            className={mode === 2 ? "on" : ""}
            onClick={() => view(mode === 2 ? 0 : 2)}
          >
            <Scissors />
          </button>
          <button
            title="Габарит"
            className={mode === 3 ? "on" : ""}
            onClick={() => view(mode === 3 ? 0 : 3)}
          >
            <SquareDashed />
          </button>
          <button
            title="Рентген"
            className={mode === 4 ? "on" : ""}
            onClick={() => view(mode === 4 ? 0 : 4)}
          >
            <Blend />
          </button>
          <button
            title="Скрыть стол"
            className={opt.hideBed ? "on" : ""}
            onClick={() => O({ ...opt, hideBed: !opt.hideBed })}
          >
            {opt.hideBed ? <EyeOff /> : <Eye />}
          </button>
          <hr />
          <button
            title="Отразить по высоте"
            className={p.mirror ? "on" : ""}
            onClick={() => set({ mirror: !p.mirror })}
          >
            <FlipVertical2 />
          </button>
        </div>
        <article className="viewarea">
          <div className="viewheader">
            <span>
              <Box size={16} /> {mobile ? "3D-модель" : "3D Viewport"}
            </span>
            <div className="spacer" />
            <select
              aria-label="Принтер"
              value={printer}
              onChange={(e) => B(+e.target.value)}
            >
              {printers.map((x, i) => (
                <option key={x} value={i}>
                  {x}
                </option>
              ))}
            </select>
            <span className="muted">{limits.join(" × ")} мм</span>
            <button onClick={() => H(!hidden)} title="Скрыть/открыть параметры">
              <PanelRight size={17} />
            </button>
          </div>
          <div className="canvaswrap">
            <div ref={viewport} className="viewport" />
            <div className="viewlabel">
              {!mobile && (
                <>
                  Пользовательская перспектива
                  <br />
                </>
              )}
              <b>{profiles[p.kind]}</b>
              <span className="orange-dot" />
            </div>
            <div className="viewmodes">
              {["Сплошной", "Сетка", "Разрез", "Габарит", "Рентген"].map(
                (m, i) => (
                  <button
                    key={m}
                    className={mode === i ? "on" : ""}
                    onClick={() => view(i)}
                  >
                    {m}
                  </button>
                ),
              )}
            </div>
            <svg className="gizmo" ref={gizmo} viewBox="0 0 96 96">
              {["X", "Y", "Z"].map((a, i) => (
                <g
                  key={a}
                  fill={["#ee646f", "#78ca63", "#629cff"][i]}
                  onClick={() => snap(["Профиль", "Спереди", "Сверху"][i])}
                >
                  <line
                    x1="48"
                    y1="48"
                    stroke={["#ee646f", "#78ca63", "#629cff"][i]}
                    strokeWidth="2"
                  />
                  <circle r="9" />
                  <text
                    fill="#161616"
                    textAnchor="middle"
                    dy="4"
                    fontSize="11"
                    fontWeight="bold"
                  >
                    {a}
                  </text>
                </g>
              ))}
            </svg>
            <div className="navtools">
              <button title="Приблизить" onClick={() => snap("+")}>
                <ZoomIn />
              </button>
              <button title="Отдалить" onClick={() => snap("−")}>
                <ZoomOut />
              </button>
              <button
                title="Вписать модель"
                onClick={() => snap("Перспектива")}
              >
                <Scan />
              </button>
              <button
                title="Вид снизу"
                onClick={() => {
                  O({ ...opt, hideBed: true });
                  snap("Снизу");
                }}
              >
                <EyeOff />
              </button>
            </div>
            <div className="viewstats">
              <span>1 объект · {p.nx * p.ny} экземпляров</span>
              <span>
                {model
                  ? model.mesh.faces.length.toLocaleString("ru-RU") + " треуг."
                  : "—"}
              </span>
              <span>Единицы: мм</span>
            </div>
            {result.error && (
              <div className="error-overlay">
                <AlertTriangle />
                <div>
                  <b>Проверьте параметры</b>
                  <p>{result.error}</p>
                </div>
              </div>
            )}
            {mode === 2 && (
              <div className="cutbar">
                <Scissors size={15} />
                <span>Плоскость</span>
                {["X", "Y", "Z"].map((x, i) => (
                  <button
                    className={sectionAxis === i ? "on" : ""}
                    onClick={() => A(i)}
                    key={x}
                  >
                    {x}
                  </button>
                ))}
                <input
                  aria-label="Положение разреза"
                  type="range"
                  min={-0.95}
                  max={0.95}
                  step={0.01}
                  value={sectionPos}
                  onChange={(e) => SP(+e.target.value)}
                />
                <label className="check">
                  <input
                    type="checkbox"
                    checked={opt.caps}
                    onChange={(e) => O({ ...opt, caps: e.target.checked })}
                  />
                  Сечение
                </label>
              </div>
            )}
          </div>
          <div className="modelstrip">
            <div>
              <small>ГАБАРИТ МОДЕЛИ</small>
              <strong>
                {model
                  ? [model.sx, model.sy, model.height].map(fmt).join(" × ") +
                    " мм"
                  : "—"}
              </strong>
            </div>
            <div>
              <small>МИН. СТЕНКА</small>
              <strong>{model ? fmt(model.wall) + " мм" : "—"}</strong>
            </div>
            <div>
              <small>ОБЪЁМ</small>
              <strong>
                {model
                  ? fmt((model.mesh.volume * p.nx * p.ny) / 1000) + " см³"
                  : "—"}
              </strong>
            </div>
            <div>
              <small>МАССА • {p.material}</small>
              <strong>
                {model
                  ? fmt(
                      ((model.mesh.volume * p.nx * p.ny) / 1000) *
                        (densities[p.material] || 1.24),
                    ) + " г"
                  : "—"}
              </strong>
            </div>
          </div>
        </article>
        {!hidden && (
          <aside className="properties" aria-label="Панель параметров">
            {mobile && (
              <div className="mobile-sheet-head">
                <div>
                  <small>PARAMETRIC PARTS</small>
                  <strong>
                    {
                      {
                        profile: "Профили",
                        params: "Размеры детали",
                        library: "Каталог размеров",
                        print: "Настройки печати",
                        help: "Справка",
                      }[tab]
                    }
                  </strong>
                </div>
                <button
                  className="mobile-sheet-close"
                  aria-label="Закрыть панель и осмотреть модель"
                  onClick={() => H(true)}
                >
                  <X size={21} />
                  <span>3D</span>
                </button>
              </div>
            )}
            <div className="outliner">
              <div className="panelhead">
                <Layers size={15} /> Scene Collection <span>1</span>
              </div>
              <div className="tree">
                <ChevronDown size={13} />
                <Layers size={14} /> Collection
              </div>
              <div className="object-selected">
                <ChevronRight size={12} />
                <Box size={15} />
                {profileEN[p.kind]}
                <Eye size={14} />
              </div>
            </div>
            <div className="propbar">
              <button
                title="Профили"
                className={tab === "profile" ? "sel" : ""}
                onClick={() => T("profile")}
              >
                <Cylinder size={17} />
              </button>
              <button
                title="Параметры"
                className={tab === "params" ? "sel" : ""}
                onClick={() => T("params")}
              >
                <Settings2 size={17} />
              </button>
              <button
                title="Справочные размеры ГОСТ"
                className={tab === "library" ? "sel" : ""}
                onClick={() => T("library")}
              >
                <BookOpen size={17} />
              </button>
              <button
                title="Настройки печати"
                className={tab === "print" ? "sel" : ""}
                onClick={() => T("print")}
              >
                <Grid2X2 size={17} />
              </button>
              <button
                title="Справка"
                className={tab === "help" ? "sel" : ""}
                onClick={() => T("help")}
              >
                ?
              </button>
              <strong>
                {
                  {
                    profile: "Профили и размеры",
                    params: "Параметры",
                    library: "Каталог размеров",
                    print: "Настройки печати",
                    help: "Справка",
                  }[tab]
                }
              </strong>
            </div>
            <div className="scrollpane">
              {(tab === "profile" || tab === "params") && (
                <>
                  <Fold title="Профиль детали" open={tab === "profile"}>
                    <div className="catalog-expand-row">
                      <button
                        className="widebtn catalog-expand"
                        aria-label="Развернуть каталог профилей"
                        onClick={() => G(true)}
                      >
                        <Maximize2 size={16} /> Развернуть каталог{" "}
                        <span>{profiles.length}</span>
                      </button>
                    </div>
                    <div className="searchbox profile-search">
                      <Search size={14} />
                      <input
                        aria-label="Поиск профиля"
                        placeholder={`Поиск по ${profiles.length} профилям`}
                        value={profileFilter}
                        onChange={(e) => PF(e.target.value)}
                      />
                    </div>
                    <div className="profilegrid">
                      {profiles
                        .map((label, k) => ({ label, k }))
                        .filter(({ label }) =>
                          label
                            .toLowerCase()
                            .includes(profileFilter.toLowerCase()),
                        )
                        .map(({ label, k }) => (
                          <button
                            key={k}
                            className={
                              "profile " + (p.kind === k ? "active" : "")
                            }
                            onClick={() => choose(k)}
                            aria-label={label}
                          >
                            <SectionIcon kind={k} />
                            <span>{label}</span>
                          </button>
                        ))}
                    </div>
                    <p className="subtext">{descriptions[p.kind]}</p>
                    {p.ref && <div className="refnote">{p.ref}</div>}
                  </Fold>
                  <Fold title="Геометрия">
                    <div className="fieldgroup">
                      {fastenerKind(p.kind) ? (
                        <FastenerControls
                          p={p}
                          f={f}
                          set={set}
                          dimensions={model?.dimensions}
                          openCatalog={() => {
                            T("library");
                            Q("");
                            FCF("all");
                          }}
                        />
                      ) : gearKind(p.kind) ? (
                        <GearControls p={p} f={f} set={set} />
                      ) : p.kind < 8 ? (
                        <>
                          {p.kind < 6 && f("id")}
                          {p.kind < 7 &&
                            f(
                              "od",
                              p.kind === 6 && p.gripHex
                                ? "Размер под ключ"
                                : undefined,
                            )}
                          {f("height")}
                          {p.kind === 1 && (
                            <>
                              {f("flange")}
                              {f("flangeH")}
                            </>
                          )}
                          {[3, 4].includes(p.kind) && (
                            <>
                              {f("id2")}
                              {f("od2")}
                              {p.kind === 3 ? f("step") : f("lead")}
                            </>
                          )}
                          {p.kind === 5 && (
                            <>
                              {f("step", "Длина упора")}
                              {f("lead", "Длина наконечника")}
                              {f("barb")}
                              {f("barbH")}
                              {f("barbs")}
                            </>
                          )}
                          {p.kind === 6 &&
                            check("Шестигранная муфта", "gripHex")}
                          {p.kind === 7 && (
                            <>
                              {f("threadLen")}
                              {f(
                                "grip",
                                p.gripHex
                                  ? "Размер под ключ"
                                  : "Наружный Ø упора",
                              )}
                              {check("Шестигранный упор", "gripHex")}
                            </>
                          )}
                          {f("ch")}
                          {p.kind < 6 && f("ich")}
                        </>
                      ) : (
                        <>
                          {(extraGeometry[p.kind] || []).map(([field, label]) =>
                            f(field, label),
                          )}
                          {[19, 20].includes(p.kind) && (
                            <>
                              <label className="selectlabel">Форма трубы</label>
                              <select
                                value={p.tubeShape}
                                onChange={(e) =>
                                  set({ tubeShape: +e.target.value })
                                }
                              >
                                <option value={0}>Круглая</option>
                                <option value={1}>Квадратная</option>
                              </select>
                            </>
                          )}
                          {[29, 30].includes(p.kind) &&
                            check(
                              p.kind === 29
                                ? "Шестигранная головка"
                                : "Квадратная головка",
                              "gripHex",
                            )}
                          {[34, 44].includes(p.kind) && (
                            <>
                              <label className="selectlabel">
                                Форма крепёжного отверстия
                              </label>
                              <select
                                value={p.mountHoleShape}
                                onChange={(e) =>
                                  set({ mountHoleShape: +e.target.value })
                                }
                              >
                                <option value={0}>Круглая</option>
                                <option value={1}>Квадратная</option>
                              </select>
                            </>
                          )}
                          {[36, 41].includes(p.kind) && (
                            <>
                              <label className="selectlabel">Тип посадки</label>
                              <select
                                value={p.insertMode}
                                onChange={(e) =>
                                  set({ insertMode: +e.target.value })
                                }
                              >
                                {p.kind === 36 ? (
                                  <>
                                    <option value={0}>
                                      Карман под металлическую гайку
                                    </option>
                                    <option value={1}>
                                      Винтовая резьба в модели
                                    </option>
                                  </>
                                ) : (
                                  <>
                                    <option value={0}>
                                      Винтовая резьба в модели
                                    </option>
                                    <option value={1}>
                                      Карман под металлическую гайку
                                    </option>
                                  </>
                                )}
                              </select>
                            </>
                          )}
                          {[33, 35, 39, 49].includes(p.kind) && (
                            <>
                              <label className="selectlabel">
                                Экспортируемая часть
                              </label>
                              <select
                                value={p.couplingSide}
                                onChange={(e) =>
                                  set({ couplingSide: +e.target.value })
                                }
                              >
                                <option value={0}>Комплект на столе</option>
                                <option value={1}>
                                  {[39].includes(p.kind)
                                    ? "Левая половина"
                                    : "Корпус"}
                                </option>
                                <option value={2}>
                                  {p.kind === 39
                                    ? "Правая половина"
                                    : p.kind === 49
                                      ? "Ответная часть"
                                      : "Контргайка"}
                                </option>
                                {[35, 39].includes(p.kind) && (
                                  <option value={3}>
                                    {p.kind === 39
                                      ? "Ось шарнира"
                                      : "Разъёмная вставка"}
                                  </option>
                                )}
                              </select>
                            </>
                          )}
                          {p.kind === 25 && (
                            <>
                              <label className="selectlabel">
                                Экспортируемая часть
                              </label>
                              <select
                                value={p.couplingSide}
                                aria-label="Деталь кулачковой муфты"
                                onChange={(e) =>
                                  set({
                                    couplingSide: +e.target.value,
                                    ...(+e.target.value === 3
                                      ? { material: "TPU" }
                                      : {}),
                                  })
                                }
                              >
                                <option value={0}>
                                  Собранный вид (3 детали)
                                </option>
                                <option value={4}>
                                  Разложить 3 детали на столе
                                </option>
                                <option value={1}>
                                  Полумуфта A (отдельно)
                                </option>
                                <option value={2}>
                                  Полумуфта B (отдельно)
                                </option>
                                <option value={3}>
                                  Упругая звезда (отдельно)
                                </option>
                              </select>
                              <p className="subtext">
                                Для печати звезды отдельно выберите её здесь и
                                гибкий материал (например, TPU). Выбор меняет
                                экспортируемую геометрию.
                              </p>
                            </>
                          )}
                        </>
                      )}
                      {check("Отразить по высоте", "mirror")}
                    </div>
                  </Fold>
                  {externalGear(p.kind) && (
                    <GearFixation p={p} f={f} set={set} />
                  )}{" "}
                  {gearKind(p.kind) && <GearCalculated model={model} />}{" "}
                  {p.kind === 25 &&
                    (["A", "B"] as const).map((side) => {
                      const bk = `jawBore${side}` as keyof Params,
                        dk = `jawScrewDiameter${side}` as keyof Params,
                        sk = `jawScrewMode${side}` as keyof Params;
                      return (
                        <Fold
                          key={side}
                          title={`Посадка и крепление полумуфты ${side}`}
                          open
                        >
                          <label className="selectlabel">
                            Форма канала вала {side}
                          </label>
                          <select
                            aria-label={`Форма канала вала ${side}`}
                            value={Number(p[bk])}
                            onChange={(e) => set({ [bk]: +e.target.value })}
                          >
                            <option value={0}>Круглая</option>
                            <option value={1}>D — лыска</option>
                            <option value={2}>Шпоночный паз</option>
                          </select>
                          {Number(p[bk]) === 1 &&
                            f(
                              side === "A" ? "jawFlatA" : "flatDistance",
                              `Размер лыски ${side}`,
                            )}
                          {Number(p[bk]) === 2 && (
                            <>
                              {f(`jawKeyWidth${side}` as keyof Params)}
                              {f(`jawKeyDepth${side}` as keyof Params)}
                            </>
                          )}
                          {f(dk)}
                          {Number(p[dk]) > 0 && (
                            <>
                              <label className="selectlabel">
                                Исполнение канала {side}
                              </label>
                              <select
                                aria-label={`Исполнение канала ${side}`}
                                value={Number(p[sk])}
                                onChange={(e) => set({ [sk]: +e.target.value })}
                              >
                                <option value={0}>Винтовая резьба</option>
                                <option value={1}>Гладкий под нарезку</option>
                              </select>
                              {f(`jawScrewPitch${side}` as keyof Params)}
                              {f(`jawScrewDepth${side}` as keyof Params)}
                              {f(`jawScrewCount${side}` as keyof Params)}
                              {f(`jawScrewAngle${side}` as keyof Params)}
                              {f(`jawScrewOffset${side}` as keyof Params)}
                            </>
                          )}
                          <p className="subtext">
                            Диаметр 0 отключает отверстие. Канал направлен
                            радиально к валу; винт — отдельная металлическая
                            деталь.
                          </p>
                        </Fold>
                      );
                    })}
                  {([6, 7, 16, 20, 22, 27, 28, 29, 30, 33, 35, 45].includes(
                    p.kind,
                  ) ||
                    (p.kind === 36 && p.insertMode === 1) ||
                    (p.kind === 41 && p.insertMode === 0)) && (
                    <Fold
                      title={
                        p.kind === 22
                          ? "Резьба основного прохода"
                          : [27, 28].includes(p.kind)
                            ? "Резьба A"
                            : [30, 33, 35].includes(p.kind)
                              ? "Наружная резьба"
                              : "Внутренняя резьба"
                      }
                    >
                      {threadPanel()}
                    </Fold>
                  )}
                  {[7, 16, 22, 27, 28].includes(p.kind) && (
                    <Fold
                      title={
                        p.kind === 22
                          ? "Резьба ответвлений"
                          : [27, 28].includes(p.kind)
                            ? "Резьба B"
                            : "Наружная резьба"
                      }
                    >
                      {threadPanel(true)}
                    </Fold>
                  )}
                  {p.kind === 14 && (
                    <Fold title="Наружная резьба">{threadPanel()}</Fold>
                  )}
                </>
              )}
              {tab === "library" && (
                <>
                  <div className="searchbox">
                    <Search size={16} />
                    <input
                      aria-label="Поиск типоразмеров"
                      placeholder="ГОСТ, размер, M10, G 1/2…"
                      value={query}
                      onChange={(e) => Q(e.target.value)}
                    />
                  </div>
                  <div className="cataloghead">
                    <span>{profiles[p.kind]}</span>
                    <select
                      value={p.kind}
                      onChange={(e) => {
                        P(defaults(+e.target.value));
                        Q("");
                        FCF("all");
                        GCM("all");
                      }}
                      aria-label="Категория каталога"
                    >
                      {profiles.map((s, i) => (
                        <option key={s} value={i}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                  <p className="subtext">
                    Справочные типоразмеры. После выбора размеры остаются
                    редактируемыми.
                  </p>
                  {gearKind(p.kind) && (
                    <>
                      <label className="selectlabel">
                        Модуль в справочном ряду
                      </label>
                      <select
                        aria-label="Фильтр справочных модулей"
                        value={gearCatalogModule}
                        onChange={(e) => GCM(e.target.value)}
                      >
                        <option value="all">Все модули из источников</option>
                        {[
                          ...new Set(
                            catalog
                              .filter(
                                (x) =>
                                  x.kind === p.kind &&
                                  Number.isFinite(x.patch.gearModule),
                              )
                              .map((x) => Number(x.patch.gearModule)),
                          ),
                        ]
                          .sort((a, b) => a - b)
                          .map((m) => (
                            <option key={m} value={String(m)}>
                              m = {fmt(m)} мм
                            </option>
                          ))}
                      </select>
                      <p className="subtext">
                        Каталог содержит только добавленные и проверенные
                        справочные ряды. Нормативный модуль и число зубьев — не
                        гарантия соответствия всей шестерни стандарту. Свободные
                        размеры можно ввести вручную.
                      </p>
                    </>
                  )}
                  {fastenerKind(p.kind) && (
                    <>
                      <label className="selectlabel">
                        Система стандарта крепежа
                      </label>
                      <select
                        aria-label="Фильтр стандартов крепежа"
                        value={fastenerCatalogFilter}
                        onChange={(e) => FCF(e.target.value)}
                      >
                        <option value="all">Все справочники</option>
                        <option value="gost">ГОСТ / ГОСТ Р</option>
                        <option value="iso">ISO</option>
                        <option value="din">DIN</option>
                        <option value="ansi">ANSI / ASME</option>
                      </select>
                      <p className="subtext">
                        {catalog.filter((x) => x.kind === p.kind).length}{" "}
                        справочных типоразмеров для выбранного семейства. ГОСТ,
                        ISO и DIN относятся к исходным размерам; модель шлица и
                        фасок остаётся геометрическим приближением.
                      </p>
                    </>
                  )}
                  {catalog
                    .filter(
                      (x) =>
                        x.kind === p.kind &&
                        `${x.source} ${x.name}${fastenerKind(p.kind) ? " " + x.note : ""}`
                          .toLowerCase()
                          .replace(/ё/g, "е")
                          .includes(query.toLowerCase().replace(/ё/g, "е")) &&
                        (!gearKind(p.kind) ||
                          gearCatalogModule === "all" ||
                          String(x.patch.gearModule) === gearCatalogModule) &&
                        (!fastenerKind(p.kind) ||
                          fastenerCatalogFilter === "all" ||
                          ({
                            gost: /ГОСТ/i,
                            iso: /ISO|ИСО/i,
                            din: /DIN|ДИН/i,
                            ansi: /ANSI|ASME/i,
                          }[
                            fastenerCatalogFilter as
                              "gost" | "iso" | "din" | "ansi"
                          ]?.test(x.source) ??
                            true)),
                    )
                    .map((x) => (
                      <button
                        key={x.name}
                        className="catalogrow"
                        onClick={() => {
                          P(applyPreset(x, p));
                          T("params");
                          S("Размеры применены");
                        }}
                      >
                        <div>
                          <b>{x.name}</b>
                          <small>{x.source}</small>
                          <span>{x.note}</span>
                        </div>
                        <ChevronRight size={17} />
                      </button>
                    ))}
                  {fastenerKind(p.kind) &&
                    fastenerReferenceOnly.some((r) =>
                      `${r.source} ${r.name} ${r.note}`
                        .toLowerCase()
                        .includes(query.toLowerCase()),
                    ) && (
                      <Fold
                        title="Справочно: формы без полного набора проверенных размеров"
                        open={false}
                      >
                        <p className="subtext">
                          Эти источники не являются готовыми типоразмерами. Свои
                          размеры введите вручную.
                        </p>
                        {fastenerReferenceOnly
                          .filter((r) =>
                            `${r.source} ${r.name} ${r.note}`
                              .toLowerCase()
                              .includes(query.toLowerCase()),
                          )
                          .map((r) => (
                            <article
                              className="fastener-reference"
                              key={r.name}
                            >
                              <b>{r.name}</b>
                              <small>{r.source}</small>
                              <span>{r.note}</span>
                              <a href={r.url} target="_blank" rel="noreferrer">
                                Открыть источник <ExternalLink size={12} />
                              </a>
                            </article>
                          ))}
                      </Fold>
                    )}
                </>
              )}
              {(tab === "print" || tab === "params") && (
                <>
                  <Fold title="Компенсация печати">
                    {f(
                      "clearance",
                      gearKind(p.kind)
                        ? "Компенсация отверстия / посадки"
                        : undefined,
                    )}
                    {!gearKind(p.kind) && f("outerOffset")}
                    {f("shrink")}
                    <p className="subtext">
                      {gearKind(p.kind)
                        ? "Для шестерён наружный произвольный припуск отключён: модуль и шаг зацепления должны оставаться согласованными. Настраивайте боковой зазор, посадку и усадку — проверяйте пробную печать."
                        : "Припуск диаметральный, не радиальный. Для внутренней резьбы увеличивает отверстие, наружную резьбу уменьшает. Проверяйте пробную посадку."}
                    </p>
                  </Fold>
                  <Fold title="Материал и сетка">
                    <div className="duo">
                      <label>Материал</label>
                      <select
                        value={p.material}
                        onChange={(e) => set({ material: e.target.value })}
                      >
                        {Object.keys(densities).map((t) => (
                          <option key={t}>{t}</option>
                        ))}
                      </select>
                    </div>
                    <div className="duo">
                      <label>Цвет модели</label>
                      <input
                        type="color"
                        value={p.color}
                        onChange={(e) => set({ color: e.target.value })}
                      />
                    </div>
                    <div className="duo">
                      <label>Секторы окружности</label>
                      <select
                        value={p.segments}
                        onChange={(e) => set({ segments: +e.target.value })}
                      >
                        {[72, 96, 144, 192, 288].map((n) => (
                          <option key={n}>{n}</option>
                        ))}
                      </select>
                    </div>
                  </Fold>
                  <Fold title="Массив деталей">
                    {f("nx")}
                    {f("ny")}
                    {f("gap")}
                    <button
                      className="widebtn"
                      onClick={() => {
                        if (model) {
                          const n = Math.min(
                            8,
                            Math.floor(
                              (limits[0] + p.gap) /
                                ((gearKind(p.kind) ? model.partX : model.d) +
                                  p.gap),
                            ),
                          );
                          const y = Math.min(
                            Math.floor(64 / n),
                            Math.floor(
                              (limits[1] + p.gap) /
                                ((gearKind(p.kind) ? model.partY : model.d) +
                                  p.gap),
                            ),
                          );
                          set({ nx: n, ny: Math.max(1, y) });
                        }
                      }}
                      disabled={!model}
                    >
                      Автораскладка на столе
                    </button>
                  </Fold>
                  {printer === 4 && (
                    <Fold title="Размер собственного стола">
                      {["X", "Y", "Z"].map((x, i) => (
                        <Field
                          key={x}
                          label={x}
                          value={custom[i]}
                          min={50}
                          max={700}
                          step={1}
                          onChange={(v) =>
                            C((old) => old.map((a, j) => (i === j ? v : a)))
                          }
                        />
                      ))}
                    </Fold>
                  )}
                </>
              )}
              {tab === "help" && (
                <Fold title="О программе">
                  <h3>{APP}</h3>
                  <p>
                    Автономный генератор геометрии, единицы — миллиметры.
                    Номинальные размеры профилей по справочникам, параметры
                    редактируются.
                  </p>
                  <p>
                    {mobile
                      ? "Один палец — вращение модели. Два пальца — масштабирование и перемещение. Кнопки камеры переключают виды, а в меню «Вид» доступен осмотр снизу."
                      : "ЛКМ — вращение, ПКМ — перемещение, колёсико — масштаб. Вид спереди — Numpad 1, сбоку — Numpad 3, сверху — Numpad 7, Home — вписать."}
                  </p>
                  <p>
                    Файлы STL/OBJ содержат сетку. SCAD сохраняет ту же сетку с
                    редактируемыми масштабом и массивом; JSON сохраняет все
                    параметры.
                  </p>
                  <div className="warning">
                    <AlertTriangle size={17} /> Печатные детали не являются
                    сертифицированными подшипниками, фитингами или изделиями для
                    давления. Не используйте в тормозах, газопроводах или других
                    ответственных системах без квалифицированной проверки.
                  </div>
                  <h4>Источники размеров</h4>
                  {[...new Map(catalog.map((x) => [x.source, x])).values()].map(
                    (x) => (
                      <a
                        target="_blank"
                        rel="noreferrer"
                        key={x.source}
                        href={x.url}
                      >
                        {x.source} <ExternalLink size={12} />
                      </a>
                    ),
                  )}
                </Fold>
              )}
            </div>
          </aside>
        )}
      </div>
      {mobile && (
        <nav className="mobile-nav" aria-label="Мобильная навигация">
          <button onClick={() => G(true)} aria-label="Каталог всех профилей">
            <Cylinder size={22} />
            <span>Профили</span>
          </button>
          <button
            onClick={() => openPanel("params")}
            className={!hidden && tab === "params" ? "on" : ""}
          >
            <Settings2 size={22} />
            <span>Размеры</span>
          </button>
          <button
            onClick={() => openPanel("library")}
            className={!hidden && tab === "library" ? "on" : ""}
          >
            <BookOpen size={22} />
            <span>Каталог</span>
          </button>
          <button
            onClick={() => openPanel("print")}
            className={!hidden && tab === "print" ? "on" : ""}
          >
            <Grid2X2 size={22} />
            <span>Печать</span>
          </button>
        </nav>
      )}
      <footer>
        <div className={model ? "valid" : "invalid"}>
          {model ? <CheckCircle2 size={14} /> : <AlertTriangle size={14} />}{" "}
          {model ? "Геометрия готова к экспорту" : "Проверьте размеры"}
        </div>
        <span className="muted">{p.ref || "Свободные параметры"}</span>
        <div className="spacer" />
        <span className="desktop-hints">ЛКМ Вращение · ПКМ Панорама · Колесо Масштаб</span>
        <span className="version">1.4.0</span>
      </footer>
      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
      <ProfileGallery
        open={gallery}
        current={p.kind}
        onSelect={choose}
        onClose={() => G(false)}
        profiles={profiles}
        profileEN={profileEN}
        descriptions={descriptions}
        catalog={catalog}
        renderIcon={(kind) => <SectionIcon kind={kind} />}
      />
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
