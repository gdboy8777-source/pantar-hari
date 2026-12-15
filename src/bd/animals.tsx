import React from "react";
import { C, CREAM, D, E, HL, INK, P, Shadow, line, sh } from "./kit";
import { Fish, type FishKind } from "./fish";

/**
 * Bangladeshi animals & birds. Origin = ground contact below the body centre, facing RIGHT (use flip).
 * Every species has its own construction and movement vocabulary (see BEHAVIOURS).
 * state: stand | walk | graze | peck | drink | rest | groom | fly | hop | swim | alert
 */
export type AnimalKind =
  | "cow" | "ox" | "calf" | "buffalo" | "goat" | "kid" | "sheep" | "dog" | "cat"
  | "hen" | "rooster" | "chick" | "duck" | "duckling" | "pigeon" | "crow" | "myna" | "sparrow" | "egret" | "kingfisher" | "parakeet" | "rat" | "heron";
export type AState = "stand" | "walk" | "graze" | "peck" | "drink" | "rest" | "groom" | "fly" | "hop" | "swim" | "alert";

export const ANIMAL_INFO: Record<AnimalKind, { bn: string; en: string; variants: number; behaviours: AState[]; context: string }> = {
  cow: { bn: "গরু", en: "Cow", variants: 4, behaviours: ["stand", "walk", "graze", "drink", "rest"], context: "homestead, haat, roadside" },
  ox: { bn: "বলদ", en: "Ox (humped)", variants: 2, behaviours: ["stand", "walk", "graze", "rest"], context: "ploughing, cattle haat" },
  calf: { bn: "বাছুর", en: "Calf", variants: 2, behaviours: ["stand", "walk", "graze"], context: "homestead" },
  buffalo: { bn: "মহিষ", en: "Water buffalo", variants: 2, behaviours: ["stand", "walk", "graze", "rest", "swim"], context: "char, haor, river bank" },
  goat: { bn: "ছাগল", en: "Goat", variants: 4, behaviours: ["stand", "walk", "graze", "alert", "rest"], context: "homestead, haat" },
  kid: { bn: "ছাগলছানা", en: "Goat kid", variants: 2, behaviours: ["stand", "walk", "hop", "graze"], context: "homestead" },
  sheep: { bn: "ভেড়া", en: "Sheep", variants: 2, behaviours: ["stand", "walk", "graze"], context: "char, haat" },
  dog: { bn: "কুকুর", en: "Street dog", variants: 3, behaviours: ["stand", "walk", "alert", "rest", "groom"], context: "lane, market, village" },
  cat: { bn: "বিড়াল", en: "Cat", variants: 3, behaviours: ["stand", "walk", "groom", "rest", "alert"], context: "tea stall, kitchen, fish market" },
  hen: { bn: "মুরগি", en: "Hen", variants: 3, behaviours: ["stand", "walk", "peck", "alert"], context: "homestead" },
  rooster: { bn: "মোরগ", en: "Rooster", variants: 2, behaviours: ["stand", "walk", "peck", "alert"], context: "homestead" },
  chick: { bn: "মুরগির ছানা", en: "Chick", variants: 2, behaviours: ["stand", "walk", "peck"], context: "homestead" },
  duck: { bn: "হাঁস", en: "Duck", variants: 3, behaviours: ["stand", "walk", "peck", "swim", "groom"], context: "pond, canal, haor, homestead" },
  duckling: { bn: "হাঁসের ছানা", en: "Duckling", variants: 1, behaviours: ["walk", "swim", "peck"], context: "pond" },
  pigeon: { bn: "কবুতর", en: "Pigeon", variants: 3, behaviours: ["stand", "walk", "peck", "fly"], context: "mosque, rooftop, market" },
  crow: { bn: "কাক", en: "House crow", variants: 1, behaviours: ["stand", "hop", "peck", "fly", "alert"], context: "everywhere" },
  myna: { bn: "শালিক", en: "Common myna", variants: 1, behaviours: ["stand", "hop", "peck", "fly"], context: "village, yard" },
  sparrow: { bn: "চড়ুই", en: "Sparrow", variants: 1, behaviours: ["stand", "hop", "peck", "fly"], context: "eaves, market" },
  egret: { bn: "বক", en: "Cattle egret", variants: 1, behaviours: ["stand", "walk", "peck", "fly"], context: "paddy, pond, cattle" },
  heron: { bn: "কানি বক", en: "Pond heron", variants: 1, behaviours: ["stand", "walk", "alert"], context: "pond edge" },
  kingfisher: { bn: "মাছরাঙা", en: "Kingfisher", variants: 1, behaviours: ["stand", "alert", "fly"], context: "pond, canal" },
  parakeet: { bn: "টিয়া", en: "Rose-ringed parakeet", variants: 1, behaviours: ["stand", "hop", "fly"], context: "fruit trees" },
  rat: { bn: "ইঁদুর", en: "Rat", variants: 1, behaviours: ["stand", "walk", "alert"], context: "market, granary (sparingly)" },
};
export const ANIMAL_KINDS = Object.keys(ANIMAL_INFO) as AnimalKind[];

