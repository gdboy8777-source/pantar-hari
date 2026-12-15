import type { CharSpec, Emotion, Hand, MouthShape, Pt, PropKind, SceneCtx } from "./types";
import type { Timeline, LineRec, NarrRec, MoveRec } from "./timeline";
import { SEATS, RESTS, SEAT_FOOT_DEPTH, seatKindOf, seatPose, sitTrajectory, lyingPose, type RestKind, type SeatKind, type SeatPose } from "../bd2/seating";
import { arcAt, footAt, sitFracAt, smooth01, trackPos } from "./nav";
import { clamp, frand, lerp, lerpPt, pulse, ramp } from "./math";
import { Dims, FACES, Face, PROP_INFO, SHIN, THIGH, depthScale, gestureOffset, headCenterY, mixFace, scaleFace, standPelvis } from "./skeleton";
import { FootView, mouthLocal, shoulderAt } from "./rig";
import { empathyOf } from "./behaviour";
import type { Profile } from "./profiles";
import { solveAct, type ActProp } from "../bd/acts";

// ───────────────────────── per-frame evaluators ─────────────────────────
export const posAt = (tl: Timeline, id: string, f: number) => trackPos(tl.init[id], tl.by[id].moves, f);
export const sitAt = (tl: Timeline, id: string, f: number) => sitFracAt(tl.init[id].sit, tl.init[id].seat, tl.by[id].posts, f);

export interface Geo {
  x: number;
  y: number; // root world y incl. boat float
  ry: number; // root world y without float
  s: number;
  P: number;
  sit: number;
  visible: boolean;
  moving: MoveRec | null;
  dir: Pt;
  speed01: number;
  phase01: number;
  stepIdx: number;
  bob: number;
  lie: number;
  restKind?: RestKind;
  lieSide: 1 | -1;
  sitLean: number;
  seatKind: SeatKind;
  seatPose: SeatPose;
  /** pelvis offset (local units, signed along x) from the spot anchor so the thigh stays on the seat */
  seatDX: number;
  seatFace: 1 | -1;
  seatSpot?: string;
}

/** the Spot an actor is (or is about to be) seated at, resolved from the compiled posts at frame f */
export function seatSpotAt(tl: Timeline, id: string, f: number) {
  let spot = tl.init[id].spot;
  for (const p of tl.by[id].posts) if (f >= p.f0 && p.spot) spot = tl.scene.spots.find((x) => x.id === p.spot) ?? spot;
  return spot;
}

/** 0 = not lying … 1 = lying, from the lie / wake posts */
export function lieAt(tl: Timeline, id: string, f: number) {
  let v = 0;
  let rest: RestKind | undefined;
  let side: 1 | -1 = 1;
  for (const p of tl.by[id].posts) {
    const target = p.to === "lie" ? 1 : 0;
    if (p.to === "lie") {
      const sp = tl.scene.spots.find((x) => x.id === p.spot);
      rest = sp?.rest;
      side = sp ? ((-sp.face) as 1 | -1) : 1;
    }
    if (f >= p.f1) v = target;
    else if (f >= p.f0) {
      v = lerp(v, target, smooth01((f - p.f0) / Math.max(1, p.f1 - p.f0)));
      break;
    } else break;
  }
  return { lie: v, rest, side };
}

export function geo(tl: Timeline, id: string, f: number): Geo {
  const p = posAt(tl, id, f);
  const { sit, seat } = sitAt(tl, id, f);
  const fy = p.floats && tl.scene.floatAt ? tl.scene.floatAt(f) : 0;
  const s = depthScale(tl.scene, p.pos.y) * tl.cast.find((c) => c.id === id)!.spec.scale;
  const d = tl.dims[id];
  const prof = tl.profiles[id];
  const mv = p.moving;
  let speed01 = 0;
  let bob = 0;
  let phase01 = 0;
  let stepIdx = 0;
  if (mv && mv.kind === "walk" && mv.geo) {
    const g = mv.geo;
    const v = arcAt(g, f + 1) - arcAt(g, f);
    speed01 = clamp(v / (6.2 * s * prof.speed), 0, 1.15);
    const prog = (p.arc * mv.M) / Math.max(1, g.len) + 0.5;
    stepIdx = Math.floor(prog);
    phase01 = prog - stepIdx;
    const edge = smooth01((f - g.t0) / 6) * smooth01((g.t0 + g.T - f) / 6);
    bob = -(1 - Math.sin(Math.PI * phase01)) * (7 + 3 * prof.bounce) * edge; // pelvis dips at double support, straightens mid-step
  }
  const seatLocal = seat / s;
  const seatSpot = seatSpotAt(tl, id, f);
  const seatKind = seatKindOf(seatSpot, String(tl.scene.id)); // explicit Spot.seat wins; legacy seatH inference is only a fallback
  const surf = SEATS[seatKind];
  const pose = seatPose(d, surf, seatLocal, SEAT_FOOT_DEPTH, s);
  const tr = sitTrajectory(sit, standPelvis(d), pose.P, surf);
  const rs = lieAt(tl, id, f);
  let P = tr.P + bob;
  if (rs.lie > 0.0005 && rs.rest) P = lerp(P, lyingPose(d, RESTS[rs.rest]).P, rs.lie);
  // lying: the sitter swings back ONTO the bed so the feet end at the front edge and the head lands on the pillow
  let lyingShift = 0;
  if (rs.lie > 0.0005 && rs.rest) {
    const lp = lyingPose(d, RESTS[rs.rest], hashPose(id));
    const midFrac = (surf.pelvisFrac[0] + surf.pelvisFrac[1]) / 2;
    lyingShift = rs.side * Math.max(0, lp.legExt * s + 44 - midFrac * surf.depth) * smooth01(rs.lie);
  }
  return { x: p.pos.x + lyingShift, y: p.pos.y + fy, ry: p.pos.y, s, P, sit, visible: f >= tl.init[id].appear - 1, moving: mv, dir: p.dir, speed01, phase01, stepIdx, bob, lie: rs.lie, restKind: rs.rest, lieSide: rs.side, sitLean: tr.lean * (sit > 0.001 && sit < 0.999 ? 1 : 0), seatKind, seatPose: pose, seatDX: seatSpot.face * pose.pelvisDX * smooth01(sit) * (1 - rs.lie), seatFace: seatSpot.face, seatSpot: seatSpot.id };
}

