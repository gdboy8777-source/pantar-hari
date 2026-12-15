import type { Action, Emotion, Story } from "../engine/types";

/**
 * REMOTE-CALL STORIES (true multi-location). Each person has a `loc`: the caller is in the story's primary scene,
 * the receiver in `locations.home`. They are compiled into separate world timelines on ONE master clock and drawn by
 * the unified renderer as two independent panels (own scene, props, light, weather, camera).
 */
type X = { emo?: Emotion };
const say = (who: string, to: string, text: string, x: X = {}): Action => ({ t: "say", who, to, text, ...x });
const nar = (text: string, dur?: number): Action => ({ t: "narrate", text, dur });
const act = (who: string, kind: import("../bd/acts").ActKind, dur?: number): Action => ({ t: "act", who, kind, dur });
const wait = (frames: number): Action => ({ t: "wait", frames });
// same frame budget the compiler uses for a spoken line (+ the 8+8 frame lead/tail), so phone-call acting spans the whole talk
const lineFrames = (text: string) => Math.max(28, Math.ceil([...text].length * 2.15) + 10) + 16;
const talk = (lines: [string, string, string, Emotion?][]): { dur: number; beats: Action[] } => ({
  dur: lines.reduce((n, l) => n + lineFrames(l[2]), 0) + 24,
  beats: lines.map(([w, to, text, emo]) => say(w, to, text, emo ? { emo } : {})),
});
/** a complete, believable call: caller checks phone + dials → receiver's phone rings, they check and answer → both hold the phone to the ear while the lines are spoken on the shared clock */
const callBeats = (a: string, b: string, lines: [string, string, string, Emotion?][]): Action[] => {
  const t = talk(lines);
  return [
    { t: "par", actions: [act(a, "phone-check", 84), act(b, "phone-check", 96)] },
    wait(6),
    { t: "par", actions: [act(a, "phone-call", t.dur + 20), act(b, "phone-call", t.dur + 20), { t: "seq", actions: [wait(10), ...t.beats] }] },
  ];
};

