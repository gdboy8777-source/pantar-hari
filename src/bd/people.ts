import type { CharSpec } from "../engine/types";
import { rng } from "../engine/math";

type R = ReturnType<typeof rng>;
export interface BdArch { label: string; tags: string[]; age: CharSpec["age"]; gender: "m" | "f"; gen: (r: R) => Partial<CharSpec>; group: string }

const SKIN = ["#f0cca6", "#e6bd92", "#d8a678", "#c68e5f", "#b07a4d", "#9a6a43", "#82563a"];
const HAIR = ["#1d1520", "#2b1d33", "#33241f", "#3d2b22"];
const GREY = ["#a39ca6", "#b9b4bd", "#8f8a95", "#d8d4da"];
const PAL = {
  shirt: ["#7f9a55", "#3b6ea5", "#c9573b", "#e3a83b", "#2f7f7a", "#8e5aa8", "#4a5d8f", "#5a8f5a", "#c46a3a"],
  check: ["#4a6b8a", "#8a4a3a", "#5a7a4a", "#7a5a8a", "#a8683a"],
  white: ["#f1ece0", "#e8e2d2", "#dfe8f2", "#e9e1d3", "#d9d2c0"],
  faded: ["#c9c2b0", "#b8b0a0", "#9fb6c8", "#b8c4b0", "#d9c9a8"],
  panj: ["#f4efe4", "#cfe0d4", "#d9e0ec", "#e6d6c0", "#bcd0c8", "#2f4a6f", "#3a5a4a"],
  pant: ["#2e3a4f", "#3a3a3f", "#4a3b32", "#2f4a5a", "#51423a"],
  lungi: ["#3b5b8c", "#2e6b57", "#7a3d4d", "#5b4a8c", "#8a5a2c", "#2f4f6f", "#a14f3b"],
  saree: ["#a14f63", "#d9503f", "#2f7f7a", "#e3a83b", "#6a4c93", "#2e7d5b", "#c0396b", "#ce7b2d", "#3b6ea5"],
  sareeQ: ["#9aa8b5", "#b7a58f", "#a39ca6", "#c8bfae", "#8fa39a", "#b5a0a8"],
  sareeCotton: ["#e8e2d2", "#d9d2c0", "#c9d6e0", "#e6d6c0"],
  kameez: ["#d9708a", "#3b8f8a", "#e3a83b", "#8e5aa8", "#c9573b", "#4a78b8", "#6aa56a", "#e58a5a"],
  gam: ["#d9503f", "#b5423a", "#c4583a", "#3b6ea5"],
  frock: ["#e58aa8", "#f0c84a", "#6ab0d9", "#a8d86a", "#d98ae0"],
  school: ["#f1ece0"],
  bright: ["#c0396b", "#d9503f", "#e3a83b", "#2f7f7a"],
};
const pick = <T,>(r: R, a: readonly T[]) => r.pick(a);
const skinD = (r: R) => r.pick(SKIN.slice(3));
const skinA = (r: R) => r.pick(SKIN);
const B = ["slim", "mid", "stocky"] as const;

