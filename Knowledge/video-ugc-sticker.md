# UGC Sticker (Type 9 base, no motion design)

Set by Manvendra 19 Nov 2026 for 068 / 069 GTA 6. Brief: `RR Content Repository /Knowledge/video-style-ugc-sticker-brief.md`. His phone selfie is on screen almost the whole time; official images and short clips sit ON TOP of it as stickers.

- **Base:** `tools/walk/build.py "<folder>" base | transcribe | emit` (walk.json: pub, src, out, clips, fix). Raw files are linked as `<clip>.MOV` in the folder; `work/wav/<clip>.wav`, `work/proxy/<clip>.mp4` and the per-clip whisper JSON in `work/tx/` are made first.
- **Face:** track eyes and mouth on `public/<pub>/base.mp4` into `data/face.json` (MediaPipe face landmarker, output px).
- **Stickers:** hand-author `<folder>/stickers.json` (headline, kinds img / clip / brand / pill, times, size range, aspect). `python3 tools/ugc/plan.py "<folder>"` places each one clear of his eyes and mouth for its whole time on screen, inside the safe zone, at most two at once, and writes `src/<Src>/stickers.ts` plus `cues.json` (one soft pop each). It fails loudly rather than cover his face.
- **Film:** `src/Ugc/kit.tsx` (`Sticker`, `Headline`, `UgcFilm`) on top of `src/Walk/kit.tsx` (Head, Caption, end screen). Compositions `Gta6P1`, `Gta6P2`.
- **Finish:** `npx remotion render <Src>`, then `build.py audio` and `build.py mux <render> <folder>/<NNN-slug>-V1.mp4`, re-encode under 50 MB for the Telegram bot, `build.py sync` to check A/V.
- **Traps:** with a big walking face the only safe band is usually the chest (y ~1130 to 1500), so stickers run 300 to 560 px wide; whisper hears "GTA" as "Gta6", "GJ6", "GTS"; ffmpeg 9 needs `-/filter_complex`.

## Sizes and the safe zone (068/069 V2, approved 19 Nov 2026)

- **Asked sizes:** trailer and video clips 680 to 760 px wide (16:9), image stickers (logo, key art) 520 to 600, CTA pills 620 to 700, platform cards 420 to 480. Margin around eyes and mouth is 16 px: shoulders, straps and the chin edge may be covered, the eyes and mouth never.
- **The floor is y 1500, always.** The Instagram safe zone is never traded for sticker size. If a sticker can't fit at its minimum, the planner shifts it up to 1 s later, then caps it at the largest size that clears his mouth, and says so.
- **Opening stickers are capped, and that is accepted.** In the first ~5 s the headline holds the top of the frame and his mouth sits lowest, so the opening logo and the first clip land around 390 to 460 px. Don't fight it with a bigger frame or a lower floor.
- **Room for the chest band:** hold the Head at 1.06, lifted 80 px (inside the brief's 1.00 to 1.07 push, constant, not a move). The planner applies the same transform to the face track (`stickers.json` `"frame"`).
- **Captions on a bright sky:** Type 9 font, size and place, but weight 600, pure white, a heavier shadow and a darker bloom (`UgcCaption` in `src/Ugc/kit.tsx`).
