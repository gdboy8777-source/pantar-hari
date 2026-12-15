import React from "react";
import { INK, sh } from "../bd/kit";
import { SHOT_INFO, type ShotKind } from "../bd/cine";
import type { Action } from "../engine/types";

// ═════════════════════ FISH — 54 species/types from an anatomical parameter set ═════════════════════
type Tail = "fork" | "round" | "trunc" | "lunate" | "whip" | "fan";
type Mark = "none" | "stripe" | "spots" | "bands" | "scales" | "dark-back" | "gold-edge" | "black-spot";
export interface FishSpec { id: string; bn: string; en: string; L: number; D: number; head: number; tail: Tail; dorsal: "single" | "long" | "double" | "adipose" | "none"; barbels: number; mark: Mark; c: string; belly: string; habitat: string; mouth: "terminal" | "upper" | "lower"; eel?: boolean }
const F = (id: string, bn: string, en: string, L: number, D: number, head: number, tail: Tail, dorsal: FishSpec["dorsal"], barbels: number, mark: Mark, c: string, belly: string, habitat: string, mouth: FishSpec["mouth"] = "terminal", eel = false): FishSpec => ({ id, bn, en, L, D, head, tail, dorsal, barbels, mark, c, belly, habitat, mouth, eel });
export const FISH: FishSpec[] = [
  F("ilish", "ইলিশ", "Hilsa", 120, 0.36, 0.22, "fork", "single", 0, "scales", "#aeb9c4", "#e9eef2", "river/estuary"),
  F("rui", "রুই", "Rohu", 130, 0.34, 0.2, "fork", "single", 0, "scales", "#8a7f6a", "#e6d8b0", "pond/river", "terminal"),
  F("katla", "কাতলা", "Catla", 130, 0.4, 0.3, "fork", "single", 0, "scales", "#8e949b", "#e2e0d6", "pond/river", "upper"),
  F("mrigal", "মৃগেল", "Mrigal", 120, 0.3, 0.19, "fork", "single", 0, "scales", "#9a8f7f", "#e2dccb", "pond", "lower"),
  F("silver-carp", "সিলভার কার্প", "Silver carp", 125, 0.38, 0.26, "fork", "single", 0, "scales", "#c5ccd2", "#f0f2f4", "pond", "upper"),
  F("grass-carp", "গ্রাস কার্প", "Grass carp", 130, 0.32, 0.2, "fork", "single", 0, "scales", "#7f8a62", "#dcd8b4", "pond"),
  F("common-carp", "কমন কার্প", "Common carp", 120, 0.4, 0.22, "fork", "long", 2, "scales", "#a88f55", "#e6d9a8", "pond"),
  F("koi", "কই", "Climbing perch", 90, 0.36, 0.26, "round", "long", 0, "dark-back", "#7a6a3a", "#c9b76b", "beel/pond"),
  F("shing", "শিং", "Stinging catfish", 100, 0.2, 0.24, "round", "adipose", 8, "stripe", "#5a5048", "#a69a86", "beel", "lower"),
  F("magur", "মাগুর", "Walking catfish", 105, 0.2, 0.24, "round", "long", 8, "none", "#3f3c3c", "#8b8278", "beel", "lower"),
  F("pabda", "পাবদা", "Pabda catfish", 80, 0.22, 0.24, "fork", "adipose", 8, "black-spot", "#d4c9a4", "#f2ead0", "river"),
  F("boal", "বোয়াল", "Wallago", 140, 0.24, 0.3, "fork", "adipose", 4, "none", "#8f9aa0", "#d8dcde", "river", "upper"),
  F("aair", "আইড়", "Long-whiskered catfish", 130, 0.2, 0.26, "fork", "adipose", 6, "none", "#a8aaa4", "#e6e6e0", "river"),
  F("chitol", "চিতল", "Clown knifefish", 130, 0.5, 0.2, "whip", "none", 0, "black-spot", "#a39f94", "#dedbd0", "river/beel", "upper"),
  F("foli", "ফলি", "Grey featherback", 125, 0.4, 0.18, "whip", "none", 0, "dark-back", "#8e8f86", "#dddcd0", "river"),
  F("bhetki", "ভেটকি", "Barramundi", 130, 0.34, 0.26, "round", "double", 0, "scales", "#9ea7a4", "#e4e8e4", "estuary", "upper"),
  F("parshe", "পারশে", "Mullet", 100, 0.26, 0.22, "fork", "double", 0, "stripe", "#aab4b8", "#eef0f0", "estuary"),
  F("tengra", "টেংরা", "Tengra catfish", 70, 0.22, 0.26, "fork", "adipose", 8, "stripe", "#b4a47a", "#e6dcb8", "river", "lower"),
  F("rita", "রিটা", "Rita catfish", 100, 0.22, 0.26, "fork", "adipose", 6, "dark-back", "#6a6460", "#b8b0a0", "river", "lower"),
  F("gulsha", "গুলশা", "Gulsha", 80, 0.22, 0.26, "round", "adipose", 8, "none", "#a69a7c", "#e0d6bc", "river", "lower"),
  F("baim", "বাইম", "Spiny eel", 130, 0.12, 0.14, "fan", "long", 0, "bands", "#7a6a44", "#b8aa7c", "beel", "lower", true),
  F("tarabaim", "তারাবাইম", "Striped spiny eel", 130, 0.12, 0.14, "fan", "long", 0, "stripe", "#5f5c46", "#a8a888", "beel", "lower", true),
  F("kuchia", "কুচিয়া", "Swamp eel", 130, 0.1, 0.14, "fan", "long", 0, "none", "#8a7a5c", "#c8b890", "beel", "terminal", true),
  F("kakila", "কাকিলা", "Needlefish", 110, 0.1, 0.34, "fork", "single", 0, "dark-back", "#8ab0a0", "#f0f2ee", "river", "terminal"),
  F("chanda", "চান্দা", "Glass perchlet", 60, 0.4, 0.24, "round", "double", 0, "none", "#d4dcd2", "#f4f6f0", "pond"),
  F("mola", "মলা", "Mola carplet", 58, 0.26, 0.22, "fork", "single", 0, "none", "#c5ccc8", "#eef0ec", "pond", "upper"),
  F("dhela", "ঢেলা", "Dhela", 58, 0.28, 0.22, "fork", "single", 0, "black-spot", "#c0c0aa", "#ecead8", "pond"),
  F("puti", "পুঁটি", "Puntius barb", 58, 0.34, 0.24, "fork", "single", 2, "black-spot", "#c9ae6c", "#f0e2b0", "pond"),
  F("taki", "টাকি", "Spotted snakehead", 100, 0.22, 0.28, "round", "long", 0, "bands", "#5f6048", "#b0ac88", "beel"),
  F("shol", "শোল", "Striped snakehead", 125, 0.22, 0.28, "round", "long", 0, "dark-back", "#4a4a3a", "#a8a47c", "beel"),
  F("gajar", "গজার", "Giant snakehead", 140, 0.22, 0.3, "round", "long", 0, "bands", "#444438", "#9a9a72", "river/beel"),
  F("lata", "লাটা", "Lata snakehead", 100, 0.2, 0.28, "round", "long", 0, "spots", "#5a5a40", "#b2ae88", "beel"),
  F("bata", "বাটা", "Bata", 100, 0.26, 0.2, "fork", "single", 0, "gold-edge", "#8d9a80", "#dfe2cc", "river"),
  F("kalibaush", "কালিবাউশ", "Black rohu", 125, 0.34, 0.2, "fork", "single", 0, "dark-back", "#4a4850", "#a09ea0", "river"),
  F("nandin", "নন্দিন", "Nandin", 110, 0.26, 0.22, "fork", "single", 0, "none", "#9aa0a0", "#dee0dc", "river"),
  F("sheatul", "শীতল", "Sheatul", 110, 0.3, 0.2, "fork", "single", 0, "none", "#a8a89c", "#e6e4d6", "river"),
  F("pangas", "পাঙ্গাস", "Pangas", 120, 0.28, 0.26, "fork", "adipose", 4, "none", "#98a4ac", "#e8ecee", "pond", "lower"),
  F("tilapia", "তেলাপিয়া", "Tilapia", 95, 0.42, 0.24, "trunc", "long", 0, "bands", "#8a8a78", "#c8c8a8", "pond"),
  F("thai-sharpunti", "থাই সরপুঁটি", "Silver barb", 90, 0.42, 0.22, "fork", "single", 0, "scales", "#c7ccc0", "#f0f0e6", "pond"),
  F("mirror-carp", "মিরর কার্প", "Mirror carp", 120, 0.42, 0.22, "fork", "long", 2, "spots", "#a0905c", "#e4d8a8", "pond"),
  F("bacha", "বাচা", "Bacha", 80, 0.22, 0.26, "fork", "adipose", 4, "none", "#a0a49c", "#e2e2d8", "river", "lower"),
  F("poa", "পোয়া", "Poa croaker", 90, 0.28, 0.24, "round", "double", 0, "none", "#c0b490", "#eee6cc", "estuary"),
  F("loitta", "লইট্টা", "Bombay duck", 120, 0.18, 0.28, "fan", "single", 0, "none", "#d6d4c8", "#f2f0e8", "coastal", "terminal"),
  F("rupchanda", "রূপচাঁদা", "Pomfret", 90, 0.62, 0.2, "fork", "single", 0, "none", "#b9c2c8", "#eceff0", "coastal"),
  F("kajoli", "কাজলী", "Gangetic ailia", 80, 0.2, 0.2, "fork", "single", 4, "none", "#d6dad6", "#f4f6f2", "river", "upper"),
  F("tuna", "টুনা", "Tuna", 130, 0.36, 0.26, "lunate", "double", 0, "dark-back", "#3a4a6a", "#c8d0dc", "sea"),
  F("kakra-crab", "কাঁকড়া", "Mud crab", 80, 0.7, 0.1, "fan", "none", 0, "spots", "#6a7050", "#b0a878", "estuary"),
  F("golda-chingri", "গলদা চিংড়ি", "Giant freshwater prawn", 110, 0.26, 0.28, "fan", "none", 2, "stripe", "#7a96a8", "#d8e4ea", "river/pond"),
  F("bagda-chingri", "বাগদা চিংড়ি", "Tiger prawn", 100, 0.26, 0.26, "fan", "none", 2, "bands", "#5a5a4a", "#c8bca0", "coastal"),
  F("chapila", "চাপিলা", "Indian river shad", 85, 0.34, 0.22, "fork", "single", 0, "scales", "#b8c2c8", "#eef0f2", "river"),
  F("khalisha", "খলিশা", "Banded gourami", 55, 0.4, 0.26, "round", "long", 0, "stripe", "#c97a3a", "#e8c26a", "pond"),
  F("pholi-small", "ছোট ফলি", "Small featherback", 70, 0.38, 0.18, "whip", "none", 0, "dark-back", "#a0a090", "#e0e0d0", "river"),
  F("bele", "বেলে", "Sand goby", 60, 0.2, 0.28, "round", "double", 0, "bands", "#b8a77a", "#ddd2b0", "river", "terminal"),
  F("moa", "মোয়া", "Moa carplet", 50, 0.28, 0.22, "fork", "single", 0, "none", "#bfc6b8", "#eceee4", "pond", "upper"),
];
export const FishArt: React.FC<{ s: FishSpec; f?: number; wet?: number }> = ({ s, f = 0, wet = 0 }) => {
  const L = s.L;
  const h = s.L * s.D;
  const x0 = -L / 2;
  const x1 = L / 2;
  const nose = x1;
  const head = x1 - L * s.head;
  const ped = x0 + L * 0.16;
  const sway = Math.sin(f / 5) * 3;
  const w = h / 2;
  const body = s.eel
    ? `M ${nose},0 Q ${head},${-w} ${x0 * 0.2},${-w * 0.9 + sway} Q ${x0 * 0.6},${-w + 2 - sway} ${ped},${-w * 0.5} L ${ped},${w * 0.5} Q ${x0 * 0.6},${w - 2 + sway} ${x0 * 0.2},${w * 0.9 - sway} Q ${head},${w} ${nose},0 Z`
    : `M ${nose},0 Q ${head + L * 0.04},${-w * 1.15} ${(head + ped) / 2},${-w} Q ${ped + L * 0.06},${-w * 0.7} ${ped},${-w * 0.22 + sway * 0.3} L ${ped},${w * 0.22 + sway * 0.3} Q ${ped + L * 0.06},${w * 0.7} ${(head + ped) / 2},${w * 0.95} Q ${head + L * 0.04},${w * 1.05} ${nose},0 Z`;
  const tailP = { fork: `M ${ped},0 L ${x0},${-w * 0.9} Q ${x0 + L * 0.06},0 ${x0},${w * 0.9} Z`, round: `M ${ped},0 Q ${x0 - L * 0.02},${-w * 0.8} ${x0},0 Q ${x0 - L * 0.02},${w * 0.8} ${ped},0 Z`, trunc: `M ${ped},${-w * 0.2} L ${x0},${-w * 0.7} L ${x0},${w * 0.7} L ${ped},${w * 0.2} Z`, lunate: `M ${ped},0 L ${x0},${-w * 1.1} Q ${x0 + L * 0.1},0 ${x0},${w * 1.1} Z`, whip: `M ${ped},-2 Q ${x0},-4 ${x0 - L * 0.03},0 Q ${x0},4 ${ped},2 Z`, fan: `M ${ped},0 L ${x0},${-w * 0.7} L ${x0 - L * 0.02},0 L ${x0},${w * 0.7} Z` }[s.tail];
  const dark = sh(s.c, -26);
  const back = wet ? sh(s.c, -12) : s.c;
  return (
    <g transform={`rotate(${sway * 0.4})`}>
      <path d={tailP} fill={dark} stroke={INK} strokeWidth={3.4} strokeLinejoin="round" transform={`rotate(${sway} ${ped} 0)`} />
      {s.dorsal === "single" && <path d={`M ${head - L * 0.08},${-w * 0.95} L ${(head + ped) / 2 - L * 0.04},${-w * 1.7} L ${(head + ped) / 2 - L * 0.16},${-w * 0.85} Z`} fill={dark} stroke={INK} strokeWidth={3} strokeLinejoin="round" />}
      {s.dorsal === "double" && <g><path d={`M ${head - L * 0.04},${-w} l ${-L * 0.04},${-w * 0.7} l ${-L * 0.08},${w * 0.7} Z`} fill={dark} stroke={INK} strokeWidth={2.8} /><path d={`M ${ped + L * 0.22},${-w * 0.8} l ${-L * 0.03},${-w * 0.5} l ${-L * 0.1},${w * 0.5} Z`} fill={dark} stroke={INK} strokeWidth={2.8} /></g>}
      {s.dorsal === "long" && <path d={`M ${head},${-w * 1.0} Q ${(head + ped) / 2},${-w * 1.6} ${ped},${-w * 0.5} L ${head - L * 0.04},${-w * 0.8} Z`} fill={dark} stroke={INK} strokeWidth={3} />}
      {s.dorsal === "adipose" && <g><path d={`M ${head - L * 0.06},${-w * 0.98} l ${-L * 0.03},${-w * 0.8} l ${-L * 0.05},${w * 0.8} Z`} fill={dark} stroke={INK} strokeWidth={2.8} /><ellipse cx={ped + L * 0.14} cy={-w * 0.62} rx={L * 0.07} ry={w * 0.14} fill={dark} stroke={INK} strokeWidth={2.4} /></g>}
      <path d={body} fill={back} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <path d={`M ${nose - L * 0.04},${w * 0.35} Q ${(head + ped) / 2},${w * 0.95} ${ped + L * 0.04},${w * 0.2} Q ${(head + ped) / 2},${w * 0.4} ${nose - L * 0.04},${w * 0.35} Z`} fill={s.belly} opacity={0.9} />
      {s.mark === "stripe" && [-0.3, 0, 0.3].map((u) => <path key={u} d={`M ${head - L * 0.02},${w * u} Q ${(head + ped) / 2},${w * u * 1.15} ${ped + L * 0.06},${w * u * 0.6}`} stroke={dark} strokeWidth={3} fill="none" />)}
      {s.mark === "bands" && [0.2, 0.42, 0.62].map((u) => <path key={u} d={`M ${ped + (head - ped) * u},${-w * 0.85} Q ${ped + (head - ped) * u + 6},0 ${ped + (head - ped) * u},${w * 0.8}`} stroke={dark} strokeWidth={5} fill="none" opacity={0.7} />)}
      {s.mark === "spots" && [0.25, 0.45, 0.65, 0.35, 0.55].map((u, i) => <circle key={i} cx={ped + (head - ped) * u} cy={(i % 2 ? 1 : -1) * w * 0.35} r={w * 0.14} fill={dark} opacity={0.8} />)}
      {s.mark === "scales" && Array.from({ length: 12 }, (_, i) => <path key={i} d={`M ${ped + (head - ped) * (0.15 + (i % 6) * 0.13)},${(Math.floor(i / 6) - 0.5) * w * 0.9} q 5,-5 10,0`} stroke={INK} strokeOpacity={0.3} strokeWidth={2} fill="none" />)}
      {s.mark === "dark-back" && <path d={`M ${head},${-w * 0.95} Q ${(head + ped) / 2},${-w * 1.02} ${ped},${-w * 0.25} Q ${(head + ped) / 2},${-w * 0.4} ${head},${-w * 0.45} Z`} fill={dark} opacity={0.75} />}
      {s.mark === "black-spot" && <circle cx={head - L * 0.04} cy={-w * 0.1} r={w * 0.2} fill={INK} opacity={0.75} />}
      {s.mark === "gold-edge" && <path d={`M ${head},${-w * 0.95} Q ${(head + ped) / 2},${-w * 1.02} ${ped},${-w * 0.25}`} stroke="#e3a83b" strokeWidth={3} fill="none" />}
      <path d={`M ${head + L * 0.01},${-w * 0.7} Q ${head - L * 0.02},0 ${head + L * 0.01},${w * 0.7}`} stroke={INK} strokeOpacity={0.6} strokeWidth={2.6} fill="none" />
      <circle cx={nose - L * s.head * 0.32} cy={-w * 0.2} r={Math.max(3.4, w * 0.16)} fill="#fffaf0" stroke={INK} strokeWidth={2.4} />
      <circle cx={nose - L * s.head * 0.3} cy={-w * 0.2} r={Math.max(1.8, w * 0.08)} fill={INK} />
      {Array.from({ length: s.barbels }, (_, i) => <path key={i} d={`M ${nose - 2},${(i % 2 ? 1 : -1) * 2 + (i > 3 ? 6 : 0)} q ${10 + i * 2},${(i % 2 ? 1 : -1) * 8} ${18 + i * 2},${(i % 2 ? 1 : -1) * 2 + 8 * (i % 3)}`} stroke={INK} strokeWidth={1.8} fill="none" />)}
      <path d={`M ${nose},${s.mouth === "upper" ? -2 : s.mouth === "lower" ? 4 : 1} l -${L * 0.04},2`} stroke={INK} strokeWidth={2.6} strokeLinecap="round" />
    </g>
  );
};

