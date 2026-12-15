import { film, TOTAL_FRAMES, FPS } from "../src/film/film";
const F = film();
let err = 0, warn = 0, drift = 0, hand = 0;
for (const s of F) {
  const errs = s.tl.issues.filter((i) => i.level === "error");
  const warns = s.tl.issues.filter((i) => i.level !== "error");
  err += errs.length; warn += warns.length;
  const d = s.tl.sync.filter((x) => x.drift > 12);
  drift += d.length;
  hand += (s.end - s.start) * (s.handheld ?? 0 ? 1 : 0);
  console.log(`${s.key.padEnd(20)} ${((s.end - s.start) / FPS).toFixed(1).padStart(6)}s dur(tl)=${(s.tl.duration / FPS).toFixed(1)}s lines=${s.tl.lines.length} err=${errs.length} warn=${warns.length} lateActs=${d.length}`);
  errs.forEach((e) => console.log("   ERR", e.msg));
  warns.slice(0, 3).forEach((e) => console.log("   warn", e.msg));
  d.slice(0, 3).forEach((x) => console.log("   drift", x.what, x.frame, x.drift));
}
console.log({ chapters: F.length, errors: err, warnings: warn, lateActs: drift, handheldShare: (hand / TOTAL_FRAMES).toFixed(3), minutes: (TOTAL_FRAMES / FPS / 60).toFixed(2) });
