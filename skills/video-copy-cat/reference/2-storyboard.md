# 2. Storyboard in frames

Everything is planned in frames at 30 fps, never in seconds. A 6 s edit is 180 frames; the shot table is the edit.

## Plan several edits from one bank

Pitch 3 or 4 takes on the same seconds, each a different language, all drawing on one generation bank so the person and worlds are made once:

| the eyewear edit | Language | What carries it |
|---|---|---|
| E1 Brand Tour | Loud: paper glitch hypercut through six worlds | Every effect in the kit |
| E2 PID Roulette | Product only, no person | 16 lens-locked product scenes accelerating, a live 3D turntable, slot reels |
| E3 Same Move, Six Worlds | The clean one: rhythmic match cuts | One put-on and one head turn, generated in every world |
| E4 Try-On Rush | Inside the app UI | 22 real 3D frames on her face at 3 frames each, then out of the phone into her world |

## The shot table

One row per shot. These columns, always:

| Col | Example |
|---|---|
| Frames `[start, end)` | `[61, 67]` |
| Kind | `gen` generated footage, `code` built in code, `fx` effect or transition, `ui` app screen |
| On screen | Paper tear: the JJ wide rips diagonally and both halves fly off, revealing Studio |
| Source | `clips/wide_jj.mp4` frame 44, `clips/medturn_studio.mp4` from 0 |
| Live layers | footage, grade, paper, tear edge, grain (5) |
| Sound | Paper rip, 6 f |

Runs of sub-cuts are one row with their lengths: `Run at 103, [4,4,4,4,4,4]: brand roll, one world per 4 f`.

## the eyewear edit E1 as the worked example (180 frames)

```
[0,4)     CRT on                          [97,103)  Spin whip, zoom blur
[4,15)    Rack focus, Air close-up        Run 103   Brand roll 6 x 4 f, strip + RGB + shake
[15,31)   Lens wake: push, code rain,     [127,135) Try-on in a phone, VHS
          lens glow, HUD                  [135,137) NO SIGNAL
[31,39)   Macro punch, RGB 18 -> 4        [137,145) Catalogue scroll, zoom blur
[39,41)   Fisheye, 2 f                    [145,157) Recursive dive into the lens
[41,43)   Invert hit, 2 f                 [157,161) White flash
[43,45)   Neon product stamps, 2 f        [161,173) Logo from paper, shaken
[45,47)   Flash                           [173,180) Logo settled
[47,61)   Wide + paper cutouts + doodles
[61,67)   Paper tear to Studio
[67,79)   Face lock: bracket + RGB hit
[79,91)   Collage slam, a print every 3 f
[91,97)   Liquid peel to Meller
```

The other three are in `examples (not shipped)/src/E2.tsx` to `E4.tsx`; each file's last block is its shot table in code.

## Rhythm shapes that work

- **Accelerating run**: `[6,6,5,5,5,4,4,4,4,3,3,3,2,2,2,2]` (E2 roulette, 60 frames, 16 cuts).
- **Even run**: `Array(22).fill(3)` (E4 try-on rush). Add a 1.07 scale beat every 4th cut so it pulses.
- **Match-cut run**: `[6,6,5,5,5,5,6,5,5]` (E3 put-on), with a light leak on each cut.
- **Breather after a burst**: an 11 to 18 frame hold (rack focus, lock ramp, turntable) so the eye resets before the next burst.
- **Ending**: 10 to 12 frames of logo build, then 7 frames settled. Never end on a cut.

## The animatic

Before any generation, draw the edits as a canvas animatic (coloured blocks per shot kind, labels, the timeline) so the user can scrub them. The eyewear edit's lives in its `showcase/animatic.js` (one module, used by the storyboard page, the showcase and a Remotion `Animatic` composition that renders it to video). Shot kinds get fixed colours: generated, code, effect, UI.
