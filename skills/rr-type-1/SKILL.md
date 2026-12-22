---
name: rr-type-1
description: Build an RR "Type 1" video - the format named "Always Animation with Speaker". Type 1 is the locked house format for Rozgaar Rhythms reels: a black backdrop with the speaker cut out and standing at the bottom in front of his own graded room, animation running above him the whole way through with captions, and some scenes zooming in and out. Use whenever the user says "Type 1", "type 1 video", "type 1 edit", "always animation with speaker", "make this a Type 1", gives a new raw landscape recording for a reel, or asks for the motion + talking format. Also triggers on "motion design reel", "cut me out of the background", "animated reel from my recording", "reel like the reference".
---

# Type 1: Always Animation with Speaker

**In the user's words:** "A black backdrop with the speaker at the bottom, and animation
running above him the whole way through, with captions. Some scenes zoom in and out."

**Visual catalogue:** `Video-Architecture.html` in the project root, also at
(private link), open it to see
the frames, the anatomy diagram and the rules before building. When a new type is
proven, add its plate to that page.

**Type 1 is locked.** The user signed off on V2 of the first build as the canonical
structure. Do not redesign the shell, the type, the colour, the bands or the
speaker treatment for a new video. What changes per video: the script, the
beats, and the generated assets. Everything else is fixed.

A 9:16 reel format: landscape recording in, finished reel out. The speaker is
segmented out of his own footage, placed in front of a graded plate of that
same room, and a motion-design asset above him changes every 3 to 5 seconds,
every change landing on a word he actually says.

**Canonical build:** `RR | Video work/Reels/rr-reel-template/src/DesignSkills/`
**Canonical output:** `Main Files /001-design skills/001-design-skills-V2.mp4`
(96.9s, 22 beats). When in doubt about a decision, open that file and match it.

**Second build:** `src/VideoUse/` -> `Main Files /002- video with claude/002-video-use-V1.mp4`
(50.6s, 15 beats). A completely different shoot on the same format, read
"Fitting the format to the shoot" below before starting a new one.

Shared chrome lives in `src/type1/chrome.tsx` (stage, chip, minimap, captions).
Each video owns its own `speaker.tsx`, because the speaker treatment is the one
part that must be fitted per shoot.

## What the user supplies vs what you decide

| The user supplies | You decide |
|---|---|
| The raw landscape recording | The beat sheet, from his word timings |
| The spoken script (it is in the recording) | What each beat shows and how it animates |
| Occasional real assets (e.g. a YouTube thumbnail) | Which 5-8 assets to generate on Higgsfield |
| Feedback | Section names, chip labels, on-screen copy |

He does not want to be asked what the motion should be. Read the script, decide,
build it, show him the render.

## The rules that make it work

Get these wrong and the format collapses, no matter how good the animation is.

**1. The stage is fixed bands. Only one band ever changes.**
Nothing moves between bands. That is what makes rapid asset swaps feel composed
rather than frantic. See `reference/layout.md` for the exact numbers.

**2. The caption y never moves.** Same y in every speaker mode, whole film.
This is the single highest-leverage detail. Because the caption is nailed down,
cutting between "speaker small at the bottom" and "speaker fills the frame"
reads as one continuous video instead of two videos spliced.

**3. Beat boundaries land on the first frame of a spoken anchor word.**
Pull word timings from ElevenLabs Scribe. If the script says "audit, polish,
bolder", those three pills appear at the exact frames those three words start.
This is the entire difference between motion that feels caused by the sentence
and motion that feels parked next to it.

**4. Respect the Instagram chrome.** Top 250px and bottom 420px get covered.
The speaker's *face* must finish above y=1500. This is the most common failure:
a beautiful composition with the speaker's mouth underneath the username and
the like button.

**5. Build in code, generate only what code cannot fake.**
~80% of a good build is Remotion: typography, chips, grids, pills, counters,
node graphs, alignment guides, spacing specs, scan lines, stamps. Generate 5-8
images per video, no more.

