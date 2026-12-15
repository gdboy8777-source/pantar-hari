import React from "react";
import { INK, sh } from "../bd/kit";

/**
 * MODULAR ARCHITECTURE KIT — Bangladesh.
 * A building = footprint/massing + plinth + wall system + roof family + veranda + openings + additions + condition.
 * Modules are validated by compatibility rules (RULES) so e.g. thatch never sits on a 3-storey RCC block and stilts never carry brick.
 * Elevation drawing, origin = bottom-centre of the plinth line (ground). +y down.
 */
export type RoofKind =
  | "dochala-tin" | "chouchala-tin" | "ekchala-tin" | "dochala-thatch" | "chouchala-thatch" | "ekchala-thatch" | "golpata-hip"
  | "tile-gable" | "rcc-flat" | "rcc-tank" | "mixed-tin-rcc" | "tin-lowpitch" | "bamboo-frame" | "tile-hip";
export type WallKind =
  | "mud-block" | "mud-bamboo" | "bera-woven" | "reed-screen" | "timber-plank" | "corrugated-iron" | "brick-exposed" | "brick-plaster"
  | "concrete-exposed" | "half-brick-tin" | "dhaki-mud-plaster" | "block-tin-top";
export type PlinthKind = "ground" | "low-earth" | "raised-earth" | "brick-plinth" | "stilts-bamboo" | "stilts-timber" | "rcc-podium";
export type VerandaKind = "none" | "low" | "deep" | "arcade" | "balcony" | "upper-balcony";
export type DoorKind = "plank" | "tin" | "bamboo-screen" | "glass-grill" | "rolling-shutter" | "curtain" | "double-timber";
export type WindowKind = "none" | "wood-bar" | "grill" | "shutter" | "glass" | "ventilator";
export type AdditionKind = "kitchen-leanto" | "cattle-shed" | "store-room" | "stair" | "rooftop-tank" | "dish" | "awning" | "fence" | "gate-wall" | "tin-extension" | "chimney" | "solar-panel" | "banner-sign";
export type Condition = "new" | "maintained" | "faded" | "patched" | "damaged" | "under-construction";
export type Footprint = "compact" | "wide" | "narrow-deep" | "long-row" | "l-wing";

export interface BuildingConfig {
  id: string;
  family: string;
  region: string[];
  footprint: Footprint;
  floors: 1 | 2 | 3 | 4 | 5;
  plinth: PlinthKind;
  wall: WallKind;
  roof: RoofKind;
  veranda: VerandaKind;
  door: DoorKind;
  window: WindowKind;
  windows: number;
  additions: AdditionKind[];
  condition: Condition;
  palette: number; // index into a material-appropriate palette (region/paint choice, not a recolour-only axis)
  seed: number;
}

export const ROOFS: RoofKind[] = ["dochala-tin", "chouchala-tin", "ekchala-tin", "dochala-thatch", "chouchala-thatch", "ekchala-thatch", "golpata-hip", "tile-gable", "rcc-flat", "rcc-tank", "mixed-tin-rcc", "tin-lowpitch", "bamboo-frame", "tile-hip"];
export const WALLS: WallKind[] = ["mud-block", "mud-bamboo", "bera-woven", "reed-screen", "timber-plank", "corrugated-iron", "brick-exposed", "brick-plaster", "concrete-exposed", "half-brick-tin", "dhaki-mud-plaster", "block-tin-top"];
export const PLINTHS: PlinthKind[] = ["ground", "low-earth", "raised-earth", "brick-plinth", "stilts-bamboo", "stilts-timber", "rcc-podium"];
export const VERANDAS: VerandaKind[] = ["none", "low", "deep", "arcade", "balcony", "upper-balcony"];
export const DOORS: DoorKind[] = ["plank", "tin", "bamboo-screen", "glass-grill", "rolling-shutter", "curtain", "double-timber"];
export const WINDOWS: WindowKind[] = ["none", "wood-bar", "grill", "shutter", "glass", "ventilator"];
export const ADDITIONS: AdditionKind[] = ["kitchen-leanto", "cattle-shed", "store-room", "stair", "rooftop-tank", "dish", "awning", "fence", "gate-wall", "tin-extension", "chimney", "solar-panel", "banner-sign"];
export const CONDITIONS: Condition[] = ["new", "maintained", "faded", "patched", "damaged", "under-construction"];
export const FOOTPRINTS: Footprint[] = ["compact", "wide", "narrow-deep", "long-row", "l-wing"];

const MASONRY = new Set<WallKind>(["brick-exposed", "brick-plaster", "concrete-exposed", "block-tin-top"]);
const LIGHT = new Set<WallKind>(["mud-block", "mud-bamboo", "bera-woven", "reed-screen", "timber-plank", "corrugated-iron", "dhaki-mud-plaster", "half-brick-tin"]);

/** compatibility / plausibility rules. Returns a list of violations (empty = valid). */
export function validate(c: BuildingConfig): string[] {
  const e: string[] = [];
  const thatch = c.roof.includes("thatch") || c.roof === "golpata-hip";
  const rcc = c.roof === "rcc-flat" || c.roof === "rcc-tank" || c.roof === "mixed-tin-rcc";
  if (thatch && c.floors > 1) e.push("thatch roofs are single-storey");
  if (thatch && MASONRY.has(c.wall)) e.push("thatch on masonry shell is not a local type");
  if (rcc && !MASONRY.has(c.wall) && c.wall !== "half-brick-tin") e.push("RCC slab needs masonry walls");
  if (c.floors > 2 && !MASONRY.has(c.wall)) e.push("3+ floors need masonry");
  if (c.floors > 1 && LIGHT.has(c.wall) && c.wall !== "timber-plank" && c.wall !== "half-brick-tin") e.push("light walls are single-storey");
  if (c.floors > 1 && !rcc && c.roof !== "tin-lowpitch" && c.roof !== "tile-gable" && c.roof !== "tile-hip") e.push("multi-storey needs slab/low-pitch roof");
  if (c.plinth.startsWith("stilts") && (MASONRY.has(c.wall) || c.floors > 1)) e.push("stilts carry light single-storey frames only");
  if (c.plinth === "rcc-podium" && !MASONRY.has(c.wall)) e.push("podium implies masonry");
  if (c.roof === "golpata-hip" && !c.region.includes("coastal") && !c.region.includes("sundarbans")) e.push("golpata is coastal/Sundarbans");
  if ((c.roof === "tile-gable" || c.roof === "tile-hip") && c.region.every((r) => r === "haor" || r === "char")) e.push("tile roofs rare in haor/char");
  if (c.roof === "rcc-tank" && c.floors < 2) e.push("rooftop tank belongs to multi-storey blocks");
  if (c.roof === "bamboo-frame" && c.wall !== "bera-woven" && c.wall !== "reed-screen" && c.wall !== "mud-bamboo") e.push("bamboo frame needs bamboo walls");
  if (c.veranda === "upper-balcony" && c.floors < 2) e.push("upper balcony needs 2+ floors");
  if (c.veranda === "balcony" && c.floors < 2) e.push("balcony needs 2+ floors");
  if (c.veranda === "arcade" && !MASONRY.has(c.wall)) e.push("arcade is masonry");
  if (c.door === "rolling-shutter" && (!MASONRY.has(c.wall) || c.floors < 1)) e.push("rolling shutter on masonry shopfront");
  if (c.door === "bamboo-screen" && MASONRY.has(c.wall)) e.push("bamboo screen door on light walls");
  if (c.window === "glass" && LIGHT.has(c.wall) && c.wall !== "timber-plank") e.push("glass windows not in bamboo/mud walls");
  if (c.additions.includes("rooftop-tank") && !rcc) e.push("tank needs slab roof");
  if (c.additions.includes("dish") && c.wall === "reed-screen") e.push("dish on reed hut");
  if (c.additions.includes("cattle-shed") && c.floors > 1) e.push("cattle shed is rural single-storey");
  if (c.additions.includes("chimney") && !c.additions.includes("kitchen-leanto") && !MASONRY.has(c.wall)) e.push("chimney needs kitchen or masonry");
  return e;
}

