import React from "react";
import { C, CREAM, D, HL, INK, P, line, sh } from "./kit";

/**
 * Bangladeshi market fish. Each species has its own silhouette, colour logic and signature marks —
 * NOT one fish recoloured.  Origin = centre of body, head to the RIGHT (flip with scale(-1,1)).
 * Reference notes (docs/REFERENCE_LOG.md): hilsa = deep silver, keeled belly, big scales; rohu = olive back,
 * reddish fins, thick; katla = massive head, upturned jaw; pangas = pale, long barbels; magur/shing = scaleless, dark,
 * whiskers; mola/puti = tiny silvery; koi = climbing perch, spiny, golden-brown; tengra = small catfish; boal = wide mouth.
 */
export type FishKind = "hilsa" | "rohu" | "katla" | "mrigal" | "pangas" | "tilapia" | "koi" | "magur" | "shing" | "mola" | "puti" | "tengra" | "boal" | "prawn";
export const FISH_KINDS: FishKind[] = ["hilsa", "rohu", "katla", "mrigal", "pangas", "tilapia", "koi", "magur", "shing", "mola", "puti", "tengra", "boal", "prawn"];
export const FISH_BN: Record<FishKind, string> = {
  hilsa: "ইলিশ", rohu: "রুই", katla: "কাতলা", mrigal: "মৃগেল", pangas: "পাঙ্গাস", tilapia: "তেলাপিয়া", koi: "কই",
  magur: "মাগুর", shing: "শিং", mola: "মলা", puti: "পুঁটি", tengra: "টেংরা", boal: "বোয়াল", prawn: "চিংড়ি",
};

interface Spec { len: number; h: number; back: string; side: string; belly: string; fin: string; head: number; jaw?: "up" | "wide"; whisk?: number; spots?: boolean; scale?: boolean; dorsal?: number; tail: number }
const SPEC: Record<Exclude<FishKind, "prawn">, Spec> = {
  hilsa: { len: 96, h: 26, back: "#6f8fa6", side: "#d4dde4", belly: "#f1f3f4", fin: "#a9b6c0", head: 0.2, scale: true, tail: 22, dorsal: 8 },
  rohu: { len: 100, h: 30, back: "#6b6a46", side: "#b8a77a", belly: "#efe3c2", fin: "#d4553d", head: 0.22, scale: true, tail: 22, dorsal: 12 },
  katla: { len: 104, h: 34, back: "#59636b", side: "#a8aeb0", belly: "#e6e2d4", fin: "#7a7f80", head: 0.32, jaw: "up", scale: true, tail: 22, dorsal: 12 },
  mrigal: { len: 96, h: 26, back: "#7a8a8e", side: "#c2c9c6", belly: "#efeadb", fin: "#c9a34b", head: 0.2, scale: true, tail: 22, dorsal: 10 },
  pangas: { len: 96, h: 28, back: "#8a98a3", side: "#d9dde0", belly: "#f4f1ea", fin: "#b9c0c6", head: 0.22, whisk: 2, tail: 20, dorsal: 10 },
  tilapia: { len: 70, h: 30, back: "#5e5a4c", side: "#9a9a82", belly: "#d8d3b8", fin: "#c9573b", head: 0.22, scale: true, tail: 16, dorsal: 18 },
  koi: { len: 62, h: 22, back: "#5a4a2e", side: "#a8803c", belly: "#e0c486", fin: "#8a6a30", head: 0.26, spots: true, tail: 14, dorsal: 12 },
  magur: { len: 86, h: 17, back: "#2e2a30", side: "#4a4650", belly: "#8c8590", fin: "#3a363e", head: 0.2, whisk: 4, tail: 14, dorsal: 5 },
  shing: { len: 74, h: 16, back: "#5a3a2a", side: "#8a6240", belly: "#d9c29a", fin: "#6a4a30", head: 0.2, whisk: 4, tail: 12, dorsal: 5 },
  mola: { len: 34, h: 9, back: "#9fb2a6", side: "#e6efe9", belly: "#fbfbf4", fin: "#d9e3dc", head: 0.2, tail: 8, dorsal: 3 },
  puti: { len: 40, h: 14, back: "#a8a56a", side: "#e0d9a0", belly: "#f6f1d8", fin: "#d6573f", head: 0.22, spots: true, tail: 9, dorsal: 5 },
  tengra: { len: 46, h: 12, back: "#8a7a5c", side: "#d6c9a2", belly: "#f1ead2", fin: "#9a8a68", head: 0.26, whisk: 3, tail: 9, dorsal: 5 },
  boal: { len: 110, h: 28, back: "#5f6a5a", side: "#aeb4a6", belly: "#ece8d6", fin: "#7a8070", head: 0.3, jaw: "wide", whisk: 2, tail: 20, dorsal: 6 },
};

