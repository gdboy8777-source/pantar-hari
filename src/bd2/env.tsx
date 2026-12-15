import React from "react";
import type { SceneDef, SceneCtx, Layer, Spot } from "../engine/types";
import { INK, sh } from "../bd/kit";
import { Building, BUILDINGS, BUILDING_FAMILIES, buildingBounds, validate, type BuildingConfig } from "./architecture";
import { Palm, Tree, BananaPlant, Cloud, Birds, Kash, Steam } from "../engine/furniture";
import { PropBD, ALL_PROPS } from "../bd/props";
import { seatLayers } from "./seatArt";
import { SEATS, RESTS, type RestKind } from "./seating";

/**
 * ENVIRONMENT GRAMMAR — 54 master families × 10 layout archetypes = 540 production backgrounds (SceneDef, registered in SCENES).
 * A layout archetype fixes the spatial composition (building slots, depth rows, water band, landmark position, acting zones);
 * the seed then selects validated buildings from the architecture kit, vegetation species, prop clusters and ambient life.
 */
type Ground = "earth" | "mud" | "brick" | "asphalt" | "concrete" | "grass" | "tile" | "sand" | "wet";
type Water = "none" | "river" | "pond" | "canal" | "flood" | "sea";
type Veg = "palm" | "mango" | "banana" | "kash" | "bamboo" | "paddy" | "jute" | "tea" | "betel" | "mangrove" | "none";
export interface EnvFamily {
  id: string;
  bn: string;
  en: string;
  group: string;
  bld: string[]; // BUILDING_FAMILIES names
  ground: Ground;
  water: Water;
  veg: Veg[];
  clutter: string[]; // prop catalogue ids (existing + generated)
  interior?: "room" | "shop" | "classroom" | "ward" | "kitchen";
  rest?: RestKind;
  density: number; // 0..1 how many buildings
  landmarks: string[];
  tint?: string;
}
const F = (id: string, bn: string, en: string, group: string, bld: string[], ground: Ground, water: Water, veg: Veg[], clutter: string[], density: number, landmarks: string[], extra: Partial<EnvFamily> = {}): EnvFamily => ({ id, bn, en, group, bld, ground, water, veg, clutter, density, landmarks, ...extra });
const TIN = "Tin-roof homestead", THATCH = "Thatched village hut", MUD = "Mud-walled southwestern house", GOLP = "Coastal golpata house", STILT = "Stilt house (flood-adapted)", BRICK = "Brick rural house", SHOPH = "Dhaka shop-house", APT = "Dhaka apartment block", OLD = "Old-Dhaka narrow house", ROW = "Town shopfront row", WORK = "Workshop / garage / small factory", CIVIC = "Civic: school / clinic / office";
const LM = { mosque: "mosque", mandir: "mandir", tank: "water-tower", bridge: "bridge", ghat: "ghat-steps", sign: "big-signboard", tree: "banyan", pole: "pylon", flag: "flagpole", boat: "boat-moored", kiln: "brick-kiln", mast: "tower-mast", gate: "arch-gate" };

