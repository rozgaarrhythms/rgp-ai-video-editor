# Blender 3D Motion Pipeline (RGP sub-tool)

Prompt → storyboard → scene script → Blender Python → rendered shot. Every look that works becomes a
**preset**: one `.py` with a `PARAMS` dict. After that, a repeat of the look is a JSON file and one
command, with no model in the loop.

Lives in `tools/blender/`. Built 29 Nov 2026 on Blender 5.3 (`/opt/homebrew/bin/blender`), EEVEE,
headless.

```
tools/blender/
  render.py            one command: preset + params -> mp4 / png, or a whole storyboard
  contact_sheet.py     review sheet, a row per clip (--guides draws the IG safe zone)
  gallery.html         offline double-clickable preview gallery of all 6 presets + IG guides
  storyboard.md        template the CEO fills, one block per shot
  assets/              rr-mark.svg (test mark for logo_spin)
  presets/             title_reveal.py  turntable.py  iso_diagram.py
                       logo_spin.py     phone_mock.py stat_counter.py
  lib/rr3d.py          shared: colour, dark/light looks, easing, materials, camera, glyph splitter, safe zone
  lib/run_preset.py    Blender-side entry (render.py calls it; never call it by hand)
  fonts/               Plus Jakarta Sans Medium + ExtraBold statics (OFL), cut from the house var font
  tests/               one dark test MP4 per preset + light stills + contact-sheet.png + contact-sheet-safezone.png
```

## Run it

```bash
# one shot from a preset's defaults
python3 tools/blender/render.py title_reveal --out shot.mp4

# change params: a JSON file, and/or single overrides (values are JSON)
python3 tools/blender/render.py turntable --params p.json --set turns=1 --set color='"#0D0D0D"' --out t.mp4

# one frame, fast, to check framing before a full render
python3 tools/blender/render.py iso_diagram --still 120 --out check.png
python3 tools/blender/render.py iso_diagram --scale 50 --out quick.mp4     # half-res preview

# every shot in a filled storyboard
python3 tools/blender/render.py --storyboard "<video>/3d/storyboard.md" --outdir "<video>/3d/"

# what presets exist and what each one takes
python3 tools/blender/render.py --list

# review
python3 tools/blender/contact_sheet.py "<video>/3d/"*.mp4 --guides --out sheet.png
```

Output is silent H.264, 1080x1920, 30 fps, CRF 16, plus `<out>.params.json` holding the fully resolved
params, so any shot can be re-rendered exactly: `render.py <preset> --params <out>.params.json`.
Params resolve as preset `PARAMS` < `--params` file < `--set`. Unknown keys print a warning.

Every preset also takes `fps`, `samples` (EEVEE TAA, default 32), `width`, `height`,
`motion_blur` and `view_transform`.

**These are shots, not videos.** The edit places them and adds voice, `bg-music.mp3` and the RR end
screen as usual. A shot that opens the reel must not start on an empty frame (frame 0 is the feed
thumbnail): open on a Remotion hook or trim the shot to its settled frame.

### Render times (M-series Mac, measured on the tests)

| preset | test | time | per frame |
|---|---|---|---|
| title_reveal | 4 s | ~35–53 s | ~0.35 s |
| logo_spin | 4 s | ~40–80 s | ~0.4 s |
| phone_mock | 4 s | ~40–74 s | ~0.4 s |
| stat_counter | 4 s | ~35–53 s | ~0.35 s |
| iso_diagram | 5 s | ~30–52 s | ~0.25 s |
| turntable (`fast` / `hero`) | 4 s | ~35 s / ~4.9 min | ~0.3 s (fast) / ~2.4 s (hero ray-traced) |

Use `--still` and `--scale 50` while iterating; render full only when the frame is right.

## The six presets (dark default)

Every preset defaults to the house **dark look** (`look: "dark"` → `#0D0D0D` ground, `#F5F0E8` ink, `#E5303B` accent). Pass `--set look='"light"'` (or `"look": "light"` in JSON) to flip untouched defaults back to the cream palette (`#F5F0E8` ground, `#141414` ink).

| preset | what | key params |
|---|---|---|
| `title_reveal` | Kinetic 3D title. One object per glyph flips/rises/drops on a stagger, red rule wipes in, subtitle rises | `text` (`\n` = new line), `subtitle`, `look`, `color`, `bg`, `style` flip/rise/drop, `stagger`, `exit` |
| `logo_spin` | Imports any `.svg` into extruded 3D curves on an optional dark squircle app tile, spins in and settles with a 3D wordmark | `svg`, `title`, `subtitle`, `look`, `color`, `tile`, `use_svg_colors`, `extrude`, `turns` |
| `phone_mock` | Rounded 3D phone (`device="phone"`) or open laptop (`device="laptop"`) playing a real MP4/PNG screen recording with cover-cropped UVs | `screen`, `device` phone/laptop, `headline`, `caption`, `entrance` tilt_up/spin_in/float, `look` |
| `stat_counter` | Giant 3D number counting from `start_val` to `end_val` (commas, prefix/suffix) + optional rising 3D bar chart | `start_val`, `end_val`, `decimals`, `commas`, `prefix`, `suffix`, `kicker`, `label`, `bars`, `look` |
| `iso_diagram` | True isometric system diagram: blocks rise, wires draw on, packets loop the wires | `title`, `nodes` [{id,label,row,col,accent}], `edges`, `look`, `bg`, `block`, `ink`, `accent`, `spacing` |
| `turntable` | Hero object spinning on a dark seamless studio cove with dual rim lights + optional wall title (`quality="fast"` <1 min; `"hero"` full GI) | `object` bottle/rounded_box/sphere/torus/model, `model` path, `quality` fast/hero, `look`, `color`, `accent`, `finish`, `text`, `turns` |

