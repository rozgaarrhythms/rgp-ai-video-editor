# Type 5: In-Frame Motion

**Locked 2026-09-14** on `Linkedin Automation Tool`. Landscape talking-head
recording in, 1080x1920 reel out, motion design around and over it, and the
speaker never leaves the room he shot in.

Say "Type 5" and this is what it means.

**In one line:** the same clip reframed between 16:9, 1:1 and 4:5 inside one
9:16 stage, sharing a bottom edge, with the motion design taking whatever room
the current ratio leaves it.

## Why it exists, and what it is not

Type 1 mattes the speaker out of his room with Apple Vision and stands him on a
black void in front of a graded plate of that same room. It is the house format
and it is not going anywhere.

Type 5 is for the shoot where **the room is the point**. Manvendra built the set on
purpose: pink wall, yellow ceiling, a sticky-note board, a green curtain. A
cutout throws all of that away and replaces it with a blurred backdrop card, so
on this footage the Type 1 treatment would delete the reason the footage looks
the way it does.

So there is no matte, no cutout, no room plate, and no `person_matte.swift` in
this pipeline. The recording goes in whole.

| | Type 1 | Type 5 |
|---|---|---|
| Speaker | cut out, on black | in frame, in his room |
| Background | graded room card | the actual room |
| Ratio | one (cutout scaled) | three, reframed live |
| Motion zone | fixed band, always | band or lower third, depends on ratio |
| Caption y | fixed | fixed (inherited) |
| Beats on anchor words | yes | yes (inherited) |

## The one invariant

**Every footage card shares a left edge, a width, and a bottom edge. Only the
top edge moves.**

```
CARD = { x: 36, w: 1008, bottom: 1396, radius: 26 }

wide    16:9   h 567    top 829
square  1:1    h 1008   top 388
tall    4:5    h 1260   top 136
motion  (none)  card hidden
```

That is the whole trick, and it is the Type 5 equivalent of Type 1's fixed
caption y. Because the bottom edge never moves, a 16:9 → 4:5 change reads as a
camera decision rather than a cut, and the caption below it never has to move
out of the way. The progress bar is drawn **on** that edge, which is why it can
sit still while everything above it changes shape.

Bottom 1396 is set by two constraints at once: the caption has to finish above
Instagram's 1500 line, and the subject's chin, which sits at 70.2% down every
crop, has to stay well clear of the caption. At 1396 the tallest card lands his
chin at 1021 and the caption runs 1432 to 1496.

## Three proxies, not one source

A 9:16 crop of a 16:9 frame throws away 68% of the width. On this shoot that is
exactly the wrong thing to do, so **there is no full-bleed 9:16 layout**: 4:5 is
as tight as it goes, and that is the deliberate ceiling of the format.

Each ratio is pre-cropped from the 4K master at its own native output size, so
nothing is ever upscaled:

```
li-16x9.mp4   1920x1080    scale=1920:1080
li-1x1.mp4    1080x1080    crop=2160:2160:640:0
li-4x5.mp4    1080x1350    crop=1728:2160:768:0
```

Crop origins come from the subject's face centre, measured off the 4K master
(x=1632 of 3840). All three are frame-locked to the source, so the reframe can
cross-dissolve the outgoing and incoming crop in the same animating rect. Each
carries its own `objectPosition` subject-x, which is what stops his face sliding
during the handover: the frame changes shape around a head that stays put.

## Two homes for a graphic

One rule: **graphic size is the inverse of footage size.**

- **`wide`** leaves a 508px band above the card (y 292 to 800). The graphic is a
  full composition: cards, lists, charts, columns.
- **`square` and `tall`** have eaten the band, so the graphic becomes a **lower
  third** on the card's own bottom, 250px tall, under a scrim rising out of the
  card. 250 is what fits between the chin in a 1:1 crop (y=1096, the tightest of
  the three) and the caption.
- **`motion`** hides the card and the graphic takes the whole frame. Keep these
  short. A face is the strongest thing you can cut back to, and this format's
  only cut away from it is this one.

`square` also allows a single chip riding the card's top edge, straddling the
boundary so it reads as pinned to the footage rather than floating above it.

## Traps

**A `<Sequence>` rebases `useCurrentFrame()` to its own start.** Any graphic
that hangs off the live card rectangle must read the film's absolute time, so
the beats are sliced with a plain frame comparison in `GraphicsLayer` rather
than wrapped in Sequences. Under Sequences every scene measured the card as it
looked N seconds after its own beat and pinned its chip to open air. This one
renders silently and looks like a layout bug.

**Type sizing is bounded by the lower third, not by taste.** 888px at Helvetica
Neue Black is roughly 15 characters at 92px. Anything longer wraps, and a
two-line wrap in a 250px box lands the second line on the caption.

**Crops are measured, not guessed.** Pull one frame at full resolution, find the
face centre in master pixels, and derive every crop origin from that one number.
Eyeballing it from a contact sheet puts him off-centre in the square.

## Pipeline

```
Talking head video with music .mp4   (3840x2160, 30fps, audio already mixed)
   │
   ├─ ffmpeg crops ─────────────► public/linkedin/li-{16x9,1x1,4x5}.mp4
   │                              public/linkedin/li-audio.wav   (untouched)
   │
   ├─ whisper small.en ─────────► data/transcript.json   (offline, word timings)
   │    └─ tools/build_captions.py ──► src/LinkedIn/captions.ts
   │
   └─ Remotion LinkedInTool ────► build/<name>-V1.mp4
```

No generated assets. Every graphic in the first build is drawn in Remotion.

## Audio

Manvendra cleans the voice and lays the music before handing the file over, so the
edit **passes the audio through untouched**. The proxies are muted and the
extracted WAV is the only sound in the film. Nothing is normalised, ducked,
compressed, or given cues.

## Code

- **Composition:** `Reels/rr-reel-template/src/LinkedIn/`, id `LinkedInTool`
- `theme.ts`: geometry and palette, the invariant lives here
- `beats.ts`: the beat sheet, one layout per beat, plus named sub-beat times
- `shell.tsx`: `Footage` (the reframe), `Captions`, `Progress`, `Stage`
- `scenes.tsx`: one scene per beat, plus `Band` / `Lower` / `TopChip`
- `primitives.tsx`: `Enter`, `Counter`, `Typed`, `Check`, `Cross`, `Avatar`

## Colour

The RR dark stage, `#F0313D` accent, because the footage is the only bright
thing in the frame and that is what makes the card read as deliberate. The one
colour outside the palette is `#0A66C2`, confined to the LinkedIn glyph and
never used on type, bars or any other surface.

A cream ground was considered and rejected: the room's yellow wall sits close
enough to `#F5F0E8` that the card would dissolve into the stage.

## Two 4 Oct 2026 additions (015 Twenty, 011 Apple Design)

**A source that is already cut.** When Manvendra hands over his own punch-in edit,
one face point mis-frames every other shot. `Type7/speaker.tsx` now takes
`Face.cuts` (shot starts) and `Face.track` ([t, cx, eye] samples): the crop
follows him inside a shot and jumps only on his cut. Find the cuts with
ffmpeg's scene score (> 0.2 on a 320 px proxy) and measure the face at 4 fps.
First used on 011 Apple Design; `emit.py` there writes the track into `beats.ts`.

**Mux the audio with ffmpeg, not Remotion.** Remotion's AAC lands the audio
late against the picture: 43 ms on 015, 90 ms on 012 Melies V2. Render, then
`tools/mux.py` stream-copies the picture and re-encodes `mix.wav`. Verify the
voice at 0 ms lag by cross-correlation against the source before delivering.