export const ENV_FAMILIES: EnvFamily[] = [
  F("old-dhaka-lane", "পুরান ঢাকার গলি", "Old Dhaka narrow lane", "Dhaka", [OLD, SHOPH], "brick", "none", ["none"], ["bicycle", "tea-kettle", "oil-drum"], 1, [LM.mosque, LM.sign]),
  F("old-dhaka-courtyard", "পুরান ঢাকার উঠান", "Old Dhaka courtyard", "Dhaka", [OLD], "tile", "none", ["none"], ["water-bucket", "laundry-line"], 0.8, [LM.tank]),
  F("old-dhaka-rooftop", "ছাদ", "Dhaka rooftop", "Dhaka", [OLD, APT], "concrete", "none", ["none"], ["water-bucket", "laundry-line"], 0.8, [LM.tank, LM.mast]),
  F("dhaka-wholesale", "পাইকারি বাজার", "Wholesale market street", "Dhaka", [SHOPH, OLD], "asphalt", "none", ["none"], ["jute-sack", "plastic-crate"], 1, [LM.sign]),
  F("dhaka-food-street", "খাবারের গলি", "Dhaka food street", "Dhaka", [SHOPH, ROW], "asphalt", "none", ["none"], ["tea-kettle", "singara-plate"], 1, [LM.sign]),
  F("riverfront-launch", "সদরঘাট লঞ্চ টার্মিনাল", "Launch terminal approach", "Dhaka", [SHOPH, WORK], "concrete", "river", ["none"], ["jute-sack", "plastic-crate"], 0.7, [LM.boat, LM.mast]),
  F("mirpur-road", "মিরপুর সড়ক", "Mirpur road", "Dhaka", [SHOPH, APT, ROW], "asphalt", "none", ["mango"], ["sign-shop"], 1, [LM.sign, LM.pole]),
  F("motijheel-offices", "মতিঝিল অফিসপাড়া", "Motijheel office blocks", "Dhaka", [APT, CIVIC], "asphalt", "none", ["none"], ["sign-shop"], 1, [LM.tank, LM.flag]),
  F("dhanmondi-street", "ধানমণ্ডির সড়ক", "Dhanmondi residential street", "Dhaka", [APT, CIVIC], "asphalt", "pond", ["mango", "palm"], ["bicycle"], 0.9, [LM.tree]),
  F("gulshan-avenue", "গুলশান অ্যাভিনিউ", "Gulshan / Banani avenue", "Dhaka", [APT, CIVIC], "asphalt", "none", ["palm"], ["sign-shop"], 0.9, [LM.sign, LM.flag]),
  F("mohammadpur-mixed", "মোহাম্মদপুর মিশ্র পাড়া", "Mohammadpur mixed neighbourhood", "Dhaka", [SHOPH, APT, OLD], "asphalt", "none", ["mango"], ["tea-kettle", "bicycle"], 1, [LM.mosque]),
  F("bus-terminal", "বাস টার্মিনাল", "Bus terminal", "Dhaka", [WORK, ROW], "concrete", "none", ["none"], ["jute-sack", "sign-shop"], 0.6, [LM.sign, LM.mast]),
  F("railway-edge", "রেললাইনের ধার", "Railway surroundings", "Dhaka", [WORK, TIN], "earth", "none", ["kash"], ["jute-sack"], 0.6, [LM.pole]),
  F("garment-district", "গার্মেন্টস পাড়া", "Garment district", "Dhaka", [WORK, APT], "asphalt", "none", ["none"], ["sewing-machine"], 0.9, [LM.kiln, LM.sign]),
  F("flat-interior", "ফ্ল্যাটের শোবার ঘর", "Apartment bedroom", "Dhaka", [APT], "tile", "none", ["none"], [], 0, [], { interior: "room", rest: "bed" }),
  F("hospital-ward", "হাসপাতালের ওয়ার্ড", "Hospital ward", "Dhaka", [CIVIC], "tile", "none", ["none"], [], 0, [], { interior: "ward", rest: "bed" }),
  F("district-bazaar", "জেলা শহরের বাজার", "District-town bazaar", "Town", [ROW, SHOPH], "asphalt", "none", ["mango"], ["plastic-crate", "tea-kettle"], 1, [LM.mosque]),
  F("town-bus-stand", "মফস্বল বাসস্ট্যান্ড", "Town bus stand", "Town", [ROW, WORK], "earth", "none", ["mango"], ["jute-sack"], 0.8, [LM.sign]),
  F("rail-station", "রেলস্টেশন", "Rail station", "Town", [CIVIC, ROW], "concrete", "none", ["mango"], ["jute-sack"], 0.7, [LM.flag, LM.tank]),
  F("town-clinic", "ক্লিনিক ও ফার্মেসি", "Clinic & pharmacy road", "Town", [CIVIC, ROW], "asphalt", "none", ["mango"], ["bicycle"], 0.9, [LM.sign]),
  F("school-road", "স্কুলের পথ", "School road", "Town", [CIVIC, BRICK], "earth", "none", ["mango", "palm"], ["bicycle"], 0.7, [LM.flag]),
  F("river-town", "নদীতীরের শহর", "Riverside town", "Town", [ROW, WORK], "brick", "river", ["palm"], ["plastic-crate"], 0.9, [LM.boat, LM.mosque]),
  F("workshop-row", "ওয়ার্কশপ পাড়া", "Workshops & garages", "Town", [WORK], "earth", "none", ["none"], ["bicycle"], 1, [LM.sign]),
  F("roadside-restaurant", "হাইওয়ের রেস্তোরাঁ", "Roadside restaurant", "Town", [ROW, TIN], "asphalt", "none", ["palm"], ["tea-kettle"], 0.7, [LM.sign]),
  F("weekly-haat", "সাপ্তাহিক হাট", "Weekly haat", "Town", [TIN, ROW], "earth", "none", ["mango"], ["plastic-crate", "jute-sack"], 0.6, [LM.tree]),
  F("tin-homestead", "টিনের বাড়ির উঠান", "Tin-roof homestead yard", "Village", [TIN, THATCH], "earth", "pond", ["mango", "banana", "palm"], ["water-bucket", "laundry-line"], 0.8, [LM.tree]),
  F("thatch-village", "ছনের ঘরের গ্রাম", "Thatched village", "Village", [THATCH], "earth", "none", ["banana", "bamboo"], ["water-bucket"], 0.8, [LM.tree]),
  F("mud-house-yard", "মাটির ঘরের উঠান", "Mud-house courtyard", "Village", [MUD], "mud", "none", ["banana", "palm"], ["water-bucket"], 0.7, [LM.tree]),
  F("raised-plinth-homes", "উঁচু ভিটার বাড়ি", "Raised-plinth homes", "Village", [TIN, BRICK, MUD], "earth", "pond", ["mango", "banana"], ["water-bucket"], 0.8, [LM.tree]),
  F("courtyard-cluster", "বাড়ির উঠান-ঘেরা পাড়া", "Courtyard cluster", "Village", [TIN, BRICK, THATCH], "earth", "none", ["mango", "banana"], ["laundry-line"], 1, [LM.tree]),
  F("cattle-shed-yard", "গোয়ালঘরের উঠান", "Cattle shed yard", "Village", [TIN, THATCH], "mud", "none", ["banana", "bamboo"], ["hay-stack", "water-bucket"], 0.6, [LM.tree]),
  F("pondside-home", "পুকুরপাড়ের বাড়ি", "Pond-side home", "Village", [TIN, THATCH, BRICK], "grass", "pond", ["palm", "banana"], ["water-bucket"], 0.6, [LM.ghat]),
  F("stilt-village", "ভিটাবাঁশের মাচার গ্রাম", "Flood-adapted stilt village", "Village", [STILT], "wet", "flood", ["bamboo", "banana"], [], 0.8, [LM.boat]),
  F("village-lane", "গ্রামের সরু পথ", "Village lane", "Village", [TIN, THATCH, MUD], "earth", "none", ["bamboo", "banana"], ["bicycle"], 1, [LM.tree]),
  F("tubewell-yard", "টিউবওয়েলের উঠান", "Tube-well yard", "Village", [TIN, MUD], "earth", "none", ["banana"], ["water-bucket"], 0.6, [LM.tree]),
  F("paddy-drying-yard", "ধান শুকানোর খলা", "Paddy drying yard", "Village", [TIN, THATCH], "earth", "none", ["palm"], ["hay-stack", "jute-sack"], 0.5, [LM.tree]),
  F("village-school", "গ্রামের স্কুল", "Rural school", "Village", [CIVIC, TIN], "earth", "none", ["mango"], ["bicycle"], 0.6, [LM.flag]),
  F("village-room", "গ্রামের ঘরের ভেতর", "Village room interior (charpai)", "Village", [TIN], "mud", "none", ["none"], [], 0, [], { interior: "room", rest: "charpai" }),
  F("rural-kitchen", "রান্নাঘর", "Rural kitchen", "Village", [THATCH], "mud", "none", ["none"], [], 0, [], { interior: "kitchen" }),
  F("fish-market", "মাছের বাজার", "Fish market", "Market", [ROW, TIN], "wet", "none", ["none"], ["fish-tray-ice", "hanging-scale"], 0.7, [LM.sign]),
  F("vegetable-market", "সবজির বাজার", "Vegetable market", "Market", [ROW, TIN], "earth", "none", ["mango"], ["plastic-crate"], 0.7, [LM.sign]),
  F("cattle-market", "গরুর হাট", "Cattle market", "Market", [TIN], "earth", "none", ["mango"], ["hay-stack"], 0.4, [LM.tree]),
  F("tea-stall-corner", "চায়ের দোকানের মোড়", "Tea stall corner", "Market", [ROW, TIN], "asphalt", "none", ["mango"], ["tea-kettle"], 0.8, [LM.sign], { interior: undefined }),
  F("tailor-shop-row", "দর্জি ও কাপড়ের দোকান", "Tailor & cloth shops", "Market", [ROW, SHOPH], "brick", "none", ["none"], ["sewing-machine"], 1, [LM.sign]),
  F("river-ghat", "নদীর ঘাট", "River ghat", "Water", [TIN, THATCH], "sand", "river", ["palm", "kash"], ["water-bucket"], 0.4, [LM.ghat, LM.boat]),
  F("fishing-dock", "মাছ ধরার ঘাট", "Fishing dock", "Water", [TIN, WORK], "wet", "river", ["palm"], ["fish-tray-ice"], 0.5, [LM.boat, LM.mast]),
  F("char-settlement", "চরের বসতি", "Char settlement", "Water", [THATCH, TIN, STILT], "sand", "river", ["kash"], [], 0.5, [LM.boat]),
  F("haor-village", "হাওরের গ্রাম", "Haor village", "Water", [STILT, TIN], "wet", "flood", ["bamboo"], [], 0.6, [LM.boat]),
  F("beel-edge", "বিলের ধার", "Beel edge", "Water", [THATCH], "grass", "pond", ["kash", "banana"], [], 0.3, [LM.boat]),
  F("canal-bank", "খালপাড়", "Canal bank", "Water", [TIN, THATCH], "grass", "canal", ["palm", "banana"], ["bicycle"], 0.6, [LM.bridge]),
  F("embankment-road", "বাঁধের রাস্তা", "Embankment road", "Water", [TIN, THATCH], "earth", "river", ["palm", "kash"], ["bicycle"], 0.4, [LM.pole]),
  F("coastal-village", "উপকূলীয় গ্রাম", "Coastal fishing village", "Water", [GOLP, STILT], "sand", "sea", ["palm", "mangrove"], ["fish-tray-ice"], 0.7, [LM.boat]),
  F("sundarbans-edge", "সুন্দরবনের কিনারা", "Sundarbans-edge settlement", "Water", [GOLP, STILT], "wet", "canal", ["mangrove"], [], 0.5, [LM.boat]),
  F("boat-yard", "নৌকা তৈরির ঘাট", "Boat yard", "Water", [TIN, WORK], "sand", "river", ["palm"], [], 0.5, [LM.boat]),
  F("paddy-field-road", "ধানক্ষেতের পথ", "Rural road through paddy", "Fields", [TIN, THATCH], "earth", "none", ["paddy", "palm"], ["bicycle"], 0.3, [LM.pole]),
  F("jute-and-veg-fields", "পাট ও সবজিক্ষেত", "Jute & vegetable fields", "Fields", [THATCH, TIN], "earth", "none", ["jute", "banana"], [], 0.3, [LM.tree]),
  F("orchard-grove", "আম-কাঁঠালের বাগান", "Orchard & betel-nut grove", "Fields", [TIN], "grass", "pond", ["mango", "betel"], [], 0.3, [LM.tree]),
  F("tea-garden", "চা বাগান", "Tea garden", "Fields", [CIVIC, TIN], "grass", "none", ["tea"], [], 0.3, [LM.tree]),
  F("mosque-compound", "মসজিদের আঙিনা", "Mosque compound", "Civic", [CIVIC, TIN], "brick", "pond", ["palm", "mango"], [], 0.5, [LM.mosque]),
  F("mandir-compound", "মন্দির প্রাঙ্গণ", "Mandir compound", "Civic", [CIVIC, TIN], "brick", "pond", ["banana", "mango"], [], 0.5, [LM.mandir]),
  F("wedding-courtyard", "বিয়েবাড়ির উঠান", "Wedding courtyard", "Civic", [BRICK, TIN], "tile", "none", ["banana"], ["laundry-line"], 0.7, [LM.gate]),
  F("village-fair", "গ্রামের মেলা", "Village fair", "Civic", [TIN], "earth", "none", ["mango"], ["marigold-garland", "plastic-crate"], 0.4, [LM.tree, LM.flag]),
];
export const ENV_VARIANTS = 10;

