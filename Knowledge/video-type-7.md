# Type 7: Mechanism Motion

Motion design carries the video, not text design. Every beat is either a
**mechanism** drawn in code (nodes, ports, wires, travelling packets, gauges,
lattices, dimension lines) or a **proof**: someone else's page or clip held up
inside the film's own frame grammar. The spoken line is never the picture.

Born on **Jev Video 2** (011, 22 Sep 2026), finished by Antigravity after the
session ran out, reviewed and locked as a format on 25 Sep 2026. Second build:
**Top 6 Repos of the Week**, which added the proof layer Manvendra asked for ("the
previous video was more of graphic designs. I want that as well, but I want
these assets to be also added").

| | |
|---|---|
| Canvas | 1080x1920 @ 30, 9:16 |
| Ground | `#08080A`, one drifting hairline grid for the whole film |
| Kit | `Reels/rr-reel-template/src/Type7/` (shared, import from here) |
| First build | `src/Jev2/` (frozen, do not refactor), `Main Files- RR/Jev video 2/build/011-jev2-motion-V1.mp4` |
| Second build | `src/Top6/`, composition `Top6`, `Main Files- RR/top_6_repo_of_the_week/build/` |

## The rule

> `draws` names a MECHANISM or a PROOF, never a sentence.

If a beat could be satisfied by setting the spoken line in big type and
animating it, the beat is wrong. Words only ever appear as labels bolted to a
part of a mechanism, as a chip, or as the caption line.

The choosing rule, from 004 and still exact:

- a fact he **asserts** gets a mechanism (a number, a process, a comparison)
- a fact he **cites** gets a proof (the repo, the blog, the official demo)
- him being him gets a speaker frame

## How the decisions were made (the Jev 2 method)

1. **Transcribe to word timings.** Every beat starts on a speech boundary and
   every mark inside a beat lands on the word that names it. Scene code writes
   times as "word time minus beat start".
2. **One beat per idea, 2 to 3.5 seconds.** Jev 2 ran 30 beats at a 2.41s mean.
   Top 6 runs 28 at 2.6s. Shorter strobes, longer parks.
3. **Name the mechanism before drawing it.** `tools/scenes.py` holds one row
   per beat with a `draws` column in the imperative. That row is the spec; the
   scene is its implementation.
4. **Negation happens to the wire.** "It doesn't write code" is a port whose
   wire draws, then is struck and goes dead. "No code" is `</> CODE` struck
   through. Never the word NOT in big type.
5. **Every wire carries packets.** A diagram with still wires is a drawing of a
   system; packets make it the system running.
6. **Measure what must be believed.** Numbers get a `Counter` that races and
   stops hard, or a `DimLine` with ticks. Claims the sources do not back get
   amber and say so (Jev 2's VENDOR BENCHMARK, Top 6's FLASHX API).
7. **Red is rationed.** Chips, arrowheads, the one active thing. Teal is the
   other system in any comparison. Amber is measurement and caveat only.

## Layers, bottom to top

```
Stage (ground + drifting grid)
Speaker (one video, one moving rect)        <- under the graphics, on purpose
GraphicsLayer (the beat's scene)
RankRail (list films only)
Captions, Progress ticks, Handle, Falloff
```

The speaker sits UNDER the graphics so a diagram can cross him and he reads as
part of the same board, not a window pasted on top.

## Speaker frames (hyperframes)

`off  wide  square  tall  hero  pip`. Carded shapes keep the Type 5 invariant:
shared left edge (36), width (1008), bottom edge (1396); only the top moves.
`hero` is full-bleed (1080x1350 at the bottom) and `pip` is a 340px monitor
sitting on the card bottom line.

**Changed in the second build:** Jev 2 used six separately cropped proxy files
and faded each beat in and out, so two consecutive `wide` beats blinked. Type 7
now plays ONE full-frame video and moves a rectangle over it
(`src/Type7/speaker.tsx`). A shape change morphs in 0.4s like a camera move,
same-shape neighbours do nothing, and only entering or leaving `off` fades. The
crop is computed from a measured face point (`Face = {cx, eye}`), clamped so no
source edge ever shows. Lip sync is exact because the video is never inside a
Sequence.

Presence: roughly half the film. Jev 2 was 47%.

Cut-out (`cut`, Apple Vision matte) existed in Jev 2 because his seamless was
flat. It is dropped from the kit: on a dressed or real location, keep the room.

## The proof layer (added on Top 6)

| Primitive | Does |
|---|---|
| `Window` | Titlebar with the source URL, hairline frame, crop marks; opens top-down |
| `PageScroll` | A tall page capture scrolled inside a Window, with a slow push |
| `Clip` | A video that starts at its own in-point when the beat starts |
| `RepoStamp` | `owner / repo` plus a star count that races up. Drawn, not screenshotted |
| `RankSlam` | The countdown number slamming in, for list videos |
| `RankRail` | Six-cell countdown rail, top right, live rank in red |
| `Logo`, `Phone` | Marks (optionally flattened to white) and a hairline device |

Proof beats follow one layout in list films: rank at y 226, stamp at 396, the
page window on the left (x 60, 600x900), a narrow column on the right that
stops above the pip.

Research-pack lessons that applied again: open every asset (the GLM motion card
says 254B, the sources say 320B; the Bonsai spec clip had a stranger's face-cam
in the corner), and crop pages narrow so they read at phone size. Skip
third-party YouTube cuts unless credited; Top 6 drew the ARTEMIS logs beat in
code instead of using one.

## Third build: OpenAI Dots, with /brag (016, 2 Oct 2026)

Manvendra's brief: "in every 3 sec there is a motion design work using brag, the
original talking head clip, or static or videos stored in the visual research
folder", with RGP's types for the setup. 18 beats at a 2.22s mean, none over
3.24s, each mixing those three sources.

- **/brag on Opus runs slim**: no Hyperframes, the motion is built in this kit.
  What it adds is craft law: hook composed on frame 0, the real product in use
  over a description of it, things arriving one at a time, readable holds, no
  crossfade between two busy layouts, a poster baked in as frame 0
- **The product's identity can be the packet.** Dots' four characters were
  drawn in vector (`src/Dots/cast.tsx`) and ride every wire as beads. A launch
  film with a mascot or mark should try the same move
- **Cut on the source's camera changes.** Scene-detect the talking head first;
  a beat start snapped to a take change hides the jump
- **Short source shots become stills.** If a proof shot is on screen for less
  time than its slot, use a still with a push; a clip runs past it into
  whatever the film cut to next
- **Trap:** `Window`'s titlebar carries `zIndex: 2`, which escapes to the
  scene. A card meant to cover a Window needs its own `zIndex` (5 works)

## Type sizes (floor)

Jev 2 ran labels at 18-21px and captions at 25px, fine on a monitor and small
on a phone. From Top 6 on: eyebrow 24, labels 22-24, caption 31 mono with a
shadow, readouts 64+, rank 170.

## Captions

Subordinate. One mono line under the card bottom (y ~1428), rebuilt from WORD
timings: break at a sentence end, at a comma after three words, or at 34
characters. Name fixes are applied at word level before measuring, in the
`FIX` list in `tools/scenes.py`.

## Audio

Voice passes through untouched. The bed is **always the root `bg-music.mp3`**
(hard rule, CLAUDE.md), baked about 18 dB under the voice, lifted after the
last word to carry the end screen, and mixed to one file; the composition
plays that file only. Cues on structure only, nothing under his face (sound
design rule).

**Every Type 7 ends on the RR end screen:** `RREndScreenVertical` in a
`<Sequence from={MAIN_FRAMES}>`, with the film's layers rendered only while
`frame < MAIN_FRAMES` (see `src/Dots/index.tsx`).

## Pipeline

```bash
# per video folder: Main Files- RR/<video>/
whisper audio.wav --model medium.en --word_timestamps True   -> data/<name>-audio.json
swift tools/face_rects.swift frames/*.png                    -> face centre + eyeline
python3 tools/prep_media.py      # speaker proxy, page crops, clips, mix.wav -> public/<name>/
#   write tools/scenes.py (the only hand-authored file)
python3 tools/emit.py            # -> src/<Name>/beats.ts (beats, ranks, captions)
#   write src/<Name>/scenes.tsx, one component per beat, importing ../Type7
cd Reels/rr-reel-template && npx remotion render <Id> "<out>.mp4" --concurrency 8
```

## Traps

- **Sequences rebase time.** Scenes are sliced by frame comparison, not wrapped
  in `<Sequence>`. `Clip` makes its own Sequence at `globalFrame - f`.
- **A render older than the source.** Jev 2's master was rendered 3 minutes
  before the last `shell.tsx` edit. It turned out to match, verified by
  comparing rendered clone frames to the proxy at 6.0, 40.5 and 66.0s. Check
  timestamps before trusting a "final".
- **"No." is not a sentence end** when splitting captions.
