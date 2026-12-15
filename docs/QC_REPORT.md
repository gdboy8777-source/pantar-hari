# AmaGolpo — পান্তার হাঁড়ি · QC report

## Verified automatically (tools/qc.ts, tools/smoke.tsx, tools/align.ts)
- Script coverage: every character of the supplied script (235 sentences) is present in the 187 narrate/say items (5717/5717 normalised chars).
- Audio master clock: 986.46 s, 29 594 frames @30 fps; 496 speech segments detected; items aligned by DP (length fit + pause reward). tools/alignment.txt lists every item with start–end.
- 41 chapters compile with **0 errors**; 4 actions > 12 frames late (all sub-second to ~3 s visual lag, speech/bubble timing unaffected: narration cues are authoritative).
- 205 sample frames (5 per chapter) + 3 thumbnail stories server-render without exceptions or NaN output.
- Handheld camera: 20.4 % of runtime, only in tension chapters (discovery, confrontation, sleepless night, dark pot, memory flash, bus rush).
- boil=false (no line-boil filter); captions=false (subtitles are `public/amagolpo.srt`).
- Rasterised master-shot checks (docs/peek/*.png): characters, outlines and props render in the style engine's linework.

## NOT yet verified (needs a real render – no browser/GPU in the authoring sandbox)
- Frame-by-frame visual review of the final MP4, camera framing of each close-up, thumbnail typography at phone size.
- Listening check of alignment at slow dramatic passages (items 126–134, 145–152 flagged by length ratio) — add Whisper word-alignment in CI if drift is audible.
- Audio mix on phone/laptop speakers. No background-music link was supplied; the workflow ducks `public/music.mp3` if you add it.
- Known style-library limits: no dedicated "hold hands" act (comfort-touch used); aging is done by switching Amma to the elder archetype; fantasy-free story, so no custom creatures were needed.

## Security
The GitHub token pasted in the brief is exposed in plain text. It was NOT used or stored. Revoke it at github.com/settings/tokens and add a new one only as the repository secret `GH_TOKEN`.