const frand = (s: number) => {
  let t = s >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
};

/** ten materially different spatial compositions */
const ARCHETYPES: { name: string; slots: { x: number; d: number; flip?: boolean }[]; water: "back" | "front" | "none"; roadAngle: number; landmarkX: number }[] = [
  { name: "hero-centre", slots: [{ x: 960, d: 1 }], water: "none", roadAngle: 0, landmarkX: 330 },
  { name: "row-left-open-right", slots: [{ x: 340, d: 1 }, { x: 760, d: 0.8 }, { x: 1120, d: 0.7 }], water: "none", roadAngle: 0, landmarkX: 1640 },
  { name: "courtyard-U", slots: [{ x: 420, d: 0.85 }, { x: 960, d: 0.7, flip: true }, { x: 1500, d: 0.85, flip: true }], water: "none", roadAngle: 0, landmarkX: 960 },
  { name: "street-both-sides", slots: [{ x: 280, d: 1 }, { x: 1640, d: 1, flip: true }, { x: 1000, d: 0.5 }], water: "none", roadAngle: 1, landmarkX: 960 },
  { name: "waterfront", slots: [{ x: 520, d: 0.9 }, { x: 1380, d: 0.8, flip: true }], water: "front", roadAngle: 0, landmarkX: 960 },
  { name: "cluster-behind-tree", slots: [{ x: 1180, d: 0.8 }, { x: 1560, d: 0.6 }], water: "none", roadAngle: 0, landmarkX: 520 },
  { name: "two-depth-rows", slots: [{ x: 300, d: 1 }, { x: 900, d: 1 }, { x: 600, d: 0.5 }, { x: 1300, d: 0.5 }, { x: 1700, d: 0.5 }], water: "none", roadAngle: 0, landmarkX: 1500 },
  { name: "landmark-flanked", slots: [{ x: 360, d: 0.8 }, { x: 1560, d: 0.8, flip: true }], water: "none", roadAngle: 0, landmarkX: 960 },
  { name: "sparse-far-houses", slots: [{ x: 640, d: 0.45 }, { x: 1340, d: 0.5 }, { x: 1800, d: 0.4 }], water: "back", roadAngle: 0, landmarkX: 240 },
  { name: "dense-awning-market", slots: [{ x: 250, d: 0.9 }, { x: 700, d: 0.9 }, { x: 1150, d: 0.9 }, { x: 1600, d: 0.9 }], water: "none", roadAngle: 0, landmarkX: 960 },
];

