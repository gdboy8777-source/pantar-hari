import type { Timeline } from "../engine/timeline";
import { geo } from "../engine/perform";
import { clamp, easeInOut, easeOut, lerp } from "../engine/math";

/**
 * CINEMATIC SHOT LANGUAGE — authored as `{ t: "shot", kind, who, to, dur }` beats.
 * A shot overrides the automatic camera director for its duration and can add rotation, focus blur,
 * letterbox bars, split panes and transitions. Everything is a pure function of (timeline, frame).
 */
export type ShotKind =
  | "push-in" | "pull-out" | "pan" | "track" | "hero-low" | "two-shot" | "over-shoulder" | "insert" | "rack-focus"
  | "whip" | "dutch" | "crane-down" | "reveal-up" | "orbit-sway" | "split"
  | "fade-black" | "iris-in" | "iris-out" | "dip-white" | "wipe-reveal";

export const SHOT_INFO: Record<ShotKind, { bn: string; en: string; use: string }> = {
  "push-in": { bn: "ধীরে এগিয়ে যাওয়া", en: "Slow push-in", use: "rising emotion, realisation" },
  "pull-out": { bn: "পিছিয়ে আসা", en: "Pull-out reveal", use: "isolation, context reveal" },
  pan: { bn: "প্যান", en: "Pan between people", use: "connect two subjects" },
  track: { bn: "অনুসরণ (ট্র্যাকিং)", en: "Tracking shot", use: "walking, arriving, departing" },
  "hero-low": { bn: "লো-অ্যাঙ্গেল হিরো", en: "Low-angle hero shot", use: "dignity, pride, hero moment" },
  "two-shot": { bn: "টু-শট", en: "Two-shot", use: "shared scene, relationship" },
  "over-shoulder": { bn: "কাঁধের ওপর দিয়ে", en: "Over-the-shoulder", use: "intimate dialogue (foreground blurred)" },
  insert: { bn: "ইনসার্ট ক্লোজ-আপ", en: "Insert close-up", use: "hands, food, money, objects" },
  "rack-focus": { bn: "ফোকাস টানা", en: "Rack focus", use: "shift attention between people" },
  whip: { bn: "হুইপ প্যান", en: "Whip pan", use: "energetic cut, surprise" },
  dutch: { bn: "কাত ক্যামেরা", en: "Dutch tilt", use: "unease, tension" },
  "crane-down": { bn: "ক্রেন-ডাউন", en: "Crane down", use: "establishing a place" },
  "reveal-up": { bn: "নিচ থেকে ওপরে রিভিল", en: "Tilt-up reveal", use: "character introduction" },
  "orbit-sway": { bn: "পার্শ্ব-দোলন", en: "Parallax sway", use: "beauty, atmosphere" },
  split: { bn: "স্প্লিট স্ক্রিন", en: "Split screen", use: "phone calls, parallel action" },
  "fade-black": { bn: "ফেড টু ব্ল্যাক", en: "Fade to black", use: "ending, time jump" },
  "iris-in": { bn: "আইরিস ইন", en: "Iris-in", use: "focus attention, classic reveal" },
  "iris-out": { bn: "আইরিস আউট", en: "Iris-out", use: "scene closing" },
  "dip-white": { bn: "সাদা ঝলক", en: "Dip to white", use: "thunder, memory, flashbulb" },
  "wipe-reveal": { bn: "ওয়াইপ", en: "Wipe reveal", use: "time or place change" },
};

export interface ShotRec { blur?: number; relax?: number; f0: number; f1: number; kind: ShotKind; who?: string; to?: string; z?: number; z2?: number; amount?: number }
export interface CamBase { cx: number; cy: number; z: number }
export interface Cam extends CamBase {
  rot?: number;
  /** px of blur on the background layers / on actors listed in `dim` */
  blurBg?: number;
  blurDim?: { ids: string[]; px: number };
  bars?: number; // letterbox 0..1
  overlay?: { kind: "fade" | "iris" | "white" | "wipe"; p: number; at?: { x: number; y: number } };
  split?: { a: CamBase; b: CamBase; p: number };
  shot?: ShotKind;
}

