import type { SceneDef } from "./types";

/**
 * COLOUR PIPELINE (one owner, documented order). Replaces the old full-frame multiply/vignette "grade".
 *   1. ENVIRONMENT grade  – saturate/contrast/brightness filter applied ONLY to the scene (Back + scene layers + props).
 *   2. ACTORS             – never darkened; at night a small brightness lift keeps clothing/skin readable.
 *   3. PANEL TINT         – one soft-light colour wash for light mood, clipped to the panel (never `multiply`).
 *   4. PANEL VIGNETTE     – very light edge falloff (<= 0.12), clipped to the panel.
 * A remote-call panel owns its own Grade; nothing is shared across panels.
 */
export type Mood = "morning" | "noon" | "evening" | "night" | "rain" | "indoor" | "day";
export interface Grade {
  mood: Mood;
  env: { saturate: number; contrast: number; brightness: number };
  actorBrightness: number;
  tint: string;
  tintOpacity: number;
  vignette: number;
}

const BASE: Record<Mood, Grade> = {
  morning: { mood: "morning", env: { saturate: 1.16, contrast: 1.03, brightness: 1.04 }, actorBrightness: 1, tint: "#ffd89a", tintOpacity: 0.16, vignette: 0.05 },
  noon: { mood: "noon", env: { saturate: 1.2, contrast: 1.04, brightness: 1.03 }, actorBrightness: 1, tint: "#fff0b8", tintOpacity: 0.1, vignette: 0.04 },
  day: { mood: "day", env: { saturate: 1.16, contrast: 1.03, brightness: 1.02 }, actorBrightness: 1, tint: "#ffe9b0", tintOpacity: 0.08, vignette: 0.04 },
  evening: { mood: "evening", env: { saturate: 1.2, contrast: 1.05, brightness: 1.02 }, actorBrightness: 1.02, tint: "#ff9a52", tintOpacity: 0.26, vignette: 0.08 },
  night: { mood: "night", env: { saturate: 1.12, contrast: 1.04, brightness: 1.12 }, actorBrightness: 1.1, tint: "#4a5cc0", tintOpacity: 0.26, vignette: 0.1 },
  rain: { mood: "rain", env: { saturate: 1.02, contrast: 1.02, brightness: 1.04 }, actorBrightness: 1.03, tint: "#6f9ec8", tintOpacity: 0.2, vignette: 0.07 },
  indoor: { mood: "indoor", env: { saturate: 1.14, contrast: 1.03, brightness: 1.03 }, actorBrightness: 1, tint: "#ffc070", tintOpacity: 0.16, vignette: 0.06 },
};

export function moodOf(scene: Pick<SceneDef, "id" | "time">): Mood {
  const id = String(scene.id);
  const t = scene.time ?? "";
  const key = id.includes(":") ? id.split(":").pop()! : "";
  if (key === "rain" || /বৃষ্টি/.test(t) || id.includes("rain")) return "rain";
  if (key === "night" || /রাত/.test(t)) return "night";
  if (key === "evening" || /গোধূলি|সন্ধ্যা|বিকাল/.test(t)) return "evening";
  if (key === "noon" || /দুপুর/.test(t)) return "noon";
  if (key === "morning" || /সকাল/.test(t)) return "morning";
  if (id === "flat") return "indoor";
  return "day";
}

export const gradeOf = (scene: Pick<SceneDef, "id" | "time">): Grade => BASE[moodOf(scene)];
export const envFilter = (g: Grade): string => `saturate(${g.env.saturate}) contrast(${g.env.contrast}) brightness(${g.env.brightness})`;
export const actorFilter = (g: Grade): string | undefined => (g.actorBrightness === 1 ? undefined : `brightness(${g.actorBrightness})`);