const GROUND_COL: Record<Ground, [string, string]> = {
  earth: ["#c9ab7c", "#b69468"], mud: ["#a98660", "#92704c"], brick: ["#b5573f", "#9c4a36"], asphalt: ["#6f6a73", "#5d5963"], concrete: ["#b8b4aa", "#a29e94"],
  grass: ["#8fb360", "#7a9f50"], tile: ["#d9cdb4", "#c3b698"], sand: ["#e0cd9c", "#cdb882"], wet: ["#8a8f78", "#76806a"],
};
const SKY: Record<string, [string, string]> = { day: ["#bfe3f2", "#e9f4ef"], warm: ["#f6d7a7", "#fbeec8"] };

const Ground: React.FC<{ g: Ground; y0: number; seed: number; f: number; road: number }> = ({ g, y0, seed, f, road }) => {
  const [c1, c2] = GROUND_COL[g];
  const r = frand(seed);
  const marks: React.ReactNode[] = [];
  for (let i = 0; i < 36; i++) {
    const x = r() * 1920;
    const y = y0 + 20 + r() * (1080 - y0 - 30);
    if (g === "brick") marks.push(<rect key={i} x={x} y={y} width={34} height={10} fill="none" stroke={INK} strokeOpacity={0.22} strokeWidth={2} />);
    else if (g === "asphalt") marks.push(<path key={i} d={`M ${x},${y} l 18,2 l 6,-3`} stroke={INK} strokeOpacity={0.2} strokeWidth={3} fill="none" />);
    else if (g === "grass") marks.push(<path key={i} d={`M ${x},${y} l -4,-14 M ${x},${y} l 1,-16 M ${x},${y} l 5,-12`} stroke="#4f7a3a" strokeWidth={3} strokeLinecap="round" />);
    else if (g === "tile" || g === "concrete") marks.push(<line key={i} x1={x} x2={x + 70} y1={y} y2={y} stroke={INK} strokeOpacity={0.16} strokeWidth={2.4} />);
    else if (g === "wet") marks.push(<ellipse key={i} cx={x} cy={y} rx={30 + r() * 40} ry={6} fill="#9fb9c8" opacity={0.5} />);
    else marks.push(<ellipse key={i} cx={x} cy={y} rx={10 + r() * 20} ry={3} fill={c2} opacity={0.8} />);
  }
  return (
    <g>
      <rect x={-200} y={y0} width={2320} height={1200 - y0} fill={c1} />
      <rect x={-200} y={y0} width={2320} height={14} fill={c2} />
      {road === 1 && <path d={`M 560,${y0} L 1360,${y0} L 2000,1080 L -80,1080 Z`} fill={g === "asphalt" ? "#5d5963" : c2} />}
      {road === 1 && g === "asphalt" && <path d={`M 960,${y0 + 10} L 960,1080`} stroke="#f3e6b0" strokeWidth={8} strokeDasharray="40 36" />}
      {marks}
      {g === "wet" && <ellipse cx={500 + Math.sin(f / 30) * 6} cy={1000} rx={200} ry={14} fill="#a9c6d6" opacity={0.5} />}
    </g>
  );
};

const WaterBand: React.FC<{ kind: Water; y0: number; y1: number; f: number }> = ({ kind, y0, y1, f }) => {
  if (kind === "none") return null;
  const col = kind === "sea" ? "#4f93b6" : kind === "flood" ? "#9a8a63" : kind === "river" ? "#6fa3b5" : "#7aa88c";
  return (
    <g>
      <rect x={-200} y={y0} width={2320} height={y1 - y0} fill={col} stroke={INK} strokeWidth={4} />
      {Array.from({ length: 30 }, (_, i) => {
        const x = (i * 97 + f * (0.4 + (i % 3) * 0.2)) % 2200 - 150;
        const y = y0 + 12 + ((i * 41) % Math.max(20, y1 - y0 - 24));
        return <path key={i} d={`M ${x},${y} q 14,-6 28,0 t 28,0`} stroke="#e8f4f8" strokeOpacity={0.65} strokeWidth={3} fill="none" />;
      })}
    </g>
  );
};

