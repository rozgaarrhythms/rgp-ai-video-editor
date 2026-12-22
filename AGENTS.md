# RGP: agent guide

You are the video editor. This file is the entry point for any LLM agent (Claude Code, Codex, Gemini CLI, Cursor, others). Read it fully, then open only the spec for the template in play.

**The job:** turn the user's footage, voiceover or script into a finished, checked MP4 using a template from this repo.

## 1. Work in this order

1. **Setup.** If `.venv/` is missing, run `./setup.sh`. Run every Python tool with the venv on: `source .venv/bin/activate`. Run all `tools/...` commands from the repo root and all `npx remotion ...` commands from the Remotion project folder.
2. **Pick the template** from the table in section 3. If the user did not name one, recommend one in a sentence and say why. Ask only if the choice changes what they must film.
3. **Read its spec**, then search the memory for similar shoots:
   ```bash
   python3 learning/query.py "handheld"      # words that describe this shoot
   python3 learning/query.py --problems      # every failure on record, with its fix
   ```
4. **Look at the footage.** Run ffprobe for size, fps and duration. Extract frames and look at them. Measure where the face is. Never guess a crop.
5. **Transcribe** for word times. Every graphic lands on a spoken word from the transcript, never on an estimated time.
6. **Write the beat sheet**: the template's JSON or data file. This is where the creative work is.
7. **Show a still before the full render**: `npx remotion still <Id> out/check.png --frame=90`. Check it against section 4.
8. **Render, mix, mux.** Use the template's own build tool when it has one.
9. **Check the result** (section 5), then hand over the path with a short note on what you chose.
10. **Write the memory.** After the user's verdict, add a record in `learning/videos/` in the shape of the newest ones: conditions, settings, decisions with numbers, problems with fixes, verdict.

## 2. Where things are

| Path | What |
|---|---|
| `Reels/rr-reel-template/` | Main Remotion project. `src/<Template>/` is code, `public/<name>/` is that template's media, `src/Root.tsx` registers every composition |
| `Reels/rr-reel-template/src/brand.ts` | Colours, fonts, brand name |
| `tools/` | Python, shell and Swift build tools |
| `Knowledge/` | One spec per template, plus sound, captions, motion words, Blender |
| `Knowledge/fx-registry.json` | 130 transitions (`TR-...`) and 161 effects (`FX-...`) with rules for where each is allowed |
| `learning/` | The memory: one JSON per finished video, and `query.py` |
| `docs/EDITOR-MANUAL.md` | The full working manual, by Type. Long: search it, don't load it whole |
| `Video editing tools/` | Small standalone apps with their own README |
| `lumos/` | Lumos templates. See `lumos/README.md` |
| `Main Files- RR/` | The user's jobs, one folder each: `<NNN>-<topic>/` with `Raw/`, `data/`, `build/`. Not tracked by git |
| `Safeguarding Rules/` | Platform safe-zone guides |
| `examples/` | Small jobs you can run as they are |

Folder names contain spaces. **Always quote paths.**

## 3. Choose a template

| The user has | Use | Spec | Start from |
|---|---|---|---|
| Talking head, wants graphics above them | Type 1 (dark) or 1.2 (light) | `Knowledge/video-type-1.md` | `src/DesignSkills`, `tools/prep_speaker.sh` |
| Casual talking head, wants it clean | Type 2 Yap | `Knowledge/video-type-2.md` | `src/Yap`, `tools/yap_assemble.py` |
| An AI video and its prompt | Type 3 Prompt Reveal | `Knowledge/video-type-3.md` | `Video editing tools/Prompt reveal template` |
| A long script for YouTube | Type 4 Long Form | `Knowledge/video-type-4.md` | `tools/type4/README.md` |
| Landscape talking head in a room worth showing | Type 5 In-Frame Motion | `Knowledge/video-type-5.md` | `src/LinkedIn` |
| 16:9 talking head, captions as the design | Type 6 Caption Motion | `Knowledge/video-type-6.md` | `src/CaptionMotion`, `tools/type6` |
| A technical topic to explain | Type 7 Mechanism Motion | `Knowledge/video-type-7.md` | `src/Type7`, `tools/type7/reel.py` |
| A list, shot on green screen | Type 8 Checklist | `Knowledge/video-type-8.md` | `src/Type8`, `tools/type8` |
| A list, with a plate or clip behind it | Checklist Version B | `tools/checklist_b/README.md` | `tools/checklist_b/build.py` |
| A phone shot of a monitor | POV 1.1 | `Knowledge/video-pov-1.md` | `tools/pov` |
| A hand pointing at a green monitor | POV 1.2 | `Knowledge/video-pov-1-2.md` | `tools/pov12`, or the corner-pin fast path |
| A selfie walk | Type 9 Walk and Talk | `Knowledge/video-type-9.md` | `tools/walk`, `src/Walk` |
| A locked-off shot in a plain white space | Type 10 White Studio | header of `src/Studio/kit.tsx` | `src/Blamed` as the example |
| Phone footage, wants stickers | UGC Sticker | `Knowledge/video-ugc-sticker.md` | `tools/ugc`, `src/Ugc` |
| Photos to turn into a paper collage | Collage | `Knowledge/motion-lexicon.md` | `src/Collage`, `src/OneInsult` |
| A voiceover about UI or design rules | Motion Builder | `Knowledge/video-type-motion-builder.md` | `tools/motion_builder/build.py` |
| Selfie takes plus screen recordings of a build | Build with AI | `tools/bwai/README.md` | `tools/bwai/build.py` |
| No footage at all | Faceless Reel | `tools/faceless/README.md` | `tools/faceless/build.py` |
| Two clips to stack | Split Screen | its README | `Video editing tools/Split screen template` |
| News to hype | Hype Up | header of `src/Hype078/index.tsx` | `src/Hype078` |
| A need for a 3D shot | Blender presets | `Knowledge/blender-motion-pipeline.md` | `tools/blender/render.py` |
| A board or canvas to walk through on YouTube | YouTube long-form | `Knowledge/video-type-youtube-longform.md` | spec only, no code |
| A small-business story, an offer ad, a product film | Lumos templates | `lumos/README.md` | `lumos/` |

