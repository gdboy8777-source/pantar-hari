import type { Timeline, CallRec } from "./timeline";
import type { PanelFrame, Rect } from "./types";
import { cameraAt } from "./camera";
import { headWorld, geo } from "./perform";
import { clamp, easeInOut, lerp } from "./math";
import { FPS, H, W } from "./consts";
import type { CamBase } from "../bd/cine";

void FPS;
/** A drawn panel: its OWN timeline (scene, actors, props, weather), its own viewport + clip and its own camera. */
export interface PanelPlan {
  key: string;
  loc: string;
  tl: Timeline;
  vp: Rect;
  /** CSS clip-path for the panel (polygon / inset) in frame pixels */
  clip: string;
  cam: CamBase & { rot?: number };
  /** full-frame authored camera (blur / bars / overlays belong to this) when the panel is the normal full-screen view */
  full: boolean;
  label?: string;
  who?: string;
}
export interface ViewPlan {
  panels: PanelPlan[];
  call?: CallRec;
  p: number;
  /** divider / frame drawn in the final composition layer */
  divider?: { kind: CallRec["layout"]; p: number; pip?: Rect };
  /** same-location split (authored `split` shot) – panels share ONE world on purpose */
  sameLocation?: boolean;
}

const rect = (x: number, y: number, w: number, h: number): Rect => ({ x, y, w, h });
const poly = (pts: [number, number][]) => `polygon(${pts.map(([x, y]) => `${x}px ${y}px`).join(",")})`;
export const panelTl = (tl: Timeline, loc: string): Timeline => tl.multi?.panels[loc] ?? tl;
export const viewLocAt = (tl: Timeline, f: number): string => {
  let loc = "main";
  for (const v of tl.views) if (v.f0 <= f) loc = v.loc;
  return loc;
};
export const callAt = (tl: Timeline, f: number): CallRec | undefined => tl.calls.find((c) => f >= c.f0 && f <= c.f1);

const CH = 560; // feet → top of head, at scale 1 (calibrated on rendered frames)

/** STABLE framing for one person in a panel viewport: computed once for the whole call window (no per-line reframing). */
export function panelCamera(tl: Timeline, who: string, vp: Rect, f0: number, f1: number, frame?: PanelFrame): CamBase {
  const fm = Math.round((f0 + f1) / 2);
  const g = geo(tl, who, fm);
  const hd = headWorld(tl, who, fm);
  const s = g.s ?? 1;
  const shot = frame?.shot ?? (vp.h >= vp.w * 0.8 ? "full" : "bust");
  const headFrac = shot === "full" ? 0.33 : shot === "medium" ? 0.34 : 0.4;
  const zAuto = shot === "full" ? (0.56 * vp.h) / (CH * s) : shot === "medium" ? (0.8 * vp.h) / (CH * s) : Math.max(1, (0.72 * vp.h) / (300 * s));
  const z = clamp(frame?.z ?? zAuto, 1, 2);
  const hw = vp.w / (2 * z);
  const hh = vp.h / (2 * z);
  const sc = tl.scene.bounds;
  const cx = clamp(hd.x + (frame?.dx ?? 0), sc.x0 + hw, Math.max(sc.x0 + hw, sc.x1 - hw));
  const cy = clamp(hd.y + (0.5 - headFrac) * (vp.h / z) + (frame?.dy ?? 0), hh, 1080 - hh);
  return { cx, cy, z };
}

const lerpCam = (a: CamBase & { rot?: number }, b: CamBase, k: number) => ({ cx: lerp(a.cx, b.cx, k), cy: lerp(a.cy, b.cy, k), z: lerp(a.z, b.z, k), rot: (a.rot ?? 0) * (1 - k) });

