# Type 1: Always Animation with Speaker

**The house format.** Locked 2026-08-04. Landscape talking-head recording in,
1080x1920 reel out, with a motion-design asset that changes every 3 to 5 seconds
on the sentence. Derived from `main reference-motion+talking.mp4`.

Say "Type 1" and this is what it means. Invoke the `rr-type-1` skill to build one.

**In one line:** a black backdrop with the speaker at the bottom, animation running
above him the whole way through with captions, and some scenes zooming in and out.

**Visual reference:** `Video-Architecture.html` in the project root, also at
(private link)

**What is fixed:** the stage bands, the type, the colour, the speaker treatment,
the room card, the caption position, the entrance grammar.
**What changes per video:** the script, the beat sheet, the generated assets.

Builds: `Main Files /001-design skills/001-design-skills-V1.mp4` (cutout on bare
black) and `-V2.mp4` (room card behind the speaker, raised out of the IG chrome).
**V2 is the format.** Installed globally as the `rr-type-1` skill.

## What the reference actually does

Frame-by-frame analysis of the reference (54 frames, 2s apart) showed a fixed
three-band stage. Nothing moves between bands; only the middle band's contents
swap. That is why rapid asset changes feel calm rather than frantic.

| Band | y (of 1920) | Contents |
|---|---|---|
| Chip row | 258-334 | Minimap top-left, section chip (red bar + gear + "3. Visuals") |
| Motion zone | 372-1022 | The asset that changes every 3-5s |
| Caption | 1058 | 1-3 words, **fixed y in both speaker modes** |
| Speaker head | 1156 | Breaks out 144px above the card's top edge |
| Room card | 1300-1920 | Rounded top, straight bottom, bleeds off frame |

The fixed caption y is the single most important detail. Because the caption
never moves, cutting between "speaker small at the bottom" and "speaker fills
the frame" reads as one continuous video instead of two.

**The reference does not cut the speaker out.** His room is near-black, so a
plain landscape card blends into the frame. Ours is lit blue and pink, so a card
would read as a bright rectangle pasted on black.

V2 does both: the room is recovered as a graded backdrop card (rounded top,
straight bottom, bleeding off the frame) and the cutout is anchored 144px
*above* that card's top edge, so he stands in front of the backdrop rather than
sitting inside it. That is the whole trick.

**V1's real mistake was the safe zone.** It put his head at y=1518, Instagram
covers everything below 1500, so his face sat under the username and the like
rail. V2 raised every band and pulled his scale back to 1.3.

## Pipeline

```
001-design.mp4 (1920x1080 landscape)
   │
   ├─ tools/person_matte.swift ──────────► <video folder>/build/<slug>-matte.mov
   │    Apple Vision VNGeneratePersonSegmentationRequest, ~11s per minute
   │    of footage. No After Effects, no rotoscoping, no paid API.
   │
   ├─ tools/prep_speaker.sh ─────────────► public/speaker/<slug>-cutout.webm
   │    alphamerge + grade + VP9 alpha. ~22MB for 97s.       <slug>-audio.wav
   │    Also calls room_plate.py and grades it ──────────►   <slug>-room-card.png
   │
   ├─ ElevenLabs Scribe (word timings) ──► data/transcript.json
   │    └─ tools/build_captions.py ──────► src/DesignSkills/captions.ts
   │
   ├─ Higgsfield nano_banana_pro ────────► public/design-assets/*.png
   │    Only the 6 things code cannot draw. Everything else is Remotion.
   │
   └─ Remotion DesignSkills ─────────────► out/001-design-skills.mp4
```

## Beat sheet rule

Every beat boundary lands on the **first frame of a spoken anchor word**, read
out of the Scribe word timings. `/audit` appears at 10.74s because that is when
the word "audit" starts. This is what makes the motion feel caused by the
sentence rather than parked beside it.

Anchors for 001 are in `src/DesignSkills/beats.ts`. 22 beats over 96.9s, ~4.4s
average, with sub-beats inside the longer ones.

## The room card (V2)

A plain temporal median cannot recover the room from a seated speaker: he never
leaves his seat, so the median at his pixels is still him. `tools/room_plate.py`
takes a **masked** median instead, discarding him on every frame using the
matte, so each background pixel is built only from moments it was visible.
About 10% is never revealed (his torso core) and gets inpainted, which is safe
because it sits behind him in the composite.

Then grade it hard: 5.5px blur, 45% desaturation, 40% brightness, vignette. It
is a backdrop, not a subject, and the grade also buries the inpaint.

## Speaker modes

Two modes, one asset, no room footage.

- **strip**, scale 1.3, above the card, motion zone owns the frame
- **hero**, scale 2.0, rises and fills, motion zone and card both fade out

`HERO_WINDOWS` in `beats.ts` marks where the speaker takes over. Put them on
lines that carry no visual proof, because a face is the strongest thing you can
cut to when there is nothing to show. Five windows across 97s, roughly one every
20 seconds, matching the reference's rhythm.

Scale up rather than punching into the room: the source is 1080p, so a true 9:16
crop would be a 1.78x upscale of a bright, busy background. Scaling the cutout
keeps one visual world and one grade.

## What to generate vs what to build

Build in Remotion (no external asset): all typography, chips, minimap, captions,
command grids, pills, counters, split compares, node graphs, alignment guides,
spacing overlays, scan lines, stamps. That was ~80% of 001.

Generate with Higgsfield only when code cannot fake it convincingly:

