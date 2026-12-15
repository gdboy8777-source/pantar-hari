import React from "react";
import { C, CREAM, D, E, HL, INK, P, R, Shadow, Sign, line, sh } from "./kit";
import { Fish, FishPile, FISH_BN, type FishKind } from "./fish";

export interface PropDef {
  id: string;
  cat: string;
  bn: string;
  en: string;
  /** resting props: origin = bottom centre. held props (held:true): origin = grip point */
  draw: (o: { f: number; v: number }) => React.ReactNode;
  held?: boolean;
  /** real-world reference note */
  ref?: string;
}
export const def = (id: string, cat: string, bn: string, en: string, draw: PropDef["draw"], extra: Partial<PropDef> = {}): PropDef => ({ id, cat, bn, en, draw, ...extra });

const WOOD = "#b88459";
const WOOD_D = "#8a5a38";
const TIN = "#aeb0b3";
const STEEL = "#c9cdd2";
const CLAY = "#c4693f";

// ───────── glass of tea, used by acts: origin = grip (centre of glass, mid-height)
export const TeaGlass: React.FC<{ fill?: number; steam?: number; f?: number }> = ({ fill = 1, steam = 1, f = 0 }) => (
  <g>
    <path d="M -9,-14 L 9,-14 L 7,14 L -7,14 Z" fill="#f4efe4" fillOpacity={0.85} {...line(3.5)} />
    <path d={`M ${-8 + (1 - fill) * 0.8},${-14 + (1 - fill) * 24} L ${8 - (1 - fill) * 0.8},${-14 + (1 - fill) * 24} L 6.6,13 L -6.6,13 Z`} fill="#c98a3c" opacity={0.95} />
    {HL("M -5,-9 L -4,8", 2)}
    {steam > 0 && [0, 1].map((i) => <path key={i} d={`M ${-3 + i * 6},-18 q ${3 + Math.sin(f / 6 + i) * 2},-7 0,-13`} fill="none" stroke={CREAM} strokeOpacity={0.7 * steam} strokeWidth={2.4} strokeLinecap="round" />)}
  </g>
);
export const WaterGlass: React.FC = () => (
  <g>
    <path d="M -10,-17 L 10,-17 L 8,17 L -8,17 Z" fill="#dff0f4" fillOpacity={0.8} {...line(3.5)} />
    <path d="M -9,-6 L 9,-6 L 7.6,16 L -7.6,16 Z" fill="#9fd0dd" opacity={0.85} />
    {HL("M -6,-12 L -5,10", 2)}
  </g>
);

const bedNet = (f: number, v: number) => {
  const c = ["#f2ece0", "#dfe8f2", "#e9dccb"][v % 3];
  return (
    <g>
      <Shadow rx={150} />
      <path d="M -130,-190 L 130,-190 L 150,-10 L -150,-10 Z" fill={c} fillOpacity={0.55} {...line(4)} />
      {[-90, -45, 0, 45, 90].map((x) => D(`M ${x},-190 L ${x * 1.15},-10`, 2, 0.2))}
      {R(-140, -62, 280, 52, WOOD, 4)}
      {R(-132, -86, 264, 28, "#d9708a", 8)}
      {R(-120, -100, 70, 20, CREAM, 8)}
      {D(`M -120,-72 q 20,-6 40,0 t 40,0 t 40,0`, 2, 0.25)}
      {R(-146, -190, 8, 190, WOOD_D, 2)}
      {R(138, -190, 8, 190, WOOD_D, 2)}
      <path d={`M -150,-10 Q ${-100 + Math.sin(f / 40) * 2},-90 -120,-150`} fill="none" stroke={INK} strokeOpacity={0.2} strokeWidth={3} />
    </g>
  );
};

const lantern = (f: number, v: number) => {
  const fl = 0.9 + Math.sin(f / 3 + v) * 0.1;
  return (
    <g>
      <Shadow rx={16} />
      {R(-13, -8, 26, 8, "#555", 3)}
      <path d="M -11,-10 L 11,-10 L 9,-46 L -9,-46 Z" fill="#e8dfc8" fillOpacity={0.9} {...line(3.5)} />
      <ellipse cx={0} cy={-22} rx={3.5 * fl} ry={9 * fl} fill="#ffcf5a" />
      {P("M -12,-46 L 12,-46 L 8,-54 L -8,-54 Z", "#555", 3.5)}
      {P("M -8,-54 Q 0,-70 8,-54", "none", 3.5)}
      {P("M -11,-10 L -11,-46 M 11,-10 L 11,-46", "none", 2.5)}
    </g>
  );
};

/* ───────── food drawers ───────── */
const rice = (c = "#fffaf0") => (
  <g>
    <path d="M -22,0 Q -20,-24 0,-27 Q 20,-24 22,0 Z" fill={c} {...line(3.5)} />
    {[[-9, -14], [3, -19], [11, -9], [-3, -6], [8, -2]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={3} ry={1.5} fill={sh(c, -10)} opacity={0.6} />)}
  </g>
);

export const Plate: React.FC<{ rice?: boolean; curry?: string; fish?: boolean; dal?: boolean }> = ({ rice: r = true, curry, fish, dal }) => (
  <g>
    <ellipse cx={0} cy={0} rx={34} ry={9} fill={STEEL} {...line(4)} />
    <ellipse cx={0} cy={-1} rx={26} ry={6} fill={sh(STEEL, 14)} />
    {r && <g transform="translate(-6 -2) scale(0.85)">{rice()}</g>}
    {curry && <ellipse cx={16} cy={-3} rx={10} ry={4} fill={curry} stroke={INK} strokeWidth={2.5} />}
    {fish && <g transform="translate(16 -6) scale(0.32)"><Fish kind="rohu" dead /></g>}
    {dal && <ellipse cx={-20} cy={-2} rx={7} ry={3} fill="#e3b83b" stroke={INK} strokeWidth={2.5} />}
  </g>
);

