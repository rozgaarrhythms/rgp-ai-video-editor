# RGP Motion Builder: faceless VO videos, every picture in code

Manvendra records only a voiceover. Every visual is a motion graphic drawn in Remotion and placed on his
words. No face, no clone, no Flow credits. First video through it: **080 19 Animation Principles**.

- **Pipeline:** `tools/motion_builder/build.py`
- **Code:** `Reels/rr-reel-template/src/MotionBuilder/` (`index.tsx` stage, `demos.tsx` preset library,
  `kit.tsx` palette, easing, cursor and safe zone check, `types.ts`)
- **Per video:** one folder with `motion.json`, the only hand-authored file
- **Compositions:** one per video, `MB<id>` (080 is `MB080`), registered automatically from
  `src/MotionBuilder/videos/index.ts`, which build.py generates

## Run it

```bash
# Manvendra's real VO (m4a, wav, anything ffmpeg reads). Copied into Raw/, becomes motion.json "vo"
python3 tools/motion_builder/build.py "Main Files- RR/19 Animation Principles (080)" --vo ~/Downloads/080.m4a

# placeholder VO: macOS say reads motion.json "spoken"
python3 tools/motion_builder/build.py "<folder>" --placeholder

# rebuild with whatever motion.json "vo" already points at
python3 tools/motion_builder/build.py "<folder>"
```

That one command runs every step. Use `--only step,step` to run some of them, or `--no-render` to
re-time and remix without rendering (then preview `MB<id>` in Studio):

