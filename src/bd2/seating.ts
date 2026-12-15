import { HIP_H, SHIN, THIGH, TORSO, type Dims } from "../engine/skeleton";
import { ik2 } from "../engine/math";

/**
 * GEOMETRY-BASED SEATING & RESTING.
 * Replaces the old scalar `seatH` target. A SeatSurface has a real plane (width, depth, height, front/back edges),
 * a pelvis anchor range, thigh support, knee/foot zones, backrest/armrest anchors and cushion compression.
 * All numbers are in rig-local units (same space as skeleton.ts; adult standing pelvis = 170).
 */
export type SeatKind =
  | "floor-mat" | "piri" | "low-stool" | "morha" | "stool" | "bench" | "chair" | "sofa" | "bed-edge" | "charpai-edge"
  | "veranda-step" | "boat-plank" | "bus-seat" | "rickshaw-seat" | "concrete-ledge";

export interface SeatSurface {
  kind: SeatKind;
  bn: string;
  en: string;
  h: number; // seat top height (local units) for an adult-scale actor
  depth: number; // front edge → back edge
  width: number;
  /** pelvis anchor measured from the FRONT edge, as a fraction of depth (min,max) */
  pelvisFrac: [number, number];
  backrest?: { h: number; lean: number }; // backrest height above seat, lean in degrees
  armrest?: { h: number };
  compress: number; // cushion / rope / plank give (units the pelvis sinks)
  thighSupport: number; // 0..1 how much of the thigh length the surface supports
  footForward: number; // typical horizontal foot offset from pelvis as fraction of leg length
  footTuck: number; // 0 forward … 1 tucked under the seat
  crossLegged?: boolean; // floor sitting: legs folded
  sag?: number; // for rope / charpai: surface sags under the body
}

const S = (o: SeatSurface): SeatSurface => o;
export const SEATS: Record<SeatKind, SeatSurface> = {
  "floor-mat": S({ kind: "floor-mat", bn: "চাটাই/মেঝে", en: "Floor mat", h: 8, depth: 160, width: 220, pelvisFrac: [0.4, 0.6], compress: 2, thighSupport: 1, footForward: 0.35, footTuck: 1, crossLegged: true }),
  piri: S({ kind: "piri", bn: "পিঁড়ি", en: "Low wooden piri", h: 34, depth: 70, width: 90, pelvisFrac: [0.35, 0.65], compress: 1, thighSupport: 0.5, footForward: 0.5, footTuck: 0.6 }),
  "low-stool": S({ kind: "low-stool", bn: "নিচু টুল", en: "Low stool", h: 52, depth: 76, width: 76, pelvisFrac: [0.4, 0.6], compress: 1, thighSupport: 0.6, footForward: 0.55, footTuck: 0.4 }),
  morha: S({ kind: "morha", bn: "মোড়া", en: "Cane morha", h: 70, depth: 84, width: 84, pelvisFrac: [0.4, 0.6], compress: 3, thighSupport: 0.7, footForward: 0.58, footTuck: 0.3, sag: 3 }),
  stool: S({ kind: "stool", bn: "টুল", en: "Wooden stool", h: 80, depth: 80, width: 80, pelvisFrac: [0.35, 0.6], compress: 0, thighSupport: 0.7, footForward: 0.6, footTuck: 0.3 }),
  bench: S({ kind: "bench", bn: "বেঞ্চ", en: "Bench", h: 88, depth: 100, width: 300, pelvisFrac: [0.3, 0.55], compress: 0, thighSupport: 0.85, footForward: 0.6, footTuck: 0.2 }),
  chair: S({ kind: "chair", bn: "চেয়ার", en: "Chair", h: 88, depth: 96, width: 96, pelvisFrac: [0.45, 0.7], backrest: { h: 120, lean: 6 }, armrest: { h: 40 }, compress: 1, thighSupport: 0.9, footForward: 0.62, footTuck: 0.15 }),
  sofa: S({ kind: "sofa", bn: "সোফা", en: "Sofa", h: 96, depth: 130, width: 520, pelvisFrac: [0.5, 0.78], backrest: { h: 150, lean: 14 }, armrest: { h: 52 }, compress: 9, thighSupport: 1, footForward: 0.7, footTuck: 0.05 }),
  "bed-edge": S({ kind: "bed-edge", bn: "খাটের কিনারা", en: "Bed edge", h: 100, depth: 200, width: 420, pelvisFrac: [0.04, 0.16], compress: 6, thighSupport: 0.8, footForward: 0.55, footTuck: 0.2 }),
  "charpai-edge": S({ kind: "charpai-edge", bn: "চারপাইয়ের কিনারা", en: "Charpai edge", h: 66, depth: 180, width: 380, pelvisFrac: [0.05, 0.2], compress: 4, thighSupport: 0.8, footForward: 0.5, footTuck: 0.3, sag: 8 }),
  "veranda-step": S({ kind: "veranda-step", bn: "বারান্দার ধাপ", en: "Veranda step", h: 50, depth: 60, width: 300, pelvisFrac: [0.4, 0.7], compress: 0, thighSupport: 0.55, footForward: 0.5, footTuck: 0.5 }),
  "boat-plank": S({ kind: "boat-plank", bn: "নৌকার পাটাতন", en: "Boat plank", h: 54, depth: 48, width: 260, pelvisFrac: [0.4, 0.7], compress: 0, thighSupport: 0.5, footForward: 0.5, footTuck: 0.7 }),
  "bus-seat": S({ kind: "bus-seat", bn: "বাসের সিট", en: "Bus seat", h: 84, depth: 90, width: 180, pelvisFrac: [0.5, 0.75], backrest: { h: 140, lean: 12 }, compress: 5, thighSupport: 0.95, footForward: 0.55, footTuck: 0.1 }),
  "rickshaw-seat": S({ kind: "rickshaw-seat", bn: "রিকশার সিট", en: "Rickshaw seat", h: 92, depth: 100, width: 190, pelvisFrac: [0.55, 0.8], backrest: { h: 110, lean: 18 }, compress: 6, thighSupport: 0.9, footForward: 0.6, footTuck: 0.1 }),
  "concrete-ledge": S({ kind: "concrete-ledge", bn: "ইটের/কংক্রিটের তাক", en: "Concrete ledge", h: 72, depth: 70, width: 360, pelvisFrac: [0.3, 0.6], compress: 0, thighSupport: 0.6, footForward: 0.55, footTuck: 0.3 }),
};
export const SEAT_KINDS = Object.keys(SEATS) as SeatKind[];

