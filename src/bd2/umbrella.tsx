import React from "react";
import { INK, sh } from "../bd/kit";

/**
 * CANONICAL UMBRELLA MODEL  (single source of truth)
 * Used by: held-prop renderer (CharacterView), act props (close-umbrella), scene prop catalogue (props2 `Umbrella`),
 * prop previews, rain-return story. There is no other umbrella drawing in the project.
 *
 * Art space: origin = GRIP point on the handle, +y = down, shaft rises along -y.
 * Dimensions are derived from the rig (see umbrellaMetrics) – never from a fixed width.
 */

export interface UmbrellaVariant {
  id: string;
  bn: string;
  en: string;
  cls: "compact" | "family" | "child" | "wind" | "market";
  span: number; // canopy diameter factor relative to the reference span (see umbrellaMetrics)
  panels: number;
  colors: string[]; // panel colours, cycled
  trim?: string;
  patched?: boolean;
  torn?: boolean;
  bentRib?: boolean;
  floral?: boolean;
  handle: "hook" | "straight" | "knob";
  handleColor: string;
  domeK: number; // dome height / radius
}

export const UMBRELLA_VARIANTS: UmbrellaVariant[] = [
  { id: "compact-black", bn: "কালো ছাতা (ছোট)", en: "Compact adult umbrella", cls: "compact", span: 0.86, panels: 8, colors: ["#2b3340"], handle: "hook", handleColor: "#7a4d2e", domeK: 0.58 },
  { id: "gents-large", bn: "বড় পুরুষালি ছাতা", en: "Large gents umbrella", cls: "family", span: 1.08, panels: 8, colors: ["#27303f"], trim: "#6b7fb0", handle: "hook", handleColor: "#3a2f40", domeK: 0.55 },
  { id: "family-striped", bn: "পারিবারিক ডোরাকাটা ছাতা", en: "Large family umbrella (striped)", cls: "family", span: 1.22, panels: 8, colors: ["#8a2f3d", "#e6c27a"], handle: "hook", handleColor: "#7a4d2e", domeK: 0.52 },
  { id: "child-yellow", bn: "শিশুর ছাতা", en: "Child umbrella", cls: "child", span: 0.62, panels: 6, colors: ["#f2c14e", "#e4572e"], handle: "straight", handleColor: "#d9503f", domeK: 0.67 },
  { id: "old-patched", bn: "পুরনো তালি-দেওয়া ছাতা", en: "Old patched umbrella", cls: "compact", span: 0.92, panels: 8, colors: ["#55708f"], patched: true, bentRib: true, handle: "hook", handleColor: "#5b3a24", domeK: 0.48 },
  { id: "wind-damaged", bn: "বাতাসে ভাঙা ছাতা", en: "Wind-damaged umbrella", cls: "wind", span: 0.9, panels: 8, colors: ["#3a4660"], torn: true, bentRib: true, handle: "hook", handleColor: "#3a2f40", domeK: 0.43 },
  { id: "floral-ladies", bn: "ফুলেল মেয়েলি ছাতা", en: "Floral ladies umbrella", cls: "compact", span: 0.84, panels: 8, colors: ["#e58aa5", "#fff0f3"], floral: true, trim: "#fffaf0", handle: "straight", handleColor: "#fffaf0", domeK: 0.61 },
  { id: "green-rural", bn: "সবুজ কাপড়ের ছাতা", en: "Green cloth umbrella (rural)", cls: "family", span: 1.0, panels: 8, colors: ["#3f6b4a"], trim: "#d6b868", handle: "hook", handleColor: "#7a4d2e", domeK: 0.54 },
  { id: "market-parasol", bn: "বাজারের বড় ছাতা", en: "Market parasol (pole-mounted)", cls: "market", span: 1.9, panels: 8, colors: ["#d9503f", "#fff3df"], handle: "straight", handleColor: "#8a5a38", domeK: 0.32 },
];
export const UMBRELLA_BY_ID: Record<string, UmbrellaVariant> = Object.fromEntries(UMBRELLA_VARIANTS.map((v) => [v.id, v]));

