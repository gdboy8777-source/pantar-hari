import React from "react";
import type { Layer, SceneCtx, SceneDef, Spot } from "../engine/types";
import { BananaPlant, Cloud, CNG, Counter, INK, Palm, Rickshaw, Sign, Steam, Tree } from "../engine/furniture";
import { frand } from "../engine/math";
import { PropBD } from "./props";
import { Animal, type AnimalKind, type AState } from "./animals";
import { Fish, type FishKind } from "./fish";
import { Sign as SignBD, hash01, sh } from "./kit";

export type Mood = "morning" | "noon" | "evening" | "night" | "rain";
const MOODS: Record<Mood, { top: string; bot: string; warm: string; dark: number; rain?: boolean; lamps?: boolean; tint?: string }> = {
  morning: { top: "#bfe0ea", bot: "#fbe7bd", warm: "rgba(255,226,170,0.12)", dark: 0.16 },
  noon: { top: "#9fd0ea", bot: "#eaf3ee", warm: "rgba(255,244,200,0.06)", dark: 0.1 },
  evening: { top: "#f0a272", bot: "#f8d99a", warm: "rgba(255,170,90,0.22)", dark: 0.3, lamps: true },
  night: { top: "#1d2744", bot: "#3b3f68", warm: "rgba(255,190,110,0.12)", dark: 0.5, lamps: true, tint: "rgba(20,30,70,0.28)" },
  rain: { top: "#7f929e", bot: "#c3cdd0", warm: "rgba(180,200,210,0.14)", dark: 0.36, rain: true, tint: "rgba(70,90,110,0.18)" },
};
export const MOOD_BN: Record<Mood, string> = { morning: "সকাল", noon: "দুপুর", evening: "গোধূলি", night: "রাত", rain: "বৃষ্টি" };

const Sky: React.FC<{ m: Mood; id: string; f: number; clouds?: number }> = ({ m, id, f, clouds = 3 }) => {
  const c = MOODS[m];
  return (
    <g>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c.top} /><stop offset="1" stopColor={c.bot} /></linearGradient>
      </defs>
      <rect x={-400} y={-300} width={2720} height={1000} fill={`url(#${id})`} />
      {m === "night" && Array.from({ length: 36 }).map((_, i) => <circle key={i} cx={frand("st", i) * 2400 - 200} cy={frand("sy", i) * 360} r={1.4 + frand("sr", i) * 1.6} fill="#fffaf0" opacity={0.5 + 0.4 * Math.sin(f / 9 + i)} />)}
      {m === "night" && <g><circle cx={1500} cy={140} r={46} fill="#fff3d0" stroke={INK} strokeWidth={4} /><circle cx={1520} cy={128} r={40} fill="#3a3f68" opacity={0.25} /></g>}
      {m === "evening" && <circle cx={420} cy={470} r={90} fill="#ffd98a" opacity={0.85} />}
      {Array.from({ length: clouds }).map((_, i) => <Cloud key={i} x={240 + i * 620} y={110 + (i % 2) * 90} f={f} s={1 + (i % 3) * 0.2} speed={0.1 + i * 0.03} color={m === "rain" ? "#aeb8bf" : m === "night" ? "#4a5078" : m === "evening" ? "#f7c9a4" : "#ffffff"} />)}
    </g>
  );
};

const Ground: React.FC<{ y: number; c1: string; c2: string; id: string; m: Mood }> = ({ y, c1, c2, id, m }) => (
  <g>
    <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c1} /><stop offset="1" stopColor={c2} /></linearGradient></defs>
    <rect x={-400} y={y} width={2720} height={600} fill={`url(#${id})`} />
    <path d={`M -400,${y} H 2320`} stroke={INK} strokeWidth={5} />
    {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <path key={i} d={`M ${-200 + i * 330 + (i % 3) * 40},${y + 60 + (i % 4) * 36} q 40,-8 90,0`} stroke={INK} strokeOpacity={0.16} strokeWidth={3} fill="none" />)}
    {m === "rain" && [[420, y + 130, 80], [1180, y + 170, 110], [1650, y + 120, 70]].map(([x, yy, w], i) => <ellipse key={i} cx={x} cy={yy} rx={w} ry={w * 0.14} fill="#8fb8c8" opacity={0.6} stroke={INK} strokeOpacity={0.4} strokeWidth={2.5} />)}
  </g>
);

/** House kit – distinct roof profile, wall material, plinth and veranda depth */
type HouseKind = "tin" | "chhoner" | "mud" | "brick" | "bamboo" | "halfbrick";
export const House: React.FC<{ x: number; y: number; w: number; h?: number; kind: HouseKind; plinth?: number; seed?: number; lit?: boolean; doorX?: number }> = ({ x, y, w, h = 190, kind, plinth = 0, seed = 1, lit, doorX }) => {
  const base = y - plinth;
  const wall = { tin: "#c9a98a", chhoner: "#c8a874", mud: "#b98f68", brick: "#d8b89a", bamboo: "#d3b46e", halfbrick: "#d7c4a8" }[kind];
  const dx = doorX ?? x + w * 0.5;
  const glow = lit ? "#ffd98a" : "#5a4a50";
  return (
    <g>
      {plinth > 0 && <g><rect x={x - 26} y={base} width={w + 52} height={plinth} fill="#b98a62" stroke={INK} strokeWidth={5} /><path d={`M ${x - 26},${base + 14} H ${x + w + 26}`} stroke={INK} strokeOpacity={0.18} strokeWidth={3} /></g>}
      {/* walls */}
      <rect x={x} y={base - h} width={w} height={h} fill={wall} stroke={INK} strokeWidth={5} />
      {kind === "bamboo" && Array.from({ length: Math.floor(w / 18) }).map((_, i) => <path key={i} d={`M ${x + 9 + i * 18},${base - h} V ${base}`} stroke={INK} strokeOpacity={0.3} strokeWidth={3} />)}
      {kind === "bamboo" && [0.3, 0.6].map((u) => <path key={u} d={`M ${x},${base - h * u} H ${x + w}`} stroke={INK} strokeOpacity={0.3} strokeWidth={3} />)}
      {kind === "mud" && <g><path d={`M ${x + 30},${base - h + 20} l 16,50 l -10,40 M ${x + w - 60},${base - h + 30} l -8,40 l 14,38`} stroke={INK} strokeOpacity={0.35} strokeWidth={3} fill="none" /><rect x={x + w * 0.62} y={base - h * 0.55} width={w * 0.22} height={h * 0.3} fill="#a47a52" opacity={0.7} /><rect x={x} y={base - 24} width={w} height={24} fill="#8a5a38" opacity={0.35} /></g>}
      {(kind === "brick" || kind === "halfbrick") && Array.from({ length: 6 }).map((_, i) => <path key={i} d={`M ${x},${base - h + 22 + i * 30} H ${x + w}`} stroke={INK} strokeOpacity={0.14} strokeWidth={3} />)}
      {kind === "tin" && Array.from({ length: Math.floor(w / 28) }).map((_, i) => <path key={i} d={`M ${x + 14 + i * 28},${base - h} V ${base}`} stroke={INK} strokeOpacity={0.18} strokeWidth={3} />)}
      {/* door + window */}
      <rect x={dx - 36} y={base - 128} width={72} height={128} fill="#6b3e3a" stroke={INK} strokeWidth={5} />
      <circle cx={dx + 22} cy={base - 66} r={5} fill="#e3a83b" stroke={INK} strokeWidth={2.5} />
      <rect x={x + 22} y={base - h + 56} width={64} height={58} fill={glow} stroke={INK} strokeWidth={5} />
      <path d={`M ${x + 54},${base - h + 56} V ${base - h + 114} M ${x + 22},${base - h + 85} H ${x + 86}`} stroke={INK} strokeWidth={3.5} />
      {kind === "brick" && <rect x={x + w - 96} y={base - h + 56} width={64} height={58} fill={glow} stroke={INK} strokeWidth={5} />}
      {/* roof */}
      {kind === "tin" || kind === "bamboo" || kind === "halfbrick" ? (
        <g>
          <path d={`M ${x - 36},${base - h + 8} L ${x + w * 0.5},${base - h - 78 - (seed % 3) * 8} L ${x + w + 36},${base - h + 8} Z`} fill={seed % 2 ? "#a8aaac" : "#b3a590"} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          {Array.from({ length: Math.floor(w / 24) }).map((_, i) => <path key={i} d={`M ${x - 20 + i * 26},${base - h + 4} L ${x + w * 0.5 + (i * 26 - w * 0.5) * 0.05},${base - h - 74 - (seed % 3) * 8}`} stroke={INK} strokeOpacity={0.2} strokeWidth={2.5} />)}
          <path d={`M ${x + w * 0.2},${base - h - 6} q 16,-18 40,-6 q -6,22 -30,22 Z`} fill="#a4572f" opacity={0.55} />
        </g>
      ) : kind === "chhoner" ? (
        <g>
          <path d={`M ${x - 46},${base - h + 18} Q ${x + 10},${base - h - 40} ${x + w * 0.5},${base - h - 128} Q ${x + w - 10},${base - h - 40} ${x + w + 46},${base - h + 18} Q ${x + w * 0.5},${base - h + 40} ${x - 46},${base - h + 18} Z`} fill="#d3b868" stroke={INK} strokeWidth={5} />
          {Array.from({ length: 12 }).map((_, i) => <path key={i} d={`M ${x - 20 + i * (w + 40) / 11},${base - h + 20} L ${x + w * 0.5 + (i - 5.5) * 8},${base - h - 120}`} stroke={INK} strokeOpacity={0.22} strokeWidth={2.5} />)}
          <path d={`M ${x + w * 0.5 - 14},${base - h - 128} q 14,-20 28,0`} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
        </g>
      ) : kind === "mud" ? (
        <g>
          <path d={`M ${x - 30},${base - h + 4} L ${x + 24},${base - h - 70} L ${x + w - 24},${base - h - 70} L ${x + w + 30},${base - h + 4} Z`} fill="#c4a66a" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          {Array.from({ length: 9 }).map((_, i) => <path key={i} d={`M ${x - 10 + i * (w + 20) / 8},${base - h} l ${(i - 4) * 4},-66`} stroke={INK} strokeOpacity={0.25} strokeWidth={2.5} />)}
        </g>
      ) : (
        <g>
          <rect x={x - 10} y={base - h - 22} width={w + 20} height={24} fill="#b9aa98" stroke={INK} strokeWidth={5} />
          <PropBD id="water-tank" x={x + w - 60} y={base - h - 22} s={1} />
          <PropBD id="satellite-dish" x={x + 50} y={base - h - 22} s={1} />
        </g>
      )}
    </g>
  );
};