export const Fish: React.FC<{ kind: FishKind; scale?: number; wiggle?: number; dead?: boolean }> = ({ kind, scale = 1, wiggle = 0, dead = false }) => {
  if (kind === "prawn") return <Prawn scale={scale} />;
  const s = SPEC[kind];
  const L = s.len / 2;
  const h = s.h / 2;
  const hd = s.len * s.head;
  const tx = -L;
  const bend = wiggle * 5;
  return (
    <g transform={`scale(${scale})`}>
      <path d={`M ${tx + 4},0 L ${tx - s.tail},${-h * 0.95 + bend} Q ${tx - s.tail * 0.55},${bend * 0.4} ${tx - s.tail},${h * 0.95 + bend} Z`} fill={s.fin} {...line(3.5)} />
      {s.dorsal ? <path d={`M ${-L * 0.25},${-h * 0.92} Q ${-L * 0.05},${-h - s.dorsal} ${L * 0.22},${-h * 0.9} Z`} fill={s.fin} {...line(3)} /> : null}
      <path d={`M ${-L * 0.1},${h * 0.9} L ${-L * 0.28},${h + 6} L ${L * 0.12},${h * 0.92} Z`} fill={s.fin} {...line(3)} />
      <path d={`M ${tx},${-h * 0.35} Q ${-L * 0.3},${-h * 1.1} ${L * 0.25},${-h} Q ${L * 0.82},${-h * 0.8} ${L},${s.jaw === "up" ? -h * 0.25 : 0} Q ${L * 0.86},${h * 0.85} ${L * 0.18},${h} Q ${-L * 0.4},${h * 1.05} ${tx},${h * 0.35} Z`} fill={s.side} {...line(4)} />
      <path d={`M ${tx + 2},${-h * 0.32} Q ${-L * 0.3},${-h * 1.05} ${L * 0.25},${-h * 0.98} Q ${L * 0.6},${-h * 0.85} ${L * 0.74},${-h * 0.45} Q 0,${-h * 0.35} ${tx + 2},${-h * 0.1} Z`} fill={s.back} opacity={0.92} />
      <path d={`M ${tx + 2},${h * 0.3} Q ${-L * 0.3},${h * 1.0} ${L * 0.16},${h * 0.97} Q ${L * 0.5},${h * 0.9} ${L * 0.66},${h * 0.5} Q 0,${h * 0.25} ${tx + 2},${h * 0.05} Z`} fill={s.belly} opacity={0.95} />
      {s.scale && [0, 1, 2, 3, 4].map((i) => <React.Fragment key={i}>{D(`M ${-L * 0.6 + i * 15},${-h * 0.45} q 5,${h * 0.5} 0,${h * 0.9}`, 2, 0.22)}</React.Fragment>)}
      {s.spots && [0, 1, 2, 3].map((i) => <circle key={i} cx={-L * 0.4 + i * 13} cy={-h * 0.15 + (i % 2) * 6} r={2.2} fill={INK} opacity={0.35} />)}
      {kind === "hilsa" && P(`M ${-L * 0.5},${h * 0.72} L ${L * 0.5},${h * 0.8}`, "none", 1.8)}
      {kind === "pangas" && D(`M ${-L * 0.7},${-h * 0.1} L ${L * 0.5},${-h * 0.05}`, 2.2, 0.25)}
      {kind === "tilapia" && [0, 1, 2, 3, 4].map((i) => <React.Fragment key={i}>{D(`M ${-L * 0.55 + i * 13},${-h * 0.8} l 0,${h * 1.5}`, 2.2, 0.2)}</React.Fragment>)}
      <path d={`M ${L - hd},${-h * 0.8} Q ${L - hd - 7},0 ${L - hd},${h * 0.85}`} fill="none" {...line(3)} />
      {s.whisk ? Array.from({ length: s.whisk }).map((_, i) => <path key={i} d={`M ${L - 3},${2 + (i % 2) * 3} q 14,${(i - s.whisk! / 2) * 8 + 4} 24,${(i - s.whisk! / 2) * 10 + 9}`} fill="none" {...line(2.5)} />) : null}
      {s.jaw === "up" && P(`M ${L - 2},${-h * 0.2} L ${L - 14},${h * 0.1}`, "none", 3)}
      {s.jaw === "wide" && P(`M ${L - 1},${h * 0.05} L ${L - 20},${h * 0.2}`, "none", 3)}
      {dead ? <path d={`M ${L - hd * 0.5 - 3},${-h * 0.35 - 3} l 6,6 M ${L - hd * 0.5 + 3},${-h * 0.35 - 3} l -6,6`} {...line(2)} /> : <>{C(L - hd * 0.5, -h * 0.35, Math.max(2.4, h * 0.2), CREAM, 2.5)}<circle cx={L - hd * 0.5 + 0.8} cy={-h * 0.35} r={Math.max(1.2, h * 0.09)} fill={INK} /></>}
      {HL(`M ${-L * 0.5},${-h * 0.55} Q 0,${-h * 0.8} ${L * 0.3},${-h * 0.62}`, 2.4)}
    </g>
  );
};