export function headWorld(tl: Timeline, id: string, f: number): Pt {
  const g = geo(tl, id, f);
  return { x: g.x, y: g.y + headCenterY(tl.dims[id], g.P) * g.s };
}

export function surfaceAt(tl: Timeline, f: number) {
  const out: { pid: number; kind: PropKind; at: Pt; fall: number; from?: Pt }[] = [];
  for (const r of tl.surface) {
    if (f < r.f0 || f >= r.f1) continue;
    let fall = 1;
    let from: Pt | undefined;
    if (r.fallFrom) {
      fall = clamp((f - r.f0) / 16, 0, 1);
      if (fall < 1) {
        const af = actorFrame(tl, r.fallFrom.who, r.f0);
        const sol = handWorldOf(af, r.fallFrom.hand);
        from = sol;
      }
    }
    out.push({ pid: r.pid, kind: r.kind, at: r.at, fall, from });
  }
  return out;
}

function handWorldOf(a: ActorFrame, h: Hand): Pt {
  const S: 1 | -1 = h === "R" ? 1 : -1;
  const sh = shoulderAt(a.d, S, a.P, a.bodyTurn, a.lean);
  const o = a.arms[h];
  return { x: a.x + (sh.x + o.x) * a.s, y: a.y + (sh.y + o.y) * a.s };
}

function resolveTarget(tl: Timeline, name: string, f: number): Pt | null {
  if (tl.by[name]) {
    if (f < tl.init[name].appear) return null;
    return headWorld(tl, name, f);
  }
  if (name.startsWith("floor-drop-")) {
    const pid = Number(name.slice(11));
    const r = tl.surface.find((x) => x.pid === pid);
    return r ? r.at : null;
  }
  return tl.scene.points[name] ?? null;
}

function aside(me: Pt, key: string, up: boolean): Pt {
  const dir = frand(key, 1) > 0.5 ? 1 : -1;
  return up ? { x: me.x + dir * 260, y: me.y - 190 } : { x: me.x + dir * 380, y: me.y + 110 };
}

function lastCounterpart(tl: Timeline, id: string, f: number): string | null {
  let best: LineRec | null = null;
  for (const l of tl.lines) if (l.end < f && (l.who === id || l.to.includes(id)) && (!best || l.end > best.end)) best = l;
  if (!best) return null;
  if (best.who !== id) return best.who;
  return best.to.find((n) => tl.by[n]) ?? null;
}

function rawTarget(tl: Timeline, id: string, f: number): Pt {
  const me = headWorld(tl, id, f);
  const p = tl.profiles[id];
  const away = 1 - p.eyeContact;
  const T = tl.by[id];
  for (const o of T.looks) {
    if (f >= o.f0 && f < o.f1) {
      const t = resolveTarget(tl, o.target, f);
      if (t) return t;
    }
  }
  for (const u of T.uses) {
    if (f < u.f0 || f > u.f1) continue;
    const partner = resolveTarget(tl, lastCounterpart(tl, id, f) ?? tl.defTarget[id], f);
    const faceDir = partner && partner.x < me.x ? -1 : 1;
    if (u.kind === "write") return { x: me.x + faceDir * 30, y: me.y + 190 };
    if (u.kind === "eat") {
      const k = (f - u.f0) % 78;
      if (k < 34) return { x: me.x + faceDir * 40, y: me.y + 170 };
    }
  }
  for (const e of tl.exch) {
    if ((e.from === id || e.to === id) && f >= e.f0 - 6 && f <= e.f1) {
      const t = resolveTarget(tl, e.from === id ? e.to : e.from, f);
      if (t) return t;
    }
  }
  const mine = tl.lines.find((l) => l.who === id && f >= l.start && f <= l.end);
  if (mine) {
    const t = f - mine.start;
    if (t < 9 && frand(id + mine.start, 7) < 0.95 - p.eyeContact * 0.6) return aside(me, id + mine.start, true);
    const beat = Math.floor(f / 46);
    if (f % 46 < 8 && frand(id + "av", beat) < away * 0.85 && mine.end - f > 14) return aside(me, id + beat, false);
    const idx = Math.min(mine.to.length - 1, Math.floor(((f - mine.start) / (mine.end - mine.start + 1)) * mine.to.length));
    const t2 = mine.to.length ? resolveTarget(tl, mine.to[Math.max(0, idx)], f) : null;
    if (t2) return t2;
  }
  const g = geo(tl, id, f);
  if (g.moving && g.moving.kind === "walk") return { x: g.moving.to.x, y: me.y };
  const otherLine = tl.lines.find((l) => l.who !== id && f >= l.start - 7 && f <= l.end + 6 && tl.init[l.who] && f >= tl.init[l.who].appear);
  if (otherLine) {
    const beat = Math.floor(f / 52);
    const phase = (f + Math.floor(frand(id, 3) * 30)) % 52;
    if (phase < 9 && frand(id + "lv", beat) < away * 0.8 && f - otherLine.start > 20 && otherLine.end - f > 20) return aside(me, id + beat, false);
    const t = resolveTarget(tl, otherLine.who, f);
    if (t) return t;
  }
  const phase = (f + Math.floor(frand(id + "i", 1) * 60)) % 118;
  if (phase < 12 && frand(id + "idle", Math.floor(f / 118)) < 0.35 + away * 0.5) return aside(me, id + Math.floor(f / 118), phase < 6);
  const cp = lastCounterpart(tl, id, f) ?? tl.defTarget[id];
  return resolveTarget(tl, cp, f) ?? { x: me.x + 300, y: me.y };
}

function smoothTarget(tl: Timeline, id: string, f: number, n: number): Pt {
  let sx = 0;
  let sy = 0;
  for (let k = 0; k < n; k++) {
    const p = rawTarget(tl, id, f - k);
    sx += p.x;
    sy += p.y;
  }
  return { x: sx / n, y: sy / n };
}

export function emotionAt(tl: Timeline, id: string, f: number): Emotion {
  let e: Emotion = "neutral";
  for (const k of tl.by[id].emos) if (k.f <= f) e = k.emo;
  if (e === "neutral" || e === "happy") {
    const l = tl.lines.find((x) => x.who !== id && x.to.includes(id) && x.emo && f >= x.start + 10 + tl.profiles[id].reactLatency && f <= x.end + 24);
    if (l?.emo) return empathyOf(e, l.emo, tl.profiles[id]);
  }
  return e;
}