// ───────────────────────── palettes (material-appropriate) ─────────────────────────
const WALL_PAL: Record<WallKind, string[]> = {
  "mud-block": ["#b58a5f", "#a07650", "#c19a6b", "#9a7a56"],
  "mud-bamboo": ["#b89468", "#a98558", "#c7a572"],
  "bera-woven": ["#d6b868", "#c9a85a", "#b99a52", "#d9c27f"],
  "reed-screen": ["#cdb87a", "#bda766", "#d2c28a"],
  "timber-plank": ["#8a5a38", "#7a4d2e", "#9a6a43", "#6b4a35"],
  "corrugated-iron": ["#a7b0b8", "#9aa4ad", "#b4bcc3", "#8e9aa4"],
  "brick-exposed": ["#b5573f", "#a64e3a", "#c0634a", "#9c4a36"],
  "brick-plaster": ["#e8d9b8", "#d9e4d3", "#f0e0c8", "#e6c9b0", "#cfe0e6"],
  "concrete-exposed": ["#a9a9a4", "#9a9a94", "#b4b1a8", "#8f9690"],
  "half-brick-tin": ["#b5573f", "#a64e3a"],
  "dhaki-mud-plaster": ["#d8c4a0", "#cdb690", "#e2d2b0"],
  "block-tin-top": ["#b4b1a8", "#c8bfa8", "#a9a9a4"],
};
const ROOF_PAL: Record<string, string[]> = {
  tin: ["#8e9aa4", "#a8745a", "#7f8c97", "#b0764f", "#9fa9b2"],
  thatch: ["#d6b050", "#c4a046", "#b79444", "#dcc268"],
  tile: ["#b5573f", "#c4694a", "#a64e3a"],
  rcc: ["#9a9a94", "#aaa79e", "#8f9690"],
  bamboo: ["#c8a64f", "#bf9d48"],
};
const roofGroup = (r: RoofKind) => (r.includes("thatch") || r === "golpata-hip" ? "thatch" : r.includes("tile") ? "tile" : r.startsWith("rcc") || r === "mixed-tin-rcc" ? "rcc" : r === "bamboo-frame" ? "bamboo" : "tin");