// ═════════════════════ VEHICLES — parametric body kit, 100+ configurations ═════════════════════
export type VFam = "cycle-rickshaw" | "cng" | "easy-bike" | "bus" | "minibus" | "truck" | "pickup" | "car" | "microbus" | "motorbike" | "bicycle" | "van-gari" | "country-boat" | "launch" | "trawler" | "sampan";
export interface VehicleCfg { id: string; fam: VFam; bn: string; en: string; body: number; cond: "new" | "worn" | "battered"; roof: "none" | "hood" | "rack" | "canopy"; load: "none" | "passengers" | "goods" | "sacks"; palette: number; length: number }
const FAMS: { fam: VFam; bn: string; en: string; bodies: number; length: number }[] = [
  { fam: "cycle-rickshaw", bn: "সাইকেল রিকশা", en: "Cycle rickshaw", bodies: 4, length: 220 },
  { fam: "cng", bn: "সিএনজি", en: "CNG auto", bodies: 3, length: 230 },
  { fam: "easy-bike", bn: "ইজিবাইক", en: "Easy-bike", bodies: 3, length: 210 },
  { fam: "bus", bn: "বাস", en: "Bus", bodies: 4, length: 420 },
  { fam: "minibus", bn: "মিনিবাস", en: "Minibus", bodies: 3, length: 330 },
  { fam: "truck", bn: "ট্রাক", en: "Truck", bodies: 3, length: 400 },
  { fam: "pickup", bn: "পিকআপ", en: "Pickup van", bodies: 2, length: 300 },
  { fam: "car", bn: "গাড়ি", en: "Car", bodies: 3, length: 300 },
  { fam: "microbus", bn: "মাইক্রোবাস", en: "Microbus", bodies: 2, length: 320 },
  { fam: "motorbike", bn: "মোটরসাইকেল", en: "Motorbike", bodies: 3, length: 190 },
  { fam: "bicycle", bn: "সাইকেল", en: "Bicycle", bodies: 3, length: 180 },
  { fam: "van-gari", bn: "ভ্যানগাড়ি", en: "Van-gari", bodies: 3, length: 260 },
  { fam: "country-boat", bn: "দেশি নৌকা", en: "Country boat", bodies: 4, length: 400 },
  { fam: "launch", bn: "লঞ্চ", en: "River launch", bodies: 2, length: 520 },
  { fam: "trawler", bn: "ট্রলার", en: "Fishing trawler", bodies: 3, length: 440 },
  { fam: "sampan", bn: "ডিঙি/সাম্পান", en: "Dinghy / sampan", bodies: 3, length: 300 },
];
export function buildVehicles(): VehicleCfg[] {
  const out: VehicleCfg[] = [];
  const conds: VehicleCfg["cond"][] = ["new", "worn", "battered"];
  const roofs: VehicleCfg["roof"][] = ["none", "hood", "rack", "canopy"];
  const loads: VehicleCfg["load"][] = ["none", "passengers", "goods", "sacks"];
  FAMS.forEach((F2, fi) => {
    let n = 0;
    for (let b = 0; b < F2.bodies; b++) for (let k = 0; k < 3; k++) {
      const cond = conds[(b + k) % 3];
      const roof = roofs[(b * 2 + k + fi) % 4];
      const load = loads[(b + k * 2 + fi) % 4];
      out.push({ id: `veh-${F2.fam}-${String(++n).padStart(2, "0")}`, fam: F2.fam, bn: `${F2.bn} #${n}`, en: `${F2.en} (body ${b + 1}, ${cond}, ${roof} roof, ${load})`, body: b, cond, roof, load, palette: (b * 3 + k + fi) % 6, length: F2.length });
    }
  });
  return out;
}
export const VEHICLES: VehicleCfg[] = buildVehicles();
const VPAL = [["#2f7f7a", "#e3a83b"], ["#c9573b", "#f4efe4"], ["#3b6ea5", "#f2c14e"], ["#4a8a4a", "#fff3df"], ["#8e5aa8", "#e6c27a"], ["#d9503f", "#2b3340"]];
const Wheel: React.FC<{ x: number; y: number; r: number; rot: number; spokes?: number }> = ({ x, y, r, rot, spokes = 8 }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r} fill="#3a3a3f" stroke={INK} strokeWidth={4.5} />
    <circle r={r * 0.62} fill="#aeb4bb" stroke={INK} strokeWidth={3} />
    {Array.from({ length: spokes }, (_, i) => <line key={i} x1={0} y1={0} x2={r * 0.6} y2={0} stroke={INK} strokeWidth={2} transform={`rotate(${rot + (i * 360) / spokes})`} />)}
  </g>
);
export const VehicleArt: React.FC<{ v: VehicleCfg; f?: number }> = ({ v, f = 0 }) => {
  const [c1, c2] = VPAL[v.palette];
  const L = v.length;
  const worn = v.cond !== "new";
  const rot = f * 6;
  const dent = v.cond === "battered";
  const body = (() => {
    switch (v.fam) {
      case "bus": case "minibus": {
        const h = v.fam === "bus" ? 150 : 130;
        const n = Math.floor(L / 60);
        return (
          <g>
            <path d={`M ${-L / 2},-24 L ${-L / 2},${-h - 24} Q ${-L / 2},${-h - 34} ${-L / 2 + 12},${-h - 34} L ${L / 2 - 40 - v.body * 8},${-h - 34} L ${L / 2},${-h * 0.45} L ${L / 2},-24 Z`} fill={c1} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
            <rect x={-L / 2} y={-62} width={L} height={14} fill={c2} opacity={0.9} />
            {Array.from({ length: n - 1 }, (_, i) => <rect key={i} x={-L / 2 + 20 + i * ((L - 120) / (n - 1))} y={-h - 8} width={(L - 120) / (n - 1) - 10} height={48} rx={4} fill="#9fd0f0" stroke={INK} strokeWidth={3.4} />)}
            <path d={`M ${L / 2 - 38},${-h - 8} L ${L / 2 - 6},${-h * 0.5} L ${L / 2 - 6},${-h * 0.5 + 40} L ${L / 2 - 38},${-h * 0.5 + 40} Z`} fill="#9fd0f0" stroke={INK} strokeWidth={3.4} />
            {v.roof === "rack" && <g><line x1={-L / 2 + 20} y1={-h - 40} x2={L / 2 - 80} y2={-h - 40} stroke={INK} strokeWidth={4} />{[0, 1, 2].map((i) => <rect key={i} x={-L / 2 + 40 + i * 70} y={-h - 62} width={54} height={22} rx={4} fill={["#d6b868", "#c9573b", "#8e5aa8"][i]} stroke={INK} strokeWidth={3.4} />)}</g>}
            {v.load === "passengers" && [0, 1, 2].map((i) => <circle key={i} cx={-L / 2 + 50 + i * 64} cy={-h + 14} r={11} fill="#c68e5f" stroke={INK} strokeWidth={2.6} />)}
            {dent && <path d={`M ${-L * 0.1},-90 l 10,12 l -6,12`} stroke={INK} strokeOpacity={0.5} strokeWidth={3} fill="none" />}
            <Wheel x={-L / 2 + 70} y={-22} r={26} rot={rot} /><Wheel x={L / 2 - 80} y={-22} r={26} rot={rot} />
          </g>
        );
      }
      case "truck": case "pickup": {
        const cab = v.fam === "truck" ? 90 : 80;
        return (
          <g>
            <path d={`M ${L / 2 - cab},-24 L ${L / 2 - cab},-120 L ${L / 2 - 30},-120 L ${L / 2},-70 L ${L / 2},-24 Z`} fill={c1} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
            <path d={`M ${L / 2 - cab + 10},-112 L ${L / 2 - 36},-112 L ${L / 2 - 12},-74 L ${L / 2 - cab + 10},-74 Z`} fill="#9fd0f0" stroke={INK} strokeWidth={3.4} />
            <rect x={-L / 2} y={-96} width={L - cab - 8} height={72} fill={v.body % 2 ? c2 : "#a4713f"} stroke={INK} strokeWidth={5} />
            {Array.from({ length: Math.floor((L - cab) / 26) }, (_, i) => <line key={i} x1={-L / 2 + 14 + i * 26} y1={-94} x2={-L / 2 + 14 + i * 26} y2={-26} stroke={INK} strokeOpacity={0.35} strokeWidth={2.4} />)}
            {v.load === "sacks" && [0, 1, 2].map((i) => <ellipse key={i} cx={-L / 2 + 50 + i * 60} cy={-110} rx={28} ry={18} fill="#d9c9a0" stroke={INK} strokeWidth={3.5} />)}
            {v.load === "goods" && <path d={`M ${-L / 2 + 10},-96 q ${(L - cab) / 2},-60 ${L - cab - 20},0 Z`} fill="#6b4a35" stroke={INK} strokeWidth={4} />}
            <Wheel x={-L / 2 + 60} y={-22} r={26} rot={rot} /><Wheel x={-L / 2 + 130} y={-22} r={26} rot={rot} /><Wheel x={L / 2 - 50} y={-22} r={26} rot={rot} />
          </g>
        );
      }
      case "car": case "microbus": {
        const tall = v.fam === "microbus" ? 70 : 46;
        return (
          <g>
            <path d={`M ${-L / 2},-24 L ${-L / 2},-60 Q ${-L / 2},-70 ${-L / 2 + 20},-72 L ${-L / 4},-72 L ${-L / 4 + 20},${-72 - tall} L ${L / 5},${-72 - tall} L ${L / 3},-72 L ${L / 2 - 14},-62 Q ${L / 2},-58 ${L / 2},-40 L ${L / 2},-24 Z`} fill={c1} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
            <path d={`M ${-L / 4 + 28},-76 L ${-L / 4 + 38},${-66 - tall} L ${L / 5 - 6},${-66 - tall} L ${L / 3 - 14},-76 Z`} fill="#9fd0f0" stroke={INK} strokeWidth={3.4} />
            <rect x={-L / 2 + 6} y={-52} width={L - 12} height={6} fill={c2} opacity={0.8} />
            <Wheel x={-L / 2 + 60} y={-22} r={24} rot={rot} /><Wheel x={L / 2 - 60} y={-22} r={24} rot={rot} />
          </g>
        );
      }
      case "cng": case "easy-bike": {
        return (
          <g>
            <path d={`M ${-L / 2},-24 Q ${-L / 2},-110 ${-L / 6},-112 L ${L / 6},-112 Q ${L / 2 - 20},-100 ${L / 2},-24 Z`} fill={v.fam === "cng" ? "#4a8a4a" : c1} stroke={INK} strokeWidth={5} />
            <rect x={-L / 2 + 20} y={-100} width={L * 0.5} height={44} rx={6} fill="#9fd0f0" stroke={INK} strokeWidth={3.4} opacity={0.9} />
            {v.fam === "cng" && <rect x={-L / 2 + 10} y={-60} width={L - 20} height={10} fill="#e3a83b" />}
            {v.fam === "easy-bike" && <path d={`M ${-L / 2 + 10},-116 L ${L / 6 + 20},-116`} stroke={INK} strokeWidth={6} />}
            <Wheel x={-L / 2 + 50} y={-20} r={22} rot={rot} /><Wheel x={L / 2 - 40} y={-20} r={20} rot={rot} />
          </g>
        );
      }
      case "motorbike": return <g><path d={`M ${-L / 2 + 40},-24 L ${-L / 6},-80 L ${L / 6},-80 L ${L / 2 - 30},-24 M ${-L / 6},-80 L ${-L / 6 - 20},-104`} stroke={INK} strokeWidth={11} fill="none" strokeLinecap="round" /><path d={`M ${-L / 2 + 40},-24 L ${-L / 6},-80 L ${L / 6},-80 L ${L / 2 - 30},-24`} stroke={c1} strokeWidth={6} fill="none" strokeLinecap="round" /><rect x={-L / 6 - 10} y={-100} width={64} height={18} rx={8} fill="#3a3a3f" stroke={INK} strokeWidth={3.5} /><Wheel x={-L / 2 + 34} y={-24} r={24} rot={rot} spokes={10} /><Wheel x={L / 2 - 30} y={-24} r={24} rot={rot} spokes={10} /></g>;
      case "bicycle": return <g><path d={`M ${-L / 2 + 30},-26 L -10,-66 L 40,-66 L ${L / 2 - 28},-26 M -10,-66 L 10,-26 L ${-L / 2 + 30},-26 M 40,-66 L 44,-92`} stroke={INK} strokeWidth={8} fill="none" strokeLinejoin="round" /><path d={`M ${-L / 2 + 30},-26 L -10,-66 L 40,-66 L ${L / 2 - 28},-26 M -10,-66 L 10,-26 L ${-L / 2 + 30},-26 M 40,-66 L 44,-92`} stroke={c1} strokeWidth={4} fill="none" /><rect x={-26} y={-78} width={26} height={8} rx={3} fill="#3a3a3f" stroke={INK} strokeWidth={3} />{v.load === "goods" && <rect x={-L / 2 + 6} y={-72} width={34} height={22} fill="#d6b868" stroke={INK} strokeWidth={3} />}<Wheel x={-L / 2 + 30} y={-28} r={28} rot={rot} spokes={12} /><Wheel x={L / 2 - 28} y={-28} r={28} rot={rot} spokes={12} /></g>;
      case "cycle-rickshaw": case "van-gari": {
        const van = v.fam === "van-gari";
        return (
          <g>
            <rect x={-L / 2 + 40} y={van ? -66 : -52} width={L * 0.55} height={van ? 20 : 14} fill={van ? "#a4713f" : c2} stroke={INK} strokeWidth={4.5} />
            {!van && <path d={`M ${-L / 2 + 40},-52 L ${-L / 2 + 40},-92 Q ${-L / 2 + 40},-100 ${-L / 2 + 60},-100 L ${-L / 2 + 40 + L * 0.5},-100 L ${-L / 2 + 40 + L * 0.55},-52 Z`} fill={c1} stroke={INK} strokeWidth={4.5} />}
            {!van && v.roof !== "none" && <path d={`M ${-L / 2 + 20},-104 Q ${-L / 2 + 40 + L * 0.28},-190 ${-L / 2 + 70 + L * 0.55},-104 Z`} fill={v.body % 2 ? "#d9503f" : "#e3a83b"} stroke={INK} strokeWidth={4.5} />}
            {!van && <path d={`M ${-L / 2 + 50},-80 h ${L * 0.4}`} stroke="#fffaf0" strokeWidth={6} strokeDasharray="12 8" />}
            {van && v.load !== "none" && [0, 1, 2].map((i) => <rect key={i} x={-L / 2 + 54 + i * 50} y={-96} width={42} height={30} rx={4} fill={["#d6b868", "#c9573b", "#d9c9a0"][i]} stroke={INK} strokeWidth={3.4} />)}
            <path d={`M ${L / 2 - 90},-52 L ${L / 2 - 60},-110 M ${L / 2 - 90},-52 L ${L / 2 - 40},-52`} stroke={INK} strokeWidth={7} fill="none" />
            <rect x={L / 2 - 80} y={-122} width={26} height={8} rx={3} fill="#3a3a3f" stroke={INK} strokeWidth={3} />
            <Wheel x={-L / 2 + 60} y={-30} r={30} rot={rot} spokes={12} /><Wheel x={-L / 2 + 150} y={-30} r={30} rot={rot} spokes={12} /><Wheel x={L / 2 - 30} y={-30} r={30} rot={rot} spokes={12} />
          </g>
        );
      }
      default: {
        // boats
        const hh = v.fam === "launch" ? 60 : v.fam === "trawler" ? 50 : 34;
        return (
          <g transform={`translate(0 ${6 + Math.sin(f / 18) * 3})`}>
            <path d={`M ${-L / 2},-${hh} Q ${-L / 2 + 40},-4 0,2 Q ${L / 2 - 40},-4 ${L / 2},-${hh + (v.fam === "country-boat" ? 26 : 8)} L ${L / 2 - 30},-${hh + 4} L ${-L / 2 + 30},-${hh + 4} Z`} fill={v.fam === "launch" ? "#f4efe4" : v.fam === "trawler" ? c1 : "#7a4d2e"} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
            <path d={`M ${-L / 2 + 20},-${hh * 0.6} Q 0,-${hh * 0.3 - 8} ${L / 2 - 20},-${hh * 0.7}`} stroke={c2} strokeWidth={6} fill="none" />
            {(v.fam === "country-boat" || v.fam === "sampan") && v.roof !== "none" && <path d={`M ${-L * 0.2},-${hh + 4} Q 0,-${hh + 84} ${L * 0.2},-${hh + 4} Z`} fill="#d6b868" stroke={INK} strokeWidth={4.5} />}
            {v.fam === "launch" && [0, 1].map((d) => <g key={d}><rect x={-L / 2 + 70} y={-hh - 46 - d * 46} width={L - 150} height={44} fill="#f4efe4" stroke={INK} strokeWidth={4.5} />{Array.from({ length: 9 }, (_, i) => <rect key={i} x={-L / 2 + 84 + i * ((L - 180) / 9)} y={-hh - 34 - d * 46} width={22} height={20} fill="#9fd0f0" stroke={INK} strokeWidth={2.4} />)}</g>)}
            {v.fam === "trawler" && <g><rect x={L * 0.05} y={-hh - 60} width={90} height={58} fill="#f4efe4" stroke={INK} strokeWidth={4.5} /><rect x={L * 0.05 + 12} y={-hh - 48} width={28} height={22} fill="#9fd0f0" stroke={INK} strokeWidth={3} /><line x1={-L * 0.15} y1={-hh - 4} x2={-L * 0.15} y2={-hh - 130} stroke={INK} strokeWidth={6} /></g>}
            {v.load === "passengers" && [0, 1, 2].map((i) => <circle key={i} cx={-L * 0.25 + i * 40} cy={-hh - 12} r={11} fill="#c68e5f" stroke={INK} strokeWidth={2.6} />)}
          </g>
        );
      }
    }
  })();
  return (
    <g>
      <ellipse cx={0} cy={4} rx={v.length / 2 + 16} ry={9} fill={INK} opacity={worn ? 0.22 : 0.14} />
      {body}
    </g>
  );
};

