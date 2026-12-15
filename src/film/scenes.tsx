import { SCENES } from "../engine/scenes";
import type { SceneDef } from "../engine/types";

const fr = (i: number, k: number) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const Rain = ({ f }: { f: number }) => (
  <g opacity={0.5} stroke="#e8f4f8" strokeWidth={2.4} strokeLinecap="round">
    {Array.from({ length: 110 }).map((_, i) => {
      const x = ((fr(i, 1) * 2300 + f * 3.2) % 2300) - 200;
      const y = ((fr(i, 2) * 1300 + f * 30 * (0.8 + fr(i, 3) * 0.5)) % 1300) - 120;
      return <line key={i} x1={x} y1={y} x2={x - 10} y2={y + 36} />;
    })}
  </g>
);

/**
 * Time-of-day variants of the Bangladeshi environment catalogue. Same architecture, same props and spots —
 * only the light mood changes (engine/grade.ts reads `time`), so a location keeps its identity across the film.
 */
const V: Record<string, [string, string, string]> = {
  "film:kitchen-night": ["env:rural-kitchen:2", "রাত", "রান্নাঘর · রাত"],
  "film:kitchen-dawn": ["env:rural-kitchen:2", "সকাল", "রান্নাঘর · ভোর"],
  "film:kitchen-day": ["env:rural-kitchen:1", "দুপুর", "রান্নাঘর · দুপুর"],
  "film:char-morning": ["env:char-settlement:1", "সকাল", "চরের বাড়ি · সকাল"],
  "film:room-night": ["env:village-room:1", "রাত", "ঘর · রাত"],
  "film:room-dawn": ["env:village-room:2", "সকাল", "ঘর · ভোর"],
  "film:yard-evening": ["env:mud-house-yard:1", "গোধূলি", "উঠান · গোধূলি"],
  "film:night-yard": ["env:mud-house-yard:2", "রাত", "উঠান · রাত"],
  "film:flat-evening": ["env:flat-interior:2", "গোধূলি", "ফ্ল্যাট · সন্ধ্যা"],
  "film:rain-yard": ["env:mud-house-yard:3", "বৃষ্টি", "উঠান · বৃষ্টি"],
  "film:flat-night": ["env:flat-interior:1", "রাত", "ফ্ল্যাট · রাত"],
};

export function registerFilmScenes() {
  for (const [id, [base, time, name]] of Object.entries(V)) {
    if (SCENES[id]) continue;
    const b = SCENES[base];
    if (!b) throw new Error(`base scene missing: ${base}`);
    const s: SceneDef = { ...b, id, time, name, Weather: time === "বৃষ্টি" ? ({ ctx }) => <Rain f={ctx.f} /> : b.Weather };
    SCENES[id] = s;
  }
}
registerFilmScenes();
