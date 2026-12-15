import React from "react";
import { C, CREAM, D, E, HL, INK, P, R, Shadow, Sign, hash01, line, sh } from "./kit";
import { def, type PropDef, WOOD, WOOD_D, TIN, STEEL, CLAY } from "./props1";

/** checked gamchha cloth. v: 0 neat folded, 1 wet & hanging, 2 stretched taut (two-handed) */
export const Gamchha: React.FC<{ v?: number; color?: string; f?: number }> = ({ v = 0, color = "#d9503f", f = 0 }) => {
  const dk = sh(color, -30);
  if (v === 2)
    return (
      <g>
        {P("M -44,-9 Q 0,-4 44,-9 L 44,9 Q 0,14 -44,9 Z", color, 3.5)}
        {[-30, -14, 2, 18, 34].map((x) => <React.Fragment key={x}>{D(`M ${x},-8 V 11`, 3, 0.45)}</React.Fragment>)}
        {D("M -42,0 Q 0,5 42,0", 3, 0.45)}
        <rect x={-44} y={-9} width={5} height={18} fill={dk} opacity={0.35} />
      </g>
    );
  if (v === 1)
    return (
      <g>
        {P(`M -18,0 Q -24,26 -16,50 L 16,50 Q 24,26 18,0 Z`, sh(color, -12), 3.5)}
        {[-8, 4].map((x) => <React.Fragment key={x}>{D(`M ${x},2 Q ${x * 1.5},26 ${x * 1.2},48`, 3, 0.4)}</React.Fragment>)}
        {D("M -16,22 H 16 M -18,36 H 18", 3, 0.4)}
        {[0, 1].map((i) => <ellipse key={i} cx={-6 + i * 12} cy={58 + ((f * 2 + i * 14) % 24)} rx={2.2} ry={3.4} fill="#7fb8d9" opacity={0.85 - ((f * 2 + i * 14) % 24) / 40} />)}
      </g>
    );
  return (
    <g>
      {P("M -22,-12 Q 0,-18 22,-12 L 24,12 Q 0,18 -24,12 Z", color, 3.5)}
      {[-12, 0, 12].map((x) => <React.Fragment key={x}>{D(`M ${x},-13 V 14`, 3, 0.4)}</React.Fragment>)}
      {D("M -22,0 H 22", 3, 0.4)}
    </g>
  );
};

export const Phone: React.FC<{ smart?: boolean; lit?: boolean }> = ({ smart = true, lit = true }) => (
  <g>
    {R(-8, -16, 16, 32, smart ? "#2b3340" : "#4a4a52", 4, 3.5)}
    {smart ? R(-6, -13, 12, 24, lit ? "#9fd0e8" : "#1f2530", 2, 0) : <>{R(-6, -13, 12, 9, lit ? "#b5d98a" : "#1f2530", 1, 0)}{[0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => <rect key={r + "" + c} x={-5.5 + c * 4} y={-2 + r * 4} width={3} height={2.6} fill={CREAM} opacity={0.7} />))}</>}
    {smart && lit && <path d="M -4,-8 H 4 M -4,-3 H 2" stroke={CREAM} strokeWidth={1.6} opacity={0.7} />}
  </g>
);

export const Notes: React.FC<{ n?: number; fan?: number }> = ({ n = 3, fan = 0 }) => (
  <g>
    {Array.from({ length: n }).map((_, i) => (
      <g key={i} transform={`rotate(${(i - (n - 1) / 2) * (6 + fan * 18)} 0 14)`}>
        <rect x={-18} y={-12} width={36} height={18} rx={2} fill={["#c9d98a", "#e0b3a0", "#a9d0c8", "#d8c9e0"][i % 4]} {...line(2.5)} />
        <circle cx={0} cy={-3} r={5} fill="none" stroke={INK} strokeOpacity={0.4} strokeWidth={1.6} />
        <path d="M -14,-8 H -9 M 9,2 H 14" stroke={INK} strokeOpacity={0.35} strokeWidth={1.6} />
      </g>
    ))}
  </g>
);

export const Broom: React.FC = () => (
  <g>
    <rect x={-2.6} y={-92} width={5.2} height={80} rx={2} fill="#b88a4a" {...line(3)} />
    <path d="M -14,-14 L 14,-14 L 22,30 L -22,30 Z" fill="#d6b868" {...line(3.5)} />
    {[-12, -5, 2, 9, 16].map((x) => <React.Fragment key={x}>{D(`M ${x * 0.7},-12 L ${x * 1.2},28`, 2, 0.4)}</React.Fragment>)}
    {R(-16, -18, 32, 7, "#8a5a38", 2, 3)}
  </g>
);

export { Umbrella } from "../bd2/umbrella";