All three take `duration` (seconds) and `camera_move` + `camera_amount`.
Perspective presets: `static push pull orbit crane drift`. Iso: `static push drift`.

## Decisions baked into the code (and why)

- **Brand colour is exact, not lit.** Type and diagram faces use an unlit "four tone" material
  (`rr3d.mat_faces`): the face pointing at camera gets the exact hex, sides get darker shades of it.
  The background is a world shader that shows the camera `bg` exactly and lights objects separately
  (`world_split`). View transform is `Standard` so a hex in is the same hex out. AgX/Filmic would
  desaturate `#E5303B` toward pink. Only the turntable product is truly lit.
- **Default red is `#E5303B`** (as briefed for this tool). CLAUDE.md's Type red is `#F0313D` and the
  light-ground accent `#CF2029`. On a cream ground, small red type should use `#CF2029`.
- **Easing is baked per frame** (`rr3d.tween`, `rr3d.key_curve`) with named curves (`outBack`,
  `outExpo`, `inOutCubic` ...). Blender 5 replaced `action.fcurves` with layered Actions, and baking
  sidesteps handle maths entirely. Keys are set to LINEAR afterwards.
- **Per-glyph animation** needs one object per letter, which Blender does not give you.
  `rr3d.text_glyphs` meshes the string once, **welds coincident vertices** (Blender leaves a letter's
  caps and sides unwelded; without the weld every letter split into 3 pieces that animated
  separately), finds islands, and joins dots/accents/`:` onto their letter (stacked in height,
  shared columns). Kerning is kept because positions come from the real laid-out string.
- **Plus Jakarta Sans only.** Blender reads a variable font at its default weight (Regular), so
  `fonts/` holds static Medium and ExtraBold instances cut from the house variable font with
  fontTools. OFL, safe to ship in a kit.
- **Safe zone is designed in.** `iso_diagram` frames itself into `SAFE_CENTRED` (x 193 to 887,
  y 250 to 1500, clear of the like/comment rail) with `rr3d.fit_ortho`. `title_reveal` caps line
  width so a full push stays inside x 887. The turntable is framed by hand; orbit swings the wall
  title by parallax, so keep `camera_amount <= 0.25` with `orbit` and text. Always run
  `contact_sheet.py --guides` before handing a shot on.
- **Frames then encode.** Blender writes PNGs, ffmpeg encodes. A crash loses nothing, and the encode
  settings match the rest of the house pipeline.

## Where AI is needed and where it is not

| step | who | notes |
|---|---|---|
| Script / VO line → which shots are 3D | CEO (AI) | picks shots worth 3D; most beats stay Remotion |
| Fill `storyboard.md` for shots an existing preset covers | Sonnet, or a human | choosing a preset + writing params JSON; no 3D knowledge needed |
| Render, encode, contact sheet | **script, no AI** | `render.py --storyboard`, `contact_sheet.py` |
| Re-render with tweaks (colour, words, timing, camera) | **script, no AI** | edit the JSON, run again |
| A look no preset covers (`preset: NEW`) | Opus, once | write a new preset (below); after that it is a script |
| Judging a new preset's first render | AI + Manvendra | look at the guided contact sheet; adjust; lock |

## Adding a preset

1. Copy the closest preset in `presets/` to `presets/<name>.py`.
2. Keep the contract:
   - a top-level `PARAMS = {...}` dict literal (render.py reads it without Blender, so plain literals
     only: strings, numbers, bools, lists, dicts, with a comment per key);
   - `def build(p):` that starts with `s = R.reset(p)` and returns the scene;
   - must include `duration` and, if there is a camera, `camera_move` / `camera_amount`;
   - make a camera with `R.camera(...)` (it sets `scene.camera`).
3. Use `rr3d` for colour (`hex_rgb`, `shade`), materials (`mat_faces` for exact brand colour,
   `mat_principled` for lit objects, `mat_emit` for lines/labels), motion (`tween` with a named
   ease), type (`text`, `text_glyphs`) and framing (`camera_move`, `fit_ortho`, `SAFE`).
   Name objects `GEO-`, `CTL-`, `LGT-`, `CAM-`, `MAT-` (blender-pro-workflow convention).
4. Iterate on stills: `render.py <name> --still <frame> --out /tmp/x.png`. Check a mid-animation
   frame and the last frame with the safe-zone guides.
5. Render a 3 to 5 s test into `tests/<name>-test.mp4`, rebuild both contact sheets, and add the
   preset's params to the cheat sheet at the bottom of `storyboard.md` and to the table above.

## Traps

- EEVEE in Blender 5.x is `BLENDER_EEVEE` (the `_NEXT` name is gone). `use_gtao`, `use_bloom`,
  `use_ssr` no longer exist; use `use_raytracing` / `use_fast_gi`. Glow means compositor Glare.
- Writing a JSON param with a newline from the shell: inside the JSON it must be `\n`, not a real
  newline and not `\\n` (that renders a literal backslash).
- This machine's ffmpeg has no `drawtext` (no freetype), so contact sheets are unlabelled; rows are in
  the order the clips were given and the script prints the legend.
- Ortho title text in `iso_diagram` is parented to the camera and re-scaled every frame so it stays
  pinned in screen space during a push. Anything else screen-pinned must do the same.

## Next presets worth adding

Exploded hardware/stack layer peel (`stack_explode`), 3D code card with highlighted line callout, and particle/node cluster morph.