const FRUIT: Record<string, () => React.ReactNode> = {
  mango: () => <g>{C(0, -12, 12, "#e3a83b")}<path d="M 6,-20 Q 14,-12 4,-2" fill="#d9503f" opacity={0.45} />{P("M 0,-24 q 6,-8 12,-4", "#4f8a4a", 3)}</g>,
  banana: () => <g>{P("M -22,-10 Q -4,12 24,-14 Q 4,0 -22,-10 Z", "#f0cf4a", 3.5)}{P("M -22,-10 l -4,-4", "none", 4)}</g>,
  coconut: () => <g>{C(0, -14, 14, "#7a5a38")}<circle cx={-4} cy={-18} r={1.6} fill={INK} /><circle cx={3} cy={-18} r={1.6} fill={INK} /><circle cx={-1} cy={-12} r={1.6} fill={INK} /></g>,
  jackfruit: () => <g>{E(0, -22, 18, 24, "#b3b04a")}{[-8, 0, 8].flatMap((x) => [-34, -24, -14].map((y) => <circle key={x + "" + y} cx={x} cy={y} r={2.2} fill={sh("#b3b04a", -30)} />))}</g>,
  watermelon: () => <g>{P("M -26,-6 A 26,26 0 0 0 26,-6 Z", "#d9503f", 4)}{P("M -26,-6 A 26,26 0 0 0 26,-6", "none", 4)}{P("M -22,-6 A 22,22 0 0 0 22,-6", "none", 3)}{[-10, 0, 10].map((x) => <ellipse key={x} cx={x} cy={4} rx={1.6} ry={2.6} fill={INK} />)}</g>,
  lychee: () => <g>{[[-8, -8], [6, -10], [0, -20]].map(([x, y], i) => <g key={i}>{C(x, y, 8, "#d9503f", 3)}</g>)}{P("M 0,-28 q 8,-6 14,0", "#4f8a4a", 3)}</g>,
  papaya: () => <g>{E(0, -20, 14, 22, "#e3a83b")}{D("M -4,-36 q 8,16 0,32", 2.5, 0.3)}</g>,
  pineapple: () => <g>{E(0, -18, 14, 18, "#e3a83b")}{[-8, 0, 8].flatMap((x, i) => [-26, -16, -6].map((y) => <path key={i + "" + y} d={`M ${x - 4},${y} l 4,5 l 4,-5`} fill="none" stroke={INK} strokeOpacity={0.4} strokeWidth={2} />))}{P("M -8,-34 L -2,-52 L 0,-36 L 6,-50 L 8,-34", "#4f8a4a", 3)}</g>,
  guava: () => <g>{C(0, -13, 13, "#a8c850")}{P("M 0,-26 q 6,-6 10,-2", "#4f8a4a", 3)}</g>,
  jamun: () => <g>{[[-8, -8], [8, -8], [0, -18]].map(([x, y], i) => <g key={i}>{E(x, y, 6, 8, "#5a2a6a", 3)}</g>)}</g>,
};

const VEG: Record<string, () => React.ReactNode> = {
  tomato: () => <g>{[[-8, -8], [8, -9], [0, -18]].map(([x, y], i) => <g key={i}>{C(x, y, 9, "#d9503f", 3)}</g>)}</g>,
  brinjal: () => <g>{[[-10, 0], [6, 2]].map(([x, y], i) => <g key={i} transform={`rotate(${i ? 20 : -15} ${x} ${y})`}>{E(x, y - 12, 9, 17, "#5b3a7a", 3)}{P(`M ${x - 5},${y - 27} q 5,-6 10,0`, "#4f8a4a", 3)}</g>)}</g>,
  chili: () => <g>{[-10, -2, 7].map((x, i) => <path key={i} d={`M ${x},-4 q ${6 - i * 4},-14 ${i * 3 - 2},-24`} stroke={INK} strokeWidth={8} strokeLinecap="round" fill="none" />)}{[-10, -2, 7].map((x, i) => <path key={i} d={`M ${x},-4 q ${6 - i * 4},-14 ${i * 3 - 2},-24`} stroke="#4f9a4a" strokeWidth={4.4} strokeLinecap="round" fill="none" />)}</g>,
  onion: () => <g>{[[-10, -8], [8, -8], [0, -19]].map(([x, y], i) => <g key={i}>{E(x, y, 10, 9, "#b0527a", 3)}{P(`M ${x},${y - 9} l 0,-5`, "none", 3)}</g>)}</g>,
  potato: () => <g>{[[-12, -7], [6, -8], [-2, -18]].map(([x, y], i) => <g key={i}>{E(x, y, 11, 8, "#b99a68", 3)}{D(`M ${x - 3},${y - 1} l 2,0`, 2, 0.4)}</g>)}</g>,
  lau: () => <g transform="rotate(-18)">{E(0, -26, 12, 28, "#b5d078")}{E(0, -50, 7, 12, "#b5d078")}{HL("M -6,-40 L -7,-14", 2.5)}</g>,
  kumra: () => <g>{E(0, -17, 22, 17, "#d6842f")}{D("M -10,-32 q -6,16 0,30 M 0,-34 l 0,34 M 10,-32 q 6,16 0,30", 2.5, 0.35)}{P("M -2,-34 l 0,-6 l 4,0 l 0,6", "#5b7a3a", 3)}</g>,
  karola: () => <g transform="rotate(14)">{E(0, -22, 8, 22, "#4f8a4a")}{[-14, -6, 2, 10, 18].map((y) => <path key={y} d={`M -6,${-y - 8} l 12,0`} stroke={INK} strokeOpacity={0.3} strokeWidth={2.4} />)}</g>,
  cauliflower: () => <g>{[[-9, -12], [9, -12], [0, -22], [-2, -9]].map(([x, y], i) => <g key={i}>{C(x, y, 10, "#f0ead2", 3)}</g>)}{P("M -16,-6 q -6,-12 4,-18 M 16,-6 q 6,-12 -4,-18", "#6aa56a", 3)}</g>,
  palong: () => <g>{[-12, -4, 4, 12].map((x, i) => <path key={i} d={`M ${x},0 Q ${x * 1.6},-20 ${x * 2},-36`} stroke={INK} strokeWidth={14} strokeLinecap="round" fill="none" />)}{[-12, -4, 4, 12].map((x, i) => <path key={i} d={`M ${x},0 Q ${x * 1.6},-20 ${x * 2},-36`} stroke={sh("#4f8a4a", i * 6)} strokeWidth={10} strokeLinecap="round" fill="none" />)}</g>,
  cucumber: () => <g transform="rotate(-10)">{E(0, -20, 8, 22, "#7aa84a")}{D("M -3,-36 l 0,32", 2, 0.3)}</g>,
  carrot: () => <g>{[-10, 4].map((x, i) => <g key={i} transform={`rotate(${i ? 12 : -10} ${x} 0)`}>{P(`M ${x - 6},-34 L ${x + 6},-34 L ${x},-2 Z`, "#e3722f", 3)}{P(`M ${x - 4},-34 l -2,-8 M ${x},-34 l 0,-10 M ${x + 4},-34 l 2,-8`, "none", 3)}</g>)}</g>,
};
export const VEG_KINDS = Object.keys(VEG);
export const FRUIT_KINDS = Object.keys(FRUIT);