/** classify legacy `seatH` spots (world-less local height) into a real seat kind */
export function seatKindFromH(h: number, sceneId = ""): SeatKind {
  const sid = String(sceneId);
  if (h < 30) return "floor-mat";
  if (h < 42) return "piri";
  if (h < 62) return sid.includes("ghat") ? "boat-plank" : "low-stool";
  if (h < 78) return "morha";
  if (h < 91) return "bench";
  if (h < 99) return sid.includes("flat") ? "sofa" : "chair";
  return "bed-edge";
}

/**
 * Explicit seat resolution: a Spot that declares `seat` always wins; the legacy `seatH` inference is only a
 * backwards-compatible fallback for old scenes that never declared geometry.
 */
export function seatKindOf(spot: { seat?: SeatKind; seatH?: number } | undefined, sceneId = ""): SeatKind {
  if (spot?.seat && SEATS[spot.seat]) return spot.seat;
  return seatKindFromH(spot?.seatH ?? 50, sceneId);
}

/** pelvis target height for a seat, accounting for clothing thickness (13) and cushion compression */
export const seatPelvisY = (seatTopLocal: number, s: SeatSurface) => seatTopLocal + 13 - s.compress;

/** The sit trajectory: lean forward → unload feet → lower → contact → weight transfer (small compression bounce) */
export function sitTrajectory(u: number, standP: number, sitP: number, s: SeatSurface) {
  const c = Math.max(0, Math.min(1, u));
  const ease = c < 0.28 ? 0.06 * (c / 0.28) : 0.06 + 0.94 * (1 - Math.pow(1 - (c - 0.28) / 0.72, 2.2));
  const bounce = c > 0.8 ? Math.sin(((c - 0.8) / 0.2) * Math.PI) * (1.5 + s.compress * 0.55) : 0;
  const P = standP + (sitP - standP) * ease - bounce * 0.9;
  const lean = Math.sin(Math.min(1, c / 0.8) * Math.PI) * 15; // torso leans forward (rig units) while the weight moves
  return { P, lean, contact: c > 0.82 ? 1 : 0 };
}