interface AP { f: number; state: AState; v: number; seed: number }

const leg = (x: number, y: number, len: number, ph: number, amp: number, col: string, hoof = "#3a2a30", w = 9) => {
  const sw = Math.sin(ph) * amp;
  const lift = Math.max(0, Math.cos(ph)) * (amp ? 5 : 0);
  const kx = x + sw * 0.5, ky = y + len * 0.5 - lift * 0.4;
  const fx = x + sw, fy = y + len - lift;
  return (
    <g>
      <path d={`M ${x},${y} L ${kx},${ky} L ${fx},${fy}`} stroke={INK} strokeWidth={w + 4.5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d={`M ${x},${y} L ${kx},${ky} L ${fx},${fy}`} stroke={col} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <ellipse cx={fx + 1} cy={fy + 1} rx={w * 0.62} ry={3.2} fill={hoof} stroke={INK} strokeWidth={2.6} />
    </g>
  );
};

const gait = (p: AP, rate = 0.22) => (p.state === "walk" ? p.f * rate + p.seed : 0);
const breathe = (p: AP) => Math.sin(p.f / 22 + p.seed) * 1.1;
const tailSwish = (p: AP, amp = 10, rate = 9) => Math.sin(p.f / rate + p.seed * 3) * amp;

/* ───────────── cattle ───────────── */
const COW_COATS = [
  { body: "#f1e8d8", patch: "#8a5a38", dark: "#d8c9b0", muzzle: "#e8b8a8" },
  { body: "#8a5a38", patch: "#6a3f26", dark: "#6a3f26", muzzle: "#d8a890" },
  { body: "#f4f1ea", patch: "#2f2a30", dark: "#d6d0c4", muzzle: "#e8b8a8" },
  { body: "#c98a52", patch: "#f1e8d8", dark: "#a8683a", muzzle: "#e8b8a8" },
];

const Cow: React.FC<AP & { hump?: boolean; calf?: boolean; buffalo?: boolean }> = ({ f, state, v, seed, hump, calf, buffalo }) => {
  const k = calf ? 0.62 : 1;
  const coat = buffalo ? { body: v % 2 ? "#4a4348" : "#5a5258", patch: "#3a343a", dark: "#3a343a", muzzle: "#6a6268" } : COW_COATS[v % 4];
  const ph = gait({ f, state, v, seed }, 0.2);
  const graze = state === "graze" || state === "drink";
  const rest = state === "rest";
  const head = graze ? { x: 74, y: -22 } : rest ? { x: 70, y: -66 } : { x: 76, y: -86 + breathe({ f, state, v, seed }) * 0.5 };
  const chew = state === "graze" ? Math.sin(f / 3) * 2 : state === "rest" ? Math.sin(f / 5) * 1.6 : 0;
  const bodyY = rest ? -34 : -78;
  return (
    <g transform={`scale(${k})`}>
      <Shadow rx={92} />
      {/* far legs */}
      {!rest && <>{leg(-52, bodyY + 40, 60, ph + Math.PI, 12, sh(coat.dark, -8), "#2f2a30", 11)}{leg(44, bodyY + 40, 58, ph, 12, sh(coat.dark, -8), "#2f2a30", 10)}</>}
      {/* tail */}
      <g transform={`rotate(${tailSwish({ f, state, v, seed }, buffalo ? 6 : 12)} -92 ${bodyY - 12})`}>
        <path d={`M -92,${bodyY - 12} q -14,10 -10,44 q 2,8 6,0`} fill="none" stroke={INK} strokeWidth={9} strokeLinecap="round" />
        <path d={`M -92,${bodyY - 12} q -14,10 -10,44`} fill="none" stroke={coat.body} strokeWidth={4.5} strokeLinecap="round" />
        <path d={`M -104,${bodyY + 32} q -4,14 2,22 q 6,-6 4,-22 Z`} fill={coat.patch} {...line(3)} />
      </g>
      {/* body */}
      <path d={`M -96,${bodyY - 8} Q -96,${bodyY - 44} -52,${bodyY - 46} L 40,${bodyY - 44} Q 92,${bodyY - 42} 94,${bodyY - 6} Q 92,${bodyY + 36} 50,${bodyY + 40} L -52,${bodyY + 42} Q -98,${bodyY + 38} -96,${bodyY - 8} Z`} fill={coat.body} {...line(4.5)} />
      {/* patches */}
      {!buffalo && v % 4 !== 1 && <path d={`M -62,${bodyY - 44} Q -30,${bodyY - 20} -56,${bodyY + 4} Q -86,${bodyY - 6} -62,${bodyY - 44} Z M 10,${bodyY - 44} Q 40,${bodyY - 36} 30,${bodyY - 10} Q 0,${bodyY - 14} 10,${bodyY - 44} Z`} fill={coat.patch} opacity={0.95} />}
      {/* udder / belly line */}
      <path d={`M -40,${bodyY + 40} Q 0,${bodyY + 48} 36,${bodyY + 40}`} fill="none" stroke={INK} strokeOpacity={0.3} strokeWidth={3} />
      {hump && <path d={`M 30,${bodyY - 40} Q 52,${bodyY - 80} 68,${bodyY - 40} Z`} fill={sh(coat.body, -10)} {...line(4)} />}
      {/* rib shading and highlight */}
      {D(`M -30,${bodyY - 20} q 6,22 0,44 M -10,${bodyY - 22} q 6,22 0,46`, 2.4, 0.2)}
      {HL(`M -70,${bodyY - 38} Q -20,${bodyY - 48} 30,${bodyY - 42}`, 3)}
      {/* neck + head */}
      <g transform={`translate(${head.x} ${head.y + bodyY + 78})`}>
        <path d={`M ${-30},${-34 + (graze ? 8 : 0)} L ${-12},${graze ? -30 : -60} L 30,${graze ? 6 : -4} L ${graze ? -18 : -2},${graze ? 22 : 12} Z`} fill={coat.body} {...line(4.5)} transform={graze ? "translate(-6 -26)" : "translate(-14 6)"} />
        <g transform={`translate(${graze ? 6 : 0} ${graze ? -30 : -40}) rotate(${graze ? 36 : rest ? -4 : 8})`}>
          <path d={`M -24,-20 Q -4,-34 22,-16 L 36,0 Q 40,16 22,22 L -14,22 Q -30,8 -24,-20 Z`} fill={coat.body} {...line(4.5)} />
          <path d={`M 20,2 Q 40,4 38,18 Q 24,26 14,16 Z`} fill={coat.muzzle} {...line(3.5)} transform={`translate(0 ${chew})`} />
          {C(30, 12 + chew * 0.6, 1.8, INK, 1)}
          {C(0, -6, 4.2, CREAM, 2.8)}<circle cx={1.4} cy={-6} r={2} fill={INK} />
          {/* ears */}
          <g transform={`rotate(${Math.sin(f / 15 + seed) > 0.92 ? 18 : 0} -18 -14)`}><path d="M -22,-14 Q -44,-24 -40,-8 Q -34,-4 -20,-8 Z" fill={coat.dark} {...line(3.5)} /></g>
          {/* horns */}
          {buffalo ? <path d="M -16,-22 Q -44,-30 -52,-4 Q -40,-14 -18,-12" fill="#3a343a" {...line(3.5)} /> : calf ? null : <path d="M -12,-26 Q -14,-44 -2,-50 Q -6,-36 0,-26 Z" fill="#efe7d0" {...line(3)} />}
        </g>
      </g>
      {/* near legs */}
      {!rest && <>{leg(-62, bodyY + 40, 62, ph, 12, coat.body, "#2f2a30", 11)}{leg(54, bodyY + 40, 60, ph + Math.PI, 12, coat.body, "#2f2a30", 10)}</>}
      {rest && <>{P(`M -50,${bodyY + 36} q 40,16 90,0`, "none", 4)}{E(70, -6, 22, 8, sh(coat.body, -6), 4)}</>}
    </g>
  );
};

/* ───────────── goat / sheep ───────────── */
const GOAT_COATS = [{ b: "#f1e8d8", s: "#cfc4ae" }, { b: "#2f2a30", s: "#1f1a20" }, { b: "#a8683a", s: "#7a4a28" }, { b: "#c9bda0", s: "#f1e8d8" }];
const Goat: React.FC<AP & { kid?: boolean }> = ({ f, state, v, seed, kid }) => {
  const c = GOAT_COATS[v % 4];
  const k = kid ? 0.55 : 1;
  const ph = state === "walk" ? f * 0.3 + seed : state === "hop" ? f * 0.5 : 0;
  const hopY = state === "hop" ? -Math.abs(Math.sin(f * 0.25 + seed)) * 14 : 0;
  const graze = state === "graze";
  const rest = state === "rest";
  const nib = graze ? Math.sin(f / 2.4) * 1.5 : 0;
  const alert = state === "alert";
  return (
    <g transform={`scale(${k}) translate(0 ${hopY})`}>
      <Shadow rx={52} />
      {!rest && <>{leg(-30, -34, 36, ph + 3, 8, sh(c.s, -10), "#2f2a30", 6)}{leg(26, -34, 36, ph, 8, sh(c.s, -10), "#2f2a30", 6)}</>}
      <g transform={`rotate(${-8 + Math.sin(f / 7 + seed) * 6} -48 -50)`}><path d="M -48,-50 L -62,-62 L -50,-44 Z" fill={c.b} {...line(3.5)} /></g>
      <path d={`M -52,${rest ? -24 : -50} Q -52,${rest ? -50 : -76} -10,${rest ? -50 : -74} L 30,${rest ? -48 : -72} Q 54,${rest ? -40 : -62} 50,${rest ? -10 : -36} Q 30,${rest ? 0 : -24} -10,${rest ? 0 : -24} Q -52,${rest ? 0 : -26} -52,${rest ? -24 : -50} Z`} fill={c.b} {...line(4)} />
      {D(`M -34,-62 q 6,14 0,28 M -14,-64 q 6,14 0,28`, 2.4, 0.22)}
      {HL(`M -36,-70 Q 0,-76 30,-68`, 2.6)}
      {/* neck + head */}
      <g transform={`translate(${graze ? 54 : 46} ${graze ? -20 : -62 + (alert ? -8 : 0)}) rotate(${graze ? 38 : alert ? -6 : 8})`}>
        <path d="M -16,6 L -10,-22 L 14,-18 L 20,16 L -6,22 Z" fill={c.b} {...line(4)} />
        <path d="M -8,-24 Q 6,-34 24,-20 L 34,-2 Q 36,10 22,14 L 2,12 Q -10,0 -8,-24 Z" fill={c.b} {...line(4)} transform={`translate(0 ${nib})`} />
        {C(10, -14, 3.4, "#f0d890", 2.6)}<rect x={9} y={-19} width={2.2} height={9} rx={1} fill={INK} />
        <path d="M 24,-4 q 8,2 6,10" fill="none" stroke={INK} strokeWidth={2.4} />
        {/* beard */}
        <path d="M 14,12 q 4,10 -2,16 q -4,-6 -6,-14 Z" fill={c.s} {...line(2.8)} />
        {/* horns (backswept) + ear */}
        {!kid && <path d="M -2,-26 Q -14,-52 -34,-46 Q -18,-44 -8,-24 Z" fill="#cfc4ae" {...line(3.2)} />}
        <g transform={`rotate(${Math.sin(f / 11 + seed) > 0.9 ? 16 : 0} -8 -16)`}><path d="M -8,-16 L -30,-8 L -14,0 Z" fill={c.s} {...line(3)} /></g>
      </g>
      {!rest && <>{leg(-40, -34, 36, ph, 8, c.b, "#2f2a30", 6)}{leg(38, -34, 36, ph + 3, 8, c.b, "#2f2a30", 6)}</>}
    </g>
  );
};

const Sheep: React.FC<AP> = ({ f, state, v, seed }) => {
  const wool = v % 2 ? "#e8dcc0" : "#f4f1ea";
  const ph = state === "walk" ? f * 0.24 + seed : 0;
  const graze = state === "graze";
  return (
    <g>
      <Shadow rx={46} />
      {leg(-26, -30, 30, ph, 6, "#3a2f34", "#2f2a30", 6)}{leg(24, -30, 30, ph + 3, 6, "#3a2f34", "#2f2a30", 6)}
      <g transform={`translate(${graze ? 44 : 40} ${graze ? -16 : -48}) rotate(${graze ? 30 : 0})`}>
        <path d="M -8,0 L 4,-24 L 16,-12 L 12,10 Z" fill="#4a3f46" {...line(4)} />
        <path d="M -2,-26 Q 14,-34 26,-18 Q 30,4 14,8 L 2,6 Q -8,-8 -2,-26 Z" fill="#4a3f46" {...line(4)} />
        {C(10, -14, 3, CREAM, 2.4)}<circle cx={11} cy={-14} r={1.4} fill={INK} />
        <path d="M -2,-12 L -22,-4 L -4,2 Z" fill="#3a2f34" {...line(3)} />
      </g>
      {[[-36, -50, 22], [-14, -60, 24], [12, -60, 24], [34, -50, 20], [-30, -32, 20], [-4, -34, 24], [24, -34, 22]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill={wool} {...line(3.6)} />)}
      {leg(-36, -30, 30, ph + 3, 6, "#4a3f46", "#2f2a30", 6)}{leg(34, -30, 30, ph, 6, "#4a3f46", "#2f2a30", 6)}
    </g>
  );
};

/* ───────────── dog / cat / rat ───────────── */
const DOG_COATS = [{ b: "#c9a05a", d: "#8a6a30" }, { b: "#f1e8d8", d: "#a8683a" }, { b: "#4a3f46", d: "#2f2a30" }];
const Dog: React.FC<AP> = ({ f, state, v, seed }) => {
  const c = DOG_COATS[v % 3];
  const ph = state === "walk" ? f * 0.45 + seed : 0;
  const rest = state === "rest";
  const alert = state === "alert";
  const scratch = state === "groom";
  return (
    <g>
      <Shadow rx={48} />
      <g transform={`rotate(${Math.sin(f / (alert ? 3 : 7) + seed) * (alert ? 26 : 14)} -44 ${rest ? -14 : -44})`}>
        <path d={`M -44,${rest ? -14 : -44} Q -66,${rest ? -26 : -64} -62,${rest ? -34 : -78}`} fill="none" stroke={INK} strokeWidth={11} strokeLinecap="round" />
        <path d={`M -44,${rest ? -14 : -44} Q -66,${rest ? -26 : -64} -62,${rest ? -34 : -78}`} fill="none" stroke={c.b} strokeWidth={6} strokeLinecap="round" />
      </g>
      {!rest && <>{leg(-30, -36, 38, ph + 3, 14, c.d, "#2f2a30", 7)}{leg(30, -36, 38, ph, 14, c.d, "#2f2a30", 7)}</>}
      <path d={rest ? "M -44,-6 Q -46,-30 -10,-32 L 30,-30 Q 46,-24 44,-6 Z" : "M -46,-44 Q -48,-66 -12,-66 L 28,-64 Q 48,-56 44,-40 Q 20,-26 -14,-30 Q -44,-30 -46,-44 Z"} fill={c.b} {...line(4)} />
      {v % 3 === 1 && <path d="M -30,-64 Q -10,-60 -14,-40 Q -36,-44 -30,-64 Z" fill={c.d} />}
      {D("M -30,-58 q 4,10 0,18", 2.2, 0.25)}
      <g transform={`translate(${alert ? 44 : 46} ${rest ? -22 : alert ? -74 : -58}) rotate(${rest ? 14 : alert ? -12 : 0})`}>
        <path d="M -10,-14 Q 10,-24 26,-8 L 40,4 Q 42,14 28,14 L 0,14 Q -14,4 -10,-14 Z" fill={c.b} {...line(4)} />
        <path d="M 26,-2 Q 44,0 42,10 Q 32,14 22,8 Z" fill={sh(c.b, -22)} {...line(3)} />
        {C(40, 0, 3, INK, 1)}
        {C(8, -6, 3.4, CREAM, 2.4)}<circle cx={9} cy={-6} r={1.5} fill={INK} />
        <g transform={`rotate(${alert ? -18 : 0} -6 -12)`}><path d="M -6,-12 Q -22,-10 -18,10 Q -6,8 0,-6 Z" fill={c.d} {...line(3.4)} /></g>
      </g>
      {scratch ? <path d={`M 30,-36 Q 60,-26 ${58 + Math.sin(f * 1.1) * 6},-50`} fill="none" stroke={INK} strokeWidth={13} strokeLinecap="round" /> : null}
      {!rest && <>{leg(-40, -36, 38, ph, 14, c.b, "#2f2a30", 7)}{leg(40, -36, 38, ph + 3, 14, c.b, "#2f2a30", 7)}</>}
    </g>
  );
};

const CAT_COATS = [{ b: "#e38a3a", d: "#b9651f", belly: "#f4d2a0" }, { b: "#4a3f46", d: "#2f2a30", belly: "#6a606a" }, { b: "#f4f1ea", d: "#2f2a30", belly: "#ffffff" }];
const Cat: React.FC<AP> = ({ f, state, v, seed }) => {
  const c = CAT_COATS[v % 3];
  const ph = state === "walk" ? f * 0.36 + seed : 0;
  const rest = state === "rest";
  const groom = state === "groom";
  const tail = Math.sin(f / 9 + seed) * 12;
  return (
    <g>
      <Shadow rx={30} />
      {rest ? (
        <g>
          <ellipse cx={0} cy={-16} rx={34} ry={17} fill={c.b} {...line(4)} />
          <path d={`M 30,-8 Q 52,-8 38,${-24 + Math.sin(f / 30) * 1}`} fill="none" stroke={INK} strokeWidth={11} strokeLinecap="round" />
          <path d={`M 30,-8 Q 52,-8 38,-24`} fill="none" stroke={c.d} strokeWidth={6} strokeLinecap="round" />
          <g transform="translate(-26 -22)"><circle r={14} fill={c.b} {...line(4)} /><path d="M -6,-2 q 3,2 6,0" fill="none" stroke={INK} strokeWidth={2.4} strokeLinecap="round" /><path d="M -12,-10 L -13,-24 L -2,-14 Z M 12,-10 L 13,-24 L 2,-14 Z" fill={c.b} {...line(3.2)} /></g>
        </g>
      ) : (
        <g>
          <g transform={`rotate(${tail} -34 -30)`}><path d="M -34,-30 Q -64,-34 -58,-64" fill="none" stroke={INK} strokeWidth={10} strokeLinecap="round" /><path d="M -34,-30 Q -64,-34 -58,-64" fill="none" stroke={c.d} strokeWidth={5.4} strokeLinecap="round" /></g>
          {leg(-22, -26, 26, ph + 3, 10, c.d, c.d, 6)}{leg(22, -26, 26, ph, 10, c.d, c.d, 6)}
          <path d="M -36,-32 Q -38,-52 -8,-50 L 22,-50 Q 38,-46 36,-32 Q 20,-20 -6,-22 Q -32,-20 -36,-32 Z" fill={c.b} {...line(4)} />
          {D("M -20,-48 q 3,6 0,10 M -6,-50 q 3,6 0,12 M 8,-50 q 3,6 0,12", 2.4, 0.32)}
          <g transform={`translate(${groom ? 34 : 38} ${groom ? -36 : -54}) rotate(${groom ? 40 + Math.sin(f / 4) * 6 : 0})`}>
            <circle r={15} fill={c.b} {...line(4)} />
            <path d="M -12,-8 L -13,-24 L -2,-14 Z M 12,-8 L 13,-24 L 2,-14 Z" fill={c.b} {...line(3.2)} />
            <ellipse cx={-5} cy={-2} rx={2.4} ry={groom ? 0.8 : 3.4} fill="#f0d890" stroke={INK} strokeWidth={1.8} /><ellipse cx={6} cy={-2} rx={2.4} ry={groom ? 0.8 : 3.4} fill="#f0d890" stroke={INK} strokeWidth={1.8} />
            <path d="M -1,4 L 1,4 L 0,6 Z" fill="#d9708a" />
            <path d="M -10,3 L -20,1 M -10,6 L -20,8 M 10,3 L 20,1 M 10,6 L 20,8" stroke={INK} strokeWidth={1.6} />
          </g>
          {leg(-30, -26, 26, ph, 10, c.b, c.b, 6)}{leg(30, -26, 26, ph + 3, 10, c.b, c.b, 6)}
        </g>
      )}
    </g>
  );
};

const Rat: React.FC<AP> = ({ f, state, seed }) => {
  const run = state === "walk" ? Math.sin(f * 1.2 + seed) * 2 : 0;
  return (
    <g>
      <Shadow rx={18} />
      <path d="M -22,-10 Q -48,-8 -52,-26" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
      <path d="M -22,-10 Q -48,-8 -52,-26" fill="none" stroke="#d9a0a0" strokeWidth={2.6} strokeLinecap="round" />
      <path d={`M -24,-6 Q -22,-26 0,-26 Q 20,-24 24,-12 L 30,-8 L 22,-4 Q 0,${-2 + run} -24,-6 Z`} fill="#7a6a62" {...line(3.6)} />
      <path d="M 18,-20 L 14,-30 L 22,-24 Z" fill="#d9a0a0" {...line(2.6)} />
      {C(18, -14, 2, INK, 0.6)}{C(31, -8, 1.8, "#d9708a", 1)}
    </g>
  );
};

/* ───────────── birds ───────────── */
const Bird: React.FC<{ p: AP; body: string; wing: string; belly?: string; beak: string; legc?: string; size: number; tail?: number; crest?: string; head?: number; long?: boolean; ring?: boolean; bar?: string }> = ({ p, body, wing, belly, beak, legc = "#b9783a", size, tail = 18, crest, head = 1, long, ring }) => {
  const { f, state, seed } = p;
  const s = size;
  const flying = state === "fly";
  const peck = state === "peck" ? Math.max(0, Math.sin(f / 3.4 + seed)) : 0;
  const hop = state === "hop" ? Math.abs(Math.sin(f * 0.3 + seed)) * 8 : 0;
  const walk = state === "walk" ? Math.sin(f * 0.36 + seed) : 0;
  const flap = flying ? Math.sin(f * 0.9) : 0;
  const legL = long ? 40 : 14;
  const bodyY = -(legL + 14 * s) - (flying ? 40 : 0) - hop;
  return (
    <g>
      {!flying && <Shadow rx={14 * s} />}
      {!flying && [[-5, walk], [5, -walk]].map(([x, w], i) => <path key={i} d={`M ${x},${bodyY + 8 * s} L ${Number(x) + Number(w) * 5},0 l 5,0`} fill="none" stroke={legc} strokeWidth={3} strokeLinecap="round" />)}
      <path d={`M ${-14 * s},${bodyY} L ${-14 * s - tail},${bodyY - 4 * s - (flying ? flap * 3 : 0)} L ${-14 * s - tail * 0.9},${bodyY + 8 * s} Z`} fill={wing} {...line(3)} />
      <g transform={`translate(0 ${bodyY}) rotate(${peck * 40 + (long && state === "alert" ? -6 : 0)})`}>
        <path d={`M ${-14 * s},0 Q ${-12 * s},${-16 * s} ${4 * s},${-14 * s} Q ${16 * s},${-12 * s} ${15 * s},${long ? -10 * s : 2 * s} Q ${12 * s},${14 * s} 0,${14 * s} Q ${-12 * s},${12 * s} ${-14 * s},0 Z`} fill={body} {...line(3.6)} />
        {belly && <path d={`M ${-6 * s},${10 * s} Q ${6 * s},${14 * s} ${13 * s},${2 * s} Q ${4 * s},${6 * s} ${-6 * s},${10 * s} Z`} fill={belly} />}
        <g transform={`rotate(${flying ? flap * -44 : state === "alert" ? -6 : 0} ${-2 * s} ${-4 * s})`}>
          <path d={`M ${-10 * s},${-4 * s} Q ${-2 * s},${-12 * s} ${8 * s},${-2 * s} Q ${0},${10 * s} ${-12 * s},${6 * s} Z`} fill={wing} {...line(3)} />
        </g>
      </g>
      <g transform={`translate(${12 * s} ${bodyY - (long ? 22 * s : 10 * s) + peck * 12 * s * (long ? 0.5 : 1)})`}>
        {long && <path d={`M ${-6 * s},${long ? 24 * s : 0} Q ${-2 * s},${12 * s} 0,0`} fill="none" stroke={INK} strokeWidth={9 * s * 0.55 + 3} strokeLinecap="round" />}
        {long && <path d={`M ${-6 * s},${24 * s} Q ${-2 * s},${12 * s} 0,0`} fill="none" stroke={body} strokeWidth={9 * s * 0.55} strokeLinecap="round" />}
        <circle r={7.5 * s * head} fill={body} {...line(3.2)} />
        {crest && <path d={`M ${-6 * s},${-6 * s} L ${-14 * s},${-14 * s} L ${-2 * s},${-8 * s} Z`} fill={crest} {...line(2.6)} />}
        <path d={`M ${6 * s * head},${-2 * s} L ${(long ? 20 : 13) * s},${long ? 2 * s : 1 * s} L ${6 * s * head},${3 * s} Z`} fill={beak} {...line(2.4)} />
        <circle cx={2.4 * s} cy={-2 * s} r={1.7} fill={INK} />
        {ring && <path d={`M ${-3 * s},${3 * s} Q ${1 * s},${6 * s} ${5 * s},${3 * s}`} fill="none" stroke="#d9708a" strokeWidth={2} />}
      </g>
    </g>
  );
};

const Hen: React.FC<AP & { rooster?: boolean; chick?: boolean }> = (p) => {
  const { f, state, v, seed, rooster, chick } = p;
  const cols = rooster ? [{ b: "#a8421f", w: "#2f6b57" }, { b: "#c98a2c", w: "#8a3b2a" }] : [{ b: "#c98a52", w: "#a8683a" }, { b: "#f1e8d8", w: "#d8c9b0" }, { b: "#6a4a38", w: "#3a2a30" }];
  const c = cols[v % cols.length];
  const k = chick ? 0.38 : rooster ? 1.18 : 1;
  const peck = state === "peck" ? Math.max(0, Math.sin(f / 3.2 + seed)) : 0;
  const w = state === "walk" ? Math.sin(f * 0.4 + seed) : 0;
  const bodyCol = chick ? "#f4d85a" : c.b;
  return (
    <g transform={`scale(${k})`}>
      <Shadow rx={26} />
      {[[-5, w], [7, -w]].map(([x, ww], i) => <path key={i} d={`M ${x},-24 L ${Number(x) + Number(ww) * 7},0 l 7,0 M ${Number(x) + Number(ww) * 7},0 l 3,-4`} fill="none" stroke="#d6a43b" strokeWidth={3.6} strokeLinecap="round" />)}
      {rooster && <g>{[0, 1, 2].map((i) => <path key={i} d={`M -22,-40 Q ${-46 - i * 4},${-56 - i * 12} ${-44 - i * 6},${-18 - i * 8}`} fill="none" stroke={INK} strokeWidth={10 - i} strokeLinecap="round" />)}{[0, 1, 2].map((i) => <path key={i} d={`M -22,-40 Q ${-46 - i * 4},${-56 - i * 12} ${-44 - i * 6},${-18 - i * 8}`} fill="none" stroke={["#2f6b57", "#d9503f", "#e3a83b"][i]} strokeWidth={5 - i} strokeLinecap="round" />)}</g>}
      {!rooster && <path d="M -22,-34 L -38,-48 L -34,-26 Z" fill={c.w} {...line(3.4)} />}
      <g transform={`rotate(${peck * 38} 14 -44)`}>
        <path d="M -24,-30 Q -26,-56 0,-56 Q 22,-56 26,-40 Q 20,-22 0,-20 Q -22,-18 -24,-30 Z" fill={bodyCol} {...line(4)} />
        {!chick && <path d="M -12,-36 Q 0,-48 14,-36 Q 2,-26 -12,-36 Z" fill={c.w} {...line(3)} />}
        <g transform="translate(18 -60)">
          <circle r={9.5} fill={bodyCol} {...line(3.6)} />
          {!chick && <path d="M -3,-8 Q 0,-20 4,-15 Q 7,-22 9,-12 Z" fill="#d9503f" {...line(2.6)} />}
          <path d="M 8,-1 L 19,1 L 8,4 Z" fill="#e3a83b" {...line(2.4)} />
          {!chick && <path d="M 8,5 Q 10,13 5,12 Z" fill="#d9503f" {...line(2.2)} />}
          {C(3, -2, 1.9, INK, 0.5)}
        </g>
      </g>
    </g>
  );
};

const Duck: React.FC<AP & { ling?: boolean }> = (p) => {
  const { f, state, v, seed, ling } = p;
  const cols = [{ b: "#f4f1ea", w: "#d8c9b0", beak: "#e3a83b" }, { b: "#9a7a52", w: "#6a4a30", beak: "#e8c040" }, { b: "#6a5a4a", w: "#3a2f34", beak: "#e3a83b" }];
  const c = ling ? { b: "#f4d85a", w: "#e3b830", beak: "#e3872f" } : cols[v % 3];
  const k = ling ? 0.42 : 1;
  const swim = state === "swim";
  const peck = state === "peck" ? Math.max(0, Math.sin(f / 4 + seed)) : 0;
  const w = state === "walk" ? Math.sin(f * 0.3 + seed) : 0;
  const bob = swim ? Math.sin(f / 12 + seed) * 1.6 : state === "walk" ? Math.abs(w) * -2 : 0;
  const groom = state === "groom";
  return (
    <g transform={`scale(${k})`}>
      {swim ? (
        <g>
          <ellipse cx={0} cy={4} rx={44 + Math.sin(f / 10) * 3} ry={7} fill="none" stroke={CREAM} strokeOpacity={0.7} strokeWidth={3} />
          <ellipse cx={0} cy={4} rx={60 + Math.sin(f / 10) * 4} ry={10} fill="none" stroke={CREAM} strokeOpacity={0.35} strokeWidth={2.4} />
        </g>
      ) : (
        <>{<Shadow rx={30} />}{[[-6, w], [8, -w]].map(([x, ww], i) => <path key={i} d={`M ${x},-16 L ${Number(x) + Number(ww) * 6},0 l 10,0 l -2,-3`} fill="#e3872f" {...line(2.6)} />)}</>
      )}
      <g transform={`translate(0 ${(swim ? 0 : -18) + bob})`}>
        <path d="M -34,-8 Q -42,-20 -30,-22 Q -24,-8 -20,-8 Z" fill={c.w} {...line(3.4)} />
        <path d="M -32,-6 Q -34,-30 -4,-30 Q 26,-30 30,-8 Q 20,10 -6,10 Q -30,10 -32,-6 Z" fill={c.b} {...line(4)} />
        <path d={`M -16,-10 Q 0,-26 18,-12 Q 4,2 -16,-10 Z`} fill={c.w} {...line(3)} transform={groom ? `rotate(${Math.sin(f / 3) * 8} 0 -10)` : ""} />
        <g transform={`translate(${groom ? -6 : 26} ${groom ? -26 : -36 + peck * 26}) rotate(${groom ? 130 : peck * 30})`}>
          <path d={`M -4,${groom ? 22 : 24} Q 2,12 0,2`} fill="none" stroke={INK} strokeWidth={13} strokeLinecap="round" />
          <path d={`M -4,${groom ? 22 : 24} Q 2,12 0,2`} fill="none" stroke={c.b} strokeWidth={8} strokeLinecap="round" />
          <circle r={9} fill={c.b} {...line(3.6)} />
          <path d="M 6,-1 Q 20,-1 20,4 Q 12,8 6,5 Z" fill={c.beak} {...line(3)} />
          {C(2, -3, 1.9, INK, 0.5)}
        </g>
      </g>
    </g>
  );
};

/** One entry point for every animal */
export const Animal: React.FC<{ kind: AnimalKind; x?: number; y?: number; s?: number; flip?: boolean; f?: number; state?: AState; v?: number; seed?: number }> = ({ kind, x = 0, y = 0, s = 1, flip, f = 0, state = "stand", v = 0, seed = 0 }) => {
  const p: AP = { f, state, v, seed };
  let node: React.ReactNode;
  switch (kind) {
    case "cow": node = <Cow {...p} />; break;
    case "ox": node = <Cow {...p} hump />; break;
    case "calf": node = <Cow {...p} calf />; break;
    case "buffalo": node = <Cow {...p} buffalo />; break;
    case "goat": node = <Goat {...p} />; break;
    case "kid": node = <Goat {...p} kid />; break;
    case "sheep": node = <Sheep {...p} />; break;
    case "dog": node = <Dog {...p} />; break;
    case "cat": node = <Cat {...p} />; break;
    case "rat": node = <Rat {...p} />; break;
    case "hen": node = <Hen {...p} />; break;
    case "rooster": node = <Hen {...p} rooster />; break;
    case "chick": node = <Hen {...p} chick />; break;
    case "duck": node = <Duck {...p} />; break;
    case "duckling": node = <Duck {...p} ling />; break;
    case "pigeon": node = <Bird p={p} body={["#8a94a8", "#e8e2d2", "#6a6a78"][v % 3]} wing={["#5a6478", "#c9c2b0", "#3a3a48"][v % 3]} belly="#b9a8c8" beak="#6a5a5a" legc="#d9708a" size={0.9} tail={14} />; break;
    case "crow": node = <Bird p={p} body="#2b2630" wing="#1a161e" beak="#2b2630" legc="#2b2630" size={1.15} tail={22} />; break;
    case "myna": node = <Bird p={p} body="#7a5a42" wing="#4a3a32" belly="#a88a68" beak="#e3b830" legc="#e3b830" size={0.95} tail={14} />; break;
    case "sparrow": node = <Bird p={p} body="#b08a5a" wing="#7a5a38" belly="#e0d4b8" beak="#6a5a4a" legc="#b9783a" size={0.6} tail={10} />; break;
    case "egret": node = <Bird p={p} body="#fbfaf4" wing="#e8e6dc" beak="#e3b830" legc="#3a3a3f" size={1.1} tail={10} long />; break;
    case "heron": node = <Bird p={p} body="#c8b08a" wing="#f4f1ea" beak="#d6b030" legc="#8a9a4a" size={0.95} tail={8} long />; break;
    case "kingfisher": node = <Bird p={p} body="#2f8fb8" wing="#1f6a8a" belly="#e3872f" beak="#d9503f" legc="#d9503f" size={0.8} tail={8} head={1.3} />; break;
    case "parakeet": node = <Bird p={p} body="#6aa84a" wing="#4a8a3a" belly="#a8c860" beak="#d9503f" legc="#a8a89a" size={0.85} tail={30} ring />; break;
  }
  return <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>{node}</g>;
};

export { Fish };
export type { FishKind };
