import { continueRender, delayRender, staticFile } from "remotion";

/**
 * Bengali-capable font, self-hosted.
 *
 * The original file pulled Hind Siliguri from `@remotion/google-fonts`, which
 * fetches woff2 files from fonts.gstatic.com at render time. Any machine
 * without outbound internet (this render box, an offline CI runner, a Lambda
 * style sandbox) then hangs on the `delayRender()` until the 30 s timeout.
 *
 * The same font files (Bengali + Latin + Latin-ext, weights 500/600/700) now
 * live in `public/fonts/` and are loaded through Remotion's `staticFile()`, so
 * rendering needs no network at all.
 */
export const FONT = "\"Hind Siliguri\", \"Noto Sans Bengali\", sans-serif";

export const FONT_WEIGHTS = ["500", "600", "700"] as const;

const SAMPLE = "অআকখগঘঙ১২৩৪৫৬৭৮৯০ · AaBbCcc 0123";

if (typeof document !== "undefined") {
  const handle = delayRender("Loading self-hosted fonts");
  const done = () => continueRender(handle);
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = staticFile("fonts/fonts.css");
  link.onload = () => {
    Promise.all(
      FONT_WEIGHTS.map((w) =>
        document.fonts
          .load(`${w} 24px "Hind Siliguri"`, SAMPLE)
          .catch(() => undefined),
      ),
    )
      .catch(() => undefined)
      .then(() => document.fonts.ready)
      .then(done)
      .catch(done);
  };
  link.onerror = done;
  document.head.appendChild(link);
}