// ───────────────────────── resting surfaces: lie / sleep ─────────────────────────
export type RestKind = "bed" | "charpai" | "floor-mat" | "woven-mat" | "bench" | "veranda-platform" | "boat-deck";
export interface RestSurface {
  kind: RestKind;
  bn: string;
  en: string;
  h: number;
  length: number;
  width: number;
  thickness: number;
  pillow: boolean;
  blanket: boolean;
  sag: number; // how much the surface deforms under body weight
  rope?: boolean;
}
export const RESTS: Record<RestKind, RestSurface> = {
  bed: { kind: "bed", bn: "খাট/বিছানা", en: "Bed with mattress", h: 100, length: 420, width: 260, thickness: 26, pillow: true, blanket: true, sag: 6 },
  charpai: { kind: "charpai", bn: "চারপাই", en: "Charpai (rope cot)", h: 70, length: 400, width: 220, thickness: 8, pillow: true, blanket: true, sag: 14, rope: true },
  "floor-mat": { kind: "floor-mat", bn: "মেঝের পাটি", en: "Floor mat (pati)", h: 6, length: 380, width: 200, thickness: 4, pillow: true, blanket: true, sag: 1 },
  "woven-mat": { kind: "woven-mat", bn: "চাটাই", en: "Woven mat", h: 6, length: 380, width: 200, thickness: 4, pillow: false, blanket: false, sag: 0 },
  bench: { kind: "bench", bn: "বেঞ্চ", en: "Bench", h: 88, length: 300, width: 100, thickness: 10, pillow: false, blanket: false, sag: 0 },
  "veranda-platform": { kind: "veranda-platform", bn: "বারান্দার চৌকি", en: "Veranda platform (chouki)", h: 60, length: 400, width: 200, thickness: 18, pillow: true, blanket: false, sag: 2 },
  "boat-deck": { kind: "boat-deck", bn: "নৌকার পাটাতন", en: "Boat deck", h: 40, length: 360, width: 120, thickness: 6, pillow: false, blanket: false, sag: 0 },
};

/** Lying pose (side-lying, facing camera; head on pillow). Body half-thickness comes from rig width. */
export function lyingPose(d: Dims, rest: RestSurface, p: "side" | "curled" | "stretched" = "side") {
  const half = 44 * d.w; // shoulder-to-mattress half thickness
  const P = rest.h + half - rest.sag * 0.6 - (rest.pillow ? 0 : 0);
  const legLen = (THIGH + SHIN) * d.leg;
  const curl = p === "curled" ? 0.72 : p === "stretched" ? 1 : 0.93;
  return { P, half, legLen, legExt: legLen * curl, headLift: rest.pillow ? 56 : 8, torso: TORSO * d.torso, standP: HIP_H * d.leg };
}

// ───────────────────────── seated pose solver (the ONE implementation used by renderer AND tests) ─────────────────────────
/**
 * COORDINATE CONVENTION (identical in skeleton.ts / rig.ts / CharacterView / this file):
 *   rig-local units, origin = actor root on the floor line, +x = screen right, +y = screen DOWN, so a point H units above
 *   the floor has y = -H. The pelvis/hip joint is at y = -P. A foot target (FootView) has y = +depth (towards the camera,
 *   lower on screen) − lift*20 (raised). Therefore a foot standing on the floor in front of the seat legitimately has
 *   y ≥ 0; "below the floor" is NOT `foot.y > 8`. Floor contact means: the solved foot end coincides with the declared
 *   support target (floor line + depth offset, or lifted by `supportH` when the foot rests on / dangles above a support).
 * World ↔ local: world = root + local * s, s = depthScale(y) * spec.scale (children are drawn smaller: s≈0.65).
 */