function rng(seed: number) {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

export const FLOOR_H = 190;
export function dimsOf(c: BuildingConfig) {
  const bw = { compact: 330, wide: 520, "narrow-deep": 240, "long-row": 700, "l-wing": 560 }[c.footprint];
  const w = c.floors > 2 ? Math.max(260, bw * 0.8) : bw;
  const plinthH = { ground: 0, "low-earth": 26, "raised-earth": 62, "brick-plinth": 44, "stilts-bamboo": 110, "stilts-timber": 96, "rcc-podium": 34 }[c.plinth];
  const wallH = FLOOR_H * c.floors - (c.floors > 1 ? 10 : 0);
  return { w, plinthH, wallH };
}

// ───────────────────────── wall textures ─────────────────────────
const WallTex: React.FC<{ kind: WallKind; x: number; y: number; w: number; h: number; col: string; seed: number }> = ({ kind, x, y, w, h, col, seed }) => {
  const r = rng(seed);
  const dk = sh(col, -22);
  const lt = sh(col, 14);
  const els: React.ReactNode[] = [];
  const base = <rect key="b" x={x} y={y} width={w} height={h} fill={col} stroke={INK} strokeWidth={5} />;
  switch (kind) {
    case "brick-exposed": {
      for (let j = 0; j * 14 < h; j++) {
        els.push(<line key={"c" + j} x1={x} x2={x + w} y1={y + j * 14} y2={y + j * 14} stroke={dk} strokeWidth={1.8} />);
        for (let i = (j % 2) * 10; i < w; i += 22) els.push(<line key={`v${j}-${i}`} x1={x + i} x2={x + i} y1={y + j * 14} y2={y + j * 14 + 14} stroke={dk} strokeWidth={1.5} />);
      }
      break;
    }
    case "brick-plaster":
    case "dhaki-mud-plaster": {
      for (let i = 0; i < 7; i++) els.push(<path key={i} d={`M ${x + r() * w},${y + h * (0.25 + r() * 0.6)} q 8,10 -4,26`} stroke={dk} strokeOpacity={0.35} strokeWidth={2.4} fill="none" />);
      els.push(<rect key="stain" x={x} y={y + h - 26} width={w} height={26} fill={dk} opacity={0.18} />);
      for (let i = 0; i < 5; i++) els.push(<path key={"st" + i} d={`M ${x + r() * w},${y} l 0,${30 + r() * 60}`} stroke={dk} strokeOpacity={0.16} strokeWidth={6 + r() * 6} />);
      break;
    }
    case "concrete-exposed":
    case "block-tin-top": {
      for (let i = 1; i < w / 120; i++) els.push(<line key={"cv" + i} x1={x + i * 120} x2={x + i * 120} y1={y} y2={y + h} stroke={dk} strokeWidth={2} strokeOpacity={0.5} />);
      for (let j = 1; j < h / 95; j++) els.push(<line key={"ch" + j} x1={x} x2={x + w} y1={y + j * 95} y2={y + j * 95} stroke={dk} strokeWidth={2} strokeOpacity={0.5} />);
      for (let i = 0; i < 6; i++) els.push(<path key={"w" + i} d={`M ${x + r() * w},${y + h * 0.4} l 2,${40 + r() * 80}`} stroke={INK} strokeOpacity={0.14} strokeWidth={5} />);
      break;
    }
    case "mud-block": {
      for (let j = 0; j < h / 24; j++) els.push(<path key={j} d={`M ${x},${y + j * 24} Q ${x + w / 4},${y + j * 24 + 5 * (r() - 0.3)} ${x + w / 2},${y + j * 24} T ${x + w},${y + j * 24}`} stroke={dk} strokeWidth={2.2} fill="none" strokeOpacity={0.55} />);
      for (let i = 0; i < 6; i++) els.push(<path key={"cr" + i} d={`M ${x + r() * w},${y + r() * h * 0.5} l 6,14 l -5,12 l 7,14`} stroke={INK} strokeOpacity={0.3} strokeWidth={2} fill="none" />);
      els.push(<rect key="spl" x={x} y={y + h - 22} width={w} height={22} fill={dk} opacity={0.22} />);
      break;
    }
    case "mud-bamboo": {
      for (let i = 1; i < w / 38; i++) els.push(<line key={i} x1={x + i * 38} x2={x + i * 38} y1={y} y2={y + h} stroke="#c8a64f" strokeWidth={5} />);
      for (let j = 1; j < h / 40; j++) els.push(<line key={"h" + j} x1={x} x2={x + w} y1={y + j * 40} y2={y + j * 40} stroke="#c8a64f" strokeWidth={4} />);
      els.push(<rect key="pl" x={x} y={y} width={w} height={h} fill={col} opacity={0.55} />);
      break;
    }
    case "bera-woven":
    case "reed-screen": {
      const step = kind === "bera-woven" ? 18 : 10;
      for (let i = 0; i * step < w + h; i++) {
        if (kind === "bera-woven") {
          els.push(<line key={"a" + i} x1={x + i * step} y1={y} x2={x + i * step - h} y2={y + h} stroke={dk} strokeWidth={2} strokeOpacity={0.55} />);
          els.push(<line key={"b" + i} x1={x + i * step - h} y1={y} x2={x + i * step} y2={y + h} stroke={lt} strokeWidth={2} strokeOpacity={0.6} />);
        } else els.push(<line key={i} x1={x + i * step} y1={y} x2={x + i * step} y2={y + h} stroke={dk} strokeWidth={2} strokeOpacity={0.5} />);
      }
      for (let i = 0; i < 3; i++) els.push(<line key={"f" + i} x1={x} x2={x + w} y1={y + (i + 1) * (h / 4)} y2={y + (i + 1) * (h / 4)} stroke="#7a5a30" strokeWidth={6} />);
      els.push(<rect key="fr" x={x} y={y} width={w} height={h} fill="none" stroke="#7a5a30" strokeWidth={7} />);
      break;
    }
    case "timber-plank": {
      for (let i = 1; i < w / 30; i++) els.push(<line key={i} x1={x + i * 30} x2={x + i * 30} y1={y} y2={y + h} stroke={INK} strokeOpacity={0.55} strokeWidth={2.6} />);
      for (let i = 0; i < 10; i++) els.push(<ellipse key={"k" + i} cx={x + 8 + r() * (w - 16)} cy={y + r() * h} rx={3} ry={6} fill={dk} />);
      break;
    }
    case "corrugated-iron": {
      for (let i = 1; i < w / 16; i++) els.push(<line key={i} x1={x + i * 16} x2={x + i * 16} y1={y} y2={y + h} stroke={dk} strokeWidth={2.4} />);
      for (let i = 0; i < 4; i++) els.push(<path key={"rs" + i} d={`M ${x + r() * w},${y + h * 0.5} l 3,${30 + r() * 50}`} stroke="#a8603a" strokeOpacity={0.5} strokeWidth={5} />);
      break;
    }
    case "half-brick-tin": {
      const hb = h * 0.45;
      return (
        <g>
          <WallTex kind="corrugated-iron" x={x} y={y} w={w} h={h - hb} col="#a7b0b8" seed={seed + 1} />
          <WallTex kind="brick-exposed" x={x} y={y + h - hb} w={w} h={hb} col={col} seed={seed + 2} />
        </g>
      );
    }
  }
  return (
    <g>
      {base}
      {els}
      <rect x={x} y={y} width={w} height={h} fill="none" stroke={INK} strokeWidth={5} />
    </g>
  );
};

// ───────────────────────── roofs ─────────────────────────
const RoofArt: React.FC<{ kind: RoofKind; x0: number; x1: number; y: number; col: string; seed: number; cond: Condition }> = ({ kind, x0, x1, y, col, seed, cond }) => {
  const r = rng(seed);
  const w = x1 - x0;
  const cx = (x0 + x1) / 2;
  const ov = 28; // eave overhang
  const g = roofGroup(kind);
  const dk = sh(col, -24);
  let path = "";
  let rise = 0;
  const L = x0 - ov;
  const Rr = x1 + ov;
  switch (kind) {
    case "dochala-tin": case "dochala-thatch": case "tile-gable": rise = Math.min(150, w * 0.3); path = `M ${L},${y} L ${cx},${y - rise} L ${Rr},${y} L ${Rr - 12},${y + 18} L ${L + 12},${y + 18} Z`; break;
    case "chouchala-tin": case "chouchala-thatch": case "tile-hip": case "golpata-hip": rise = Math.min(130, w * 0.26); path = `M ${L},${y + 6} L ${cx - w * 0.2},${y - rise} L ${cx + w * 0.2},${y - rise} L ${Rr},${y + 6} L ${Rr - 12},${y + 22} L ${L + 12},${y + 22} Z`; break;
    case "ekchala-tin": case "ekchala-thatch": rise = Math.min(110, w * 0.2); path = `M ${L},${y} L ${L},${y - rise} L ${Rr},${y - rise * 0.28} L ${Rr},${y + 14} L ${L},${y + 14} Z`; path = `M ${L},${y + 14} L ${L},${y - rise} L ${Rr},${y - rise * 0.25} L ${Rr},${y + 14} Z`; break;
    case "tin-lowpitch": rise = 46; path = `M ${L},${y + 10} L ${cx},${y - rise} L ${Rr},${y + 10} L ${Rr - 8},${y + 22} L ${L + 8},${y + 22} Z`; break;
    case "bamboo-frame": rise = 120; path = `M ${L},${y} L ${cx},${y - rise} L ${Rr},${y} Z`; break;
    default: rise = 0; // rcc family handled below
  }
  const clip = `rf-${kind}-${seed}`;
  if (g === "rcc") {
    const parapet = 26;
    return (
      <g>
        <rect x={x0 - 8} y={y - parapet} width={w + 16} height={parapet + 14} fill={col} stroke={INK} strokeWidth={5} />
        <rect x={x0 - 14} y={y - parapet - 8} width={w + 28} height={10} fill={sh(col, 10)} stroke={INK} strokeWidth={4} />
        {Array.from({ length: Math.floor(w / 70) }, (_, i) => <line key={i} x1={x0 + 20 + i * 70} x2={x0 + 20 + i * 70} y1={y - parapet} y2={y + 4} stroke={dk} strokeWidth={2} strokeOpacity={0.5} />)}
        {kind === "mixed-tin-rcc" && (
          <g>
            <path d={`M ${x0 + w * 0.5},${y - parapet - 8} L ${x0 + w * 0.5},${y - parapet - 70} L ${x1 + 4},${y - parapet - 46} L ${x1 + 4},${y - parapet - 8} Z`} fill="#8e9aa4" stroke={INK} strokeWidth={4.5} />
            {Array.from({ length: 8 }, (_, i) => <line key={i} x1={x0 + w * 0.5 + (i + 1) * (w * 0.5 / 9)} x2={x0 + w * 0.5 + (i + 1) * (w * 0.5 / 9)} y1={y - parapet - 8} y2={y - parapet - 60 + i * 3} stroke={INK} strokeOpacity={0.4} strokeWidth={2} />)}
          </g>
        )}
        {kind === "rcc-tank" && (
          <g>
            <rect x={x0 + w * 0.62} y={y - parapet - 62} width={70} height={62} rx={8} fill="#2f6f9a" stroke={INK} strokeWidth={4.5} />
            <ellipse cx={x0 + w * 0.62 + 35} cy={y - parapet - 62} rx={35} ry={9} fill="#3f86b4" stroke={INK} strokeWidth={4} />
            <rect x={x0 + w * 0.62 + 6} y={y - parapet - 2} width={10} height={6} fill={INK} />
          </g>
        )}
      </g>
    );
  }
  const body: React.ReactNode[] = [];
  const x = x0 - ov;
  if (g === "tin") {
    const n = Math.floor((w + 2 * ov) / 14);
    for (let i = 1; i < n; i++) body.push(<line key={i} x1={x + i * 14} x2={x + i * 14 + (kind.includes("ekchala") ? 0 : (i * 14 - (w / 2 + ov)) * 0.0)} y1={y - rise} y2={y + 18} stroke={dk} strokeWidth={2} strokeOpacity={0.8} />);
    if (cond === "patched" || cond === "damaged") for (let i = 0; i < 3; i++) body.push(<rect key={"p" + i} x={x + 30 + r() * (w - 80)} y={y - rise * 0.5 + r() * 20} width={44} height={22} fill={i % 2 ? "#a8603a" : "#c9cbd0"} stroke={INK} strokeWidth={2.4} opacity={0.9} />);
    if (cond === "faded" || cond === "damaged") for (let i = 0; i < 5; i++) body.push(<path key={"rt" + i} d={`M ${x + 20 + r() * w},${y - rise * 0.6} l 6,${20 + r() * 30}`} stroke="#a8603a" strokeOpacity={0.55} strokeWidth={5} />);
  } else if (g === "thatch") {
    for (let i = 0; i < 34; i++) {
      const tx = x + 6 + r() * (w + 2 * ov - 12);
      body.push(<path key={i} d={`M ${tx},${y - rise * (0.1 + r() * 0.8)} l ${(r() - 0.5) * 8},${16 + r() * 24}`} stroke={dk} strokeWidth={2.4} strokeOpacity={0.7} strokeLinecap="round" />);
    }
    body.push(<path key="eave" d={`M ${x},${y + 14} ${Array.from({ length: Math.floor((w + 2 * ov) / 14) }, (_, i) => `l 7,${6 + (i % 3) * 3} l 7,${-(6 + (i % 3) * 3)}`).join(" ")}`} stroke={INK} strokeWidth={3} fill="none" strokeOpacity={0.7} />);
    if (kind !== "golpata-hip") body.push(<rect key="ridge" x={cx - w * 0.2} y={y - rise - 8} width={w * 0.4} height={14} rx={7} fill={dk} stroke={INK} strokeWidth={3.5} />);
  } else if (g === "tile") {
    for (let j = 0; j < 7; j++) for (let i = 0; i < (w + 2 * ov) / 18; i++) body.push(<path key={`${j}-${i}`} d={`M ${x + i * 18 + (j % 2) * 9},${y - rise + j * (rise / 6.5)} q 9,12 18,0`} stroke={dk} strokeWidth={2} fill="none" strokeOpacity={0.8} />);
  } else {
    // bamboo frame – open lattice with a few mats
    for (let i = 1; i < 8; i++) body.push(<line key={i} x1={cx} y1={y - rise} x2={x + (i * (w + 2 * ov)) / 8} y2={y} stroke="#7a5a30" strokeWidth={5} />);
  }
  return (
    <g>
      <clipPath id={clip}>
        <path d={path} />
      </clipPath>
      <path d={path} fill={col} stroke="none" />
      <g clipPath={`url(#${clip})`}>{body}</g>
      <path d={path} fill="none" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      {(kind === "dochala-tin" || kind === "dochala-thatch" || kind === "tile-gable") && <path d={`M ${cx - 6},${y - rise + 2} L ${cx + 6},${y - rise + 2}`} stroke={INK} strokeWidth={4} />}
    </g>
  );
};

// ───────────────────────── openings ─────────────────────────
const DoorArt: React.FC<{ kind: DoorKind; x: number; y: number; w: number; h: number; wood: string }> = ({ kind, x, y, w, h, wood }) => {
  switch (kind) {
    case "rolling-shutter":
      return (
        <g>
          <rect x={x} y={y} width={w} height={h} fill="#8e9aa4" stroke={INK} strokeWidth={4.5} />
          {Array.from({ length: Math.floor(h / 12) }, (_, i) => <line key={i} x1={x} x2={x + w} y1={y + 12 + i * 12} y2={y + 12 + i * 12} stroke={INK} strokeOpacity={0.5} strokeWidth={2} />)}
          <rect x={x + w / 2 - 12} y={y + h - 14} width={24} height={8} fill="#3a2f40" />
        </g>
      );
    case "bamboo-screen":
      return (
        <g>
          <rect x={x} y={y} width={w} height={h} fill="#d6b868" stroke={INK} strokeWidth={4.5} />
          {Array.from({ length: Math.floor(w / 8) }, (_, i) => <line key={i} x1={x + 6 + i * 8} x2={x + 6 + i * 8} y1={y} y2={y + h} stroke={INK} strokeOpacity={0.4} strokeWidth={2} />)}
          <line x1={x} x2={x + w} y1={y + h * 0.3} y2={y + h * 0.3} stroke="#7a5a30" strokeWidth={4} />
          <line x1={x} x2={x + w} y1={y + h * 0.7} y2={y + h * 0.7} stroke="#7a5a30" strokeWidth={4} />
        </g>
      );
    case "curtain":
      return (
        <g>
          <rect x={x} y={y} width={w} height={h} fill="#3a2f40" stroke={INK} strokeWidth={4.5} />
          <path d={`M ${x},${y + 6} Q ${x + w / 2},${y + 22} ${x + w},${y + 6} L ${x + w},${y + h * 0.82} Q ${x + w / 2},${y + h * 0.88} ${x},${y + h * 0.82} Z`} fill="#c9573b" stroke={INK} strokeWidth={3.5} />
          {[0.25, 0.5, 0.75].map((u) => <path key={u} d={`M ${x + w * u},${y + 12} q 4,${h * 0.4} 0,${h * 0.7}`} stroke={INK} strokeOpacity={0.3} strokeWidth={2.4} fill="none" />)}
        </g>
      );
    case "glass-grill":
      return (
        <g>
          <rect x={x} y={y} width={w} height={h} fill="#9fd0f0" stroke={INK} strokeWidth={4.5} />
          {[0.25, 0.5, 0.75].map((u) => <line key={u} x1={x + w * u} x2={x + w * u} y1={y} y2={y + h} stroke={INK} strokeWidth={3.5} />)}
          <line x1={x} x2={x + w} y1={y + h * 0.5} y2={y + h * 0.5} stroke={INK} strokeWidth={3.5} />
          <path d={`M ${x + 8},${y + 10} l 12,-0 l -14,30`} stroke="#fffaf0" strokeOpacity={0.6} strokeWidth={3} fill="none" />
        </g>
      );
    case "tin":
      return (
        <g>
          <rect x={x} y={y} width={w} height={h} fill="#8e9aa4" stroke={INK} strokeWidth={4.5} />
          {Array.from({ length: Math.floor(w / 10) }, (_, i) => <line key={i} x1={x + 5 + i * 10} x2={x + 5 + i * 10} y1={y} y2={y + h} stroke={INK} strokeOpacity={0.4} strokeWidth={2} />)}
          <circle cx={x + w - 10} cy={y + h * 0.55} r={4} fill="#e3a83b" stroke={INK} strokeWidth={2.4} />
        </g>
      );
    case "double-timber":
      return (
        <g>
          <rect x={x} y={y} width={w} height={h} fill={wood} stroke={INK} strokeWidth={4.5} />
          <line x1={x + w / 2} x2={x + w / 2} y1={y} y2={y + h} stroke={INK} strokeWidth={3.5} />
          <rect x={x + 8} y={y + 10} width={w / 2 - 16} height={h * 0.4} fill={sh(wood, -12)} stroke={INK} strokeWidth={2.4} />
          <rect x={x + w / 2 + 8} y={y + 10} width={w / 2 - 16} height={h * 0.4} fill={sh(wood, -12)} stroke={INK} strokeWidth={2.4} />
        </g>
      );
    default:
      return (
        <g>
          <rect x={x} y={y} width={w} height={h} fill={wood} stroke={INK} strokeWidth={4.5} />
          {Array.from({ length: Math.floor(w / 16) }, (_, i) => <line key={i} x1={x + 16 + i * 16} x2={x + 16 + i * 16} y1={y} y2={y + h} stroke={INK} strokeOpacity={0.45} strokeWidth={2.2} />)}
          <circle cx={x + w - 9} cy={y + h * 0.55} r={3.6} fill="#e3a83b" stroke={INK} strokeWidth={2} />
        </g>
      );
  }
};
const WindowArt: React.FC<{ kind: WindowKind; x: number; y: number; w: number; h: number; lit?: boolean }> = ({ kind, x, y, w, h, lit }) => {
  if (kind === "none") return null;
  const glass = lit ? "#ffd98a" : kind === "glass" ? "#9fd0f0" : "#2f2438";
  return (
    <g>
      <rect x={x - 5} y={y - 5} width={w + 10} height={h + 10} fill="#f4efe4" stroke={INK} strokeWidth={3} />
      <rect x={x} y={y} width={w} height={h} fill={glass} stroke={INK} strokeWidth={3.6} />
      {kind === "wood-bar" && Array.from({ length: Math.floor(w / 10) }, (_, i) => <line key={i} x1={x + 6 + i * 10} x2={x + 6 + i * 10} y1={y} y2={y + h} stroke="#8a5a38" strokeWidth={4} />)}
      {kind === "grill" && (
        <g stroke={INK} strokeWidth={2.8}>
          {Array.from({ length: Math.floor(w / 12) }, (_, i) => <line key={i} x1={x + 6 + i * 12} x2={x + 6 + i * 12} y1={y} y2={y + h} />)}
          <line x1={x} x2={x + w} y1={y + h / 2} y2={y + h / 2} />
        </g>
      )}
      {kind === "shutter" && (
        <g>
          <rect x={x - 12} y={y - 2} width={14} height={h + 4} fill="#6b8f5a" stroke={INK} strokeWidth={3} />
          <rect x={x + w - 2} y={y - 2} width={14} height={h + 4} fill="#6b8f5a" stroke={INK} strokeWidth={3} />
        </g>
      )}
      {kind === "glass" && <line x1={x + w / 2} x2={x + w / 2} y1={y} y2={y + h} stroke={INK} strokeWidth={3} />}
      {kind === "ventilator" && Array.from({ length: 4 }, (_, i) => <line key={i} x1={x} x2={x + w} y1={y + 6 + i * (h / 4)} y2={y + 6 + i * (h / 4)} stroke={INK} strokeWidth={3} />)}
    </g>
  );
};

// ───────────────────────── the building ─────────────────────────
export const Building: React.FC<{ c: BuildingConfig; x: number; y: number; s?: number; lit?: boolean; f?: number }> = ({ c, x, y, s = 1, lit, f = 0 }) => {
  const { w, plinthH, wallH } = dimsOf(c);
  const wp = WALL_PAL[c.wall];
  const wallCol = wp[c.palette % wp.length];
  const rg = roofGroup(c.roof);
  const rp = ROOF_PAL[rg];
  const roofCol = rp[c.palette % rp.length];
  const x0 = -w / 2;
  const x1 = w / 2;
  const top = -plinthH - wallH;
  const wood = "#8a5a38";
  const els: React.ReactNode[] = [];
  // plinth / stilts
  if (c.plinth.startsWith("stilts")) {
    const n = Math.floor(w / 80) + 1;
    for (let i = 0; i < n; i++) {
      const px = x0 + 12 + (i * (w - 24)) / (n - 1);
      els.push(<rect key={"st" + i} x={px - 6} y={-plinthH} width={12} height={plinthH} fill={c.plinth === "stilts-bamboo" ? "#c8a64f" : "#7a4d2e"} stroke={INK} strokeWidth={4} />);
      if (i < n - 1) els.push(<line key={"br" + i} x1={px} y1={-plinthH * 0.2} x2={px + (w - 24) / (n - 1)} y2={-plinthH * 0.7} stroke="#7a5a30" strokeWidth={4} />);
    }
    els.push(<rect key="fl" x={x0 - 10} y={-plinthH - 10} width={w + 20} height={12} fill="#b88a4a" stroke={INK} strokeWidth={4} />);
  } else if (plinthH > 0) {
    const col = c.plinth === "brick-plinth" ? "#a64e3a" : c.plinth === "rcc-podium" ? "#a9a9a4" : "#a07650";
    els.push(<path key="pl" d={c.plinth.includes("earth") ? `M ${x0 - 40},0 L ${x0 - 14},${-plinthH} L ${x1 + 14},${-plinthH} L ${x1 + 40},0 Z` : `M ${x0 - 12},0 L ${x0 - 12},${-plinthH} L ${x1 + 12},${-plinthH} L ${x1 + 12},0 Z`} fill={col} stroke={INK} strokeWidth={5} />);
    if (c.plinth === "brick-plinth") for (let j = 1; j < plinthH / 12; j++) els.push(<line key={"pb" + j} x1={x0 - 12} x2={x1 + 12} y1={-j * 12} y2={-j * 12} stroke={INK} strokeOpacity={0.3} strokeWidth={1.6} />);
    if (plinthH > 40 || c.plinth === "rcc-podium") for (let k = 0; k < 4; k++) els.push(<rect key={"stp" + k} x={-34 + k * 4} y={-plinthH + (k * plinthH) / 4} width={68 - k * 8} height={plinthH / 4} fill={sh(col, 8 - k * 4)} stroke={INK} strokeWidth={2.6} />);
  }
  const wy = -plinthH;
  // walls (per floor)
  for (let fl = 0; fl < c.floors; fl++) {
    const fy = wy - (fl + 1) * FLOOR_H + (c.floors > 1 ? 0 : 10);
    els.push(<WallTex key={"w" + fl} kind={c.wall} x={x0} y={fy} w={w} h={FLOOR_H - (c.floors > 1 ? 0 : 10)} col={wallCol} seed={c.seed + fl * 7} />);
    if (fl > 0) els.push(<rect key={"sl" + fl} x={x0 - 10} y={fy + FLOOR_H - 8} width={w + 20} height={12} fill={sh(wallCol, 8)} stroke={INK} strokeWidth={3.6} />);
  }
  // door on ground floor + windows
  const doorW = c.door === "rolling-shutter" ? Math.min(220, w * 0.5) : c.door === "double-timber" ? 90 : 64;
  const doorH = c.door === "rolling-shutter" ? 130 : 118;
  const doorX = c.footprint === "l-wing" ? x0 + w * 0.3 : -doorW / 2;
  els.push(<DoorArt key="door" kind={c.door} x={doorX} y={wy - doorH} w={doorW} h={doorH} wood={wood} />);
  const nWin = Math.min(c.windows, Math.floor((w - doorW - 40) / 90) * c.floors + (c.floors - 1));
  let placed = 0;
  for (let fl = 0; fl < c.floors && placed < nWin; fl++) {
    const fy = wy - fl * FLOOR_H;
    const slots = Math.floor((w - 60) / 100);
    for (let i = 0; i < slots && placed < nWin; i++) {
      const wx = x0 + 40 + i * ((w - 80) / Math.max(1, slots - 1)) - 24;
      if (fl === 0 && Math.abs(wx + 24 - (doorX + doorW / 2)) < doorW / 2 + 44) continue;
      els.push(<WindowArt key={`wn${fl}-${i}`} kind={c.window} x={wx} y={fy - 140} w={48} h={c.window === "ventilator" ? 30 : 62} lit={lit && (i + fl) % 2 === 0} />);
      placed++;
    }
  }
  // veranda
  const vH = FLOOR_H - 50;
  if (c.veranda === "low" || c.veranda === "deep" || c.veranda === "arcade") {
    const dep = c.veranda === "deep" ? 90 : 46;
    const vx0 = x0 - 6;
    const vx1 = x1 + 6;
    els.push(<rect key="vf" x={vx0 - 10} y={wy - 6} width={vx1 - vx0 + 20} height={10} fill="#b88a4a" stroke={INK} strokeWidth={3.6} />);
    if (c.veranda === "arcade") {
      const n = Math.max(3, Math.floor(w / 110));
      for (let i = 0; i <= n; i++) els.push(<rect key={"ar" + i} x={vx0 + (i * (vx1 - vx0)) / n - 9} y={wy - vH} width={18} height={vH} fill="#e8d9b8" stroke={INK} strokeWidth={4} />);
      els.push(<rect key="arb" x={vx0 - 6} y={wy - vH - 16} width={vx1 - vx0 + 12} height={20} fill="#e8d9b8" stroke={INK} strokeWidth={4} />);
    } else {
      const n = Math.max(2, Math.floor(w / 150));
      for (let i = 0; i <= n; i++) els.push(<rect key={"vp" + i} x={vx0 + (i * (vx1 - vx0)) / n - 5} y={wy - vH} width={10} height={vH} fill={c.wall.includes("brick") ? "#e8d9b8" : "#a4713f"} stroke={INK} strokeWidth={3.6} />);
      els.push(<rect key="vb" x={vx0 - 14} y={wy - vH - 10} width={vx1 - vx0 + 28} height={12} fill="#a4713f" stroke={INK} strokeWidth={3.6} />);
      if (rg === "tin" || rg === "thatch") els.push(<path key="vr" d={`M ${vx0 - 24},${wy - vH - 6} L ${vx1 + 24},${wy - vH - 6} L ${vx1 + 10 + dep * 0.1},${wy - vH - 34} L ${vx0 - 10 - dep * 0.1},${wy - vH - 34} Z`} fill={rg === "tin" ? "#8e9aa4" : "#d6b050"} stroke={INK} strokeWidth={4.5} />);
    }
  }
  if (c.veranda === "balcony" || c.veranda === "upper-balcony") {
    const by = wy - FLOOR_H;
    const bw = Math.min(w * 0.7, 300);
    els.push(<rect key="bs" x={-bw / 2} y={by - 4} width={bw} height={12} fill="#a9a9a4" stroke={INK} strokeWidth={3.6} />);
    els.push(<g key="bg" stroke={INK} strokeWidth={3}>{Array.from({ length: Math.floor(bw / 14) }, (_, i) => <line key={i} x1={-bw / 2 + 6 + i * 14} x2={-bw / 2 + 6 + i * 14} y1={by - 60} y2={by - 4} />)}<line x1={-bw / 2} x2={bw / 2} y1={by - 60} y2={by - 60} strokeWidth={4} /></g>);
    els.push(<g key="cl" transform={`translate(${bw * 0.28} ${by - 8})`}><line x1={-30} x2={34} y1={-52} y2={-52} stroke={INK} strokeWidth={2.4} />{[-18, 4, 22].map((px, i) => <path key={i} d={`M ${px},-52 l 14,0 l -2,${30 + i * 4} l -10,0 z`} fill={["#d9503f", "#f2c14e", "#4a78b8"][i]} stroke={INK} strokeWidth={2.4} />)}</g>);
  }
  // roof
  const roofY = top + (c.floors === 1 ? 10 : 0);
  els.push(<RoofArt key="roof" kind={c.roof} x0={x0} x1={x1} y={roofY} col={roofCol} seed={c.seed + 3} cond={c.condition} />);
  // additions
  c.additions.forEach((a, i) => {
    switch (a) {
      case "kitchen-leanto":
        els.push(<g key={a + i} transform={`translate(${x1 + 4} ${wy})`}><path d="M 0,-108 L 100,-92 L 100,0 L 0,0 Z" fill={sh(wallCol, -8)} stroke={INK} strokeWidth={4.5} /><path d="M -6,-112 L 112,-90 L 112,-80 L -6,-100 Z" fill="#8e9aa4" stroke={INK} strokeWidth={4} /><rect x={30} y={-60} width={38} height={60} fill="#3a2f40" stroke={INK} strokeWidth={3.6} /><path d="M 82,-110 q 6,-26 -2,-48 q 12,-14 2,-34" stroke="#e8e4e2" strokeWidth={10} fill="none" strokeLinecap="round" strokeOpacity={0.8} transform={`translate(${Math.sin(f / 14) * 4} 0)`} /></g>);
        break;
      case "cattle-shed":
        els.push(<g key={a + i} transform={`translate(${x0 - 120} ${wy})`}><path d="M 0,-92 L 110,-104 L 110,-84 L 0,-76 Z" fill="#d6b050" stroke={INK} strokeWidth={4} /><rect x={4} y={-86} width={8} height={86} fill="#a4713f" stroke={INK} strokeWidth={3} /><rect x={98} y={-98} width={8} height={98} fill="#a4713f" stroke={INK} strokeWidth={3} /><rect x={12} y={-30} width={86} height={24} fill="#c9a064" stroke={INK} strokeWidth={3} /></g>);
        break;
      case "store-room":
        els.push(<g key={a + i} transform={`translate(${x0 - 74} ${wy})`}><rect x={0} y={-100} width={70} height={100} fill={sh(wallCol, 6)} stroke={INK} strokeWidth={4.5} /><path d="M -8,-100 L 35,-130 L 78,-100 Z" fill="#8e9aa4" stroke={INK} strokeWidth={4} /><rect x={22} y={-56} width={28} height={56} fill={wood} stroke={INK} strokeWidth={3} /></g>);
        break;
      case "stair":
        els.push(<g key={a + i} transform={`translate(${x1 + 6} ${wy})`}>{Array.from({ length: 7 }, (_, k) => <rect key={k} x={k * 10} y={-(k + 1) * 26} width={Math.max(12, 70 - k * 10)} height={26} fill="#a9a9a4" stroke={INK} strokeWidth={2.8} />)}</g>);
        break;
      case "rooftop-tank":
        els.push(<g key={a + i} transform={`translate(${x0 + w * 0.18} ${roofY - 28})`}><rect x={0} y={-52} width={60} height={52} rx={8} fill="#2f6f9a" stroke={INK} strokeWidth={4} /><ellipse cx={30} cy={-52} rx={30} ry={8} fill="#3f86b4" stroke={INK} strokeWidth={3.6} /></g>);
        break;
      case "dish":
        els.push(<g key={a + i} transform={`translate(${x1 - 40} ${roofY - 34})`}><path d="M -16,-10 Q 0,-30 18,-18 L 12,-2 Z" fill="#e8e4e2" stroke={INK} strokeWidth={3.4} /><line x1={0} y1={-12} x2={0} y2={20} stroke={INK} strokeWidth={4} /><circle cx={12} cy={-20} r={3} fill={INK} /></g>);
        break;
      case "awning":
        els.push(<g key={a + i} transform={`translate(0 ${wy - 128})`}><path d={`M ${-w * 0.4},0 L ${w * 0.4},0 L ${w * 0.4 + 16},30 L ${-w * 0.4 - 16},30 Z`} fill="#d9503f" stroke={INK} strokeWidth={4} />{Array.from({ length: 8 }, (_, k) => <path key={k} d={`M ${-w * 0.4 - 16 + (k * (w * 0.8 + 32)) / 8},30 l ${(w * 0.8 + 32) / 16},0`} stroke="#fff3df" strokeWidth={7} />)}</g>);
        break;
      case "fence":
        els.push(<g key={a + i} transform={`translate(${x1 + 30} ${0})`} stroke={INK}>{Array.from({ length: 7 }, (_, k) => <line key={k} x1={k * 16} x2={k * 16 + (k % 2) * 2} y1={0} y2={-70 - (k % 3) * 6} stroke="#c8a64f" strokeWidth={7} />)}<line x1={-4} x2={100} y1={-48} y2={-46} stroke="#7a5a30" strokeWidth={4} /></g>);
        break;
      case "gate-wall":
        els.push(<g key={a + i} transform={`translate(${x0 - 100} 0)`}><rect x={0} y={-92} width={96} height={92} fill="#e8d9b8" stroke={INK} strokeWidth={4.5} />{Array.from({ length: 5 }, (_, k) => <rect key={k} x={6 + k * 18} y={-100} width={12} height={10} fill="#e8d9b8" stroke={INK} strokeWidth={2.6} />)}</g>);
        break;
      case "tin-extension":
        els.push(<g key={a + i} transform={`translate(${x1} ${wy})`}><path d="M 0,-92 L 120,-80 L 120,0 L 0,0 Z" fill="#a7b0b8" stroke={INK} strokeWidth={4.5} />{Array.from({ length: 7 }, (_, k) => <line key={k} x1={14 + k * 16} x2={14 + k * 16} y1={-90 + k} y2={0} stroke={INK} strokeOpacity={0.4} strokeWidth={2} />)}</g>);
        break;
      case "chimney":
        els.push(<g key={a + i} transform={`translate(${x1 - 80} ${roofY - 40})`}><rect x={0} y={-80} width={20} height={90} fill="#a64e3a" stroke={INK} strokeWidth={4} /><path d={`M 10,-84 q 8,-24 -2,-44`} stroke="#e8e4e2" strokeWidth={9} fill="none" strokeLinecap="round" strokeOpacity={0.75} transform={`translate(${Math.sin(f / 12) * 3} 0)`} /></g>);
        break;
      case "solar-panel":
        els.push(<g key={a + i} transform={`translate(${x0 + w * 0.3} ${roofY - 8}) rotate(-12)`}><rect x={0} y={-30} width={78} height={30} fill="#27406b" stroke={INK} strokeWidth={3.6} /><path d="M 26,-30 V 0 M 52,-30 V 0 M 0,-15 H 78" stroke="#9fb7e0" strokeWidth={1.8} /></g>);
        break;
      case "banner-sign":
        els.push(<g key={a + i} transform={`translate(0 ${wy - FLOOR_H * c.floors + 20})`}><rect x={-w * 0.36} y={0} width={w * 0.72} height={34} rx={5} fill={["#2f7f7a", "#d9503f", "#4a78b8", "#e3a83b"][c.palette % 4]} stroke={INK} strokeWidth={4} /><path d={`M ${-w * 0.3},17 H ${w * 0.3}`} stroke="#fffaf0" strokeWidth={5} strokeDasharray="14 9" /></g>);
        break;
    }
  });
  // condition overlays
  if (c.condition === "under-construction") {
    els.push(<g key="uc" stroke={INK} strokeWidth={4}>{Array.from({ length: 5 }, (_, k) => <line key={k} x1={x1 + 8} x2={x1 + 8} y1={wy} y2={top - 10} transform={`translate(${k * 0} 0)`} stroke="#c8a64f" strokeWidth={6} />)}{Array.from({ length: 5 }, (_, k) => <line key={"b" + k} x1={x0 - 14} x2={x1 + 14} y1={wy - k * 60} y2={wy - k * 60 - 20} stroke="#c8a64f" strokeWidth={5} />)}<g>{Array.from({ length: 5 }, (_, k) => <rect key={"bk" + k} x={x1 + 30 + k * 8} y={-14 - (k % 2) * 14} width={20} height={12} fill="#b5573f" stroke={INK} strokeWidth={2.4} />)}</g></g>);
  }
  if (c.condition === "damaged") els.push(<path key="dm" d={`M ${x0 + w * 0.2},${wy - FLOOR_H * 0.9} l 14,28 l -10,18 l 16,30 l -8,24`} stroke={INK} strokeOpacity={0.55} strokeWidth={3.4} fill="none" strokeLinejoin="round" />);
  if (c.condition === "faded" || c.condition === "damaged") els.push(<rect key="fd" x={x0} y={top} width={w} height={wallH} fill="#6b5a40" opacity={0.08} />);
  if (c.condition === "patched") els.push(<g key="pt"><rect x={x0 + w * 0.7} y={wy - 100} width={50} height={30} fill="#a7b0b8" stroke={INK} strokeWidth={3} /><rect x={x0 + 24} y={wy - 150} width={34} height={44} fill={sh(wallCol, -18)} stroke={INK} strokeWidth={3} strokeDasharray="6 4" /></g>);
  // wires for urban masonry
  if (MASONRY.has(c.wall) && c.floors >= 2) els.push(<path key="wr" d={`M ${x0 - 30},${top + 24} Q ${x0 + w * 0.3},${top + 70} ${x1 + 60},${top + 6}`} stroke={INK} strokeWidth={2.2} fill="none" strokeOpacity={0.7} />);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={3} rx={w / 2 + 70} ry={12} fill={INK} opacity={0.14} />
      {els}
    </g>
  );
};

