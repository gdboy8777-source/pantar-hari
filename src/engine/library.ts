import { STORIES, LAB_STORIES, BD_STORIES, BD2_STORIES, CALL_STORIES, STORY_BY_KEY } from "./stories";
import type { Story } from "./types";
import { FISH_BY_ID, VEHICLE_BY_ID } from "../bd2/registry";

/** ONE canonical story library: Studio, gallery/showcase, QA and export all read these groups (nothing is copied). */
export const STORY_LIBRARY: { id: string; title: string; note: string; stories: Story[] }[] = [
  { id: "call", title: "📞 রিমোট কল (দুই লোকেশন)", note: "true multi-location split on one master clock", stories: CALL_STORIES },
  { id: "foundation", title: "মূল ফাউন্ডেশন গল্প", note: "original FIXED STYLE stories", stories: STORIES },
  { id: "bd", title: "বাংলাদেশ সম্প্রসারণ", note: "Bangladesh expansion", stories: BD_STORIES },
  { id: "bd2", title: "বাংলাদেশ আল্ট্রা (BD2)", note: "Bangladesh Ultra", stories: BD2_STORIES },
  { id: "lab", title: "🧪 QA ল্যাব (পরীক্ষামূলক)", note: "QA lab scenes – not for production", stories: LAB_STORIES },
];
export const ALL_STORIES: Story[] = STORY_LIBRARY.flatMap((g) => g.stories);
export { STORY_BY_KEY };

/** shared authoring state: assets picked in the gallery are inserted into the story the Studio compiles */
export type Insert = { kind: "fish" | "vehicle"; id: string };
const KEY = "fixedstyle-inserts-v1";
export const getInserts = (): Insert[] => { try { return JSON.parse(localStorage.getItem(KEY) ?? "[]"); } catch { return []; } };
export const addInsert = (i: Insert) => { localStorage.setItem(KEY, JSON.stringify([...getInserts(), i])); window.dispatchEvent(new Event("inserts")); };
export const clearInserts = () => { localStorage.removeItem(KEY); window.dispatchEvent(new Event("inserts")); };
export const INSERTABLE = { fish: Object.keys(FISH_BY_ID), vehicle: Object.keys(VEHICLE_BY_ID) };
export function withInserts(story: Story, ins: Insert[]): Story {
  if (!ins.length) return story;
  const y = story.scene && String(story.scene).length ? 975 : 975;
  return { ...story, beats: [...ins.map((i, k): import("./types").Action => ({ t: "stage", item: i.kind, id: i.id, at: { x: 520 + k * 260, y }, dur: 240, fx: i.kind === "fish" ? "flop" : "still" })), ...story.beats] };
}

export const HANDHELD_PRESETS = { tripod: 0, drift: 0.25, emotional: 0.6, chase: 1.2 } as const;
