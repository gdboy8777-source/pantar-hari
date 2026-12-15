import React from "react";
import type { ActProp } from "./acts";
import { Gamchha, Notes } from "./props2";
import { UmbrellaOpen, UmbrellaClosed, UMBRELLA_VARIANTS, umbrellaMetrics } from "../bd2/umbrella";
import { PROP_BY_ID } from "./props";
import { PROPS_A } from "./props1";

const BOWL = PROPS_A.find((p) => p.id === "fish-curry-bowl")!;

/** draws a prop that an act places into a hand (origin = grip point) */
export const ActPropArt: React.FC<{ p: ActProp; f: number }> = ({ p, f }) => {
  switch (p.id) {
    case "gamchha-stretch":
      return <Gamchha v={2} color="#d9503f" f={f} />;
    case "umbrella":
      return <ActUmbrella open={p.o ?? 1} f={f} />;
    case "money-notes":
      return <g transform="translate(0 6)"><Notes n={5} fan={0.5} /></g>;
    case "bowl-curry":
      return <g transform="translate(0 -4)">{BOWL.draw({ f, v: 0 })}</g>;
    default: {
      const d = PROP_BY_ID[p.id];
      return d ? <>{d.draw({ f, v: p.v })}</> : null;
    }
  }
};

/** close-umbrella act: same canonical umbrella, collapsing from open → furled; grip at the hand */
const ActUmbrella: React.FC<{ open: number; f: number }> = ({ open, f }) => {
  const v = UMBRELLA_VARIANTS[0];
  const m = umbrellaMetrics(v, { head: 1, w: 1 }, 300);
  return open > 0.2 ? <UmbrellaOpen v={v} R={m.R} rimDist={300} open={open} wet={1} drip={1} f={f} /> : <UmbrellaClosed v={v} len={215} wet={1} drip={1} f={f} />;
};
