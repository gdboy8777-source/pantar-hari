import React from "react";
import { PROPS_A, type PropDef } from "./props1";
import { PROPS_B } from "./props2";
import { GEN_PROPS } from "../bd2/catalog-props";

export type { PropDef };
export const ALL_PROPS: PropDef[] = [...PROPS_A, ...PROPS_B, ...GEN_PROPS().defs];
export const PROP_BY_ID: Record<string, PropDef> = Object.fromEntries(ALL_PROPS.map((p) => [p.id, p]));
export const PROP_CATS = Array.from(new Set(ALL_PROPS.map((p) => p.cat)));

/** Render a catalogue prop at (x,y) – `v` selects the meaningful variant (colour/construction) */
export const PropBD: React.FC<{ id: string; x?: number; y?: number; s?: number; f?: number; v?: number; flip?: boolean; rot?: number }> = ({ id, x = 0, y = 0, s = 1, f = 0, v = 0, flip, rot = 0 }) => {
  const p = PROP_BY_ID[id];
  if (!p) return null;
  return <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${flip ? -s : s} ${s})`}>{p.draw({ f, v })}</g>;
};