export function planView(tl: Timeline, f: number): ViewPlan {
  const call = callAt(tl, f);
  const viewLoc = viewLocAt(tl, f);
  const full = (loc: string): PanelPlan => {
    const ptl = panelTl(tl, loc);
    const cam = cameraAt(ptl, f);
    return { key: "full-" + loc, loc, tl: ptl, vp: rect(0, 0, W, H), clip: "none", cam, full: true };
  };
  const mainCam = cameraAt(tl, f);
  // ── same-location split (authored shot): both panels intentionally share ONE world
  if (!call && mainCam.split) {
    const sp = mainCam.split;
    const x = 60 * sp.p;
    const ptl = panelTl(tl, viewLoc);
    return {
      panels: [
        { key: "sa", loc: viewLoc, tl: ptl, vp: rect(0, 0, W / 2 + 60, H), clip: poly([[0, 0], [W / 2 + x, 0], [W / 2 - x, H], [0, H]]), cam: sp.a, full: false },
        { key: "sb", loc: viewLoc, tl: ptl, vp: rect(W / 2 - 60, 0, W / 2 + 60, H), clip: poly([[W / 2 + x, 0], [W, 0], [W, H], [W / 2 - x, H]]), cam: sp.b, full: false },
      ],
      p: sp.p,
      sameLocation: true,
      divider: { kind: "diagonal", p: sp.p },
    };
  }
  if (!call) return { panels: [full(viewLoc)], p: 0 };

  // ── REMOTE call: two different locations, two independent worlds on one clock
  const p = easeInOut(clamp(Math.min((f - call.f0) / Math.max(1, call.inF), (call.f1 - f) / Math.max(1, call.outF), 1), 0, 1));
  const aFirst = viewLoc !== call.locB; // the location currently on screen stays "A" and shrinks into its half
  const A = aFirst ? { who: call.a, loc: call.locA, frame: call.frameA } : { who: call.b, loc: call.locB, frame: call.frameB };
  const B = aFirst ? { who: call.b, loc: call.locB, frame: call.frameB } : { who: call.a, loc: call.locA, frame: call.frameA };
  const tlA = panelTl(tl, A.loc);
  const tlB = panelTl(tl, B.loc);
  const labelOf = (loc: string) => (loc === "main" ? tl.story.scene : tl.story.locations?.[loc]?.bn ?? loc);
  void labelOf;
  const fullA = cameraAt(tlA, f);
  const L = call.layout;
  const mk = (pa: Omit<PanelPlan, "tl" | "full" | "key"> & { key: string; tl: Timeline }): PanelPlan => ({ ...pa, full: false });
  if (L === "vertical" || L === "diagonal") {
    const sk = L === "diagonal" ? 70 : 0;
    const dx = lerp(W + sk, W / 2, p);
    const vpA = rect(0, 0, lerp(W, W / 2 + sk, p), H);
    const vpB = rect(W - (W / 2 + sk) , 0, W / 2 + sk, H);
    const camA = lerpCam(fullA, panelCamera(tlA, A.who, rect(0, 0, W / 2 + sk, H), call.f0, call.f1, A.frame), p);
    const camB = panelCamera(tlB, B.who, vpB, call.f0, call.f1, B.frame);
    const slide = (1 - p) * (W / 2 + sk);
    return {
      call, p,
      divider: { kind: L, p },
      panels: [
        mk({ key: "A", loc: A.loc, tl: tlA, vp: vpA, clip: poly([[0, 0], [dx, 0], [dx - sk, H], [0, H]]), cam: camA, who: A.who }),
        mk({ key: "B", loc: B.loc, tl: tlB, vp: { ...vpB, x: vpB.x + slide }, clip: poly([[dx, 0], [W, 0], [W, H], [dx - sk, H]]), cam: camB, who: B.who }),
      ],
    };
  }
  if (L === "horizontal") {
    const dy = lerp(H, H / 2, p);
    const vpA = rect(0, 0, W, lerp(H, H / 2, p));
    const vpB = rect(0, H / 2, W, H / 2);
    const camA = lerpCam(fullA, panelCamera(tlA, A.who, rect(0, 0, W, H / 2), call.f0, call.f1, A.frame), p);
    const camB = panelCamera(tlB, B.who, vpB, call.f0, call.f1, B.frame);
    return {
      call, p,
      divider: { kind: L, p },
      panels: [
        mk({ key: "A", loc: A.loc, tl: tlA, vp: vpA, clip: poly([[0, 0], [W, 0], [W, dy], [0, dy]]), cam: camA, who: A.who }),
        mk({ key: "B", loc: B.loc, tl: tlB, vp: { ...vpB, y: vpB.y + (1 - p) * (H / 2) }, clip: poly([[0, dy], [W, dy], [W, H], [0, H]]), cam: camB, who: B.who }),
      ],
    };
  }
  // picture-in-picture: A stays full-screen, B pops into a corner window
  const pw = 640, ph = 360;
  const pip = rect(W - pw - 40, 40, pw, ph);
  const camB = panelCamera(tlB, B.who, pip, call.f0, call.f1, B.frame ?? { shot: "bust" });
  const sc = 0.6 + 0.4 * p;
  const pr = rect(pip.x + (pip.w * (1 - sc)) / 2, pip.y + (pip.h * (1 - sc)) / 2, pip.w * sc, pip.h * sc);
  return {
    call, p,
    divider: { kind: "pip", p, pip: pr },
    panels: [
      { key: "A", loc: A.loc, tl: tlA, vp: rect(0, 0, W, H), clip: "none", cam: fullA, full: true, who: A.who },
      mk({ key: "B", loc: B.loc, tl: tlB, vp: pip, clip: `inset(${pr.y}px ${W - pr.x - pr.w}px ${H - pr.y - pr.h}px ${pr.x}px round 26px)`, cam: camB, who: B.who }),
    ],
  };
}