/** rig reference (local units): head ≈ 200 wide, shoulders ≈ 100·w. See docs/baseline + scale registry. */
export const RIG = { headW: 200, shoulderW: 100, headTopY: 515 } as const;

export interface UmbrellaMetrics {
  R: number; // canopy radius
  ry: number; // projected rim half-height (perspective from slightly below)
  domeH: number;
  shaftToRim: number; // grip → rim plane along shaft
  total: number;
}
/** canopy ≥ 1.9 × head width for an average variant (head is the widest body part in this chibi rig), never smaller than 2.1 × shoulders */
export function umbrellaMetrics(v: UmbrellaVariant, d: { head: number; w: number }, rimDist: number): UmbrellaMetrics {
  const base = Math.max(RIG.headW * d.head * 1.9, RIG.shoulderW * d.w * 2.1);
  const R = (base * v.span) / 2;
  const domeH = R * v.domeK;
  return { R, ry: R * 0.13, domeH, shaftToRim: rimDist, total: rimDist + domeH + 14 };
}

const pt = (R: number, ry: number, phi: number) => ({ x: R * Math.cos(phi), y: ry * Math.sin(phi) });

const HandleArt: React.FC<{ v: UmbrellaVariant }> = ({ v }) => {
  if (v.handle === "hook")
    return (
      <g>
        <path d="M 0,-6 L 0,34 Q 0,64 -26,60 Q -40,56 -38,42" fill="none" stroke={INK} strokeWidth={15} strokeLinecap="round" />
        <path d="M 0,-6 L 0,34 Q 0,64 -26,60 Q -40,56 -38,42" fill="none" stroke={v.handleColor} strokeWidth={8} strokeLinecap="round" />
        <path d="M 0,6 L 0,30" stroke="#fffaf0" strokeOpacity={0.5} strokeWidth={2.4} strokeLinecap="round" />
      </g>
    );
  if (v.handle === "knob")
    return (
      <g>
        <rect x={-8} y={-6} width={16} height={56} rx={7} fill={v.handleColor} stroke={INK} strokeWidth={4} />
        <circle cx={0} cy={54} r={11} fill={sh(v.handleColor, -10)} stroke={INK} strokeWidth={4} />
      </g>
    );
  return (
    <g>
      <rect x={-8} y={-8} width={16} height={64} rx={8} fill={v.handleColor} stroke={INK} strokeWidth={4} />
      <path d="M -8,6 H 8 M -8,18 H 8 M -8,30 H 8" stroke={INK} strokeOpacity={0.35} strokeWidth={2.4} />
      <circle cx={0} cy={58} r={4.5} fill={INK} />
    </g>
  );
};

export interface UmbrellaArtProps {
  v?: UmbrellaVariant;
  R: number;
  rimDist: number; // grip → rim-plane centre along the shaft
  open?: number; // 0 closed … 1 fully open
  wet?: number;
  rain?: boolean;
  drip?: number;
  f?: number;
  inverted?: number; // 0..1 gust inversion (only for staged gust beats)
  tilt?: number; // canopy tilt (deg) independent of the shaft: the canopy stays roughly level over the head
  detail?: boolean;
}

