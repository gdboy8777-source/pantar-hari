import fs from "fs";
import "../src/film/scenes";
import { CHAPTERS } from "../src/film/script";
import { itemsOf } from "../src/film/dsl";
import { segmentSpeech } from "../src/engine/audio";

const FPS = 30;
const b = fs.readFileSync("/tmp/n.bin");
const n = (b.length - 44) >> 1;
const samples = new Float32Array(n);
for (let i = 0; i < n; i++) samples[i] = b.readInt16LE(44 + i * 2) / 32768;
const { segments, duration } = segmentSpeech(samples, 24000, { minPause: 0.22, minSpeech: 0.1, threshold: undefined });
console.log("segments", segments.length, "duration", duration);

const items = CHAPTERS.flatMap((c, ci) => itemsOf(c.beats).map((it) => ({ ...it, ci })));
const N = items.length, M = segments.length;
const w = items.map((i) => [...i.text.replace(/\s+/g, "")].length);
const spokenTotal = segments.reduce((s, g) => s + (g.e - g.s), 0);
const rate = spokenTotal / w.reduce((a, b) => a + b, 0);
console.log("items", N, "chars", w.reduce((a, b) => a + b, 0), "sec/char", rate.toFixed(4));
const gapBefore = (j: number) => (j <= 0 ? 3 : segments[j].s - segments[j - 1].e);
const spoken = (a: number, b: number) => { let s = 0; for (let j = a; j < b; j++) s += segments[j].e - segments[j].s; return s; };
const INF = 1e18;
const dp: number[][] = Array.from({ length: N + 1 }, () => new Array(M + 1).fill(INF));
const bk: number[][] = Array.from({ length: N + 1 }, () => new Array(M + 1).fill(-1));
dp[0][0] = 0;
const MAXSEG = 14;
for (let i = 1; i <= N; i++) {
  const exp = w[i - 1] * rate;
  for (let j = i; j <= M; j++) {
    for (let k = 1; k <= MAXSEG && j - k >= i - 1; k++) {
      const prev = dp[i - 1][j - k];
      if (prev >= INF) continue;
      const got = spoken(j - k, j);
      const gap = gapBefore(j - k);
      // length mismatch (relative) − reward for starting an item right after a real pause
      const cost = ((got - exp) * (got - exp)) / (exp + 0.4) - 1.6 * Math.min(gap, 1.5);
      const c = prev + cost;
      if (c < dp[i][j]) { dp[i][j] = c; bk[i][j] = j - k; }
    }
  }
}
// all segments must be consumed; allow trailing (outro noise) segments to attach to the last item
let endJ = M;
const cuts: [number, number][] = [];
let j = endJ;
for (let i = N; i >= 1; i--) { const a = bk[i][j]; cuts.unshift([a, j]); j = a; }
const sec = (v: number) => Math.round(v * FPS);
const cues = cuts.map(([a, bb]) => ({ start: sec(segments[a].s), end: sec(segments[bb - 1].e) }));
// report
let bad = 0;
cues.forEach((c, i) => { const d = (c.end - c.start) / FPS; const e = w[i] * rate; const r = d / e; if (r < 0.6 || r > 1.6) { bad++; console.log("CHECK", i, items[i].text.slice(0, 40), d.toFixed(2), "exp", e.toFixed(2)); } });
console.log("suspicious ratio items:", bad, "/", N);
const totalFrames = Math.ceil(duration * FPS);
let k = 0;
const out = CHAPTERS.map((c, ci) => {
  const cnt = items.filter((it) => it.ci === ci).length;
  const mine = cues.slice(k, k + cnt); k += cnt;
  return { key: c.key, cues: mine };
});
// chapter windows: boundary at the midpoint of the silence between chapters
const chap = out.map((o, i) => {
  const first = o.cues[0].start, last = o.cues[o.cues.length - 1].end;
  const prevLast = i ? out[i - 1].cues[out[i - 1].cues.length - 1].end : 0;
  const nextFirst = i < out.length - 1 ? out[i + 1].cues[0].start : totalFrames;
  const start = i === 0 ? 0 : Math.round((prevLast + first) / 2);
  const end = i === out.length - 1 ? totalFrames : Math.round((last + nextFirst) / 2);
  return { key: o.key, start, end, cues: o.cues.map((c) => ({ start: c.start - start, end: c.end - start })), abs: o.cues };
});
fs.writeFileSync("src/film/cues.json", JSON.stringify({ fps: FPS, totalFrames, chapters: chap }, null, 0));
fs.writeFileSync("tools/alignment.txt", cues.map((c, i) => `${i + 1}\t${(c.start / FPS).toFixed(2)}–${(c.end / FPS).toFixed(2)}\t${items[i].who ?? "narr"}\t${items[i].text}`).join("\n"));
console.log("wrote cues for", chap.length, "chapters; total frames", totalFrames);
if (process.argv[2]) { const [a, bb] = process.argv[2].split("-").map(Number); segments.forEach((g, i) => { if (g.s >= a && g.e <= bb) console.log(i, g.s.toFixed(2), g.e.toFixed(2), (g.e - g.s).toFixed(2), "gap-before", gapBefore(i).toFixed(2)); }); }
