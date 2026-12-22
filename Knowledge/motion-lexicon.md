# Motion lexicon

The named vocabulary of motion design moves read off reference videos with
`reanimate`. One entry per move: its industry name, what it is, how to spot it, how
we build it, and why it works on a viewer. Where the move already lives in the FX
library it carries that ID (`Knowledge/fx-registry.json`); new moves get an `ML-` ID
here and are added to the FX library once they are built and approved.

Manvendra names a move by ID or name, the same way as the FX library:
`RGP: apply ML-CUT-03 to the hand @ 7.2s`.

Grown from: **075 One Insult** (cut-out collage reference, 22 Nov 2026).

---

## Family: Cut-out collage (CUT)

The trend Manvendra calls "the asset style". Real photographs, background removed, moved
like paper puppets over other photographs. Also called **photo collage animation**,
**cut-out animation** (the Terry Gilliam / Monty Python lineage), **paper puppet**,
or, on TikTok and Reels, **"scrapbook edit"** or **"collage edit"**.

| ID | Name | What it is | How to spot it | Build |
|---|---|---|---|---|
| ML-CUT-01 | **Cut-out (subject lift)** | A subject lifted out of its photo, edges clean, placed on a different background | the subject's lighting doesn't match the room behind it, and nobody minds | `tools/cutout/cutout` (Apple Vision subject lift) |
| ML-CUT-02 | **Die-cut sticker edge** | A 3 to 8 px cream or white outline around a cut-out, as if trimmed with scissors | thin pale halo following the silhouette | dilate alpha, fill cream, place under the cut-out |
| ML-CUT-03 | **Replacement animation** | Swap one drawing for another to change pose: open hand → fist, mouth shut → open | the pose changes in one frame with no in-between | two cut-outs, hard swap on a beat |
| ML-CUT-04 | **Puppet rig (limb rotation)** | Body split into parts (head, torso, upper and lower arm, legs), each rotating on a pivot | joints bend like a paper doll; limbs keep their exact shape | nested pivots, rotation keyed per part |
| ML-CUT-05 | **Composite puppet** | A head from one photo on a body from another | face scale or grain differs from the suit | two cut-outs, head on its own pivot |
| ML-CUT-06 | **Treadmill walk + multiplane** | The puppet walks in place; the world scrolls past at different speeds per layer | feet never travel; a foreground post whips past faster than the wall | walk cycle + background pan + fast foreground layer |
| ML-CUT-07 | **Jaw / head bob** | Talking expressed by small head tilts and a mouth swap, not lip sync | head nods on stressed syllables | head rotate ±3° keyed to word onsets |

## Family: Hand-made frame (HMF)

What makes it read as "made by a person", not "made by software".

| ID | Name | What it is | Measured on 075 ref | Build |
|---|---|---|---|---|
| ML-HMF-01 | **Stepped frame rate (animating on 2s)** | Motion updates 12 to 15 times a second instead of 30 to 60 | source is **15 fps** | render at 30, hold each pose 2 frames (`frame - frame % 2`) |
| FX-FAT-01 | **Film grain** | Per-frame noise over everything | σ ≈ 6 / 255, changes every frame | noise layer, new seed per held frame |
| FX-FAT-05 | **Vignette** | Darkened corners | corners at **61 %** of centre brightness | radial gradient multiply |
| FX-OP-08 | **Paper texture** | Ground is a photographed paper, grid notebook or card | notebook grid on the Ferrari beat | paper image under the collage |
| ML-HMF-02 | **Constant drift** | Camera never holds still: slow push or pan on every shot | every frame unique | 1.00 → 1.06 scale across the shot |
| ML-HMF-03 | **Wobble / boil** | Tiny per-frame jitter of position or rotation | stickers shiver ±1 px | seeded random offset per held frame |

## Family: Annotation (ANN)

The teacher's red pen. Draws the eye to exactly one thing.

| ID | Name | What it is | Measured | Build |
|---|---|---|---|---|
| ML-ANN-01 | **Scribble circle write-on** | A rough hand-drawn ellipse that draws itself around a word or object | ~5 frames (0.33 s) to close | SVG path, `stroke-dashoffset` |
| ML-ANN-02 | **Hand-drawn underline write-on** | A wobbly line drawing under a name as it types | grows with the type | SVG path synced to text width |
| ML-ANN-03 | **Highlighter label** | A word on a yellow marker swatch, slightly rotated | "Clutch" | rotated div, marker-yellow fill |
| ML-ANN-04 | **Paper label** | A word on a torn white paper strip, pinned to a subject | "One Insult", "Lamborghini" | white skewed shape, drop shadow |
| ML-ANN-05 | **Comic speech bubble** | A comic balloon with hand-lettered text | "STICK TO MAKING TRACTORS" | SVG balloon, pop 2 frames |
| ML-ANN-06 | **Manga anger mark** | The red cross-vein symbol (💢) by a head = he is angry | pops with the bubble | SVG symbol, scale pop + throb |
| ML-ANN-07 | **Photo frame stamp** | A photo inside a red border, like a clipped evidence print | clutch photo | border + slight rotation |

## Family: Type (TYP)