const Landmark: React.FC<{ kind: string; x: number; y: number; f: number }> = ({ kind, x, y, f }) => {
  switch (kind) {
    case "mosque":
      return <g transform={`translate(${x} ${y})`}><rect x={-120} y={-170} width={240} height={170} fill="#f0e6d2" stroke={INK} strokeWidth={5} /><path d="M -90,-170 Q 0,-290 90,-170 Z" fill="#2f7f7a" stroke={INK} strokeWidth={5} /><rect x={-4} y={-300} width={8} height={26} fill="#e3a83b" stroke={INK} strokeWidth={3} />{[-150, 150].map((dx) => <g key={dx}><rect x={dx - 16} y={-260} width={32} height={260} fill="#f4efe4" stroke={INK} strokeWidth={5} /><path d={`M ${dx - 20},-260 Q ${dx},-310 ${dx + 20},-260 Z`} fill="#2f7f7a" stroke={INK} strokeWidth={4} /></g>)}<path d="M -30,0 V -70 Q 0,-100 30,-70 V 0 Z" fill="#6b3e3a" stroke={INK} strokeWidth={4} /></g>;
    case "mandir":
      return <g transform={`translate(${x} ${y})`}><rect x={-110} y={-110} width={220} height={110} fill="#f4dcc0" stroke={INK} strokeWidth={5} />{[0, 1, 2, 3].map((i) => <path key={i} d={`M ${-90 + i * 14},${-110 - i * 44} L ${90 - i * 14},${-110 - i * 44} L ${78 - i * 14},${-154 - i * 44} L ${-78 + i * 14},${-154 - i * 44} Z`} fill={i % 2 ? "#c9573b" : "#f4dcc0"} stroke={INK} strokeWidth={4} />)}<circle cx={0} cy={-300} r={8} fill="#e3a83b" stroke={INK} strokeWidth={3} /></g>;
    case "water-tower":
      return <g transform={`translate(${x} ${y})`}><rect x={-60} y={-260} width={120} height={80} rx={12} fill="#c8c4bb" stroke={INK} strokeWidth={5} />{[-44, 0, 44].map((dx) => <line key={dx} x1={dx} y1={-180} x2={dx * 0.7} y2={0} stroke={INK} strokeWidth={7} />)}</g>;
    case "pylon":
      return <g transform={`translate(${x} ${y})`} stroke={INK} strokeWidth={5} fill="none"><path d="M -40,0 L -8,-300 L 8,-300 L 40,0 M -30,-80 H 30 M -20,-160 H 20 M -90,-280 H 90 M -70,-230 H 70" /><path d="M -90,-280 Q -400,-240 -700,-290 M 90,-280 Q 400,-240 700,-290" strokeWidth={2.4} /></g>;
    case "flagpole":
      return <g transform={`translate(${x} ${y})`}><line x1={0} y1={0} x2={0} y2={-340} stroke={INK} strokeWidth={8} /><path d={`M 4,-336 q 50,${-10 + Math.sin(f / 8) * 6} 100,0 l 0,60 q -50,${10 + Math.sin(f / 8) * 6} -100,0 z`} fill="#1f7a4a" stroke={INK} strokeWidth={4} /><circle cx={50} cy={-306} r={16} fill="#d9503f" stroke={INK} strokeWidth={3} /></g>;
    case "big-signboard":
      return <g transform={`translate(${x} ${y})`}><line x1={-60} x2={-60} y1={0} y2={-220} stroke={INK} strokeWidth={8} /><line x1={60} x2={60} y1={0} y2={-220} stroke={INK} strokeWidth={8} /><rect x={-120} y={-330} width={240} height={110} rx={8} fill="#e3a83b" stroke={INK} strokeWidth={5} /><path d="M -90,-290 H 90 M -70,-256 H 70" stroke="#fff3df" strokeWidth={10} strokeLinecap="round" /></g>;
    case "banyan":
      return <g transform={`translate(${x} ${y})`}><path d="M -26,0 Q -30,-120 -60,-190 L 60,-190 Q 30,-120 26,0 Z" fill="#7a5a40" stroke={INK} strokeWidth={5} /><ellipse cx={0} cy={-250} rx={190} ry={110} fill="#3f7a4a" stroke={INK} strokeWidth={5} /><ellipse cx={-70} cy={-270} rx={90} ry={60} fill="#4f8a4a" />{[-120, -60, 70, 130].map((dx) => <line key={dx} x1={dx} y1={-170} x2={dx} y2={-40 - (dx % 3) * 10} stroke="#7a5a40" strokeWidth={4} />)}</g>;
    case "boat-moored":
      return <g transform={`translate(${x} ${y + Math.sin(f / 22) * 3})`}><path d="M -150,-20 Q 0,40 150,-20 L 120,-50 Q 0,-30 -120,-50 Z" fill="#6b4a35" stroke={INK} strokeWidth={5} /><path d="M -130,-34 Q 0,-14 130,-34" stroke="#d9503f" strokeWidth={6} fill="none" /><path d="M -40,-50 Q 0,-120 60,-50 Z" fill="#d6b868" stroke={INK} strokeWidth={4} /></g>;
    case "brick-kiln":
      return <g transform={`translate(${x} ${y})`}><path d="M -30,0 L -20,-340 L 20,-340 L 30,0 Z" fill="#b5573f" stroke={INK} strokeWidth={5} /><rect x={-24} y={-300} width={48} height={14} fill="#2b1d33" opacity={0.35} /><path d={`M 0,-350 q 20,-30 -6,-60 q 20,-30 0,-70`} stroke="#e8e4e2" strokeWidth={22} strokeLinecap="round" fill="none" opacity={0.6} transform={`translate(${Math.sin(f / 18) * 6} 0)`} /></g>;
    case "tower-mast":
      return <g transform={`translate(${x} ${y})`} stroke={INK} strokeWidth={5} fill="none"><path d="M -30,0 L 0,-380 L 30,0 M -20,-100 H 20 M -12,-200 H 12" />{[-380, -300].map((yy) => <circle key={yy} cx={0} cy={yy} r={7} fill="#d9503f" />)}</g>;
    case "ghat-steps":
      return <g transform={`translate(${x} ${y})`}>{Array.from({ length: 6 }, (_, i) => <rect key={i} x={-120 + i * 10} y={-i * 22} width={240 - i * 20} height={22} fill={i % 2 ? "#c9573b" : "#b5573f"} stroke={INK} strokeWidth={3.4} />)}</g>;
    case "arch-gate":
      return <g transform={`translate(${x} ${y})`}><path d="M -140,0 V -200 Q 0,-330 140,-200 V 0" fill="none" stroke={INK} strokeWidth={16} /><path d="M -140,0 V -200 Q 0,-330 140,-200 V 0" fill="none" stroke="#e3a83b" strokeWidth={9} />{Array.from({ length: 9 }, (_, i) => <circle key={i} cx={-120 + i * 30} cy={-210 - Math.sin((i / 8) * Math.PI) * 100 + 40} r={7} fill={["#d9503f", "#f2c14e", "#4a78b8"][i % 3]} stroke={INK} strokeWidth={2} />)}</g>;
    case "bridge":
      return <g transform={`translate(${x} ${y})`}><path d="M -260,-30 Q 0,-100 260,-30" fill="none" stroke={INK} strokeWidth={18} /><path d="M -260,-30 Q 0,-100 260,-30" fill="none" stroke="#c8a64f" strokeWidth={10} />{[-200, -100, 0, 100, 200].map((dx) => <line key={dx} x1={dx} y1={-30 - 70 * (1 - (dx / 260) ** 2) + 16} x2={dx} y2={20} stroke="#7a5a30" strokeWidth={6} />)}</g>;
    default:
      return null;
  }
};