const Lamp: React.FC<{ x: number; y: number; f: number; on: boolean; r?: number }> = ({ x, y, f, on, r = 110 }) =>
  on ? (
    <g>
      <circle cx={x} cy={y} r={r + Math.sin(f / 5 + x) * 4} fill="#ffe08a" opacity={0.22} />
      <circle cx={x} cy={y} r={9} fill="#ffe08a" stroke={INK} strokeWidth={3} />
    </g>
  ) : null;

const RainOverlay: React.FC<{ f: number; n?: number }> = ({ f, n = 90 }) => (
  <g opacity={0.5} stroke="#e8f4f8" strokeWidth={2.4} strokeLinecap="round">
    {Array.from({ length: n }).map((_, i) => {
      const x = ((frand("rx", i) * 2300 + f * 3.2) % 2300) - 200;
      const y = ((frand("ry", i) * 1300 + f * 30 * (0.8 + frand("rs", i) * 0.5)) % 1300) - 120;
      return <line key={i} x1={x} y1={y} x2={x - 10} y2={y + 36} />;
    })}
  </g>
);

const FLOOR = { y0: 884, y1: 1010, s0: 0.98, s1: 1.05 };
const stand = (id: string, x: number, y: number, face: 1 | -1, why: string, extra: Partial<Spot> = {}): Spot => ({ id, kind: "stand", x, y, face, why, roles: ["*"], ...extra });
const sit = (id: string, x: number, y: number, seatH: number, face: 1 | -1, why: string): Spot => ({ id, kind: "sit", x, y, seatH, face, why, roles: ["*"] });

type Build = (m: Mood) => SceneDef;
const finish = (id: string, name: string, en: string, blurb: string, m: Mood, parts: Omit<SceneDef, "id" | "name" | "en" | "blurb" | "time" | "grade" | "floor" | "bounds">): SceneDef => {
  const mm = MOODS[m];
  const Ov = parts.Overlay;
  return {
    id, name: `${name} · ${MOOD_BN[m]}`, en: `${en} (${m})`, blurb, time: MOOD_BN[m], floor: FLOOR, bounds: { x0: 0, x1: 1920 },
    grade: { warm: mm.warm, dark: mm.dark },
    ...parts,
    // colour mood is owned by engine/grade.ts (scene-local, never above faces); rain is a Weather layer behind the actors
    Overlay: Ov,
    Weather: mm.rain ? ({ ctx }) => <RainOverlay f={ctx.f} /> : undefined,
  };
};

/* ═════════ 1. Fish market (আড়ত / মাছের বাজার) ═════════ */
const Stall: React.FC<{ x: number; y: number; w: number; tarp: string; kinds: FishKind[]; seed: number; f: number; label: string; ice?: boolean }> = ({ x, y, w, tarp, kinds, seed, f, label, ice = true }) => (
  <g>
    <rect x={x - w / 2} y={y - 150} width={w} height={150} fill="#7a5638" stroke={INK} strokeWidth={5} />
    <rect x={x - w / 2 - 8} y={y - 160} width={w + 16} height={16} fill="#a07448" stroke={INK} strokeWidth={5} />
    <path d={`M ${x - w / 2},${y - 150} h ${w} v 40 h -${w}`} fill="#3b5a7c" opacity={0.2} />
    {ice && <rect x={x - w / 2 + 14} y={y - 176} width={w - 28} height={20} fill="#e8f4f8" stroke={INK} strokeWidth={4} />}
    {kinds.map((k, i) => (
      <g key={i} transform={`translate(${x - w / 2 + 50 + (i * (w - 100)) / Math.max(1, kinds.length - 1)} ${y - 184 - (i % 2) * 5}) rotate(${((i * 7 + seed * 3) % 15) - 7}) scale(${i % 2 ? -1 : 1} 1)`}><Fish kind={k} scale={0.9} dead /></g>
    ))}
    <PropBD id="fish-basket-live" x={x - w / 2 + 40} y={y + 6} s={0.9} f={f} />
    <PropBD id="plastic-crate" x={x + w / 2 - 50} y={y + 4} s={1.2} v={seed} />
    <g transform={`translate(${x} ${y - 138})`}><SignBD w={w - 40} h={34} fill={tarp} text={label} size={22} /></g>
  </g>
);