/** continuous face controls: smooth transitions between keyed emotions, mixed feelings, personality scaling */
export function faceAt(tl: Timeline, id: string, f: number): { face: Face; emo: Emotion } {
  const keys = tl.by[id].emos;
  const prof = tl.profiles[id];
  const ctrl = (i: number): Face => {
    const e = keys[i];
    return e.emo2 ? mixFace(FACES[e.emo], FACES[e.emo2], e.mix ?? 0.35) : FACES[e.emo];
  };
  let k = -1;
  for (let i = 0; i < keys.length; i++) if (keys[i].f <= f) k = i;
  let fc = FACES.neutral;
  if (k >= 0) {
    const prev = k > 0 ? ctrl(k - 1) : FACES.neutral;
    fc = mixFace(prev, ctrl(k), smooth01((f - keys[k].f) / 9));
  }
  const emo = emotionAt(tl, id, f);
  const base = k >= 0 ? keys[k].emo : "neutral";
  if (emo !== base) {
    const l = tl.lines.find((x) => x.who !== id && x.to.includes(id) && x.emo && f >= x.start + 10 && f <= x.end + 24);
    const w = l ? smooth01((f - (l.start + 10 + prof.reactLatency)) / 10) * 0.6 : 0;
    fc = mixFace(fc, FACES[emo], w);
  }
  fc = scaleFace(fc, prof.expressiveness);
  const a = prof.asym;
  fc = { ...fc, browLy: fc.browLy + a * 1.6, browRy: fc.browRy - a * 1.2, lidL: fc.lidL + a * 0.02, skew: fc.skew + a * 0.08 };
  return { face: fc, emo };
}

function blinkAt(tl: Timeline, id: string, f: number, extraSlow: number): number {
  const p = tl.profiles[id];
  const P = p.blinkPeriod;
  const blinkShape = (d: number) => (d >= 0 && d < 6 ? 1 - Math.abs(d - 2.5) / 3 : 0);
  const k = Math.floor(f / P);
  const start = k * P + Math.floor(frand(id + "b", k) * P * 0.8);
  let b = blinkShape(f - start);
  if (frand(id + "bd", k) < 0.16) b = Math.max(b, blinkShape(f - start - 9)); // occasional double blink
  for (const l of tl.lines) if (l.who === id) b = Math.max(b, blinkShape(f - (l.end + 3)) * 0.9);
  for (const o of tl.by[id].looks) if (frand(id + "lb", o.f0) < 0.6) b = Math.max(b, blinkShape(f - (o.f0 + 1)) * 0.85); // blink with gaze shifts
  return Math.max(b, extraSlow);
}

function reactAt(tl: Timeline, id: string, f: number) {
  const o = { nodY: 0, shakeX: 0, tilt: 0, bounce: 0, laugh: false, brow: 0, smile: 0, slowBlink: 0, lean: 0 };
  for (const r of tl.by[id].reacts) {
    if (f < r.f0 || f > r.f1) continue;
    const u = (f - r.f0) / Math.max(1, r.f1 - r.f0);
    const env = Math.sin(u * Math.PI);
    switch (r.kind) {
      case "nod":
        o.nodY += Math.abs(Math.sin(u * Math.PI * 2)) * 8;
        break;
      case "shake":
        o.shakeX += Math.sin(u * Math.PI * 4) * 9;
        break;
      case "gasp":
        o.nodY -= env * 9;
        break;
      case "sigh":
        o.nodY += env * 11;
        break;
      case "tilt":
        o.tilt += env * 7;
        break;
      case "brow":
        o.brow += env;
        break;
      case "smile":
        o.smile += env;
        break;
      case "slowblink":
        o.slowBlink = Math.max(o.slowBlink, Math.min(1, env * 1.6));
        break;
      case "leanin":
        o.lean += env * 7;
        break;
      case "startle":
        o.nodY -= Math.exp(-u * 4) * 8;
        o.lean -= env * 5;
        o.brow += env;
        break;
      case "back":
        o.lean -= env * 8;
        break;
      case "laugh":
        o.laugh = true;
        o.bounce += Math.sin(f * 0.95) * 3.4 * Math.min(1, env * 3);
        o.tilt -= 5 * Math.min(1, env * 3);
        break;
    }
  }
  return o;
}

export function holdsAt(tl: Timeline, id: string, f: number) {
  return tl.by[id].holds.filter((h) => f >= h.f0 && f < h.f1);
}

export interface HoldView {
  kind: PropKind;
  hand: Hand | "both";
  rot: number;
  /** umbrella state: 1 open … 0 closed, -1 = drawn by an act instead */
  open?: number;
  rain?: boolean;
  wet?: number;
  wind?: number;
}

export interface ActorFrame {
  id: string;
  spec: CharSpec;
  d: Dims;
  prof: Profile;
  x: number;
  y: number;
  s: number;
  visible: boolean;
  turn: number;
  bodyTurn: number;
  face: 1 | -1;
  sit: number;
  P: number;
  walk: number;
  moving: boolean;
  fc: Face;
  emo: Emotion;
  blink: number;
  mouth: { shape: MouthShape; speaking: boolean };
  chew: number;
  swallow: number;
  laugh: boolean;
  eye: Pt;
  target: Pt;
  tilt: number;
  nodY: number;
  shakeX: number;
  bob: number;
  px: number;
  lean: number;
  arms: { L: Pt; R: Pt };
  holds: HoldView[];
  bite: { hand: Hand; size: number } | null;
  actProps: ActProp[];
  litCandle: boolean;
  showBackpack: boolean;
  breath: number;
  sitFace: 1 | -1;
  feet: { L: FootView; R: FootView };
  eyeY: number;
  /** lying / sleeping: 0..1, side the head lies on (+1 = screen-right), surface art */
  lie: number;
  lieSide: 1 | -1;
  rest?: RestKind;
  seatKind: SeatKind;
  seatPose: SeatPose;
  seatSpot?: string;
}

