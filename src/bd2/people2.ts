import type { CharSpec, Look, Outfit, HairStyle } from "../engine/types";
import { BD_ARCHS, type BdArch } from "../bd/people";
import { FACES, type Face } from "../engine/skeleton";

/**
 * POPULATION v2 — role families × context → 160+ archetype families; each family owns several VALIDATED profiles.
 * A profile is rejected unless it differs from every earlier profile of its family in ≥ 3 of 8 independent design groups
 * (face silhouette, eyes/brows, nose, hair, age/face-hair cues, body, garment cut+pattern, gear/headwear). Colour alone never counts.
 */
type Age = CharSpec["age"];
type G = "m" | "f";
interface Role { id: string; bn: string; en: string; age: Age; g: G; outfits: Outfit[]; hair: HairStyle[]; head: Look["headwear"][]; acc: Look["accessory"][]; foot: CharSpec["footwear"][]; group: string; beard?: boolean; glasses?: number }
const R = (id: string, bn: string, en: string, age: Age, g: G, outfits: Outfit[], hair: HairStyle[], head: Look["headwear"][], acc: Look["accessory"][], foot: CharSpec["footwear"][], group: string, extra: Partial<Role> = {}): Role => ({ id, bn, en, age, g, outfits, hair, head, acc, foot, group, ...extra });
const MH: HairStyle[] = ["short", "crop", "bald"];
export const ROLES: Role[] = [
  R("farmer", "কৃষক", "Farmer", "adult", "m", ["lungi-genji", "lungi-shirt"], MH, ["none", "tokai", "pagri"], ["none", "toolbelt"], ["barefoot", "sandal"], "Agriculture", { beard: true }),
  R("fisherman", "জেলে", "Fisherman", "adult", "m", ["lungi-genji", "lungi-shirt"], MH, ["none", "tokai", "scarf"], ["none", "toolbelt"], ["barefoot"], "Water", { beard: true }),
  R("boatman", "মাঝি", "Boatman", "adult", "m", ["lungi-genji", "lungi-shirt"], MH, ["none", "pagri", "tokai"], ["none"], ["barefoot"], "Water", { beard: true }),
  R("labourer", "দিনমজুর", "Day labourer", "adult", "m", ["lungi-genji", "tshirt-pant"], MH, ["none", "scarf", "pagri"], ["none", "toolbelt"], ["barefoot", "sandal"], "Labour", { beard: true }),
  R("rickshaw-puller", "রিকশাচালক", "Rickshaw puller", "adult", "m", ["lungi-shirt", "tshirt-pant", "shirt-pant"], MH, ["none", "scarf", "cap"], ["none", "scarf-neck"], ["sandal"], "Transport", { beard: true }),
  R("van-puller", "ভ্যানচালক", "Van puller", "adult", "m", ["lungi-genji", "tshirt-pant"], MH, ["none", "scarf", "cap"], ["scarf-neck", "none"], ["sandal"], "Transport"),
  R("cng-driver", "সিএনজি চালক", "CNG driver", "adult", "m", ["shirt-pant", "tshirt-pant"], MH, ["none", "cap"], ["none", "badge"], ["shoes", "sandal"], "Transport", { beard: true }),
  R("bus-driver", "বাসচালক", "Bus driver", "adult", "m", ["shirt-pant", "tshirt-pant"], MH, ["none", "cap"], ["badge", "none"], ["shoes", "sandal"], "Transport", { beard: true }),
  R("bus-helper", "বাস-হেলপার", "Bus helper", "teen", "m", ["tshirt-pant", "shirt-pant"], MH, ["none", "cap"], ["none", "bag"], ["sandal"], "Transport"),
  R("mechanic", "মিস্ত্রি", "Mechanic", "adult", "m", ["tshirt-pant", "shirt-pant"], MH, ["none", "cap"], ["toolbelt"], ["shoes", "sandal"], "Craft"),
  R("tea-seller", "চা-বিক্রেতা", "Tea-stall owner", "adult", "m", ["lungi-shirt", "shirt-pant"], MH, ["none", "topi", "cap"], ["none", "scarf-neck"], ["sandal"], "Market", { beard: true }),
  R("grocer", "মুদি দোকানি", "Grocer", "adult", "m", ["lungi-shirt", "shirt-pant", "panjabi"], MH, ["none", "topi"], ["ledger", "none"], ["sandal", "shoes"], "Market", { beard: true, glasses: 0.3 }),
  R("cloth-merchant", "কাপড় ব্যবসায়ী", "Cloth merchant", "adult", "m", ["panjabi", "shirt-pant"], MH, ["topi", "none"], ["ledger", "none"], ["shoes", "sandal"], "Market", { beard: true, glasses: 0.4 }),
  R("tailor", "দর্জি", "Tailor", "adult", "m", ["shirt-pant", "lungi-shirt"], MH, ["none", "topi"], ["none", "scarf-neck"], ["sandal"], "Craft", { glasses: 0.5 }),
  R("barber", "নাপিত", "Barber", "adult", "m", ["shirt-pant", "tshirt-pant"], MH, ["none"], ["none", "badge"], ["sandal"], "Craft"),
  R("cobbler", "মুচি", "Cobbler", "adult", "m", ["lungi-shirt", "tshirt-pant"], MH, ["none", "cap"], ["none"], ["barefoot", "sandal"], "Craft"),
  R("carpenter", "কাঠমিস্ত্রি", "Carpenter", "adult", "m", ["lungi-shirt", "shirt-pant"], MH, ["none", "topi", "scarf"], ["toolbelt"], ["sandal"], "Craft", { beard: true }),
  R("mason", "রাজমিস্ত্রি", "Mason", "adult", "m", ["tshirt-pant", "lungi-genji"], MH, ["helmet", "scarf", "none"], ["toolbelt", "none"], ["sandal", "barefoot"], "Construction"),
  R("blacksmith", "কামার", "Blacksmith", "adult", "m", ["lungi-genji", "tshirt-pant"], MH, ["none", "scarf"], ["none", "toolbelt"], ["barefoot", "sandal"], "Craft", { beard: true }),
  R("potter", "কুমার", "Potter", "adult", "m", ["lungi-genji", "lungi-shirt"], MH, ["none", "pagri"], ["none"], ["barefoot"], "Craft", { beard: true }),
  R("weaver", "তাঁতি", "Weaver", "adult", "m", ["lungi-shirt", "panjabi"], MH, ["none", "topi"], ["none", "scarf-neck"], ["sandal", "barefoot"], "Craft", { glasses: 0.3 }),
  R("garment-worker-m", "গার্মেন্টস কর্মী", "Garment worker", "adult", "m", ["shirt-pant", "tshirt-pant"], MH, ["none", "cap"], ["badge", "bag"], ["sandal", "shoes"], "Industry"),
  R("supervisor", "ফ্যাক্টরি সুপারভাইজার", "Factory supervisor", "adult", "m", ["shirt-pant"], MH, ["helmet", "none"], ["badge", "ledger"], ["shoes"], "Industry", { glasses: 0.4 }),
  R("clerk", "অফিস কেরানি", "Office clerk", "adult", "m", ["shirt-pant"], MH, ["none"], ["ledger", "badge", "bag"], ["shoes", "sandal"], "Office", { glasses: 0.5, beard: true }),
  R("banker", "ব্যাংক কর্মকর্তা", "Bank officer", "adult", "m", ["shirt-pant"], MH, ["none"], ["badge", "watch"], ["shoes"], "Office", { glasses: 0.5 }),
  R("teacher-m", "শিক্ষক", "Teacher", "adult", "m", ["shirt-pant", "panjabi"], MH, ["none", "topi"], ["ledger", "bag", "watch"], ["shoes", "sandal"], "Education", { glasses: 0.5, beard: true }),
  R("doctor-m", "ডাক্তার", "Doctor", "adult", "m", ["shirt-pant"], MH, ["none"], ["stethoscope", "badge"], ["shoes"], "Health", { glasses: 0.4 }),
  R("pharmacist", "ফার্মাসিস্ট", "Pharmacist", "adult", "m", ["shirt-pant", "panjabi"], MH, ["none", "topi"], ["badge", "none"], ["sandal", "shoes"], "Health", { glasses: 0.4 }),
  R("imam", "ইমাম", "Imam", "adult", "m", ["panjabi"], MH, ["topi", "pagri"], ["none", "watch"], ["sandal", "shoes"], "Religion", { beard: true }),
  R("muazzin", "মুয়াজ্জিন", "Muazzin", "adult", "m", ["panjabi", "lungi-shirt"], MH, ["topi"], ["none"], ["sandal"], "Religion", { beard: true }),
  R("guard", "নিরাপত্তারক্ষী", "Security guard", "adult", "m", ["shirt-pant"], MH, ["cap", "helmet"], ["badge", "none"], ["shoes"], "Security", { beard: true }),
  R("police", "পুলিশ সদস্য", "Police officer", "adult", "m", ["shirt-pant"], MH, ["cap"], ["badge"], ["shoes"], "Security"),
  R("delivery-rider", "ডেলিভারি রাইডার", "Delivery rider", "adult", "m", ["tshirt-pant"], MH, ["helmet", "cap"], ["bag"], ["shoes", "sandal"], "Transport"),
  R("hawker", "ফেরিওয়ালা", "Hawker", "adult", "m", ["lungi-shirt", "shirt-pant"], MH, ["topi", "cap", "none"], ["bag", "scarf-neck"], ["sandal"], "Market", { beard: true }),
  R("fish-seller", "মাছ বিক্রেতা", "Fish seller", "adult", "m", ["lungi-genji", "lungi-shirt"], MH, ["none", "scarf", "cap"], ["none", "toolbelt"], ["barefoot", "sandal"], "Market"),
  R("veg-seller-m", "সবজি বিক্রেতা", "Vegetable seller", "adult", "m", ["lungi-shirt", "shirt-pant"], MH, ["none", "topi", "scarf"], ["none"], ["sandal", "barefoot"], "Market", { beard: true }),
  R("butcher", "কসাই", "Butcher", "adult", "m", ["lungi-genji", "tshirt-pant"], MH, ["topi", "none"], ["toolbelt"], ["sandal"], "Market", { beard: true }),
  R("sweet-maker", "মিষ্টি কারিগর", "Sweet maker", "adult", "m", ["lungi-shirt", "shirt-pant"], MH, ["none", "cap"], ["none"], ["sandal"], "Food"),
  R("caterer", "বাবুর্চি", "Caterer / cook", "adult", "m", ["lungi-shirt", "shirt-pant"], MH, ["cap", "scarf", "none"], ["none"], ["sandal"], "Food", { beard: true }),
  R("musician", "বাউল / গায়ক", "Musician", "adult", "m", ["panjabi", "lungi-shirt"], ["short", "long"], ["pagri", "none", "topi"], ["scarf-neck", "none"], ["barefoot", "sandal"], "Arts", { beard: true }),
  R("village-head", "গ্রাম্য মাতব্বর", "Village head", "adult", "m", ["panjabi", "lungi-shirt"], MH, ["topi", "none"], ["watch", "none"], ["sandal", "shoes"], "Community", { beard: true, glasses: 0.3 }),
  R("college-boy", "কলেজ ছাত্র", "College student", "teen", "m", ["shirt-pant", "tshirt-pant"], ["short", "crop"], ["none", "cap"], ["bag", "watch"], ["shoes", "sandal"], "Education"),
  R("groom", "বর", "Groom", "adult", "m", ["panjabi"], ["short", "crop"], ["topi", "pagri", "none"], ["watch"], ["shoes", "sandal"], "Occasion"),
  R("porter", "কুলি", "Porter", "adult", "m", ["lungi-genji", "tshirt-pant"], MH, ["scarf", "none"], ["none"], ["barefoot", "sandal"], "Labour"),
  R("ferry-hand", "ঘাটের কর্মী", "Ferry hand", "adult", "m", ["lungi-genji", "tshirt-pant"], MH, ["cap", "none"], ["none", "badge"], ["barefoot", "sandal"], "Water"),
  R("cowherd", "রাখাল", "Cowherd", "teen", "m", ["lungi-genji", "tshirt-pant"], MH, ["tokai", "none"], ["none"], ["barefoot"], "Agriculture"),
  R("village-mother", "গ্রামের মা", "Village mother", "adult", "f", ["saree"], ["bun", "braid", "ghomta"], ["none", "scarf"], ["none"], ["barefoot", "sandal"], "Household"),
  R("aunt", "খালা/চাচি", "Neighbour aunt", "adult", "f", ["saree", "salwar"], ["bun", "braid", "hijab"], ["none", "scarf"], ["none", "bag"], ["sandal"], "Household"),
  R("paddy-woman", "ধান-কাটা নারী", "Paddy-field woman", "adult", "f", ["saree"], ["bun", "braid", "ghomta"], ["tokai", "scarf", "none"], ["none"], ["barefoot"], "Agriculture"),
  R("garment-worker-f", "গার্মেন্টস কর্মী নারী", "Garment worker (woman)", "adult", "f", ["salwar", "saree"], ["braid", "bun", "hijab"], ["scarf", "none"], ["badge", "bag"], ["sandal"], "Industry"),
  R("teacher-f", "শিক্ষিকা", "Teacher (woman)", "adult", "f", ["saree", "salwar"], ["bun", "braid", "hijab"], ["none"], ["ledger", "bag", "watch"], ["sandal", "shoes"], "Education", { glasses: 0.4 }),
  R("nurse", "নার্স", "Nurse", "adult", "f", ["saree", "salwar"], ["bun", "hijab"], ["none"], ["badge", "stethoscope", "watch"], ["shoes"], "Health"),
  R("doctor-f", "নারী চিকিৎসক", "Doctor (woman)", "adult", "f", ["salwar", "saree"], ["bun", "braid", "hijab"], ["none"], ["stethoscope", "badge"], ["shoes"], "Health", { glasses: 0.4 }),
  R("shop-woman", "দোকানদার নারী", "Shopkeeper (woman)", "adult", "f", ["saree", "salwar"], ["bun", "braid", "hijab"], ["none", "scarf"], ["ledger", "none"], ["sandal"], "Market"),
  R("veg-seller-f", "সবজি বিক্রেতা নারী", "Vegetable seller (woman)", "adult", "f", ["saree"], ["bun", "ghomta", "braid"], ["scarf", "none"], ["none"], ["barefoot", "sandal"], "Market"),
  R("domestic-worker", "গৃহকর্মী", "Domestic worker", "adult", "f", ["saree", "salwar"], ["bun", "braid", "ghomta"], ["scarf", "none"], ["none", "bag"], ["sandal", "barefoot"], "Household"),
  R("bride", "কনে", "Bride", "adult", "f", ["saree"], ["bun", "braid", "long"], ["scarf", "none"], ["embroidery" as never, "none"], ["sandal"], "Occasion"),
  R("college-girl", "কলেজ ছাত্রী", "College student (girl)", "teen", "f", ["salwar", "uniform-girl"], ["braid", "long", "hijab"], ["none", "scarf"], ["bag", "watch"], ["sandal", "shoes"], "Education"),
  R("office-woman", "অফিসকর্মী নারী", "Office worker (woman)", "adult", "f", ["saree", "salwar"], ["bun", "hijab", "braid"], ["none"], ["badge", "watch", "bag"], ["shoes", "sandal"], "Office", { glasses: 0.3 }),
  R("tailor-f", "দর্জি নারী", "Tailor (woman)", "adult", "f", ["salwar", "saree"], ["bun", "braid", "hijab"], ["none"], ["none", "scarf-neck"], ["sandal"], "Craft", { glasses: 0.4 }),
  R("potter-f", "কুমোর-বউ", "Potter's wife", "adult", "f", ["saree"], ["bun", "ghomta"], ["scarf", "none"], ["none"], ["barefoot"], "Craft"),
  R("fish-seller-f", "মাছ বিক্রেতা নারী", "Fish seller (woman)", "adult", "f", ["saree"], ["bun", "ghomta", "braid"], ["scarf", "none"], ["none"], ["barefoot", "sandal"], "Market"),
  R("health-worker", "স্বাস্থ্যকর্মী", "Community health worker", "adult", "f", ["saree", "salwar"], ["bun", "braid", "hijab"], ["none", "scarf"], ["bag", "badge"], ["sandal"], "Health"),
  R("ngo-worker", "এনজিও কর্মী", "NGO field worker", "adult", "f", ["salwar", "saree"], ["braid", "bun", "hijab"], ["none"], ["bag", "badge", "ledger"], ["sandal"], "Community"),
  R("grandfather", "দাদু", "Grandfather", "elder", "m", ["lungi-shirt", "panjabi", "lungi-genji"], ["bald", "short", "crop"], ["topi", "none", "scarf"], ["none", "watch"], ["barefoot", "sandal"], "Elder", { beard: true, glasses: 0.5 }),
  R("grandmother", "দাদি", "Grandmother", "elder", "f", ["saree"], ["bun", "hijab", "ghomta"], ["none", "scarf"], ["none"], ["barefoot", "sandal"], "Elder", { glasses: 0.4 }),
  R("retired-teacher", "অবসরপ্রাপ্ত শিক্ষক", "Retired teacher", "elder", "m", ["panjabi", "shirt-pant"], ["bald", "short"], ["topi", "none"], ["watch", "bag"], ["sandal", "shoes"], "Elder", { glasses: 0.8, beard: true }),
  R("widow", "বিধবা প্রতিবেশী", "Widow neighbour", "elder", "f", ["saree"], ["bun", "ghomta", "hijab"], ["scarf", "none"], ["none"], ["barefoot", "sandal"], "Elder"),
  R("old-fisherman", "বৃদ্ধ জেলে", "Elderly fisherman", "elder", "m", ["lungi-genji", "lungi-shirt"], ["bald", "crop"], ["tokai", "scarf", "none"], ["none"], ["barefoot"], "Elder", { beard: true }),
  R("old-rickshaw", "বৃদ্ধ রিকশাচালক", "Elderly rickshaw puller", "elder", "m", ["lungi-shirt", "shirt-pant"], ["bald", "crop"], ["scarf", "cap", "none"], ["scarf-neck", "none"], ["sandal"], "Elder", { beard: true }),
  R("hajji", "হাজী সাহেব", "Hajji", "elder", "m", ["panjabi"], ["bald", "short"], ["topi", "pagri"], ["watch", "none"], ["sandal", "shoes"], "Elder", { beard: true, glasses: 0.4 }),
  R("schoolboy", "স্কুলছাত্র", "Schoolboy", "child", "m", ["uniform-boy", "tshirt-pant"], ["short", "crop"], ["none", "cap"], ["bag", "none"], ["sandal", "shoes", "barefoot"], "Child"),
  R("schoolgirl", "স্কুলছাত্রী", "Schoolgirl", "child", "f", ["uniform-girl", "frock"], ["twin", "braid", "short"], ["none"], ["bag", "none"], ["sandal", "shoes"], "Child"),
  R("toddler", "শিশু", "Toddler", "child", "m", ["tshirt-pant", "frock"], ["short", "crop", "twin"], ["none", "beanie"], ["none"], ["barefoot"], "Child"),
  R("madrasa-boy", "মাদ্রাসাছাত্র", "Madrasa student", "child", "m", ["panjabi"], ["crop", "short"], ["topi"], ["none", "bag"], ["sandal"], "Child"),
  R("teen-cricketer", "কিশোর ক্রিকেটার", "Teen cricketer", "teen", "m", ["tshirt-pant"], ["short", "crop"], ["cap", "none"], ["none", "watch"], ["sandal", "shoes", "barefoot"], "Youth"),
  R("teen-girl", "কিশোরী", "Teen girl", "teen", "f", ["salwar", "frock"], ["braid", "long", "twin", "hijab"], ["none", "scarf"], ["bag", "none"], ["sandal"], "Youth"),
  R("shop-boy", "দোকানের কিশোর সহকারী", "Shop helper (teen)", "teen", "m", ["tshirt-pant", "shirt-pant"], ["short", "crop"], ["none", "cap"], ["none", "badge"], ["sandal"], "Market"),
  R("tea-boy", "চায়ের দোকানের ছেলে", "Tea-stall boy", "teen", "m", ["tshirt-pant", "lungi-shirt"], ["short", "crop"], ["none", "cap"], ["none", "scarf-neck"], ["sandal", "barefoot"], "Market"),
];
const CTX = [
  { id: "everyday-rural", bn: "গ্রামের প্রতিদিন", en: "rural everyday", worn: 0.6, bright: 0.2, shawl: false, rain: false },
  { id: "everyday-urban", bn: "শহরের প্রতিদিন", en: "urban everyday", worn: 0.3, bright: 0.4, shawl: false, rain: false },
  { id: "at-work", bn: "কাজের সময়", en: "at work", worn: 0.8, bright: 0.1, shawl: false, rain: false },
  { id: "festive", bn: "উৎসব/অনুষ্ঠান", en: "festive", worn: 0, bright: 1, shawl: false, rain: false },
  { id: "rainy-day", bn: "বর্ষার দিন", en: "rainy day", worn: 0.4, bright: 0.2, shawl: false, rain: true },
  { id: "winter-morning", bn: "শীতের সকাল", en: "winter morning", worn: 0.4, bright: 0.2, shawl: true, rain: false },
];

