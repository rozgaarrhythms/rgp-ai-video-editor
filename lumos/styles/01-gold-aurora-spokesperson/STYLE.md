---
name: rgp-style-01-gold-aurora-spokesperson
description: RGP Spokesperson Motion, Style 01 "Gold Aurora". A 20 to 30 s 9:16 talking-head offer reel with a close push-in hook, small-words-plus-one-big-gold-word captions, camera-flash cuts, a cut-out speaker over a revolving teal and gold aurora, and motion inserts (letter, dial, checklist, chat). Use when Manvendra says "style 01", "gold aurora", "do it like the YourBrand reel", or gives a talking-head clip that sells one offer.
---

# Style 01 · Gold Aurora (Spokesperson Motion)

First edit in the **Spokesperson Motion** lane: talking-head footage turned into a motion-graphics offer reel.
Manvendra's goal is 20 styles in this lane, each one learning from the last ([../README.md](../README.md)).
Source: the YourBrand creative test, 14 Dec 2026 (v3 = final, Manvendra approved). Manvendra: "the edit is something I was struggling with for a long time."

## What it looks like (beat map, 25 s, 30 fps, 1080x1920)

| Time | Beat | What happens |
|---|---|---|
| 0.0 to 2.1 s | Hook | Speaker full frame. **+32 % push-in in 16 frames as the first word lands** (expo-out), then creep to +38 %. Word-by-word captions with one keypress per word |
| 1.7 to 2.1 s | Iris | Circular iris closes on the face into the first flash |
| 2.1 s | Flash cut | White flash (peak on the cut frame) + camera-shutter SFX, music drop lands here |
| 2.1 to 5.4 s | Offer screen | Speaker cut out (rembg matte) over a revolving teal/gold aurora, grain + vignette. Giant outline word (HUGE) + gold word (OFFER) behind her, marquee of the product word |
| 5.4 to 8 s | Insert 1 | Light ground, letter / document card builds |
| 8 to 10 s | Insert 2 | Dial counts 0 to N with a gold ring that completes ("digital text" SFX on the ring) |
| 10 to 14.4 s | Talk | Back to the speaker, captions only |
| 14.4 to 19 s | Checklist | Card rises (slow whoosh), rows tick in one by one (tick SFX each), marker highlight on the key row |
| 19 to 22 s | Chat | Footage card on top, WhatsApp chat types the keyword, sent, ticks turn blue |
| 22 to 25 s | End card | Logo centred, end line, music lifted then faded over the last 2.6 s |

## The system (copy these exactly)

- **Type:** Plus Jakarta Sans only (`@remotion/google-fonts`). Small words 46 px / 600. Key word up to 128 px / 800. Never big-and-bold everywhere (v1 was rejected for that).
- **Captions** (`project/src/v2/Captions.tsx`, data from `project/tools/caps_v2.py`): pages of words, slots `tl / big / br / tr`. Small words fade up from a blur; the one key word drops from 1.16x with blur and glows in the gold gradient. All words are laid out hidden first so the block never re-centres. Light pages use ink small words + a teal-gradient key word. Strike-through = white bar. Keep clear of the top 250 px and the bottom 400 px.
- **Colour** (`project/src/v2/look.ts`): ink #0E2E37, deep #061A20, teal #0E4A5C, accent #1F8A9B, gold #D4A72C, marker #FCE8A8. GOLD_GRAD = #FFFBEA, marker, #EBC04E with a dark drop-shadow so gold never melts into a brown jacket. Swap these for the client's palette; keep the roles.
- **Look:** Aurora (teal/gold conic, slow revolve, no grid) + Finish (grain + vignette) from `Aurora.tsx`.
- **Cuts:** flash at every scene change (`FLASHES` in `ReelV2.tsx`); the shutter SFX only on the first two, visual-only after that.
- **Cut-out:** `tools/matte_rembg.py <footage dir> <out dir> birefnet-portrait <clip names>`. Run it with a Python that has rembg (a venv; the framework Python lacks it). Matte only the frames the offer screen needs (YourBrand: base frames 55 to 175).

## Sound (voice first, always)

`project/audio/mix_v3.py`: voice = HPF 80 Hz, compressor 2.5:1, +2 dB at 3 kHz, normalised to -16 LUFS. Music bed -23 pre-duck, ducked -6 dB under the voice, +7 dB on the end card, 2.6 s fade. SFX around -33 to -35. Keypress per word **only in the opening scene**. Master -14 LUFS, tanh limiter, peak about -2 dBFS.
Targets measured on v3: voice -16.1, music -28.8, SFX -34.5 LUFS. Music: `assets/music/MAP-retro-futurist-science.wav` from 12.01 s so its drop lands on the first flash.
SFX in `assets/sfx/`: camera_flash.wav; src/short_XeHBIKgekY4.wav (digital text @ 5.29 s, slow whoosh @ 1.50 s); src/short_X5aIWt7tYzE.wav (tick, first 1 s); keyboard/keypress-*.wav.

## Run it on a new video

1. Trim the talking head (Manvendra trims by hand when the pick matters). Make a 1080x1920 30 fps proxy at `project/public/footage/base.mov`.
2. Word times: faster-whisper with word timestamps to `project/analysis/transcript_base.json` (format: see `transcript_example.json`).
3. Edit `project/tools/caps_v2.py`: pages, key word per page, slots, light/dark, which words strike. Run it: writes `src/v2/caps.json` + `audio/keys_v2.json`.
4. Re-time `CUT` / `FLASHES` / `IRIS` in `src/v2/ReelV2.tsx` to the new sentences; re-word the inserts in `Scenes.tsx` (letter, dial number, checklist rows, chat keyword, end line). Logo into `project/public/`.
5. Mattes for the offer screen (step above); set `MATTE` in `look.ts`.
6. `cd project && npm ci && python3 audio/mix_v3.py && npx remotion render src/index.ts ReelV2 out/<name>-v1.mp4` (a ~130 MB master, not a 12 MB share copy, unless asked).
7. QA: `./qa.sh` contact sheet, stills at every cut, speech-to-text on the mix (every word clear), loudness check. Never overwrite an approved render: v2, v3 ...

## Lessons from Manvendra's notes (don't repeat these)

- v1 rejected: fonts too big and bold, wrong trim. Manvendra's own trim is the base layer.
- Captions follow `Caption style.mp4` (small words + one big word), in the client's gradient, never the reference's lime.
- Keypress only on the opening scene. Shutter SFX not after 0:07.
- Push-in must be strong (30 %+) and start on the first word, not a soft 8 %.
- Gold needs a dark drop-shadow over warm clothes. Put big type where the head isn't (OFFER moved down).
- Caption Y moves per scene (light pages 1290, chat scene 1075, else 1190) so captions never collide with cards.
- Mastering is part of the edit: voice on top, music under, SFX under that.
- Client footage is for the task only: never post it, never copy footage or renders into this style folder.

## Files

`project/` = the Remotion project (`src/v2` is the edit) · `tools/matte_rembg.py`. Music, SFX, the client footage and the first version are not in this repo.
