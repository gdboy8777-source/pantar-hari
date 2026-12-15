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

## Latest render

[**release `render-1-1`**](https://github.com/gdboy8777-source/pantar-hari/releases/tag/render-1-1) —
`amagolpo.mp4` 253 MB · 16 m 26 s · 1920×1080 · 30 fps (−16 LUFS), plus raw render,
3 thumbnails and the SRT. Built by [run #49441969661](https://github.com/gdboy8777-source/pantar-hari/actions/runs/49441969661)
in 47 m 29 s on `ubuntu-latest`.

## Render (GitHub Actions)

The film is rendered **on GitHub**, never on the machine you read this on.
Pushing to `main` or any `arena/**` branch (or `gh workflow run render.yml`)
runs `.github/workflows/render.yml`: QC → full 1080p render → thumbnails →
loudness pass → deliverables.

Outputs of every run:

- `amagolpo.mp4` — final, loudness-normalised (16:26, 1920×1080, 30 fps)
- `amagolpo-raw.mp4`, `amagolpo.srt`, `amagolpo-thumbnail-{A,B,C}.png`
- attached to the run as artifact **and** to a release tagged `render-<run>-<attempt>`

```bash
gh run list --workflow render.yml
gh run watch
gh run download <run-id> -n amagolpo-deliverables -D out
```

`npm run qc` compiles all 41 chapters locally (0 errors required) if you want a
pre-flight check. Full details, including the offline font/Chromium notes:
**`docs/RENDER.md`**.