const fishMarket: Build = (m) => {
  const stalls = [
    { x: 300, kinds: ["hilsa", "hilsa", "hilsa"] as FishKind[], tarp: "#2f7f7a", label: "ইলিশ ঘর" },
    { x: 800, kinds: ["rohu", "katla", "mrigal"] as FishKind[], tarp: "#a14f63", label: "রুই-কাতলা আড়ত" },
    { x: 1300, kinds: ["koi", "magur", "shing", "tengra"] as FishKind[], tarp: "#3b6ea5", label: "মিঠা পানির মাছ" },
    { x: 1720, kinds: ["prawn", "pangas", "tilapia"] as FishKind[], tarp: "#c9573b", label: "চিংড়ি-পাঙ্গাস" },
  ];
  const Back: SceneDef["Back"] = ({ ctx }) => {
    const f = ctx.f;
    return (
      <g>
        <Sky m={m} id={`fm-sky-${m}`} f={f} />
        {/* river + boats at far edge */}
        <rect x={-400} y={470} width={2720} height={150} fill="#7fb0c4" stroke={INK} strokeWidth={5} />
        {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M ${i * 460 - 200 + ((f * 0.4) % 60)},${510 + (i % 2) * 40} q 40,-10 80,0`} stroke="#e8f4f8" strokeWidth={3} fill="none" opacity={0.6} />)}
        {[{ x: 380, s: 1 }, { x: 1250, s: 0.8 }].map((b, i) => (
          <g key={i} transform={`translate(${b.x} ${560 + Math.sin(f / 22 + i) * 3}) scale(${b.s})`}>
            <path d="M -120,-10 Q 0,40 120,-10 L 100,-34 L -100,-34 Z" fill="#6a4a30" stroke={INK} strokeWidth={5} />
            <path d="M -20,-34 L -20,-110 M -20,-110 L 50,-40 H -20 Z" stroke={INK} strokeWidth={4} fill="#f1e8d8" />
            <rect x={-70} y={-62} width={70} height={30} rx={6} fill="#d98a3a" stroke={INK} strokeWidth={4} />
          </g>
        ))}
        <Palm x={90} y={520} h={360} f={f} ph={1} lean={20} />
        <Palm x={1850} y={520} h={400} f={f} ph={3} lean={-24} />
        {/* wet concrete floor with drain and tin shed roof */}
        <rect x={-400} y={620} width={2720} height={420} fill="#9a9a96" stroke={INK} strokeWidth={5} />
        <rect x={-400} y={800} width={2720} height={260} fill="#8a8a88" />
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <ellipse key={i} cx={180 + i * 260} cy={880 + (i % 3) * 50} rx={90} ry={12} fill="#7fb0c4" opacity={0.45} />)}
        <path d="M -400,150 L 2320,150 L 2320,330 L -400,330 Z" fill="#a8aaac" stroke={INK} strokeWidth={6} />
        {Array.from({ length: 34 }).map((_, i) => <path key={i} d={`M ${-380 + i * 80},152 V 328`} stroke={INK} strokeOpacity={0.2} strokeWidth={3} />)}
        {[60, 640, 1260, 1860].map((x) => <rect key={x} x={x} y={150} width={14} height={560} fill="#8a5a38" stroke={INK} strokeWidth={4} />)}
        <PropBD id="hanging-bulb-string" x={700} y={340} f={f} s={1.6} />
        <PropBD id="hanging-bulb-string" x={1500} y={340} f={f} s={1.6} />
        <Lamp x={700} y={380} f={f} on={!!MOODS[m].lamps} />
        <Lamp x={1500} y={380} f={f} on={!!MOODS[m].lamps} />
        <g transform="translate(960 232)"><SignBD w={620} h={64} fill="#3b6ea5" text="কর্ণফুলী মাছ আড়ত · তাজা মাছ" size={34} /></g>
        <PropBD id="price-board" x={520} y={700} s={1.5} v={0} />
        <PropBD id="price-board" x={1480} y={700} s={1.5} v={1} />
      </g>
    );
  };
  const layers = (ctx: SceneCtx): Layer[] => [
    ...stalls.map((s, i) => ({ key: "stall" + i, y: 925, node: <Stall x={s.x} y={925} w={330} tarp={s.tarp} kinds={s.kinds} seed={i + 1} f={ctx.f} label={s.label} /> })),
    { key: "cutter", y: 1005, node: <g><PropBD id="boti-blade" x={1040} y={1004} s={1.2} /><PropBD id="fish-tray-ice" x={560} y={1010} s={1.2} v={1} /><PropBD id="weights-set" x={1130} y={1004} s={1} /></g> },
    { key: "cat", y: 990, node: <Animal kind="cat" x={1520} y={992} s={1.2} v={0} f={ctx.f} state="alert" seed={3} flip /> },
    { key: "crow", y: 500, node: <Animal kind="crow" x={1090} y={246} s={1.4} f={ctx.f} state="stand" seed={2} /> },
    { key: "scale", y: 880, node: <PropBD id="hanging-scale" x={800} y={800} s={1.5} f={ctx.f} /> },
  ];
  return finish(`fish-market:${m}`, "মাছের আড়ত", "Riverside fish market", "ইলিশ, রুই-কাতলা, কই-মাগুর আলাদা আলাদা স্টলে — ভেজা মেঝে, বরফ, বঁটি, দাঁড়িপাল্লা, নদীর পাড়ে নৌকা", m, {
    spots: [
      stand("stall-1", 300, 905, 1, "ইলিশের স্টলের পেছনে বিক্রেতা", { counter: true }),
      stand("stall-2", 800, 905, 1, "রুই-কাতলার স্টলের পেছনে", { counter: true }),
      stand("stall-3", 1300, 905, 1, "কই-মাগুরের স্টলের পেছনে", { counter: true }),
      stand("buyer-1", 520, 985, -1, "দর করতে সামনে দাঁড়িয়ে"),
      stand("buyer-2", 1020, 985, 1, "মাছ দেখে বাছাই করছে"),
      stand("buyer-3", 1540, 985, -1, "ক্রেতা"),
      sit("cutter", 1040, 985, 34, 1, "বঁটিতে মাছ কাটতে বসে"),
    ],
    blocked: stalls.map((s) => ({ x: s.x - 170, y: 770, w: 340, h: 156 })),
    points: { tray: { x: 800, y: 760 }, scale: { x: 800, y: 700 }, boti: { x: 1040, y: 930 }, "tray-1": { x: 300, y: 760 }, "tray-2": { x: 800, y: 760 }, "tray-3": { x: 1300, y: 760 }, counter: { x: 800, y: 800 }, cups: { x: 800, y: 800 }, sky: { x: 960, y: 200 } },
    entrances: { left: { x: -120, y: 985 }, right: { x: 2040, y: 985 } },
    Back, layers,
  });
};

/* ═════════ 2. Village homestead (গেরস্থ বাড়ি) ═════════ */
const homestead: Build = (m) => {
  const Back: SceneDef["Back"] = ({ ctx }) => {
    const f = ctx.f;
    const lit = !!MOODS[m].lamps || m === "rain";
    return (
      <g>
        <Sky m={m} id={`hs-sky-${m}`} f={f} />
        <g opacity={0.9}>
          <Tree x={140} y={640} s={1.3} f={f} color="#5a9250" /><Tree x={1760} y={650} s={1.1} f={f} ph={2} color="#6aa056" />
          <Palm x={1480} y={640} h={420} f={f} ph={1} lean={-26} /><Palm x={420} y={640} h={380} f={f} ph={4} lean={28} />
        </g>
        <Ground y={640} c1="#b9a070" c2="#9a7c50" id={`hs-g-${m}`} m={m} />
        {/* bamboo fence */}
        {Array.from({ length: 40 }).map((_, i) => <path key={i} d={`M ${-100 + i * 56},${640} v -${60 + (i % 3) * 8}`} stroke={INK} strokeWidth={9} strokeLinecap="round" />)}
        {Array.from({ length: 40 }).map((_, i) => <path key={i} d={`M ${-100 + i * 56},${640} v -${60 + (i % 3) * 8}`} stroke="#c8a64f" strokeWidth={5} strokeLinecap="round" />)}
        {/* main house: raised mud plinth + chhoner roof; kitchen: tin roof; cattle shed: bamboo */}
        <House x={160} y={800} w={430} h={190} kind="chhoner" plinth={46} seed={1} lit={lit} doorX={300} />
        <House x={1250} y={800} w={330} h={170} kind="tin" plinth={30} seed={2} lit={lit} doorX={1350} />
        <g transform="translate(0 4)"><House x={1640} y={800} w={250} h={150} kind="bamboo" seed={3} /></g>
        <g transform="translate(1700 810)"><Animal kind="cow" x={40} y={0} s={0.75} f={ctx.f} state="stand" v={0} seed={1} flip /></g>
        <PropBD id="hay-stack" x={1550} y={800} s={1} />
        <BananaPlant x={1190} y={820} s={1.1} f={f} /><BananaPlant x={640} y={820} s={1.0} f={f} ph={2} />
        <PropBD id="laundry-line" x={880} y={560} s={1.4} f={f} />
        {m === "rain" ? null : <PropBD id="jute-mat" x={800} y={940} s={1.1} v={0} />}
      </g>
    );
  };
  const layers = (ctx: SceneCtx): Layer[] => [
    { key: "chula", y: 930, node: <PropBD id="chula-stove" x={1330} y={934} s={1.5} f={ctx.f} /> },
    { key: "pot", y: 940, node: <g><PropBD id="aluminium-pot" x={1440} y={940} s={1.3} /><PropBD id="boti-blade" x={1210} y={950} s={0.9} /></g> },
    { key: "tubewell", y: 958, node: <PropBD id="tube-well" x={820} y={958} s={1.5} f={ctx.f} /> },
    { key: "pira", y: 950, node: <g><PropBD id="pira-low-stool" x={440} y={950} s={1.7} /><PropBD id="pira-low-stool" x={580} y={950} s={1.7} /></g> },
    { key: "buckets", y: 975, node: <g><PropBD id="water-bucket" x={700} y={976} s={1.3} v={0} /><PropBD id="matka-pot" x={925} y={976} s={1.2} /></g> },
    { key: "hens", y: 1000, node: <g><Animal kind="hen" x={1000 + Math.sin(ctx.f / 40) * 80} y={1000} s={1.2} f={ctx.f} state="peck" seed={1} v={0} /><Animal kind="rooster" x={1140} y={994} s={1.2} f={ctx.f} state="peck" seed={5} flip /><Animal kind="chick" x={1080} y={1004} s={1.5} f={ctx.f} state="peck" seed={2} /><Animal kind="goat" x={260} y={1002} s={1.1} f={ctx.f} state="graze" v={2} seed={4} /></g> },
    { key: "sack", y: 960, node: <PropBD id="jute-sack" x={1530} y={960} s={1.3} /> },
  ];
  return finish(`homestead:${m}`, "গেরস্থ বাড়ির উঠান", "Raised village homestead", "মাটির উঁচু ভিটায় ছনের ঘর, টিনের রান্নাঘর, গোয়াল, চুলা, টিউবওয়েল, হাঁস-মুরগি-ছাগল — প্রতিটি অংশ আলাদা উপকরণ ও গঠনের", m, {
    spots: [
      stand("veranda", 300, 905, 1, "বারান্দায় দাঁড়িয়ে"),
      sit("pira-1", 440, 950, 22, 1, "পিঁড়িতে বসে"),
      sit("pira-2", 580, 950, 22, -1, "অন্য পিঁড়িতে বসে"),
      stand("yard", 960, 985, 1, "উঠানের মাঝখানে"),
      stand("tube-well", 740, 985, 1, "টিউবওয়েলের পাশে"),
      stand("kitchen", 1270, 960, 1, "রান্নাঘরের চুলার পাশে"),
      stand("gate", 1760, 985, -1, "বেড়ার ফটকে"),
    ],
    blocked: [{ x: 1290, y: 850, w: 200, h: 100 }, { x: 790, y: 880, w: 60, h: 90 }],
    points: { chula: { x: 1330, y: 850 }, pot: { x: 1440, y: 880 }, "tube-well": { x: 820, y: 880 }, door: { x: 300, y: 740 }, handle: { x: 300, y: 740 }, sky: { x: 960, y: 200 }, mat: { x: 800, y: 940 }, sack: { x: 1530, y: 920 } },
    entrances: { left: { x: -120, y: 985 }, right: { x: 2040, y: 985 } },
    Back, layers,
  });
};

/* ═════════ 3. Pond ghat (পুকুর ঘাট) ═════════ */
const pondGhat: Build = (m) => {
  const Back: SceneDef["Back"] = ({ ctx }) => {
    const f = ctx.f;
    return (
      <g>
        <Sky m={m} id={`pg-sky-${m}`} f={f} />
        <Tree x={120} y={500} s={1.5} f={f} color="#4f8a4a" /><Palm x={300} y={520} h={470} f={f} ph={2} lean={-30} /><Palm x={1700} y={520} h={420} f={f} ph={1} lean={28} /><BananaPlant x={1850} y={560} s={1.3} f={f} />
        <rect x={-400} y={500} width={2720} height={100} fill="#8a9c5a" stroke={INK} strokeWidth={5} />
        {/* pond */}
        <path d="M -400,600 L 2320,600 L 2320,1040 L -400,1040 Z" fill="#7fb0b8" stroke={INK} strokeWidth={5} />
        <path d="M -400,600 H 2320" stroke={INK} strokeWidth={5} />
        {Array.from({ length: 14 }).map((_, i) => <path key={i} d={`M ${i * 190 - 200 + ((f * 0.5) % 40)},${650 + (i % 4) * 50} q 30,-8 60,0`} stroke="#e8f4f8" strokeWidth={3} fill="none" opacity={0.65} />)}
        {[[420, 690, 34], [560, 740, 26], [1500, 700, 38], [1620, 760, 28]].map(([x, y, r], i) => <g key={i}><ellipse cx={x} cy={y} rx={r} ry={r * 0.32} fill="#4f9a5a" stroke={INK} strokeWidth={3.5} /><circle cx={x + 6} cy={y - 8} r={7} fill="#f4c4d4" stroke={INK} strokeWidth={2.5} /></g>)}
        {/* bamboo bridge */}
        <g transform="translate(1000 640)"><path d="M -280,30 L 280,30" stroke={INK} strokeWidth={26} strokeLinecap="round" /><path d="M -280,30 L 280,30" stroke="#c8a64f" strokeWidth={18} strokeLinecap="round" /><path d="M -280,-44 L 280,-44" stroke={INK} strokeWidth={10} /><path d="M -280,-44 L 280,-44" stroke="#c8a64f" strokeWidth={5} />{[-240, -120, 0, 120, 240].map((x) => <path key={x} d={`M ${x},-44 V 36`} stroke={INK} strokeWidth={8} />)}</g>
        {/* ghat steps */}
        {[0, 1, 2, 3].map((i) => <g key={i}><rect x={640 - i * 24} y={880 + i * 30} width={640 + i * 48} height={32} fill={["#c9b8a0", "#bfae96", "#b5a48c", "#a89880"][i]} stroke={INK} strokeWidth={5} /></g>)}
        <rect x={600} y={820} width={720} height={66} fill="#9a8a72" stroke={INK} strokeWidth={5} />
        <PropBD id="rust-patch-tin" x={160} y={760} s={0.0001} />
        {/* house across */}
        <House x={1380} y={600} w={220} h={120} kind="tin" seed={2} lit={!!MOODS[m].lamps} />
      </g>
    );
  };
  const layers = (ctx: SceneCtx): Layer[] => [
    { key: "ducks", y: 780, node: <g>{[0, 1, 2].map((i) => <Animal key={i} kind="duck" x={420 + i * 70 + Math.sin(ctx.f / 50 + i) * 40} y={720 + i * 14} s={1.0} f={ctx.f} state="swim" v={i} seed={i} flip={i % 2 === 0} />)}{[0, 1].map((i) => <Animal key={i} kind="duckling" x={600 + i * 40 + Math.sin(ctx.f / 40) * 30} y={760 + i * 10} s={1} f={ctx.f} state="swim" seed={i} />)}</g> },
    { key: "egret", y: 700, node: <Animal kind="egret" x={1270} y={640} s={1.2} f={ctx.f} state="stand" seed={1} /> },
    { key: "kf", y: 650, node: <Animal kind="kingfisher" x={170} y={560} s={1.5} f={ctx.f} state="alert" /> },
    { key: "wash", y: 990, node: <g><PropBD id="water-bucket" x={760} y={1006} s={1.4} v={1} /><PropBD id="kolshi-carry" x={1180} y={1010} s={1.4} /><PropBD id="gamchha-folded" x={900} y={990} s={1.4} v={1} /></g> },
    { key: "cow", y: 1005, node: <Animal kind="buffalo" x={1540} y={1008} s={0.8} f={ctx.f} state="stand" v={1} seed={3} flip /> },
  ];
  return finish(`pond-ghat:${m}`, "পুকুর ঘাট", "Village pond ghat", "সিঁড়ি-ঘাটলা, বাঁশের সাঁকো, পদ্মপাতা, হাঁস, মাছরাঙা, বক — গ্রামের নারীদের থালা-বাসন ধোয়া আর কাপড় কাচার জায়গা", m, {
    spots: [
      sit("step", 960, 910, 30, 1, "ঘাটের সিঁড়িতে বসে"),
      sit("step-2", 800, 910, 30, 1, "ঘাটের সিঁড়িতে বসে"),
      stand("ghat-top", 1100, 975, -1, "ঘাটের ওপরে দাঁড়িয়ে"),
      stand("bank-L", 380, 990, 1, "পুকুরপাড়ে"),
      stand("bank-R", 1600, 995, -1, "পুকুরপাড়ে"),
    ],
    blocked: [],
    points: { water: { x: 960, y: 760 }, bucket: { x: 760, y: 990 }, sky: { x: 960, y: 200 } },
    entrances: { left: { x: -120, y: 990 }, right: { x: 2040, y: 995 } },
    Back, layers,
  });
};

/* ═════════ 4. Mosque yard / mandir ═════════ */
const sacred = (temple: boolean): Build => (m) => {
  const Back: SceneDef["Back"] = ({ ctx }) => {
    const f = ctx.f;
    return (
      <g>
        <Sky m={m} id={`ms-sky-${temple ? "t" : "m"}-${m}`} f={f} />
        <Tree x={1700} y={640} s={1.9} f={f} color="#3f7a4a" /><Tree x={160} y={640} s={1.4} f={f} ph={2} color="#4f8a4a" />
        <Ground y={640} c1="#c9b88e" c2="#a8946a" id={`ms-g-${temple ? "t" : "m"}-${m}`} m={m} />
        {!temple ? (
          <g>
            {/* mosque: central dome, two minarets, arched windows */}
            <rect x={560} y={300} width={800} height={360} fill="#f0e6d2" stroke={INK} strokeWidth={6} />
            <path d="M 660,300 Q 960,40 1260,300 Z" fill="#2f7f7a" stroke={INK} strokeWidth={6} />
            <rect x={950} y={60} width={20} height={50} fill="#e3a83b" stroke={INK} strokeWidth={4} />
            <path d="M 960,38 a 12,12 0 1 0 10,18 a 9,9 0 1 1 -10,-18" fill="#e3a83b" stroke={INK} strokeWidth={3} />
            {[500, 1420].map((x) => <g key={x}><rect x={x} y={170} width={50} height={490} fill="#f4efe4" stroke={INK} strokeWidth={6} /><path d={`M ${x - 8},170 Q ${x + 25},60 ${x + 58},170 Z`} fill="#2f7f7a" stroke={INK} strokeWidth={5} />{[260, 380, 500].map((y) => <rect key={y} x={x + 14} y={y} width={22} height={44} rx={11} fill="#5a4a50" stroke={INK} strokeWidth={3.5} />)}</g>)}
            {[640, 800, 1060, 1220].map((x) => <path key={x} d={`M ${x},640 V 470 Q ${x + 30},400 ${x + 60},470 V 640 Z`} fill={MOODS[m].lamps ? "#ffd98a" : "#7d93a3"} stroke={INK} strokeWidth={5} />)}
            <path d="M 880,640 V 500 Q 960,400 1040,500 V 640 Z" fill="#6b3e3a" stroke={INK} strokeWidth={6} />
            <g transform="translate(960 372)"><SignBD w={240} h={40} fill="#2f7f7a" text="বায়তুল আমান জামে মসজিদ" size={20} /></g>
          </g>
        ) : (
          <g>
            {/* mandir: tiered shikhara tower, painted base, bell */}
            <rect x={620} y={440} width={680} height={220} fill="#f4dcc0" stroke={INK} strokeWidth={6} />
            <rect x={620} y={600} width={680} height={60} fill="#c9573b" stroke={INK} strokeWidth={5} />
            {[0, 1, 2, 3].map((i) => <path key={i} d={`M ${700 + i * 20},${440 - i * 90} L ${960},${300 - i * 90 - 50} L ${1220 - i * 20},${440 - i * 90} Z`} fill={["#e3872f", "#d9503f", "#e3a83b", "#c9573b"][i]} stroke={INK} strokeWidth={5} />)}
            <path d="M 960,-96 V -140 M 940,-120 H 980" stroke={INK} strokeWidth={5} />
            <path d="M 860,660 V 520 Q 960,440 1060,520 V 660 Z" fill="#7a2f2a" stroke={INK} strokeWidth={6} />
            {[700, 1180].map((x) => <rect key={x} x={x} y={500} width={50} height={160} fill="#f1c07a" stroke={INK} strokeWidth={5} />)}
            <PropBD id="marigold-garland" x={960} y={500} s={1.8} /><PropBD id="oil-lamp-prodip" x={960} y={650} s={1.6} f={f} />
            <g transform="translate(960 150)"><SignBD w={240} h={40} fill="#c9573b" text="শ্রী শ্রী কালী মন্দির" size={22} /></g>
          </g>
        )}
        {/* pigeons on the roof */}
        <Lamp x={620} y={470} f={f} on={!!MOODS[m].lamps} r={70} />
      </g>
    );
  };
  const layers = (ctx: SceneCtx): Layer[] => [
    { key: "wudu", y: 940, node: temple ? <g><PropBD id="mango-leaf-kolshi" x={300} y={950} s={1.6} /><PropBD id="alpana-art" x={960} y={960} s={1.8} /></g> : <g><PropBD id="tube-well" x={300} y={950} s={1.5} f={ctx.f} /><PropBD id="water-bucket" x={240} y={960} s={1.3} v={2} /></g> },
    { key: "shoes", y: 960, node: <g><PropBD id="sandals-pair" x={1500} y={968} s={1.4} v={0} /><PropBD id="sandals-pair" x={1560} y={972} s={1.4} v={1} /><PropBD id="sandals-pair" x={1620} y={966} s={1.4} v={2} /></g> },
    { key: "mat", y: 905, node: temple ? null : <g><PropBD id="jainamaz" x={1000} y={966} s={1.5} v={0} /><PropBD id="quran-rehal" x={1180} y={960} s={1.5} /></g> },
    { key: "bench", y: 1000, node: <PropBD id="wooden-bench" x={1340} y={1004} s={1.5} /> },
    { key: "pigeons", y: 1000, node: <g>{[0, 1, 2, 3].map((i) => <Animal key={i} kind="pigeon" x={560 + i * 56 + (i % 2) * 14} y={986 + (i % 2) * 14} s={1.3} f={ctx.f} state={i % 2 ? "peck" : "walk"} v={i} seed={i} flip={i % 2 === 0} />)}</g> },
    { key: "cat", y: 1010, node: <Animal kind="cat" x={1700} y={1010} s={1.2} f={ctx.f} state="rest" v={1} seed={2} flip /> },
  ];
  return finish(`${temple ? "mandir" : "mosque-yard"}:${m}`, temple ? "মন্দির প্রাঙ্গণ" : "মসজিদের আঙিনা", temple ? "Temple courtyard" : "Mosque courtyard", temple ? "শিখর-মন্দির, গাঁদার মালা, আলপনা, প্রদীপ, ঘণ্টা" : "গম্বুজ-মিনার, ওজুখানা, জুতার সারি, জায়নামাজ, কবুতর", m, {
    spots: [
      stand("steps", 960, 920, 1, "সিঁড়ির কাছে দাঁড়িয়ে"),
      stand("yard-L", 420, 985, 1, "আঙিনায়"),
      stand("yard-R", 1280, 985, -1, "আঙিনায়"),
      stand("wudu", 380, 970, 1, temple ? "পূজার কলসের কাছে" : "ওজুখানায়"),
      sit("bench", 1340, 1004, 46, -1, "বেঞ্চে বসে"),
      stand("mat", 1000, 970, -1, temple ? "আলপনার পাশে" : "জায়নামাজের পাশে"),
    ],
    blocked: [],
    points: { door: { x: 960, y: 700 }, sky: { x: 960, y: 200 }, mat: { x: 1000, y: 960 }, handle: { x: 960, y: 700 } },
    entrances: { left: { x: -120, y: 985 }, right: { x: 2040, y: 985 } },
    Back, layers,
  });
};

/* ═════════ 5. Wedding / holud stage ═════════ */
const wedding: Build = (m) => {
  const Back: SceneDef["Back"] = ({ ctx }) => {
    const f = ctx.f;
    const on = true;
    return (
      <g>
        <Sky m={m} id={`wd-sky-${m}`} f={f} clouds={1} />
        <Ground y={600} c1="#c9b890" c2="#a8946a" id={`wd-g-${m}`} m={m} />
        {/* shamiana canopy: striped fabric + drapes */}
        <path d="M -200,60 L 2120,60 L 2120,360 L -200,360 Z" fill="#e8dcc0" stroke={INK} strokeWidth={6} />
        {Array.from({ length: 24 }).map((_, i) => <path key={i} d={`M ${-200 + i * 100},60 L ${-200 + i * 100 + 50},360 H ${-200 + i * 100 - 50} Z`} fill={i % 2 ? "#d9503f" : "#e3a83b"} opacity={0.9} stroke={INK} strokeWidth={3} />)}
        {Array.from({ length: 28 }).map((_, i) => <path key={i} d={`M ${-200 + i * 86},360 q 43,34 86,0`} fill="#fffaf0" stroke={INK} strokeWidth={4} />)}
        <PropBD id="hanging-bulb-string" x={400} y={380} s={2.4} f={f} /><PropBD id="hanging-bulb-string" x={1100} y={380} s={2.4} f={f} /><PropBD id="hanging-bulb-string" x={1700} y={380} s={2.4} f={f} />
        {/* stage */}
        <rect x={560} y={560} width={800} height={60} fill="#7a3d4d" stroke={INK} strokeWidth={6} />
        <rect x={600} y={420} width={720} height={150} fill="#fff3d0" stroke={INK} strokeWidth={6} />
        {Array.from({ length: 22 }).map((_, i) => <circle key={i} cx={620 + i * 33} cy={430 + (i % 3) * 6} r={13} fill={["#e3872f", "#f0b83b", "#d9503f"][i % 3]} stroke={INK} strokeWidth={3} />)}
        {Array.from({ length: 22 }).map((_, i) => <circle key={i} cx={620 + i * 33} cy={560 - (i % 3) * 6} r={13} fill={["#f0b83b", "#e3872f", "#d9708a"][i % 3]} stroke={INK} strokeWidth={3} />)}
        {[0, 1].map((i) => <g key={i} transform={`translate(${i ? 1130 : 790} 520)`}><rect x={-60} y={-70} width={120} height={78} rx={20} fill="#c0396b" stroke={INK} strokeWidth={6} /><rect x={-70} y={-10} width={140} height={30} rx={10} fill="#a02a58" stroke={INK} strokeWidth={5} /></g>)}
        <g transform="translate(960 380)"><SignBD w={520} h={56} fill="#a14f63" text="আয়েশা ♥ রাকিব — গায়ে হলুদ" size={30} /></g>
        <PropBD id="wedding-gate" x={160} y={600} s={1.35} />
        {/* biryani degs at the back */}
        {[1500, 1600, 1700, 1800].map((x, i) => <g key={x}><PropBD id="aluminium-pot" x={x} y={640} s={1.8} /><Steam x={x} y={540} f={f + i * 9} n={2} color="#ffffff" /></g>)}
        <PropBD id="firewood-bundle" x={1860} y={640} s={1.2} />
        <Lamp x={400} y={420} f={f} on={on && m !== "noon"} r={150} /><Lamp x={1700} y={420} f={f} on={on && m !== "noon"} r={150} />
      </g>
    );
  };
  const layers = (ctx: SceneCtx): Layer[] => [
    { key: "chairs", y: 960, node: <g>{[300, 420, 1380, 1500].map((x, i) => <PropBD key={x} id="plastic-chair" x={x} y={960 + (i % 2) * 20} s={1.7} v={i} flip={x > 900} />)}</g> },
    { key: "alpana", y: 905, node: <PropBD id="alpana-art" x={960} y={960} s={2.4} /> },
    { key: "mic", y: 1000, node: <g><PropBD id="harmonium" x={720} y={1004} s={1.5} /><PropBD id="dhak-drum" x={1230} y={1004} s={1.4} /></g> },
    { key: "kolshi", y: 990, node: <PropBD id="mango-leaf-kolshi" x={520} y={992} s={1.6} /> },
    { key: "sweets", y: 990, node: <g><PropBD id="sweets-box" x={1100} y={996} s={1.5} /><PropBD id="mishti-doi-pot" x={1170} y={998} s={1.5} /></g> },
    { key: "kid", y: 1010, node: <Animal kind="cat" x={1650} y={1012} s={1.1} f={ctx.f} state="alert" v={2} seed={1} flip /> },
  ];
  return finish(`wedding:${m}`, "গায়ে-হলুদের মঞ্চ", "Holud wedding stage", "শামিয়ানা, গাঁদার মঞ্চ, বিয়ের তোরণ, ঝুলন্ত আলো, বিরিয়ানির ডেগ, ঢাক-হারমোনিয়াম, আলপনা", m, {
    spots: [
      stand("stage-L", 790, 640, 1, "মঞ্চে দাঁড়িয়ে"),
      stand("stage-R", 1130, 640, -1, "মঞ্চে দাঁড়িয়ে"),
      stand("floor-C", 960, 985, 1, "আলপনার পাশে"),
      stand("floor-L", 420, 985, 1, "অতিথি"),
      stand("floor-R", 1460, 985, -1, "অতিথি"),
      stand("kitchen", 1620, 720, -1, "ডেগের পাশে", { counter: false }),
      sit("chair-L", 420, 980, 46, 1, "চেয়ারে বসে"),
      sit("chair-R", 1500, 980, 46, -1, "চেয়ারে বসে"),
    ],
    blocked: [{ x: 1450, y: 600, w: 400, h: 60 }],
    points: { sweets: { x: 1100, y: 940 }, pot: { x: 1600, y: 600 }, door: { x: 160, y: 520 }, sky: { x: 960, y: 200 }, handle: { x: 160, y: 520 } },
    entrances: { left: { x: -120, y: 985 }, right: { x: 2040, y: 985 } },
    Back, layers,
  });
};

/* ═════════ 6. Bus stand ═════════ */
const busStand: Build = (m) => {
  const Back: SceneDef["Back"] = ({ ctx }) => {
    const f = ctx.f;
    return (
      <g>
        <Sky m={m} id={`bs-sky-${m}`} f={f} />
        <rect x={-100} y={260} width={620} height={380} fill="#d8c6a8" stroke={INK} strokeWidth={6} />
        {[0, 1, 2].flatMap((r) => [0, 1, 2, 3].map((c) => <rect key={r + "" + c} x={-60 + c * 140} y={300 + r * 110} width={80} height={70} fill={MOODS[m].lamps ? "#ffd98a" : "#7d93a3"} stroke={INK} strokeWidth={4} />))}
        <Sign x={300} y={590} w={320} h={60} text="নিউ রয়েল হোটেল" bg="#3b6ea5" fg="#fff3df" size={34} />
        <rect x={560} y={330} width={420} height={310} fill="#e1b9a0" stroke={INK} strokeWidth={6} />
        <g transform="translate(770 380)"><SignBD w={380} h={56} fill="#3b9a5a" text="বাস কাউন্টার · টিকিট" size={30} /></g>
        <PropBD id="film-poster" x={640} y={520} s={1.2} v={0} /><PropBD id="election-poster" x={900} y={520} s={1.2} v={1} />
        <rect x={-400} y={640} width={2720} height={400} fill="#6b6670" />
        <rect x={-400} y={634} width={2720} height={12} fill="#9a948a" stroke={INK} strokeWidth={3} />
        <g stroke="#e8dfb8" strokeWidth={7} strokeDasharray="70 55" opacity={0.75}><line x1={-400} x2={2320} y1={790} y2={790} /></g>
        {/* big intercity bus (side view) */}
        <g transform="translate(1280 690)">
          <rect x={-340} y={-250} width={680} height={210} rx={26} fill="#d9503f" stroke={INK} strokeWidth={6} />
          <rect x={-340} y={-130} width={680} height={36} fill="#f4efe4" stroke={INK} strokeWidth={4} />
          <path d="M -340,-86 H 340" stroke={INK} strokeWidth={4} />
          {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={-310 + i * 110} y={-224} width={90} height={76} rx={10} fill={MOODS[m].lamps ? "#ffd98a" : "#9fc3d8"} stroke={INK} strokeWidth={5} />)}
          <rect x={250} y={-224} width={78} height={80} rx={10} fill="#9fc3d8" stroke={INK} strokeWidth={5} />
          <text x={-100} y={-102} fontFamily="Hind Siliguri" fontWeight={700} fontSize={26} fill="#2b1d33">শ্যামলী পরিবহন · ঢাকা–কুমিল্লা</text>
          {[-210, 190].map((x) => <g key={x}><circle cx={x} cy={-36} r={44} fill="#3a3a3f" stroke={INK} strokeWidth={6} /><circle cx={x} cy={-36} r={18} fill="#aeb0b3" stroke={INK} strokeWidth={4} /></g>)}
          <rect x={-345} y={-72} width={24} height={26} fill="#e3a83b" stroke={INK} strokeWidth={4} />
        </g>
        <CNG x={((f * 3.2 + 100) % 2600) - 300} y={770} f={f} dir={1} />
        <Rickshaw x={2300 - ((f * 2.2 + 300) % 2800)} y={740} f={f} dir={-1} hood="#3b6ea5" puller />
      </g>
    );
  };
  const layers = (ctx: SceneCtx): Layer[] => [
    { key: "counter", y: 960, node: <g><Counter x={640} y={960} w={340} h={150} /><PropBD id="khata-ledger" x={700} y={812} s={1.3} /><PropBD id="calculator" x={800} y={812} s={1.3} /></g> },
    { key: "bench-1", y: 1000, node: <PropBD id="wooden-bench" x={1500} y={1004} s={1.7} /> },
    { key: "bags", y: 995, node: <g><PropBD id="jute-sack" x={1180} y={996} s={1.3} v={1} /><PropBD id="school-bag" x={1250} y={998} s={1.2} /><PropBD id="water-bucket" x={460} y={996} s={1.1} v={3} /></g> },
    { key: "hawker", y: 1008, node: <Animal kind="dog" x={1000} y={1010} s={1.1} f={ctx.f} state="rest" v={0} seed={1} flip /> },
    { key: "pigeon", y: 980, node: <Animal kind="crow" x={1780} y={985} s={1.4} f={ctx.f} state="hop" seed={2} flip /> },
  ];
  return finish(`bus-stand:${m}`, "বাস স্ট্যান্ড", "Intercity bus stand", "দূরপাল্লার বাস, টিকিট কাউন্টার, বেঞ্চ, সিএনজি-রিকশার ভিড়, সিনেমা-নির্বাচনী পোস্টার", m, {
    spots: [
      stand("counter-in", 640, 925, 1, "টিকিট কাউন্টারের ভেতরে", { counter: true }),
      stand("counter-front", 660, 995, -1, "টিকিট কাটতে সামনে দাঁড়িয়ে"),
      sit("bench-L", 1440, 1000, 46, -1, "বেঞ্চে বসে বাসের অপেক্ষায়"),
      sit("bench-R", 1570, 1000, 46, -1, "বেঞ্চে বসে"),
      stand("platform", 1000, 985, 1, "প্ল্যাটফর্মে দাঁড়িয়ে"),
      stand("bus-door", 1560, 960, -1, "বাসের দরজার কাছে"),
    ],
    blocked: [{ x: 470, y: 815, w: 340, h: 150 }],
    points: { counter: { x: 640, y: 820 }, cups: { x: 640, y: 820 }, door: { x: 1560, y: 700 }, sky: { x: 960, y: 200 }, handle: { x: 1560, y: 700 } },
    entrances: { left: { x: -120, y: 985 }, right: { x: 2040, y: 985 } },
    Back, layers,
  });
};

/* ═════════ 7. Dhaka street ═════════ */
const dhakaStreet: Build = (m) => {
  const Back: SceneDef["Back"] = ({ ctx }) => {
    const f = ctx.f;
    const L = !!MOODS[m].lamps;
    const bl = [
      { x: -60, w: 300, h: 560, c: "#c9a98a" }, { x: 250, w: 260, h: 640, c: "#b9c8cf" }, { x: 520, w: 340, h: 500, c: "#e1b9a0" },
      { x: 870, w: 280, h: 700, c: "#d8c6a8" }, { x: 1160, w: 320, h: 560, c: "#a8b8c4" }, { x: 1490, w: 300, h: 620, c: "#d9b0a0" }, { x: 1800, w: 260, h: 520, c: "#c8bfae" },
    ];
    return (
      <g>
        <Sky m={m} id={`dk-sky-${m}`} f={f} clouds={2} />
        {bl.map((b, i) => (
          <g key={i}>
            <rect x={b.x} y={660 - b.h} width={b.w} height={b.h} fill={b.c} stroke={INK} strokeWidth={6} />
            {Array.from({ length: Math.floor(b.h / 100) }).flatMap((_, r) => [0, 1, 2].map((c) => <g key={r + "_" + c}><rect x={b.x + 28 + c * (b.w - 40) / 3} y={660 - b.h + 34 + r * 100} width={(b.w - 40) / 3 - 22} height={56} fill={L && hash01("w" + i, r * 3 + c) > 0.4 ? "#ffd98a" : "#7d93a3"} stroke={INK} strokeWidth={4} /><path d={`M ${b.x + 28 + c * (b.w - 40) / 3},${660 - b.h + 110 + r * 100} h ${(b.w - 40) / 3 - 22}`} stroke={INK} strokeWidth={4} /></g>))}
            <PropBD id={i % 2 ? "water-tank" : "satellite-dish"} x={b.x + b.w - 50} y={660 - b.h} s={1.3} />
          </g>
        ))}
        {/* hanging signage bands */}
        <g transform="translate(330 520)"><SignBD w={230} h={48} fill="#d9503f" text="স্টার মোবাইল" size={28} /></g>
        <g transform="translate(1030 480)"><SignBD w={250} h={48} fill="#3b8f5a" text="আপন ফার্মেসি" size={28} /></g>
        <g transform="translate(1640 540)"><SignBD w={240} h={48} fill="#3b6ea5" text="সিটি ডেন্টাল" size={28} /></g>
        {/* tangled wires */}
        <path d="M -100,250 Q 480,330 960,240 T 2000,290" stroke={INK} strokeWidth={3.5} fill="none" opacity={0.7} /><path d="M -100,290 Q 600,380 1100,300 T 2000,340" stroke={INK} strokeWidth={3} fill="none" opacity={0.6} /><path d="M -100,210 Q 500,260 1000,200 T 2000,240" stroke={INK} strokeWidth={3} fill="none" opacity={0.6} />
        <rect x={-400} y={640} width={2720} height={460} fill="#6b6670" /><rect x={-400} y={634} width={2720} height={12} fill="#9a948a" stroke={INK} strokeWidth={3} />
        <g stroke="#e8dfb8" strokeWidth={7} strokeDasharray="70 55" opacity={0.75}><line x1={-400} x2={2320} y1={745} y2={745} /></g>
        {/* rickshaw traffic – staggered lanes, different speeds */}
        {[0, 1, 2, 3].map((i) => <Rickshaw key={i} x={((f * (1.6 + i * 0.5) + i * 520) % 2700) - 350} y={700 + (i % 2) * 52} f={f} dir={1} hood={["#d9503f", "#3b6ea5", "#2f7f7a", "#e3a83b"][i]} puller />)}
        <CNG x={2400 - ((f * 3.6 + 400) % 2900)} y={800} f={f} dir={-1} />
        <rect x={-400} y={850} width={2720} height={240} fill="#b8ad98" stroke={INK} strokeWidth={5} />
        {Array.from({ length: 30 }).map((_, i) => <path key={i} d={`M ${-300 + i * 90},850 l ${(i % 2) * 12 - 6},240`} stroke={INK} strokeOpacity={0.14} strokeWidth={3} />)}
        <PropBD id="electric-pole" x={220} y={870} s={1.5} /><PropBD id="electric-pole" x={1740} y={870} s={1.5} />
        <Lamp x={220} y={600} f={f} on={L} r={160} />
      </g>
    );
  };
  const layers = (ctx: SceneCtx): Layer[] => [
    { key: "hawker", y: 935, node: <g><PropBD id="hand-cart-thela" x={560} y={940} s={1.1} /><PropBD id="fruit-banana" x={520} y={900} s={1.6} /><PropBD id="fruit-papaya" x={590} y={900} s={1.5} /></g> },
    { key: "garbage", y: 985, node: <g><PropBD id="garbage-heap" x={1480} y={990} s={1.4} v={1} /><PropBD id="drain-cover" x={1000} y={1006} s={1.6} /></g> },
    { key: "stray", y: 1005, node: <Animal kind="dog" x={1260} y={1006} s={1.2} f={ctx.f} state="walk" v={1} seed={2} flip /> },
    { key: "crow", y: 990, node: <Animal kind="crow" x={1560} y={940} s={1.5} f={ctx.f} state="peck" seed={1} /> },
    { key: "rat", y: 1008, node: <Animal kind="rat" x={1420} y={1010} s={1.3} f={ctx.f} state="alert" seed={1} flip /> },
  ];
  return finish(`dhaka-street:${m}`, "ঢাকার রাস্তা", "Dhaka street", "ঘিঞ্জি বহুতল, জট-পাকানো তার, ঝুলন্ত সাইনবোর্ড, রিকশার সারি, সিএনজি, ঠেলাগাড়ির ফল, ডাস্টবিন আর ড্রেনের ঢাকনা", m, {
    spots: [
      stand("footpath-L", 400, 960, 1, "ফুটপাতে হাঁটতে হাঁটতে"),
      stand("footpath-C", 960, 975, 1, "ফুটপাতে"),
      stand("footpath-R", 1620, 960, -1, "ফুটপাতে অপেক্ষায়"),
      stand("cart", 700, 985, -1, "ঠেলাগাড়ির সামনে"),
      sit("curb", 1180, 1000, 28, -1, "ফুটপাতের কিনারে বসে"),
    ],
    blocked: [{ x: 440, y: 840, w: 240, h: 100 }],
    points: { cart: { x: 560, y: 880 }, sky: { x: 960, y: 200 } },
    entrances: { left: { x: -120, y: 975 }, right: { x: 2040, y: 975 } },
    Back, layers,
  });
};

/* ═════════ registry ═════════ */
const moods = (b: Build, list: Mood[]) => list.map((m) => b(m));
export const BD_SCENE_FAMILIES = [
  { key: "fish-market", build: fishMarket, moods: ["morning", "rain", "evening"] as Mood[] },
  { key: "homestead", build: homestead, moods: ["noon", "rain", "evening", "night"] as Mood[] },
  { key: "pond-ghat", build: pondGhat, moods: ["morning", "evening"] as Mood[] },
  { key: "mosque-yard", build: sacred(false), moods: ["noon", "evening", "night"] as Mood[] },
  { key: "mandir", build: sacred(true), moods: ["morning", "evening"] as Mood[] },
  { key: "wedding", build: wedding, moods: ["night", "noon"] as Mood[] },
  { key: "bus-stand", build: busStand, moods: ["noon", "rain"] as Mood[] },
  { key: "dhaka-street", build: dhakaStreet, moods: ["noon", "evening", "rain"] as Mood[] },
];
export const BD_SCENES: Record<string, SceneDef> = Object.fromEntries(BD_SCENE_FAMILIES.flatMap((fam) => moods(fam.build, fam.moods).map((s) => [s.id, s])));
export type { AnimalKind, AState };
void sh;