const Veg: React.FC<{ kind: Veg; x: number; y: number; s: number; f: number; seed: number }> = ({ kind, x, y, s, f, seed }) => {
  switch (kind) {
    case "palm": return <Palm x={x} y={y} h={460 * s} f={f} ph={seed % 7} lean={20 + (seed % 5) * 6} />;
    case "mango": return <Tree x={x} y={y} s={s * 1.5} f={f} ph={seed % 5} color="#3f7a4a" />;
    case "banana": return <BananaPlant x={x} y={y} s={s * 1.2} f={f} ph={seed % 4} />;
    case "kash": return <Kash x={x} y={y} f={f} n={7} />;
    case "bamboo": return <g transform={`translate(${x} ${y}) scale(${s})`}>{[-30, -10, 14, 34].map((dx, i) => <g key={i}><path d={`M ${dx},0 Q ${dx + 10 + Math.sin(f / 30 + i) * 6},-200 ${dx + 30},-${330 + i * 30}`} stroke={INK} strokeWidth={11} fill="none" /><path d={`M ${dx},0 Q ${dx + 10 + Math.sin(f / 30 + i) * 6},-200 ${dx + 30},-${330 + i * 30}`} stroke="#9bb35a" strokeWidth={6} fill="none" /><ellipse cx={dx + 30} cy={-(330 + i * 30)} rx={34} ry={14} fill="#6f9a45" stroke={INK} strokeWidth={3} /></g>)}</g>;
    case "paddy": return <g transform={`translate(${x} ${y})`}>{Array.from({ length: 22 }, (_, i) => <path key={i} d={`M ${i * 16 - 160},0 q ${4 + Math.sin(f / 20 + i) * 3},-18 10,-30`} stroke="#6f9a45" strokeWidth={5} fill="none" strokeLinecap="round" />)}</g>;
    case "jute": return <g transform={`translate(${x} ${y}) scale(${s})`}>{Array.from({ length: 9 }, (_, i) => <g key={i}><line x1={i * 14 - 60} y1={0} x2={i * 14 - 60 + Math.sin(f / 40 + i) * 4} y2={-150 - (i % 3) * 20} stroke="#7a9a40" strokeWidth={6} /><ellipse cx={i * 14 - 60} cy={-150 - (i % 3) * 20} rx={9} ry={20} fill="#5f8a3a" /></g>)}</g>;
    case "tea": return <g transform={`translate(${x} ${y}) scale(${s})`}>{Array.from({ length: 8 }, (_, i) => <ellipse key={i} cx={i * 40 - 140} cy={-14 - (i % 2) * 6} rx={26} ry={16} fill="#4a8a4a" stroke={INK} strokeWidth={3.4} />)}</g>;
    case "betel": return <g transform={`translate(${x} ${y}) scale(${s})`}>{[-30, 0, 30].map((dx, i) => <g key={i}><line x1={dx} y1={0} x2={dx + Math.sin(f / 40 + i) * 3} y2={-300} stroke="#b8a070" strokeWidth={8} /><path d={`M ${dx},-300 q -40,-20 -60,10 M ${dx},-300 q 40,-20 60,10 M ${dx},-300 q 0,-50 0,-60`} stroke="#4f8a4a" strokeWidth={6} fill="none" strokeLinecap="round" /></g>)}</g>;
    case "mangrove": return <g transform={`translate(${x} ${y}) scale(${s})`}>{[-30, 0, 30].map((dx) => <path key={dx} d={`M ${dx - 20},0 Q ${dx},-60 ${dx},-90 M ${dx + 20},0 Q ${dx},-60 ${dx},-90`} stroke="#6b4a35" strokeWidth={6} fill="none" />)}<ellipse cx={0} cy={-130} rx={90} ry={56} fill="#3f7a4a" stroke={INK} strokeWidth={4} /></g>;
    default: return null;
  }
};

export interface EnvRecord {
  id: string;
  family: string;
  variant: number;
  archetype: string;
  buildings: string[];
  landmark: string | null;
  vegetation: Veg[];
  props: string[];
  waterBand: string;
  layoutHash: string;
  interior?: string;
}

const ROOM_ITEMS = ["wall-calendar", "wall-clock", "hari-lantern", "wall-shelf", "matka-pot", "book-stack"];

export function envRecord(fam: EnvFamily, n: number): EnvRecord & { _build: { cfg: BuildingConfig; x: number; d: number; flip: boolean }[] } {
  const fi = ENV_FAMILIES.indexOf(fam);
  const arch = ARCHETYPES[n % ENV_VARIANTS];
  const r = frand(fi * 7919 + n * 104729 + 17);
  const pool = BUILDINGS().configs.filter((c) => fam.bld.includes(c.family) && (c.floors <= (fam.group === "Dhaka" ? 5 : 3)));
  const build: { cfg: BuildingConfig; x: number; d: number; flip: boolean }[] = [];
  if (!fam.interior && pool.length) {
    const take = Math.max(1, Math.min(arch.slots.length, Math.round(arch.slots.length * (0.4 + fam.density * 0.7))));
    arch.slots.slice(0, take).forEach((sl) => build.push({ cfg: pool[Math.floor(r() * pool.length)], x: sl.x + (r() - 0.5) * 60, d: sl.d, flip: !!sl.flip }));
  }
  const vegetation = fam.veg.filter((v) => v !== "none");
  const propIds = ALL_PROPS.map((p) => p.id);
  const props = fam.clutter.filter((id) => propIds.includes(id));
  while (props.length < 3 && !fam.interior) props.push(propIds[Math.floor(r() * propIds.length)]);
  const landmark = fam.landmarks.length ? fam.landmarks[(n + fi) % fam.landmarks.length] : null;
  const waterBand = fam.water === "none" ? "none" : arch.water === "front" ? "front" : arch.water === "back" || fam.group === "Water" ? "back" : "none";
  const layoutHash = [arch.name, build.map((b) => `${b.cfg.id}@${Math.round(b.x / 20)}`).join(","), landmark, props.join("+"), waterBand].join("|");
  return { id: `env:${fam.id}:${n + 1}`, family: fam.id, variant: n + 1, archetype: arch.name, buildings: build.map((b) => b.cfg.id), landmark, vegetation, props, waterBand, layoutHash, interior: fam.interior, _build: build };
}

const FLOOR = { y0: 884, y1: 1010, s0: 0.98, s1: 1.05 };

const RestFurniture: React.FC<{ rest: RestKind; x: number; y: number; head: 1 | -1; f: number }> = ({ rest, x, y, head, f }) => {
  const rs = RESTS[rest];
  const L = 610;
  const seat = SEATS[rest === "bed" ? "bed-edge" : "charpai-edge"];
  // the sitter's pelvis anchor is x; the bed's front edge sits mid·depth ahead of it (facing −x) and the bed body extends to +x
  const x0 = head > 0 ? x - ((seat.pelvisFrac[0] + seat.pelvisFrac[1]) / 2) * seat.depth : x - (L - 200);
  const topY = y - rs.h;
  return (
    <g>
      <rect x={x0} y={topY} width={L} height={rs.thickness + (rs.rope ? 6 : 10)} fill={rest === "charpai" ? "#8a5a38" : "#9a6a43"} stroke={INK} strokeWidth={5} rx={6} />
      {[x0 + 16, x0 + L - 40].map((lx) => <rect key={lx} x={lx} y={topY + rs.thickness} width={24} height={rs.h - rs.thickness} fill="#7a4d2e" stroke={INK} strokeWidth={4.5} />)}
      {rest === "charpai" && (
        <g stroke={INK} strokeOpacity={0.5} strokeWidth={2.4}>
          {Array.from({ length: 28 }, (_, i) => <line key={i} x1={x0 + 14 + i * 21} x2={x0 + 14 + i * 21} y1={topY + 2} y2={topY + rs.thickness + 8} />)}
        </g>
      )}
      {rest === "bed" && <rect x={x0 + 6} y={topY - 20} width={L - 12} height={24} rx={10} fill="#f1e7da" stroke={INK} strokeWidth={4.5} />}
      {rest === "bed" && <rect x={head > 0 ? x0 + L - 14 : x0 - 12} y={topY - 150} width={26} height={170} rx={8} fill="#7a4d2e" stroke={INK} strokeWidth={4.5} />}
      <ellipse cx={x} cy={y + 2} rx={L / 2.2} ry={9} fill={INK} opacity={0.14} transform={`translate(${head > 0 ? 100 : -100} 0)`} />
      <g opacity={0}>{f}</g>
    </g>
  );
};