const mul = (seed: number) => {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
};
const hash = (s: string) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
const SKIN = ["#f0cca6", "#e6bd92", "#d8a678", "#c68e5f", "#b07a4d", "#9a6a43", "#82563a"];
const HAIRC = ["#1d1520", "#2b1d33", "#33241f", "#3d2b22"];
const GREY = ["#a39ca6", "#b9b4bd", "#8f8a95", "#d8d4da"];
const PAL = {
  shirt: ["#7f9a55", "#3b6ea5", "#c9573b", "#e3a83b", "#2f7f7a", "#8e5aa8", "#4a5d8f", "#5a8f5a", "#c46a3a"],
  white: ["#f1ece0", "#e8e2d2", "#dfe8f2", "#e9e1d3", "#d9d2c0"],
  faded: ["#c9c2b0", "#b8b0a0", "#9fb6c8", "#b8c4b0", "#d9c9a8"],
  panj: ["#f4efe4", "#cfe0d4", "#d9e0ec", "#e6d6c0", "#bcd0c8", "#2f4a6f", "#3a5a4a"],
  pant: ["#2e3a4f", "#3a3a3f", "#4a3b32", "#2f4a5a", "#51423a"],
  lungi: ["#3b5b8c", "#2e6b57", "#7a3d4d", "#5b4a8c", "#8a5a2c", "#2f4f6f", "#a14f3b"],
  saree: ["#a14f63", "#d9503f", "#2f7f7a", "#e3a83b", "#6a4c93", "#2e7d5b", "#c0396b", "#ce7b2d", "#3b6ea5"],
  sareeQ: ["#9aa8b5", "#b7a58f", "#a39ca6", "#c8bfae", "#8fa39a"],
  kameez: ["#d9708a", "#3b8f8a", "#e3a83b", "#8e5aa8", "#c9573b", "#4a78b8", "#6aa56a", "#e58a5a"],
  festive: ["#c0396b", "#d9503f", "#e3a83b", "#2f7f7a", "#6a4c93", "#f4efe4"],
  accent: ["#e3a83b", "#d9503f", "#2f7f7a", "#3b6ea5"],
};
const SHAPES: [number, number][] = [[1, 1], [1.1, 0.95], [0.92, 1.08], [1.06, 1.02], [0.88, 1], [1.12, 1.06]];
const EYES: [number, number][] = [[1, 1], [0.85, 0.7], [1.15, 1.4], [0.95, 1.4], [1.2, 0.8]];
const NOSES = [0.7, 0.9, 1, 1.2, 1.4];
const BUILDS: CharSpec["build"][] = ["slim", "mid", "stocky"];
const PATTERNS: Look["pattern"][] = ["none", "check", "stripe", "border", "dots", "patch", "embroidery", "lunge-check"];