/** Open (or opening/closing) umbrella, side view from slightly below: dome silhouette + visible underside, ribs, runner, stretchers. */
export const UmbrellaOpen: React.FC<UmbrellaArtProps> = ({ v = UMBRELLA_VARIANTS[0], R: R0, rimDist, open = 1, wet = 0, rain = false, drip = 0, f = 0, inverted = 0, tilt = 0 }) => {
  const k = 0.16 + 0.84 * open;
  const R = R0 * k;
  const ry = R * 0.13 + (1 - open) * 4;
  const H = R0 * v.domeK * (1 + (1 - open) * 1.5);
  const n = v.panels;
  const nv = Math.ceil(n / 2);
  const wetK = wet * -16;
  const col = (i: number) => (wet ? sh(v.colors[i % v.colors.length], wetK) : v.colors[i % v.colors.length]);
  const under = sh(v.colors[0], -34);
  const rimY = -rimDist;
  const near = (j: number) => pt(R, ry, Math.PI + (j * Math.PI) / nv);
  const far = (j: number) => pt(R, ry, (j * Math.PI) / nv);
  const sc = R * 0.07;
  const crownY = -H;
  const seam = (a: { x: number; y: number }) => `Q ${a.x * 0.93},${crownY + (a.y - crownY) * 0.16} ${a.x},${a.y}`;
  const inv = inverted;
  const farPts = Array.from({ length: nv + 1 }, (_, j) => far(j));
  return (
    <g transform={`translate(0,${rimY}) ${inv > 0 ? `translate(0,${-H * 1.0 * inv}) scale(1,${1 - 2 * inv})` : ""}`}>
      {/* grip + shaft below the canopy */}
      <g transform={`translate(0,${rimDist})`}>
        <HandleArt v={v} />
      </g>
      <path d={`M 0,${-ry} L 0,${rimDist - 6}`} stroke={INK} strokeWidth={9} strokeLinecap="round" />
      <path d={`M 0,${-ry} L 0,${rimDist - 6}`} stroke={v.cls === "market" ? "#c8a64f" : "#9aa3ad"} strokeWidth={4.6} strokeLinecap="round" />
      <g transform={`rotate(${tilt})`}>
      {/* underside (visible because the viewer is below the canopy) */}
      <ellipse cx={0} cy={0} rx={R} ry={ry} fill={under} stroke={INK} strokeWidth={4} />
      {farPts.map((p, j) => (
        <path key={"rib" + j} d={`M 0,${-ry * 0.2} L ${p.x},${p.y}`} stroke={INK} strokeWidth={3} strokeOpacity={0.75} />
      ))}
      {/* runner + stretchers */}
      {open > 0.25 && (
        <g>
          {farPts.slice(1, -1).concat([farPts[0], farPts[nv]]).map((p, j) => (
            <path key={"st" + j} d={`M 0,${R * 0.2} L ${p.x * 0.52},${p.y * 0.4 - ry * 0.3}`} stroke={INK} strokeWidth={2.4} strokeOpacity={0.7} />
          ))}
          <rect x={-6.5} y={R * 0.17} width={13} height={16} rx={4} fill="#aeb4bb" stroke={INK} strokeWidth={3} />
        </g>
      )}
      {/* canopy dome panels (near half) */}
      {Array.from({ length: nv }, (_, j) => {
        const a = near(j);
        const b = near(j + 1);
        const mx = (a.x + b.x) / 2;
        const my = (a.y + b.y) / 2 - sc * (0.4 + 0.6 * open);
        return (
          <path
            key={"pn" + j}
            d={`M 0,${crownY} ${seam(a)} Q ${mx},${my} ${b.x},${b.y} Q ${b.x * 0.93},${crownY + (b.y - crownY) * 0.16} 0,${crownY} Z`}
            fill={col(j)}
            stroke={INK}
            strokeWidth={3.6}
            strokeLinejoin="round"
          />
        );
      })}
      {/* dome shading: one darker tone on the lower-left, one cream highlight (FIXED STYLE vocabulary) */}
      <path d={`M ${-R * 0.97},${near(0).y - 2} Q ${-R * 0.9},${crownY * 0.55} ${-R * 0.35},${crownY * 0.93} Q ${-R * 0.72},${crownY * 0.55} ${-R * 0.66},${near(1).y - sc * 0.4} Z`} fill={INK} opacity={0.14} />
      <path d={`M ${R * 0.18},${crownY * 0.93} Q ${R * 0.52},${crownY * 0.82} ${R * 0.66},${crownY * 0.5}`} fill="none" stroke="#fffaf0" strokeOpacity={0.55} strokeWidth={3.4} strokeLinecap="round" />
      {v.trim &&
        Array.from({ length: nv }, (_, j) => {
          const a = near(j);
          const b = near(j + 1);
          const mx = (a.x + b.x) / 2;
          const my = (a.y + b.y) / 2 - sc * (0.4 + 0.6 * open);
          return <path key={"tr" + j} d={`M ${a.x},${a.y - 6} Q ${mx},${my - 6} ${b.x},${b.y - 6}`} fill="none" stroke={v.trim} strokeWidth={3.4} strokeOpacity={0.9} />;
        })}
      {v.floral &&
        [-0.55, -0.15, 0.3, 0.62].map((u, i) => (
          <g key={"fl" + i} transform={`translate(${R * u},${crownY * (0.45 + 0.16 * (i % 2))})`}>
            {[0, 72, 144, 216, 288].map((a) => (
              <ellipse key={a} cx={0} cy={-6} rx={3.8} ry={6} fill="#fffaf0" transform={`rotate(${a})`} />
            ))}
            <circle r={2.6} fill="#e8a53a" />
          </g>
        ))}
      {v.patched && (
        <g>
          <path d={`M ${-R * 0.5},${crownY * 0.35} l 34,-6 l 6,26 l -36,4 z`} fill="#8a5a38" stroke={INK} strokeWidth={3} />
          <path d={`M ${-R * 0.5 + 6},${crownY * 0.35 + 2} l 24,-4 M ${-R * 0.5 + 8},${crownY * 0.35 + 14} l 24,-4`} stroke="#fffaf0" strokeOpacity={0.6} strokeDasharray="4 3" strokeWidth={2} />
          <path d={`M ${R * 0.3},${crownY * 0.6} l 26,2 l -4,22 l -24,-4 z`} fill="#c9a064" stroke={INK} strokeWidth={3} />
        </g>
      )}
      {v.torn && (
        <g>
          <path d={`M ${R * 0.3},${near(nv - 1).y} L ${R * 0.38},${near(nv - 1).y - 36} L ${R * 0.45},${near(nv - 1).y - 10} L ${R * 0.52},${near(nv - 1).y - 44} L ${R * 0.62},${near(nv - 1).y - 4} Z`} fill={under} stroke={INK} strokeWidth={3} />
          <path d={`M ${R * 0.52},${near(nv - 1).y - 44} L ${R * 0.7},${near(nv - 1).y + 26}`} stroke="#aeb4bb" strokeWidth={4} />
          <path d={`M ${R * 0.52},${near(nv - 1).y - 44} L ${R * 0.7},${near(nv - 1).y + 26}`} stroke={INK} strokeWidth={1.8} />
        </g>
      )}
      {v.bentRib && <path d={`M ${near(1).x},${near(1).y} l -10,22 l 6,6`} stroke="#aeb4bb" strokeWidth={4.5} fill="none" strokeLinecap="round" />}
      {/* rib tips: little caps at each scallop tip */}
      {Array.from({ length: nv + 1 }, (_, j) => {
        const a = near(j);
        return <circle key={"tip" + j} cx={a.x} cy={a.y} r={3.8} fill="#d9d2c2" stroke={INK} strokeWidth={2.4} />;
      })}
      {/* ferrule / crown */}
      <path d={`M -5,${crownY + 2} L 0,${crownY - 30} L 5,${crownY + 2} Z`} fill="#aeb4bb" stroke={INK} strokeWidth={3.4} strokeLinejoin="round" />
      <ellipse cx={0} cy={crownY + 2} rx={9} ry={5} fill="#c9b27a" stroke={INK} strokeWidth={3} />
      {/* rain on the canopy: streak hits deflect as splashes, water gathers at the rim and drips off the tips */}
      {rain && (
        <g>
          {Array.from({ length: 7 }, (_, i) => {
            const ph = ((f * 0.35 + i * 0.143) % 1 + 1) % 1;
            const x = (-0.8 + 1.6 * ((i * 0.37) % 1)) * R;
            const yy = crownY * (0.75 - 0.4 * Math.abs(x / R)) - 6;
            const side = x < 0 ? -1 : 1;
            return (
              <g key={"sp" + i} opacity={1 - ph}>
                <path d={`M ${x},${yy} l ${side * (6 + 12 * ph)},${-8 - 10 * ph} M ${x},${yy} l ${side * (12 + 10 * ph)},${-2 - 4 * ph}`} stroke="#d7eefb" strokeWidth={2.6} strokeLinecap="round" fill="none" />
              </g>
            );
          })}
          {Array.from({ length: nv + 1 }, (_, j) => {
            const a = near(j);
            const ph = (((f * 0.045 + j * 0.31) % 1) + 1) % 1;
            const lenD = ph * 70;
            return (
              <g key={"dp" + j}>
                <ellipse cx={a.x} cy={a.y + 7 + lenD} rx={2.6} ry={4.8} fill="#9fd0f0" stroke={INK} strokeWidth={1.4} opacity={1 - ph * 0.8} />
              </g>
            );
          })}
        </g>
      )}
      {!rain && drip > 0 &&
        Array.from({ length: nv + 1 }, (_, j) => {
          const a = near(j);
          const ph = (((f * 0.03 + j * 0.27) % 1) + 1) % 1;
          return <ellipse key={"dr" + j} cx={a.x} cy={a.y + 8 + ph * 46} rx={2.4} ry={4} fill="#9fd0f0" opacity={drip * (1 - ph)} />;
        })}
      </g>
    </g>
  );
};

