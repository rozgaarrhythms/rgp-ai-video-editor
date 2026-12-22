# 4. Cut it in Remotion

## Start

```bash
cp -R ~/.claude/skills/video-copy-cat/kit edit && cd edit
npm install
npx remotion studio            # Hypercut renders straight away on placeholders
bash ../scripts/conform.sh ../outputs/video public/clips   # or the skill's scripts/conform.sh
```

Then replace `plates/*.svg` in `src/Hypercut.tsx` with `clips/<name>.mp4` and stills, and edit the shot list at the bottom. `Display` and `Mono` are the two font families every effect uses; `src/Root.tsx` maps them to files (Plus Jakarta Sans and JetBrains Mono ship with the kit).

## Structure

```tsx
<S f={[47, 61]}><WideJJ /></S>                                   // one shot, [start, end)
<Run at={103} runs={[4,4,4,4,4,4]} render={(i) => <Roll i={i} />} />   // sub-cuts
<Run at={30} runs={[6,6,5]} render={(i, len, off) => <PutOn i={i} offset={off} />} />  // match cut
<Grain />                                                         // last, over everything
```

Each shot is a small component that stacks layers bottom to top. Aim for 4 to 8:

```tsx
const LensWake = () => (
  <AbsoluteFill>
    <Media src="clips/cu_air.mp4" map={(f) => 11 + f} push={[1, 1.08]} dur={16} origin="50% 33%" />  {/* footage */}
    <Grade />                                                  {/* grade + vignette */}
    <CodeRain words={['+1.25', 'AX 180', 'PD 62']} o={0.45} />  {/* graphic */}
    <Glow />                                                   {/* light pass */}
    <HUD left="YOUR BRAND // SKU 0001" right="LENS SYNC // ON" top="RX // LOADING" />  {/* edge text */}
  </AbsoluteFill>
);
```

## Media: clips are raw material

`<Media src map push dur origin>`: the source frame is `map(localFrame)`.

| Want | `map` |
|---|---|
| Play from frame 11 | `(f) => 11 + f` |
| Ramp 2x | `(f) => 20 + f * 2` |
| Freeze | `() => 40` |
| Continue a move across cuts | `(f) => 14 + (offset + f) * 2.1` (offset from `Run`) |
| Ease into a lock | `() => 115 + 14 * (1 - (1 - min(f,18)/18) ** 2)` |

Clips must be conformed all-intra (`-g 1`) or the seek lands on the wrong frame. `maxFrame` (148) clamps to the last frame of a 5 s clip.

## The effect kit (`kit/src/fx.tsx`)

| Effect | Use it for | Typical length |
|---|---|---|
| `CRTOn` | Cold open: line grows, opens to picture | 4 f |
| `Glint` | Product reveal open on black | 8 f |
| `HitRGB` / `RGB` | The default "cut lands" accent; `RGB a` for a held split | decay 2 to 8 f |
| `Shake` | Impact on a slam or a stop; new `seed` per shot | decay 3 to 7 f |
| `Drift` | Handheld life on locked-off footage | any |
| `Flash`, `CutFlash` | White hit between bursts; shutter on a cut's first frame | 1 to 4 f |
| `LightLeak` | Softens a match-cut run | 5 f |
| `Grade` | One tint and vignette over every world | always |
| `Grain` | Over the whole edit, last | always |
| `Scanlines` | VHS / screen feel | any |
| `HUD` | Tiny edge text, REC and timecode: the cheapest extra layer | any |
| `Type` | Typed mono labels | any |
| `Bracket` | Tracking bracket rotates 45 degrees and locks, typed label | 12 f |
| `Glow` | Light from lenses, a screen, a logo | any |
| `CodeRain` | Product vocabulary falling (specs, sizes, prices) | 12 to 16 f |
| `PaperCutouts` | Torn white paper and doodles in front of a shot | 12 to 14 f |
| `PaperTear` | Signature transition: sheet rips diagonally, halves fly | 6 f |
| `LiquidPeel` | Chrome melt transition revealing what is underneath | 6 f |
| `ZoomBlur` | Whip in or out, fly-through | 5 to 9 f |
| `Recursive` | Infinite dive into a point, strobing, ends white | 12 f |
| `Collage` | Bordered prints slam in every 3 f | 12 f |
| `BrandStrip` | Torn colour strip with a name; in a 4 f Run it is a brand roll | 4 f each |
| `WordSlam` / `Tag` | Huge difference-blend word for 3 f, then a corner tag | 4 to 8 f |
| `NeonIcon` | The product as a flat neon mark (rule 4) | 2 to 12 f |
| `Invert` | 2 f frozen inverted hit | 2 f |
| `NoSignal` | 2 f of diagonal test bars | 2 f |
| `LogoPaper` | Logo from torn paper with RGB decay; `glint`, `settled` | 10 to 12 f + 7 f |

UI pieces (phone frame, try-on screen with face mesh, catalogue grid, slot reels, tap ripple, splash, home screen) are in `examples (not shipped)/src/ui.tsx`; the live 3D product turntable is `examples (not shipped)/src/glb.tsx` (add `three` to the project).

## Shot recipes from the eyewear edit

- **Macro punch**: scale 1.28 to 1 over 3 f, RGB 18 to 4 over 4 f, clip ramped 2x.
- **Face lock**: footage plus a 5-frame-late echo at 0.32 opacity, `screen` blend, shifted 26 px; HitRGB 12; Bracket.
- **Brand roll**: still per world + BrandStrip + HitRGB 24 decay 3 + Shake 18 decay 3, 4 f each, alternate angle -8 / 7.
- **Into the lens**: scale `1.17 ** f` into the lens, then a growing `circle()` clipPath reveals the next scene from inside the reflection.
- **Out of the phone**: zoom the phone `1.5 ** f` for 6 f with ZoomBlur, then cut to the world clip with push 1.4 to 1.
- **Turntable**: a real GLB spun `f / 36 * 360` degrees, a plate behind, a CSS reflection, typed callouts drawn out along lines.

## Render

```bash
bash render.sh                    # out/<Composition>.mp4, h264 CRF 14, yuv420p
npx remotion still Hypercut out/f72.png --frame=72   # one frame for QA
```

`remotion.config.ts`: JPEG frames at 95, concurrency 6, the `angle` GL renderer (needed for three.js).