const basket = (inner: React.ReactNode, w = 46, h = 26, c = "#c9a45f") => (
  <g>
    <Shadow rx={w * 0.7} />
    <g transform={`translate(0 ${-h + 6})`}>{inner}</g>
    <path d={`M ${-w},${-h} L ${w},${-h} L ${w * 0.8},0 L ${-w * 0.8},0 Z`} fill={c} {...line(4)} />
    {[-0.5, 0, 0.5].map((u) => D(`M ${u * w * 1.4},${-h} L ${u * w * 1.2},0`, 2.4, 0.3))}
    {D(`M ${-w * 0.9},${-h * 0.5} H ${w * 0.9}`, 2.4, 0.3)}
  </g>
);

/* ───────── list ───────── */
const FISHK: FishKind[] = ["hilsa", "rohu", "katla", "pangas", "tilapia", "koi", "magur", "shing", "mola", "puti", "tengra", "boal", "mrigal", "prawn"];
const hanging = (inner: React.ReactNode) => <g>{inner}</g>;

export const PROPS_A: PropDef[] = [
  // ── household & furniture
  def("bed-mosquito-net", "household", "মশারিসহ খাট", "Bed with mosquito net", ({ f, v }) => bedNet(f, v), { ref: "wooden khat + hung mosquito net, common in every village room" }),
  def("wooden-bench", "household", "কাঠের বেঞ্চ", "Wooden bench", () => <g><Shadow rx={70} />{R(-70, -48, 140, 12, WOOD, 4)}{R(-62, -36, 10, 36, WOOD_D, 2)}{R(52, -36, 10, 36, WOOD_D, 2)}{D("M -50,-44 H 40", 2, 0.3)}</g>),
  def("plastic-chair", "household", "প্লাস্টিকের চেয়ার", "Plastic armchair", ({ v }) => { const c = ["#c9573b", "#3b6ea5", "#e8e2d2", "#4f8a4a"][v % 4]; return <g><Shadow rx={30} />{P("M -22,-84 Q -24,-50 -20,-42 L 22,-42 Q 26,-50 22,-84 Z", c, 4)}{R(-24, -44, 48, 10, sh(c, 12), 4)}{R(-22, -34, 6, 34, sh(c, -14), 2)}{R(16, -34, 6, 34, sh(c, -14), 2)}{D("M -14,-76 L -14,-50 M 0,-78 V -50 M 14,-76 V -50", 2.5, 0.25)}</g>; }),
  def("wooden-chair", "household", "কাঠের চেয়ার", "Wooden chair", () => <g><Shadow rx={30} />{R(-22, -92, 44, 8, WOOD_D, 3)}{R(-20, -84, 6, 44, WOOD, 2)}{R(14, -84, 6, 44, WOOD, 2)}{R(-24, -44, 48, 9, WOOD, 3)}{R(-22, -35, 6, 35, WOOD_D, 2)}{R(16, -35, 6, 35, WOOD_D, 2)}</g>),
  def("pira-low-stool", "household", "পিঁড়ি", "Pira low seat", () => <g><Shadow rx={26} />{R(-26, -16, 52, 8, WOOD, 3)}{R(-20, -8, 7, 9, WOOD_D, 2)}{R(13, -8, 7, 9, WOOD_D, 2)}{D("M -18,-12 H 16", 2, 0.3)}</g>),
  def("bamboo-machan", "household", "বাঁশের মাচা", "Bamboo platform", () => <g><Shadow rx={90} />{R(-90, -50, 180, 8, "#d8bd6a", 3)}{[-70, -35, 0, 35, 70].map((x) => <React.Fragment key={x}>{D(`M ${x},-50 v 8`, 2, 0.4)}</React.Fragment>)}{[-80, 74].map((x) => <React.Fragment key={x}>{R(x, -42, 8, 42, "#c8a64f", 2)}</React.Fragment>)}</g>),
  def("steel-trunk", "household", "টিনের ট্রাঙ্ক", "Painted tin trunk", ({ v }) => { const c = ["#3b6ea5", "#2f7f7a", "#a14f63"][v % 3]; return <g><Shadow rx={46} />{R(-44, -44, 88, 44, c, 4)}{P("M -44,-30 Q 0,-52 44,-30", sh(c, 12), 4)}{R(-6, -32, 12, 12, "#e3a83b", 2, 3)}{D("M -34,-8 H 34", 2, 0.3)}</g>; }),
  def("almirah", "household", "আলমারি", "Steel almirah", () => <g><Shadow rx={42} />{R(-40, -150, 80, 150, "#7a8fa6", 4)}{R(-34, -142, 32, 134, sh("#7a8fa6", 10), 2, 3)}{R(2, -142, 32, 134, sh("#7a8fa6", 10), 2, 3)}{C(-6, -78, 3, "#e3a83b", 2)}{C(6, -78, 3, "#e3a83b", 2)}</g>),
  def("wall-shelf", "household", "দেয়াল তাক", "Wall shelf with items", () => <g>{R(-60, -6, 120, 8, WOOD, 3)}{P("M -50,2 L -50,16 M 50,2 L 50,16", "none", 4)}{R(-46, -30, 14, 24, "#c9573b", 2, 3)}{R(-26, -22, 22, 16, "#4f8a4a", 2, 3)}{E(20, -14, 12, 10, CLAY, 3)}{R(38, -26, 12, 20, "#e8e2d2", 2, 3)}</g>),
  def("hand-fan-pakha", "household", "হাতপাখা", "Palm-leaf hand fan", ({ f }) => <g transform={`rotate(${Math.sin(f / 3) * 14})`}>{E(0, -22, 24, 22, "#d8bd6a")}{D("M 0,-44 V 0 M -16,-34 L 0,-4 M 16,-34 L 0,-4", 2, 0.35)}{R(-3, -2, 6, 24, "#8a5a38", 2, 3)}</g>, { held: true }),
  def("table-fan", "household", "টেবিল ফ্যান", "Table fan", ({ f }) => <g><Shadow rx={22} />{R(-14, -8, 28, 8, "#555", 3)}{R(-3, -34, 6, 28, "#7a8fa6", 2, 3)}<g transform="translate(0 -46)">{C(0, 0, 22, "none", 3)}{[0, 120, 240].map((a) => <ellipse key={a} cx={0} cy={-10} rx={5} ry={11} fill="#c9cdd2" stroke={INK} strokeWidth={2.4} transform={`rotate(${a + f * 40})`} />)}{C(0, 0, 4, "#555", 2)}</g></g>),
  def("hari-lantern", "household", "হারিকেন", "Hurricane lantern", ({ f, v }) => lantern(f, v)),
  def("kupi-lamp", "household", "কুপি বাতি", "Kerosene kupi lamp", ({ f }) => <g><Shadow rx={12} />{P("M -10,0 Q -12,-14 0,-16 Q 12,-14 10,0 Z", "#8a7a68", 3.5)}{R(-2, -26, 4, 10, "#555", 1, 3)}<path d={`M 0,-26 q ${3 + Math.sin(f / 3) * 2},-10 0,-18 q -4,8 0,18`} fill="#ffcf5a" {...line(2)} /></g>),
  def("matka-pot", "household", "মাটির কলস", "Clay water pot (kolshi)", ({ v }) => <g><Shadow rx={26} />{P("M -14,-52 Q -34,-34 -26,-8 Q -20,2 0,2 Q 20,2 26,-8 Q 34,-34 14,-52 Z", v % 2 ? CLAY : "#b5683f", 4)}{P("M -16,-52 L 16,-52 L 13,-60 L -13,-60 Z", sh(CLAY, 10), 3.5)}{D("M -22,-30 Q 0,-22 22,-30", 2.5, 0.35)}{HL("M -18,-34 Q -22,-22 -18,-12", 2.5)}</g>),
  def("jute-mat", "household", "পাটি", "Woven mat (pati)", ({ v }) => <g>{P("M -90,0 L 90,0 L 78,-14 L -78,-14 Z", ["#d8bd6a", "#c98a3c", "#a8c26a"][v % 3], 4)}{[-60, -30, 0, 30, 60].map((x) => <React.Fragment key={x}>{D(`M ${x},-2 L ${x * 0.9},-12`, 2, 0.35)}</React.Fragment>)}{D("M -70,-7 H 70", 2, 0.25)}</g>),
  def("wall-clock", "household", "দেয়াল ঘড়ি", "Wall clock", ({ f }) => <g>{C(0, 0, 24, CREAM)}{[0, 90, 180, 270].map((a) => <path key={a} d="M 0,-20 V -16" stroke={INK} strokeWidth={3} transform={`rotate(${a})`} />)}<path d={`M 0,0 V -12`} stroke={INK} strokeWidth={4} strokeLinecap="round" transform={`rotate(${(f / 30) * 6})`} /><path d="M 0,0 V -17" stroke={INK} strokeWidth={2.6} strokeLinecap="round" transform={`rotate(${(f / 30) * 0.5 + 100})`} />{C(0, 0, 2.6, INK, 1)}</g>),
  def("wall-calendar", "household", "দেয়ালপঞ্জি", "Wall calendar", ({ v }) => <g>{R(-24, -34, 48, 68, CREAM, 3)}{R(-24, -34, 48, 22, ["#d9503f", "#2f7f7a", "#3b6ea5"][v % 3], 3)}{[0, 1, 2, 3, 4].flatMap((r) => [0, 1, 2, 3].map((c) => <rect key={r + "_" + c} x={-18 + c * 10} y={-6 + r * 8} width={6} height={4} fill={INK} opacity={0.3} />))}{C(0, -38, 3, INK, 1)}</g>),
  def("tube-well", "household", "টিউবওয়েল", "Hand tube-well", ({ f }) => <g><Shadow rx={34} />{R(-26, -16, 52, 16, "#9aa4ad", 4)}{R(-8, -78, 16, 62, "#5a7a9c", 3)}{R(-14, -92, 28, 18, "#5a7a9c", 4)}<g transform={`rotate(${Math.sin(f / 10) * 3} 0 -86)`}>{R(-4, -128, 8, 44, "#5a4a3a", 3, 3)}{R(-12, -134, 24, 10, "#3a3a3f", 3)}</g>{P("M 14,-70 q 16,0 20,14 l 2,4", "none", 6)}{D("M -26,-8 H 26", 2, 0.3)}</g>),
  // ── kitchen
  def("chula-stove", "kitchen", "মাটির চুলা", "Clay chula with pot", ({ f }) => <g><Shadow rx={44} />{P("M -38,0 L -32,-44 Q 0,-52 32,-44 L 38,0 Z", "#b88a62", 4)}{P("M -16,0 L -16,-22 Q 0,-30 16,-22 L 16,0 Z", "#3a2430", 3)}{[0, 1, 2].map((i) => <path key={i} d={`M ${-8 + i * 8},-4 q ${2 + Math.sin(f / 3 + i) * 2},-14 ${Math.sin(f / 4 + i) * 2},-24`} stroke="#ffcf5a" strokeWidth={5} strokeLinecap="round" fill="none" />)}{P("M -30,-46 Q -34,-72 -22,-80 L 22,-80 Q 34,-72 30,-46 Z", "#3d3d44", 4)}{R(-24, -86, 48, 8, "#555", 3)}{[0, 1].map((i) => <path key={i} d={`M ${-6 + i * 14},-90 q ${3 + Math.sin(f / 7 + i) * 3},-10 0,-22`} fill="none" stroke={CREAM} strokeOpacity={0.6} strokeWidth={3} strokeLinecap="round" />)}</g>),
  def("clay-handi", "kitchen", "মাটির হাঁড়ি", "Clay handi", () => <g><Shadow rx={26} />{P("M -16,-40 Q -34,-22 -24,-4 Q -16,2 0,2 Q 16,2 24,-4 Q 34,-22 16,-40 Z", "#b5683f", 4)}{R(-17, -46, 34, 8, "#9a5532", 3)}{D("M -26,-20 Q 0,-12 26,-20", 2.5, 0.35)}</g>),
  def("aluminium-pot", "kitchen", "অ্যালুমিনিয়ামের ডেকচি", "Aluminium degchi", () => <g><Shadow rx={32} />{R(-30, -44, 60, 44, TIN, 5)}{R(-32, -52, 64, 10, sh(TIN, 10), 4)}{C(-36, -30, 5, "#3a3a3f", 2.5)}{C(36, -30, 5, "#3a3a3f", 2.5)}{HL("M -22,-38 L -22,-8", 3)}</g>),
  def("karai-wok", "kitchen", "কড়াই", "Iron karai", () => <g><Shadow rx={36} />{P("M -38,-22 Q 0,24 38,-22 Z", "#3d3d44", 4)}{P("M -38,-22 H 38", "none", 4)}{P("M -38,-22 l -14,-6 M 38,-22 l 14,-6", "none", 5)}{HL("M -24,-14 Q -10,4 6,6", 3)}</g>),
  def("khunti-ladle", "kitchen", "খুন্তি", "Iron khunti spatula", ({ f }) => <g transform={`rotate(${Math.sin(f / 8) * 8})`}>{R(-3, -52, 6, 60, "#7a5a38", 2, 3)}{P("M -4,-52 L 4,-52 L 14,-72 L -14,-72 Z", "#3d3d44", 3.5)}</g>, { held: true }),
  def("tea-kettle", "kitchen", "চায়ের কেটলি", "Tea kettle", ({ f }) => <g><Shadow rx={26} />{P("M -22,-4 Q -26,-40 -8,-46 L 8,-46 Q 26,-40 22,-4 Z", "#c9cdd2", 4)}{P("M 22,-30 L 40,-48 L 44,-44 L 28,-24", STEEL, 3.5)}{P("M -10,-46 Q 0,-66 10,-46", "none", 4)}{R(-8, -52, 16, 6, "#555", 2, 3)}{HL("M -14,-34 L -15,-12", 3)}{[0, 1].map((i) => <path key={i} d={`M ${42 + i * 4},-52 q ${3 + Math.sin(f / 6 + i) * 3},-10 0,-20`} fill="none" stroke={CREAM} strokeOpacity={0.6} strokeWidth={3} strokeLinecap="round" />)}</g>),
  def("tea-glass", "kitchen", "চায়ের গ্লাস", "Small tea glass", ({ f }) => <g transform="translate(0 -14)"><TeaGlass f={f} /></g>, { held: true }),
  def("tea-cup-saucer", "kitchen", "পিরিচসহ কাপ", "Cup and saucer", ({ f }) => <g><Shadow rx={22} />{E(0, -3, 22, 5, "#f4efe4", 3.5)}{P("M -13,-6 Q -13,-24 0,-24 Q 13,-24 13,-6 Z", "#f4efe4", 3.5)}{E(0, -22, 12, 3, "#c98a3c", 2.5)}{P("M 13,-18 q 9,0 8,7 q -1,5 -9,4", "none", 3)}{[0, 1].map((i) => <path key={i} d={`M ${-3 + i * 6},-28 q ${3 + Math.sin(f / 6 + i) * 2},-6 0,-12`} fill="none" stroke={CREAM} strokeOpacity={0.6} strokeWidth={2.2} strokeLinecap="round" />)}</g>),
  def("thermos-flask", "kitchen", "ফ্লাস্ক", "Thermos flask", ({ v }) => { const c = ["#d9503f", "#3b6ea5", "#2f7f7a"][v % 3]; return <g><Shadow rx={16} />{R(-14, -62, 28, 62, c, 5)}{R(-12, -72, 24, 12, "#e8e2d2", 3)}{HL("M -8,-54 L -8,-10", 3)}</g>; }),
  def("steel-plate-rice", "kitchen", "ভাতের থালা", "Steel plate with rice & curry", () => <Plate curry="#d6842f" dal />),
  def("fish-curry-bowl", "kitchen", "মাছের ঝোলের বাটি", "Fish curry bowl", () => <g><Shadow rx={24} />{P("M -24,-18 Q -22,0 0,0 Q 22,0 24,-18 Z", "#e8e2d2", 4)}{E(0, -18, 24, 6, "#d6842f")}<g transform="translate(-2 -20) scale(0.3)"><Fish kind="rohu" dead /></g>{D("M -18,-6 H 18", 2, 0.2)}</g>),
  def("steel-glass", "kitchen", "স্টিলের গ্লাস", "Steel water glass", () => <g><Shadow rx={12} />{P("M -10,-30 L 10,-30 L 8,0 L -8,0 Z", STEEL, 3.5)}{HL("M -6,-26 L -5,-6", 2.4)}</g>),
  def("water-jug", "kitchen", "জগ", "Plastic water jug", ({ v }) => <g><Shadow rx={18} />{P("M -14,-48 L 14,-48 L 12,0 L -12,0 Z", ["#7fb0d9", "#e6a0b4", "#a8c86a"][v % 3], 4)}{P("M 14,-42 q 16,2 14,22 q -2,10 -14,8", "none", 4)}{R(-16, -54, 32, 8, "#e8e2d2", 3)}{HL("M -8,-40 L -8,-8", 3)}</g>),
  def("tiffin-carrier", "kitchen", "টিফিন ক্যারিয়ার", "Tiffin carrier", () => <g><Shadow rx={20} />{[0, 1, 2].map((i) => <React.Fragment key={i}>{R(-18, -20 - i * 22, 36, 20, STEEL, 5)}</React.Fragment>)}{P("M -16,-66 Q 0,-84 16,-66", "none", 3.5)}{R(-4, -66, 8, 6, "#555", 2, 3)}</g>),
  def("boti-blade", "kitchen", "বঁটি", "Boti cutting blade", () => <g><Shadow rx={44} />{R(-44, -10, 88, 12, WOOD, 4)}{P("M -4,-10 L 40,-10 L 40,-60 Q 16,-56 -4,-10 Z", "#aeb4bb", 4)}{HL("M 10,-18 Q 26,-34 34,-50", 2.5)}{R(-4, -16, 10, 8, WOOD_D, 2, 3)}</g>),
  def("sil-pata", "kitchen", "শিল-পাটা", "Sil-pata grinding stone", () => <g><Shadow rx={34} />{P("M -34,0 L -28,-18 L 28,-18 L 34,0 Z", "#8f8a92", 4)}{R(-16, -30, 34, 12, "#6e6a72", 6)}{D("M -20,-8 H 20", 2, 0.3)}</g>),
  def("rice-sieve", "kitchen", "কুলা", "Winnowing tray (kula)", ({ f }) => <g transform={`rotate(${Math.sin(f / 5) * 4})`}>{P("M -40,-6 Q 0,22 40,-6 L 30,-28 L -30,-28 Z", "#d8bd6a", 4)}{[-20, -8, 4, 16].map((x) => <React.Fragment key={x}>{D(`M ${x},-26 L ${x * 1.2},-6`, 2, 0.35)}</React.Fragment>)}{[[-14, -30], [6, -32], [18, -29], [-4, -30]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={3} ry={1.5} fill={CREAM} stroke={INK} strokeWidth={1} />)}</g>),
  // ── food
  def("rice-mound", "food", "ভাতের স্তূপ", "Heap of rice", () => <g>{rice()}</g>),
  def("roti-stack", "food", "রুটির স্তূপ", "Stack of roti", () => <g><Shadow rx={26} />{[0, 1, 2, 3].map((i) => <React.Fragment key={i}>{E(0, -4 - i * 5, 24, 6, ["#e3c690", "#dcb97c", "#e8cfa0", "#d8b070"][i], 3)}</React.Fragment>)}</g>),
  def("paratha-fold", "food", "পরোটা", "Paratha", () => <g><Shadow rx={22} />{P("M -24,-4 Q -26,-24 0,-26 Q 26,-24 24,-4 Q 0,4 -24,-4 Z", "#e0b86a", 4)}{D("M -14,-8 Q 0,-20 14,-8 M -10,-4 Q 0,-14 10,-4", 2.2, 0.35)}</g>),
  def("torn-roti-piece", "food", "ছেঁড়া রুটি", "Torn roti piece", () => <g>{P("M -9,-3 Q -11,-10 -2,-11 Q 8,-10 9,-3 L 4,0 L -2,-2 Z", "#e3c690", 3)}</g>, { held: true }),
  def("rice-morsel", "food", "ভাতের লোকমা", "Rice morsel held in fingertips", () => <g>{E(0, -3, 7, 5.4, CREAM, 2.5)}{[-3, 2].map((x) => <circle key={x} cx={x} cy={-4} r={1.1} fill={INK} opacity={0.35} />)}{E(3, -1, 3, 2, "#d6842f", 0)}</g>, { held: true }),
  def("muri-bowl", "food", "মুড়ির বাটি", "Puffed-rice bowl", () => <g><Shadow rx={26} />{P("M -24,-18 Q -22,0 0,0 Q 22,0 24,-18 Z", "#c4693f", 4)}{[[-14, -22], [-4, -26], [8, -24], [16, -20], [0, -20], [-8, -19]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={5} ry={3.4} fill="#f3e7c8" stroke={INK} strokeWidth={1.8} />)}</g>),
  def("jhalmuri-cone", "food", "ঝালমুড়ি", "Jhalmuri paper cone", () => <g transform="rotate(-8)">{P("M -14,-36 L 14,-36 L 4,0 L -4,0 Z", "#e8dcc0", 3.5)}{[[-8, -40], [0, -44], [8, -40], [-2, -38]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={5} ry={3.4} fill="#f3e7c8" stroke={INK} strokeWidth={1.8} />)}{[[-4, -42], [6, -42]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={2} fill={i ? "#d9503f" : "#4f8a4a"} />)}{D("M -8,-28 H 8", 2, 0.3)}</g>, { held: true }),
  def("chanachur-packet", "food", "চানাচুর প্যাকেট", "Chanachur packet", ({ v }) => <g>{P("M -14,-44 L 14,-44 L 16,0 L -16,0 Z", ["#d9503f", "#e3a83b", "#2f7f7a"][v % 3], 3.5)}{D("M -14,-40 H 14 M -15,-4 H 15", 2.5, 0.4)}{C(0, -22, 8, CREAM, 2.5)}</g>),
  def("biscuit-jar", "food", "বিস্কুটের বয়াম", "Biscuit jar", () => <g><Shadow rx={22} />{R(-20, -52, 40, 52, "#eef3f4", 6)}{R(-22, -62, 44, 12, "#d9503f", 4)}{[[-8, -22], [6, -30], [0, -12], [8, -14]].map(([x, y], i) => <React.Fragment key={i}>{C(x, y, 7, "#d6a45a", 2.5)}</React.Fragment>)}{HL("M -14,-46 L -14,-8", 3)}</g>),
  def("banana-bunch", "food", "কলার কাঁদি", "Banana bunch", () => <g>{R(-3, -90, 6, 30, "#6b8a3a", 2, 3)}{[-14, -4, 6, 16].map((x, i) => <path key={i} d={`M 0,-60 Q ${x * 2},-30 ${x * 2.4},${-6 + i}`} stroke={INK} strokeWidth={16} strokeLinecap="round" fill="none" />)}{[-14, -4, 6, 16].map((x, i) => <path key={i} d={`M 0,-60 Q ${x * 2},-30 ${x * 2.4},${-6 + i}`} stroke={["#f0cf4a", "#e8c43a", "#f4d85a", "#e3b830"][i]} strokeWidth={11} strokeLinecap="round" fill="none" />)}</g>),
  def("singara-plate", "food", "সিঙ্গারা", "Singara tray", () => <g><Shadow rx={34} />{E(0, -4, 34, 8, STEEL)}{[-18, 0, 18].map((x, i) => <React.Fragment key={i}>{P(`M ${x - 12},-8 L ${x + 12},-8 L ${x},-34 Z`, "#d6a050", 3.5)}</React.Fragment>)}</g>),
  def("jilapi-tray", "food", "জিলাপি", "Jilapi tray", () => <g><Shadow rx={34} />{E(0, -4, 34, 8, STEEL)}{[-18, 0, 18].map((x) => <g key={x}><circle cx={x} cy={-14} r={11} fill="none" stroke={INK} strokeWidth={8} /><circle cx={x} cy={-14} r={11} fill="none" stroke="#e08a2a" strokeWidth={4.4} /><circle cx={x} cy={-14} r={4} fill="none" stroke="#e08a2a" strokeWidth={3} /></g>)}</g>),
  def("mishti-doi-pot", "food", "মিষ্টি দই", "Bogurar doi clay pot", () => <g><Shadow rx={20} />{P("M -16,-34 L 16,-34 L 12,0 L -12,0 Z", "#b5683f", 4)}{E(0, -34, 16, 4, "#f3e7c8")}{D("M -12,-20 H 12", 2.4, 0.3)}</g>),
  def("sweets-box", "food", "মিষ্টির প্যাকেট", "Sweets box", () => <g><Shadow rx={26} />{R(-24, -22, 48, 22, "#e8dcc0", 3)}{[-14, 0, 14].map((x) => <React.Fragment key={x}>{C(x, -24, 7, ["#f0ead2", "#e3a83b", "#d9708a"][(x + 14) / 14], 2.5)}</React.Fragment>)}{D("M -24,-8 H 24", 2, 0.3)}</g>),
  def("egg-tray", "food", "ডিমের ট্রে", "Egg tray", () => <g><Shadow rx={30} />{R(-30, -12, 60, 12, "#c9b8a0", 3)}{[-20, -10, 0, 10, 20].map((x) => <React.Fragment key={x}>{E(x, -14, 6, 8, "#f1e5cd", 2.5)}</React.Fragment>)}</g>),
  ...Object.keys(FRUIT).map((k) => def("fruit-" + k, "food", { mango: "আম", banana: "কলা", coconut: "ডাব", jackfruit: "কাঁঠাল", watermelon: "তরমুজ", lychee: "লিচু", papaya: "পেঁপে", pineapple: "আনারস", guava: "পেয়ারা", jamun: "কালোজাম" }[k]!, "Fruit: " + k, () => <g><Shadow rx={20} />{FRUIT[k]()}</g>)),
  // ── vegetables in baskets
  ...Object.keys(VEG).map((k) => def("veg-" + k, "market", { tomato: "টমেটো", brinjal: "বেগুন", chili: "কাঁচা মরিচ", onion: "পেঁয়াজ", potato: "আলু", lau: "লাউ", kumra: "কুমড়া", karola: "করলা", cauliflower: "ফুলকপি", palong: "পালং শাক", cucumber: "শসা", carrot: "গাজর" }[k]!, "Vegetable basket: " + k, () => basket(<g>{VEG[k]()}{VEG[k]() && <g transform="translate(24 -2) scale(0.9)">{VEG[k]()}</g>}</g>))),
  ...FISHK.map((k) => def("fish-" + k, "fish", FISH_BN[k], "Fish: " + k, () => <g transform="translate(0 -16)"><Fish kind={k} dead /></g>, { ref: "species-specific silhouette" })),
  def("fish-tray-ice", "fish", "বরফে মাছের ট্রে", "Fish tray with crushed ice", ({ v }) => <g><Shadow rx={70} />{R(-68, -14, 136, 14, "#7fb0d9", 4)}{P("M -62,-14 Q -40,-34 -10,-24 Q 20,-38 62,-14 Z", "#e8f4f8", 3)}<g transform="translate(0 -22)"><FishPile kinds={v % 2 ? ["hilsa", "hilsa", "hilsa"] : ["rohu", "katla", "mrigal"]} seed={v + 2} w={120} /></g></g>),
  def("fish-basket-live", "fish", "জ্যান্ত মাছের চাড়ি", "Live fish tub (dola)", ({ f }) => <g><Shadow rx={44} />{P("M -42,-34 L 42,-34 L 34,0 L -34,0 Z", "#3b6ea5", 4)}{E(0, -34, 42, 9, "#7fb8d9")}<g transform={`translate(-14 ${-34 + Math.sin(f / 7) * 2}) scale(0.4)`}><Fish kind="rohu" wiggle={Math.sin(f / 5)} /></g><g transform={`translate(16 ${-33 + Math.sin(f / 6 + 2) * 2}) scale(0.34)`}><Fish kind="koi" wiggle={Math.sin(f / 4)} /></g>{D("M -30,-18 H 30", 2, 0.25)}</g>),
  def("hanging-scale", "market", "দাঁড়িপাল্লা", "Hanging balance (dari-palla)", ({ f }) => <g>{P("M 0,-90 L 0,-70", "none", 3)}<g transform={`rotate(${Math.sin(f / 20) * 2} 0 -70)`}>{R(-60, -72, 120, 5, "#8a5a38", 2, 3)}{[-56, 56].map((x) => <g key={x}>{D(`M ${x},-68 L ${x - 14},-30 M ${x},-68 L ${x + 14},-30`, 2, 0.7)}{P(`M ${x - 22},-30 Q ${x},-14 ${x + 22},-30 Z`, "#c9cdd2", 3.5)}</g>)}</g></g>),
  def("weights-set", "market", "বাটখারা", "Iron weights", () => <g>{[[-26, 18], [-4, 14], [16, 10], [30, 7]].map(([x, s], i) => <React.Fragment key={i}>{P(`M ${x - s},0 L ${x + s},0 L ${x + s * 0.7},${-s * 1.5} L ${x - s * 0.7},${-s * 1.5} Z`, "#3d3d44", 3.5)}{C(x, -s * 1.7, 3, "#3d3d44", 2.5)}</React.Fragment>)}</g>),
  def("plastic-crate", "market", "প্লাস্টিক ক্রেট", "Plastic crate", ({ v }) => <g><Shadow rx={32} />{R(-30, -26, 60, 26, ["#d9503f", "#3b6ea5", "#e3a83b"][v % 3], 3)}{[-18, -6, 6, 18].map((x) => <React.Fragment key={x}>{R(x - 3, -20, 6, 12, "#2b1d33", 2, 0)}</React.Fragment>)}</g>),
  def("jute-sack", "market", "চটের বস্তা", "Jute sack of grain", ({ v }) => <g><Shadow rx={26} />{P("M -22,0 Q -28,-34 -18,-50 L 18,-50 Q 28,-34 22,0 Z", ["#c9a45f", "#b8935a", "#d8bd8a"][v % 3], 4)}{P("M -18,-50 Q -6,-58 6,-52 Q 14,-58 18,-50", "none", 3.5)}{D("M -10,-44 L -12,-6 M 4,-44 L 6,-4", 2, 0.3)}{[[-6, -22], [6, -30]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={3} ry={1.4} fill="#6b4a2a" opacity={0.4} />)}</g>),
  def("chicken-cage", "market", "মুরগির খাঁচা", "Bamboo poultry cage", () => <g><Shadow rx={44} />{P("M -40,0 L -34,-52 Q 0,-66 34,-52 L 40,0 Z", "#d8bd6a", 4)}{[-24, -12, 0, 12, 24].map((x) => <React.Fragment key={x}>{D(`M ${x},-58 L ${x * 1.1},-4`, 3, 0.5)}</React.Fragment>)}{D("M -36,-30 H 36", 3, 0.5)}</g>),
  def("price-board", "market", "দামের বোর্ড", "Price chalkboard", ({ v }) => <g><Shadow rx={30} />{R(-30, -60, 60, 44, "#2f3b37", 4)}<text x={0} y={-42} textAnchor="middle" fontFamily="Hind Siliguri" fontWeight={700} fontSize={14} fill={CREAM}>{["ইলিশ ১৮০০", "রুই ৩৫০", "আলু ৪৫"][v % 3]}</text>{D("M -22,-30 H 22", 2, 0.6)}{R(-28, -16, 6, 16, WOOD_D, 1, 3)}{R(22, -16, 6, 16, WOOD_D, 1, 3)}</g>),
  def("hanging-bananas", "market", "ঝোলানো কলা", "Hanging banana row", () => <g>{D("M -50,-60 H 50", 3, 0.7)}{[-36, -12, 12, 36].map((x, i) => <g key={i} transform={`translate(${x} -60)`}>{P("M 0,0 Q 10,20 0,40 Q -10,20 0,0", ["#f0cf4a", "#e8c43a"][i % 2], 3)}</g>)}</g>),
  def("sign-shop", "signage", "দোকানের সাইনবোর্ড", "Shop signboard", ({ v }) => <Sign w={190} h={50} fill={["#3b8f5a", "#3b6ea5", "#d9503f", "#e3a83b"][v % 4]} text={["নিউ আল-আমিন স্টোর", "মা ফার্মেসি", "রহমান মাছ ঘর", "সোনালী টেইলার্স"][v % 4]} />),
];

export { hanging };
export { WOOD, WOOD_D, TIN, STEEL, CLAY, basket };