const r01 = (u: number, a: number, b: number) => smooth01((u - a) / (b - a));
const p01 = (u: number, a: number, b: number, c: number, d: number) => r01(u, a, b) * (1 - r01(u, c, d));
const scaleOff = (p: Pt, k: number): Pt => ({ x: p.x * k, y: p.y * k });
const blendPt = (a: Pt, b: Pt, w: number): Pt => lerpPt(a, b, clamp(w, 0, 1));

function feetOf(tl: Timeline, id: string, f: number, g: Geo, d: Dims): { L: FootView; R: FootView } {
  const fy = g.y - g.ry;
  const mk = (S: 1 | -1): FootView => {
    const lat = (20 * d.w + 8) * g.s;
    let wx: number;
    let wy: number;
    let lift = 0;
    let pitch = 0;
    let planted = true;
    const T = tl.by[id];
    const mv = T.moves.find((m) => m.kind === "walk" && f >= m.f0 && f <= m.f1);
    const inPost = T.posts.find((p) => f >= p.f0 && f <= p.f1);
    if (mv) {
      const fs = footAt(mv.steps, S, f, { x: mv.from.x + S * lat, y: mv.from.y });
      wx = fs.p.x;
      wy = fs.p.y;
      lift = fs.lift;
      pitch = fs.pitch;
      planted = fs.planted;
    } else if (g.sit > 0.0005 || inPost) {
      let stand = tl.init[id].stand;
      for (const p of T.posts) if (f >= p.f0) stand = p.stand;
      const sS = depthScale(tl.scene, stand.y) * tl.cast.find((c) => c.id === id)!.spec.scale;
      wx = stand.x + S * (20 * d.w + 8) * sS;
      wy = stand.y;
      if (g.seatPose.support === "dangle") {
        // declared dangling feet (small body on a tall seat): hang at the solved height with a gentle swing, never "planted"
        const hang = g.seatPose.supportH * smooth01(g.sit);
        lift = hang / 20 + Math.sin(f / 11 + S * 1.7) * 0.08 * smooth01(g.sit);
        planted = g.sit < 0.35;
      }
    } else {
      wx = g.x + S * lat;
      wy = g.ry;
    }
    return { x: (wx - g.x) / g.s, y: (wy - g.ry) / g.s, lift, pitch, planted, wx, wy: wy + fy };
  };
  return { L: mk(-1), R: mk(1) };
}

interface ArmPass {
  arms: { L: Pt; R: Pt };
  rot: { L: number; R: number };
  bite: { hand: Hand; size: number } | null;
  chew: number;
  swallow: number;
  mouthOpen: boolean;
  actProps: ActProp[];
}

export const PEN_TIP = { x: 9, y: 26 }; // pen tip relative to the gripping hand (mirrored for the left hand)
export const NOTE_ROT = 15; // degrees the notebook is tilted towards the writer
export const PAGE = { w: 60, h: 68, cy: -36 }; // writable page area in notebook art space

/** where a page-space point (u,v ∈ ±½ page) lies in the world, given the notebook hand position */
export function pageWorld(hand: Pt, s: number, faceSign: number, u: number, v: number): Pt {
  const r = (-faceSign * NOTE_ROT * Math.PI) / 180;
  const px = u;
  const py = v + PAGE.cy;
  return { x: hand.x + s * (px * Math.cos(r) - py * Math.sin(r)), y: hand.y + s * (px * Math.sin(r) + py * Math.cos(r)) };
}

export function pageSweep(f: number, f0: number, f1: number) {
  const prog = clamp((f - f0) / Math.max(1, f1 - f0), 0, 1);
  const line = Math.floor(prog * 6.5);
  const within = ((f - f0) % 24) / 24;
  const u = (within < 0.5 ? within * 2 : 2 - within * 2) * 46 - 23;
  const v = -26 + line * 9 + Math.sin(f * 0.9) * 1.2;
  return { u, v: clamp(v, -30, 30) };
}