## Pipeline

```
recording.mp4 (landscape, locked-off camera)
   │
   ├─ scripts/person_matte.swift ────► matte.mov
   │    Apple Vision person segmentation. ~11s per minute of footage.
   │    No After Effects, no rotoscoping, no paid API, fully offline.
   │
   ├─ scripts/prep_speaker.sh ───────► <slug>-cutout.webm  (VP9 alpha)
   │                                   <slug>-audio.wav
   │
   ├─ scripts/room_plate.py ─────────► <slug>-room-plate.png
   │    Masked temporal median: the room with the speaker dissolved out.
   │    Then grade it down hard (see "The room card" below).
   │    Read the hole %, above ~25% there is no room, so skip the card.
   │
   ├─ scripts/track_subject.py ──────► <slug>-track.json   (handheld only)
   │    Per-frame head offsets that cancel slow drift without killing
   │    natural movement.
   │
   ├─ ElevenLabs Scribe ─────────────► transcript.json (word timings)
   │    └─ scripts/build_captions.py ► captions.ts
   │
   ├─ Higgsfield nano_banana_pro ────► design-assets/*.png
   │
   └─ Remotion ──────────────────────► out/<slug>.mp4
```

## Fitting the format to the shoot

The bands, type, colour and caption position are fixed. **The speaker treatment
is not**, it is derived from the footage, and getting this wrong is what breaks
a build. Two shoots so far, and they needed opposite answers:

| | 001 | 002 |
|---|---|---|
| Camera | Tripod, locked off | Handheld selfie |
| Framing | Landscape medium shot | 4K portrait extreme close-up |
| Room | Lit blue/pink, plenty visible | Bright cream, none visible |
| Room card | Yes, recovered and graded | **No, impossible** |
| Drift | None | 272px, needed a track |
| Strip scale | 1.3 | 0.375 |

**Check these before writing any code:**

1. **Is there a recoverable room?** Run `room_plate.py` and read the hole
   percentage. 001 came back ~10% (fine). 002 came back **48% with the bottom
   two bands entirely empty**, he covers the frame the whole take, so there is
   no room to recover. Above roughly 25%, drop the card and put him on the void
   with the warm glow. Do not fake a card; a bright wall reads as a lit
   rectangle pasted on black, which is the exact failure the card exists to fix.

2. **Is the camera locked off?** Measure the drift. If the head wanders more
   than ~60px, run `track_subject.py` and apply the offsets in the composition.
   It smooths hard and subtracts only the slow wander, so natural movement
   survives and he does not look pinned. Damp it to ~0.85, full correction
   feels dead.

3. **Does he fit between the caption and the safe line?** This is the one that
   bites. Render a test still, measure where his head-top, mouth and chin
   actually land, then set the scale from that, never from arithmetic.
   A close-up cannot both clear the caption and bleed off the bottom of the
   frame; when that happens let him end as a bust and mask the bottom edge with
   a fade so it dissolves inside the dead zone instead of ending on a hard line.

4. **Check the rotation flag.** 002 arrived as 3840x2160 with `rotation=90`,
   i.e. actually portrait. ffmpeg auto-applies it but AVFoundation does not, so
   `person_matte.swift` would have produced a landscape matte against a portrait
   pipeline. Normalise the source to its display orientation first, always.

## Step 1: Cut the speaker out

```bash
./scripts/prep_speaker.sh "path/to/recording.mp4" 002
# framing off? python3 scripts/measure_subject.py build/002-matte.mov
```

`measure_subject.py` prints a suggested crop and the PLATE anchor. The anchor is
the point that stays put while the speaker scales between modes, so `headY`
reads as "put the top of his head here".

**Decide cutout vs card by the room's brightness.** If the room is near-black,
a plain landscape card blends into the stage and no cutout is needed. If the
room is lit (colour LEDs, daylight, white walls), it will read as a bright
rectangle pasted on black, cut the speaker out.

## Step 2: The room card