| Asset | Why AI |
|---|---|
| `slop_wall.png` | A wall of generic AI websites, needs to look genuinely templated |
| `refined_site.png` | The editorial counter-example |
| `expensive_ui.png` | A premium dark product UI |
| `hook_object.png` | B&W editorial still life, halftone paper |
| `wireframe_band.png` | Page mock (cropped from `wireframe.png`, model padded it with debris) |
| `moodboard.png` | A designer's working canvas |

`nano_banana_pro` at 2k. Ask for "seen perfectly flat and straight-on" or you
get perspective mockups that will not sit in the frame. For our own assets ban
neon, glow, gradient orbs and glassmorphism; for the slop wall, demand them.

## Running it for the next video

```bash
# 1. cutout + audio
./tools/prep_speaker.sh "Main Files /002-topic/002.mp4" 002
#    if the framing is off: python3 tools/measure_subject.py "Main Files /002-topic/build/002-matte.mov"

# 2. transcript with word timings
source ~/Developer/video-use/.env
curl -s -X POST https://api.elevenlabs.io/v1/speech-to-text \
  -H "xi-api-key: $ELEVENLABS_API_KEY" \
  -F "file=@Main Files /002-topic/002.wav" \
  -F model_id=scribe_v1 -F timestamps_granularity=word \
  -o "Main Files /002-topic/data/transcript.json"

# 3. captions
python3 tools/build_captions.py "Main Files /002-topic/data/transcript.json" \
  Reels/rr-reel-template/src/DesignSkills/captions.ts

# 4. write beats.ts against the anchor words, generate the few AI assets,
#    then render
cd Reels/rr-reel-template
npx remotion studio            # iterate
npx remotion render DesignSkills out/002-topic.mp4 --jpeg-quality 92 --crf 17
```

## Type 1.2: the light ground

Same format, light palette. Bands, timing, motion, typography, caption position,
beat structure and the speaker treatment are all identical. Only the ink changes.

Render it with the `DesignSkillsLight` composition. It is the same component as
`DesignSkills` with `theme="light"`; there is no second codebase.

```bash
npx remotion render DesignSkillsLight out/<name>-light-V1.mp4
```

### The palette

Ported verbatim from `Video-Architecture.html`, where it was proven and approved
rather than invented for this.

```
stage  #EFE9DE     ink  #16140F     red   #CF2029
card   #FAF6EF     cardHi #F3EDE2   border #CFC2AC
```

**The accent deepens from #F0313D to #CF2029, and that is not a preference.**
The bright red reads at 2.9:1 on beige and fails; the deeper one reads 4.9:1.
An accent tuned for black rarely survives the move to a light ground unchanged,
and on this format it is the single most important value on the board.

### How the two grounds share one file

`theme.ts` holds two palettes and emits every token as a CSS custom property, so
`C.red` compiles to `var(--c-red)` and the Stage root decides what that resolves
to. That is why roughly 180 `C.x` call sites across shell, scenes and primitives
did not have to change when the second ground was added. Swapping the theme is
one object in one place.

Tokens come in two kinds, and the split is the whole lesson:

- **Ink**: stage, ink, red, card, border, muted and so on. These have an obvious
  counterpart on either ground.
- **Ground-dependent**: lifts, vignettes, scrims, shadows, halos. These exist
  only because of what sits behind them, and they cannot be inverted
  arithmetically. They have to be re-chosen. This is most of the work in a
  second theme, and skipping it is why a naive invert looks wrong.

### What had to be re-chosen, not inverted

**Elevation.** On black a card reads because it is lighter than the ground. On
beige it cannot get meaningfully lighter, so elevation moves to the hairline and
the shadow. The light hairlines are deliberately stronger than a straight
translation would give, and every shadow scale is heavier.

**The speaker glow.** On black a warm halo lifts him off the void. On beige a
halo is invisible, so the same job is done by a grounding shadow underneath.
Same intent, opposite mechanism.

**The caption shadow.** Dark mode puts a black glow behind white text. Light
mode puts a near-white glow behind dark text, so captions stay legible where
they cross the speaker.

### What was deliberately left alone

The person cutout. Same matte, same scale, same room card, Manvendra's call and the
right one: changing the cutout too would make this a different format rather
than a different palette. The edge holds on beige with no fringing, checked at
hero scale where the speaker fills the frame.

The room card stays the recording's own room, graded down. It reads as a dark
photograph placed on a light page, which is editorial rather than a mismatch.

### One trap worth knowing

Tokens are now `var(--c-red)`, so **`${C.red}22` no longer works.** Appending
hex alpha to a custom property produces invalid CSS that fails silently, leaving
the shadow or glow simply absent. There were six of these. They are now
`color-mix(in srgb, ${C.red} 13%, transparent)`. If you add a translucent tint
to this format, reach for `color-mix`, never string concatenation.

## Known limits

- Scribe transcribes what was said, so proper nouns need a manual caption pass.
  001 needed "Kielkowski" corrected to "Kowalski".
- The 1080p source caps hero scale around 2.0 before softness shows. Shooting
  4K would allow real punch-ins and true full-frame room shots like the
  reference.
- Vision segmentation held clean across all 2908 frames of 001 including hand
  gestures and the mic, but it has no temporal smoothing, check a fast-motion
  shoot before trusting it.
- `room_plate.py` assumes a locked-off camera. A handheld take needs
  stabilisation first or the plate smears.