const Prawn: React.FC<{ scale: number }> = ({ scale }) => (
  <g transform={`scale(${scale})`}>
    <path d="M -26,6 Q -30,-14 -6,-18 Q 20,-18 30,-4 Q 34,4 24,6 Q 20,-6 4,-6 Q -8,-4 -10,10 Z" fill="#e3a58a" {...line(3.5)} />
    {[-16, -6, 4, 14].map((x) => <React.Fragment key={x}>{D(`M ${x},-17 q 4,6 0,14`, 2, 0.3)}</React.Fragment>)}
    <path d="M -26,6 l -10,-4 l 2,10 Z" fill={sh("#e3a58a", -14)} {...line(3)} />
    <path d="M 28,-4 q 14,-14 30,-12 M 28,-2 q 14,-6 28,0" fill="none" {...line(2)} />
    {C(24, -8, 2, INK, 1)}
    <path d="M -8,8 q 2,8 6,8 M 2,8 q 2,8 6,8 M 12,6 q 2,8 6,8" fill="none" {...line(2.5)} />
  </g>
);

/** fish lying on a tray / ice / banana leaf, tilted slightly */
export const FishPile: React.FC<{ kinds: FishKind[]; seed?: number; w?: number }> = ({ kinds, seed = 1, w = 120 }) => (
  <g>
    {kinds.map((k, i) => {
      const x = ((i * 53 + seed * 17) % 100) / 100 - 0.5;
      const y = ((i * 37 + seed * 11) % 60) / 60 - 0.5;
      return (
        <g key={i} transform={`translate(${x * w * 0.55} ${y * 20 - i * 3}) rotate(${(((i * 7 + seed * 5) % 21) - 10) * 1.3}) scale(${i % 2 ? -1 : 1} 1)`}>
          <Fish kind={k} scale={0.62} dead />
        </g>
      );
    })}
  </g>
);