function armsOf(tl: Timeline, id: string, f: number, g: Geo, d: Dims, bodyTurn: number, lean: number, faceSign: 1 | -1, head: Parameters<typeof mouthLocal>[0], feet: { L: FootView; R: FootView }): ArmPass {
  const prof = tl.profiles[id];
  const holds = holdsAt(tl, id, f);
  const T = tl.by[id];
  const pose: Record<Hand, Pt> = { L: { x: 0, y: 0 }, R: { x: 0, y: 0 } };
  const rot: Record<Hand, number> = { L: 0, R: 0 };
  const sh = (S: 1 | -1) => shoulderAt(d, S, g.P, bodyTurn, lean);
  const worldToOff = (W: Pt, S: 1 | -1): Pt => {
    const s0 = sh(S);
    return { x: (W.x - g.x) / g.s - s0.x, y: (W.y - g.y) / g.s - s0.y };
  };
  const offToWorld = (o: Pt, S: 1 | -1): Pt => {
    const s0 = sh(S);
    return { x: g.x + (s0.x + o.x) * g.s, y: g.y + (s0.y + o.y) * g.s };
  };
  const heldOf: Record<Hand, ReturnType<typeof holdsAt>[number] | undefined> = { L: undefined, R: undefined };
  for (const h of ["L", "R"] as Hand[]) heldOf[h] = holds.find((x) => x.hand === h && PROP_INFO[x.kind].mode === "one");
  const heldBoth = holds.find((x) => x.hand === "both");
  const dirx = Math.abs(g.dir.x) > 0.2 ? Math.sign(g.dir.x) : faceSign;

  // ── pass 1: base pose per hand (hold / walk swing / idle) + gestures + reaches + handoffs
  for (const hand of ["L", "R"] as Hand[]) {
    const S: 1 | -1 = hand === "R" ? 1 : -1;
    const heldOne = heldOf[hand];
    let p: Pt;
    if (heldBoth) {
      const info = PROP_INFO[heldBoth.kind];
      p = { x: S * ((info.half ?? 56) - 50 * d.w), y: info.down };
    } else if (heldOne) {
      const info = PROP_INFO[heldOne.kind];
      p = { x: S * info.out, y: info.down };
      if (heldOne.kind === "notebook") p = { x: S * -4, y: 82 };
    } else if (g.moving && g.speed01 > 0.04) {
      const opp = S > 0 ? feet.L : feet.R;
      const sw = clamp((opp.x * g.dir.x + opp.y * g.dir.y) / 31, -1.3, 1.3) * g.speed01;
      p = scaleOff({ x: S * 16 + dirx * sw * 28 * prof.armSwing, y: 126 - Math.abs(sw) * 9 }, d.arm);
    } else {
      const idle = Math.sin(f / 31 + (S > 0 ? 0 : 2)) * 2;
      p = scaleOff({ x: S * 16, y: 126 + idle }, d.arm);
    }
    for (const gr of T.gests) {
      if (f < gr.f0 - 6 || f > gr.f1 + 6) continue;
      if (gr.hand !== "both" && gr.hand !== hand) continue;
      if (heldOne || heldBoth) continue;
      const w = pulse(f, gr.f0 - 6, gr.f0 + 4, gr.f1 - 4, gr.f1 + 6);
      let vec: Pt | undefined;
      if (gr.g === "point" && gr.pointAt) {
        const tg = resolveTarget(tl, gr.pointAt, f);
        if (tg) {
          const s0 = sh(S);
          const dx = tg.x - (g.x + s0.x * g.s);
          const dy = tg.y - (g.y + s0.y * g.s);
          const len = Math.hypot(dx, dy) || 1;
          vec = { x: dx / len, y: clamp(dy / len, -0.85, 0.5) };
        }
      }
      const rest = scaleOff({ x: S * 16, y: 126 }, d.arm);
      let target = scaleOff(gestureOffset(gr.g, S, f, gr.ph, vec), d.arm);
      if (gr.g !== "point" && gr.g !== "adjust" && gr.g !== "scratch" && gr.g !== "fold") target = { x: rest.x + (target.x - rest.x) * gr.size, y: rest.y + (target.y - rest.y) * gr.size };
      p = blendPt(p, target, w);
    }
    for (const tk of T.reaches) {
      if (tk.hand !== hand || f < tk.f0 || f > tk.f1) continue;
      const w = pulse(f, tk.f0, tk.fT - 1, tk.fT + 2, tk.f1);
      p = blendPt(p, worldToOff(tk.at, S), w);
    }
    for (const e of tl.exch) {
      const giver = e.from === id && (e.giverHand === "both" || e.giverHand === hand);
      const recv = e.to === id && (e.recvHand === "both" || e.recvHand === hand);
      if (!giver && !recv) continue;
      if (f < e.f0 - 2 || f > e.f1 + 2) continue;
      const w = giver ? pulse(f, e.f0, e.fT - 3, e.fT + 3, e.f1) : pulse(f, e.f0 + 5, e.fT - 2, e.fT + 4, e.f1);
      const M = { x: e.M.x + (e.giverHand === "both" && giver ? S * 22 : 0), y: e.M.y };
      p = blendPt(p, worldToOff(M, S), w);
    }
    pose[hand] = p;
  }

  // ── pass 2: tool use that depends on the other hand / the mouth
  let bite: ArmPass["bite"] = null;
  let chew = 0;
  let swallow = 0;
  let mouthOpen = false;
  const actProps: ActProp[] = [];
  const mouth = mouthLocal(head);
  const mouthW = { x: g.x + mouth.x * g.s, y: g.y + mouth.y * g.s };
  for (const u of T.uses) {
    if (f < u.f0 || f > u.f1) continue;
    const S: 1 | -1 = u.hand === "R" ? 1 : -1;
    const uu = (f - u.f0) / Math.max(1, u.f1 - u.f0);
    if (u.kind === "drink") {
      const lift = p01(uu, 0, 0.22, 0.78, 1);
      const tilt = Math.max(0, r01(uu, 0.22, 0.42) - r01(uu, 0.64, 0.82));
      const ang = 58 * tilt * faceSign;
      const th = (ang * Math.PI) / 180;
      const rim = { x: Math.sin(th) * 22, y: -Math.cos(th) * 22 };
      const target = worldToOff({ x: mouthW.x - rim.x * g.s, y: mouthW.y - rim.y * g.s }, S);
      pose[u.hand] = blendPt(pose[u.hand], target, lift);
      rot[u.hand] = ang;
      if (uu > 0.48 && uu < 0.7) swallow = Math.sin(((uu - 0.48) / 0.22) * Math.PI);
    } else if (u.kind === "wipe") {
      const w = pulse(f, u.f0, u.f0 + 10, u.f1 - 10, u.f1);
      pose[u.hand] = blendPt(pose[u.hand], scaleOff({ x: -S * (24 + Math.sin(f / 2.4) * 22), y: -122 }, d.arm), w);
    } else if (u.kind === "count") {
      const w = pulse(f, u.f0, u.f0 + 10, u.f1 - 10, u.f1);
      pose[u.hand] = blendPt(pose[u.hand], scaleOff({ x: -S * (36 - Math.abs(Math.sin(f / 3)) * 14), y: 56 }, d.arm), w);
    } else if (u.kind === "write" && u.other) {
      const Sn: 1 | -1 = u.other === "R" ? 1 : -1;
      const w = pulse(f, u.f0, u.f0 + 14, u.f1 - 14, u.f1);
      const nbPose = { x: Sn * -4, y: 80 };
      const nbBase = pose[u.other];
      pose[u.other] = blendPt(nbBase, nbPose, w);
      rot[u.other] = -faceSign * NOTE_ROT * w;
      const nbHand = offToWorld(pose[u.other], Sn);
      const sw = pageSweep(f, u.f0 + 10, u.f1 - 10);
      const tip = pageWorld(nbHand, g.s, faceSign, sw.u, sw.v);
      const penHand = { x: tip.x - -S * PEN_TIP.x * g.s, y: tip.y - PEN_TIP.y * g.s };
      pose[u.hand] = blendPt(pose[u.hand], worldToOff(penHand, S), w);
    } else if (u.kind === "eat" && u.other) {
      const bites = u.bites ?? 1;
      const k = Math.min(bites - 1, Math.floor((f - u.f0) / 78));
      const t0 = u.f0 + k * 78;
      const q = (f - t0) / 78;
      const So: 1 | -1 = u.other === "R" ? 1 : -1;
      const plateHand = offToWorld(pose[u.other], So);
      const pieceX = [-24, -8, 8, 24][k % 4];
      const piece = { x: plateHand.x + pieceX * g.s, y: plateHand.y - 14 * g.s };
      const toMouth = { x: mouthW.x + faceSign * 6 * g.s, y: mouthW.y + 6 * g.s };
      const rest = pose[u.hand];
      let target: Pt;
      if (q < 0.22) target = lerpPt(offToWorld(rest, S), piece, r01(q, 0, 0.22));
      else if (q < 0.54) target = lerpPt(piece, toMouth, r01(q, 0.24, 0.52));
      else if (q < 0.8) target = lerpPt(toMouth, piece, r01(q, 0.6, 0.8));
      else target = lerpPt(piece, offToWorld(rest, S), r01(q, 0.8, 0.98));
      pose[u.hand] = worldToOff(target, S);
      if (q >= 0.2 && q < 0.6) bite = { hand: u.hand, size: q < 0.54 ? 1 : 1 - r01(q, 0.54, 0.6) * 0.8 };
      if (q >= 0.5 && q < 0.58) mouthOpen = true;
      if (q >= 0.6 && q < 0.88) chew = Math.abs(Math.sin(((q - 0.6) / 0.28) * Math.PI * 3.5)) * Math.min(1, (q - 0.6) * 12);
      if (q >= 0.88 && q < 0.97) swallow = Math.sin(((q - 0.88) / 0.09) * Math.PI);
    } else if (u.kind === "act" && u.act) {
      const rest = { L: offToWorld(pose.L, -1 as const), R: offToWorld(pose.R, 1 as const) };
      const tgt = u.at ? resolveTarget(tl, u.at, f) : null;
      const out = solveAct(u.act, { u: uu, f, fs: faceSign, hs: g.s * head.d.head, M: mouthW, hand: u.hand, S, off: u.hand === "R" ? "L" : "R", rest, target: tgt ?? undefined });
      for (const h of ["L", "R"] as Hand[]) {
        const o = out.hands[h];
        if (o) pose[h] = blendPt(pose[h], worldToOff(o.p, h === "R" ? 1 : -1), o.w);
        if (out.rot[h] !== undefined) rot[h] = out.rot[h]!;
      }
      for (const p of out.props) actProps.push(p);
      if (out.mouthOpen) mouthOpen = true;
      chew = Math.max(chew, out.chew);
      swallow = Math.max(swallow, out.swallow);
    }
  }
  return { arms: pose, rot, bite, chew, swallow, mouthOpen, actProps };
}