export function makeEnvScene(fam: EnvFamily, n: number): SceneDef {
  const rec = envRecord(fam, n);
  const fi = ENV_FAMILIES.indexOf(fam);
  const arch = ARCHETYPES[n % ENV_VARIANTS];
  const r0 = frand(fi * 31 + n * 977);
  const horizon = 560 + Math.floor(r0() * 120) + (fam.interior ? 0 : 0);
  const sky = fam.tint ? [fam.tint, "#fbeec8"] : SKY[n % 3 === 0 ? "warm" : "day"];
  const isIn = !!fam.interior;
  const restSpotX = 640 + (n % 3) * 140;
  const spots: Spot[] = [];
  const standY = 940;
  [260, 620, 980, 1340, 1700].forEach((x, i) => spots.push({ id: `s${i + 1}`, kind: "stand", x: x + ((n * 37 + i * 53) % 90) - 45, y: standY + (i % 2) * 36, face: x < 960 ? 1 : -1, why: "দৃশ্যের মধ্যে দাঁড়িয়ে/কাজ করছে", roles: ["*"] }));
  if (fam.rest && isIn) {
    spots.push({ id: "bed-edge", kind: "sit", x: restSpotX, y: 930, seatH: RESTS[fam.rest].h, seat: fam.rest === "bed" ? "bed-edge" : "charpai-edge", rest: fam.rest, face: -1, why: "খাটের কিনারায় বসে ঘুমোতে যাচ্ছে", roles: ["*"] });
  }
  const seatBase = fam.ground === "wet" || fam.group === "Water" ? 54 : 88;
  spots.push({ id: "bench", kind: "sit", x: 1500, y: 960, seatH: seatBase, seat: seatBase === 54 ? "boat-plank" : "bench", face: -1, why: "বসে বিশ্রাম নিচ্ছে", roles: ["*"] });
  spots.push({ id: "piri", kind: "sit", x: 1180, y: 990, seatH: 34, seat: "piri", face: 1, why: "পিঁড়িতে বসে", roles: ["*"] });
  const blocked = rec._build.map((b) => {
    const bb = buildingBounds(b.cfg);
    const w = bb.w * (0.45 + b.d * 0.4) * 0.8;
    return { x: b.x - w / 2, y: 700, w, h: 130 };
  });

  const Back: React.FC<{ ctx: SceneCtx }> = ({ ctx }) => {
    const f = ctx.f;
    if (isIn) {
      const wall = fam.id === "flat-interior" ? "#cfe0e6" : fam.id === "hospital-ward" ? "#dfeee9" : fam.id === "rural-kitchen" ? "#b58a5f" : "#cdb690";
      return (
        <g>
          <rect x={-200} y={-200} width={2320} height={1100} fill={wall} />
          <rect x={-200} y={-200} width={2320} height={80} fill={sh(wall, -12)} />
          <rect x={-200} y={860} width={2320} height={14} fill={sh(wall, -26)} />
          <rect x={-200} y={874} width={2320} height={400} fill={GROUND_COL[fam.ground][0]} />
          {fam.ground === "tile" && Array.from({ length: 16 }, (_, i) => <line key={i} x1={i * 130 - 100} y1={874} x2={i * 190 - 500} y2={1100} stroke={INK} strokeOpacity={0.12} strokeWidth={2.6} />)}
          {/* window with light */}
          <g transform={`translate(${n % 2 ? 1380 : 240} 330)`}><rect width={260} height={300} fill="#f4efe4" stroke={INK} strokeWidth={6} /><rect x={14} y={14} width={232} height={272} fill={ctx.blackout > 0.5 ? "#2f2438" : "#bfe3f2"} stroke={INK} strokeWidth={4} /><line x1={130} y1={14} x2={130} y2={286} stroke={INK} strokeWidth={5} /><line x1={14} y1={150} x2={246} y2={150} stroke={INK} strokeWidth={5} />{fam.id !== "village-room" && <path d="M 14,14 L 130,14 L 90,286 L 14,286 Z" fill="#c9573b" opacity={0.7} />}</g>
          {/* ceiling fan */}
          <g transform={`translate(960 -60)`}><line x1={0} y1={-140} x2={0} y2={20} stroke={INK} strokeWidth={5} /><g transform={`rotate(${f * 14})`}>{[0, 120, 240].map((a) => <ellipse key={a} cx={0} cy={0} rx={120} ry={9} fill="#e8e4e2" stroke={INK} strokeWidth={4} transform={`rotate(${a})`} />)}</g><circle r={14} fill="#6b4a35" stroke={INK} strokeWidth={4} /></g>
          {ROOM_ITEMS.slice(0, 2 + (n % 3)).map((id, i) => <PropBD key={id} id={ALL_PROPS.some((p) => p.id === id) ? id : "wall-clock"} x={700 + i * 150} y={300 + (i % 2) * 40} s={1.4} f={f} />)}
          {fam.interior === "kitchen" && <g><rect x={1280} y={760} width={300} height={120} fill="#a07650" stroke={INK} strokeWidth={6} /><ellipse cx={1340} cy={760} rx={36} ry={10} fill="#3a2f40" stroke={INK} strokeWidth={4} /><Steam x={1340} y={730} f={f} /></g>}
          {fam.interior === "ward" && <g><rect x={1400} y={420} width={220} height={150} fill="#fff" stroke={INK} strokeWidth={5} /><path d="M 1450,500 h 40 l 10,-30 l 14,60 l 12,-30 h 50" stroke="#d9503f" strokeWidth={5} fill="none" /></g>}
        </g>
      );
    }
    const ax = arch.roadAngle;
    return (
      <g>
        <rect x={-200} y={-200} width={2320} height={horizon + 220} fill={sky[0]} />
        <rect x={-200} y={horizon - 160} width={2320} height={170} fill={sky[1]} />
        <Cloud x={200 + ((n * 91) % 400)} y={140} s={1.2} f={f} />
        <Cloud x={1100 + ((n * 53) % 500)} y={230} s={0.9} f={f} speed={0.1} />
        {fam.group === "Fields" && <path d={`M -100,${horizon} Q 400,${horizon - 60} 800,${horizon - 10} T 1700,${horizon - 30} T 2100,${horizon}`} fill="#9bb87a" stroke={INK} strokeWidth={4} />}
        {fam.group === "Dhaka" && Array.from({ length: 9 }, (_, i) => { const hh = 130 + ((i * 53 + n * 17) % 220); return <rect key={i} x={i * 250 - 60} y={horizon - hh} width={150 + ((i * 29) % 80)} height={hh + 40} fill="#b9c3cc" stroke={INK} strokeWidth={3.4} opacity={0.75} />; })}
        {arch.water === "back" || (fam.water !== "none" && fam.group === "Water") ? <WaterBand kind={fam.water} y0={horizon - 10} y1={horizon + 150} f={f} /> : null}
        <Ground g={fam.ground} y0={horizon + (arch.water === "back" || fam.group === "Water" ? 150 : 40)} seed={fi * 99 + n} f={f} road={ax} />
        {arch.water === "front" && fam.water !== "none" && <WaterBand kind={fam.water} y0={1010} y1={1120} f={f} />}
        <Birds f={f} y={110 + (n % 4) * 20} n={3 + (n % 4)} />
      </g>
    );
  };

  const layers = (ctx: SceneCtx): Layer[] => {
    const f = ctx.f;
    const out: Layer[] = [...seatLayers(spots, rec.id, (sp) => !!sp.rest)];
    if (isIn) {
      if (fam.rest) out.push({ key: "rest", y: 928, node: <RestFurniture rest={fam.rest} x={restSpotX} y={930} head={1} f={f} /> });
      out.push({ key: "mat", y: 900, node: <PropBD id={ALL_PROPS.some((p) => p.id === "water-bucket") ? "water-bucket" : ALL_PROPS[0].id} x={1700} y={960} s={1.4} f={f} /> });
      return out;
    }
    rec._build.forEach((b, i) => {
      const yb = 760 + (1 - b.d) * 130;
      out.push({ key: "b" + i, y: yb, node: <Building c={b.cfg} x={b.x} y={yb} s={0.5 + b.d * 0.42} lit={n % 3 === 0} f={f} /> });
    });
    if (rec.landmark) out.push({ key: "lm", y: 660, node: <Landmark kind={rec.landmark} x={arch.landmarkX} y={horizon + 80} f={f} /> });
    const rr = frand(fi * 13 + n * 5);
    const vegs = rec.vegetation;
    if (vegs.length) for (let i = 0; i < 4 + (n % 3); i++) {
      const v = vegs[Math.floor(rr() * vegs.length)];
      const x = 100 + rr() * 1720;
      const yy = 700 + rr() * 240;
      out.push({ key: "v" + i, y: yy, node: <Veg kind={v} x={x} y={yy} s={0.7 + (yy - 700) / 500} f={f} seed={i + n} /> });
    }
    rec.props.forEach((id, i) => {
      const x = 180 + ((i * 337 + n * 131) % 1600);
      const y = 960 + (i % 3) * 22;
      out.push({ key: "p" + i, y, node: <PropBD id={id} x={x} y={y} s={1.3} v={n % 3} f={f} /> });
    });
    if (fam.id === "tea-stall-corner" || fam.id === "fish-market" || fam.id === "vegetable-market") out.push({ key: "steam", y: 800, node: <Steam x={1250} y={800} f={f} /> });
    return out;
  };

  return {
    id: rec.id,
    name: `${fam.bn} · ${n + 1}`,
    en: `${fam.en} — layout ${n + 1} (${arch.name})`,
    blurb: `${fam.group}: ${fam.en}; ${arch.name}; ${rec.buildings.length} buildings`,
    time: "দিন",
    floor: FLOOR,
    spots,
    blocked,
    points: { sky: { x: 960, y: 200 }, door: { x: 960, y: 720 }, handle: { x: 960, y: 720 }, mat: { x: 1000, y: 960 } },
    entrances: { left: { x: -120, y: 990 }, right: { x: 2040, y: 995 } },
    bounds: { x0: 0, x1: 1920 },
    Back,
    layers,
    grade: { warm: "rgba(255,214,150,0.06)", dark: 0 },
  };
}

