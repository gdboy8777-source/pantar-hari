import "./scenes";
import { compile } from "../engine/compile";
import type { Timeline } from "../engine/timeline";
import type { Story } from "../engine/types";
import { CHAPTERS } from "./script";
import { bindCues, itemsOf, type Chapter } from "./dsl";
import cuesJson from "./cues.json";

export const FPS = 30;
export const SEED = 7;
export interface Shot extends Chapter { start: number; end: number; tl: Timeline; cues: { start: number; end: number }[]; abs: { start: number; end: number }[]; items: { text: string; who?: string }[] }

export const TOTAL_FRAMES: number = cuesJson.totalFrames;

export function buildFilm(): Shot[] {
  return CHAPTERS.map((c, i) => {
    const cc = cuesJson.chapters[i];
    if (!cc || cc.key !== c.key) throw new Error(`cues.json out of date for ${c.key} — run: npm run align`);
    const beats = bindCues(c.beats, cc.cues, 0);
    const story: Story = { key: c.key, title: c.title, en: c.key, scene: c.scene, logline: c.look ?? "", roles: c.roles, beats };
    let tl: Timeline;
    try { tl = compile(c.key, SEED, { story, audio: { cues: cc.cues, durationFrames: cc.end - cc.start }, cameraMode: "authored" }); } catch (e) { throw new Error(`chapter ${c.key}: ${(e as Error).message}`); }
    return { ...c, start: cc.start, end: cc.end, tl, cues: cc.cues, abs: cc.abs, items: itemsOf(c.beats) };
  });
}

let cache: Shot[] | null = null;
export const film = (): Shot[] => (cache ??= buildFilm());