/** closed / furled umbrella (hand-carried like a cane, or leaning in a doorway). len = grip → tip */
export const UmbrellaClosed: React.FC<{ v?: UmbrellaVariant; len: number; width?: number; wet?: number; drip?: number; f?: number }> = ({ v = UMBRELLA_VARIANTS[0], len, width = 30, wet = 0, drip = 0, f = 0 }) => {
  const c = wet ? sh(v.colors[0], -16) : v.colors[0];
  const c2 = v.colors[1] ?? sh(c, 14);
  const w = width;
  const y0 = -len * 0.16;
  const y1 = -len * 0.94;
  return (
    <g>
      <HandleArt v={v} />
      <path d={`M 0,-6 L 0,${y0}`} stroke={INK} strokeWidth={9} strokeLinecap="round" />
      <path d={`M 0,-6 L 0,${y0}`} stroke="#9aa3ad" strokeWidth={4.6} strokeLinecap="round" />
      {/* furled cloth: a long spindle with pleats */}
      <path d={`M 0,${y0} C ${-w * 0.75},${y0 - 18} ${-w * 0.72},${y1 + 40} 0,${y1} C ${w * 0.72},${y1 + 40} ${w * 0.75},${y0 - 18} 0,${y0} Z`} fill={c} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      {[-0.55, -0.2, 0.2, 0.55].map((u, i) => (
        <path key={i} d={`M 0,${y0 - 4} C ${u * w * 1.1},${y0 - 24} ${u * w * 1.05},${y1 + 46} 0,${y1 + 4}`} fill="none" stroke={i % 2 ? c2 : INK} strokeOpacity={i % 2 ? 0.5 : 0.35} strokeWidth={2.4} />
      ))}
      <path d={`M ${-w * 0.34},${y0 - 24} Q 0,${y0 - 16} ${w * 0.34},${y0 - 24}`} fill="none" stroke={INK} strokeOpacity={0.6} strokeWidth={2} />
      {/* tie strap */}
      <rect x={-w * 0.42} y={y0 - len * 0.34} width={w * 0.84} height={9} rx={3} fill="#e6c27a" stroke={INK} strokeWidth={2.8} />
      <circle cx={w * 0.2} cy={y0 - len * 0.34 + 4.5} r={2.4} fill={INK} />
      {/* tip */}
      <path d={`M -4,${y1 + 2} L 0,${y1 - 22} L 4,${y1 + 2} Z`} fill="#aeb4bb" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
      {drip > 0 &&
        [0, 1].map((i) => {
          const ph = (((f * 0.04 + i * 0.5) % 1) + 1) % 1;
          return <ellipse key={i} cx={(i ? 6 : -5)} cy={y1 + 14 + ph * 50} rx={2.3} ry={3.8} fill="#9fd0f0" opacity={drip * (1 - ph)} />;
        })}
    </g>
  );
};