/** hips can never be higher than the legs allow: when the feet are far apart (or reach towards the camera) the pelvis sinks */
export function fitPelvis(d: Dims, P0: number, feet: { L: FootView; R: FootView }, px = 0): number {
  const L = (THIGH + SHIN) * d.leg - 2.2;
  let P = P0;
  for (const S of [-1, 1] as const) {
    const ft = S > 0 ? feet.R : feet.L;
    const dx = ft.x - (px + S * 20 * d.w);
    const dy0 = Math.max(0, ft.y - ft.lift * 20);
    const vert = Math.sqrt(Math.max(0, L * L - dx * dx)) - dy0;
    P = Math.min(P, vert);
  }
  return P;
}

const hashPose = (id: string): "side" | "curled" | "stretched" => {
  let h = 0;
  for (const c of id) h = (h * 33 + c.charCodeAt(0)) >>> 0;
  return (["side", "curled", "stretched"] as const)[h % 3];
};

export function actorFrame(tl: Timeline, id: string, f: number): ActorFrame {
  const cm = tl.cast.find((c) => c.id === id)!;
  const spec = cm.spec;
  const prof = cm.profile;
  const d = tl.dims[id];
  const g0 = geo(tl, id, f);
  const eyeT = smoothTarget(tl, id, f, 4);
  const headT = smoothTarget(tl, id, f, 15);
  const me = headWorld(tl, id, f);
  const norm = (p: Pt) => ({ x: (p.x - me.x) / (Math.abs(p.x - me.x) + 240), y: (p.y - me.y) / (Math.abs(p.y - me.y) + 240) });
  const e = norm(eyeT);
  const h = norm(headT);
  const sx = (frand(id + "sx", Math.floor(f / 17)) - 0.5) * 0.12;
  const sy = (frand(id + "sy", Math.floor(f / 23)) - 0.5) * 0.1;
  const walking = !!g0.moving && g0.moving.kind === "walk" && g0.speed01 > 0.03;
  let turn = h.x * 0.9;
  if (walking && Math.abs(g0.dir.x) > 0.25) turn = lerp(turn, Math.sign(g0.dir.x) * 0.9, 0.7);
  const bodyTurn = clamp(turn * 0.55, -0.6, 0.6) * (g0.sit > 0.5 ? 0.6 : 1);
  const faceSign: 1 | -1 = turn >= 0 ? 1 : -1;
  const { face: fc, emo } = faceAt(tl, id, f);
  const react = reactAt(tl, id, f);
  const line = tl.lines.find((l) => l.who === id && f >= l.start && f <= l.end);
  let mouth: { shape: MouthShape; speaking: boolean } = { shape: "closed", speaking: false };
  if (line) {
    const u = (f - line.start) / Math.max(1, line.end - line.start);
    const idx = clamp(Math.floor(u * line.visemes.length), 0, line.visemes.length - 1);
    mouth = { shape: line.visemes[idx], speaking: true };
  }
  const env = (() => {
    const l = tl.lines.find((x) => x.who === id && f >= x.start - 4 && f <= x.end + 8);
    if (!l) return 0;
    return Math.min(1, (f - (l.start - 4)) / 8, (l.end + 8 - f) / 10);
  })();
  const anyTalk = tl.lines.some((l) => f >= l.start - 4 && f <= l.end + 6) ? 1 : 0;

  // drinking: head tips back slightly while the cup tilts
  let drinkTilt = 0;
  const dr = tl.by[id].uses.find((u) => u.kind === "drink" && f >= u.f0 && f <= u.f1);
  if (dr) {
    const uu = (f - dr.f0) / (dr.f1 - dr.f0);
    drinkTilt = Math.max(0, r01(uu, 0.22, 0.42) - r01(uu, 0.64, 0.82));
  }
  const tiltBase = h.x * 2.5 + (frand(id + "t", Math.floor(f / 40)) - 0.5) * 3 + Math.sin(f / 5.5) * 1.6 * env + react.tilt - faceSign * 6 * drinkTilt;

  // weight & balance
  let feet = feetOf(tl, id, f, g0, d);
  if (g0.lie > 0.001 && g0.restKind) {
    const lp = lyingPose(d, RESTS[g0.restKind], hashPose(id));
    const yT = -g0.P + lp.legExt;
    const mkf = (S: 1 | -1, ft: FootView): FootView => ({ ...ft, x: lerp(ft.x, S * 20 * d.w, g0.lie), y: lerp(ft.y, yT, g0.lie), lift: ft.lift * (1 - g0.lie), planted: true });
    feet = { L: mkf(-1, feet.L), R: mkf(1, feet.R) };
  }
  const g = { ...g0, P: fitPelvis(d, g0.P, feet, g0.seatDX) };
  let lean = 0;
  let sway = 0;
  if (walking) {
    sway = (g.stepIdx % 2 ? 1 : -1) * Math.sin(Math.PI * g.phase01) * 4.5 * g.speed01;
    lean += (Math.abs(g.dir.x) > 0.2 ? Math.sign(g.dir.x) : 0) * 5 * g.speed01 - sway * 0.55;
  } else if (g.moving && g.moving.kind === "walk") {
    const u = clamp((f - g.moving.f0) / 6, 0, 1); // anticipation: lean into the first step
    lean += Math.sign(g.dir.x || 1) * 4 * Math.sin(u * Math.PI);
  } else if (g.sit < 0.5) {
    const period = 130 + frand(id + "ws", 0) * 80;
    const off = frand(id + "wo", 1) * period;
    const k = Math.floor((f + off) / period);
    const amp = (3 + 5 * prof.fidget) * (prof.fidget < 0.15 ? 0.25 : 1);
    const a1 = (frand(id + "w", k) - 0.5) * 2 * amp;
    const a0 = (frand(id + "w", k - 1) - 0.5) * 2 * amp;
    sway = lerp(a0, a1, smooth01((f + off - k * period) / 18)) * (1 - 0.85 * Math.max(env, anyTalk * 0.6));
  }
  for (const L of tl.by[id].leans) {
    if (f < L.f0 || f > L.f1) continue;
    const tg = resolveTarget(tl, L.toward, f);
    const sgn = tg ? Math.sign(tg.x - me.x) || faceSign : faceSign;
    lean += sgn * L.amt * 10 * pulse(f, L.f0, L.f0 + 12, L.f1 - 12, L.f1);
  }
  lean += react.lean * faceSign + prof.slouch * faceSign * 4 + g.sitLean * faceSign * (g.lie > 0 ? 0 : 1);
  const px = turn * 4 + sway + g.seatDX;
  const px0 = px;
  const breath = Math.sin(f / 22 + frand(id, 9) * 6) * 1.2;
  const bob = Math.sin(f / 4.3) * 2.2 * env + react.bounce;
  const head = { px, lean, turn: clamp(turn + react.shakeX * 0.01, -1, 1), tilt: tiltBase, nodY: react.nodY, bob, breath, shakeX: react.shakeX, eyeY: e.y, P: g.P, d, spec };
  const ar = armsOf(tl, id, f, g, d, bodyTurn, lean, faceSign, head, feet);
  if (g.lie > 0.001) {
    const sd = g.lieSide;
    const hcy = headCenterY(d, g.P);
    const under = sd > 0 ? "R" : "L";
    const top = sd > 0 ? "L" : "R";
    const restArms = { [under]: { x: px0 + sd * 118, y: hcy + 64 }, [top]: { x: px0 - sd * 52 * d.w, y: -g.P + 8 } } as Record<"L" | "R", Pt>;
    for (const h of ["L", "R"] as const) ar.arms[h] = { x: lerp(ar.arms[h].x, restArms[h].x, g.lie), y: lerp(ar.arms[h].y, restArms[h].y, g.lie) };
  }
  if (ar.mouthOpen) mouth = { shape: "A", speaking: true };
  const nodY = react.nodY + ar.swallow * 4 - drinkTilt * 3;
  const sceneRain = String(tl.scene.id).includes("rain");
  const closeAct = tl.by[id].uses.find((u) => u.kind === "act" && u.act === "close-umbrella");
  const holds: HoldView[] = holdsAt(tl, id, f).map((x) => {
    const hv: HoldView = { kind: x.kind, hand: x.hand, rot: x.hand === "both" ? 0 : ar.rot[x.hand] };
    if (x.kind === "umbrella") {
      const inAct = closeAct && f >= closeAct.f0 && f <= closeAct.f1;
      const wasOpen = sceneRain && (!closeAct || f < closeAct.f0) && g.sit < 0.5;
      hv.open = inAct ? -1 : wasOpen ? 1 : 0;
      hv.rain = sceneRain && wasOpen;
      hv.wet = sceneRain && (!closeAct || f > closeAct.f0 - 200) ? 1 : 0;
      hv.wind = Math.sin(f / 37 + id.length) * 0.5;
    }
    return hv;
  });
  const lit = tl.events.some((ev) => ev.name === "candle" && f >= ev.f + 8);
  const fcOut: Face = {
    ...fc,
    browLy: fc.browLy - react.brow * 5,
    browRy: fc.browRy - react.brow * 5,
    smile: clamp(fc.smile + react.smile * 0.35, -1, 1),
    cheek: clamp(fc.cheek + react.smile * 0.3, 0, 1),
    lidL: fc.lidL + react.slowBlink * 0.1 + g.lie * (0.96 - fc.lidL),
    lidR: fc.lidR + react.slowBlink * 0.1 + g.lie * (0.96 - fc.lidR),
  };
  return {
    id,
    spec,
    d,
    prof,
    x: g.x,
    y: g.y,
    s: g.s,
    visible: g.visible,
    turn: head.turn,
    bodyTurn,
    face: faceSign,
    sit: g.sit,
    P: g.P,
    walk: Math.PI * (g.stepIdx + g.phase01),
    moving: walking,
    fc: fcOut,
    emo,
    blink: blinkAt(tl, id, f, react.slowBlink * 0.85),
    mouth,
    chew: ar.chew,
    swallow: ar.swallow,
    laugh: react.laugh || (fc.smile > 0.95 && fc.cheek > 0.7 && !mouth.speaking),
    eye: { x: e.x + sx, y: e.y + sy },
    target: eyeT,
    tilt: tiltBase,
    nodY,
    shakeX: react.shakeX,
    bob,
    px,
    lean,
    arms: ar.arms,
    holds,
    bite: ar.bite,
    actProps: ar.actProps,
    litCandle: lit,
    showBackpack: spec.backpack && tl.scene.id !== "flat" && tl.scene.id !== "rainy-home" && tl.scene.id !== "tea-stall",
    breath,
    sitFace: g.lie > 0.01 ? ((-g.lieSide) as 1 | -1) : g.seatFace,
    seatKind: g.seatKind,
    seatPose: g.seatPose,
    seatSpot: g.seatSpot,
    lie: g.lie,
    lieSide: g.lieSide,
    rest: g.restKind,
    feet,
    eyeY: e.y,
  };
}

