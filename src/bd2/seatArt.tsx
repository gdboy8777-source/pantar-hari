import React from "react";
import { SEATS, seatKindOf, type SeatKind } from "./seating";
import type { Layer, Spot } from "../engine/types";

const INK = "#2b1d33";
const WOOD = "#9a6a43";
const WOOD_D = "#7a4d2e";

/**
 * Seat furniture drawn from the SAME SeatSurface numbers the pose solver uses:
 *   seat plane = spot.y − seatH, front edge = spot.x + face·mid·depth, rear edge = spot.x − face·(1−mid)·depth.
 * Two layers: "back" (rear legs, backrest, seat slab – drawn BEHIND the sitter) and "front" (front legs, rails and
 * rungs – drawn IN FRONT of the sitter's calves, never over the thighs).
 */
export const SeatArt: React.FC<{ kind: SeatKind; x: number; y: number; face: 1 | -1; h?: number; part: "back" | "front" }> = ({ kind, x, y, face, h, part }) => {
  const S = SEATS[kind];
  const top = h ?? S.h;
  const mid = (S.pelvisFrac[0] + S.pelvisFrac[1]) / 2;
  const fx = x + face * mid * S.depth;
  const rx = x - face * (1 - mid) * S.depth;
  const xa = Math.min(fx, rx);
  const xb = Math.max(fx, rx);
  const w = xb - xa;
  const yt = y - top;
  const ox = -face * 22; // the far legs are shown 3/4 behind the sitter
  const oy = -11;
  const sw = 5;
  const back = part === "back";
  const leg = (lx: number, ly0: number, ly1: number, t = 12, c = WOOD_D) => <rect x={lx - t / 2} y={ly0} width={t} height={Math.max(1, ly1 - ly0)} fill={c} stroke={INK} strokeWidth={4.5} />;
  const shadow = <ellipse cx={(xa + xb) / 2} cy={y + 2} rx={w / 2 + 16} ry={8} fill={INK} opacity={0.15} />;
  const slab = (t: number, col: string, rr = 3) => (
    <g>
      <path d={`M ${xa + 2},${yt} L ${xa + 2 + ox},${yt + oy} L ${xb + ox},${yt + oy} L ${xb},${yt} Z`} fill="#8a5a38" stroke={INK} strokeWidth={4} />
      <rect x={xa} y={yt} width={w} height={t} rx={rr} fill={col} stroke={INK} strokeWidth={sw} />
    </g>
  );
  const backrest = (bh: number, lean: number, col: string) => (
    <rect x={rx - 12} y={yt - bh + 40} width={30} height={bh - 30} rx={12} fill={col} stroke={INK} strokeWidth={sw} transform={`rotate(${face * -lean} ${rx} ${yt})`} />
  );

  switch (kind) {
    case "floor-mat":
      return back ? (
        <g>
          {shadow}
          <rect x={xa - 20} y={y - 9} width={w + 40} height={11} rx={4} fill="#d9b46a" stroke={INK} strokeWidth={sw} />
          {Array.from({ length: 9 }, (_, i) => <line key={i} x1={xa - 14 + (i * (w + 28)) / 8} x2={xa - 14 + (i * (w + 28)) / 8} y1={y - 8} y2={y - 1} stroke={INK} strokeOpacity={0.35} strokeWidth={2} />)}
        </g>
      ) : null;
    case "veranda-step":
    case "concrete-ledge":
      return back ? (
        <g>
          {shadow}
          <rect x={xa} y={yt} width={w} height={top} fill="#b9b2a6" stroke={INK} strokeWidth={sw} />
          {[0.33, 0.66].map((k) => <line key={k} x1={xa} x2={xb} y1={yt + top * k} y2={yt + top * k} stroke={INK} strokeOpacity={0.4} strokeWidth={3} />)}
        </g>
      ) : null;
    case "piri":
    case "low-stool":
    case "stool":
    case "boat-plank":
    case "bench": {
      const t = kind === "piri" ? 11 : kind === "bench" ? 14 : kind === "boat-plank" ? 9 : 12;
      const col = kind === "piri" ? "#b07a44" : WOOD;
      if (back) return <g>{shadow}{leg(xa + 14 + ox * 0.6, yt + t + oy, y + oy, 11)}{leg(xb - 14 + ox * 0.6, yt + t + oy, y + oy, 11)}{slab(t, col, kind === "piri" ? 6 : 3)}</g>;
      return (
        <g>
          {leg(xa + 14, yt + t, y, 12)}
          {leg(xb - 14, yt + t, y, 12)}
          {(kind === "bench" || kind === "stool" || kind === "low-stool") && <rect x={xa + 14} y={y - top * 0.32} width={Math.max(4, w - 28)} height={7} fill={WOOD_D} stroke={INK} strokeWidth={4} />}
        </g>
      );
    }
    case "morha":
      return back ? (
        <g>
          {shadow}
          <rect x={xa + 4} y={yt + 6} width={w - 8} height={top - 6} rx={14} fill="#c79a52" stroke={INK} strokeWidth={sw} />
          {Array.from({ length: 6 }, (_, i) => <line key={i} x1={xa + 8} x2={xb - 8} y1={yt + 16 + (i * (top - 26)) / 5} y2={yt + 16 + (i * (top - 26)) / 5} stroke={INK} strokeOpacity={0.35} strokeWidth={2.4} />)}
          <ellipse cx={(xa + xb) / 2} cy={yt + 4} rx={w / 2 + 2} ry={9} fill="#e1b56a" stroke={INK} strokeWidth={sw} />
        </g>
      ) : null;
    case "chair":
      if (back)
        return (
          <g>
            {shadow}
            {leg(rx + face * 8 + ox * 0.6, yt + 10 + oy, y + oy, 10)}
            {leg(fx - face * 8 + ox * 0.6, yt + 10 + oy, y + oy, 10)}
            {backrest(S.backrest?.h ?? 120, S.backrest?.lean ?? 6, WOOD)}
            {slab(10, WOOD)}
          </g>
        );
      return <g>{leg(fx - face * 8, yt + 10, y, 11)}{leg(rx + face * 8, yt + 10, y, 11)}<rect x={xa + 6} y={y - top * 0.3} width={Math.max(4, w - 12)} height={6} fill={WOOD_D} stroke={INK} strokeWidth={3.5} /></g>;
    case "sofa":
      return back ? (
        <g>
          {shadow}
          {backrest(S.backrest?.h ?? 150, S.backrest?.lean ?? 14, "#a8564b")}
          <rect x={xa - 8} y={yt + 14} width={w + 16} height={top - 14} rx={8} fill="#8c4339" stroke={INK} strokeWidth={sw} />
          <rect x={xa - 4} y={yt - 4} width={w + 8} height={26} rx={12} fill="#b75d51" stroke={INK} strokeWidth={sw} />
        </g>
      ) : <g>{leg(xa + 4, y - 12, y, 12)}{leg(xb - 4, y - 12, y, 12)}</g>;
    case "bus-seat":
      return back ? (
        <g>
          {shadow}
          {backrest(S.backrest?.h ?? 140, S.backrest?.lean ?? 12, "#3d6aa6")}
          <rect x={xa - 6} y={yt + 8} width={w + 12} height={top - 8} rx={6} fill="#37577f" stroke={INK} strokeWidth={sw} />
          <rect x={xa - 6} y={yt - 4} width={w + 12} height={22} rx={10} fill="#4a7cc0" stroke={INK} strokeWidth={sw} />
        </g>
      ) : <g><line x1={fx + face * 46} x2={fx + face * 46} y1={y - 190} y2={y} stroke="#b8c0c8" strokeWidth={9} /><line x1={fx + face * 46} x2={fx + face * 46} y1={y - 190} y2={y} stroke={INK} strokeWidth={2} /></g>;
    case "rickshaw-seat":
      return back ? (
        <g>
          {shadow}
          {backrest(S.backrest?.h ?? 110, S.backrest?.lean ?? 18, "#d9503f")}
          <rect x={xa - 6} y={yt + 12} width={w + 12} height={top - 32} rx={6} fill="#6b4a35" stroke={INK} strokeWidth={sw} />
          <rect x={xa - 6} y={yt - 2} width={w + 12} height={22} rx={10} fill="#e3a83b" stroke={INK} strokeWidth={sw} />
        </g>
      ) : <g><rect x={xa - 10} y={y - 24} width={w + 20} height={12} fill="#b7b0a4" stroke={INK} strokeWidth={4} /></g>;
    case "bed-edge":
    case "charpai-edge": {
      const rope = kind === "charpai-edge";
      const len = 360;
      const x0 = face > 0 ? fx + 6 - len : fx - 6; // the bed body extends AWAY from the leg side
      const xs = face > 0 ? x0 : x0;
      return back ? (
        <g>
          {shadow}
          {leg(xs + 16, yt + 12, y, 18)}
          {leg(xs + len - 16, yt + 12, y, 18)}
          <rect x={xs} y={yt} width={len} height={rope ? 12 : 24} rx={6} fill={rope ? "#8a5a38" : "#f1e7da"} stroke={INK} strokeWidth={sw} />
          {rope && Array.from({ length: 16 }, (_, i) => <line key={i} x1={xs + 14 + (i * (len - 28)) / 15} x2={xs + 14 + (i * (len - 28)) / 15} y1={yt + 1} y2={yt + 11} stroke={INK} strokeOpacity={0.5} strokeWidth={2.2} />)}
        </g>
      ) : null;
    }
  }
};

/** every sit spot of a scene → back/front furniture layers (depth-sorted around the sitter, who stands at y = spot.y) */
export function seatLayers(spots: Spot[], sceneId: string, skip: (s: Spot) => boolean = () => false): Layer[] {
  const out: Layer[] = [];
  for (const s of spots) {
    if (s.kind !== "sit" || skip(s)) continue;
    const kind = seatKindOf(s, sceneId);
    const h = s.seatH ?? SEATS[kind].h;
    out.push({ key: `seat-back-${s.id}`, y: s.y - 0.6, node: <SeatArt kind={kind} x={s.x} y={s.y} face={s.face} h={h} part="back" /> });
    out.push({ key: `seat-front-${s.id}`, y: s.y + 0.6, node: <SeatArt kind={kind} x={s.x} y={s.y} face={s.face} h={h} part="front" /> });
  }
  return out;
}