const bike = (f: number) => (
  <g>
    <Shadow rx={60} />
    {[-40, 40].map((x) => <g key={x} transform={`translate(${x} -30)`}><circle r={30} fill="none" stroke={INK} strokeWidth={6} /><circle r={30} fill="none" stroke="#7a7f88" strokeWidth={2.4} />{[0, 60, 120].map((a) => <path key={a} d="M -30,0 H 30" stroke={INK} strokeOpacity={0.4} strokeWidth={1.6} transform={`rotate(${a + f * 6})`} />)}</g>)}
    <path d="M -40,-30 L -8,-58 L 30,-58 L 40,-30 M -8,-58 L 6,-30 L -40,-30 M 30,-58 L 34,-74 M 30,-74 H 44" fill="none" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <path d="M -40,-30 L -8,-58 L 30,-58 L 40,-30 M -8,-58 L 6,-30 L -40,-30 M 30,-58 L 34,-74 M 30,-74 H 44" fill="none" stroke="#d9503f" strokeWidth={4} strokeLinejoin="round" />
    {R(-18, -68, 22, 7, "#3a3a3f", 3, 3)}
  </g>
);

const HAT = (c: string) => (
  <g>
    <path d="M -22,0 Q -22,-24 0,-26 Q 22,-24 22,0 Z" fill={c} {...line(3.5)} />
    {D("M -18,-8 H 18 M -14,-16 H 14", 2, 0.3)}
    {R(-24, -4, 48, 8, sh(c, 12), 4, 3.5)}
  </g>
);