/** Stand-alone scene/catalogue prop: umbrella of reference adult proportions. Same model as the held one. */
export const Umbrella: React.FC<{ open?: number; color?: string; drip?: number; f?: number; variant?: string; wet?: number; rain?: boolean }> = ({ open = 1, color, drip = 0, f = 0, variant = "compact-black", wet = 0, rain = false }) => {
  const base = UMBRELLA_BY_ID[variant] ?? UMBRELLA_VARIANTS[0];
  const v = color ? { ...base, colors: [color, ...base.colors.slice(1)] } : base;
  if (open < 0.12) return <UmbrellaClosed v={v} len={270} wet={wet} drip={drip} f={f} />;
  const m = umbrellaMetrics(v, { head: 1, w: 1 }, 330);
  return <UmbrellaOpen v={v} R={m.R} rimDist={330} open={open} wet={wet} rain={rain} drip={drip} f={f} />;
};

export interface HeldUmbrella {
  tilt?: number;
  rot: number; // degrees – rotate about the grip
  R: number;
  rimDist: number;
  open: number;
}
/**
 * Place an umbrella for a held pose. The canopy is centred above the HEAD (not above the hand), so it shelters head and shoulders
 * whatever the arm does. `wind` ∈ -1..1 tilts the whole umbrella (the canopy centre still stays over the character).
 */