export function buildingBounds(c: BuildingConfig) {
  const { w, plinthH, wallH } = dimsOf(c);
  const roof = c.roof.startsWith("rcc") || c.roof === "mixed-tin-rcc" ? 70 : 160;
  return { w: w + 260, h: plinthH + wallH + roof };
}

// ───────────────────────── generator: validated configurations ─────────────────────────
const FAMILIES: { name: string; region: string[]; weight: number }[] = [
  { name: "Tin-roof homestead", region: ["floodplain", "central", "north"], weight: 1 },
  { name: "Thatched village hut", region: ["floodplain", "haor", "char", "north"], weight: 1 },
  { name: "Mud-walled southwestern house", region: ["southwest", "barind"], weight: 1 },
  { name: "Coastal golpata house", region: ["coastal", "sundarbans"], weight: 1 },
  { name: "Stilt house (flood-adapted)", region: ["haor", "char", "floodplain"], weight: 1 },
  { name: "Brick rural house", region: ["central", "north", "floodplain"], weight: 1 },
  { name: "Dhaka shop-house", region: ["dhaka", "town"], weight: 1.4 },
  { name: "Dhaka apartment block", region: ["dhaka"], weight: 1.4 },
  { name: "Old-Dhaka narrow house", region: ["dhaka", "old-dhaka"], weight: 1.2 },
  { name: "Town shopfront row", region: ["town"], weight: 1 },
  { name: "Workshop / garage / small factory", region: ["dhaka", "town", "industrial"], weight: 1 },
  { name: "Civic: school / clinic / office", region: ["dhaka", "town"], weight: 1 },
];
export interface BuildingFamily { name: string; region: string[] }
export const BUILDING_FAMILIES: BuildingFamily[] = FAMILIES;