export const PROPS_B: PropDef[] = [
  // ── agriculture & rural work
  def("lathi", "agri", "লাঠি", "Bamboo lathi", () => <g>{R(-3, -110, 6, 110, "#c8a64f", 3, 3)}{[-70, -30].map((y) => <React.Fragment key={y}>{D(`M -3,${y} h 6`, 2.5, 0.6)}</React.Fragment>)}</g>, { held: true }),
  def("sickle-kaste", "agri", "কাস্তে", "Sickle (kaste)", () => <g>{R(-3, -14, 6, 30, WOOD_D, 2, 3)}{P("M 0,-14 Q 30,-18 30,-48 Q 18,-30 0,-26 Z", "#aeb4bb", 3.5)}</g>, { held: true }),
  def("hoe-kodal", "agri", "কোদাল", "Hoe / spade (kodal)", () => <g>{R(-3, -100, 6, 100, WOOD, 3, 3)}{P("M -16,-4 L 16,-4 L 12,22 L -12,22 Z", "#8f9aa4", 3.5)}</g>, { held: true }),
  def("plough-yoke", "agri", "জোয়াল-লাঙ্গল", "Wooden plough & yoke", () => <g><Shadow rx={60} />{P("M -60,-70 Q 0,-58 60,-70 L 60,-60 Q 0,-48 -60,-60 Z", WOOD, 4)}{P("M 0,-52 L 40,-6 L 60,2 L 30,-4 L -6,-48 Z", WOOD_D, 3.5)}{P("M 60,2 L 76,-6 L 70,10 Z", "#8f9aa4", 3)}{D("M -50,-66 H 50", 2, 0.3)}</g>),
  def("bamboo-ladder", "agri", "বাঁশের মই", "Bamboo ladder", () => <g>{R(-20, -150, 6, 150, "#c8a64f", 3, 3)}{R(14, -150, 6, 150, "#c8a64f", 3, 3)}{[-130, -100, -70, -40, -10].map((y) => <React.Fragment key={y}>{R(-20, y, 40, 5, "#b8924a", 2, 3)}</React.Fragment>)}</g>),
  def("fishing-net", "agri", "জাল", "Cast net (jal)", () => <g>{P("M -50,0 Q -48,-40 0,-48 Q 48,-40 50,0 Z", "rgba(255,250,240,0.25)", 3.5)}{[-36, -18, 0, 18, 36].map((x) => <React.Fragment key={x}>{D(`M ${x},-2 Q ${x * 0.8},-30 ${x * 0.15},-46`, 2, 0.45)}</React.Fragment>)}{[-12, -26, -38].map((y) => <React.Fragment key={y}>{D(`M -46,${y} Q 0,${y - 8} 46,${y}`, 2, 0.4)}</React.Fragment>)}{[-48, -24, 0, 24, 48].map((x) => <React.Fragment key={x}>{C(x, 0, 3, "#6a6a72", 2)}</React.Fragment>)}</g>),
  def("fish-trap-polo", "agri", "পলো", "Bamboo fish trap (polo)", () => <g><Shadow rx={30} />{P("M -14,-72 L 14,-72 L 30,0 L -30,0 Z", "#d8bd6a", 4)}{[-18, -9, 0, 9, 18].map((x) => <React.Fragment key={x}>{D(`M ${x * 0.5},-70 L ${x * 1.6},-2`, 2.4, 0.5)}</React.Fragment>)}{[-20, -40, -58].map((y) => <React.Fragment key={y}>{D(`M -26,${y} H 26`, 2.4, 0.4)}</React.Fragment>)}</g>),
  def("paddy-sheaf", "agri", "ধানের আঁটি", "Paddy sheaf", () => <g><Shadow rx={22} />{P("M -14,0 L -8,-60 L 8,-60 L 14,0 Z", "#d6b050", 3.5)}{[-8, -3, 3, 8].map((x) => <React.Fragment key={x}>{D(`M ${x},-58 L ${x * 1.4},-2`, 2, 0.4)}</React.Fragment>)}{P("M -10,-30 Q 0,-24 10,-30", "none", 3.5)}{[-8, 0, 8].map((x) => <path key={x} d={`M ${x},-60 q ${x * 0.4},-16 ${x * 0.8},-22`} stroke={INK} strokeWidth={3} fill="none" />)}</g>),
  def("hay-stack", "agri", "খড়ের গাদা", "Hay stack (khar gada)", () => <g><Shadow rx={70} />{P("M -66,0 Q -60,-70 0,-96 Q 60,-70 66,0 Z", "#d6b868", 4.5)}{[-40, -20, 0, 20, 40].map((x) => <React.Fragment key={x}>{D(`M ${x},-70 L ${x * 1.3},-4`, 2.5, 0.35)}</React.Fragment>)}{P("M -6,-96 L 0,-108 L 6,-96", "none", 3.5)}</g>),
  def("jute-bundle", "agri", "পাটের আঁটি", "Jute stalk bundle", () => <g><Shadow rx={20} />{[-10, -5, 0, 5, 10].map((x) => <path key={x} d={`M ${x},0 L ${x * 0.5},-120`} stroke={INK} strokeWidth={7} strokeLinecap="round" />)}{[-10, -5, 0, 5, 10].map((x, i) => <path key={x} d={`M ${x},0 L ${x * 0.5},-120`} stroke={["#c8b068", "#b8a058", "#d4bc78"][i % 3]} strokeWidth={4} strokeLinecap="round" />)}{R(-14, -50, 28, 6, "#8a5a38", 2, 3)}</g>),
  def("dheki", "agri", "ঢেঁকি", "Dheki rice husker", ({ f }) => <g><Shadow rx={70} />{R(-60, -8, 120, 8, WOOD_D, 2)}<g transform={`rotate(${Math.sin(f / 14) * 6} 10 -34)`}>{P("M -70,-26 L 70,-42 L 70,-32 L -70,-16 Z", WOOD, 4)}{R(56, -70, 12, 32, WOOD_D, 2, 3.5)}</g>{R(40, -34, 8, 34, WOOD_D, 2, 3)}{E(60, -4, 20, 6, "#8f8a92")}</g>),
  def("water-bucket", "agri", "বালতি", "Plastic bucket", ({ v }) => <g><Shadow rx={20} />{P("M -18,-34 L 18,-34 L 14,0 L -14,0 Z", ["#4a78b8", "#d9503f", "#4f8a4a", "#e3a83b"][v % 4], 4)}{E(0, -34, 18, 4, "#7fb8d9", 3)}{P("M -17,-34 Q 0,-62 17,-34", "none", 3)}</g>, { held: true }),
  def("kolshi-carry", "agri", "কলসি", "Brass kolshi", () => <g><Shadow rx={22} />{P("M -10,-46 Q -28,-30 -20,-6 Q -14,2 0,2 Q 14,2 20,-6 Q 28,-30 10,-46 Z", "#d8a63c", 4)}{R(-12, -54, 24, 10, "#b8862c", 3, 3.5)}{HL("M -16,-32 Q -18,-18 -14,-10", 2.5)}</g>, { held: true }),
  def("firewood-bundle", "agri", "লাকড়ির আঁটি", "Firewood bundle", () => <g><Shadow rx={34} />{[0, 1, 2, 3, 4].map((i) => <React.Fragment key={i}>{R(-34 + i * 3, -14 - i * 6, 66 - i * 2, 9, ["#8a5a38", "#a06a40", "#7a4a2c"][i % 3], 4, 3)}</React.Fragment>)}{R(-6, -42, 8, 36, "#c8a64f", 2, 2.5)}</g>),
  def("hand-cart-thela", "transport", "ঠেলাগাড়ি", "Thela hand-cart", () => <g><Shadow rx={70} />{R(-60, -56, 120, 12, "#8a5a38", 3)}{R(-60, -80, 6, 24, WOOD_D, 1, 3)}{R(54, -80, 6, 24, WOOD_D, 1, 3)}{P("M -60,-52 L -108,-60", "none", 5)}<g transform="translate(0 -22)"><circle r={22} fill="none" stroke={INK} strokeWidth={6} /><circle r={4} fill={INK} />{[0, 60, 120].map((a) => <path key={a} d="M -22,0 H 22" stroke={INK} strokeOpacity={0.5} strokeWidth={2} transform={`rotate(${a})`} />)}</g></g>),
  def("bicycle", "transport", "সাইকেল", "Bicycle", ({ f }) => bike(f)),
  def("oil-drum", "transport", "ড্রাম", "Oil drum", ({ v }) => <g><Shadow rx={26} />{R(-24, -64, 48, 64, ["#3b6ea5", "#c9573b", "#4f8a4a"][v % 3], 5)}{D("M -24,-48 H 24 M -24,-16 H 24", 3, 0.4)}{E(0, -64, 24, 5, sh("#3b6ea5", 20))}</g>),
  def("tool-box", "transport", "যন্ত্রপাতির বাক্স", "Mechanic tool box", () => <g><Shadow rx={32} />{R(-30, -26, 60, 26, "#c9573b", 4)}{P("M -16,-26 Q 0,-42 16,-26", "none", 4)}{R(-4, -18, 8, 6, "#e3a83b", 1, 2.5)}</g>),
  def("tyre-stack", "transport", "টায়ার", "Stacked tyres", () => <g><Shadow rx={34} />{[0, 1, 2].map((i) => <React.Fragment key={i}>{E(0, -8 - i * 14, 32, 10, "#3a3a3f", 4)}{E(0, -10 - i * 14, 14, 4, "#6e6a72", 2.5)}</React.Fragment>)}</g>),
  def("rope-coil", "transport", "দড়ি", "Coiled rope", () => <g><Shadow rx={24} />{[0, 1, 2].map((i) => <React.Fragment key={i}>{E(0, -6 - i * 5, 24 - i * 3, 8, "#c8a05a", 3)}</React.Fragment>)}{E(0, -18, 8, 3, "#8a6a30", 2.5)}</g>),
  // ── clothing & personal
  def("gamchha-folded", "personal", "গামছা", "Gamchha (folded)", ({ v }) => <Gamchha v={0} color={["#d9503f", "#3b6ea5", "#c4583a", "#2f7f7a"][v % 4]} />, { held: true }),
  def("gamchha-wet", "personal", "ভেজা গামছা", "Wet gamchha", ({ f, v }) => <Gamchha v={1} f={f} color={["#d9503f", "#3b6ea5", "#c4583a", "#2f7f7a"][v % 4]} />, { held: true }),
  def("shawl-chador", "personal", "চাদর", "Winter shawl", ({ v }) => <g>{P("M -30,0 Q -34,-44 -10,-52 L 20,-50 Q 34,-30 28,0 Z", ["#8e7a5a", "#6b6f8c", "#7a3d4d"][v % 3], 4)}{D("M -20,-40 L -22,-4 M -6,-46 L -8,-2 M 8,-44 L 8,-2", 2.5, 0.3)}{[-28, -20, -12, 0, 12, 22].map((x) => <path key={x} d={`M ${x},0 l 0,8`} stroke={INK} strokeWidth={2.4} />)}</g>),
  def("sandals-pair", "personal", "স্যান্ডেল", "Rubber sandals", ({ v }) => <g>{[-14, 14].map((x, i) => <g key={i} transform={`translate(${x} 0) rotate(${i ? 8 : -6})`}>{E(0, -3, 11, 5, ["#3a3a3f", "#c9573b", "#3b6ea5"][v % 3], 3)}{P("M -6,-4 Q 0,-14 6,-4", "none", 2.8)}</g>)}</g>),
  def("topi-cap", "personal", "টুপি", "Prayer cap (topi)", () => <g>{HAT("#fffaf0")}</g>),
  def("jainamaz", "religion", "জায়নামাজ", "Prayer mat", ({ v }) => { const c = ["#4a6b8a", "#8a3b4a", "#2f6b57"][v % 3]; return <g>{P("M -44,0 L 44,0 L 36,-24 L -36,-24 Z", c, 4)}{P("M -22,-4 Q 0,-34 22,-4", "none", 2.6)}{D("M -34,-8 H 34", 2, 0.4)}{R(-44, -2, 88, 4, CREAM, 0, 0)}</g>; }),
  def("tasbih", "religion", "তসবিহ", "Prayer beads", () => <g>{Array.from({ length: 14 }).map((_, i) => <circle key={i} cx={Math.cos((i / 14) * 6.28) * 12} cy={Math.sin((i / 14) * 6.28) * 12} r={2.8} fill="#e8dcc0" stroke={INK} strokeWidth={1.8} />)}</g>, { held: true }),
  def("school-bag", "personal", "স্কুল ব্যাগ", "School bag", ({ v }) => <g><Shadow rx={22} />{R(-20, -46, 40, 46, ["#3b6ea5", "#d9708a", "#e3a83b"][v % 3], 8)}{R(-14, -22, 28, 18, sh("#3b6ea5", 12), 4, 3)}{P("M -10,-46 Q 0,-60 10,-46", "none", 4)}</g>),
  def("raincoat-poncho", "personal", "রেইনকোট", "Plastic raincoat", () => <g>{P("M -26,0 L -14,-60 L 14,-60 L 26,0 Z", "#e3a83b", 4)}{D("M 0,-60 V 0", 2.5, 0.4)}{R(-8, -62, 16, 8, sh("#e3a83b", -20), 3, 3)}</g>),
  def("wristwatch", "personal", "হাতঘড়ি", "Wristwatch", () => <g>{R(-10, -4, 20, 8, "#8a5a38", 2, 3)}{C(0, 0, 8, CREAM, 3)}{D("M 0,0 V -5 M 0,0 L 4,2", 1.8, 0.8)}</g>),
  def("hand-mirror-comb", "personal", "আয়না-চিরুনি", "Mirror & comb", () => <g>{C(0, -22, 16, "#bfe0ea")}{HL("M -8,-28 L -2,-34", 3)}{R(-3, -6, 6, 24, WOOD, 2, 3)}</g>, { held: true }),
  // ── education / work
  def("slate-board", "edu", "শ্লেট", "Child's slate", () => <g>{R(-22, -30, 44, 30, "#3a3a3f", 3, 4)}{D("M -14,-20 H 10 M -14,-10 H 14", 2.5, 0.9)}</g>),
  def("book-stack", "edu", "বইয়ের স্তূপ", "Stack of books", () => <g><Shadow rx={26} />{["#3b6ea5", "#d9503f", "#4f8a4a", "#e3a83b"].map((c, i) => <React.Fragment key={i}>{R(-24 + i * 2, -8 - i * 10, 48 - i * 4, 10, c, 2, 3.5)}</React.Fragment>)}</g>),
  def("blackboard", "edu", "ব্ল্যাকবোর্ড", "School blackboard", () => <g>{R(-90, -110, 180, 100, "#2f3b37", 4, 5)}<text x={-60} y={-70} fontFamily="Hind Siliguri" fontWeight={700} fontSize={26} fill={CREAM} opacity={0.9}>অ আ ই ঈ উ ঊ</text>{D("M -70,-40 H 20", 3, 0.7)}{R(-90, -12, 180, 6, WOOD_D, 1, 3)}</g>),
  def("khata-ledger", "edu", "হিসাবের খাতা", "Shop ledger (khata)", () => <g>{R(-22, -30, 44, 30, "#8a2b3a", 3)}{R(-22, -30, 8, 30, "#5a1b27", 2, 3)}{D("M -8,-20 H 16 M -8,-12 H 16", 2.4, 0.5)}</g>),
  def("sewing-machine", "work", "সেলাই মেশিন", "Treadle sewing machine", ({ f }) => <g><Shadow rx={50} />{R(-44, -54, 88, 10, WOOD, 3)}{P("M -34,-44 L -34,0 M 34,-44 L 34,0", "none", 5)}<g transform={`rotate(${f * 12} 0 -16)`}>{C(0, -16, 16, "none", 4)}{D("M -16,-16 H 16 M 0,-32 V 0", 2, 0.5)}</g>{P("M -30,-54 Q -30,-84 0,-84 L 28,-84 L 28,-70 L 8,-70 L 8,-54 Z", "#2b3340", 4)}{C(28, -77, 3, "#c9cdd2", 2.5)}</g>),
  def("scissors-spool", "work", "কাঁচি-সুতা", "Scissors & thread spool", () => <g>{P("M -14,6 L 10,-18 M -14,-18 L 10,6", "none", 4)}{C(-14, 8, 5, "none", 3)}{C(-14, -20, 5, "none", 3)}{R(18, -14, 14, 20, "#d9503f", 2, 3)}{R(16, -16, 18, 4, WOOD, 1, 2.5)}</g>),
  def("charcoal-iron", "work", "কয়লার ইস্তিরি", "Charcoal iron", () => <g><Shadow rx={26} />{P("M -26,0 L 26,0 L 34,-16 L -22,-22 Z", "#3d3d44", 4)}{P("M -14,-20 Q 0,-40 18,-18", "none", 4)}{[0, 1].map((i) => <ellipse key={i} cx={-6 + i * 14} cy={-8} rx={3} ry={2} fill="#e3723f" />)}</g>),
  def("newspaper-prop", "edu", "খবরের কাগজ", "Newspaper", () => <g>{R(-30, -24, 60, 48, CREAM, 2)}{R(-24, -18, 48, 8, "#4a4350", 1, 0)}{D("M -24,-4 H -2 M -24,4 H -2 M 4,-4 H 24 M 4,4 H 24 M -24,12 H 24", 2, 0.5)}</g>, { held: true }),
  def("calculator", "work", "ক্যালকুলেটর", "Calculator", () => <g>{R(-12, -18, 24, 36, "#4a4a52", 3)}{R(-9, -14, 18, 9, "#b5d98a", 1, 0)}{[0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => <rect key={r + "" + c} x={-8 + c * 6} y={-2 + r * 6} width={4.4} height={4} fill={CREAM} opacity={0.7} />))}</g>),
  def("smartphone", "work", "স্মার্টফোন", "Smartphone", ({ v }) => <Phone smart lit={v % 2 === 0} />, { held: true }),
  def("keypad-phone", "work", "বাটন ফোন", "Keypad phone", () => <Phone smart={false} />, { held: true }),
  def("money-notes", "work", "টাকার নোট", "Taka notes", ({ v }) => <Notes n={2 + (v % 3)} fan={0.4} />, { held: true }),
  // ── signage & wall dressing
  def("tin-sign-ad", "signage", "টিনের বিজ্ঞাপন", "Enamel tin ad sign", ({ v }) => <Sign w={90} h={40} fill={["#d9503f", "#2f7f7a"][v % 2]} text={["ঠান্ডা পানীয়", "মোবাইল রিচার্জ"][v % 2]} />),
  def("film-poster", "signage", "সিনেমার পোস্টার", "Film poster", ({ v }) => <g>{R(-30, -44, 60, 88, ["#e3a83b", "#3b6ea5", "#a14f63"][v % 3], 2)}{E(0, -14, 18, 20, "#f0cca6")}{R(-24, 14, 48, 14, "#d9503f", 2, 3)}<text x={0} y={25} textAnchor="middle" fontFamily="Hind Siliguri" fontWeight={700} fontSize={11} fill={CREAM}>দেখুন আজই</text></g>),
  def("cloth-banner", "signage", "কাপড়ের ব্যানার", "Cloth banner", ({ f, v }) => <g transform={`skewY(${Math.sin(f / 18) * 1.2})`}><Sign w={240} h={44} fill={["#3b6ea5", "#a14f63", "#2f7f7a"][v % 3]} text={["স্বাগতম", "বিক্রয় চলছে", "মেলায় আপনাকে স্বাগত"][v % 3]} /></g>),
  def("rickshaw-art-plate", "signage", "রিকশা আর্ট", "Rickshaw back painting", ({ v }) => <g>{R(-50, -38, 100, 76, ["#2f7f7a", "#d9503f", "#3b6ea5"][v % 3], 4)}{C(-20, -4, 18, "#e3a83b", 3)}{P("M 0,22 Q 20,-30 44,22 Z", "#4f8a4a", 3)}{[-36, 36].map((x) => <React.Fragment key={x}>{C(x, -26, 5, "#fffaf0", 2.5)}</React.Fragment>)}{D("M -44,-32 H 44 M -44,32 H 44", 2.5, 0.6)}</g>),
  def("election-poster", "signage", "নির্বাচনী পোস্টার", "Election poster (torn)", ({ v }) => <g><path d="M -26,-50 L 26,-50 L 22,-10 L 28,50 L -28,50 Z" fill={["#4f8a4a", "#d9503f", "#3b6ea5"][v % 3]} {...line(3.5)} />{E(0, -18, 12, 14, "#f0cca6", 2.5)}{D("M -18,20 H 18 M -18,30 H 12", 2.5, 0.5)}</g>),
  def("hanging-bulb-string", "signage", "ঝুলন্ত বাতি", "Hanging bulb string", ({ f }) => <g>{D("M -120,0 Q 0,26 120,0", 3, 0.8)}{[-90, -45, 0, 45, 90].map((x, i) => <g key={x} transform={`translate(${x} ${Math.sin((x / 120) * 1.57 + 1.57) * 0 + 8 + (1 - (x / 120) ** 2) * 22})`}><path d="M 0,-6 V 4" stroke={INK} strokeWidth={2.4} />{C(0, 10, 7, i % 2 ? "#ffe08a" : "#ffcf5a", 2.5)}<circle cx={0} cy={10} r={14 + Math.sin(f / 5 + i) * 1.5} fill="#ffe08a" opacity={0.22} /></g>)}</g>),
  // ── religious / wedding / festival
  def("marigold-garland", "festival", "গাঁদা ফুলের মালা", "Marigold garland", () => <g>{D("M -80,0 Q 0,34 80,0", 3, 0.7)}{Array.from({ length: 13 }).map((_, i) => { const t = i / 12; const x = -76 + t * 152; const y = Math.sin(t * Math.PI) * 28; return <React.Fragment key={i}>{C(x, y, 7.5, i % 3 === 0 ? "#e3872f" : "#f0b83b", 2.5)}</React.Fragment>; })}</g>),
  def("oil-lamp-prodip", "festival", "প্রদীপ", "Clay oil lamp (prodip)", ({ f }) => <g><Shadow rx={14} />{P("M -12,-8 Q 0,2 12,-8 L 8,-14 L -8,-14 Z", CLAY, 3.5)}<path d={`M 0,-14 q ${2 + Math.sin(f / 3) * 2},-10 0,-18 q -4,8 0,18`} fill="#ffcf5a" {...line(2)} /></g>),
  def("dhak-drum", "festival", "ঢাক", "Dhak drum", () => <g><Shadow rx={30} />{P("M -32,-6 Q -34,-40 -24,-62 L 24,-62 Q 34,-40 32,-6 Z", "#b5683f", 4)}{E(0, -62, 24, 6, "#e8dcc0")}{D("M -26,-52 L 26,-14 M 26,-52 L -26,-14", 2.5, 0.5)}{R(-34, -34, 68, 6, "#d9503f", 3, 3)}</g>),
  def("harmonium", "festival", "হারমোনিয়াম", "Harmonium", () => <g><Shadow rx={34} />{R(-34, -36, 68, 36, WOOD, 4)}{R(-30, -30, 60, 12, CREAM, 2, 3)}{[-20, -10, 0, 10, 20].map((x) => <React.Fragment key={x}>{D(`M ${x},-30 v 12`, 2, 0.6)}</React.Fragment>)}{R(-30, -14, 60, 8, WOOD_D, 2, 3)}</g>),
  def("wedding-gate", "festival", "বিয়ের তোরণ", "Wedding gate (toron)", () => <g>{R(-110, -200, 14, 200, "#4f8a4a", 3)}{R(96, -200, 14, 200, "#4f8a4a", 3)}{P("M -110,-190 Q 0,-250 110,-190 L 110,-160 Q 0,-220 -110,-160 Z", "#d9503f", 4.5)}<g transform="translate(0 -208)"><Sign w={160} h={34} fill="#e3a83b" text="শুভ বিবাহ" color="#2b1d33" /></g>{[-90, -60, -30, 0, 30, 60, 90].map((x) => <React.Fragment key={x}>{C(x, -178 + (1 - (x / 100) ** 2) * -30 + 20, 7, ["#e3a83b", "#d9708a"][Math.abs(x / 30) % 2], 2.5)}</React.Fragment>)}</g>),
  def("alpana-art", "festival", "আলপনা", "Alpana floor painting", () => <g opacity={0.95}>{E(0, 0, 70, 20, "#fff6e6", 0)}{[0, 1, 2, 3, 4, 5].map((i) => <ellipse key={i} cx={0} cy={0} rx={60 - i * 9} ry={16 - i * 2.2} fill="none" stroke={i % 2 ? "#d9503f" : CREAM} strokeWidth={3} />)}{[-40, -20, 20, 40].map((x) => <React.Fragment key={x}>{C(x, 0, 3, "#d9503f", 0)}</React.Fragment>)}</g>),
  def("mango-leaf-kolshi", "festival", "আম্রপল্লব কলস", "Auspicious kolshi with mango leaves", () => <g><Shadow rx={22} />{P("M -12,-34 Q -26,-20 -18,-4 Q -12,2 0,2 Q 12,2 18,-4 Q 26,-20 12,-34 Z", CLAY, 4)}{[-14, 0, 14].map((x) => <path key={x} d={`M ${x * 0.3},-34 q ${x * 1.2},-22 ${x * 1.6},-26`} stroke={INK} strokeWidth={11} strokeLinecap="round" fill="none" />)}{[-14, 0, 14].map((x) => <path key={x} d={`M ${x * 0.3},-34 q ${x * 1.2},-22 ${x * 1.6},-26`} stroke="#4f8a4a" strokeWidth={6} strokeLinecap="round" fill="none" />)}{C(0, -50, 7, "#e3872f", 2.5)}</g>),
  def("quran-rehal", "religion", "রেহাল", "Folding Quran stand", () => <g><Shadow rx={24} />{P("M -22,-4 L 0,-34 L 22,-4 Z", WOOD, 3.5)}{R(-18, -42, 36, 26, "#2f6b57", 3, 3.5)}{D("M -12,-34 H 12 M -12,-28 H 12", 2, 0.5)}</g>),
  // ── wear, weather, street clutter
  def("puddle", "wear", "জমা পানি", "Rain puddle", ({ f, v }) => <g><ellipse cx={0} cy={0} rx={50 + v * 6} ry={10 + v} fill="#8fb8c8" opacity={0.7} stroke={INK} strokeWidth={2.5} strokeOpacity={0.5} />{[0, 1].map((i) => <ellipse key={i} cx={-12 + i * 22} cy={0} rx={4 + ((f + i * 9) % 18) * 0.8} ry={1.4 + ((f + i * 9) % 18) * 0.25} fill="none" stroke={CREAM} strokeOpacity={0.8 - ((f + i * 9) % 18) / 24} strokeWidth={2} />)}</g>),
  def("garbage-heap", "wear", "ময়লার স্তূপ", "Roadside litter heap", ({ v }) => <g><Shadow rx={36} />{P("M -34,0 Q -30,-22 -10,-24 Q 6,-32 22,-20 Q 36,-14 34,0 Z", "#7a6a58", 4)}{[[-14, -16, "#d9503f"], [8, -22, "#7fb8d9"], [18, -10, "#e3a83b"], [-4, -8, CREAM]].map(([x, y, c], i) => <rect key={i} x={Number(x)} y={Number(y)} width={8} height={5} rx={1} fill={c as string} stroke={INK} strokeWidth={1.8} transform={`rotate(${i * 30 + v * 10} ${x} ${y})`} />)}</g>),
  def("brick-pile", "wear", "ইটের স্তূপ", "Broken brick pile", () => <g><Shadow rx={34} />{[[-24, -8], [-4, -8], [16, -8], [-14, -20], [6, -20]].map(([x, y], i) => <React.Fragment key={i}>{R(x - 10, y, 22, 12, i % 2 ? "#b5583f" : "#c4693f", 1, 3)}</React.Fragment>)}</g>),
  def("electric-pole", "wear", "বিদ্যুতের খুঁটি", "Concrete electric pole with tangled wires", () => <g><Shadow rx={12} />{R(-6, -260, 12, 260, "#9a9aa0", 2)}{R(-40, -250, 80, 6, "#6a6a72", 2, 3)}{[-34, -12, 12, 34].map((x) => <React.Fragment key={x}>{R(x - 2, -258, 4, 8, "#e8e2d2", 1, 2.5)}</React.Fragment>)}{D("M -40,-246 Q -120,-220 -240,-250 M 40,-246 Q 120,-224 240,-252 M -12,-246 Q -90,-200 -200,-226 M 12,-246 Q 100,-206 210,-232", 3, 0.7)}{R(-18, -200, 36, 18, "#3b6ea5", 2, 3)}</g>),
  def("water-tank", "wear", "পানির ট্যাংক", "Rooftop water tank", () => <g><Shadow rx={30} />{R(-28, -60, 56, 60, "#2f7f7a", 8)}{E(0, -60, 28, 6, "#4a9a94")}{D("M -26,-40 H 26 M -26,-20 H 26", 3, 0.3)}</g>),
  def("satellite-dish", "wear", "ডিশ অ্যান্টেনা", "Dish antenna", () => <g>{P("M -22,-14 Q 0,-40 22,-14 Q 0,-2 -22,-14 Z", CREAM, 3.5)}{P("M 0,-18 L 14,-34", "none", 3)}{C(14, -34, 3, INK, 1)}{P("M 0,-8 V 14", "none", 4)}</g>),
  def("laundry-line", "wear", "কাপড় শুকানো", "Laundry on a line", ({ f }) => <g>{D("M -90,0 Q 0,10 90,0", 3, 0.7)}{[-70, -35, 0, 35, 70].map((x, i) => <g key={x} transform={`translate(${x} ${3 + (1 - (x / 90) ** 2) * 6}) rotate(${Math.sin(f / 18 + i) * 3})`}>{P(`M -9,0 L 9,0 L 12,${34 + (i % 3) * 8} L -12,${34 + (i % 3) * 8} Z`, ["#d9503f", "#3b6ea5", "#e3a83b", "#4f8a4a", "#d9708a"][i], 3)}</g>)}</g>),
  def("rust-patch-tin", "wear", "মরিচা-ধরা টিন", "Rusted & patched tin sheet", ({ v }) => <g>{R(-50, -40, 100, 80, TIN, 2, 4)}{[-40, -24, -8, 8, 24, 40].map((x) => <React.Fragment key={x}>{D(`M ${x},-38 V 38`, 3, 0.25)}</React.Fragment>)}{[0, 1, 2, 3].map((i) => <ellipse key={i} cx={-28 + i * 20 + hash01("r", v + i) * 8} cy={-10 + hash01("q", v + i) * 40} rx={8 + hash01("s", i) * 8} ry={6 + hash01("t", i) * 6} fill="#a4572f" opacity={0.55} />)}{R(10, -24, 28, 20, "#8aa0b8", 1, 3)}</g>),
  def("drain-cover", "wear", "ড্রেনের ঢাকনা", "Concrete drain slabs", () => <g>{R(-60, -8, 120, 14, "#8a8a90", 2)}{[-30, 0, 30].map((x) => <React.Fragment key={x}>{D(`M ${x},-8 V 6`, 3, 0.4)}</React.Fragment>)}</g>),
  def("tea-stall-stool", "household", "টি-স্টলের মোড়া", "Cane mora stool", () => <g><Shadow rx={22} />{P("M -18,-34 L 18,-34 L 22,0 L -22,0 Z", "#d8bd6a", 4)}{E(0, -34, 18, 5, "#c8a64f")}{[-10, 0, 10].map((x) => <React.Fragment key={x}>{D(`M ${x},-32 L ${x * 1.2},-2`, 2.4, 0.4)}</React.Fragment>)}</g>),
  def("tin-tea-signboard", "signage", "চায়ের টিন সাইন", "Tea shop tin signboard", () => <Sign w={150} h={40} fill="#e3a83b" text="চা · বিস্কুট · পান" color="#2b1d33" />),
  def("steel-pitcher", "kitchen", "স্টিলের জগ", "Steel water pitcher", () => <g><Shadow rx={18} />{P("M -14,-40 L 14,-40 L 12,0 L -12,0 Z", STEEL, 4)}{P("M 14,-34 q 14,0 12,16 q -2,8 -12,6", "none", 3.5)}{HL("M -8,-34 L -8,-8", 3)}</g>, { held: true }),
  def("tea-trolley-tray", "kitchen", "চায়ের ট্রে", "Tray of tea glasses", () => <g><Shadow rx={34} />{E(0, -2, 32, 7, STEEL, 3.5)}{[-18, -6, 6, 18].map((x) => <g key={x} transform={`translate(${x} -16)`}><path d="M -6,-8 L 6,-8 L 5,8 L -5,8 Z" fill="#f4efe4" fillOpacity={0.85} stroke={INK} strokeWidth={2.4} /><path d="M -5,-3 L 5,-3 L 4.4,7 L -4.4,7 Z" fill="#c98a3c" /></g>)}</g>, { held: true }),
];
