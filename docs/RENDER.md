# Rendering locally (no internet needed)

`bash tools/local-render.sh` renders the full 16 m 26 s film (1920×1080, 30 fps,
29 594 frames, narration baked in) into `render/amagolpo-raw.mp4`.

```bash
npm install --ignore-scripts        # ffmpeg-static postinstall needs github.com; Remotion ships its own ffmpeg
bash tools/local-render.sh          # -> render/amagolpo-raw.mp4
CRF=20 CONCURRENCY=2 bash tools/local-render.sh render/part.mp4   # override
```

Then normalise loudness and ship the subtitles (same chain as CI):

```bash
FF=node_modules/@remotion/compositor-linux-x64-gnu/ffmpeg
$FF -y -i render/amagolpo-raw.mp4 -af loudnorm=I=-16:TP=-1.5 \
  -c:v copy -c:a aac -b:a 192k render/amagolpo.mp4
cp public/amagolpo.srt render/
```

## Why the script exists

Remotion's default setup needs two network fetches that fail in a locked-down
sandbox (and in CI behind a proxy):

| What | Where it normally comes from | Fix in this repo |
| --- | --- | --- |
| Chrome Headless Shell | `storage.googleapis.com` (Remotion `ensureBrowser`) | `@sparticuz/chromium` from the **npm registry**, brotli-extracted into `node_modules/.chromium/` with its shared libs (`libnss3`, `libnspr4`, …) from `al2023.tar.br` |
| Hind Siliguri / Space Grotesk | `fonts.gstatic.com` via `@remotion/google-fonts` | self-hosted woff2 in `public/fonts/` + `public/fonts/fonts.css`, awaited with `delayRender()` in `src/engine/fonts.ts` |

Without the font fix the render dies after 30 s with
`Timeout exceeded rendering the component initially … Fetching Hind Siliguri font`.

## Speed notes

Measured on this machine (2 vCPU, 3 GB): ~7 rendered frames/s at 1080p with
`--concurrency=2`, i.e. roughly **70 minutes** for the whole film. Raising
concurrency above the core count does not help. A 720 p proposal
(`--scale=0.6667` or a 1280×720 composition) is ~2× faster.