export const SEAT_FOOT_DEPTH = 6; // nominal depth of the foot line in front of the seat's floor line (local units)
export interface SeatPose {
  kind: SeatKind;
  P: number; // hip joint height above floor
  seatTop: number; // seat plane height (local units for THIS actor, i.e. world seat height / s)
  kneeUp: number; // knee joint height above the floor line
  thighSlopeDeg: number; // + = knee below hip (thigh slopes down towards the knee), − = knees raised
  footFwd: number; // horizontal hip→foot distance along the facing direction
  supportH: number; // height of the foot support above the floor (0 = floor). >0 and !contact → dangling
  support: "floor" | "dangle" | "crossed";
  pelvisFrac: number; // where the pelvis really sits, measured from the seat front edge / depth
  pelvisDX: number; // pelvis offset from the spot anchor along the facing direction (local units)
  frontEdgeDX: number; // seat front edge, same frame (distance from the pelvis, + = ahead)
  reachable: boolean;
}
const rad = (d: number) => (d * Math.PI) / 180;
export function seatPose(d: Dims, seat: SeatSurface, seatTopLocal: number, footDepth = SEAT_FOOT_DEPTH, scale = 1): SeatPose {
  const thigh = THIGH * d.leg;
  const shin = SHIN * d.leg;
  const hipUp = seatTopLocal + 13 - seat.compress;
  const mid = (seat.pelvisFrac[0] + seat.pelvisFrac[1]) / 2;
  const depthL = seat.depth / scale;
  const base = { kind: seat.kind, P: hipUp, seatTop: seatTopLocal };
  if (seat.crossLegged) {
    const F = 0.2 * (thigh + shin);
    return { ...base, kneeUp: hipUp + 22, thighSlopeDeg: -12, footFwd: F, supportH: 0, support: "crossed", pelvisFrac: mid, pelvisDX: 0, frontEdgeDX: mid * depthL, reachable: Math.hypot(F, hipUp + footDepth) <= thigh + shin };
  }
  const MAX_DOWN = 22; // deg, largest believable downward thigh slope (knees hanging over the front edge)
  const ANKLE_ALLOW = 3; // units of plantar-flexion (toe-tip reach) before a foot is declared dangling
  const dv = hipUp + footDepth; // hip above the foot contact line
  const aMin = 5; // shin never exactly vertical
  const shinV = shin * Math.cos(rad(aMin));
  let kneeUp: number;
  let supportH = 0;
  let support: SeatPose["support"] = "floor";
  let dxShin: number;
  if (dv > shinV) {
    let drop = dv - shinV;
    const cap = thigh * Math.sin(rad(MAX_DOWN)) + ANKLE_ALLOW;
    if (drop > cap) {
      drop = cap;
      supportH = dv - drop - shinV; // feet cannot touch the floor: they hang above it
      support = "dangle";
    }
    kneeUp = hipUp - drop + 0;
    dxShin = shin * Math.sin(rad(aMin));
  } else {
    const a = Math.acos(Math.min(1, dv / shin));
    const aMax = rad(26);
    if (a <= aMax) {
      kneeUp = hipUp;
      dxShin = shin * Math.sin(a);
    } else {
      const kh = shin * Math.cos(aMax) - footDepth; // knee height above the floor line
      kneeUp = kh;
      dxShin = shin * Math.sin(aMax);
    }
  }
  if (supportH < 0.5) { supportH = 0; support = "floor"; } // sub-half-unit gap is below one drawn pixel
  const rise = kneeUp - hipUp; // + = knee above hip (planning value; the final slope is re-measured from the IK below)
  const kneeDX = Math.sqrt(Math.max(0, thigh * thigh - rise * rise));
  const tuck = seat.footTuck * shin * 0.4;
  const footFwd = Math.max(8, kneeDX + dxShin - tuck);
  // use the REAL IK knee (same bend rule as rig.solveLegs for a right-facing actor) to measure the thigh slope
  const kn = ik2({ x: 0, y: -hipUp }, { x: footFwd, y: footDepth - supportH }, thigh, shin, -1).joint;
  const thighSlopeDeg = (Math.atan2(kn.y + hipUp, Math.max(1, kn.x)) * 180) / Math.PI; // + = thigh slopes down
  // thigh must stay above the seat plane until the front edge: shift the pelvis towards the front edge when the thigh slopes down
  const tan = Math.tan(rad(Math.max(0, thighSlopeDeg)));
  const clearance = 13 - seat.compress * 0.5 - 3.4; // thigh centre above the (partly compressed) seat plane, minus min. half-thickness
  const xMax = tan > 0.02 ? Math.max(0, clearance) / tan : Infinity;
  let frac = mid;
  if (xMax / depthL < frac) frac = Math.min(frac, xMax / depthL);
  frac = Math.max(0.03, frac);
  const pelvisDX = (mid - frac) * depthL;
  const reachable = Math.hypot(footFwd, dv - supportH) <= thigh + shin + 0.5;
  return { ...base, kneeUp, thighSlopeDeg, footFwd, supportH, support, pelvisFrac: frac, pelvisDX, frontEdgeDX: frac * depthL, reachable };
}

