import type { Pt } from "../engine/types";
import { X_ACTS, type ActCtx, type ActOut } from "../bd/acts";

/**
 * DATA-DRIVEN ACTION FAMILIES.
 * Each family = work anchor (where the hands do the work) + motion primitive (the body mechanics) + tool/prop + duration.
 * Hand targets are WORLD-space points derived from live face landmarks and the actor's rest hands (same as the 20 hand-authored acts),
 * so hands touch the mouth/forehead/ear, tools stay in the grip, and every action has anticipation → contact → effort → recovery.
 * Variants = family × tool/context × working hand × tempo/effort style (see STYLE).
 */
type Anchor = "mouth" | "chest" | "belly" | "lap" | "low" | "far" | "farLow" | "over" | "side" | "ear" | "forehead" | "crown" | "behind";
type Prim =
  | "stir" | "lift" | "rub" | "tap" | "swing" | "pull" | "push" | "cast" | "scoop" | "show" | "wave" | "write" | "knead" | "sweep"
  | "hang" | "pour" | "wring" | "dig" | "press" | "carry" | "pick" | "weigh" | "saw" | "stitch";
interface Fam { id: string; bn: string; en: string; group: string; prim: Prim; at: Anchor; props: string[]; dur: number; two?: boolean; chew?: boolean }
const f = (id: string, bn: string, en: string, group: string, prim: Prim, at: Anchor, props: string[], dur: number, extra: Partial<Fam> = {}): Fam => ({ id, bn, en, group, prim, at, props, dur, ...extra });