// ═════════════════════ CAMERA / COMPOSITION PATTERNS — parameter sets over the production shot engine ═════════════════════
export interface CamPattern { id: string; kind: ShotKind; framing: string; z: number; z2?: number; amount?: number; dur: number; intent: string; needs: "who" | "who+to" | "none" }
const FRAMINGS: { id: string; z: number; z2: number; amount: number; dur: number; intent: string }[] = [
  { id: "intimate", z: 1.9, z2: 2.3, amount: -30, dur: 120, intent: "close emotional beat" },
  { id: "medium", z: 1.4, z2: 1.7, amount: 0, dur: 140, intent: "dialogue / action coverage" },
  { id: "wide", z: 1.05, z2: 1.2, amount: 30, dur: 170, intent: "establish geography / crowd" },
  { id: "slow-reveal", z: 1.2, z2: 1.6, amount: 60, dur: 220, intent: "unhurried reveal" },
  { id: "quick-accent", z: 1.5, z2: 1.9, amount: -60, dur: 70, intent: "sharp reaction accent" },
  { id: "detail-insert", z: 2.4, z2: 2.8, amount: -40, dur: 90, intent: "object / hands detail" },
];
export const SHOT_KINDS = Object.keys(SHOT_INFO) as ShotKind[];
export const CAMERA_PATTERNS: CamPattern[] = SHOT_KINDS.flatMap((k) => FRAMINGS.map((fr) => ({ id: `cam-${k}-${fr.id}`, kind: k, framing: fr.id, z: fr.z, z2: fr.z2, amount: fr.amount, dur: fr.dur, intent: `${SHOT_INFO[k].en}: ${fr.intent}`, needs: (k === "two-shot" || k === "over-shoulder" || k === "track" ? "who+to" : k === "fade-black" ? "none" : "who") as CamPattern["needs"] })));
/** story-facing helper: a camera pattern as a normal `shot` beat consumed by the production episode renderer */
export const shotPattern = (id: string, o: { who?: string; to?: string } = {}): Action => {
  const p = CAMERA_PATTERNS.find((x) => x.id === id);
  if (!p) throw new Error("unknown camera pattern " + id);
  return { t: "shot", kind: p.kind, dur: p.dur, who: o.who, to: o.to, z: p.z, z2: p.z2, amount: p.amount };
};