export interface ProfileRec {
  id: string;
  family: string;
  role: string;
  ctx: string;
  groups: number[]; // 8 independent design-group indexes
  sig: string;
  spec: Partial<CharSpec>;
}
export interface FamilyRec { id: string; bn: string; en: string; group: string; role: string; ctx: string; profiles: ProfileRec[] }

function makeSpec(role: Role, ctx: (typeof CTX)[number], r: () => number, gi: number[]): Partial<CharSpec> {
  const pick = <T,>(a: readonly T[], i?: number) => a[(i ?? Math.floor(r() * a.length)) % a.length];
  const outfit = pick(role.outfits, gi[6]);
  const worn = r() < ctx.worn;
  const hair = pick(role.hair, gi[3]);
  const beardOk = role.g === "m" && role.age !== "child" && role.age !== "teen" && role.beard !== false;
  const beard: CharSpec["beard"] = beardOk && gi[4] % 3 !== 0 ? (["stubble", "moustache", "beard"] as const)[gi[4] % 3] : "none";
  const elder = role.age === "elder";
  const skin = pick(SKIN.slice(role.group === "Office" || role.group === "Health" ? 0 : 2), r() * 7 | 0);
  const lungi = outfit.startsWith("lungi");
  const festive = ctx.bright > 0.8;
  const top = festive ? pick(PAL.festive) : outfit === "saree" ? pick(worn ? PAL.sareeQ : PAL.saree) : outfit === "panjabi" ? pick(PAL.panj) : outfit === "salwar" ? pick(PAL.kameez) : outfit === "uniform-boy" || outfit === "uniform-girl" ? "#f1ece0" : pick(worn ? PAL.faded : r() < 0.5 ? PAL.shirt : PAL.white);
  const bottom = outfit === "saree" ? pick(PAL.saree) : lungi ? pick(PAL.lungi) : outfit === "frock" ? pick(PAL.kameez) : outfit === "uniform-boy" ? "#2e3a4f" : outfit === "uniform-girl" ? "#3b5b8c" : pick(PAL.pant);
  const head = pick(ctx.shawl && role.age !== "child" ? (["beanie", "scarf", "none"] as const) : role.head, gi[7]);
  const pattern = outfit === "uniform-boy" || outfit === "uniform-girl" ? PATTERNS[1 + (gi[6] % 3) * 0 + 1 === 2 ? 0 : 0] : PATTERNS[gi[6] % PATTERNS.length === 0 && worn ? 5 : (gi[6] + gi[7]) % PATTERNS.length];
  const acc = pick(role.acc, gi[7] + 1);
  const look: Look = {
    faceW: SHAPES[gi[0]][0] * (elder ? 0.97 : 1),
    faceH: SHAPES[gi[0]][1],
    eyeS: EYES[gi[1]][0],
    browT: EYES[gi[1]][1],
    noseS: NOSES[gi[2]],
    headwear: head,
    headwearCol: head === "topi" ? "#f4efe4" : head === "tokai" ? "#d6b050" : pick(PAL.accent),
    pattern: ctx.bright > 0.8 && pattern === "none" ? "embroidery" : pattern,
    patternCol: pick(PAL.accent),
    accessory: acc === ("embroidery" as never) ? "none" : acc,
    sig: gi.join("."),
  };
  return {
    age: role.age,
    gender: role.g,
    build: BUILDS[gi[5] % 3],
    scale: role.age === "child" ? 0.78 + (gi[5] % 3) * 0.04 : role.age === "teen" ? 0.9 + (gi[5] % 3) * 0.03 : 0.94 + (gi[5] % 3) * 0.04 + (role.g === "f" ? -0.03 : 0.02),
    skin,
    hair,
    hairColor: elder ? pick(GREY) : pick(HAIRC),
    beard,
    beardColor: elder ? pick(GREY) : "#2b1d33",
    glasses: r() < (role.glasses ?? 0.05) + (elder ? 0.2 : 0),
    wrinkles: elder || (gi[4] % 4 === 1 && role.age === "adult"),
    outfit,
    top,
    topLight: sh(top),
    bottom,
    accent: pick(PAL.accent),
    footwear: pick(role.foot, gi[7]),
    gamchha: (role.group === "Agriculture" || role.group === "Water" || role.group === "Labour" || role.group === "Transport") && r() < 0.6,
    backpack: acc === "bag" && role.age !== "adult",
    look,
  };
}
const sh = (c: string) => {
  const n = parseInt(c.slice(1), 16);
  const f = (v: number) => Math.min(255, Math.round(v + (255 - v) * 0.25));
  return "#" + [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => f(v).toString(16).padStart(2, "0")).join("");
};

