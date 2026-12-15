import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { EpisodeFrame } from "../src/engine/Episode";
import { film } from "../src/film/film";
import { THUMB_DEFS } from "../src/thumbs/Thumbs";
import { compile } from "../src/engine/compile";

const F = film();
let bad = 0, total = 0, bytes = 0;
const t0 = Date.now();
for (const s of F) {
  const len = Math.min(s.end - s.start, s.tl.duration);
  for (const p of [0.02, 0.25, 0.5, 0.75, 0.97]) {
    const f = Math.floor(len * p); total++;
    try {
      const html = renderToStaticMarkup(<EpisodeFrame tl={s.tl} f={f} handheld={s.handheld ?? 0} bubbles boil={false} grain={false} debug={false} focus="authored" captions={false} />);
      bytes += html.length;
      if (/NaN|undefined/.test(html.replace(/font-family[^;"]*/g, ""))) { bad++; console.log("NaN/undefined in", s.key, f, (html.match(/.{30}(NaN|undefined).{30}/) ?? [""])[0]); }
    } catch (e) { bad++; console.log("RENDER FAIL", s.key, f, (e as Error).message.slice(0, 160)); }
  }
}
for (const d of THUMB_DEFS) {
  try {
    const tl = compile("thumb-" + d.id, 7, { story: { key: "thumb-" + d.id, title: d.name, en: d.name, scene: d.scene, logline: "", roles: d.roles, beats: d.beats } });
    console.log("thumb", d.id, "issues", tl.issues.map((i) => i.level + ":" + i.msg).join(" | ") || "none", "dur", tl.duration);
    renderToStaticMarkup(<EpisodeFrame tl={tl} f={d.f} handheld={0} bubbles={false} boil={false} grain={false} debug={false} focus="off" captions={false} />);
  } catch (e) { bad++; console.log("THUMB FAIL", d.id, (e as Error).message.slice(0, 200)); }
}
console.log({ framesRendered: total, failures: bad, MB: (bytes / 1e6).toFixed(1), secs: (Date.now() - t0) / 1000 });
