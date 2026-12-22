# Bolt Strike

A tuner for the lightning-strike sting: an electric arc travels across frame, hits
the thunderbolt logo, the logo charges, then blows up to **cover the whole screen
and wipes off to the left**, ending clean.

Rebuilt from `assets/reference.mp4`, **without the text**. The strike and charge
beats are measured off that reference (growth curve matched within 4% frame by
frame); the full-screen cover and the right-to-left exit are new, per the brief.

**The logo is vector, not the bitmap.** `assets/logo.png` is only 160&times;160 and
turned to mush when the ending scaled it ~70&times;. It is traced once into two flat
paths (29 vertices each, 99.5% IoU against the source) that stay razor sharp at any
size. Swap `assets/logo.png` and re-run `app/trace_logo.py` to retrace; untick
**Vector (sharp)** on the logo layer to fall back to the raw image.

Timeline: 1920&times;1080 @30fps, **104 frames (3.47s)**.

## Run it

Double-click **`Start Bolt Strike.command`**. It opens the tuner in your browser.

Needs only `python3` and `ffmpeg`. No npm, no node, no account, nothing leaves the
machine. Zip the folder and it works on any Mac.

## The window

| Area | What it does |
|------|--------------|
| **Layers** (left) | Background · Electric arc · Impact burst · Thunderbolt logo · Text. Click to select, click the dot to hide. |
| **Stage** (middle) | Live preview. This canvas *is* the renderer, so what you see is what renders. |
| **Properties** (right) | Every control for the selected layer: X, Y, scale (Z), rotation, opacity, glow, and the per-layer knobs. |
| **Timeline** (bottom) | One lane per property. Keyframes are the amber diamonds. |

## Keyframes

- **`◆` next to a property** — adds a keyframe at the playhead, or removes the one that's there.
- Once a property has any keyframe, **moving its slider writes a keyframe at the playhead** instead of changing a static value. That is the normal NLE behaviour.
- **Click an empty lane** to drop a keyframe at that point. **Drag** a diamond to move it. **Double-click** to delete it.
- Each keyframe carries the **ease that governs the segment leaving it** — pick it under the property (`linear`, `easeIn/Out`, `expoIn/Out`, `backOut`, `hold`).

## Matching the reference

The **Reference** slider next to the transport blends the original clip over your
build as an onion skin. Push it to ~50%, scrub, and any drift shows up immediately.

## Keys

`Space` play/pause · `←` `→` step a frame (`Shift` = 10) · `Home` / `End` jump to the ends.

## Render

Hit **Render**. Frames are drawn at full resolution, handed to ffmpeg, and land in
`projects/<name>/`, auto-versioning `-V1`, `-V2` and so on. The preset that produced
the file is written to `presets/` beside it, so any render is reproducible.

Default output is 1920×1080 @30fps, 64 frames (2.13s) — same framing and timing as
the reference, more pixels. Change W/H/FPS/Frames in the header for anything else.

### Transparent, for Premiere

Tick **Transparent** in the header. That does three things:

1. drops the opaque ground, so the frame carries a real alpha channel,
2. switches the layer preview to a checkerboard so you can see through it,
3. turns the **Background** plate off — the point of an alpha render is to sit over
   your own footage, so the rings would only get in the way. Turn it back on in the
   layer list if you actually want it.

Output becomes **ProRes 4444 `.mov`** (`yuva444p12le`, 12-bit alpha). Drop it straight
onto a track above your footage in Premiere; the alpha is read automatically, no
blend mode and no matte needed.

The glow renders as **partial alpha**, not a hard cutout, so the bloom blends into
whatever is underneath instead of showing a matte edge.

ProRes 4444 is an intermediate codec, so expect roughly 20–25 MB per second. That is
normal and correct for editorial — leave Transparent off if you want a small
deliverable mp4 instead.

## Layers in detail

**Electric arc** — `Travel` is the head position 0→1, and it is the property that is
keyframed to make the strike move. `Jaggedness` is the stable shape, `Crackle` is the
per-frame flicker on top. `Branches` are the forks near the head. `Seed` (in
Properties) re-rolls the shape; same seed always draws the same arc, so renders are
deterministic.

**Impact burst** — `Burst life` is a single 0→1 keyframed ramp that plays the whole
flash, rays and sparks. Keep it keyframed from ~0 to ~1 across the beat you want.

**Thunderbolt logo** — `Scale (Z)` is the growth. `Glow` is the rim bloom, `White-hot`
is the charge flash laid over it.

**Text** — off by default, because the brief was to remove it. Turn it on in the layer
list if you ever want it back; it takes any string, colour, weight and position.

## Files

```
Start Bolt Strike.command   double-click launcher
app/app.py                  local server + ffmpeg encode
app/engine.js               the renderer — preview and final both call drawFrame()
app/ui.js                   layers, keyframes, timeline, transport
app/index.html, tuner.css   the window
assets/                     background.png, logo.png, reference.mp4
presets/                    saved settings, one JSON per render
projects/                   rendered mp4s
```

Swap `assets/background.png` or `assets/logo.png` for different art and everything
else keeps working — the engine only cares about the image, not what's in it.