const pick = <T,>(r: () => number, a: readonly T[]) => a[Math.floor(r() * a.length)];

/** weighted-by-family roof / wall palettes so the sampled configs are realistic, not uniform noise */
const FAM_RULES: Record<string, { roofs: RoofKind[]; walls: WallKind[]; plinths: PlinthKind[]; floors: (1 | 2 | 3 | 4 | 5)[]; verandas: VerandaKind[]; doors: DoorKind[]; windows: WindowKind[]; adds: AdditionKind[] }> = {
  "Tin-roof homestead": { roofs: ["dochala-tin", "chouchala-tin", "ekchala-tin", "tin-lowpitch"], walls: ["corrugated-iron", "mud-block", "timber-plank", "half-brick-tin", "bera-woven", "brick-exposed"], plinths: ["low-earth", "raised-earth", "brick-plinth", "ground"], floors: [1], verandas: ["low", "deep", "none"], doors: ["plank", "tin", "double-timber", "curtain"], windows: ["wood-bar", "shutter", "grill", "none"], adds: ["kitchen-leanto", "cattle-shed", "store-room", "fence", "tin-extension", "chimney", "solar-panel"] },
  "Thatched village hut": { roofs: ["dochala-thatch", "chouchala-thatch", "ekchala-thatch"], walls: ["mud-block", "mud-bamboo", "bera-woven", "reed-screen", "dhaki-mud-plaster", "timber-plank"], plinths: ["low-earth", "raised-earth", "ground"], floors: [1], verandas: ["low", "none", "deep"], doors: ["bamboo-screen", "plank", "curtain"], windows: ["wood-bar", "none", "shutter"], adds: ["kitchen-leanto", "cattle-shed", "fence", "store-room", "chimney"] },
  "Mud-walled southwestern house": { roofs: ["dochala-thatch", "chouchala-thatch", "dochala-tin", "chouchala-tin", "tile-gable"], walls: ["mud-block", "dhaki-mud-plaster", "mud-bamboo"], plinths: ["raised-earth", "low-earth", "brick-plinth"], floors: [1], verandas: ["deep", "low"], doors: ["plank", "double-timber", "bamboo-screen"], windows: ["wood-bar", "shutter"], adds: ["kitchen-leanto", "cattle-shed", "store-room", "fence", "gate-wall"] },
  "Coastal golpata house": { roofs: ["golpata-hip", "chouchala-thatch", "dochala-tin"], walls: ["bera-woven", "mud-bamboo", "timber-plank", "reed-screen"], plinths: ["raised-earth", "stilts-bamboo", "stilts-timber"], floors: [1], verandas: ["deep", "low"], doors: ["bamboo-screen", "plank"], windows: ["wood-bar", "none"], adds: ["fence", "kitchen-leanto", "store-room"] },
  "Stilt house (flood-adapted)": { roofs: ["dochala-tin", "chouchala-tin", "dochala-thatch", "bamboo-frame", "ekchala-tin"], walls: ["bera-woven", "timber-plank", "corrugated-iron", "mud-bamboo", "reed-screen"], plinths: ["stilts-bamboo", "stilts-timber"], floors: [1], verandas: ["low", "deep", "none"], doors: ["plank", "bamboo-screen", "tin"], windows: ["wood-bar", "shutter", "none"], adds: ["stair", "kitchen-leanto", "fence"] },
  "Brick rural house": { roofs: ["dochala-tin", "chouchala-tin", "rcc-flat", "tile-gable", "tile-hip", "mixed-tin-rcc"], walls: ["brick-exposed", "brick-plaster", "half-brick-tin"], plinths: ["brick-plinth", "raised-earth", "low-earth"], floors: [1, 2], verandas: ["low", "deep", "arcade", "balcony"], doors: ["double-timber", "plank", "glass-grill"], windows: ["grill", "shutter", "wood-bar", "glass"], adds: ["kitchen-leanto", "store-room", "gate-wall", "dish", "stair", "cattle-shed", "rooftop-tank", "solar-panel"] },
  "Dhaka shop-house": { roofs: ["rcc-flat", "rcc-tank", "mixed-tin-rcc"], walls: ["brick-plaster", "concrete-exposed", "brick-exposed", "block-tin-top"], plinths: ["rcc-podium", "ground"], floors: [2, 3, 4], verandas: ["arcade", "balcony", "upper-balcony", "none"], doors: ["rolling-shutter", "glass-grill", "double-timber"], windows: ["grill", "glass", "shutter", "ventilator"], adds: ["banner-sign", "awning", "dish", "rooftop-tank", "stair", "solar-panel"] },
  "Dhaka apartment block": { roofs: ["rcc-tank", "rcc-flat"], walls: ["brick-plaster", "concrete-exposed"], plinths: ["rcc-podium", "ground"], floors: [3, 4, 5], verandas: ["balcony", "upper-balcony"], doors: ["glass-grill", "double-timber"], windows: ["grill", "glass"], adds: ["dish", "rooftop-tank", "solar-panel", "gate-wall", "banner-sign"] },
  "Old-Dhaka narrow house": { roofs: ["rcc-flat", "rcc-tank", "tin-lowpitch"], walls: ["brick-plaster", "brick-exposed", "concrete-exposed"], plinths: ["ground", "brick-plinth", "rcc-podium"], floors: [2, 3, 4], verandas: ["balcony", "upper-balcony", "arcade"], doors: ["double-timber", "rolling-shutter", "plank"], windows: ["shutter", "grill", "wood-bar", "glass"], adds: ["awning", "dish", "rooftop-tank", "banner-sign", "stair"] },
  "Town shopfront row": { roofs: ["tin-lowpitch", "rcc-flat", "mixed-tin-rcc", "dochala-tin"], walls: ["brick-plaster", "block-tin-top", "half-brick-tin", "corrugated-iron", "brick-exposed"], plinths: ["low-earth", "brick-plinth", "ground"], floors: [1, 2], verandas: ["arcade", "low", "deep"], doors: ["rolling-shutter", "glass-grill", "double-timber", "tin"], windows: ["grill", "none", "glass", "ventilator"], adds: ["awning", "banner-sign", "dish", "tin-extension"] },
  "Workshop / garage / small factory": { roofs: ["tin-lowpitch", "dochala-tin", "ekchala-tin", "mixed-tin-rcc"], walls: ["corrugated-iron", "half-brick-tin", "block-tin-top", "brick-exposed", "concrete-exposed"], plinths: ["ground", "low-earth", "brick-plinth"], floors: [1, 2], verandas: ["none", "low"], doors: ["rolling-shutter", "tin", "double-timber"], windows: ["ventilator", "grill", "none"], adds: ["tin-extension", "chimney", "banner-sign", "awning", "fence"] },
  "Civic: school / clinic / office": { roofs: ["rcc-flat", "rcc-tank", "dochala-tin", "tin-lowpitch", "tile-hip"], walls: ["brick-plaster", "brick-exposed", "concrete-exposed", "half-brick-tin"], plinths: ["brick-plinth", "rcc-podium", "raised-earth"], floors: [1, 2, 3], verandas: ["deep", "arcade", "balcony", "low"], doors: ["double-timber", "glass-grill", "plank"], windows: ["grill", "glass", "shutter", "wood-bar"], adds: ["gate-wall", "fence", "dish", "rooftop-tank", "stair", "banner-sign"] },
};