export function ctxAt(tl: Timeline, f: number): SceneCtx {
  let door = 0;
  let black = 0;
  let candle = 0;
  let flash = 0;
  for (const e of tl.events) {
    if (f < e.f) continue;
    if (e.name === "door-open") door = ramp(f, e.f, e.f + 12);
    else if (e.name === "door-close") door = 1 - ramp(f, e.f, e.f + 22);
    else if (e.name === "blackout") black = ramp(f, e.f, e.f + 14);
    else if (e.name === "lights") black = 1 - ramp(f, e.f, e.f + 16);
    else if (e.name === "candle") candle = ramp(f, e.f, e.f + 18);
    else if (e.name === "thunder") {
      const dd = f - e.f;
      if (dd < 26) flash = Math.max(flash, Math.exp(-dd / 6) * (0.55 + 0.45 * Math.pow(Math.sin(dd * 1.9), 2)));
    }
  }
  return { f, doorOpen: door, blackout: black, candle, flash };
}

/** when a line's bubble is on screen – it makes room as soon as the next line starts (never two crowded bubbles by default) */
export function bubbleWindow(tl: Timeline, l: LineRec) {
  let nextStart = Infinity;
  for (const o of tl.lines) if (o.id !== l.id && o.start > l.start && o.start < nextStart) nextStart = o.start;
  return { appear: l.start - 3, vanish: Math.max(l.end + 2, Math.min(l.end + 12, nextStart - 4)) };
}