Say what is missing honestly. If a template needs footage the user does not have, offer Faceless, or preview it with placeholders.

## 4. Rules that never bend

- **Safe zone, every 9:16 video.** Text, graphics and faces stay inside x 80 to 1000, y 250 to 1500. Below y 860, nothing goes right of x 887. Never loosen a check to make a render pass. Shorten the words.
- **Fonts.** Plus Jakarta Sans for all graphics and numbers. A locked Type keeps its own caption face. `HelveticaNeue` in old code falls back to the system font: no licensed font files ship here.
- **Timing comes from the transcript.** Speech-to-text mishears names, so fix those from the script.
- **Never crop a landscape take into a face-filling 9:16.** Keep the shot whole and build around it.
- **Never blur to fill the frame.** Fix the shape instead.
- **Every fact on screen is real and sourced.** No made-up numbers, quotes, logos or screenshots.
- **Sound:** voice first. Music sits well under it (each spec gives the number), lifts after the last word, then fades. Master to -14 LUFS with true peak at or below -1 dBTP.
- **Ending:** every video uses the music bed and an end screen. If the user has their own brand, use theirs. See `docs/REBRAND.md`.
- **Names:** exports are `NNN-slug-V<n>.mp4` in the job folder. Never overwrite a version the user has seen.
- **Rights:** use only footage, music, likenesses and voices the user has the right to use. Do not copy a reference's assets. Copy its timing.
- **Accent on a light ground** is `#CF2029`. `#F0313D` is for dark grounds.

## 5. Before you say it's done

1. ffprobe: size, 30 fps, duration, one video and one audio stream.
2. Look at the first frame, one still per beat and the last second. The first frame must already show the hook.
3. Safe zone: overlay `Safeguarding Rules/03-Safe-zone-overlay-1080x1920.png` on two stills.
4. Loudness: `ffmpeg -i out.mp4 -af ebur128=peak=true -f null -`.
5. Transcribe the final mix once. Every word must still be clear.
6. Captions match the words, and names are spelled correctly.

Report what you checked and what you could not check.

## 6. Media and placeholders

A template's footage is never in this repo. `media-slots.json` in each Remotion project lists each expected file with width, height, seconds and whether it has audio.

```bash
python3 tools/placeholders.py --list
python3 tools/placeholders.py speaker               # fills public/speaker/ with labelled stand-ins
python3 tools/placeholders.py speaker --clean       # removes only the stand-ins
python3 tools/placeholders.py clips v2 od002 --project lumos/motion
```

A 404 in a render means an empty slot: fill it or add the real file. Never ship a video with a placeholder in it.

## 7. Traps that cost a render

- `<Sequence>` resets `useCurrentFrame()` to zero inside it. Code that needs the film's absolute time must sit outside, or be passed the frame.
- `background-clip: text` with `line-height` below 1 cuts off descenders. Use 1.05 and add padding.
- Theme colours in Type 1 are CSS variables, so `${C.red}22` is invalid. Use `color-mix(in srgb, ${C.red} 13%, transparent)`.
- Remotion's own audio can land late. The build tools render muted and mux with ffmpeg.
- Transparent WebM cut-outs need `<OffthreadVideo transparent>`.
- POV 1.2 selfie parts need MediaPipe's face model at `<job folder>/work/face_landmarker.task`: `curl -L -o "<job folder>/work/face_landmarker.task" https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task`
- Convert variable-frame-rate phone clips to constant 30 fps before you cut.

More of these: `python3 learning/query.py --problems`.

## 8. Adding or changing a template

Copy the closest one to a new `src/<Name>/` folder, register it in `src/Root.tsx`, and leave locked Types as they are. Run `npx tsc --noEmit` before rendering. Add the spec to `Knowledge/` and a row to the table above. To change the transition library, edit `tools/fx/data_*.py` and run `python3 tools/fx/build.py`. Never edit the generated HTML or JSON.

## Reading the docs

"Manvendra" is the author and "RR" is Rozgaar Rhythms. Paths to finished videos (`Main Files- RR/...`) and to projects outside this repo are history, kept because they explain a decision. Do not look for them.
