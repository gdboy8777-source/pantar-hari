import fs from "fs";
const b = fs.readFileSync("/tmp/n.bin");
const off = 44; const n = (b.length - off) >> 1; const sr = 24000;
const hop = 240; const env = [];
for (let i = 0; i + hop <= n; i += hop) { let s = 0; for (let k = 0; k < hop; k++) { const v = b.readInt16LE(off + (i + k) * 2) / 32768; s += v * v; } env.push(Math.sqrt(s / hop)); }
const sorted = [...env].sort((a, b) => a - b);
console.log("p50", sorted[env.length >> 1], "p90", sorted[Math.floor(env.length * .9)], "p97", sorted[Math.floor(env.length * .97)], "p10", sorted[Math.floor(env.length * .1)], "min", sorted[0]);
fs.writeFileSync("/tmp/env.json", JSON.stringify(env));
const peak = sorted[Math.floor(env.length * .97)];
for (const thrF of [0.04, 0.08, 0.12]) {
  const thr = peak * thrF; let runs = []; let q = 0;
  env.forEach((v, i) => { if (v < thr) q++; else { if (q) runs.push(q); q = 0; } });
  const h = {}; for (const r of runs) { const s = r * .01; const k = s < .15 ? "<.15" : s < .25 ? ".15-.25" : s < .4 ? ".25-.4" : s < .7 ? ".4-.7" : s < 1.2 ? ".7-1.2" : ">1.2"; h[k] = (h[k] || 0) + 1; }
  console.log(thrF, h);
}