import type { StageView } from "../bd2/stage";

/** fish / vehicle stage items for frame f. Vehicle wheel phase = integrated displacement, so a parked vehicle never spins. */
export function stageAt(tl: Timeline, f: number, actors: ActorFrame[]): StageView[] {
  const out: StageView[] = [];
  tl.stage.forEach((r, i) => {
    if (f < r.f0) return;
    const u = clamp((f - r.f0) / Math.max(1, r.f1 - r.f0), 0, 1);
    const e = smooth01(u);
    const pos = (ff: number) => {
      const k = smooth01(clamp((ff - r.f0) / Math.max(1, r.f1 - r.f0), 0, 1));
      return { x: lerp(r.from.x, r.to.x, k), y: lerp(r.from.y, r.to.y, k) };
    };
    const p = pos(f);
    const dist = Math.hypot(p.x - r.from.x, p.y - r.from.y);
    const speed = Math.hypot(pos(f + 1).x - p.x, pos(f + 1).y - p.y);
    const dirx = Math.sign(r.to.x - r.from.x);
    const sc = depthScale(tl.scene, p.y) * r.scale;
    const key = `stage-${i}`;
    if (r.item === "vehicle") {
      out.push({ key, item: "vehicle", id: r.id, x: p.x, y: p.y, s: sc, rot: 0, flip: r.flip ? true : dirx < 0, phase: dist / 2.72, speed, held: false, yLift: 0 });
      return;
    }
    if (r.held) {
      const a = actors.find((x) => x.id === r.held!.who);
      if (a && a.visible) {
        const hw = handWorldOf(a, r.held.hand);
        out.push({ key, item: "fish", id: r.id, x: hw.x, y: a.y + 0.8, s: 0.55 * r.scale * a.s, rot: 78, flip: false, phase: r.fx === "flop" ? f : 0, speed: 0, held: true, yLift: a.y - hw.y + 6 });
      }
      return;
    }
    const swim = r.fx === "swim", flop = r.fx === "flop";
    out.push({ key, item: "fish", id: r.id, x: p.x, y: p.y, s: sc, rot: flop ? Math.sin(f / 3) * 9 : 0, flip: r.flip ? true : dirx < 0, phase: swim || flop ? f : 0, speed, held: false, yLift: flop ? Math.abs(Math.sin(f / 4)) * 6 : 0 });
    void e;
  });
  return out;
}

export interface FrameData {
  stage: StageView[];
  f: number;
  ctx: SceneCtx;
  actors: ActorFrame[];
  narr: NarrRec | null;
  lines: LineRec[];
  props: ReturnType<typeof surfaceAt>;
}

export function frameOf(tl: Timeline, f: number): FrameData {
  const ctx = ctxAt(tl, f);
  const actors = tl.cast.map((c) => actorFrame(tl, c.id, f));
  if (ctx.candle > 0.01) {
    for (const a of actors) {
      const c = a.holds.find((hd) => hd.kind === "candle");
      if (!c) continue;
      const hw = handWorldOf(a, c.hand === "L" ? "L" : "R");
      ctx.lightAt = { x: hw.x, y: hw.y - 40 * a.s };
    }
  }
  return {
    f,
    ctx,
    actors,
    stage: stageAt(tl, f, actors),
    narr: tl.narr.find((n) => f >= n.f0 && f <= n.f1) ?? null,
    lines: tl.lines.filter((l) => {
      const w = bubbleWindow(tl, l);
      return f >= w.appear && f <= w.vanish;
    }),
    props: surfaceAt(tl, f),
  };
}

export { handWorldOf };

/** cheap evaluator for foot / footprint checks (no gaze or arm computation) */
export function feetAt(tl: Timeline, id: string, f: number) {
  const g0 = geo(tl, id, f);
  const feet = feetOf(tl, id, f, g0, tl.dims[id]);
  return { g: { ...g0, P: fitPelvis(tl.dims[id], g0.P, feet, g0.seatDX) }, feet };
}