type O = Partial<{
  skin: "d" | "a"; build: readonly CharSpec["build"][]; scale: [number, number]; hair: readonly CharSpec["hair"][]; hc: "dark" | "grey"; beard: readonly CharSpec["beard"][];
  glasses: number; wrinkles: boolean; outfit: CharSpec["outfit"]; top: readonly string[]; bottom: readonly string[]; accent: readonly string[]; foot: readonly CharSpec["footwear"][]; gam: number; bag: boolean; ribbon: boolean;
}>;
const mk = (group: string, label: string, tags: string[], age: CharSpec["age"], gender: "m" | "f", o: O): BdArch => ({
  group, label, tags, age, gender,
  gen: (r) => ({
    skin: o.skin === "d" ? skinD(r) : skinA(r),
    build: pick(r, o.build ?? B),
    scale: r.range(o.scale?.[0] ?? 0.97, o.scale?.[1] ?? 1.03),
    hair: pick(r, o.hair ?? ["short"]),
    hairColor: o.hc === "grey" ? pick(r, GREY) : pick(r, HAIR),
    beard: pick(r, o.beard ?? ["none"]),
    beardColor: o.hc === "grey" ? pick(r, GREY) : "#2b1d33",
    glasses: r.chance(o.glasses ?? 0),
    wrinkles: o.wrinkles ?? age === "elder",
    outfit: o.outfit ?? "shirt-pant",
    top: pick(r, o.top ?? PAL.shirt),
    bottom: pick(r, o.bottom ?? PAL.pant),
    accent: pick(r, o.accent ?? PAL.gam),
    footwear: pick(r, o.foot ?? ["sandal"]),
    gamchha: r.chance(o.gam ?? 0),
    backpack: !!o.bag,
    ribbon: o.ribbon ? pick(r, ["#d9503f", "#e3a83b", "#3b6ea5", "#d9708a"]) : undefined,
  }),
});