export function aimUmbrella(v: UmbrellaVariant, d: { head: number; w: number }, grip: { x: number; y: number }, head: { x: number; y: number }, side: 1 | -1, wind = 0): HeldUmbrella & { m: UmbrellaMetrics } {
  const headTop = head.y - 106 * d.head;
  const rimY = headTop - 46 * d.head;
  const target = { x: head.x + side * 22, y: rimY };
  const dx = target.x - grip.x;
  const dy = grip.y - target.y;
  const rimDist = Math.max(120, Math.hypot(dx, dy));
  const rot = (Math.atan2(dx, dy) * 180) / Math.PI + wind * 9;
  const m = umbrellaMetrics(v, d, rimDist);
  return { rot, R: m.R, rimDist, open: 1, m, tilt: -rot * 0.85 };
}

/** deterministic, meaningful variant choice from the character (age / gender / outfit), not random colour swaps */
export function pickUmbrellaVariant(spec: { id: string; age: string; gender: string; outfit: string; build?: string }): UmbrellaVariant {
  if (spec.age === "child") return UMBRELLA_BY_ID["child-yellow"];
  let h = 0;
  for (const ch of spec.id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  if (spec.age === "elder") return UMBRELLA_BY_ID[h % 2 ? "old-patched" : "green-rural"];
  if (spec.gender === "f") return UMBRELLA_BY_ID[h % 2 ? "floral-ladies" : "compact-black"];
  if (spec.outfit === "lungi-genji" || spec.outfit === "lungi-shirt") return UMBRELLA_BY_ID[h % 2 ? "green-rural" : "family-striped"];
  return UMBRELLA_BY_ID[h % 2 ? "gents-large" : "compact-black"];
}
