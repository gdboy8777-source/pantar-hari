import React from "react";
import fs from "fs";
import { renderToStaticMarkup } from "react-dom/server";
import { Resvg } from "@resvg/resvg-js";
import { EpisodeFrame } from "../src/engine/Episode";
import { film } from "../src/film/film";
import { THUMB_DEFS } from "../src/thumbs/Thumbs";
import { compile } from "../src/engine/compile";
fs.mkdirSync("/tmp/peek", { recursive: true });
const balanced = (html: string, from: number) => { let d = 0; const re = /<svg\b|<\/svg>/g; re.lastIndex = from; let m; let st = -1; while ((m = re.exec(html))) { if (m[0] === "<svg") { if (d === 0) st = m.index; d++; } else { d--; if (d === 0) return html.slice(st, m.index + 6); } } return ""; };
const save = (name: string, html: string) => {
  const parts: string[] = []; let pos = 0;
  while (true) { const i = html.indexOf("<svg", pos); if (i < 0) break; const sv = balanced(html, i); pos = i + sv.length; if (/width="1920"/.test(sv.slice(0, 80))) parts.push(sv); }
  const inner = parts.map((x) => x.replace(/^<svg[^>]*>/, "<g>").replace(/<\/svg>$/, "</g>")).join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1920" height="1080" viewBox="0 0 1920 1080">${inner}</svg>`;
  try { const png = new Resvg(svg, { fitTo: { mode: "width", value: 960 }, background: "#14101a" }).render().asPng(); fs.writeFileSync(`/tmp/peek/${name}.png`, png); console.log("ok", name, parts.length); } catch (e) { console.log("resvg fail", name, (e as Error).message.slice(0, 160)); fs.writeFileSync(`/tmp/peek/${name}.svg`, svg); }
};
const props = { bubbles: true, boil: false, grain: false, debug: false, focus: "authored" as const, captions: false };
const arg = process.argv.slice(2);
if (arg[0] === "thumb") {
  for (const d of THUMB_DEFS) { const tl = compile("t" + d.id, 7, { story: { key: "t" + d.id, title: "", en: "", scene: d.scene, logline: "", roles: d.roles, beats: d.beats } }); save("thumb" + d.id, renderToStaticMarkup(<EpisodeFrame tl={tl} f={d.f} handheld={0} {...props} bubbles={false} focus="off" />)); }
} else {
  const F = film();
  for (const a of arg) { const [k, p] = a.split(":"); const s = F.find((x) => x.key.startsWith(k))!; const f = Math.floor(Math.min(s.end - s.start, s.tl.duration) * Number(p ?? 0.5)); save(`${s.key}-${f}`, renderToStaticMarkup(<EpisodeFrame tl={s.tl} f={f} handheld={0} {...props} />)); }
}