export const FAMILIES: Fam[] = [
  // eating & drinking
  f("sip-tea-cup", "কাপে চা খাওয়া", "Sip tea from a cup", "eat-drink", "lift", "mouth", ["tea-cup-saucer", "tea-glass"], 130),
  f("drink-from-kolshi", "কলসি থেকে পানি", "Drink from a pitcher", "eat-drink", "lift", "mouth", ["steel-pitcher", "steel-glass"], 120),
  f("eat-muri", "মুড়ি খাওয়া", "Eat puffed rice from a bowl", "eat-drink", "lift", "mouth", ["muri-bowl"], 150, { chew: true }),
  f("eat-jhalmuri", "ঝালমুড়ি খাওয়া", "Eat jhalmuri from a cone", "eat-drink", "lift", "mouth", ["jhalmuri-cone"], 140, { chew: true }),
  f("eat-sweet", "মিষ্টি খাওয়া", "Eat a sweet", "eat-drink", "lift", "mouth", ["sweets-box", "jilapi-tray"], 120, { chew: true }),
  f("eat-banana", "কলা খাওয়া", "Peel and eat a banana", "eat-drink", "lift", "mouth", ["fruit-banana"], 130, { chew: true }),
  f("eat-mango", "আম খাওয়া", "Eat a mango", "eat-drink", "lift", "mouth", ["fruit-mango"], 140, { chew: true }),
  f("eat-singara", "সিঙাড়া খাওয়া", "Eat a singara", "eat-drink", "lift", "mouth", ["singara-plate"], 130, { chew: true }),
  f("eat-paratha", "পরোটা ছিঁড়ে খাওয়া", "Tear and eat paratha", "eat-drink", "lift", "mouth", ["paratha-fold"], 150, { chew: true }),
  f("drink-coconut", "ডাবের পানি", "Drink coconut water", "eat-drink", "lift", "mouth", ["fruit-coconut"], 150),
  f("eat-lychee", "লিচু খাওয়া", "Peel and eat lychee", "eat-drink", "lift", "mouth", ["fruit-lychee"], 120, { chew: true }),
  f("feed-child", "শিশুকে খাওয়ানো", "Feed a child by hand", "eat-drink", "lift", "far", ["rice-morsel"], 150),
  f("serve-rice", "ভাত বেড়ে দেওয়া", "Serve rice onto a plate", "eat-drink", "scoop", "lap", ["khunti-ladle"], 140),
  f("serve-tea", "চা পরিবেশন", "Serve tea to a customer", "eat-drink", "show", "far", ["tea-glass", "tea-trolley-tray"], 110),
  f("blow-hot-tea", "গরম চায়ে ফুঁ", "Blow on hot tea", "eat-drink", "lift", "mouth", ["tea-glass"], 100),
  f("wash-hands-water", "হাত ধোয়া", "Wash hands from a jug", "eat-drink", "pour", "chest", ["steel-pitcher", "water-bucket"], 130),
  // household
  f("stir-curry", "তরকারি নাড়া", "Stir curry in a pot", "household", "stir", "belly", ["khunti-ladle"], 140),
  f("stir-wok", "কড়াইয়ে ভাজা", "Stir-fry in a karai", "household", "stir", "belly", ["khunti-ladle"], 130),
  f("stir-milk", "দুধ জ্বাল দেওয়া", "Stir boiling milk", "household", "stir", "belly", ["khunti-ladle"], 150),
  f("knead-dough", "আটা মাখা", "Knead dough", "household", "knead", "lap", [], 150, { two: true }),
  f("roll-roti", "রুটি বেলা", "Roll out roti", "household", "push", "low", [], 150),
  f("cut-vegetables", "সবজি কাটা", "Cut vegetables on a boti", "household", "saw", "low", ["boti-blade"], 150),
  f("grind-spices", "শিলে মশলা বাটা", "Grind spices on sil-pata", "household", "push", "low", ["sil-pata"], 150, { two: true }),
  f("sieve-rice", "চাল ঝাড়া", "Sieve rice", "household", "wave", "chest", ["rice-sieve"], 130, { two: true }),
  f("sweep-yard", "উঠান ঝাড়ু", "Sweep the yard", "household", "sweep", "farLow", [], 160),
  f("mop-floor", "মেঝে মোছা", "Mop the floor", "household", "sweep", "low", [], 150),
  f("wash-dishes", "বাসন মাজা", "Scrub dishes", "household", "rub", "low", ["aluminium-pot"], 150, { two: true }),
  f("draw-water-pump", "টিউবওয়েল চাপা", "Pump a tube well", "household", "pull", "side", [], 150),
  f("fill-pitcher", "কলসি ভরা", "Fill a pitcher", "household", "pour", "low", ["kolshi-carry"], 130),
  f("wash-clothes", "কাপড় কাচা", "Wash clothes (beat & scrub)", "household", "rub", "low", ["gamchha-wet"], 160, { two: true }),
  f("wring-laundry", "কাপড় নিংড়ানো", "Wring laundry", "household", "wring", "chest", ["gamchha-wet"], 120, { two: true }),
  f("hang-laundry", "কাপড় মেলা", "Hang laundry on a line", "household", "hang", "over", ["gamchha-wet"], 150, { two: true }),
  f("fold-clothes", "কাপড় ভাঁজ", "Fold clothes", "household", "press", "lap", ["gamchha-folded"], 120, { two: true }),
  f("iron-clothes", "ইস্ত্রি করা", "Iron clothes", "household", "push", "lap", ["charcoal-iron"], 140),
  f("fan-fire-chula", "চুলায় ফুঁ/পাখা", "Fan the chula fire", "household", "wave", "low", ["hand-fan-pakha"], 130),
  f("light-lamp", "প্রদীপ জ্বালানো", "Light an oil lamp", "household", "show", "chest", ["oil-lamp-prodip", "kupi-lamp"], 110),
  f("arrange-bedding", "বিছানা গোছানো", "Arrange bedding", "household", "press", "low", [], 140, { two: true }),
  f("pound-dheki", "ঢেঁকিতে ধান ভানা", "Pound rice in a dheki", "household", "swing", "farLow", [], 160),
  f("shell-peas", "মটরশুঁটি ছাড়ানো", "Shell peas into a bowl", "household", "pick", "lap", [], 130, { two: true }),
  f("cut-fish-scale", "মাছ কোটা", "Scale and cut a fish", "household", "saw", "low", ["boti-blade"], 150),
  f("carry-water-kolshi", "কলসি কাঁখে", "Carry a water pot on the hip", "household", "carry", "belly", ["kolshi-carry"], 140),
  f("hold-baby", "শিশুকে কোলে দোলানো", "Rock a baby", "household", "carry", "chest", [], 150, { two: true }),
  // rain & weather
  f("tilt-umbrella-wind", "বাতাসে ছাতা কাত", "Tilt the umbrella into the wind", "weather", "show", "over", ["umbrella"], 120),
  f("tap-umbrella-ground", "ছাতা ঠুকে পানি ঝাড়া", "Tap the umbrella on the ground", "weather", "tap", "low", ["umbrella"], 100),
  f("hang-umbrella", "ছাতা ঝুলিয়ে রাখা", "Hang umbrella to dry", "weather", "hang", "over", ["umbrella"], 120),
  f("wipe-wet-hair", "ভেজা চুল মোছা", "Dry wet hair with a gamchha", "weather", "rub", "crown", ["gamchha-folded"], 140),
  f("shake-raincoat", "রেইনকোট ঝাড়া", "Shake off a raincoat", "weather", "wave", "side", ["raincoat-poncho"], 110, { two: true }),
  f("adjust-wet-sandals", "ভেজা স্যান্ডেল ঠিক করা", "Adjust wet sandals", "weather", "pick", "low", ["sandals-pair"], 110),
  f("cover-head-gamchha", "গামছায় মাথা ঢাকা", "Cover head with a gamchha", "weather", "show", "crown", ["gamchha-folded"], 100),
  f("shield-child-rain", "শিশুকে বৃষ্টি থেকে আড়াল", "Shield a child from rain", "weather", "show", "far", [], 120),
  // agriculture
  f("transplant-seedling", "ধানের চারা রোপণ", "Transplant paddy seedlings", "agriculture", "dig", "low", ["paddy-sheaf"], 150),
  f("weed-field", "আগাছা পরিষ্কার", "Weed the field", "agriculture", "pull", "low", [], 140),
  f("cut-paddy-sickle", "কাস্তে দিয়ে ধান কাটা", "Cut paddy with a sickle", "agriculture", "swing", "low", ["sickle-kaste"], 150),
  f("bundle-sheaves", "আঁটি বাঁধা", "Bind sheaves", "agriculture", "wring", "low", ["paddy-sheaf"], 130, { two: true }),
  f("thresh-paddy", "ধান মাড়াই", "Thresh paddy", "agriculture", "swing", "farLow", ["paddy-sheaf"], 150),
  f("winnow-grain", "কুলোয় ঝাড়া", "Winnow grain", "agriculture", "wave", "chest", ["rice-sieve"], 140, { two: true }),
  f("dig-hoe", "কোদাল চালানো", "Dig with a hoe", "agriculture", "dig", "farLow", ["hoe-kodal"], 150),
  f("sow-seeds", "বীজ ছিটানো", "Sow seeds by hand", "agriculture", "cast", "far", [], 130),
  f("carry-paddy-bundle", "ধানের বোঝা বহন", "Carry a paddy bundle", "agriculture", "carry", "belly", ["paddy-sheaf", "jute-bundle"], 140, { two: true }),
  f("feed-cattle", "গরুকে খড় দেওয়া", "Feed cattle hay", "agriculture", "scoop", "far", ["hay-stack"], 130),
  f("milk-cow", "গরুর দুধ দোয়ানো", "Milk a cow", "agriculture", "pull", "low", ["water-bucket"], 150, { two: true }),
  f("clean-cattle-shed", "গোয়াল পরিষ্কার", "Clean the cattle shed", "agriculture", "sweep", "farLow", ["hoe-kodal"], 140),
  f("load-hand-cart", "ঠেলাগাড়িতে মাল তোলা", "Load a hand cart", "agriculture", "carry", "belly", ["jute-sack"], 150, { two: true }),
  f("strip-jute", "পাটের আঁশ ছাড়ানো", "Strip jute fibre", "agriculture", "pull", "chest", ["jute-bundle"], 150, { two: true }),
  f("irrigate-channel", "সেচের নালা কাটা", "Cut an irrigation channel", "agriculture", "dig", "farLow", ["hoe-kodal"], 140),
  // fishing & water
  f("borshi-cast", "বড়শি ফেলা", "Cast a hook-and-line (borshi)", "fishing", "cast", "far", ["lathi"], 150),
  f("borshi-wait-strike", "বড়শিতে মাছ ওঠানো", "Wait, strike and reel a borshi", "fishing", "pull", "far", ["lathi"], 160),
  f("jhaki-gather-net", "ঝাঁকি জাল গোছানো", "Gather and coil a cast net", "fishing", "carry", "belly", ["fishing-net"], 140, { two: true }),
  f("jhaki-cast", "ঝাঁকি জাল ছোড়া", "Throw a cast net (jhaki jal)", "fishing", "cast", "far", ["fishing-net"], 170, { two: true }),
  f("jhaki-haul", "ঝাঁকি জাল টানা", "Haul the cast net back", "fishing", "pull", "low", ["fishing-net"], 160, { two: true }),
  f("thela-push-net", "ঠেলা জাল ঠেলা", "Push a thela net through shallows", "fishing", "push", "farLow", ["fishing-net"], 160, { two: true }),
  f("polo-lower-press", "পলো নামিয়ে চাপা", "Lower and press a polo trap", "fishing", "dig", "low", ["fish-trap-polo"], 140),
  f("polo-lift-check", "পলো তুলে দেখা", "Lift the polo and reach for fish", "fishing", "show", "chest", ["fish-trap-polo"], 130),
  f("ber-jal-haul", "বেড় জাল টানা", "Haul a seine net as a team", "fishing", "pull", "far", ["rope-coil"], 170, { two: true }),
  f("scoop-net-dip", "খেপলা জালে ধরা", "Dip a scoop net", "fishing", "scoop", "farLow", ["fishing-net"], 130),
  f("sort-catch-basket", "মাছ বাছাই", "Sort the catch into baskets", "fishing", "pick", "low", ["fish-basket-live"], 140, { two: true }),
  f("row-boat-oar", "বৈঠা বাওয়া", "Row with an oar", "fishing", "pull", "low", ["lathi"], 150),
  f("wash-fish-water", "মাছ ধোয়া", "Wash fish in water", "fishing", "rub", "low", ["fish-hilsa", "fish-rohu"], 130),
  f("ice-fish-crate", "মাছে বরফ দেওয়া", "Ice a fish crate", "fishing", "scoop", "low", ["fish-tray-ice"], 130),
  f("weigh-fish", "মাছ ওজন", "Weigh fish on the hanging scale", "fishing", "weigh", "chest", ["hanging-scale"], 140),
  f("mend-net", "জাল মেরামত", "Mend a net", "fishing", "stitch", "lap", ["fishing-net"], 160, { two: true }),
  // market & shop
  f("bargain-gesture", "দরদাম করা", "Bargain with open palm", "market", "show", "chest", [], 120),
  f("inspect-vegetable", "সবজি পরখ", "Inspect a vegetable", "market", "show", "chest", ["veg-brinjal", "veg-tomato", "veg-potato"], 110),
  f("weigh-goods", "পণ্য ওজন", "Weigh goods on a scale", "market", "weigh", "chest", ["hanging-scale", "weights-set"], 140),
  f("count-change", "খুচরা গোনা", "Count change", "market", "tap", "lap", ["money-notes"], 120),
  f("wrap-parcel", "মোড়ক বাঁধা", "Wrap a parcel", "market", "wring", "lap", ["newspaper-prop"], 130, { two: true }),
  f("hand-over-goods", "জিনিস হাতে তুলে দেওয়া", "Hand goods over the counter", "market", "show", "far", ["plastic-crate"], 100),
  f("carry-sack", "বস্তা বহন", "Carry a sack", "market", "carry", "belly", ["jute-sack"], 140, { two: true }),
  f("restock-shelf", "তাকে মাল সাজানো", "Restock a shelf", "market", "show", "over", ["biscuit-jar"], 130),
  f("clean-counter", "কাউন্টার মোছা", "Wipe down a counter", "market", "rub", "lap", ["gamchha-folded"], 120),
  f("call-customers", "হাঁক দেওয়া", "Call out to customers", "market", "wave", "side", [], 110),
  f("stack-crates", "ক্রেট সাজানো", "Stack crates", "market", "carry", "chest", ["plastic-crate"], 130, { two: true }),
  f("fan-sweets", "মিষ্টিতে পাখা", "Fan the sweets", "market", "wave", "lap", ["hand-fan-pakha"], 120),
  // craft & work
  f("hammer-nail", "হাতুড়ি দিয়ে পেরেক", "Hammer a nail", "craft", "swing", "far", ["tool-box"], 140),
  f("saw-wood", "করাত চালানো", "Saw wood", "craft", "saw", "low", ["tool-box"], 150),
  f("sew-machine-treadle", "সেলাই মেশিন চালানো", "Run a sewing machine", "craft", "push", "lap", ["sewing-machine"], 150, { two: true }),
  f("hand-stitch", "হাতে সেলাই", "Hand stitching", "craft", "stitch", "lap", ["scissors-spool"], 150, { two: true }),
  f("cut-cloth-scissors", "কাঁচি দিয়ে কাপড় কাটা", "Cut cloth with scissors", "craft", "saw", "lap", ["scissors-spool"], 130),
  f("weave-loom", "তাঁত বোনা", "Work a loom", "craft", "pull", "chest", [], 150, { two: true }),
  f("shape-clay", "মাটির পাত্র গড়া", "Shape clay on a wheel", "craft", "rub", "lap", ["matka-pot"], 150, { two: true }),
  f("paint-sign", "সাইনবোর্ড আঁকা", "Paint a signboard", "craft", "stitch", "chest", ["tin-sign-ad"], 150),
  f("repair-bicycle", "সাইকেল মেরামত", "Repair a bicycle", "craft", "tap", "low", ["bicycle", "tool-box"], 150),
  f("pump-tyre", "টায়ারে হাওয়া দেওয়া", "Pump a tyre", "craft", "push", "low", ["tyre-stack"], 140),
  f("forge-hammer", "কামারশালে পেটানো", "Forge with a hammer", "craft", "swing", "farLow", ["tool-box"], 150),
  f("carry-bricks", "ইট বহন", "Carry bricks", "craft", "carry", "belly", ["brick-pile"], 140, { two: true }),
  f("lay-brick", "ইট গাঁথা", "Lay bricks", "craft", "press", "far", ["brick-pile"], 140),
  f("shave-customer", "দাড়ি কামানো", "Shave a customer", "craft", "saw", "far", ["scissors-spool"], 140),
  f("polish-shoe", "জুতা পালিশ", "Polish a shoe", "craft", "rub", "low", ["sandals-pair"], 130),
  f("tie-bundle-rope", "দড়ি দিয়ে বাঁধা", "Tie a bundle with rope", "craft", "wring", "low", ["rope-coil"], 130, { two: true }),
  // learning & office
  f("write-on-slate", "শ্লেটে লেখা", "Write on a slate", "learning", "write", "lap", ["slate-board"], 130),
  f("write-ledger", "খাতায় হিসাব লেখা", "Write in a ledger", "learning", "write", "lap", ["khata-ledger"], 150),
  f("read-book-page", "বই পড়ে পাতা উল্টানো", "Read and turn a page", "learning", "show", "chest", ["book-stack"], 140),
  f("chalk-blackboard", "ব্ল্যাকবোর্ডে লেখা", "Write on a blackboard", "learning", "write", "over", ["blackboard"], 150),
  f("use-calculator", "ক্যালকুলেটর চাপা", "Use a calculator", "learning", "tap", "chest", ["calculator"], 120),
  f("type-phone-msg", "ফোনে মেসেজ লেখা", "Type a message", "learning", "tap", "chest", ["smartphone"], 120),
  f("hold-up-notebook", "খাতা তুলে দেখানো", "Hold up a notebook to show", "learning", "show", "chest", ["book-stack"], 110),
  f("flip-register", "রেজিস্টার ওল্টানো", "Flip through a register", "learning", "show", "lap", ["khata-ledger"], 130),
  // social, religion & occasion
  f("greet-salam", "সালাম দেওয়া", "Greet with salam", "social", "show", "forehead", [], 90),
  f("greet-namaskar", "নমস্কার", "Namaskar greeting", "social", "show", "chest", [], 90, { two: true }),
  f("shake-hands", "হাত মেলানো", "Shake hands", "social", "show", "far", [], 90),
  f("wave-goodbye", "বিদায়ের হাত নাড়া", "Wave goodbye", "social", "wave", "side", [], 100),
  f("beckon-come", "কাছে ডাকা", "Beckon someone", "social", "wave", "far", [], 90),
  f("pat-on-back", "পিঠে চাপড়ানো", "Pat someone on the back", "social", "tap", "far", [], 100),
  f("touch-feet-respect", "পা ছুঁয়ে সালাম", "Touch elder's feet in respect", "social", "dig", "low", [], 120),
  f("pray-hands", "দোয়ায় হাত তোলা", "Raise hands in dua", "religion", "show", "chest", ["tasbih"], 140, { two: true }),
  f("count-tasbih", "তসবিহ গোনা", "Count tasbih beads", "religion", "tap", "chest", ["tasbih"], 140),
  f("offer-flower", "ফুল নিবেদন", "Offer a flower", "religion", "show", "far", ["marigold-garland"], 120),
  f("beat-dhak", "ঢাক বাজানো", "Beat a dhak drum", "religion", "swing", "farLow", ["dhak-drum"], 150),
  f("play-harmonium", "হারমোনিয়াম বাজানো", "Play the harmonium", "arts", "push", "lap", ["harmonium"], 160, { two: true }),
  f("hang-garland", "মালা ঝোলানো", "Hang a garland", "occasion", "hang", "over", ["marigold-garland"], 130, { two: true }),
  f("draw-alpana", "আলপনা আঁকা", "Draw alpana", "occasion", "stitch", "low", ["alpana-art"], 150),
  f("throw-rice-petals", "চাল/ফুল ছিটানো", "Scatter petals", "occasion", "cast", "far", ["marigold-garland"], 110),
  f("dance-clap", "হাততালি দিয়ে নাচা", "Clap in rhythm", "occasion", "tap", "chest", [], 120, { two: true }),
  // body & small gestures
  f("rub-eyes-wake", "চোখ কচলানো", "Rub eyes on waking", "body", "rub", "forehead", [], 90),
  f("yawn-cover", "হাই তুলে মুখ ঢাকা", "Cover a yawn", "body", "show", "mouth", [], 80),
  f("stretch-arms", "আড়মোড়া ভাঙা", "Stretch arms overhead", "body", "show", "over", [], 110, { two: true }),
  f("scratch-back", "পিঠ চুলকানো", "Scratch back", "body", "rub", "behind", [], 90),
  f("massage-neck", "ঘাড় ম্যাসাজ", "Massage the neck", "body", "rub", "forehead", [], 110),
  f("adjust-lungi", "লুঙ্গি ঠিক করা", "Adjust lungi", "body", "tap", "belly", [], 80, { two: true }),
  f("fix-saree-pallu", "শাড়ির আঁচল ঠিক", "Fix saree pallu", "body", "show", "chest", [], 100),
  f("wipe-hands-cloth", "হাত মোছা", "Wipe hands on a cloth", "body", "rub", "belly", ["gamchha-folded"], 100, { two: true }),
  f("point-direction", "পথ দেখানো", "Point the way", "body", "show", "far", [], 90),
  f("hold-forehead-worry", "দুশ্চিন্তায় কপালে হাত", "Hand to forehead in worry", "body", "show", "forehead", [], 100),
];

