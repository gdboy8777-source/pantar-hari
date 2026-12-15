# AmaGolpo · পান্তার হাঁড়ি

Full 2D-animation film project (Remotion + React + TypeScript): 41 chapters, 16 m 26 s,
1920×1080 @ 30 fps, Bengali narration baked in, subtitles and three thumbnails.

## Layout

- `src/engine, src/bd, src/bd2` — the supplied style engine (unchanged except an optional `captions` flag).
- `src/film/script.ts` — 41 chapters, each narrated sentence paired with its physical action.
- `src/film/cues.json` — frame-accurate narration alignment (`npx tsx tools/align.ts`).
- `src/thumbs/Thumbs.tsx` — three original thumbnails. `remotion/` — render entry. `.github/workflows/render.yml` — CI render.
- `docs/BEAT_MAP.md` — narration-to-visual map; `public/amagolpo.srt` — subtitles; `docs/QC_REPORT.md`.
- `public/fonts/` — self-hosted Hind Siliguri + Space Grotesk (renders work offline).

## Render

```bash
npm install --ignore-scripts
bash tools/local-render.sh                 # -> render/amagolpo-raw.mp4 (~70 min on 2 vCPU)
```

See **`docs/RENDER.md`** for the loudness pass, thumbnails, and why the scripts
avoid Remotion's browser/font downloads.

```bash
npm run qc                                 # compile all 41 chapters, 0 errors required
```

## Video output

Rendered files land in `render/` and are git-ignored (they are far above
GitHub's 100 MB file limit):

- `render/amagolpo.mp4` — final, loudness-normalised, subtitle-ready (16:26, 1080p)
- `render/amagolpo-raw.mp4` — Remotion output straight from the renderer
- `render/amagolpo-thumbnail-{A,B,C}.png` — 1280×720 thumbnails
- `render/amagolpo.srt` — subtitles
