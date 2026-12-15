import type { Pt } from "../engine/types";

/**
 * PHASED PERFORMANCE LIBRARY.  Each act = anticipation → approach → contact → action → release → follow-through → settle.
 * Pure functions of (u ∈ 0..1, context) → hand targets in WORLD space, props in hands, and mouth/chew/swallow state.
 * Face landmarks come from the live mouth position, so hands really touch forehead, cheeks, neck, ear, mouth.
 */
export type ActKind =
  | "eat-rice" | "eat-fish" | "tear-roti" | "sip-tea" | "drink-water"
  | "wipe-face" | "wring-cloth" | "shake-water" | "close-umbrella"
  | "phone-call" | "phone-check" | "count-notes" | "stir-pot" | "sweep"
  | "fan-self" | "scratch-head" | "wipe-sweat" | "refuse-offer" | "comfort-touch" | "pull-hand-away"
  | `x:${string}`;

export const ACT_INFO: Record<ActKind, { bn: string; en: string; dur: number; phases: string }> = {
  "eat-rice": { bn: "হাতে ভাত খাওয়া", en: "Eat rice by hand", dur: 168, phases: "reach plate → gather rice+curry → pinch morsel → lift → mouth contact → withdraw → chew → swallow → return" },
  "eat-fish": { bn: "মাছ-ভাত, কাঁটা বাছা", en: "Fish with rice, remove bone", dur: 250, phases: "pick fish → inspect → bite → notice bone → remove bone from mouth → set aside → continue" },
  "tear-roti": { bn: "রুটি ছিঁড়ে খাওয়া", en: "Tear roti, dip, bite", dur: 170, phases: "grip → tear apart → dip in bowl → lift → bite → chew" },
  "sip-tea": { bn: "চায়ে ফুঁ দিয়ে চুমুক", en: "Blow on tea and sip", dur: 150, phases: "grip glass → lift → blow → pause → sip → lower" },
  "drink-water": { bn: "গ্লাসে পানি খাওয়া", en: "Drink a glass of water", dur: 110, phases: "grip → lift → tilt → swallow → lower" },
  "wipe-face": { bn: "গামছায় মুখ মোছা", en: "Wipe face with gamchha", dur: 190, phases: "lift cloth → forehead → cheek → far cheek → neck → lower" },
  "wring-cloth": { bn: "গামছা নিংড়ানো", en: "Wring out gamchha", dur: 120, phases: "grip both ends → twist → squeeze → release" },
  "shake-water": { bn: "হাত/কাপড় ঝেড়ে পানি ফেলা", en: "Shake water off", dur: 90, phases: "raise → flick ×3 → settle" },
  "close-umbrella": { bn: "ছাতা বন্ধ করে ঝাড়া", en: "Shake & close umbrella", dur: 130, phases: "lift open umbrella → shake drops → collapse → lower" },
  "phone-call": { bn: "ফোনে কথা", en: "Phone call", dur: 170, phases: "raise to ear → listen/adjust → lower" },
  "phone-check": { bn: "ফোন দেখা", en: "Check phone", dur: 120, phases: "raise → thumb scroll → pause → lower" },
  "count-notes": { bn: "টাকা গোনা", en: "Count notes", dur: 140, phases: "hold bundle → flick through → squared → pocket height" },
  "stir-pot": { bn: "হাঁড়িতে খুন্তি নাড়া", en: "Stir the pot", dur: 130, phases: "lower ladle → stir circles → lift → taste check" },
  sweep: { bn: "ঝাড়ু দেওয়া", en: "Sweep", dur: 150, phases: "set stance → sweep strokes → rest" },
  "fan-self": { bn: "হাতপাখায় বাতাস", en: "Fan oneself", dur: 120, phases: "raise fan → rhythmic fanning → lower" },
  "scratch-head": { bn: "মাথা চুলকানো", en: "Scratch head (thinking)", dur: 70, phases: "raise → scratch → lower" },
  "wipe-sweat": { bn: "ঘাম মোছা", en: "Wipe sweat from brow", dur: 80, phases: "raise → drag across brow → flick away" },
  "refuse-offer": { bn: "ভদ্রভাবে না করা", en: "Politely refuse", dur: 80, phases: "raise palm → small shake → withdraw" },
  "comfort-touch": { bn: "কাঁধে সান্ত্বনার ছোঁয়া", en: "Comforting shoulder touch", dur: 110, phases: "hesitate → reach → touch → pat → release" },
  "pull-hand-away": { bn: "হাত টেনে নেওয়া", en: "Pull hand away after rejection", dur: 70, phases: "reach → stop → recoil → hold to chest" },
};
export const ACT_KINDS = Object.keys(ACT_INFO) as ActKind[];
/** data-driven action families (src/bd2/actions.ts register themselves here) */
export const X_ACTS: Record<string, { bn: string; en: string; dur: number; phases: string; solve: (c: ActCtx) => ActOut }> = {};
export const actInfo = (k: ActKind): { bn: string; en: string; dur: number; phases: string } => (ACT_INFO as Record<string, { bn: string; en: string; dur: number; phases: string }>)[k] ?? X_ACTS[k];