type Style = { id: string; bn: string; amp: number; dur: number; lift: number };
export const STYLES: Style[] = [
  { id: "calm", bn: "শান্ত", amp: 0.9, dur: 1.1, lift: 0 },
  { id: "hurried", bn: "তাড়াহুড়ো", amp: 1.2, dur: 0.78, lift: -4 },
  { id: "tired", bn: "ক্লান্ত", amp: 0.7, dur: 1.35, lift: 14 },
  { id: "forceful", bn: "জোরালো", amp: 1.35, dur: 0.95, lift: -8 },
  { id: "child-scale", bn: "শিশুর মাপে", amp: 0.8, dur: 1.15, lift: 6 },
  { id: "elder-careful", bn: "বৃদ্ধের সাবধানী", amp: 0.6, dur: 1.45, lift: 16 },
];

const ss = (x: number) => { const t = Math.max(0, Math.min(1, x)); return t * t * (3 - 2 * t); };
const mixp = (p: Pt, q: Pt, t: number): Pt => ({ x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t });
const addp = (p: Pt, x: number, y: number): Pt => ({ x: p.x + x, y: p.y + y });
const keys = (u: number, k: [number, Pt][]): Pt => {
  if (u <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) if (u <= k[i][0]) return mixp(k[i - 1][1], k[i][1], ss((u - k[i - 1][0]) / (k[i][0] - k[i - 1][0])));
  return k[k.length - 1][1];
};