| Step | Does | Writes |
|---|---|---|
| `vo` | resample to 48 kHz mono. No other processing (house rule) | `public/motion/<id>/voice.wav` |
| `transcribe` | faster_whisper `medium.en`, `word_timestamps`. The term list goes in as the prompt so Doherty, Fitts and Restorff come back spelled right. Cached by VO hash | `data/words.json` |
| `align` | finds each beat's `match` (default: the term) in the words, in order, by fuzzy window. A term it can't hear is placed between its neighbours and flagged `NOT HEARD`; the render still runs | `data/timeline.json` |
| `emit` | timeline plus config for Remotion; regenerates the registry | `src/MotionBuilder/videos/v<id>.json`, `index.ts` |
| `audio` | root `bg-music.mp3` held 10 LU under the voice (calibrated per VO), lifted after the last word, faded over the last 2.5 s. One `tick` per beat and a `whoosh` on the CTA, from `public/walk-sfx` | `public/motion/<id>/mix.wav`, `data/audio.json` |
| `render` | `npx remotion render MB<id> --muted` (about 30 s for 30 s of film) | `work/render.mp4` |
| `mux` | ffmpeg muxes the video with mix.wav (Remotion's AAC lands late), then runs the tracker sync | `<slug>-V<n>.mp4`, or `-PLACEHOLDER.mp4` when the VO file is the placeholder |
| `verify` | size, fps, duration, frame 0, the end screen, one still per beat | `build/checks/frame0.png`, `last.png`, `contact.png` |

**Nothing is hand-timed.** A beat starts 50 ms before its first word and runs until the next beat
starts. The CTA starts on its `match` words, and the card holds 1.2 s after the last word. Then the RR
end screen plays for 108 frames. Demos are written for a 1.2 s beat and `kit.demoClock` rescales them
(0.7x to 1.35x) to fit the real beat, so a faster or slower read needs no demo edit. Tested on
29 Nov: a second voice reading at 240 wpm instead of 200 aligned 19/19 with no edits, and the film
went from 30.2 s to 25.5 s.

Placeholder renders are skipped by the video tracker (`PLACEHOLDER` is in its `SKIP_RE`).

## motion.json

```json
{
  "id": "080", "slug": "080-19-animation-principles", "layout": "beforeAfterList",
  "title": "19 animation rules your AI designs skip", "subtitle": "(in under 20 seconds)",
  "vo": "Raw/vo_placeholder.wav",
  "beats": [
    {"term": "Fitts's law", "match": "fitts law", "demo": "fittsTarget",
     "line": "Bigger and closer targets are faster to hit.", "before": "small and far", "after": "big and near"}
  ],
  "cta": {"match": "comment checklist", "word": "CHECKLIST", "pdf_title": "...", "pdf_sub": "...", "note": "I will DM you the PDF"},
  "spoken": "the script, used only by --placeholder",
  "sfx": {"term": "walk-sfx/tick.mp3", "cta": "walk-sfx/whoosh.mp3", "term_db": -20, "cta_db": -14}
}
```

- `match` is needed only when the term's spelling differs from how it is said (punctuation is ignored)
- `line` goes under the demo. 62 characters or fewer stays at 34 px; longer drops to 31 px. Two lines maximum
- `before` and `after` are the small tags beside the panel labels. Keep them under about 22 characters

## Layout preset: `beforeAfterList`

Near-black `#0B0B0C` stage with a faint dot grid, and red `#E5303B` as the one accent. Every type and
number is Plus Jakarta Sans. All geometry lives in `G` in `index.tsx`, and `checkLayout(G)` throws
before frame 0 if a box leaves x 80 to 1000, y 250 to 1500, or crosses x 887 below y 860.

| Box | Where | What |
|---|---|---|
| title | y 262 | title + subtitle, centred |
| watch | 80, 410, 340 x 140 | stopwatch counts up in red. It stops and turns white when the CTA starts |
| term | 80, 572 | `06 / 19` in red plus the term at 42 to 48 px, entering on each beat |
| list | 448, 414, 552 x 420 | two columns of numbered rows. A term appears when it is said: red while active, white after |
| card | 80, 868, 807 x 472 | Before and After panels, 395 wide each. The demo area is 395 x 408 |
| line | 80, 1356, 807 wide | the beat's line, near-black on a white box |
| CTA | replaces card + line | COMMENT, then `<WORD>` in red at 118 px, plus a code-drawn PDF cover and the note |

Frame 0 is already drawn: beat 1's panels, its line and its list row all show at full opacity.

## The demo preset library (`demos.tsx`)

Each preset draws one 395 x 408 panel. The stage renders it twice on the same clock, once with
`side: 'before'` and once with `side: 'after'`, and the difference between the two panels is the
principle. Props: `T` (beat time, rescaled), `t` (real beat time), `dur`, `side`.

| Key | Principle | Before | After |
|---|---|---|---|
| `keypadShake` | Exaggeration | only the dots twitch | the whole keypad shakes (decaying sine, 26 px) |
| `originMenu` | Origin awareness | menu scales from its own centre | menu grows from the + that was tapped (spring) |
| `staggerList` | Staggering | five rows land together | rows cascade 85 ms apart |
| `squashToggle` | Squash and stretch | the knob slides rigid | stretches 42% in travel, squashes on landing |
| `rubberBand` | Rubber banding | hard stop, red edge | 0.5x resistance, critically damped return |
| `dohertySearch` | Doherty threshold | skeletons, 1200 ms counter | results at 300 ms |
| `anticipationLaunch` | Anticipation | plane leaves cold | dips back 22 px and shrinks, then launches |
| `fittsTarget` | Fitts's law | 38 px target far away, overshoot, 0.57 s | full-width button near the cursor, 0.21 s |
| `easeSlider` | Slow in, slow out | linear, even ghost spacing, straight graph | ease in-out, bunched ghosts, S-curve |
| `hickChoices` | Hick's law | 12 options, cursor wanders, 1.1 s | 3 options, 0.3 s |
| `followThrough` | Follow through | card and badge stop together | badge lags, overshoots and settles |
| `arcsFly` | Arcs | icons travel on straight lines | quadratic-bezier arcs |
| `restorffPlans` | Von Restorff | three identical plan rows | Duo turns red, Most Popular |
| `timingCounter` | Timing | 0 to 2.9M in 900 ms | 250 ms, against a 300 ms marker |
| `interruptSheet` | Interruptible motion | sheet finishes opening, then closes | reverses from where it was |
| `likeBurst` | Secondary action | heart just turns red | spring pop, ring, 8 particles, count rolls |
| `tiltCard` | Solid drawing | flat card | rotateX/Y toward the cursor, moving glare and shadow |
| `frequencyButton` | Frequency of use | big bounce on every tap | 5% press dip |
| `peakEndUpload` | Peak end rule | ends on a grey "Done" | check pops, confetti burst, "Uploaded!" |

`kit.tsx` provides `seg`, `eOut`, `eIn`, `eInOut`, `spring(t, f, z)`, `Cursor` (macOS arrow with a
press ripple), `tap`, `Icon`, `Txt`, the `GRADS` and `APP` swatches, and `C` (the palette).

### Add a new demo

1. In `demos.tsx`, write `const myDemo: Demo = ({ T, side }) => (...)`, drawing inside 395 x 408.
   Author it for a 1.2 s beat: the action should resolve by about `T` 0.95, and `T` 0 should be a
   sensible resting state. Branch on `side` only for the part that shows the principle.
2. Add it to `DEMOS` at the bottom of the file.
3. Name it in a beat's `"demo"` field in motion.json, then run build.py. An unknown key throws with
   the beat number before anything renders.

### Add a new layout

Write a new stage component beside `Stage` in `index.tsx`, give it its own `G` plus `checkLayout`, and
pick it by `layout` in `MotionBuilder`. The pipeline, timeline, audio and registry stay the same.

## Known limits

- The stopwatch shows real VO time. The `say` placeholder takes 21.3 s to read the 19 terms, so with it
  the clock disagrees with "in under 20 seconds". Manvendra's read needs to reach "Peak end rule" by about
  19.9 s, or the subtitle has to change
- whisper `medium.en` on CPU takes about 40 s for a 25 s VO, once per VO (the result is cached)

## Layout preset: `fullCards` (084 AI Brain Box, 1 Dec 2026)

A faceless VO film where each beat is one full-frame card. There is no person band.

- **Code:** `src/MotionBuilder/fullcards.tsx`
- **Cards:** `src/BrainBox084/cards.tsx`, looked up through `CARD_MAP`
- **Geometry:**
  - The card zone is 912 x 900 at y 262. It is full width to y 860 and 803 wide below, for the IG notch.
  - Big word captions sit at y 1190 to 1480. Each chunk has one red hero word, picked from `caption_hot`.
- **Motion:**
  - Each card swaps on its anchor word: a slide in from the right, a rise from below, or a push in from depth, in rotation.
  - The outgoing card leaves the other way in 0.3 s.
  - While it holds, each card pushes in from 0.965x to 1x.

New motion.json keys. They are all optional, and 080 renders unchanged without them:

| Key | Does |
|---|---|
| `beats[].card`, `cta.card` | the card component's name |
| `beats[].k`, `cta.k` | `{name: phrase}`: each inner beat is found in the words after the card's anchor and handed to the card as seconds since it came on. An unheard phrase is listed as `k_missing` in timeline.json, and the card falls back to its default |
| `caption_terms: false` | captions show the spoken words, not motion.json's term spelling |
| `caption_words` | maximum words per caption chunk |
| `caption_hot` | the words that may turn red, at most one per chunk |
| `caption_fix` | now also takes multi-word keys (`"tail skill": "Tailscale"`) |
| `bed_gap_lu` | how far under the voice the bed sits, in LU (default 10; 084 uses 14) |
| `mix_target_lufs` | one static master gain plus a -1 dBFS limiter. The voice itself stays unprocessed |
| `sfx.k` | `{"Card.kname": "walk-sfx/x.mp3"}`: an accent on an inner beat, at `sfx.k_db` |

Other changes:

- **Stand-in voice:** a VO file named `Raw/vo_temp_<voice>.wav` writes `<slug>-V1-TEMPVOICE.mp4` and skips the tracker sync. `--no-sync` skips it for any VO.
- **Align:** it now looks 40 words ahead for a strong match (0.85) first. A long line between two anchors used to start the window on the previous line's last word.