/** build families + validated profiles. deterministic. */
export function buildPopulation(perFamily = 7): { families: FamilyRec[]; rejected: number } {
  const families: FamilyRec[] = [];
  let rejected = 0;
  ROLES.forEach((role, ri) => {
    for (let c = 0; c < 2; c++) {
      const ctx = CTX[(ri * 5 + c * 3 + (role.age === "child" && c === 1 ? 1 : 0)) % CTX.length];
      if (role.age === "child" && ctx.id === "at-work") continue;
      const fid = `${role.id}.${ctx.id}`;
      const fam: FamilyRec = { id: fid, bn: `${role.bn} · ${ctx.bn}`, en: `${role.en} — ${ctx.en}`, group: role.group, role: role.id, ctx: ctx.id, profiles: [] };
      const r = mul(hash(fid));
      let tries = 0;
      while (fam.profiles.length < perFamily && tries < 400) {
        tries++;
        const gi = [Math.floor(r() * SHAPES.length), Math.floor(r() * EYES.length), Math.floor(r() * NOSES.length), Math.floor(r() * 5), Math.floor(r() * 4), Math.floor(r() * 3) + 3 * Math.floor(r() * 2), Math.floor(r() * 8), Math.floor(r() * 8)];
        // reject if it differs in fewer than 3 groups from any earlier profile of this family
        const ok = fam.profiles.every((p) => p.groups.reduce((n, v, i) => n + (v % (i === 5 ? 3 : 100) !== gi[i] % (i === 5 ? 3 : 100) ? 1 : 0), 0) >= 3);
        if (!ok) { rejected++; continue; }
        const spec = makeSpec(role, ctx, mul(hash(fid + tries)), gi);
        fam.profiles.push({ id: `${fid}#${fam.profiles.length + 1}`, family: fid, role: role.id, ctx: ctx.id, groups: gi, sig: gi.join("."), spec });
      }
      families.push(fam);
    }
  });
  return { families, rejected };
}
let POP: ReturnType<typeof buildPopulation> | null = null;
export const POPULATION = () => (POP ??= buildPopulation());