export const ENV_RECORDS = (): EnvRecord[] =>
  ENV_FAMILIES.flatMap((fam) =>
    Array.from({ length: ENV_VARIANTS }, (_, n) => {
      const { _build, ...rec } = envRecord(fam, n);
      void _build;
      return rec;
    }),
  );
export const ENV_SCENES: Record<string, SceneDef> = {};
/** Dedicated seat/rest test stage: every SeatKind is a real Spot (explicit `seat`), furniture is drawn from the same geometry. */
export const SEAT_LAB_KINDS = Object.keys(SEATS) as (keyof typeof SEATS)[];
function makeSeatLab(): SceneDef {
  const base = makeEnvScene(ENV_FAMILIES.find((f) => f.id === "tin-homestead") ?? ENV_FAMILIES[0], 0);
  const spots: Spot[] = base.spots.filter((x) => x.kind === "stand");
  SEAT_LAB_KINDS.forEach((k, i) => {
    const row = i % 2;
    const x = 200 + Math.floor(i / 2) * 235 + (row ? 60 : 0);
    spots.push({ id: k, kind: "sit", x, y: row ? 1000 : 930, seat: k, seatH: SEATS[k].h, face: (i % 4 < 2 ? -1 : 1) as 1 | -1, why: "বসার জ্যামিতি পরীক্ষা", roles: ["*"] });
  });
  const id = "bd2:seat-lab";
  const layers = (ctx: SceneCtx): Layer[] => [...seatLayers(spots, id), ...base.layers(ctx).filter((l) => !l.key.startsWith("seat-"))];
  return { ...base, id, name: "বসার ল্যাব", en: "Seat & rest test stage (all 15 seat kinds)", blocked: [], spots, layers };
}
for (const fam of ENV_FAMILIES) for (let n = 0; n < ENV_VARIANTS; n++) ENV_SCENES[`env:${fam.id}:${n + 1}`] = makeEnvScene(fam, n);
ENV_SCENES["bd2:seat-lab"] = makeSeatLab();
export { BUILDING_FAMILIES, validate };