export interface ActProp { hand: "L" | "R"; id: string; rot: number; s: number; v: number; dx: number; dy: number; o?: number }
export interface ActCtx {
  u: number;
  f: number;
  fs: 1 | -1;
  hs: number; // head scale in world px
  M: Pt; // mouth, world
  hand: "L" | "R";
  S: 1 | -1;
  off: "L" | "R";
  rest: Record<"L" | "R", Pt>;
  target?: Pt;
}
export interface ActOut {
  hands: Partial<Record<"L" | "R", { p: Pt; w: number }>>;
  rot: Partial<Record<"L" | "R", number>>;
  props: ActProp[];
  chew: number;
  swallow: number;
  mouthOpen: boolean;
}

const ss = (x: number) => {
  const t = Math.max(0, Math.min(1, x));
  return t * t * (3 - 2 * t);
};
const seg = (u: number, a: number, b: number) => ss((u - a) / (b - a));
const mix = (p: Pt, q: Pt, t: number): Pt => ({ x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t });
const add = (p: Pt, x: number, y: number): Pt => ({ x: p.x + x, y: p.y + y });
/** smooth keyframes: [u, point] */
const K = (u: number, keys: [number, Pt][]): Pt => {
  if (u <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    if (u <= keys[i][0]) return mix(keys[i - 1][1], keys[i][1], ss((u - keys[i - 1][0]) / (keys[i][0] - keys[i - 1][0])));
  }
  return keys[keys.length - 1][1];
};
const pulse = (u: number, a: number, b: number, c: number, d: number) => seg(u, a, b) * (1 - seg(u, c, d));