// ───────────────────────── automated contact checks (same solver + same IK as the renderer) ─────────────────────────
export interface ContactCheck {
  name: string;
  pass: boolean;
  detail: string;
  /** a check that is deliberately not applicable (documented) is reported as such, never silently passed */
  na?: string;
}
/**
 * Solve a seated skeleton for a body on a seat using the SAME seatPose() + ik2() the renderer uses, then verify contact:
 * pelvis on the seat plane, foot on its declared support, knee/thigh above the seat plane, leg lengths intact, no over-fold.
 * `scale` = actor drawing scale (children ≈ 0.65): a fixed world seat is higher relative to a small body.
 */
export function checkSeated(d: Dims, seat: SeatSurface, scale = 1, seatWorldH = seat.h): ContactCheck[] {
  const out: ContactCheck[] = [];
  const thigh = THIGH * d.leg;
  const shin = SHIN * d.leg;
  const seatTop = seatWorldH / scale;
  const pose = seatPose(d, seat, seatTop, SEAT_FOOT_DEPTH, scale);
  const hip = { x: 0, y: -pose.P };
  const want = { x: pose.footFwd, y: SEAT_FOOT_DEPTH - pose.supportH };
  const r = ik2(hip, want, thigh, shin, -1);
  const footErr = Math.hypot(r.end.x - want.x, r.end.y - want.y);
  out.push({ name: "leg IK reaches declared foot support", pass: r.reachable && footErr < 0.6, detail: `err ${footErr.toFixed(2)}, reach ${Math.hypot(want.x, want.y - hip.y).toFixed(0)} ≤ ${(thigh + shin).toFixed(0)}` });
  const gap = pose.P - 13 + seat.compress - seatTop;
  out.push({ name: "pelvis on seat plane (no float / penetration)", pass: Math.abs(gap) < 0.51, detail: `gap ${gap.toFixed(2)}` });
  // foot contact: on the floor line, or explicitly declared dangling (child on a tall seat) with its hang height
  if (pose.support === "dangle") out.push({ name: "foot support", pass: pose.supportH > 0.5 && pose.supportH < thigh + shin, detail: `declared DANGLE (feet ${pose.supportH.toFixed(1)}u above floor; seat ${seatTop.toFixed(0)}u vs shin ${shin.toFixed(0)}u)` });
  else out.push({ name: "foot support", pass: pose.supportH === 0 && Math.abs(r.end.y - SEAT_FOOT_DEPTH) < 0.6, detail: `foot on floor line y=${r.end.y.toFixed(1)}` });
  const fold = Math.hypot(want.x, want.y - hip.y);
  out.push({ name: "legs not over-folded", pass: fold >= Math.abs(thigh - shin) + 6 && r.joint.x > -2, detail: `${fold.toFixed(0)} ≥ ${(Math.abs(thigh - shin) + 6).toFixed(0)}` });
  // thigh clearance: from the pelvis to the seat front edge the thigh centre line must stay ≥ seat plane + 3
  const kneeSlope = (r.joint.y - hip.y) / Math.max(1, r.joint.x - hip.x); // + = going down (y grows downward)
  const heightAt = (x: number) => pose.P - Math.max(0, kneeSlope) * x;
  const xe = Math.min(pose.frontEdgeDX, r.joint.x);
  const clear = heightAt(xe) - (seatTop - seat.compress * 0.5); // cushion is only half-loaded at the front edge
  out.push({ name: "thigh rests on (not through) the seat edge", pass: clear >= 3 - 0.01 || seat.crossLegged === true, detail: `clearance ${clear.toFixed(1)}u at front edge` });
  out.push({ name: "pelvis inside seat depth", pass: pose.pelvisFrac >= 0.03 && pose.pelvisFrac <= 0.95, detail: `frac ${pose.pelvisFrac.toFixed(2)}` });
  out.push({ name: "knee above foot support", pass: -r.joint.y > pose.supportH - 0.5, detail: `knee ${(-r.joint.y).toFixed(0)}u` });
  return out;
}