// register every family as a cast archetype of the production engine
for (const fam of POPULATION().families) {
  const role = ROLES.find((x) => x.id === fam.role)!;
  const arch: BdArch = {
    label: fam.bn,
    tags: [role.group.toLowerCase(), fam.ctx, role.id],
    age: role.age,
    gender: role.g,
    group: role.group,
    gen: (r) => fam.profiles[Math.floor(r.next() * fam.profiles.length) % fam.profiles.length].spec,
  };
  BD_ARCHS[`p2-${fam.id}`] = arch;
}

// ───────────────────────── expression presets (300+) ─────────────────────────
type FV = [number, number, number, number, number, number, number, number, number, number, number, number];
const BASE: Record<string, { bn: string; en: string; v: FV }> = {
  "restrained-hurt": { bn: "চেপে রাখা কষ্ট", en: "Restrained hurt", v: [-2, 12, -2, 12, 0.3, 0.3, -0.25, 0, 0.88, 0, 0.2, 0] },
  doubt: { bn: "সন্দেহ", en: "Doubt", v: [-6, -4, 1, 8, 0.2, 0.3, -0.12, 0.25, 0.9, 0, 0.2, 0] },
  suspicion: { bn: "সন্দেহের চোখ", en: "Suspicion", v: [1, -10, -9, 6, 0.4, 0.15, -0.1, 0.35, 0.9, 0, 0.15, 0] },
  embarrassment: { bn: "লজ্জায় পড়া", en: "Embarrassment", v: [-4, 12, -4, 12, 0.25, 0.25, 0.25, 0.3, 0.9, 0.1, 1, 0] },
  disbelief: { bn: "অবিশ্বাস", en: "Disbelief", v: [-12, 4, -3, -6, -0.05, 0.12, -0.15, -0.4, 0.85, 0, 0.25, 0.18] },
  "concealed-anger": { bn: "চেপে রাখা রাগ", en: "Concealed anger", v: [5, -12, 5, -12, 0.22, 0.22, -0.12, 0, 0.75, 0, 0.3, 0] },
  "forced-politeness": { bn: "ভদ্রতার হাসি", en: "Forced politeness", v: [-2, 5, -1, 4, 0.1, 0.1, 0.62, 0, 1.2, 0, 0.2, 0] },
  shame: { bn: "লজ্জা/অপমান", en: "Shame", v: [-1, 14, -1, 14, 0.5, 0.5, -0.3, 0.1, 0.85, 0, 0.9, 0] },
  guilt: { bn: "অপরাধবোধ", en: "Guilt", v: [-3, 16, -3, 16, 0.42, 0.42, -0.35, 0, 0.88, 0, 0.5, 0] },
  grief: { bn: "শোক", en: "Grief", v: [-5, 18, -5, 18, 0.38, 0.38, -0.6, 0, 0.9, 0, 0.25, 0] },
  "suppressed-crying": { bn: "কান্না চেপে রাখা", en: "Suppressed crying", v: [-6, 17, -6, 17, 0.28, 0.28, -0.5, 0, 0.8, 0.2, 0.5, 0.1] },
  relief: { bn: "স্বস্তি", en: "Relief", v: [-3, 9, -3, 9, 0.38, 0.38, 0.35, 0, 1, 0.2, 0.35, 0] },
  fatigue: { bn: "ক্লান্তি", en: "Fatigue", v: [1, 8, 1, 8, 0.5, 0.5, -0.08, 0, 0.95, 0, 0.2, 0] },
  affection: { bn: "স্নেহ", en: "Affection", v: [-4, 8, -4, 8, 0.28, 0.28, 0.5, 0, 1, 0.5, 0.55, 0] },
  disgust: { bn: "বিরক্তি/ঘৃণা", en: "Disgust", v: [4, -6, 4, -6, 0.4, 0.4, -0.5, 0.2, 0.8, 0.4, 0.1, 0] },
  uncertainty: { bn: "দ্বিধা", en: "Uncertainty", v: [-5, 9, -2, 4, 0.15, 0.2, -0.1, 0.2, 0.9, 0, 0.2, 0] },
  awkward: { bn: "অস্বস্তি", en: "Awkwardness", v: [-3, 8, -2, 6, 0.12, 0.12, 0.2, 0.25, 0.9, 0, 0.5, 0] },
  "quiet-joy": { bn: "নিঃশব্দ আনন্দ", en: "Quiet joy", v: [-3, 6, -3, 6, 0.3, 0.3, 0.55, 0, 1, 0.5, 0.45, 0] },
  concentration: { bn: "মনোযোগ", en: "Listening concentration", v: [-2, -4, -2, -4, 0.18, 0.18, -0.05, 0, 0.9, 0, 0.15, 0] },
  worry: { bn: "দুশ্চিন্তা", en: "Worry", v: [-7, 15, -7, 15, 0.1, 0.1, -0.35, 0, 0.9, 0, 0.2, 0] },
  panic: { bn: "আতঙ্ক", en: "Panic", v: [-15, 10, -15, 10, -0.18, -0.18, -0.2, 0, 0.8, 0, 0.3, 0.7] },
  pride: { bn: "গর্ব", en: "Pride", v: [-4, -2, -4, -2, 0.3, 0.3, 0.3, 0, 1, 0.1, 0.3, 0] },
  contempt: { bn: "তাচ্ছিল্য", en: "Contempt", v: [-2, -8, 2, -4, 0.35, 0.3, -0.1, 0.6, 0.85, 0, 0.1, 0] },
  amusement: { bn: "মজা পাওয়া", en: "Amusement", v: [-5, 4, -4, 5, 0.3, 0.3, 0.6, 0.25, 1.05, 0.5, 0.4, 0] },
  pity: { bn: "করুণা", en: "Pity", v: [-5, 14, -5, 14, 0.22, 0.22, -0.15, 0, 0.9, 0, 0.35, 0] },
  longing: { bn: "আকুলতা", en: "Longing", v: [-4, 11, -4, 11, 0.35, 0.35, 0.05, 0, 0.9, 0, 0.4, 0] },
  nostalgia: { bn: "স্মৃতিকাতরতা", en: "Nostalgia", v: [-3, 8, -3, 8, 0.38, 0.38, 0.2, 0, 0.95, 0.1, 0.4, 0] },
  determination: { bn: "দৃঢ়সংকল্প", en: "Determination", v: [3, -9, 3, -9, 0.2, 0.2, -0.02, 0, 0.82, 0, 0.2, 0] },
  boredom: { bn: "একঘেয়েমি", en: "Boredom", v: [2, 3, 2, 3, 0.45, 0.45, -0.12, 0, 0.9, 0, 0.1, 0] },
  curiosity: { bn: "কৌতূহল", en: "Curiosity", v: [-8, 2, -5, -2, 0.02, 0.05, 0.1, 0.15, 0.92, 0, 0.25, 0.05] },
  envy: { bn: "ঈর্ষা", en: "Envy", v: [1, -6, 0, -4, 0.35, 0.3, -0.2, 0.3, 0.85, 0, 0.2, 0] },
  tenderness: { bn: "কোমলতা", en: "Tenderness", v: [-4, 10, -4, 10, 0.32, 0.32, 0.4, 0, 0.95, 0.3, 0.5, 0] },
  resignation: { bn: "হাল ছেড়ে দেওয়া", en: "Resignation", v: [0, 8, 0, 8, 0.42, 0.42, -0.2, 0, 0.9, 0, 0.15, 0] },
  hope: { bn: "আশা", en: "Hope", v: [-8, 8, -8, 8, 0.1, 0.1, 0.25, 0, 0.95, 0, 0.35, 0] },
  startled: { bn: "চমকে ওঠা", en: "Startled", v: [-16, 2, -16, 2, -0.15, -0.15, -0.05, 0, 0.8, 0, 0.25, 0.6] },
  "polite-refusal": { bn: "ভদ্র অস্বীকার", en: "Polite refusal", v: [-2, 4, -2, 4, 0.15, 0.15, 0.2, 0, 0.9, 0, 0.2, 0] },
  bargaining: { bn: "দরদাম", en: "Bargaining face", v: [-3, -5, 0, 4, 0.25, 0.18, 0.08, 0.35, 0.9, 0, 0.15, 0] },
  smugness: { bn: "আত্মতুষ্টি", en: "Smugness", v: [-3, -3, -1, -6, 0.38, 0.34, 0.4, 0.45, 1, 0.2, 0.2, 0] },
  sleepy: { bn: "ঘুম-ঘুম", en: "Sleepy", v: [1, 7, 1, 7, 0.7, 0.7, -0.02, 0, 0.9, 0, 0.2, 0] },
  pain: { bn: "ব্যথা", en: "Pain", v: [3, 14, 3, 14, 0.55, 0.55, -0.55, 0, 0.8, 0.3, 0.2, 0.15] },
  "reluctant-agreement": { bn: "অনিচ্ছায় সম্মতি", en: "Reluctant agreement", v: [1, 5, 0, 4, 0.3, 0.3, 0.15, -0.2, 0.9, 0, 0.15, 0] },
  protective: { bn: "রক্ষণশীল দৃষ্টি", en: "Protective", v: [2, -7, 2, -7, 0.14, 0.14, 0.05, 0, 0.88, 0, 0.25, 0] },
  mischief: { bn: "দুষ্টুমি", en: "Mischief", v: [-6, -6, -3, 6, 0.28, 0.2, 0.6, 0.5, 1.05, 0.4, 0.4, 0] },
  admiration: { bn: "প্রশংসা", en: "Admiration", v: [-8, 5, -8, 5, 0.05, 0.05, 0.45, 0, 1, 0.2, 0.4, 0.1] },
  dread: { bn: "ভয়ের আশঙ্কা", en: "Dread", v: [-9, 14, -9, 14, 0.0, 0.0, -0.45, 0, 0.82, 0, 0.1, 0.1] },
  "polite-confusion": { bn: "ভদ্র বিভ্রান্তি", en: "Polite confusion", v: [-7, 6, -2, -2, 0.1, 0.15, 0.1, 0.2, 0.95, 0, 0.25, 0] },
  "stifled-laugh": { bn: "হাসি চেপে রাখা", en: "Stifled laugh", v: [-4, 5, -4, 5, 0.42, 0.42, 0.35, 0.1, 0.8, 0.7, 0.5, 0] },
  insulted: { bn: "অপমানিত", en: "Insulted", v: [4, -14, 4, -14, 0.25, 0.25, -0.45, 0.1, 0.8, 0, 0.4, 0] },
  "calm-resolve": { bn: "শান্ত দৃঢ়তা", en: "Calm resolve", v: [0, -3, 0, -3, 0.2, 0.2, 0.08, 0, 0.92, 0, 0.2, 0] },
  yearning: { bn: "আকাঙ্ক্ষা", en: "Yearning", v: [-6, 10, -6, 10, 0.2, 0.2, 0.1, 0, 0.92, 0, 0.5, 0] },
  alarm: { bn: "সতর্কতা", en: "Alarm", v: [-12, -2, -12, -2, -0.1, -0.1, -0.15, 0, 0.84, 0, 0.2, 0.3] },
  gratitude: { bn: "কৃতজ্ঞতা", en: "Gratitude", v: [-4, 9, -4, 9, 0.3, 0.3, 0.5, 0, 1, 0.4, 0.5, 0] },
  "wry-smile": { bn: "বাঁকা হাসি", en: "Wry smile", v: [-3, -3, 0, 4, 0.3, 0.25, 0.3, 0.6, 0.95, 0.1, 0.2, 0] },
  heartache: { bn: "বুকভাঙা কষ্ট", en: "Heartache", v: [-7, 19, -7, 19, 0.35, 0.35, -0.55, 0, 0.88, 0.1, 0.4, 0.05] },
  exhaustion: { bn: "অবসন্নতা", en: "Exhaustion", v: [2, 11, 2, 11, 0.62, 0.62, -0.18, 0, 0.9, 0, 0.1, 0.05] },
};
const IDX = { ly: 0, la: 1, ry: 2, ra: 3, lidL: 4, lidR: 5, smile: 6, skew: 7, mouthW: 8, cheek: 9, blush: 10, o: 11 };
const toFace = (v: FV): Face => ({ browLy: v[0], browLa: v[1], browRy: v[2], browRa: v[3], lidL: v[4], lidR: v[5], smile: v[6], skew: v[7], mouthW: v[8], cheek: v[9], blush: v[10], o: v[11] });
const N = FACES.neutral;
const nv: FV = [N.browLy, N.browLa, N.browRy, N.browRa, N.lidL, N.lidR, N.smile, N.skew, N.mouthW, N.cheek, N.blush, N.o];
const SCALE: FV = [16, 18, 16, 18, 0.45, 0.45, 1, 0.4, 0.2, 1, 1, 1];
const vdist = (a: FV, b: FV) => Math.sqrt(a.reduce((s, x, i) => s + ((x - b[i]) / SCALE[i]) ** 2, 0));
const clampV = (v: FV): FV => [v[0], v[1], v[2], v[3], Math.max(-0.2, Math.min(0.8, v[4])), Math.max(-0.2, Math.min(0.8, v[5])), Math.max(-1, Math.min(1, v[6])), Math.max(-0.7, Math.min(0.7, v[7])), Math.max(0.7, Math.min(1.3, v[8])), Math.max(0, Math.min(1, v[9])), Math.max(0, Math.min(1, v[10])), Math.max(0, Math.min(1, v[11]))];
type Var = { id: string; bn: string; en: string; f: (v: FV) => FV };
const mix = (v: FV, k: number): FV => v.map((x, i) => nv[i] + (x - nv[i]) * k) as FV;
const VARS: Var[] = [
  { id: "subtle", bn: "হালকা", en: "subtle", f: (v) => mix(v, 0.5) },
  { id: "full", bn: "স্পষ্ট", en: "clear", f: (v) => mix(v, 1) },
  { id: "strong", bn: "তীব্র", en: "strong", f: (v) => mix(v, 1.35) },
  { id: "masked-smile", bn: "হাসি দিয়ে ঢাকা", en: "masked by a smile", f: (v) => { const w = [...mix(v, 0.85)] as FV; w[6] = Math.max(w[6], 0.45); w[8] = 1.12; w[9] = 0; return w; } },
  { id: "asym-left", bn: "বাঁ দিকে বেশি", en: "stronger on left", f: (v) => { const w = [...v] as FV; w[1] *= 1.6; w[0] -= 3; w[3] *= 0.4; w[2] += 1; w[7] = -0.3; return mix(w, 0.9); } },
  { id: "asym-right", bn: "ডান দিকে বেশি", en: "stronger on right", f: (v) => { const w = [...v] as FV; w[3] *= 1.6; w[2] -= 3; w[1] *= 0.4; w[0] += 1; w[7] = 0.3; return mix(w, 0.9); } },
  { id: "lids-down", bn: "চোখ নামানো", en: "eyes lowered", f: (v) => { const w = mix(v, 0.9); w[4] += 0.28; w[5] += 0.28; return w; } },
  { id: "wide-eyed", bn: "চোখ বড়", en: "eyes wide", f: (v) => { const w = mix(v, 0.9); w[4] -= 0.22; w[5] -= 0.22; w[0] -= 3; w[2] -= 3; return w; } },
  { id: "tight-mouth", bn: "ঠোঁট চেপে", en: "lips compressed", f: (v) => { const w = mix(v, 0.9); w[8] = 0.74; w[6] = Math.min(w[6], -0.05); w[11] = 0; return w; } },
  { id: "blushing", bn: "লালচে গাল", en: "blushing", f: (v) => { const w = mix(v, 0.9); w[10] = 0.95; w[9] = Math.max(w[9], 0.15); return w; } },
];
export interface ExprRec { id: string; key: string; base: string; variant: string; bn: string; en: string; face: Face }
export function buildExpressions(minDist = 0.085): ExprRec[] {
  const cands: { id: string; base: string; variant: string; bn: string; en: string; v: FV }[] = [];
  for (const [bid, b] of Object.entries(BASE)) for (const va of VARS) cands.push({ id: `${bid}.${va.id}`, base: bid, variant: va.id, bn: `${b.bn} (${va.bn})`, en: `${b.en} — ${va.en}`, v: clampV(va.f(b.v)) });
  const kept: typeof cands = [];
  for (const c of cands) if (kept.every((k) => vdist(k.v, c.v) >= minDist)) kept.push(c);
  return kept.map((c) => ({ id: c.id, key: `x:${c.id}`, base: c.base, variant: c.variant, bn: c.bn, en: c.en, face: toFace(c.v) }));
}
export const EXPRESSIONS: ExprRec[] = buildExpressions();
for (const e of EXPRESSIONS) (FACES as Record<string, Face>)[e.key] = e.face;
void IDX;