export function generateBuildings(target = 1100, seed0 = 20240607): { configs: BuildingConfig[]; rejected: number; structuralSigs: number } {
  const out: BuildingConfig[] = [];
  const seen = new Set<string>();
  const structSeen = new Set<string>();
  let rejected = 0;
  let k = 0;
  const r = rng(seed0);
  while (out.length < target && k < target * 60) {
    k++;
    const fam = FAMILIES[Math.floor(r() * FAMILIES.length)];
    const fr = FAM_RULES[fam.name];
    const nAdd = Math.floor(r() * 3);
    const adds: AdditionKind[] = [];
    for (let i = 0; i < nAdd; i++) {
      const a = pick(r, fr.adds);
      if (!adds.includes(a)) adds.push(a);
    }
    const cfg: BuildingConfig = {
      id: "",
      family: fam.name,
      region: [pick(r, fam.region)],
      footprint: pick(r, FOOTPRINTS),
      floors: pick(r, fr.floors),
      plinth: pick(r, fr.plinths),
      wall: pick(r, fr.walls),
      roof: pick(r, fr.roofs),
      veranda: pick(r, fr.verandas),
      door: pick(r, fr.doors),
      window: pick(r, fr.windows),
      windows: 1 + Math.floor(r() * 4),
      additions: adds,
      condition: pick(r, CONDITIONS),
      palette: Math.floor(r() * 5),
      seed: Math.floor(r() * 1e6),
    };
    if (cfg.window === "none") cfg.windows = 0;
    if (cfg.region[0] === "coastal" || cfg.region[0] === "sundarbans") cfg.region = [cfg.region[0], "coastal"];
    if (validate(cfg).length) {
      rejected++;
      continue;
    }
    // identity = structural axes + openings + additions + condition (palette alone never makes a new building)
    const sig = [cfg.footprint, cfg.floors, cfg.plinth, cfg.wall, cfg.roof, cfg.veranda, cfg.door, cfg.window, cfg.windows, cfg.additions.slice().sort().join("+"), cfg.condition].join("|");
    if (seen.has(sig)) continue;
    seen.add(sig);
    structSeen.add([cfg.footprint, cfg.floors, cfg.plinth, cfg.wall, cfg.roof, cfg.veranda].join("|"));
    cfg.id = `bld-${String(out.length + 1).padStart(4, "0")}`;
    out.push(cfg);
  }
  return { configs: out, rejected, structuralSigs: structSeen.size };
}

let cache: ReturnType<typeof generateBuildings> | null = null;
export const BUILDINGS = () => (cache ??= generateBuildings());
