# Rendering

**Render happens on GitHub Actions (`.github/workflows/render.yml`), not on a laptop.**
Every push that touches `src/`, `remotion/`, `public/`, `package*.json` or the
workflow itself renders the whole film on a 4 vCPU `ubuntu-latest` runner
(~30–45 min for 29 594 frames) and publishes:

- `amagolpo.mp4` — 16 m 26 s, 1920×1080, 30 fps, narration baked in, −16 LUFS
- `amagolpo-raw.mp4` — renderer output before the loudness pass
- `amagolpo.srt` — subtitles
- `amagolpo-thumbnail-{A,B,C}.png` — 1280×720 thumbnails

They are attached **both** to the workflow run (artifact, 90 days) and to a
GitHub Release tagged `render-<run>-<attempt>`, which never expires.

## Trigger a render

```bash
gh workflow run render.yml --ref <branch>   # once the workflow exists on the default branch
git commit --allow-empty -m "render" && git push   # or just push a change under src/…
gh run watch                                # follow progress
gh run download <run-id> -n amagolpo-deliverables -D out
```

## Why the project was adjusted before the first CI render

Remotion's stock setup makes two network fetches; both were replaced so the
render is reproducible and never stalls:

| What | Norm came from | Fix in this repo |
| --- | --- | --- |
| Hind Siliguri / Space Grotesk | `fonts.gstatic.com` via `@remotion/google-fonts` — a blocked fetch turns into `Timeout exceeded rendering the component initially … Fetching Hind Siliguri font` after 30 s | self-hosted woff2 in `public/fonts/` + `public/fonts/fonts.css`, awaited with `delayRender()` in `src/engine/fonts.ts` |
| Chrome Headless Shell | `storage.googleapis.com` (`ensureBrowser`) | CI has full internet, so it just works there; for offline machines `tools/local-render.sh` pulls a Chromium build from the npm registry instead |

`ffmpeg-static` was dropped from devDependencies (its postinstall downloads from
github.com); Remotion ships its own ffmpeg + ffprobe in
`node_modules/@remotion/compositor-linux-x64-gnu/`, and CI installs distro
`ffmpeg` for the loudness pass.

## Optional: local render (not the delivery path)

```bash
npm install --ignore-scripts
bash tools/local-render.sh        # -> render/amagolpo-raw.mp4
```

On 2 vCPU / 3 GB this is ~7 frames/s (~70 min) and the Chromium build can hit
`The browser crashed while rendering frame …` on memory pressure — CI is the
reliable path.