| ID | Name | What it is | Measured | Build |
|---|---|---|---|---|
| FX-TK-02 | **Typewriter** | Characters appear one at a time | **~1 char per frame at 15 fps (~16 cps)** | slice string by frame |
| ML-TYP-01 | **Word-by-word reveal synced to VO** | Each word appears on its spoken onset | "Greatest supercar", "Ferruccio Lamborghini" | whisper word times |
| ML-TYP-02 | **Kinetic stack with blur-in** | Words stack into a block, each arriving blurred and snapping sharp; the block reflows up | 1 to 2 frames of blur per word | blur 8 → 0 px over 2 frames |
| ML-TYP-03 | **Foreground marquee word** | Big out-of-focus word sliding across the bottom, in front of everything | "You Dumb" at 0 to 1.3 s | blurred text layer, linear slide |
| ML-TYP-04 | **Pop box label** | Solid colour box scales in, then the text types inside it | 2-frame pop, then typewriter | scale 0.6 → 1 over 2 frames |
| ML-TYP-05 | **Stopwatch + filling list** | A count-up clock and a 1 to N list whose terms write in, on their spoken word | 080: 19 rows in two columns, the active one red | `src/MotionBuilder` beforeAfterList, word-timed by build.py |
| ML-TYP-06 | **Comment-word end card** | COMMENT, then the keyword springs in huge in red, beside a cover of the payload | 080: CHECKLIST at 118 px, PDF cover tilts up | spring f 2.2 z 0.5 |

## Family: UI demo (UI)

| ID | Name | What it is | Measured | Build |
|---|---|---|---|---|
| ML-UI-01 | **Before / After demo split** | Two panels run the same UI action on one clock, without and with the principle; one line under them states the rule | 080: 19 demos, each about 1.2 s | `src/MotionBuilder/demos.tsx` preset library |

## Family: Layout (LAY)

From 080 V1-LAYOUT (ref DgFgNA4N0Ux, 1 Dec 2026). Evidence and measured boxes: `.reanimate/080-split-layout/spec.md`.

| ID | Name | What it is | Measured | Build |
|---|---|---|---|---|
| ML-LAY-01 | **Split stage** | Flat warm ground: brand mark, two-line headline, one big rounded light content card, then a rounded landscape person card at the bottom | ref card x 56-1024, y 430-1090; person x 64-1016 from y 1420 | `src/MotionBuilder/split.tsx` (layout `splitFace`) |
| ML-LAY-02 | **Hard-cut headline swap** | Headline, label and card content change on a single frame, no transition | ref f88, f242, f374, f481 | swap on the beat's start time |
| ML-LAY-03 | **Content drift in a still card** | The card stays put while what is inside it creeps | ref: every frame differs inside the card | scale 0.988 -> 1.000 per beat |
| ML-LAY-04 | **Seam caption pill** | Dark rounded pill on the seam between the card and the person, 1 to 5 spoken words, hard cut per phrase | ref y 1173-1239, #505050, radius ~10 | build.py `captions()` |
| ML-LAY-05 | **Head pop-out** | The speaker's head breaks above the top edge of their card | ref head top y 1286 vs card top 1420 | needs a person matte; not copied on 080 |
| ML-LAY-06 | **Card label** | Small uppercase grey label centred under the card, names what the card shows | ref y ~1127, ~22 px, letterspaced | ours: rule number + stopwatch |

## Family: Camera and transitions (CAM)

| ID | Name | Measured | Build |
|---|---|---|---|
| FX-CM-04 | **Push in** (slow zoom) | every shot | scale ramp |
| FX-CM-02 | **Impact shake** | 3 frames on "clutch" | offset ±12 px, decaying |
| FX-BF-12 | **Rack focus / blur pulse** | Enzo beat: background blurs, refocuses on a punch-in; clutch beat: whole frame blurs for 2 frames | animated blur |
| TR-ZS-01 | **Punch-in** | Enzo: ~1.15× in 2 frames at "response" | scale step |
| TR-DP-01 | **Card flip** | photo card turns on Y, swaps image at 90°, 3 frames | `rotateY` with perspective |
| TR-SPC-01 | **Push (paper slide)** | notebook page slides up over the previous scene, slight rotation, ~5 frames | translateY + rotate |
| ML-CAM-01 | **Shutter roll-up reveal** | garage door rolls up and out of frame to reveal the scene, ~7 frames, ease-out | translateY of the door layer |
| ML-CAM-02 | **Letterbox expand** | scene starts as a thin road band between white panels, band expands to full frame | animate the panel heights |
| ML-CAM-03 | **Light-cone swing** | a desk lamp's light beam swings like a pendulum, relighting the subject | rotating gradient mask, sine |
| ML-CAM-04 | **Vehicle wheelie / bounce** | car lifts its front, settles; suggests power | rotate around the rear wheel, overshoot |

---

## Why this style works (the psychology)

1. **A new picture every 1.5 to 3 seconds.** 075's ref has 11 scenes in 27 s and something
   moves inside every scene. The thumb never gets a still frame to leave on.
2. **Hand-made reads as human.** Stepped frames, grain, paper and scissor edges say "a person
   made this", which buys trust that a slick 60 fps template does not. Documentary credibility
   from B&W photos and grain does the same for the facts.
3. **Dual coding.** The screen shows the noun the voice is saying at the moment it says it
   (car on "supercar", key on "owned a Ferrari", clutch photo on "clutch"). Words and pictures
   land together, so the story is easier to follow and remember.
4. **The annotation tells you where to look.** One circle, one underline, one highlighter per
   beat, never two. The eye follows the pen.
5. **Puppetry makes facts funny.** A stiff paper man marching to Enzo and a manga anger mark
   turn history into a cartoon, and comedy is what gets shared.
6. **The loop.** It opens on "one insult" and closes on "one insult". The last line points back
   to the first, so the reel replays cleanly.