const head = (tl: Timeline, id: string | undefined, f: number) => {
  if (!id || !tl.by[id]) return null;
  const g = geo(tl, id, f);
  return { x: g.x, y: g.y - 150, feet: g.y, dir: g.dir.x };
};
const fit = (a: { x: number; y: number }, b: { x: number; y: number }, pad = 560) => {
  const span = Math.abs(a.x - b.x) + pad;
  return clamp((1920 * 0.9) / span, 1, 1.9);
};
const keepIn = (tl: Timeline, c: CamBase): CamBase => {
  const h = 540 / c.z;
  return {
    z: c.z,
    cx: clamp(c.cx, tl.scene.bounds.x0 + 960 / c.z - 60, tl.scene.bounds.x1 - 960 / c.z + 60),
    cy: clamp(c.cy, h - 40, 1080 - h + 40),
  };
};

export function applyShots(tl: Timeline, f: number, base: CamBase): Cam {
  const shots = tl.shots;
  if (!shots || !shots.length) return base;
  let cam: Cam = base;
  for (const s of shots) {
    if (f < s.f0 - 0 || f > s.f1) continue;
    const u = clamp((f - s.f0) / Math.max(1, s.f1 - s.f0), 0, 1);
    const e = easeInOut(u);
    const A = head(tl, s.who, f);
    const B = head(tl, s.to, f);
    const mid = A && B ? { x: (A.x + B.x) / 2, y: (A.y + B.y) / 2 } : A ?? B ?? { x: base.cx, y: base.cy };
    switch (s.kind) {
      case "push-in": {
        const z0 = s.z ?? Math.max(1.12, base.z);
        const z1 = s.z2 ?? z0 * 1.42;
        const c = A ?? mid;
        cam = { ...keepIn(tl, { cx: lerp(base.cx, c.x, 0.9), cy: lerp(base.cy, c.y + 20, 0.9), z: lerp(z0, z1, e) }), shot: s.kind };
        break;
      }
      case "pull-out": {
        const z0 = s.z ?? 1.7;
        const z1 = s.z2 ?? 1.0;
        const c = A ?? mid;
        cam = { ...keepIn(tl, { cx: lerp(c.x, 960, e * 0.9), cy: lerp(c.y + 20, 560, e), z: lerp(z0, z1, e) }), shot: s.kind };
        break;
      }
      case "pan": {
        const z = s.z ?? 1.35;
        const p = A ?? mid;
        const q = B ?? mid;
        cam = { ...keepIn(tl, { cx: lerp(p.x, q.x, e), cy: lerp(p.y + 30, q.y + 30, e), z }), shot: s.kind };
        break;
      }
      case "track": {
        const z = s.z ?? 1.22;
        const p = A ?? mid;
        cam = { ...keepIn(tl, { cx: p.x + (A?.dir ?? 0) * 140, cy: p.y + 70, z }), shot: s.kind };
        break;
      }
      case "hero-low": {
        const p = A ?? mid;
        const z = lerp(s.z ?? 1.22, s.z2 ?? 1.4, e);
        cam = { ...keepIn(tl, { cx: p.x, cy: p.y + 150 - e * 40, z }), rot: -1.4, bars: 1, shot: s.kind };
        break;
      }
      case "two-shot": {
        const z = s.z ?? (A && B ? fit(A, B) : 1.3);
        cam = { ...keepIn(tl, { cx: mid.x, cy: mid.y + 60, z: lerp(z, z * 1.06, e) }), shot: s.kind };
        break;
      }
      case "over-shoulder": {
        const p = B ?? mid;
        const fg = A ?? mid;
        const dir = Math.sign(p.x - fg.x) || 1;
        cam = { ...keepIn(tl, { cx: p.x - dir * 120, cy: p.y + 40, z: s.z ?? 1.65 }), blurDim: s.blur && s.who ? { ids: [s.who], px: s.blur } : undefined, shot: s.kind };
        break;
      }
      case "insert": {
        const p = A ?? mid;
        cam = { ...keepIn(tl, { cx: p.x + (A?.dir ?? 0) * 20, cy: p.y + (s.amount ?? 70), z: lerp(s.z ?? 2.2, s.z2 ?? 2.4, e) }), blurBg: s.blur ? s.blur : undefined, bars: 0.6, shot: s.kind };
        break;
      }
      case "rack-focus": {
        const z = s.z ?? (A && B ? fit(A, B, 640) : 1.3);
        const toB = e > 0.5;
        const soft = toB ? s.who : s.to;
        const amt = Math.abs(e - 0.5) * 2;
        // AUTHORED rack focus: only the named out-of-focus target is softened, capped, no background blur. If that target is
        // absent from this world, fall back to sharp (never hunt / pulse).
        const live = !!soft && !!tl.by[soft] && f >= tl.init[soft].appear;
        const px = Math.min(5, (s.blur ?? 3.5) * Math.pow(amt, 0.6));
        cam = { ...keepIn(tl, { cx: mid.x, cy: mid.y + 60, z }), blurDim: live ? { ids: [soft!], px } : undefined, shot: s.kind };
        break;
      }
      case "whip": {
        const p = A ?? mid;
        const q = B ?? mid;
        const k = easeOut(u);
        const mb = Math.sin(u * Math.PI);
        cam = { ...keepIn(tl, { cx: lerp(p.x, q.x, k), cy: lerp(p.y + 40, q.y + 40, k), z: s.z ?? 1.25 }), blurBg: s.blur ? mb * s.blur : undefined, blurDim: s.blur ? { ids: Object.keys(tl.by), px: mb * s.blur } : undefined, shot: s.kind };
        break;
      }
      case "dutch": {
        const p = A ?? mid;
        cam = { ...keepIn(tl, { cx: p.x, cy: p.y + 60, z: lerp(s.z ?? 1.4, s.z2 ?? 1.5, e) }), rot: (s.amount ?? 4) * Math.min(1, u * 5), shot: s.kind };
        break;
      }
      case "crane-down": {
        const p = A ?? { x: 960, y: 700 };
        cam = { ...keepIn(tl, { cx: lerp(960, p.x, e), cy: lerp(300, p.y + 80, e), z: lerp(1.0, s.z ?? 1.2, e) }), shot: s.kind };
        break;
      }
      case "reveal-up": {
        const p = A ?? mid;
        cam = { ...keepIn(tl, { cx: p.x, cy: lerp(p.y + 260, p.y + 20, easeOut(u)), z: s.z ?? 1.5 }), bars: 0.8, shot: s.kind };
        break;
      }
      case "orbit-sway": {
        const p = A ?? mid;
        cam = { ...keepIn(tl, { cx: p.x + Math.sin(u * Math.PI * 2) * 90, cy: p.y + 60, z: lerp(s.z ?? 1.18, s.z2 ?? 1.3, e) }), rot: Math.sin(u * Math.PI * 2) * 0.9, bars: 1, shot: s.kind };
        break;
      }
      case "split": {
        const a = A ?? mid;
        const b = B ?? mid;
        const pa = keepIn(tl, { cx: a.x, cy: a.y + 50, z: s.z ?? 1.5 });
        const pb = keepIn(tl, { cx: b.x, cy: b.y + 50, z: s.z ?? 1.5 });
        cam = { ...pa, split: { a: pa, b: pb, p: Math.min(1, u * 8) * (1 - Math.max(0, (u - 0.92) / 0.08)) }, shot: s.kind };
        break;
      }
      case "fade-black":
        cam = { ...cam, overlay: { kind: "fade", p: easeInOut(u) } };
        break;
      case "iris-in": {
        const p = A ?? mid;
        cam = { ...cam, overlay: { kind: "iris", p: 1 - easeOut(u), at: p } };
        break;
      }
      case "iris-out": {
        const p = A ?? mid;
        cam = { ...cam, overlay: { kind: "iris", p: easeInOut(u), at: p } };
        break;
      }
      case "dip-white":
        cam = { ...cam, overlay: { kind: "white", p: Math.sin(u * Math.PI) } };
        break;
      case "wipe-reveal":
        cam = { ...cam, overlay: { kind: "wipe", p: 1 - easeInOut(u) } };
        break;
    }
    // bubble-safety relaxation: pull a too-tight authored shot back toward the (proven safe) director framing
    if (s.relax !== undefined && s.relax < 1 && !cam.split && cam !== base) {
      const k = s.relax;
      cam = { ...cam, z: Math.max(1, 1 + (cam.z - 1) * k), cx: lerp(base.cx, cam.cx, k), cy: lerp(base.cy, cam.cy, k), bars: cam.bars ? cam.bars * k : cam.bars };
    }
  }
  return cam;
}

export function shotsOf(tl: Timeline) {
  return tl.shots ?? [];
}
