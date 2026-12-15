import React from "react";
import { shade } from "../engine/math";

/**
 * STYLE KIT — the ORIGINAL FIXED STYLE vocabulary, nothing new:
 * flat fills, one dark-plum outline (#2b1d33), round joins, one lighter tone + one darker tone per object,
 * no gradients on objects, small cream highlights.
 */
export const INK = "#2b1d33";
export const CREAM = "#fffaf0";
export const sh = (c: string, n: number) => shade(c, n);

export const line = (w = 4) => ({ stroke: INK, strokeWidth: w, strokeLinejoin: "round" as const, strokeLinecap: "round" as const });

type N = React.ReactNode;
export const R = (x: number, y: number, w: number, h: number, fill: string, r = 0, sw = 4): N => <rect x={x} y={y} width={w} height={h} rx={r} fill={fill} {...line(sw)} />;
export const E = (cx: number, cy: number, rx: number, ry: number, fill: string, sw = 4): N => <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={fill} {...line(sw)} />;
export const C = (cx: number, cy: number, r: number, fill: string, sw = 4): N => <circle cx={cx} cy={cy} r={r} fill={fill} {...line(sw)} />;
export const P = (d: string, fill = "none", sw = 4): N => <path d={d} fill={fill} {...line(sw)} />;
/** thin detail stroke (wood grain, stitches, folds): ink at low opacity, never a new colour */
export const D = (d: string, sw = 2.5, o = 0.35): N => <path d={d} fill="none" stroke={INK} strokeOpacity={o} strokeWidth={sw} strokeLinecap="round" />;
export const HL = (d: string, sw = 3): N => <path d={d} fill="none" stroke={CREAM} strokeOpacity={0.7} strokeWidth={sw} strokeLinecap="round" />;

/** soft contact shadow, the original scenes use the same translucent plum ellipse */
export const Shadow: React.FC<{ rx: number; ry?: number; o?: number }> = ({ rx, ry = rx * 0.18, o = 0.18 }) => <ellipse cx={0} cy={2} rx={rx} ry={ry} fill={INK} opacity={o} />;

/** a small Bengali signboard: used by shops, rickshaws, banners */
export const Sign: React.FC<{ w: number; h: number; fill: string; text: string; color?: string; size?: number; ff?: string }> = ({ w, h, fill, text, color = CREAM, size, ff = "Hind Siliguri, sans-serif" }) => (
  <g>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={6} fill={fill} {...line(4)} />
    <rect x={-w / 2 + 6} y={-h / 2 + 6} width={w - 12} height={h - 12} rx={3} fill="none" stroke={CREAM} strokeOpacity={0.55} strokeWidth={2} />
    <text x={0} y={(size ?? h * 0.46) * 0.36} textAnchor="middle" fontFamily={ff} fontWeight={700} fontSize={size ?? h * 0.46} fill={color}>
      {text}
    </text>
  </g>
);

/** seeded noise for deterministic wear/clutter */
export function hash01(s: string, n = 0): number {
  let h = 2166136261 ^ n;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  h ^= h >>> 13;
  h = Math.imul(h, 0x5bd1e995);
  h ^= h >>> 15;
  return (h >>> 0) / 4294967296;
}