export const CALL_STORIES: Story[] = [
  {
    key: "bd-bus-call",
    title: "বাস স্ট্যান্ড ↔ গ্রামের বাড়ি: ফোনকল",
    en: "Remote call: bus stand ↔ village home (two real locations)",
    scene: "bus-stand:noon",
    locations: { home: { scene: "homestead:noon", label: "Village home", bn: "গ্রামের বাড়ি" } },
    logline: "ছেলে দুপুরের বাস স্ট্যান্ডে, মা গ্রামের বাড়ির বারান্দায় — দুই আলাদা জায়গা, দুটি আলাদা দৃশ্য, একই ঘড়িতে। পূর্ণ-পর্দা → স্প্লিট → মায়ের পর্দা → ফিরে আসা।",
    roles: [
      { id: "traveller", pool: ["bd-college-boy", "bd-clerk"], spot: "bench-L" },
      { id: "mother", pool: ["bd-village-mother", "bd-village-aunt"], spot: "veranda", loc: "home" },
    ],
    beats: [
      nar("দুপুরের রোদ। কুমিল্লার বাস ছাড়তে আরও আধ ঘণ্টা বাকি।"),
      { t: "call", a: "traveller", b: "mother", layout: "vertical", beats: callBeats("traveller", "mother", [
        ["traveller", "mother", "মা, আমি স্ট্যান্ডে পৌঁছে গেছি। রাতের মধ্যেই বাড়ি পৌঁছাব।", "happy"],
        ["mother", "traveller", "সাবধানে আসিস, বাবা। রাস্তায় কিছু খেয়ে নিস।", "worried"],
        ["traveller", "mother", "চিন্তা কোরো না মা। তুমি ভাত খেয়েছ তো?", "happy"],
        ["mother", "traveller", "তুই এলে একসাথেই খাব। আল্লাহ হাফেজ।", "happy"],
      ]) },
      { t: "view", loc: "home" },
      nar("ফোন রেখে মা উঠানের দিকে তাকালেন — ছেলের জন্য ভাত বসাতে হবে।"),
      wait(40),
      { t: "view", loc: "main" },
      nar("দূরত্ব যত বড়ই হোক, একটা ফোনকলই যথেষ্ট।"),
      wait(30),
    ],
  },
  {
    key: "bd-call-rain-night",
    title: "বৃষ্টির বিকেলের স্ট্যান্ড ↔ বৃষ্টির রাতের ঘর",
    en: "Remote call: different weather & light per panel",
    scene: "bus-stand:rain",
    locations: { home: { scene: "rainy-home", label: "Rainy night, tin-shed home", bn: "বৃষ্টির রাতের ঘর" } },
    logline: "একদিকে বাইরে বৃষ্টি-ভেজা বাস স্ট্যান্ড, অন্যদিকে হারিকেন-আলোর ঘর — প্রতিটি প্যানেল নিজের আবহাওয়া, আলো ও রং ধরে রাখে।",
    roles: [
      { id: "son", pool: ["bd-college-boy", "bd-clerk"], spot: "bench-L" },
      { id: "mother", pool: ["bd-village-mother", "bd-village-aunt"], spot: "cot-edge", loc: "home" },
    ],
    beats: [
      nar("বাইরে অঝোর বৃষ্টি। বাস আজ দেরিতে ছাড়বে।"),
      { t: "call", a: "son", b: "mother", layout: "vertical", beats: callBeats("son", "mother", [
        ["son", "mother", "মা, বৃষ্টির জন্য বাস দেরি করছে। আসতে রাত হবে।", "worried"],
        ["mother", "son", "ঘরে হারিকেন জ্বালিয়ে রেখেছি। ভিজিস না যেন, বাবা।", "worried"],
        ["son", "mother", "আমি শেডের নিচেই আছি মা। চিন্তা কোরো না।", "happy"],
      ]) },
      wait(30),
    ],
  },
  {
    key: "bd-call-layouts",
    title: "ফোনকলের তিন বিন্যাস: ওপর-নিচ, কোণাকুণি, কোণার জানালা",
    en: "Remote call layouts: horizontal · diagonal · picture-in-picture",
    scene: "fish-market:morning",
    locations: { ghat: { scene: "pond-ghat:morning", label: "Pond ghat", bn: "পুকুরঘাট" } },
    logline: "একই দুই মানুষ, তিনটি কল — প্রতিটি আলাদা প্যানেল-বিন্যাসে; দুই প্রান্তের দৃশ্য কখনো মেশে না।",
    roles: [
      { id: "trader", pool: ["bd-clerk", "bd-farmer-young"], spot: "stall-2" },
      { id: "daughter", pool: ["bd-college-girl"], spot: "step", loc: "ghat" },
    ],
    beats: [
      nar("সকালে মাছের আড়তে ব্যস্ততা; ওদিকে পুকুরঘাটে মেয়ে।"),
      { t: "call", a: "trader", b: "daughter", layout: "horizontal", beats: callBeats("trader", "daughter", [["trader", "daughter", "আজ ইলিশ উঠেছে রে, মা! বিকেলে ভাজা খাবি?", "joy"], ["daughter", "trader", "হ্যাঁ বাবা, বেশি করে এনো।", "happy"]]) },
      wait(20),
      { t: "call", a: "trader", b: "daughter", layout: "diagonal", beats: callBeats("trader", "daughter", [["trader", "daughter", "পুকুরে স্নান করে ঘরে যাস, দেরি করিস না।", "neutral"], ["daughter", "trader", "আচ্ছা বাবা, এখনই যাচ্ছি।", "happy"]]) },
      wait(20),
      { t: "call", a: "trader", b: "daughter", layout: "pip", beats: callBeats("trader", "daughter", [["daughter", "trader", "বাবা, আজ রেজাল্ট দিয়েছে — আমি পাস করেছি!", "joy"], ["trader", "daughter", "আলহামদুলিল্লাহ! আজ মিষ্টি আনব।", "joy"]]) },
      wait(30),
    ],
  },
  {
    key: "bd-split-same-place",
    title: "একই উঠানে দুজন — স্প্লিট (একই জায়গা)",
    en: "Same-location split (retained): two crops of ONE world",
    scene: "homestead:noon",
    logline: "দুজন একই উঠানে আছে; স্প্লিট শটে একই দৃশ্যের দুটি ক্রপ — ইচ্ছাকৃতভাবে একই পৃথিবী।",
    roles: [
      { id: "sister", pool: ["bd-college-girl", "bd-village-aunt"], spot: "veranda" },
      { id: "brother", pool: ["bd-college-boy", "bd-farmer-young"], spot: "gate" },
    ],
    beats: [
      nar("একই উঠানের দুই প্রান্তে ভাই-বোন।"),
      { t: "shot", kind: "split", dur: 330, who: "sister", to: "brother", z: 1.5 },
      say("sister", "brother", "ভাইয়া, দাঁড়িয়ে আছিস কেন? ভেতরে আয়, ভাত বাড়ছি।", { emo: "happy" }),
      say("brother", "sister", "আসছি রে, গেটটা একটু ঠিক করে নিই।", { emo: "happy" }),
      say("sister", "brother", "তাড়াতাড়ি কর, ভাত ঠান্ডা হয়ে যাবে।", { emo: "neutral" }),
      wait(30),
    ],
  },
];