Do not put the speaker on bare black. Rebuild his room behind him:

- **Recover it.** `room_plate.py` takes a *masked* temporal median: the subject
  is thrown away on every frame using the matte, so each background pixel is
  built only from moments it was actually visible. A plain median fails for a
  seated speaker because he never leaves his seat. Whatever is never revealed
  gets inpainted, which is safe since it sits behind him in the composite.
- **Grade it hard.** Blur ~5px, desaturate ~45%, multiply to ~40% brightness,
  add a vignette. It is a backdrop, not a subject. This also buries the inpaint.
- **Shape it.** Rounded top corners, straight bottom, bleeding off the frame
  bottom. Hairline light border so the corners read against black.
- **Break him out of it.** Anchor his head ~140px *above* the card's top edge.
  He reads as standing in front of the backdrop, not trapped inside it. This is
  the move that makes the format look designed rather than composited.
- **Fade the card out in hero mode.** When the speaker owns the frame, the void
  is the better stage.

## Step 3: Speaker modes

Two modes, one asset, no room footage.

- **strip**, scale ~1.3, sits above the card, motion zone owns the frame
- **hero**, scale ~2.0, rises and fills, motion zone fades out

Put hero windows on lines that carry no visual proof, because a face is the
strongest thing to cut to when there is nothing to show. Roughly one every 20
seconds. Scale the cutout rather than punching into the room: a 1080p source
cannot take a true 9:16 crop without a 1.78x upscale of a busy background, and
scaling the cutout keeps one grade and one visual world.

Glow: warm white with a little yellow, never cool blue. Two stacked drop-shadows
(tight bright, wide warm) plus a radial ground glow behind him.

## Step 4: Beats

Write the beat sheet against the anchor words. Target 3 to 5 seconds per beat,
~4.4s average over a 97s film, with sub-beats inside the longer ones. Every
`start` must be a real word timestamp from the transcript, not a round number.

`reference/motion-vocabulary.md` has the 22 beat patterns that shipped, with
what each is for.

## Step 5: Generated assets

`nano_banana_pro` at 2k. Prompt discipline:

- Say **"seen perfectly flat and straight-on"** or you get perspective mockups
  that will not sit in the frame.
- For your own assets, explicitly ban neon, glow, gradient orbs, glassmorphism.
- For a deliberate "AI slop" negative example, demand exactly those things.
- Check every generation before wiring it in. Models pad images with debris at
  the edges; crop it out rather than shipping it.

## Before you start, and after you finish

**Before:** query the learning index. It holds every past build's conditions,
settings and failures, so this one starts from the last one's calibration.

```bash
python3 learning/query.py --problems      # reread these first
python3 learning/query.py "<condition>"   # handheld, bright room, close up
```

**After:** add a record to `learning/videos/`, and write a `CAPTION.md` beside
the output per `Knowledge/caption-strategy.md`. If the video asks for a specific
comment word, that word must appear in the caption; it is the DM trigger.

## Checks before calling it done

- [ ] Speaker's face entirely above y=1500, chip below y=250
- [ ] Caption y identical in strip and hero
- [ ] Every beat boundary sits on a real word timestamp
- [ ] No scene overflows the motion zone into the caption
- [ ] No beat's payoff animation is swallowed by a hero window starting on top
      of it (extend the beat past the line if so)
- [ ] Proper nouns corrected in captions, Scribe transcribes pronunciation
- [ ] Render at `--jpeg-quality 92 --crf 17`, then review a contact sheet at
      `fps=1/6, tile=8x2` before showing the user

## Known limits

- A 1080p source caps hero scale around 2.0 before softness shows. Shoot 4K to
  get real punch-ins and true full-frame room shots.
- Vision segmentation has no temporal smoothing. It held clean across 2908
  frames of a seated shoot including hand gestures and a mic, but verify on
  fast motion.
- `room_plate.py` assumes a locked-off camera. A handheld take needs
  stabilisation first or the plate will smear.
