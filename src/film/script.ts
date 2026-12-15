import { A, N, S, R, W, seq, emo, react, look, walk, enter, sit, lie, cam, shot, fish, vehicle, eat, pause, type Chapter } from "./dsl";

/**
 * পান্তার হাঁড়ি — AmaGolpo.  One Chapter = one location/time on the master narration clock.
 * Every narrated sentence (N) and every quoted line (S) is paired with the physical evidence of what it says.
 * Cast continuity: the same role id + archetype always rebuilds the same face/outfit (seeded), across chapters.
 */
const AMMA = "bd-village-mother";
const AMMA_OLD = "bd-elder-woman";
const ABBA = "bd-van-puller";

export const CHAPTERS: Chapter[] = [
  // ───────────── 1. PROLOGUE — the lie, told every night ─────────────
  {
    key: "c01-lie", title: "রোজ রাইতের কথা", scene: "film:kitchen-night",
    look: "Warm lamp-lit kitchen. Amma serves but her own plate is never there. Slow push-in; the lie is shown, not explained.",
    roles: [R("amma", AMMA, "s4"), R("parulK", "bd-schoolgirl", "piri", { props: ["plate"] }), R("sohel", "bd-schoolboy", "bench", { props: ["plate"] }), R("fuli", "bd-toddler", "s2", { props: ["plate"] })],
    beats: [
      N("আমার আম্মা জীবনে মাত্র একটা মিথ্যা কইছিলো।", cam("push-in-wide", "amma"), A("amma", "x:serve-rice.khunti-ladle.calm"), eat("sohel")),
      N("রোজ রাইতে কইতো। বিশ বছর ধইরা কইছে।", eat("parulK"), eat("fuli"), look("amma", "parulK", 80)),
      S("amma", ["parulK", "sohel", "fuli"], "আমি খাইছি রে। তোরা খা।", "happy", "open", A("amma", "x:serve-rice.khunti-ladle.calm", 0.9)),
      N("আমি সেইটা বিশ্বাস করছি। সবচেয়ে বেশি বিশ্বাস করছি আমি।", emo("parulK", "happy"), eat("parulK"), shot("push-in", "parulK", 120)),
      N("কারণ বিশ্বাস করলে আমার পেট ভরতো।", eat("parulK", 0.9), react("sohel", "nod", 24)),
      N("সেই কথায় পরে আসি। আগে হাঁড়িটার কথা কই।", shot("insert", "amma", 150), A("amma", "stir-pot")),
    ],
  },

  // ───────────── 2. THE HOUSE ON THE CHAR ─────────────
  {
    key: "c02-char", title: "চরের বাড়ি", scene: "film:char-morning",
    look: "MONEY SHOT — wide crane-down over the char homestead at sunrise, then drop to the family.",
    roles: [R("amma", AMMA, "s4"), R("abba", ABBA, "s2"), R("sohel", "bd-schoolboy", "s1", { hidden: true }), R("parulK", "bd-schoolgirl", "s3", { hidden: true }), R("fuli", "bd-toddler", "s5", { hidden: true })],
    beats: [
      pause(24),
      N("গল্পটা আমার বিয়ার পরের না।", shot("crane-down", undefined, 170), A("amma", "x:sweep-yard.calm")),
      N("গল্পটা শুরু হইছিলো আমাগো চরের বাড়িতে, একটা মাটির হাঁড়ি আর একটা টিনের মগ দিয়া।", shot("insert", "amma", 200), A("amma", "x:stir-curry.khunti-ladle.calm")),
      N("আব্বা ভ্যানগাড়ি চালাইতো।", vehicle("veh-van-gari-01", "s3", 900), A("abba", "x:repair-bicycle.bicycle.calm", 1)),
      N("দিনে কোনোদিন চাইরশো টাকা, কোনোদিন কিছুই না।", seq(A("abba", "count-notes", 0.55), emo("abba", "worried"), A("abba", "scratch-head", 0.35))),
      N("আমরা তিন ভাইবোন। ভাইয়া সোহেল, আমি পারুল, আর ছোট ফুলি।", cam("two-shot-wide", "sohel", "parulK"), enter("sohel", "left", "s1"), seq(W(0.3), enter("parulK", "left", "s3")), seq(W(0.55), enter("fuli", "right", "s5"))),
      N("চাল তখন কেজি পঞ্চাশ টাকার ওপরে।", emo("amma", "worried"), A("amma", "x:sieve-rice.rice-sieve.calm"), look("abba", "amma", 60)),
    ],
  },

  // ───────────── 3. FOUR MUGS ─────────────
  {
    key: "c03-mugs", title: "চাইর মগ", scene: "env:rural-kitchen:1",
    look: "Locked tripod, same composition will be echoed in the finale. Four scoops counted on screen.",
    roles: [R("amma", AMMA, "s3"), R("parulK", "bd-schoolgirl", "piri")],
    beats: [
      pause(10),
      N("আম্মা চাল মাপতো একটা টিনের মগে। আমি ছোটবেলায় পাশে বইসা বইসা দেখতাম।", cam("two-shot-medium", "amma", "parulK"), A("amma", "x:serve-rice.khunti-ladle.calm", 0.8), look("parulK", "amma", 140)),
      N("এক মগ। দুই মগ। তিন মগ। চাইর মগ।", shot("insert", "amma", 190), seq(A("amma", "x:serve-rice.khunti-ladle.calm", 0.25), A("amma", "x:serve-rice.khunti-ladle.calm", 0.25), A("amma", "x:serve-rice.khunti-ladle.calm", 0.25), A("amma", "x:serve-rice.khunti-ladle.calm", 0.25))),
      N("চাইর মগ ধুইয়া হাঁড়িতে দিতো।", A("amma", "x:wash-dishes.aluminium-pot.calm")),
      N("আমরা পাঁচজন। মগ চাইর।", shot("push-in", "parulK", 100), emo("parulK", "suspicious"), look("parulK", "amma", 80)),
      N("আমি ভাবতাম, আম্মা তো লেখাপড়া জানে না, গুনতে ভুল করে।", A("parulK", "scratch-head"), emo("parulK", "worried")),
      N("একদিন কইলামও,", emo("parulK", "nervous")),
      S("parulK", "amma", "আম্মা, তুমি একটা মগ কম নিছো।", "worried", "count"),
      N("আম্মা হাইসা কইলো,", emo("amma", "happy"), react("amma", "laugh", 30)),
      S("amma", "parulK", "আমার পেট ছোট রে মা। আমার ভাগ লাগে না।", "happy", "chest", A("amma", "comfort-touch", 0.8, { at: "parulK" })),
      N("আমিও হাসছিলাম। আম্মাও হাসছিলো।", emo("parulK", "laugh"), emo("amma", "laugh"), react("parulK", "laugh", 40)),
    ],
  },

  // ───────────── 4. DINNER — Amma's plate is empty ─────────────
  {
    key: "c04-dinner", title: "রাইতের খাওয়া", scene: "film:room-night",
    look: "Overhead-feeling two-row staging; the one empty place (Amma's) is kept in frame in every shot.",
    roles: [R("amma", AMMA, "s4"), R("abba", ABBA, "piri", { props: ["plate"] }), R("sohel", "bd-schoolboy", "bench", { props: ["plate"] }), R("parulK", "bd-schoolgirl", "bed-edge", { props: ["plate"] }), R("fuli", "bd-toddler", "s2", { props: ["plate"] })],
    beats: [
      pause(8),
      N("রাইতে আম্মা সবাইরে পিঁড়িতে বসাইতো।", cam("pull-out-wide", "amma"), A("amma", "x:serve-rice.khunti-ladle.calm")),
      N("আব্বারে আগে, তারপর সোহেলরে, তারপর আমারে আর ফুলিরে।", seq(A("amma", "x:serve-rice.khunti-ladle.calm", 0.3, { at: "abba" }), A("amma", "x:serve-rice.khunti-ladle.calm", 0.25, { at: "sohel" }), A("amma", "x:serve-rice.khunti-ladle.calm", 0.25, { at: "parulK" }), A("amma", "x:serve-rice.khunti-ladle.calm", 0.2, { at: "fuli" }))),
      N("মাছ বলতে টেংরা মাছ।", fish("tengra", "s3", 900, { scale: 0.9 }), shot("insert", "abba", 100)),
      N("আব্বার পাতে বড় টুকরা, আমাগো পাতে ছোট।", eat("abba"), eat("parulK"), shot("over-shoulder", "abba", 150, { to: "parulK" })),
      N("আম্মার পাতে কিছু থাকতো না, কারণ আম্মা কইতো,", shot("push-in", "amma", 190), emo("amma", "tired"), look("amma", "fuli", 120)),
      S("amma", ["abba", "sohel", "parulK", "fuli"], "আমি রান্ধতে রান্ধতে খাইছি রে। তোরা খা।", "happy", "open"),
      N("কোনোদিন কাঁটা আইলে আম্মা কাঁটা চুইষা চুইষা কইতো,", shot("insert", "amma", 230), A("amma", "eat-fish", 1, {})),
      S("amma", ["parulK", "fuli"], "কাঁটার স্বাদই আসল।", "forced-smile", "chest"),
    ],
  },

  // ───────────── 5. MONSOON ─────────────
  {
    key: "c05-monsoon", title: "বর্ষার সপ্তাহ", scene: "film:rain-yard",
    look: "Rain-grey grade, the van parked and idle; hunger is a quiet sound.",
    roles: [R("amma", AMMA, "s3"), R("abba", ABBA, "bench"), R("parulK", "bd-schoolgirl", "piri")],
    beats: [
      pause(8),
      N("বর্ষাকালে ভ্যান চলতো না। রাস্তায় কাদা, কাজ নাই।", cam("pull-out-wide", "abba"), vehicle("veh-van-gari-01", "s5", 1200), react("abba", "sigh", 60), emo("abba", "tired")),
      N("সেই সপ্তাহগুলায় আম্মা চাল আরও কম ধুইতো।", shot("insert", "amma", 160), A("amma", "x:sieve-rice.rice-sieve.tired")),
      N("হাঁড়িতে ভাত কম, ফ্যান বেশি।", A("amma", "x:stir-curry.khunti-ladle.tired"), shot("push-in", "amma", 120)),
      N("আমি নালিশ করতাম,", emo("parulK", "sad"), walk("parulK", { near: "amma", gap: 150 })),
      S("parulK", "amma", "আম্মা, ক্ষিধা লাগে।", "sad", "chest"),
      N("আম্মা কইতো,", emo("amma", "tired"), look("amma", "parulK", 50)),
      S("amma", "parulK", "ক্ষিধা তো বাঁইচা থাকার চিহ্ন রে মা। যার ক্ষিধা লাগে, সে বাঁচবো।", "tired", "open", A("amma", "comfort-touch", 0.9, { at: "parulK" })),
    ],
  },

  // ───────────── 6. THE LAST LADLE ─────────────
  {
    key: "c06-ladle", title: "শেষ এক হাতা", scene: "env:rural-kitchen:2",
    look: "A small crime in close detail: Parul eats from the bottom of the pot while Amma's back is turned — then Amma turns.",
    roles: [R("amma", AMMA, "s4"), R("parulK", "bd-schoolgirl", "s2")],
    beats: [
      pause(6),
      N("আমার তখন বয়স তেরো। একদিন হাঁড়ির তলায় শেষ এক হাতা ভাত পইড়া আছিলো।", cam("push-in-slow-reveal", "parulK"), A("amma", "x:wash-dishes.aluminium-pot.calm"), look("parulK", "amma", 100)),
      N("আমি সেইটা তুইলা খাইয়া ফেললাম।", shot("insert", "parulK", 150), A("parulK", "eat-rice")),
      N("আম্মা ঘুইরা দেখলো। কিছু কইলো না। খালি হাসলো। কইলো,", look("amma", "parulK", 100), emo("amma", "forced-smile"), emo("parulK", "embarrassed")),
      S("amma", "parulK", "পেট ভরা মানুষ দেখলেই আমার পেট ভরে।", "happy", "chest", A("amma", "comfort-touch", 0.7, { at: "parulK" })),
      N("আমি তখন বুঝি নাই, অন্যের পেট ভরা দেখলে কারো নিজের পেট ভরে না।", shot("push-in", "amma", 230, { z: 1.5, z2: 2.0 }), emo("amma", "tired")),
    ],
  },

  // ───────────── 7. BEFORE FAJR — children asleep ─────────────
  {
    key: "c07-asleep", title: "ফজরের আগে", scene: "film:room-dawn",
    look: "MONEY SHOT — blue pre-dawn, the whole sleeping house, azan in the air.",
    roles: [R("parulK", "bd-schoolgirl", "bed-edge")],
    beats: [
      pause(6),
      N("আর ফজরের আজানের পর, সবাই যখন ঘুমে,", seq(sit("parulK", "bed-edge"), lie("parulK", "bed-edge")), shot("crane-down", undefined, 230)),
    ],
  },
  {
    key: "c08-panta", title: "ভোরের পান্তা", scene: "film:kitchen-dawn",
    look: "Amma alone on the floor corner in the half-dark. Insert on salt + green chilli. Quiet, no music swell.",
    roles: [R("amma", AMMA, "piri", { props: ["plate"] }), R("parulK", "bd-schoolgirl", "s2", { hidden: true })],
    beats: [
      pause(6),
      N("আম্মা রান্নাঘরের এক কোণে বইসা হাঁড়ির তলার পান্তা খাইতো।", cam("push-in-medium", "amma"), eat("amma")),
      N("একটু লবণ, একটা কাঁচা মরিচ।", shot("insert", "amma", 120), eat("amma")),
      N("আমরা ভাবতাম, আম্মা পান্তা ভালোবাসে।", enter("parulK", "left", "s2"), emo("parulK", "happy"), look("parulK", "amma", 100)),
      N("আম্মাও তাই কইতো,", emo("amma", "happy"), look("amma", "parulK", 40)),
      S("amma", "parulK", "পান্তার মতো জিনিস নাই রে। পেট ঠান্ডা থাকে।", "happy", "chest", eat("amma", 0.6)),
      N("সেইদিন আমি জানতাম না, ওই হাঁড়ির তলায় আসলে কী আছিলো।", shot("push-in", "amma", 230, { z: 1.6, z2: 2.2 }), emo("amma", "tired")),
    ],
  },

  // ───────────── 8. CLASS NINE — shame is born ─────────────
  {
    key: "c09-school", title: "ক্লাস নাইন", scene: "env:village-school:1",
    look: "Parul in the foreground, tiny and apart; other girls bright and loud behind her.",
    roles: [R("parulT", "bd-teen-girl", "s2"), R("g1", "bd-schoolgirl", "s4", { props: ["plate"] }), R("g2", "bd-schoolgirl", "s5", { props: ["plate"] })],
    beats: [
      pause(6),
      N("আমি যখন ক্লাস নাইনে উঠলাম, আমার মাথায় একটা কথা ঢুকলো।", shot("push-in", "parulT", 170), A("parulT", "x:read-book-page.book-stack.calm")),
      N("আমি গরিব না। আমি গরিব থাকতে চাই না।", emo("parulT", "restrained-anger"), react("parulT", "shake", 30)),
      N("স্কুলে মেয়েরা টিফিনে বিস্কুট আনতো, কেউ কেউ কেক।", cam("pan-wide", "g1", "g2"), eat("g1"), eat("g2"), look("parulT", "g1", 100)),
      N("আমি ঘরের কথা কাউরে কইতাম না। আমাগো ভাতের হিসাব, আমাগো পান্তা, কোনোটাই কেউ জানুক, আমি চাইতাম না।", emo("parulT", "nervous"), look("parulT", "g2", 60), react("parulT", "shake", 40), A("parulT", "x:hold-forehead-worry.calm", 0.7)),
    ],
  },
  {
    key: "c10-sleepless", title: "ঘুম না আসা রাত", scene: "film:room-night",
    look: "Handheld unease: the fear keeps her awake. Tilted, restless.",
    handheld: 0.45,
    roles: [R("parulT", "bd-teen-girl", "bed-edge")],
    beats: [
      pause(6),
      N("এই ভয়টা আমারে রাইতে ঘুমাইতে দিতো না।", shot("dutch", "parulT", 200), sit("parulT", "bed-edge"), emo("parulT", "worried"), A("parulT", "x:hold-forehead-worry.calm", 0.8)),
    ],
  },

  // ───────────── 9. EID — Mou arrives ─────────────
  {
    key: "c11-mou", title: "ঈদে মৌ", scene: "env:mud-house-yard:1",
    look: "Contrast of clothing and objects: new shoes, new dress, smartphone vs Parul's faded frock.",
    roles: [R("parulT", "bd-teen-girl", "s2"), R("mou", "bd-college-girl", "s5", { props: ["phone"], hidden: true })],
    beats: [
      pause(6),
      N("সেই ঈদে ঢাকা থিকা খালার মাইয়া মৌ আইলো আমাগো বাড়ি।", enter("mou", "right", "s4"), cam("track-wide", "mou"), emo("parulT", "surprised")),
      N("নতুন জুতা, নতুন জামা, হাতে স্মার্টফোন।", shot("reveal-up", "mou", 190), A("mou", "phone-check", 1), look("parulT", "mou", 90), emo("parulT", "shy")),
    ],
  },
  {
    key: "c12-night-mou", title: "মৌয়ের পাশে", scene: "film:room-night",
    look: "Two girls lying side by side; one asleep, one wide awake. Slow push-in on Parul's open eyes.",
    roles: [R("parulT", "bd-teen-girl", "bed-edge")],
    beats: [
      pause(6),
      N("আমি রাইতে তার পাশে শুইয়া সারারাত ভাবলাম, ও আমারে কী ভাবতাছে।", seq(sit("parulT", "bed-edge"), lie("parulT", "bed-edge")), shot("push-in", "parulT", 260, { z: 1.4, z2: 2.1 }), emo("parulT", "nervous")),
    ],
  },
  {
    key: "c13-mou-sees", title: "মৌ দেখে ফেললো", scene: "film:kitchen-dawn",
    look: "HANDHELD — the dreaded discovery. Mou in the doorway; Amma on the floor; Parul frozen behind. Close-up on each face.",
    handheld: 0.7,
    roles: [R("amma", AMMA, "piri", { props: ["plate"] }), R("mou", "bd-college-girl", "s4", { hidden: true }), R("parulT", "bd-teen-girl", "s2", { hidden: true })],
    beats: [
      pause(6),
      N("ভোরে মৌ উঠলো। রান্নাঘরের দিকে গেলো।", cam("track-medium", "mou", "amma"), enter("mou", "right", "s4"), eat("amma")),
      N("দেখে, কোণে মাটিতে বইসা আম্মা পান্তা খাইতাছে। লবণ আর কাঁচা মরিচ দিয়া।", shot("over-shoulder", "mou", 200, { to: "amma" }), eat("amma"), emo("mou", "surprised")),
      N("মৌ আমার কানে কানে কইলো,", enter("parulT", "left", "s2"), emo("parulT", "nervous"), shot("dutch", "parulT", 130)),
      S("mou", "parulT", "তোর আম্মা এখনো পান্তা খায়? আমাগো বাসায় এইগুলা কেউ খায় না।", "surprised", "talk"),
      N("মৌ হাসলো না। খারাপ কিছুও কইলো না। খালি একটু অবাক হইলো।", emo("mou", "surprised"), react("mou", "tilt", 50), shot("push-in", "mou", 200)),
      N("কিন্তু ওই অবাক হওয়াটাই আমার বুকে কাঁটার মতো লাগলো।", shot("insert", "parulT", 190, { z: 1.7, z2: 2.4 }), emo("parulT", "embarrassed"), A("parulT", "x:hold-forehead-worry.calm", 0.6)),
    ],
  },

  // ───────────── 10. THE SENTENCE THAT HURT ─────────────
  {
    key: "c14-bye", title: "বিকেলের উঠান", scene: "film:yard-evening", handheld: 0.4,
    look: "Golden evening. Mou leaves; the yard empties; the confrontation is staged in the long shadows.",
    roles: [R("amma", AMMA, "s5", { props: ["basket"] }), R("parulT", "bd-teen-girl", "s3"), R("mou", "bd-college-girl", "s2", { props: ["bag"] })],
    beats: [
      pause(6),
      N("বিকালে মৌ চইলা গেলো।", cam("track-wide", "mou"), A("mou", "x:wave-goodbye.calm"), react("amma", "nod", 40)),
      N("আমি উঠানে আম্মারে একা পাইয়া কইলাম,", seq(W(0.3), walk("parulT", { near: "amma", gap: 240 })), shot("two-shot", "parulT", 140, { to: "amma" })),
      S("parulT", "amma", "আম্মা, তুমি রোজ পান্তাই খাও ক্যান? লোকে কী কয়? আমার লজ্জা লাগে।", "restrained-anger", "point"),
      N("আম্মা হাতের কুলা নামাইয়া রাখলো।", A("amma", "x:winnow-grain.rice-sieve.calm", 1)),
      N("আমার মুখের দিকে চাইলো। অনেকক্ষণ।", shot("push-in", "amma", 260, { z: 1.7, z2: 2.3 }), look("amma", "parulT", 200), emo("amma", "sad")),
      N("তারপর কইলো,", emo("amma", "tired")),
      S("amma", "parulT", "ঠিক কইছস মা।", "sad", "rest"),
      N("আর কিছু কইলো না।", shot("pull-out", "amma", 200), emo("parulT", "shy"), react("amma", "sigh", 50)),
    ],
  },
  {
    key: "c15-gone", title: "আম্মা নাই", scene: "film:kitchen-dawn", handheld: 0.35,
    look: "The pot is there; Amma is not. Parul pleased — dramatic irony the audience feels as dread.",
    roles: [R("parulT", "bd-teen-girl", "s2")],
    beats: [
      pause(6),
      N("পরদিন ভোরে আমি উইঠা দেখি, হাঁড়ি আছে, আম্মা নাই।", walk("parulT", "s3"), shot("pan", "parulT", 200), look("parulT", "s5", 120)),
      N("তার পরদিনও না।", shot("insert", "parulT", 120), react("parulT", "tilt", 40)),
      N("আমি খুশি হইলাম। ভাবলাম, আম্মা আমার কথা শুনছে।", emo("parulT", "relieved"), react("parulT", "nod", 40)),
    ],
  },
  {
    key: "c16-dark", title: "অন্ধকারে", scene: "film:night-yard", handheld: 0.3,
    look: "MONEY SHOT — silhouette. Amma alone far from the house in the dark, eating her panta where nobody can see.",
    roles: [R("amma", AMMA, "s5", { props: ["plate"] })],
    beats: [
      pause(6),
      N("ভোরে আম্মা তাইলে কই যাইতো, এই প্রশ্নটা আমি সেইদিন করি নাই।", cam("pull-out-wide", "amma"), sit("amma", "bench"), seq(W(0.4), eat("amma", 0.6))),
    ],
  },

  // ───────────── 11. YEARS PASS ─────────────
  {
    key: "c17-years", title: "বছর গেলো", scene: "env:wedding-courtyard:1",
    look: "Time-lapse by life events: exams, Sohel's garage, Fuli's wedding, Parul's wedding.",
    roles: [R("bride", "bd-bride", "s3"), R("groom", "bd-groom", "s4"), R("parul", "bd-city-woman", "s2"), R("anis", "bd-garments-worker", "s5")],
    beats: [
      pause(6),
      N("বছর গেলো। আমি এসএসসি দিলাম, এইচএসসি দিলাম।", cam("pan-wide", "parul"), A("parul", "x:write-on-slate.slate-board.calm")),
      N("সোহেল ভাইয়া ঢাকায় এক গ্যারেজে ঢুকলো।", cam("insert-medium", "parul"), A("anis", "x:repair-bicycle.bicycle.calm")),
      N("ফুলির বিয়া হইলো।", cam("two-shot-wide", "bride", "groom"), A("bride", "x:fix-saree-pallu.calm", 0.5), A("groom", "x:greet-salam.calm", 0.4)),
      N("আমারও বিয়া হইলো আনিসের লগে। আনিস গাজীপুরের এক গার্মেন্টসে কাজ করে।", shot("two-shot", "parul", 220, { to: "anis" }), A("parul", "x:fix-saree-pallu.calm", 0.5), A("anis", "x:hand-over-goods.plastic-crate.calm", 0.9)),
    ],
  },
  {
    key: "c18-abba", title: "আব্বা চলে গেলেন", scene: "film:yard-evening",
    look: "Restrained grief: the van under a tarp, Abba's gamchha on the line, Amma alone.",
    roles: [R("amma", AMMA_OLD, "s3")],
    beats: [
      pause(6),
      N("আব্বা গেলো আমার বিয়ার তিন বছর পর। এরপর আম্মা একা।", vehicle("veh-van-gari-01", "s5", 1200, { scale: 1 }), cam("pull-out-wide", "amma"), A("amma", "x:fold-clothes.gamchha-folded.tired"), emo("amma", "sad")),
    ],
  },
  {
    key: "c19-money", title: "টাকা পাঠানো", scene: "film:flat-evening",
    look: "Cross-cut with the village: money counted in the flat as if it settles everything.",
    roles: [R("parul", "bd-city-woman", "s3", { props: ["phone"] })],
    beats: [
      pause(6),
      N("ভাইয়া মাসে দুই হাজার টাকা পাঠাইতো, আমি পাঁচশো।", shot("insert", "parul", 200), A("parul", "count-notes")),
      N("আমরা ভাবতাম, টাকা পাঠাইলেই দায়িত্ব শেষ।", emo("parul", "relieved"), react("parul", "nod", 40), A("parul", "phone-check", 0.7)),
    ],
  },
  {
    key: "c20-door", title: "দরজায় আম্মা", scene: "env:mud-house-yard:2",
    look: "Amma, older and thinner, in the doorway. Parul in a city dress. Hand-washing is love in action.",
    roles: [R("amma", AMMA_OLD, "s4"), R("parul", "bd-city-woman", "s2", { props: ["bag"], hidden: true })],
    beats: [
      pause(6),
      N("আমি চইলা আইলাম শহরে। বছরে দুইবার বাড়ি যাইতাম।", cam("track-wide", "parul", "amma"), enter("parul", "left", "s2")),
      N("আম্মা দরজায় খাড়াইয়া থাকতো। আমারে দেইখাই কইতো,", shot("push-in", "amma", 190), emo("amma", "happy")),
      S("amma", "parul", "ভাত খাইছস? আগে হাত-মুখ ধো।", "happy", "beckon", A("amma", "x:wash-hands-water.steel-pitcher.elder-careful", 0.8)),
      N("আম্মার শাড়ি তখন ঢিলা হইয়া গেছে। গলার হাড় বাইর হইয়া গেছে।", shot("reveal-up", "amma", 240), look("parul", "amma", 100), emo("amma", "tired")),
      N("আমি কইতাম,", emo("parul", "worried")),
      S("parul", "amma", "আম্মা, তুমি রোগা হইছো।", "worried", "open"),
      N("আম্মা কইতো,", emo("amma", "forced-smile")),
      S("amma", "parul", "বয়স হইছে রে মা। বয়সে সবাই শুকায়।", "forced-smile", "shrug"),
    ],
  },
  {
    key: "c21-phone-city", title: "ফোনে — শহর", scene: "film:flat-night",
    look: "Cross-cut A: Parul in the city flat, relieved by a single sentence.",
    roles: [R("parul", "bd-city-woman", "s3", { props: ["phone"] })],
    beats: [
      pause(6),
      N("ফোনে জিগাইতাম,", A("parul", "phone-call", 0.9), shot("push-in", "parul", 120)),
      S("parul", "parul", "আম্মা, ভাত খাইছো?", "worried", undefined),
    ],
  },
  {
    key: "c22-phone-village", title: "ফোনে — গ্রাম", scene: "film:kitchen-night",
    look: "Cross-cut B: Amma beside the cold pot answering the lie.",
    roles: [R("amma", AMMA_OLD, "piri", { props: ["phone"] })],
    beats: [
      pause(6),
      N("আম্মা কইতো,", A("amma", "phone-call", 0.9)),
      S("amma", "amma", "খাইছি রে।", "forced-smile", undefined),
      N("আমি শান্তি পাইতাম। এই এক কথার ওপর ভর কইরা আমি নিশ্চিন্তে ঘুমাইতাম।", shot("pull-out", "amma", 280), emo("amma", "tired")),
    ],
  },

  // ───────────── 12. AMMA IN GAZIPUR ─────────────
  {
    key: "c23-gazipur", title: "গাজীপুরের ঘরে আম্মা", scene: "env:flat-interior:2",
    look: "The hilsa and the untouched plate. Amma lowers her eyes; Anis quietly notices.",
    roles: [R("amma", AMMA_OLD, "bed-edge", { props: ["plate"], hidden: false }), R("parul", "bd-city-woman", "s3"), R("anis", "bd-garments-worker", "s5")],
    beats: [
      pause(6),
      N("একবার আম্মা আমার গাজীপুরের ঘরে আইলো। এক রাইত থাকলো।", cam("pull-out-wide", "amma"), sit("amma", "bed-edge"), emo("amma", "shy")),
      N("আমি চাইরশো টাকার ইলিশ আনছিলাম। আম্মার পাতে বড় টুকরা দিলাম।", fish("ilish", "s4", 500, { scale: 0.8 }), shot("insert", "parul", 190), A("parul", "x:serve-rice.khunti-ladle.calm")),
      N("আম্মা দুই লোকমা ভাত খাইলো, কইলো,", eat("amma"), shot("push-in", "amma", 180)),
      S("amma", "parul", "মাছের ঘ্রাণেই আমার পেট ভইরা গেছে।", "forced-smile", "chest"),
      N("সকালে কইলো,", emo("amma", "neutral")),
      S("amma", "parul", "যাই রে মা, উঠানে ধান শুকাইতে দিছি।", "forced-smile", "wave"),
      N("আনিস পরে কইলো,", look("anis", "parul", 50)),
      S("anis", "parul", "তোমার আম্মা খুব কম খায়।", "worried", "rest"),
      N("আমি কইলাম,", emo("parul", "neutral")),
      S("parul", "anis", "আম্মার পেট ছোট। বয়সে এমনই হয়।", "neutral", "shrug"),
      N("আনিস আর কিছু কয় নাই। আনিস কম কথার মানুষ।", shot("push-in", "anis", 200), emo("anis", "worried")),
    ],
  },
  {
    key: "c24-tithi", title: "তিথি", scene: "env:flat-interior:3",
    look: "Warm, small, joyful beat before the storm.",
    roles: [R("parul", "bd-city-woman", "s3")],
    beats: [
      pause(6),
      N("আমার মাইয়া তিথি হইলো। আমি নিজে মা হইলাম।", A("parul", "x:hold-baby.calm"), emo("parul", "joy"), shot("push-in", "parul", 200)),
      N("তখনও আমি জানতাম না, আম্মা যে ভাষায় আমারে ভালোবাসছে, আমি সেই ভাষা এখনো শিখি নাই।", shot("pull-out", "parul", 300), emo("parul", "happy", )),
    ],
  },

  // ───────────── 13. ELEVEN DAYS — the mirror ─────────────
  {
    key: "c25-salary", title: "এগারো দিন", scene: "env:flat-interior:1",
    look: "The same composition as the four-mug scene (locked tripod, two-shot) — history repeating.",
    roles: [R("parul", "bd-city-woman", "s3"), R("tithi", "bd-toddler", "piri"), R("anis", "bd-garments-worker", "s5", { hidden: true })],
    beats: [
      pause(6),
      N("তিথির বয়স যখন পাঁচ, একবার আনিসের কারখানায় বেতন আটকাইয়া গেলো। এগারো দিন।", cam("push-in-medium", "parul"), emo("parul", "worried"), A("parul", "count-notes", 0.8)),
      N("ঘরে চাল আছিলো সামান্য। আমি হিসাব করলাম।", A("parul", "x:sieve-rice.rice-sieve.tired"), emo("parul", "worried"), shot("insert", "parul", 190)),
      N("আনিসের কাজ আছে, তারে খাইতে হইবো। তিথি ছোট, ওরে খাইতে হইবো।", look("parul", "tithi", 120), emo("parul", "nervous"), react("parul", "nod", 40)),
      N("আমি মগ নিলাম। দুই মগ চাল ধুইলাম।", cam("two-shot-medium", "parul", "tithi"), seq(A("parul", "x:serve-rice.khunti-ladle.tired", 0.45), A("parul", "x:serve-rice.khunti-ladle.tired", 0.45))),
      N("তিথি পাশে বইসা গুনতাছিলো। এক, দুই। তারপর কইলো,", look("tithi", "parul", 160), emo("tithi", "suspicious"), react("tithi", "tilt", 60)),
      S("tithi", "parul", "মা, তুমি একটা মগ কম নিছো।", "worried", "count"),
      N("আমার হাত থামলো।", shot("insert", "parul", 120, { z: 1.8, z2: 2.2 }), emo("parul", "surprised"), A("parul", "pull-hand-away", 0.8)),
      N("আমি কইলাম,", emo("parul", "forced-smile")),
      S("parul", "tithi", "আমার পেট ছোট রে মা। আমার ভাগ লাগে না।", "forced-smile", "chest"),
      N("কথাটা আমার মুখ থিকা বাইর হইলো, আমি টেরও পাই নাই। যেন কথাটা আগে থিকাই আমার ভিতরে বইসা আছিলো।", shot("push-in", "parul", 340, { z: 1.5, z2: 2.3 }), emo("parul", "disbelief")),
    ],
  },
  {
    key: "c26-darkpot", title: "অন্ধকার রান্নাঘর", scene: "film:kitchen-night",
    look: "HANDHELD (intentional): the night meal. Family eats lit; Parul slips into the dark kitchen and lifts the lid.",
    handheld: 0.5,
    roles: [R("parul", "bd-city-woman", "s4"), R("tithi", "bd-toddler", "piri", { props: ["plate"] }), R("anis", "bd-garments-worker", "bench", { props: ["plate"] })],
    beats: [
      pause(6),
      N("রাইতে তিথিরে ভাত খাওয়াইলাম।", A("parul", "x:feed-child.rice-morsel.calm"), eat("tithi")),
      N("তিথি জিগাইলো,", look("tithi", "parul", 50), emo("tithi", "worried")),
      S("tithi", "parul", "মা, তুমি খাইছো?", "worried", "open"),
      N("আমি কইলাম,", emo("parul", "forced-smile")),
      S("parul", "tithi", "রান্ধতে রান্ধতে খাইছি রে। তুই খা।", "forced-smile", "open"),
      N("তিথি খাইলো। আনিস খাইলো।", eat("tithi"), eat("anis"), shot("pan", "tithi", 140, { to: "anis" })),
      N("আমি অন্ধকার রান্নাঘরে গিয়া হাঁড়ির ঢাকনা তুললাম।", walk("parul", "s2"), shot("track", "parul", 200), emo("parul", "tired")),
      N("তলায় একটু ফ্যান, আর কয়েকটা ভাতের দানা লাইগা আছিলো। আমি লবণ দিলাম। চুমুক দিলাম।", shot("insert", "parul", 260), A("parul", "drink-water")),
    ],
  },

  // ───────────── 14. THE REALISATION ─────────────
  {
    key: "c27-remember", title: "সব একসাথে মনে পড়লো", scene: "film:kitchen-night",
    look: "HANDHELD + iris/dip cuts. Parul at the pot, the memory flashes arrive as the very same compositions seen earlier (mugs, bones, dawn).",
    handheld: 1.0,
    roles: [R("parul", "bd-city-woman", "s3"), R("ammaM", AMMA, "s4", { hidden: true })],
    beats: [
      pause(6),
      N("আর তখনই সব একসাথে মনে পড়লো।", shot("dip-white", "parul", 90), emo("parul", "surprised"), react("parul", "gasp", 30)),
      N("চাইর মগ, পাঁচজন। আম্মা গুনতে ভুল করতো না। ভুল করতাম আমি।", shot("iris-in", "parul", 220), emo("parul", "disbelief"), A("parul", "x:hold-forehead-worry.calm", 0.8)),
      N("কাঁটা চুইষা আম্মা কইতো, কাঁটার স্বাদই আসল।", enter("ammaM", "right", "s4"), shot("insert", "ammaM", 180), A("ammaM", "eat-fish", 1)),
      N("ফজরের পরের পান্তা।", shot("dutch", "parul", 90), emo("parul", "sad"), react("parul", "sigh", 40)),
      N("আর সেই ঈদের দিনটা। আমি কইছিলাম, আমার লজ্জা লাগে। আম্মা কইছিলো, ঠিক কইছস মা।", shot("push-in", "parul", 360, { z: 1.6, z2: 2.4 }), emo("parul", "sad"), look("parul", "ammaM", 200)),
      N("তারপর থিকা আম্মা পান্তাটাও আমার চোখের সামনে খায় নাই। আন্ধারে খাইছে। আমি খুশি হইছিলাম।", emo("parul", "sad", ), react("parul", "shake", 60), shot("dutch", "parul", 300)),
      N("আম্মা বিশ বছর ওই হাঁড়ির তলায় কাটাইছে। আর আমি ভাবছি, আম্মা পান্তা ভালোবাসে।", shot("push-in", "parul", 330, { z: 1.7, z2: 2.6 }), emo("parul", "sad")),
    ],
  },
  {
    key: "c28-floor", title: "মেঝেতে", scene: "film:kitchen-night",
    look: "Silent grief. Tripod, no music swell. She slides to the floor without a sound; Tithi asleep in the next room.",
    roles: [R("parul", "bd-city-woman", "s3"), R("anis", "bd-garments-worker", "s5", { hidden: true })],
    beats: [
      pause(12),
      N("আমি রান্নাঘরের মেঝেতে বইসা পড়লাম। শব্দ করি নাই। তিথি ঘুমাইতেছিলো।", sit("parul", "piri"), emo("parul", "sad"), shot("pull-out", "parul", 280), A("parul", "wipe-sweat", 0.4)),
      N("আনিস ঘুম ভাইঙা আইসা জিগাইলো,", enter("anis", "right", { near: "parul", gap: 200 }), emo("anis", "worried")),
      S("anis", "parul", "কী হইছে?", "worried", "open"),
      N("আমি কইলাম,", emo("parul", "sad"), look("parul", "anis", 40)),
      S("parul", "anis", "কিছু না।", "sad", "rest"),
      N("আম্মা জীবনে আমারে এই দুইটা কথাই শিখাইছিলো। কিছু না, আর খাইছি রে। আমি দুইটাই শিখছি।", shot("push-in", "parul", 380, { z: 1.7, z2: 2.4 }), emo("parul", "sad"), react("parul", "sigh", 60)),
    ],
  },
  {
    key: "c29-callnight", title: "সেই রাতের ফোন", scene: "film:flat-night",
    look: "Cross-cut. First Parul at the window, phone to her ear, her voice steady and her eyes not.",
    roles: [R("parul", "bd-city-woman", "s3", { props: ["phone"] })],
    beats: [
      pause(6),
      N("সেই রাইতে আম্মারে ফোন দিলাম। জিগাইলাম,", A("parul", "phone-call", 0.9), shot("push-in", "parul", 140)),
      S("parul", "parul", "আম্মা, ভাত খাইছো?", "sad", undefined),
    ],
  },
  {
    key: "c30-callnight-amma", title: "খাইছি রে", scene: "film:room-night",
    look: "Cross-cut B. Amma in the lamplit room, the lie out of habit — and a flicker of hesitation.",
    roles: [R("amma", AMMA_OLD, "bed-edge", { props: ["phone"] })],
    beats: [
      pause(6),
      N("আম্মা কইলো,", sit("amma", "bed-edge"), A("amma", "phone-call", 0.9)),
      S("amma", "amma", "খাইছি রে।", "forced-smile", undefined),
      N("আমি আর কিছু জিগাইতে পারি নাই।", shot("pull-out", "amma", 240), emo("amma", "tired")),
    ],
  },
  {
    key: "c31-arith", title: "বিশ বছরের হিসাব", scene: "film:flat-night",
    look: "Arithmetic as grief: notes counted, pot, mug — held on her hands.",
    roles: [R("parul", "bd-city-woman", "s3")],
    beats: [
      pause(6),
      N("ভাইয়া দুই হাজার পাঠাইতো, আমি পাঁচশো।", shot("insert", "parul", 190), A("parul", "count-notes")),
      N("একা মানুষের হাঁড়িতে ওই টাকায় কয় মগ চাল ওঠে, আমি বিশ বছরে একবারও হিসাব করি নাই।", shot("push-in", "parul", 400, { z: 1.4, z2: 2.0 }), emo("parul", "sad"), A("parul", "x:count-change.money-notes.tired")),
    ],
  },

  // ───────────── 15. THE JOURNEY HOME ─────────────
  {
    key: "c32-bus", title: "ভোরের বাস", scene: "env:bus-terminal:1", handheld: 0.35,
    look: "Dawn bus terminal; she buys the ticket with saved money and boards.",
    roles: [R("parul", "bd-city-woman", "s2", { props: ["bag"] }), R("conductor", "bd-bus-helper", "s4")],
    beats: [
      pause(6),
      N("ভোরের বাসে চাপলাম।", vehicle("veh-bus-01", "s3", 600, { scale: 1 }), cam("track-wide", "parul")),
      N("জমানো টাকা দিয়া টিকিট কাটলাম।", shot("insert", "parul", 180), A("parul", "count-notes", 0.9), look("conductor", "parul", 90)),
      N("বাড়ি পৌঁছাইতে দুপুর।", shot("pull-out", "parul", 200), react("conductor", "nod", 40)),
    ],
  },
  {
    key: "c33-window", title: "বাসের জানালায়", scene: "env:paddy-field-road:1",
    look: "MONEY SHOT — wide road, the bus crossing the paddy at noon, then close on Parul at the window.",
    roles: [R("parul", "bd-city-woman", "s3")],
    beats: [
      pause(6),
      N("বাসের জানালায় বইসা আমি একটা কথাই ভাবলাম।", vehicle("veh-bus-01", { x: -300, y: 985 }, 700, { to: { x: 2300, y: 985 } }), shot("track", "parul", 160), emo("parul", "tired")),
      N("আম্মা আমারে কোনোদিন কয় নাই, তোরে ভালোবাসি।", shot("push-in", "parul", 230, { z: 1.4, z2: 2.0 }), emo("parul", "sad")),
      N("আম্মা খালি জিগাইতো, ভাত খাইছস?", emo("parul", "worried"), react("parul", "tilt", 50)),
      N("আমি এতদিন সেইটারে একটা সাধারণ প্রশ্ন ভাবছি। ওইটাই আছিলো আম্মার ভালোবাসার কথা।", shot("push-in", "parul", 400, { z: 1.7, z2: 2.6 }), emo("parul", "sad", ), react("parul", "sigh", 80)),
    ],
  },

  // ───────────── 16. THE MEAL ─────────────
  {
    key: "c34-arrive", title: "আসছিস?", scene: "env:mud-house-yard:1",
    look: "Noon courtyard. Amma over sixty, in the same doorway as always — Parul now sees her.",
    roles: [R("amma", AMMA_OLD, "s4"), R("parul", "bd-city-woman", "s2", { props: ["bag"] })],
    beats: [
      pause(6),
      N("আম্মার বয়স তখন ষাট পার।", cam("push-in-slow-reveal", "amma"), A("amma", "x:sweep-yard.elder-careful"), walk("parul", { near: "amma", gap: 260 })),
      N("আমারে দেইখা কইলো,", emo("amma", "happy")),
      S("amma", "parul", "আসছিস? ভাত খাইছস?", "happy", "beckon"),
      N("আমি কইলাম,", emo("parul", "tired"), look("parul", "amma", 60)),
      S("parul", "amma", "তুমি খাইছো আম্মা?", "sad", "open"),
      N("আম্মা কইলো,", emo("amma", "forced-smile")),
      S("amma", "parul", "খাইছি রে।", "forced-smile", "rest"),
    ],
  },
  {
    key: "c35-plates", title: "দুইটা থালা", scene: "env:rural-kitchen:1",
    look: "Same kitchen as the four-mug scene. Two plates, a refusal, and the sentence she has been carrying.",
    roles: [R("amma", AMMA_OLD, "s4"), R("parul", "bd-city-woman", "s2", { props: ["plate"] })],
    beats: [
      pause(6),
      N("আমি রান্নাঘরে ঢুইকা দুইটা থালায় ভাত বাড়লাম।", shot("insert", "parul", 200), A("parul", "x:serve-rice.khunti-ladle.calm")),
      N("প্রথম থালাটা আম্মার সামনে রাখলাম।", walk("parul", { near: "amma", gap: 130 }), shot("two-shot", "parul", 160, { to: "amma" })),
      N("আম্মা কইলো,", A("amma", "refuse-offer", 0.9), emo("amma", "shy")),
      S("amma", "parul", "আমি খাইছি রে মা।", "forced-smile", "rest"),
      N("আমি কইলাম,", emo("parul", "sad"), shot("push-in", "parul", 120)),
      S("parul", "amma", "আম্মা, এই কথাটাই তুমি বিশ বছর খাইছো। আইজ ভাত খাও।", "sad", "open", A("parul", "comfort-touch", 0.8, { at: "amma" })),
      N("আম্মা আমার দিকে চাইলো। চোখ সরাইয়া নিলো।", shot("push-in", "amma", 260, { z: 1.7, z2: 2.4 }), look("amma", "parul", 120), emo("amma", "embarrassed", ), react("amma", "sigh", 40)),
    ],
  },
  {
    key: "c36-eat", title: "ধীরে ধীরে", scene: "film:kitchen-day",
    look: "THE EMOTIONAL PEAK. Locked, no handheld. Amma finally eats while Parul sits beside her; very little movement, long hold.",
    roles: [R("amma", AMMA_OLD, "piri", { props: ["plate"] }), R("parul", "bd-city-woman", "bench")],
    beats: [
      pause(12),
      N("তারপর অনেকদিন পর, আমার চোখের সামনে বইসা আম্মা ভাত খাইলো। ধীরে ধীরে।", shot("push-in", "amma", 480, { z: 1.2, z2: 1.7 }), eat("amma"), look("parul", "amma", 300), emo("parul", "relieved")),
      N("লবণ ছাড়া, কাঁচা মরিচ ছাড়া। আমি পাশে বইসা রইলাম। কিছু কই নাই। আম্মাও কিছু কয় নাই।", shot("two-shot", "parul", 380, { to: "amma" }), eat("amma"), emo("parul", "sad"), emo("amma", "relieved")),
    ],
  },
  {
    key: "c37-forgive", title: "আম্মার লজ্জা", scene: "film:kitchen-day",
    look: "Amma speaks; Parul cannot say her own apology. Two hands finally meet.",
    roles: [R("amma", AMMA_OLD, "piri"), R("parul", "bd-city-woman", "bench")],
    beats: [
      pause(6),
      N("খাওয়া শেষ কইরা আম্মা কইলো,", A("amma", "x:wipe-hands-cloth.gamchha-folded.elder-careful", 0.9), shot("push-in", "amma", 120)),
      S("amma", "parul", "তুই সেইদিন লজ্জার কথা কইছিলি দেইখা আমি রাগ করি নাই রে মা। ভাত কম পড়তো, ওইটা আমারই লজ্জা আছিলো। তুই খালি মুখে আনছিলি।", "sad", "chest", A("amma", "comfort-touch", 0.4, { at: "parul" })),
      N("আমি আম্মার হাত ধইরা রাখলাম।", shot("insert", "parul", 200), A("parul", "comfort-touch", 1, { at: "amma" }), emo("parul", "sad")),
      N("লজ্জাটা যে আমার আছিলো, সেইটা আম্মারে কইতে পারি নাই।", shot("pull-out", "parul", 300), emo("parul", "embarrassed"), look("parul", "amma", 160)),
    ],
  },
  {
    key: "c38-tithi", title: "নানু, তুমি খাইছো?", scene: "film:kitchen-day",
    look: "The lie turned into truth by a child's innocent question.",
    roles: [R("amma", AMMA_OLD, "piri"), R("parul", "bd-city-woman", "bench"), R("tithi", "bd-toddler", "s1", { hidden: true })],
    beats: [
      pause(6),
      N("তিথি আইসা আম্মার কোলের কাছে বসলো। জিগাইলো,", enter("tithi", "left", { near: "amma", gap: 110 }), emo("tithi", "happy"), shot("two-shot", "tithi", 180, { to: "amma" })),
      S("tithi", "amma", "নানু, তুমি খাইছো?", "happy", "open"),
      N("আম্মা হাইসা কইলো,", emo("amma", "happy"), react("amma", "laugh", 40)),
      S("amma", "tithi", "এই তো খাইতাছি রে।", "joy", "open", A("amma", "eat-rice", 0.6)),
    ],
  },

  // ───────────── 17. EPILOGUE ─────────────
  {
    key: "c39-shelf", title: "তাকের হাঁড়ি", scene: "film:flat-evening",
    look: "Warm sunset in the flat. Parul serves herself first, in front of Tithi.",
    roles: [R("parul", "bd-city-woman", "s3", { props: ["plate"] }), R("tithi", "bd-toddler", "piri", { props: ["plate"] }), R("anis", "bd-garments-worker", "bench", { props: ["plate"] })],
    beats: [
      pause(6),
      N("আমি ফিরার সময় সেই মাটির হাঁড়িটা লইয়া আইছি। আমার ঘরের তাকে রাখছি।", cam("push-in-wide", "parul"), A("parul", "x:restock-shelf.biscuit-jar.calm")),
      N("এখন রাইতে ভাত বাড়ার সময় আমি আগে নিজের থালাটা বাড়ি। তিথির সামনে।", shot("insert", "parul", 260), A("parul", "x:serve-rice.khunti-ladle.calm"), look("tithi", "parul", 200)),
      N("যেন ও কোনোদিন ওই কথাটা আমার মুখ থিকা না শোনে। আর কোনোদিন ওর নিজের মুখ দিয়াও না কয়।", shot("push-in", "tithi", 340), eat("parul"), eat("tithi"), emo("tithi", "happy")),
    ],
  },
  {
    key: "c40-moral", title: "আমাগো মায়েরা", scene: "film:night-yard",
    look: "Direct, quiet address. Wide silhouette of village mothers' lamps; then Amma's plate in the foreground.",
    roles: [R("amma", AMMA_OLD, "s3", { props: ["plate"] })],
    beats: [
      pause(6),
      N("আমাগো মায়েরা ভাতের হিসাব করে, কিন্তু নিজের ভাগটা বাদ দিয়া করে।", shot("pull-out", "amma", 330), A("amma", "x:serve-rice.khunti-ladle.elder-careful"), emo("amma", "tired")),
      N("আইজ আপনার আম্মা যদি কয়, খাইছি, একবার তার পাতের দিকে চাইয়েন। ফোনে না। সামনে বইসা।", shot("insert", "amma", 380), eat("amma"), emo("amma", "happy")),
    ],
  },
  {
    key: "c41-end", title: "এক বাক্য", scene: "film:kitchen-dawn",
    look: "Callback to the dawn panta scene, now seen from the other side: the bowl pushed into the dark by one small sentence. Final push-in, fade to black.",
    roles: [R("amma", AMMA_OLD, "piri", { props: ["plate"] }), R("parulT", "bd-teen-girl", "s2")],
    beats: [
      pause(6),
      N("আর বড় হইলে মানুষরে লজ্জার কথা কইবার আগে একবার ভাইবেন।", shot("push-in", "parulT", 260), emo("parulT", "embarrassed"), react("parulT", "tilt", 60)),
      N("আমার ছোট্ট এক বাক্য আম্মার ভোরের খাবারটা আন্ধারে ঠেইলা দিছিলো।", shot("pull-out", "amma", 400), eat("amma", 0.6), emo("amma", "tired")),
      N("আপনার আম্মাও কি কোনোদিন কইছেন, আমি খাইছি রে?", cam("push-in-intimate", "amma"), emo("amma", "forced-smile")),
      N("আপনি কি তখন বিশ্বাস করছিলেন, নাকি বুঝছিলেন?", emo("amma", "tired"), shot("fade-black", undefined, 300)),
      N("কমেন্টে সত্যি কইরা লেইখা জানাইয়েন।", emo("amma", "happy")),
    ],
  },
];