function anchorOf(a: Anchor, c: ActCtx): Pt {
  const { M, hs, fs, S, rest, hand } = c;
  const R = rest[hand];
  switch (a) {
    case "mouth": return addp(M, fs * 8 * hs, 8 * hs);
    case "chest": return addp(M, fs * 14 * hs, 132 * hs);
    case "belly": return addp(M, fs * 14 * hs, 205 * hs);
    case "lap": return addp(R, fs * 40, 8);
    case "low": return addp(R, fs * 60, 70);
    case "far": return addp(R, fs * 165, -24);
    case "farLow": return addp(R, fs * 150, 74);
    case "over": return addp(M, S * 70 * hs, -165 * hs);
    case "side": return addp(M, S * 150 * hs, 60 * hs);
    case "ear": return addp(M, S * 74 * hs, -44 * hs);
    case "forehead": return addp(M, 0, -92 * hs);
    case "crown": return addp(M, S * 30 * hs, -118 * hs);
    case "behind": return addp(R, -fs * 70, -50);
  }
}

export function solveFamily(fam: Fam, st: Style, prop: string, c: ActCtx): ActOut {
  const { u, hand, off, rest, fs, S } = c;
  const out: ActOut = { hands: {}, rot: {}, props: [], chew: 0, swallow: 0, mouthOpen: false };
  const R = rest[hand];
  const O = rest[off];
  const A = addp(anchorOf(fam.at, c), 0, st.lift);
  const M = anchorOf("mouth", c);
  const whole = ss(u / 0.1) * (1 - ss((u - 0.9) / 0.1));
  const amp = st.amp;
  let p: Pt = R;
  let q: Pt | null = null;
  let rot = 0;
  const n = Math.max(2, Math.round(fam.dur / 45));
  const cyc = Math.sin(u * Math.PI * 2 * n);
  const cycAbs = Math.abs(Math.sin(u * Math.PI * n));
  const core = ss((u - 0.1) / 0.1) * (1 - ss((u - 0.88) / 0.08)); // hand is at the work zone only in the middle
  switch (fam.prim) {
    case "lift": {
      p = keys(u, [[0, R], [0.18, addp(A, fs * 30, 40)], [0.34, mixp(A, M, 0.55)], [0.46, M], [0.58, mixp(A, M, 0.5)], [0.74, addp(A, fs * 30, 40)], [0.86, M], [0.94, mixp(R, M, 0.3)], [1, R]]);
      if (fam.at !== "mouth") p = keys(u, [[0, R], [0.25, A], [0.5, mixp(A, M, 0.25)], [0.75, A], [1, R]]);
      out.mouthOpen = fam.at === "mouth" && ((u > 0.4 && u < 0.5) || (u > 0.82 && u < 0.9));
      if (fam.chew) { out.chew = u > 0.52 && u < 0.78 ? Math.abs(Math.sin(((u - 0.52) / 0.26) * Math.PI * 4)) : 0; out.swallow = u > 0.78 && u < 0.88 ? Math.sin(((u - 0.78) / 0.1) * Math.PI) : 0; }
      if (fam.id.startsWith("blow") || fam.id.startsWith("sip") || fam.id.startsWith("drink")) rot = ss((u - 0.38) / 0.1) * (1 - ss((u - 0.56) / 0.1)) * -S * 24;
      break;
    }
    case "stir": p = addp(A, Math.cos(u * Math.PI * 2 * n) * 20 * amp * core, Math.sin(u * Math.PI * 2 * n) * 9 * amp * core + (1 - core) * 20); p = mixp(R, p, whole); q = addp(O, 0, 0); break;
    case "rub": p = mixp(R, addp(A, cyc * 42 * amp, cyc * 5), core); q = fam.two ? mixp(O, addp(A, -cyc * 42 * amp, 6), core) : null; break;
    case "tap": p = mixp(R, addp(A, 0, -cycAbs * 24 * amp), core); q = fam.two ? mixp(O, addp(A, -S * 40, -(1 - cycAbs) * 20 * amp), core) : null; break;
    case "swing": {
      const ph = (u * n) % 1;
      const up = addp(anchorOf("over", c), 0, 30);
      p = mixp(R, keys(ph, [[0, A], [0.32, up], [0.5, up], [0.7, A], [1, A]]), core);
      rot = Math.sin(ph * Math.PI * 2) * 30 * amp * core;
      break;
    }
    case "pull": {
      const ph = (u * n) % 1;
      const far = anchorOf("far", c);
      const near = addp(anchorOf("lap", c), -fs * 10, 0);
      p = mixp(R, keys(ph, [[0, far], [0.55, near], [0.7, near], [1, far]]), core);
      q = fam.two ? mixp(O, addp(keys(ph, [[0, far], [0.55, near], [0.7, near], [1, far]]), -fs * 26, 12), core) : null;
      break;
    }
    case "push": {
      const ph = (u * n) % 1;
      p = mixp(R, keys(ph, [[0, addp(A, -fs * 36 * amp, 0)], [0.5, addp(A, fs * 40 * amp, -4)], [1, addp(A, -fs * 36 * amp, 0)]]), core);
      q = fam.two ? mixp(O, addp(A, -fs * 20, 18 + cyc * 8), core) : null;
      break;
    }
    case "cast": {
      const back = anchorOf("behind", c);
      p = keys(u, [[0, R], [0.22, addp(back, 0, -50)], [0.42, addp(back, 0, -50)], [0.58, addp(A, 0, -40)], [0.7, addp(A, fs * 30 * amp, 10)], [0.88, mixp(R, A, 0.4)], [1, R]]);
      q = fam.two ? keys(u, [[0, O], [0.22, addp(back, fs * 30, -10)], [0.5, addp(A, -fs * 10, 20)], [0.7, addp(A, -fs * 40, 40)], [1, O]]) : null;
      rot = ss((u - 0.4) / 0.2) * (1 - ss((u - 0.75) / 0.15)) * S * 28;
      break;
    }
    case "scoop": {
      const ph = (u * Math.max(2, n - 1)) % 1;
      p = mixp(R, keys(ph, [[0, addp(A, 0, 40)], [0.4, addp(A, fs * 30 * amp, 55)], [0.75, addp(A, fs * 10, -26 * amp)], [1, addp(A, 0, 40)]]), core);
      rot = Math.sin(ph * Math.PI * 2) * 22 * core;
      break;
    }
    case "show": {
      p = keys(u, [[0, R], [0.25, A], [0.7, addp(A, fs * 8 * amp, -6)], [1, R]]);
      q = fam.two ? keys(u, [[0, O], [0.25, addp(A, -S * 60, 6)], [0.7, addp(A, -S * 56, 0)], [1, O]]) : null;
      rot = Math.sin(u * Math.PI * 2) * 8 * whole;
      break;
    }
    case "wave": p = mixp(R, addp(A, 0, 0), whole); p = addp(p, cyc * 26 * amp * core, -Math.abs(cyc) * 8 * core); q = fam.two ? mixp(O, addp(A, -S * 54, 12 + cyc * 8), core) : null; rot = cyc * 14 * core; break;
    case "write": p = mixp(R, addp(A, Math.sin(u * Math.PI * 2 * n * 1.6) * 26 * amp, Math.sin(u * Math.PI * 2 * n * 3.2) * 4 + Math.floor((u * 4) % 4) * 6), core); q = mixp(O, addp(A, -fs * 30, 10), core * 0.7); break;
    case "knead": p = mixp(R, addp(A, fs * 6, Math.max(0, cyc) * -18 * amp + 14), core); q = mixp(O, addp(A, -fs * 14, Math.max(0, -cyc) * -18 * amp + 14), core); break;
    case "sweep": {
      const sw = Math.sin(u * Math.PI * 2 * n);
      p = mixp(R, addp(A, sw * 70 * amp, Math.abs(sw) * -10), core);
      q = mixp(O, addp(A, sw * 70 * amp - fs * 24, -10), core);
      rot = sw * -16 * core;
      break;
    }
    case "hang": {
      const ph = (u * 2) % 1;
      p = mixp(R, addp(A, -ph * 60 * amp + 30, -ss(Math.sin(ph * Math.PI)) * 18), core);
      q = fam.two ? mixp(O, addp(A, -ph * 60 * amp + 6, 24), core) : null;
      break;
    }
    case "pour": p = keys(u, [[0, R], [0.25, A], [0.45, A], [0.75, addp(A, fs * 14, -10)], [1, R]]); rot = ss((u - 0.3) / 0.2) * (1 - ss((u - 0.7) / 0.15)) * S * 64 * amp; q = mixp(O, addp(A, -S * 50, 30), core * 0.8); break;
    case "wring": p = mixp(R, addp(A, S * 24 + cyc * 8, cyc * 6), core); q = mixp(O, addp(A, -S * 24 - cyc * 8, -cyc * 6), core); rot = cyc * 22 * core; break;
    case "dig": {
      const ph = (u * n) % 1;
      p = mixp(R, keys(ph, [[0, addp(A, -fs * 20, -60 * amp)], [0.45, addp(A, fs * 10, 26)], [0.7, addp(A, fs * 6, 30)], [1, addp(A, -fs * 20, -60 * amp)]]), core);
      q = fam.two || fam.prim === "dig" ? mixp(O, addp(p, -fs * 22, 14), core) : null;
      break;
    }
    case "press": p = mixp(R, addp(A, 0, cycAbs * 10 * amp), core); q = fam.two ? mixp(O, addp(A, -S * 40, cycAbs * 10 * amp), core) : null; break;
    case "carry": p = mixp(R, addp(A, S * 34, Math.sin(u * Math.PI * 2 * n) * 4 * amp), whole); q = mixp(O, addp(A, -S * 34, Math.sin(u * Math.PI * 2 * n) * 4 * amp), whole); break;
    case "pick": p = keys(u, [[0, R], [0.3, addp(A, fs * 20, 24)], [0.4, addp(A, fs * 20, 24)], [0.62, addp(A, 0, -26)], [0.8, addp(A, fs * 20, 24)], [1, R]]); q = fam.two ? mixp(O, addp(A, -S * 30, 10), core) : null; break;
    case "weigh": p = mixp(R, addp(A, S * 16, -Math.sin(u * Math.PI * 4) * 6 * amp - 20), core); q = mixp(O, addp(A, -S * 20, 22), core * 0.6); rot = Math.sin(u * Math.PI * 4) * 6 * core; break;
    case "saw": p = mixp(R, addp(A, Math.sin(u * Math.PI * 2 * n * 1.5) * 28 * amp, 8), core); q = mixp(O, addp(A, -fs * 44, 16), core * 0.7); rot = Math.sin(u * Math.PI * 2 * n * 1.5) * 4 * core; break;
    case "stitch": { const ph = (u * n * 1.3) % 1; p = mixp(R, addp(A, ph * 30 * amp - 12, -Math.sin(ph * Math.PI) * 16), core); q = mixp(O, addp(A, -S * 36, 4 + ph * 10), core); break; }
  }
  out.hands[hand] = { p, w: Math.max(0.0001, fam.prim === "lift" ? 1 : Math.max(whole, 0.01)) };
  if (q) out.hands[off] = { p: q, w: Math.max(0.0001, core * 0.9 + 0.001) };
  out.rot[hand] = rot;
  if (prop) out.props.push({ hand, id: prop, rot: fam.prim === "lift" ? rot * 0.6 : rot * 0.5, s: 1, v: 0, dx: 0, dy: fam.prim === "carry" ? 0 : -6 });
  return out;
}

export interface ActVariant { key: string; family: string; group: string; bn: string; en: string; prop: string | null; style: string; dur: number }
export const ACTION_VARIANTS: ActVariant[] = [];
for (const fam of FAMILIES) {
  const propList = fam.props.length ? fam.props : [""];
  for (const pr of propList) for (const st of STYLES) {
    const key = `x:${fam.id}${pr ? "." + pr : ""}.${st.id}`;
    const dur = Math.round(fam.dur * st.dur);
    const bn = `${fam.bn} (${st.bn})`;
    X_ACTS[key] = { bn, en: `${fam.en} — ${st.id}`, dur, phases: `anticipation → reach ${fam.at} → ${fam.prim} (${fam.props.length ? pr : "bare hands"}) → effort → release → recovery`, solve: (c) => solveFamily(fam, st, pr, c) };
    ACTION_VARIANTS.push({ key, family: fam.id, group: fam.group, bn, en: `${fam.en} — ${st.id}`, prop: pr || null, style: st.id, dur });
  }
}