const M_ = "m" as const, F_ = "f" as const;
export const BD_ARCHS: Record<string, BdArch> = {
  // ── rural & farming
  "bd-farmer-old": mk("rural", "বৃদ্ধ কৃষক", ["customer", "worker", "male", "elder", "passerby", "passenger"], "elder", M_, { skin: "d", build: ["slim"], scale: [0.9, 0.95], hair: ["bald", "crop"], hc: "grey", beard: ["stubble", "beard"], outfit: "lungi-genji", top: PAL.faded, bottom: PAL.lungi, foot: ["barefoot"], gam: 0.8 }),
  "bd-farmer-young": mk("rural", "তরুণ চাষি", ["customer", "worker", "male", "passerby", "passenger"], "adult", M_, { skin: "d", build: ["slim", "mid"], hair: ["gamchha-head", "short"], beard: ["none", "moustache"], outfit: "lungi-genji", top: PAL.white, bottom: PAL.lungi, foot: ["barefoot", "sandal"] }),
  "bd-paddy-woman": mk("rural", "ধান-কাটা নারী", ["customer", "worker", "female", "passerby"], "adult", F_, { skin: "d", build: ["slim", "mid"], hair: ["ghomta", "bun"], outfit: "saree", top: PAL.sareeQ, bottom: PAL.sareeQ, accent: PAL.saree, foot: ["barefoot"] }),
  "bd-fisherman": mk("rural", "জেলে", ["boatman", "male", "worker", "customer", "passerby"], "adult", M_, { skin: "d", build: ["slim", "mid"], hair: ["gamchha-head"], beard: ["stubble", "moustache"], outfit: "lungi-genji", top: PAL.faded, bottom: PAL.lungi, foot: ["barefoot"] }),
  "bd-boat-old": mk("rural", "বুড়ো মাঝি", ["boatman", "male", "worker", "elder"], "elder", M_, { skin: "d", build: ["slim"], scale: [0.9, 0.95], hair: ["tupi", "bald"], hc: "grey", beard: ["beard", "stubble"], outfit: "lungi-shirt", top: PAL.faded, bottom: PAL.lungi, foot: ["barefoot"], gam: 0.7 }),
  "bd-cowherd-boy": mk("rural", "রাখাল বালক", ["customer", "worker", "male", "child", "passerby"], "child", M_, { skin: "d", build: ["slim"], scale: [0.62, 0.68], hair: ["crop"], outfit: "lungi-shirt", top: PAL.shirt, bottom: PAL.lungi, foot: ["barefoot"] }),
  "bd-village-mother": mk("rural", "গৃহিণী মা", ["family", "female", "passerby", "customer"], "adult", F_, { build: ["mid", "slim"], hair: ["braid", "bun"], outfit: "saree", top: PAL.saree, bottom: PAL.saree, accent: PAL.saree, foot: ["sandal", "barefoot"] }),
  "bd-village-aunt": mk("rural", "খালা-চাচি", ["family", "female", "passerby", "customer", "neighbour"], "adult", F_, { build: ["stocky", "mid"], scale: [0.96, 1.0], hair: ["bun", "ghomta"], glasses: 0.2, outfit: "saree", top: PAL.sareeCotton, bottom: PAL.sareeCotton, accent: PAL.bright, foot: ["sandal"] }),
  "bd-village-head": mk("rural", "গ্রামের মাতব্বর", ["elder", "male", "passerby", "customer", "neighbour"], "elder", M_, { build: ["stocky", "mid"], scale: [0.97, 1.02], hair: ["tupi"], hc: "grey", beard: ["beard", "moustache"], glasses: 0.6, wrinkles: true, outfit: "panjabi", top: PAL.panj, bottom: PAL.white, foot: ["sandal", "shoes"] }),
  "bd-imam": mk("religion", "ইমাম সাহেব", ["elder", "male", "passerby", "religious"], "adult", M_, { build: ["mid"], hair: ["tupi"], beard: ["beard"], glasses: 0.3, outfit: "panjabi", top: ["#f4efe4", "#e6e0d0", "#cfe0d4"], bottom: ["#f4efe4"], foot: ["sandal"] }),
  "bd-madrasa-boy": mk("religion", "মাদ্রাসার ছাত্র", ["male", "child", "passerby", "student"], "child", M_, { build: ["slim"], scale: [0.66, 0.72], hair: ["tupi"], outfit: "panjabi", top: PAL.panj, bottom: ["#f4efe4"], foot: ["sandal"] }),
  "bd-hajji": mk("religion", "হাজি সাহেব", ["elder", "male", "passerby", "customer", "religious"], "elder", M_, { build: ["stocky"], scale: [0.98, 1.02], hair: ["tupi"], hc: "grey", beard: ["beard"], glasses: 0.5, wrinkles: true, outfit: "panjabi", top: ["#f4efe4", "#e6e0d0"], bottom: ["#f4efe4"], foot: ["shoes", "sandal"] }),
  "bd-muazzin": mk("religion", "মুয়াজ্জিন", ["male", "passerby", "religious", "worker"], "adult", M_, { build: ["slim"], hair: ["tupi"], beard: ["moustache", "beard"], outfit: "panjabi", top: PAL.panj, bottom: ["#f4efe4", "#e8e2d2"] }),
  "bd-mosque-visitor": mk("religion", "মুসল্লি", ["male", "passerby", "customer", "religious"], "adult", M_, { build: B, hair: ["tupi", "short"], beard: ["beard", "moustache", "none"], outfit: "panjabi", top: PAL.panj, bottom: ["#f4efe4", "#3a3a3f"], foot: ["sandal"] }),
  // ── markets & trades
  "bd-fish-seller": mk("market", "মাছ-বিক্রেতা", ["seller", "male", "worker"], "adult", M_, { skin: "d", build: ["stocky"], hair: ["short", "gamchha-head"], beard: ["moustache", "stubble"], outfit: "lungi-genji", top: PAL.white, bottom: PAL.lungi, foot: ["barefoot"], gam: 0.7 }),
  "bd-fish-cutter": mk("market", "মাছ-কাটুনি", ["seller", "male", "worker"], "adult", M_, { skin: "d", build: ["slim", "mid"], hair: ["gamchha-head"], beard: ["stubble"], outfit: "lungi-genji", top: PAL.faded, bottom: PAL.lungi, foot: ["barefoot"] }),
  "bd-veg-woman": mk("market", "সবজি-বিক্রেত্রী", ["seller", "female", "worker"], "adult", F_, { skin: "d", build: ["mid", "stocky"], hair: ["bun", "ghomta"], outfit: "saree", top: PAL.sareeQ, bottom: PAL.sareeQ, accent: PAL.saree, foot: ["sandal", "barefoot"] }),
  "bd-grocer": mk("market", "মুদি দোকানি", ["seller", "male"], "adult", M_, { build: ["mid", "stocky"], hair: ["short", "bald"], beard: ["moustache", "none"], glasses: 0.4, outfit: "lungi-shirt", top: PAL.check, bottom: PAL.lungi, foot: ["sandal"] }),
  "bd-poultry-seller": mk("market", "মুরগি-ব্যাপারী", ["seller", "male", "worker"], "adult", M_, { build: ["stocky"], hair: ["short"], beard: ["moustache", "beard"], outfit: "lungi-genji", top: PAL.white, bottom: PAL.lungi, foot: ["sandal"] }),
  "bd-fruit-elder": mk("market", "বৃদ্ধ ফল-বিক্রেতা", ["seller", "male", "elder"], "elder", M_, { skin: "d", build: ["slim"], scale: [0.9, 0.95], hair: ["tupi", "bald"], hc: "grey", beard: ["beard"], glasses: 0.4, outfit: "lungi-shirt", top: PAL.faded, bottom: PAL.lungi }),
  "bd-sweet-maker": mk("market", "মিষ্টিওয়ালা", ["seller", "male"], "adult", M_, { build: ["stocky"], scale: [0.99, 1.04], hair: ["bald", "crop"], beard: ["moustache"], outfit: "lungi-genji", top: PAL.white, bottom: ["#f4efe4", "#e8e2d2"], foot: ["sandal"] }),
  "bd-tea-boy": mk("market", "চায়ের ছোকরা", ["seller", "male", "worker", "teen"], "teen", M_, { skin: "d", build: ["slim"], scale: [0.82, 0.88], hair: ["crop", "short"], outfit: "tshirt-pant", top: PAL.shirt, bottom: PAL.pant, foot: ["sandal", "barefoot"] }),
  "bd-tea-elder": mk("market", "প্রবীণ চা-ওয়ালা", ["seller", "male", "elder"], "elder", M_, { build: ["mid"], scale: [0.93, 0.98], hair: ["bald", "tupi"], hc: "grey", beard: ["moustache", "stubble"], glasses: 0.5, wrinkles: true, outfit: "lungi-shirt", top: PAL.check, bottom: PAL.lungi }),
  "bd-cloth-merchant": mk("market", "কাপড় ব্যবসায়ী", ["seller", "male"], "adult", M_, { build: ["mid", "stocky"], hair: ["short"], beard: ["none", "moustache"], glasses: 0.4, outfit: "shirt-pant", top: PAL.white, bottom: PAL.pant, foot: ["shoes"] }),
  "bd-tailor": mk("trade", "দর্জি", ["seller", "male", "worker"], "adult", M_, { build: ["slim"], hair: ["short", "bald"], beard: ["moustache", "none"], glasses: 0.9, outfit: "shirt-pant", top: PAL.check, bottom: PAL.pant }),
  "bd-pharmacist": mk("trade", "ওষুধের দোকানি", ["seller", "male"], "adult", M_, { build: ["mid"], hair: ["short"], beard: ["none", "moustache"], glasses: 0.6, outfit: "shirt-pant", top: PAL.white, bottom: PAL.pant, foot: ["shoes"] }),
  "bd-mechanic": mk("trade", "মিস্ত্রি", ["worker", "male", "passerby", "customer"], "adult", M_, { skin: "d", build: ["stocky", "mid"], hair: ["short"], beard: ["stubble", "moustache"], outfit: "tshirt-pant", top: ["#6a6f78", "#4a5260", "#8a4a3a", "#3b6ea5"], bottom: ["#2e3a4f", "#3a3a3f"], accent: PAL.gam, gam: 0.6 }),
  "bd-carpenter": mk("trade", "কাঠমিস্ত্রি", ["worker", "male", "passerby", "customer"], "adult", M_, { skin: "d", build: ["mid"], hair: ["short", "gamchha-head"], beard: ["moustache"], outfit: "lungi-genji", top: PAL.faded, bottom: PAL.lungi, foot: ["barefoot", "sandal"] }),
  "bd-day-labourer": mk("trade", "দিনমজুর", ["worker", "male", "passerby", "customer", "passenger"], "adult", M_, { skin: "d", build: ["slim", "mid"], hair: ["gamchha-head", "short"], beard: ["stubble", "moustache"], outfit: "lungi-genji", top: PAL.faded, bottom: PAL.lungi, foot: ["barefoot"], gam: 0.8 }),
  "bd-porter": mk("trade", "কুলি", ["worker", "male", "passerby"], "adult", M_, { skin: "d", build: ["slim"], hair: ["gamchha-head"], beard: ["stubble"], outfit: "lungi-genji", top: ["#b8b0a0", "#d9d2c0"], bottom: PAL.lungi, foot: ["barefoot"] }),
  "bd-cobbler": mk("trade", "মুচি", ["seller", "male", "worker", "elder"], "elder", M_, { skin: "d", build: ["slim"], scale: [0.9, 0.94], hair: ["bald"], hc: "grey", beard: ["stubble"], glasses: 0.7, outfit: "lungi-shirt", top: PAL.faded, bottom: PAL.lungi, foot: ["barefoot"] }),
  "bd-barber": mk("trade", "নাপিত", ["seller", "male", "worker"], "adult", M_, { build: ["mid"], hair: ["short"], beard: ["moustache", "none"], outfit: "shirt-pant", top: PAL.white, bottom: PAL.pant, foot: ["sandal"] }),
  // ── transport
  "bd-rickshaw-young": mk("transport", "তরুণ রিকশাচালক", ["rickshaw", "customer", "worker", "male", "passerby"], "adult", M_, { skin: "d", build: ["slim"], hair: ["gamchha-head", "short"], beard: ["none", "stubble"], outfit: "lungi-shirt", top: PAL.shirt, bottom: PAL.lungi, foot: ["sandal"], gam: 0.7 }),
  "bd-rickshaw-old": mk("transport", "প্রবীণ রিকশাচালক", ["rickshaw", "customer", "worker", "male", "elder", "passerby"], "elder", M_, { skin: "d", build: ["slim"], scale: [0.92, 0.96], hair: ["gamchha-head", "bald"], hc: "grey", beard: ["stubble", "beard"], wrinkles: true, outfit: "lungi-genji", top: PAL.faded, bottom: PAL.lungi, foot: ["sandal", "barefoot"] }),
  "bd-van-puller": mk("transport", "ভ্যানচালক", ["worker", "male", "customer", "passerby"], "adult", M_, { skin: "d", build: ["mid", "slim"], hair: ["short"], beard: ["moustache", "stubble"], outfit: "lungi-shirt", top: PAL.check, bottom: PAL.lungi, foot: ["sandal"], gam: 0.6 }),
  "bd-bus-driver": mk("transport", "বাসচালক", ["worker", "male", "passerby", "driver"], "adult", M_, { build: ["stocky"], hair: ["short"], beard: ["moustache"], glasses: 0.2, outfit: "shirt-pant", top: PAL.check, bottom: PAL.pant, foot: ["shoes", "sandal"] }),
  "bd-bus-helper": mk("transport", "বাসের হেলপার", ["worker", "male", "passerby", "teen"], "teen", M_, { skin: "d", build: ["slim"], scale: [0.88, 0.94], hair: ["short", "crop"], outfit: "tshirt-pant", top: PAL.shirt, bottom: PAL.pant, foot: ["sandal"] }),
  "bd-cng-driver": mk("transport", "সিএনজি-চালক", ["worker", "male", "passerby", "driver"], "adult", M_, { build: ["mid", "stocky"], hair: ["short"], beard: ["moustache", "stubble"], outfit: "tshirt-pant", top: ["#3b8f5a", "#4a5260", "#8a8f98"], bottom: PAL.pant, foot: ["sandal", "shoes"] }),
  "bd-ferry-hand": mk("transport", "ফেরি-কর্মী", ["worker", "male", "passerby", "boatman"], "adult", M_, { skin: "d", build: ["mid"], hair: ["short"], beard: ["stubble"], outfit: "tshirt-pant", top: ["#d98a3a", "#e3a83b", "#3b6ea5"], bottom: PAL.pant, foot: ["shoes", "sandal"] }),
  // ── education / health / office
  "bd-teacher-f": mk("edu", "শিক্ষিকা", ["female", "passerby", "customer", "teacher"], "adult", F_, { build: ["mid", "slim"], hair: ["bun", "braid"], glasses: 0.5, outfit: "saree", top: PAL.sareeCotton, bottom: PAL.sareeQ, accent: PAL.saree, foot: ["sandal", "shoes"] }),
  "bd-teacher-m": mk("edu", "শিক্ষক", ["male", "passerby", "customer", "teacher"], "adult", M_, { build: ["slim", "mid"], hair: ["short"], beard: ["moustache", "none"], glasses: 0.7, outfit: "shirt-pant", top: PAL.check, bottom: PAL.pant, foot: ["shoes"] }),
  "bd-schoolboy": mk("edu", "স্কুলছাত্র", ["male", "child", "student", "passerby"], "child", M_, { skin: "a", build: ["slim", "mid"], scale: [0.66, 0.74], hair: ["crop", "short"], outfit: "uniform-boy", top: ["#f1ece0"], bottom: ["#3a4a6a", "#2e3a4f"], foot: ["shoes", "sandal"], bag: true }),
  "bd-schoolgirl": mk("edu", "স্কুলছাত্রী", ["female", "child", "student", "passerby"], "child", F_, { build: ["slim"], scale: [0.64, 0.72], hair: ["braid", "twin"], outfit: "uniform-girl", top: ["#f1ece0", "#dfe8f2"], bottom: ["#3a4a6a", "#2f4a5a"], foot: ["shoes", "sandal"], bag: true, ribbon: true }),
  "bd-college-girl": mk("edu", "কলেজছাত্রী", ["female", "student", "passerby", "customer"], "teen", F_, { build: ["slim"], scale: [0.92, 0.97], hair: ["hijab", "long", "braid"], outfit: "salwar", top: PAL.kameez, bottom: ["#f2ece0", "#3b4a6b"], accent: PAL.kameez, foot: ["shoes", "sandal"], bag: true }),
  "bd-college-boy": mk("edu", "কলেজছাত্র", ["male", "student", "passerby", "customer"], "teen", M_, { build: ["slim", "mid"], scale: [0.93, 0.98], hair: ["short", "crop"], beard: ["none", "stubble"], glasses: 0.3, outfit: "tshirt-pant", top: PAL.shirt, bottom: PAL.pant, foot: ["shoes"], bag: true }),
  "bd-health-worker": mk("health", "স্বাস্থ্যকর্মী", ["female", "passerby", "customer"], "adult", F_, { build: ["mid"], hair: ["hijab", "bun"], outfit: "salwar", top: ["#f1ece0", "#cfe0d4"], bottom: ["#f2ece0"], accent: ["#3b8f8a"], foot: ["shoes"] }),
  "bd-doctor": mk("health", "ডাক্তার", ["male", "passerby", "customer"], "adult", M_, { build: ["mid"], hair: ["short"], beard: ["none", "moustache"], glasses: 0.6, outfit: "shirt-pant", top: PAL.white, bottom: PAL.pant, foot: ["shoes"] }),
  "bd-clerk": mk("office", "অফিসের কেরানি", ["male", "passerby", "customer", "office"], "adult", M_, { build: ["slim", "mid"], hair: ["short"], beard: ["moustache", "none"], glasses: 0.5, outfit: "shirt-pant", top: PAL.white.concat(PAL.check), bottom: PAL.pant, foot: ["shoes"], bag: true }),
  "bd-garments-worker": mk("office", "গার্মেন্টস কর্মী", ["female", "worker", "passerby", "customer"], "adult", F_, { skin: "a", build: ["slim"], hair: ["braid", "bun"], outfit: "salwar", top: PAL.kameez, bottom: ["#f2ece0", "#3b4a6b"], accent: PAL.kameez, foot: ["sandal"] }),
  "bd-city-woman": mk("office", "শহুরে কর্মজীবী নারী", ["female", "passerby", "customer", "office"], "adult", F_, { build: ["slim", "mid"], hair: ["long", "bun"], glasses: 0.3, outfit: "salwar", top: PAL.kameez, bottom: ["#3b4a6b", "#2e3a4f"], accent: PAL.kameez, foot: ["shoes"], bag: true }),
  "bd-shop-woman": mk("market", "দোকানি নারী", ["seller", "female"], "adult", F_, { build: ["mid", "stocky"], hair: ["bun"], glasses: 0.2, outfit: "saree", top: PAL.saree, bottom: PAL.saree, accent: PAL.bright, foot: ["sandal"] }),
  // ── wedding, community, family
  "bd-bride": mk("wedding", "কনে", ["female", "passerby", "family"], "adult", F_, { build: ["slim"], hair: ["ghomta"], outfit: "saree", top: ["#c0396b", "#d9503f"], bottom: ["#c0396b", "#d9503f"], accent: ["#e3a83b"], foot: ["sandal"] }),
  "bd-groom": mk("wedding", "বর", ["male", "passerby", "family"], "adult", M_, { build: ["mid"], hair: ["short"], beard: ["moustache", "none"], outfit: "panjabi", top: ["#e3d2a0", "#d9c07a", "#f4efe4"], bottom: ["#f4efe4"], foot: ["shoes"] }),
  "bd-caterer": mk("wedding", "বাবুর্চি", ["worker", "male", "seller"], "adult", M_, { build: ["stocky"], hair: ["bald", "short"], beard: ["moustache"], outfit: "lungi-genji", top: PAL.white, bottom: PAL.lungi, foot: ["sandal"], gam: 0.8 }),
  "bd-musician": mk("wedding", "ঢুলি/বাদক", ["male", "worker", "passerby"], "adult", M_, { skin: "d", build: ["mid"], hair: ["short"], beard: ["moustache"], outfit: "panjabi", top: ["#d9503f", "#e3a83b", "#2f7f7a"], bottom: ["#f4efe4"], foot: ["barefoot", "sandal"] }),
  "bd-decorator": mk("wedding", "সাজসজ্জা-কর্মী", ["male", "worker", "passerby"], "adult", M_, { build: ["slim", "mid"], hair: ["short"], outfit: "tshirt-pant", top: PAL.shirt, bottom: PAL.pant, foot: ["sandal"] }),
  "bd-guest-woman": mk("wedding", "বিয়েবাড়ির অতিথি নারী", ["female", "passerby", "family", "customer"], "adult", F_, { build: B, hair: ["bun", "braid", "long"], glasses: 0.2, outfit: "saree", top: PAL.saree, bottom: PAL.saree, accent: PAL.bright, foot: ["sandal", "shoes"] }),
  "bd-guest-man": mk("wedding", "বিয়েবাড়ির অতিথি", ["male", "passerby", "family", "customer"], "adult", M_, { build: B, hair: ["short", "tupi"], beard: ["moustache", "beard", "none"], glasses: 0.3, outfit: "panjabi", top: PAL.panj, bottom: ["#f4efe4", "#2e3a4f"], foot: ["shoes", "sandal"] }),
  "bd-toddler": mk("family", "খুদে শিশু", ["child", "passerby", "family"], "child", F_, { build: ["mid"], scale: [0.5, 0.56], hair: ["twin", "crop"], outfit: "frock", top: PAL.frock, bottom: PAL.frock, foot: ["barefoot"] }),
  "bd-elder-woman": mk("family", "বৃদ্ধা নানি", ["family", "elder", "female", "passerby"], "elder", F_, { build: ["slim"], scale: [0.88, 0.92], hair: ["ghomta", "bun"], hc: "grey", glasses: 0.8, wrinkles: true, outfit: "saree", top: PAL.sareeCotton, bottom: PAL.sareeCotton, accent: ["#a14f63", "#5b7a9c"], foot: ["barefoot", "sandal"] }),
  "bd-teen-cricketer": mk("family", "ক্রিকেট-পাগল কিশোর", ["male", "teen", "passerby", "customer"], "teen", M_, { build: ["slim", "mid"], scale: [0.86, 0.94], hair: ["short", "crop"], outfit: "tshirt-pant", top: ["#4f8a4a", "#d9503f", "#3b6ea5", "#e3a83b"], bottom: PAL.pant, foot: ["sandal", "barefoot"] }),
  "bd-teen-girl": mk("family", "কিশোরী", ["female", "teen", "passerby", "customer"], "teen", F_, { build: ["slim"], scale: [0.84, 0.92], hair: ["braid", "long", "twin"], outfit: "frock", top: PAL.frock, bottom: PAL.frock, foot: ["sandal"], ribbon: true }),
  "bd-hawker": mk("market", "ফেরিওয়ালা", ["seller", "male", "worker", "passerby"], "adult", M_, { skin: "d", build: ["slim"], hair: ["short"], beard: ["stubble", "moustache"], outfit: "tshirt-pant", top: PAL.shirt, bottom: PAL.pant, foot: ["sandal"], gam: 0.6 }),
  "bd-widow-neighbour": mk("family", "প্রতিবেশী বিধবা", ["female", "elder", "neighbour", "passerby", "family"], "adult", F_, { build: ["slim"], hair: ["ghomta"], outfit: "saree", top: ["#f1ece0", "#e8e2d2"], bottom: ["#f1ece0"], accent: ["#c9c2b0"], foot: ["barefoot", "sandal"] }),
  "bd-college-teacher-old": mk("edu", "প্রবীণ অধ্যাপক", ["male", "elder", "teacher", "passerby"], "elder", M_, { build: ["slim"], scale: [0.92, 0.97], hair: ["bald", "short"], hc: "grey", beard: ["beard", "moustache"], glasses: 1, wrinkles: true, outfit: "panjabi", top: PAL.panj, bottom: ["#f4efe4"], foot: ["shoes"] }),
};

export const BD_ARCH_IDS = Object.keys(BD_ARCHS);

/** deterministic presets: 2–3 authored "looks" per archetype (seed chosen so that the visual signature is unique) */
export interface Preset { id: string; arch: string; seed: number; sig: string }
export const PRESETS: Preset[] = (() => {
  const out: Preset[] = [];
  const seen = new Set<string>();
  for (const id of BD_ARCH_IDS) {
    const a = BD_ARCHS[id];
    let made = 0;
    for (let seed = 11; seed < 400 && made < 3; seed += 7) {
      const g = a.gen(rng(seed * 977));
      const sig = [id, g.hair, g.beard, g.build, g.top, g.bottom, g.skin, g.glasses, g.footwear].join("|");
      if (seen.has(sig)) continue;
      // require a visibly different look from earlier presets of the same archetype (skin band or garment colour or build)
      const prev = out.filter((p) => p.arch === id);
      const clash = prev.some((p) => { const o = a.gen(rng(p.seed * 977)); return o.top === g.top || o.skin === g.skin; });
      if (clash) continue;
      seen.add(sig);
      out.push({ id: `${id}#${made + 1}`, arch: id, seed, sig });
      made++;
    }
  }
  return out;
})();