export function solveAct(kind: ActKind, c: ActCtx): ActOut {
  const xa = X_ACTS[kind as string];
  if (xa) return xa.solve(c);
  const { u, f, fs, hs, M, hand, S, off, rest } = c;
  const R = rest[hand];
  const O = rest[off];
  const out: ActOut = { hands: {}, rot: {}, props: [], chew: 0, swallow: 0, mouthOpen: false };
  const F = add(M, 0, -92 * hs); // forehead
  const cheekN = add(M, S * 62 * hs, -22 * hs); // cheek on the working-hand side
  const cheekF = add(M, -S * 62 * hs, -22 * hs);
  const neck = add(M, S * 8 * hs, 62 * hs);
  const ear = add(M, S * 74 * hs, -44 * hs);
  const crown = add(M, S * 40 * hs, -112 * hs);
  const chest = add(M, fs * 8 * hs, 132 * hs);
  const lap = add(R, fs * 40, 8);
  const plate = add(R, fs * 52, -2);
  const mouthIn = add(M, fs * 10 * hs, 10 * hs);
  const H = (h: "L" | "R", p: Pt, w = 1) => (out.hands[h] = { p, w });
  const chewAt = (a: number, b: number) => (u > a && u < b ? Math.abs(Math.sin(((u - a) / (b - a)) * Math.PI * 4)) * Math.min(1, (u - a) * 14) : 0);
  const swAt = (a: number, b: number) => (u > a && u < b ? Math.sin(((u - a) / (b - a)) * Math.PI) : 0);
  const whole = pulse(u, 0, 0.08, 0.92, 1);

  switch (kind) {
    case "eat-rice": {
      H(off, add(plate, -fs * 4, 6), whole);
      out.props.push({ hand: off, id: "steel-plate-rice", rot: 0, s: 0.9, v: 0, dx: 0, dy: 2 });
      const keys: [number, Pt][] = [
        [0, R], [0.1, add(plate, -fs * 12, -8)], [0.18, add(plate, fs * 6, -6)], [0.25, add(plate, -fs * 8, -3)], [0.31, add(plate, fs * 2, -9)],
        [0.4, add(plate, fs * 2, -34)], [0.56, mouthIn], [0.64, mouthIn], [0.74, add(M, fs * 28 * hs, 80 * hs)], [0.84, add(plate, fs * 8, -8)], [1, R],
      ];
      H(hand, K(u, keys));
      if (u > 0.3 && u < 0.6) out.props.push({ hand, id: "rice-morsel", rot: fs * -20, s: 1.1, v: 0, dx: 0, dy: -8 });
      out.mouthOpen = u > 0.5 && u < 0.62;
      out.chew = chewAt(0.64, 0.9);
      out.swallow = swAt(0.9, 0.98);
      break;
    }
    case "eat-fish": {
      H(off, add(plate, -fs * 4, 6), whole);
      out.props.push({ hand: off, id: "steel-plate-rice", rot: 0, s: 0.9, v: 0, dx: 0, dy: 2 });
      const mid = add(M, fs * 34 * hs, 70 * hs);
      const keys: [number, Pt][] = [
        [0, R], [0.08, add(plate, fs * 14, -8)], [0.15, add(plate, fs * 14, -16)], [0.24, mid], [0.32, add(mid, 0, -4)], [0.4, mid], [0.5, mouthIn], [0.56, mouthIn],
        [0.64, add(M, fs * 14 * hs, 26 * hs)], [0.69, mouthIn], [0.76, add(M, fs * 40 * hs, 50 * hs)], [0.82, add(plate, fs * 24, -4)], [0.9, add(plate, -fs * 6, -8)], [1, R],
      ];
      H(hand, K(u, keys));
      out.mouthOpen = (u > 0.48 && u < 0.56) || (u > 0.62 && u < 0.7);
      out.chew = chewAt(0.56, 0.62);
      if (u > 0.2 && u < 0.5) out.props.push({ hand, id: "rice-morsel", rot: 0, s: 0.9, v: 0, dx: 0, dy: -8 });
      if (u > 0.7 && u < 0.82) out.props.push({ hand, id: "rice-morsel", rot: 0, s: 0.4, v: 0, dx: 0, dy: -8 });
      out.swallow = swAt(0.9, 0.97);
      break;
    }
    case "tear-roti": {
      const gap = 10 + seg(u, 0.12, 0.34) * 34 - seg(u, 0.36, 0.42) * 30;
      const cc = add(chest, 0, -26);
      const rd = K(u, [[0, R], [0.12, add(cc, S * gap, 0)], [0.34, add(cc, S * gap, -4)], [0.46, add(lap, fs * 28, 10)], [0.58, add(lap, fs * 28, -20)], [0.7, mouthIn], [0.78, mouthIn], [0.9, add(M, fs * 26 * hs, 70 * hs)], [1, R]]);
      const od = K(u, [[0, O], [0.12, add(cc, -S * gap, 0)], [0.34, add(cc, -S * gap, 2)], [0.44, add(lap, -fs * 4, 8)], [0.9, add(lap, -fs * 4, 8)], [1, O]]);
      H(hand, rd);
      H(off, od);
      out.props.push({ hand: off, id: "bowl-curry", rot: 0, s: 0.8, v: 0, dx: 0, dy: u > 0.4 && u < 0.92 ? 6 : -200 });
      if (u < 0.34) out.props.push({ hand: off, id: "torn-roti-piece", rot: 10, s: 1.5, v: 0, dx: 0, dy: -4 });
      if (u > 0.34 && u < 0.72) out.props.push({ hand, id: "torn-roti-piece", rot: fs * -10, s: 1.1, v: 0, dx: 0, dy: -6 });
      out.mouthOpen = u > 0.68 && u < 0.76;
      out.chew = chewAt(0.78, 0.96);
      out.swallow = swAt(0.95, 1);
      break;
    }
    case "sip-tea":
    case "drink-water": {
      const tea = kind === "sip-tea";
      const chin = add(M, fs * 22 * hs, 30 * hs);
      const lip = add(M, fs * 14 * hs, 6 * hs);
      const keys: [number, Pt][] = tea
        ? [[0, R], [0.14, add(lap, fs * 10, -6)], [0.34, chin], [0.5, chin], [0.62, lip], [0.74, lip], [0.86, add(lap, fs * 10, -6)], [1, R]]
        : [[0, R], [0.2, chin], [0.38, lip], [0.64, lip], [0.84, add(lap, fs * 10, -6)], [1, R]];
      H(hand, K(u, keys));
      const tilt = tea ? Math.max(0, seg(u, 0.5, 0.6) - seg(u, 0.74, 0.8)) : Math.max(0, seg(u, 0.24, 0.4) - seg(u, 0.62, 0.78));
      out.rot[hand] = fs * 50 * tilt;
      out.props.push({ hand, id: tea ? "tea-glass" : "steel-glass", rot: fs * 50 * tilt, s: 1.15, v: 0, dx: 0, dy: -2 });
      out.mouthOpen = tea ? u > 0.33 && u < 0.5 : false; // blowing: round open lips
      out.swallow = tea ? swAt(0.7, 0.82) : swAt(0.5, 0.7);
      break;
    }
    case "wipe-face": {
      const sx = Math.sin(u * 28) * 38 * hs * 0.6;
      const keys: [number, Pt][] = [
        [0, R], [0.1, add(chest, S * 20, -50)], [0.2, add(F, S * 36 * hs, 8 * hs)],
        [0.26, add(F, -S * 36 * hs, 6 * hs)], [0.32, add(F, S * 36 * hs, 10 * hs)], [0.38, add(F, -S * 36 * hs, 6 * hs)],
        [0.46, add(cheekN, 0, -10 * hs)], [0.62, add(cheekN, 0, 20 * hs)], [0.7, add(cheekF, 0, -6 * hs)], [0.78, add(cheekF, 0, 22 * hs)],
        [0.84, add(neck, -S * 26 * hs, 4)], [0.9, add(neck, S * 30 * hs, 8)], [1, R],
      ];
      let p = K(u, keys);
      if (u > 0.46 && u < 0.62) p = add(p, Math.cos((u - 0.46) * 60) * 12 * hs * 0.5, Math.sin((u - 0.46) * 60) * 12 * hs * 0.5); // circular cheek rub
      if (u > 0.16 && u < 0.4) p = add(p, sx * 0.15, 0);
      H(hand, p);
      H(off, add(chest, -S * 34, -6), pulse(u, 0.04, 0.16, 0.86, 0.96));
      out.props.push({ hand, id: "gamchha-folded", rot: 40 * S + Math.sin(u * 28) * 8, s: 1.25, v: 0, dx: 0, dy: -6 });
      break;
    }
    case "wring-cloth": {
      const tw = Math.sin(u * 22);
      const ww = pulse(u, 0, 0.12, 0.88, 1);
      const sp = 40 - seg(u, 0.15, 0.7) * 16;
      const mid = add(chest, 0, 44);
      H(hand, add(mid, S * sp, -tw * 9), ww);
      H(off, add(mid, -S * sp, tw * 9), ww);
      out.rot[hand] = tw * 25;
      out.rot[off] = -tw * 25;
      out.props.push({ hand, id: "gamchha-wet", rot: 0, s: 0.0, v: 0, dx: 0, dy: 0 });
      out.props.pop();
      out.props.push({ hand, id: "gamchha-stretch", rot: tw * 6, s: 1, v: 2, dx: -S * sp, dy: 0 });
      break;
    }
    case "shake-water": {
      const fl = Math.sin(u * 3 * Math.PI * 2);
      const top = add(M, S * 90 * hs, 70 * hs);
      H(hand, add(K(u, [[0, R], [0.15, top], [0.85, top], [1, R]]), 0, fl * 26 * pulse(u, 0.1, 0.2, 0.8, 0.9)));
      out.rot[hand] = fl * 22;
      out.props.push({ hand, id: "gamchha-wet", rot: fl * 8, s: 0.9, v: 0, dx: 0, dy: 6 });
      break;
    }
    case "close-umbrella": {
      const up = add(M, S * 92 * hs, -20 * hs);
      const sh2 = Math.sin(u * 26) * pulse(u, 0.2, 0.3, 0.55, 0.62);
      H(hand, K(u, [[0, R], [0.18, up], [0.62, up], [0.8, add(up, 0, 80)], [0.92, add(lap, S * 20, 20)], [1, R]]));
      out.rot[hand] = sh2 * 14;
      out.props.push({ hand, id: "umbrella", rot: sh2 * 12 + seg(u, 0.64, 0.85) * -S * 40, s: 1, v: 0, dx: 0, dy: -20, o: 1 - seg(u, 0.55, 0.72) });
      H(off, add(chest, -S * 30, 30), pulse(u, 0.1, 0.25, 0.85, 1) * 0.5);
      break;
    }
    case "phone-call": {
      const sway = Math.sin(u * 12) * 3;
      const key: [number, Pt][] = [[0, R], [0.16, add(ear, 0, 6)], [0.84, add(ear, sway, 6)], [1, R]];
      H(hand, K(u, key));
      out.props.push({ hand, id: "smartphone", rot: S * -12, s: 1.35, v: 0, dx: -S * 6, dy: -10 });
      H(off, add(chest, -S * 30, 56), pulse(u, 0.05, 0.2, 0.85, 1) * 0.6);
      break;
    }
    case "phone-check": {
      const hold = add(chest, -S * 6, -34);
      H(off, K(u, [[0, O], [0.18, hold], [0.82, hold], [1, O]]));
      H(hand, K(u, [[0, R], [0.22, add(hold, S * 6, 12)], [0.82, add(hold, S * 6, 12)], [1, R]]), 1);
      if (u > 0.25 && u < 0.78) out.hands[hand]!.p = add(out.hands[hand]!.p, 0, Math.sin(u * 40) * 5);
      out.props.push({ hand: off, id: "smartphone", rot: 0, s: 1.4, v: 0, dx: 0, dy: -14 });
      break;
    }
    case "count-notes": {
      const hold = add(chest, -S * 18, -2);
      H(off, K(u, [[0, O], [0.14, hold], [0.86, hold], [1, O]]));
      const fl = Math.abs(Math.sin(u * 30));
      H(hand, K(u, [[0, R], [0.16, add(hold, S * 8, 6)], [0.84, add(hold, S * 8, 6)], [1, R]]));
      if (u > 0.2 && u < 0.8) out.hands[hand]!.p = add(out.hands[hand]!.p, -S * fl * 18, fl * -4);
      out.props.push({ hand: off, id: "money-notes", rot: -S * 8, s: 1.2, v: 2, dx: S * 6, dy: -12 });
      break;
    }
    case "stir-pot": {
      const cen = add(R, fs * 62, 34);
      const a = u * 30;
      H(hand, K(u, [[0, R], [0.14, cen], [0.74, cen], [0.9, mouthIn], [1, R]]));
      if (u > 0.16 && u < 0.72) out.hands[hand]!.p = add(out.hands[hand]!.p, Math.cos(a) * 14, Math.sin(a) * 6);
      H(off, add(cen, -fs * 36, -8), pulse(u, 0.05, 0.2, 0.7, 0.85) * 0.7);
      out.props.push({ hand, id: "khunti-ladle", rot: fs * 150 + Math.cos(a) * 8, s: 1.2, v: 0, dx: 0, dy: -20 });
      break;
    }
    case "sweep": {
      const sx = Math.sin(u * 17) * 34 * pulse(u, 0.1, 0.2, 0.85, 0.95);
      const g0 = add(R, fs * 54, 26);
      H(hand, add(g0, fs * sx, 0), whole);
      H(off, add(g0, fs * (sx * 0.9 + 6), -52), whole);
      out.props.push({ hand, id: "broom", rot: fs * (14 - sx * 0.5), s: 1.5, v: 0, dx: 0, dy: -70 });
      break;
    }
    case "fan-self": {
      const w = Math.sin(u * 40);
      const p0 = add(M, S * 54 * hs, 46 * hs);
      H(hand, add(K(u, [[0, R], [0.14, p0], [0.86, p0], [1, R]]), w * 10 * pulse(u, 0.14, 0.2, 0.8, 0.86), 0));
      out.props.push({ hand, id: "hand-fan-pakha", rot: S * 20 + w * 16, s: 1.5, v: 0, dx: 0, dy: -14 });
      break;
    }
    case "scratch-head": {
      const sc = Math.sin(u * 34) * 6 * pulse(u, 0.25, 0.35, 0.65, 0.75);
      H(hand, add(K(u, [[0, R], [0.25, crown], [0.75, crown], [1, R]]), sc, sc * 0.6));
      break;
    }
    case "wipe-sweat": {
      const drag = seg(u, 0.35, 0.6);
      H(hand, K(u, [[0, R], [0.3, add(F, S * 44 * hs, 12 * hs)], [0.62, add(F, -S * 30 * hs, 8 * hs)], [0.78, add(F, -S * 60 * hs, 36 * hs)], [1, R]]));
      out.rot[hand] = drag * 10;
      break;
    }
    case "refuse-offer": {
      const w = Math.sin(u * 20) * pulse(u, 0.3, 0.4, 0.7, 0.8);
      H(hand, add(K(u, [[0, R], [0.25, add(chest, fs * 62, -34)], [0.8, add(chest, fs * 62, -34)], [1, R]]), w * 10, 0));
      H(off, add(chest, -fs * 10, 24), pulse(u, 0.1, 0.25, 0.8, 0.95) * 0.7);
      break;
    }
    case "comfort-touch": {
      const t = c.target ?? add(R, fs * 80, -60);
      const stop = add(t, -fs * 40, 10);
      const pat = Math.sin(u * 22) * 4 * pulse(u, 0.5, 0.56, 0.78, 0.84);
      H(hand, add(K(u, [[0, R], [0.18, add(R, fs * 16, -10)], [0.28, add(R, fs * 14, -8)], [0.5, stop], [0.58, add(t, -fs * 8, 8)], [0.8, add(t, -fs * 8, 8)], [0.92, add(R, fs * 10, 0)], [1, R]]), 0, pat));
      break;
    }
    case "pull-hand-away": {
      const t = c.target ?? add(R, fs * 80, -20);
      H(hand, K(u, [[0, R], [0.28, add(t, -fs * 30, 0)], [0.4, add(t, -fs * 30, 0)], [0.56, add(chest, fs * 4, 10)], [0.9, add(chest, fs * 4, 10)], [1, R]]));
      out.rot[hand] = seg(u, 0.4, 0.55) * -fs * 14;
      break;
    }
  }
  void f;
  return out;
}
