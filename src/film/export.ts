import type { Action } from "../engine/types";
import { actInfo } from "../bd/acts";
import { CHAPTERS } from "./script";
import cuesJson from "./cues.json";
import { itemsOf } from "./dsl";

const FPS = cuesJson.fps;
const ts = (fr: number, comma = true) => {
  const ms = Math.round((fr / FPS) * 1000);
  const h = Math.floor(ms / 3600000), m = Math.floor((ms % 3600000) / 60000), s = Math.floor((ms % 60000) / 1000), r = ms % 1000;
  const p = (n: number, l = 2) => String(n).padStart(l, "0");
  return `${p(h)}:${p(m)}:${p(s)}${comma ? "," : "."}${p(r, 3)}`;
};
export const clock = (fr: number) => { const s = fr / FPS; return `${Math.floor(s / 60)}:${(s % 60).toFixed(2).padStart(5, "0")}`; };

const wrap = (t: string, max = 42) => {
  const words = t.split(/\s+/); const lines: string[] = []; let cur = "";
  for (const w of words) { if ((cur + " " + w).trim().length > max && cur) { lines.push(cur); cur = w; } else cur = (cur + " " + w).trim(); }
  if (cur) lines.push(cur);
  return lines.join("\n");
};

export interface Row { n: number; ch: string; title: string; scene: string; f0: number; f1: number; who: string; text: string; visual: string }

const describe = (a: Action): string[] => {
  switch (a.t) {
    case "act": return [`act: ${actInfo(a.kind)?.en ?? a.kind} (${a.who})`];
    case "eat": return [`eats from plate (${a.who})`];
    case "shot": return [`camera: ${a.kind}${a.who ? ` on ${a.who}` : ""}`];
    case "cam": return [`camera pattern: ${a.id.replace("cam-", "")}`];
    case "enter": return [`${a.who} enters`];
    case "walk": return [`${a.who} walks`];
    case "sit": return [`${a.who} sits`];
    case "lie": return [`${a.who} lies down`];
    case "stage": return [`${a.item}: ${a.id}`];
    case "emote": return [`${a.who}: ${a.emo}`];
    case "react": return [`${a.who} ${a.kind}`];
    case "look": return [`${a.who} looks at ${a.at}`];
    case "par": case "seq": return a.actions.flatMap(describe);
    default: return [];
  }
};

export function rows(): Row[] {
  const out: Row[] = []; let n = 0;
  CHAPTERS.forEach((c, ci) => {
    const cc = cuesJson.chapters[ci];
    const items = itemsOf(c.beats);
    const visuals: string[] = [];
    const collect = (a: Action) => {
      if (a.t === "par") { const hasText = a.actions.some((x) => x.t === "narrate" || x.t === "say"); const v = a.actions.filter((x) => x.t !== "narrate" && x.t !== "say").flatMap(describe); if (hasText) visuals.push(v.join("; ")); else a.actions.forEach(collect); }
      else if (a.t === "narrate" || a.t === "say") visuals.push("");
    };
    c.beats.forEach(collect);
    items.forEach((it, i) => out.push({ n: ++n, ch: c.key, title: c.title, scene: c.scene, f0: cc.abs[i].start, f1: cc.abs[i].end, who: it.who ?? "narrator", text: it.text, visual: visuals[i] ?? "" }));
  });
  return out;
}

export const srt = () => rows().map((r, i) => `${i + 1}\n${ts(r.f0)} --> ${ts(r.f1)}\n${wrap(r.text)}\n`).join("\n");

export const beatMapMd = () =>
  `# AmaGolpo · পান্তার হাঁড়ি — Narration-to-visual beat map\n\nFrame-accurate (30 fps). Times come from the energy-based segmentation of the supplied narration, aligned to the script by dynamic programming (tools/align.ts).\n\n| # | Time | Frames | Chapter / location | Speaker | Spoken words | Visual evidence on screen |\n|---|---|---|---|---|---|---|\n` +
  rows().map((r) => `| ${r.n} | ${clock(r.f0)}–${clock(r.f1)} | ${r.f0}–${r.f1} | ${r.ch} · ${r.scene} | ${r.who} | ${r.text} | ${r.visual || "—"} |`).join("\n") + "\n";
