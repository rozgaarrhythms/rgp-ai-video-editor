# Copy cat inside RR (Rozgaar Rhythms)

Read this before using the skill in `RR | Video work` or anything built from the RR Video System. RR's `CLAUDE.md` wins wherever it and this skill disagree; this page says where they meet.

## The one real conflict: effect density

Copy cat puts 4 to 8 layers on every frame and fires RGB hits, shakes, flashes and recursive zooms every few frames. RR's locked Types do not allow that:

- **Type 1 / 1.2**: most glitch and impact effects are "once per reel at most, and only on a spoken accent" or "a spike only" in `Knowledge/fx-registry.json`, and none of them go on the speaker plate.
- **Type 2 (Yap)**: hard cuts only, no effects at all. Copy cat never applies to a Type 2.
- **Type 3**: the board is static; effects live only inside the supplied clip.

So, when the user asks for copy cat on an RR video:

1. **Ask which way, once**: (a) a **new Type** with copy cat's grammar as its house rules (the user names the number; then add its plate to `Video-Architecture.html` and its permissions to `tools/fx/data_*.py`, never to the HTML), or (b) a **copy cat section inside an existing Type**, where the energy stays in the places that Type already allows.
2. Never loosen a locked Type's rules silently. If an edit needs a banned effect, say which rule it breaks and let the user decide.

Where copy cat fits an existing Type without breaking anything:

- **The cold open**: the first 1 to 2 s before the first spoken word (CRT on, glint, a burst run into the title).
- **The animation layer of a Type 1**, above the speaker, never on the speaker plate.
- **Scene changes** between beats (paper tear, liquid peel, flash), within the per-reel limits.
- **B-roll and product inserts** that cut away from the speaker entirely.

Do not cut the speaker in 2-frame bursts and do not flash captions: a caption must be on screen long enough to read.

## RR rules that always apply

- **Font**: Plus Jakarta Sans for every piece of type (the kit's `Display` family already is). Locked caption styles keep theirs. Use the reel template's `BRAND.fonts.house` when building inside `Reels/rr-reel-template`.
- **Colours**: red `#F0313D`, dark `#0D0D0D`, cream `#F5F0E8`. Set `Grade`, `LogoPaper bg`, `BrandStrip` and the paper colour from these, not from The eyewear edit's navy and teal.
- **Instagram safe zone**: text, graphics and the face inside **x 80 to 1000, y 250 to 1500**, nothing right of x 887 below y 860. The kit's `HUD` edge text and `Tag` sit at the edges; move them inside before an RR render (HUD top row to y 260 or more, side text inside x 80 to 1000).
- **Music and ending**: every video uses `bg-music.mp3` and ends on the RR end screen (`RREndScreenVertical`, 108 frames, appended after the last beat). So the copy cat logo ending (`LogoPaper`) is replaced by, or runs straight into, the RR end screen.
- **Names and tracking**: export as `NNN-slug-V<n>.mp4` at the folder root and run `python3 tools/tracker/tracker.py sync` after any render not made by `reel.py mux`.
- **Thumbnail prompt and caption** for every video, as in RR's `CLAUDE.md`.
- **Effects by ID**: the user picks effects by registry ID (`RGP: apply FX-GDD-01 @ 00:04.2`). Use the table below to answer in IDs.

## Kit effect to RR registry ID

| Kit (`fx.tsx`) | RR registry |
|---|---|
| `HitRGB`, `RGB` | `FX-GDD-01` RGB Split, `TR-GD-01` RGB Split Glitch |
| `CRTOn` | `FX-GDD-04` CRT |
| `NoSignal` | `TR-GD-04` Signal Loss, `FX-GDD-05` Bad Signal |
| `Scanlines` | `FX-GDD-03` Scanlines, `FX-FAT-12` VHS |
| `Shake` | `FX-CM-02` Impact Shake, `TR-WCM-04` Camera Shake Cut |
| `Drift` | `FX-CM-01` Handheld Shake |
| Macro punch (scale 1.28 to 1) | `FX-CM-03` Zoom Punch, `TR-ZS-01` Zoom In (punch) |
| `ZoomBlur` | `FX-BF-03` Radial / Zoom Blur, `TR-ZS-04` Zoom Blur Transition |
| `Recursive` | `TR-ZS-07` Recursive Zoom |
| `Flash`, `CutFlash` | `TR-LO-01` Flash, `FX-LG-14` Shutter Flash, `FX-AR-01` Beat Flash |
| `LightLeak` | `TR-LO-02` / `FX-LG-04` Light Leak |
| `Glow`, `NeonIcon` | `FX-LG-01` Glow / Bloom, `FX-LG-11` Neon Glow |
| `LiquidPeel` | `TR-DW-07` Liquid Melt, `FX-DW-10` Displacement Map |
| `PaperTear` | `TR-GD-02` Digital Tear is the nearest, but the paper rip itself has no registry entry yet |
| `PaperCutouts`, `Collage`, `BrandStrip` | `FX-OP-08` Paper Texture covers the texture only; the cut-paper pieces are new |
| `Type`, `HUD` | `FX-TK-02` Typewriter |
| `WordSlam` | `FX-TK-05` Text Shake / `FX-TK-06` Text Glitch are the nearest |
| `Grain` | `FX-FAT-01` Film Grain |
| `Grade` vignette | `FX-FAT-05` Vignette |
| Rack focus open | `FX-BF-12` Rack Focus |
| Match-cut runs | `TR-EC-02` / `TR-EC-03` Match Cut |
| Ramped `map` | `FX-TM-03` / `TR-ST-01` Speed Ramp; frozen `map` is `FX-TM-01` Freeze Frame |
| `Bracket`, `LogoPaper`, `Invert` | No entry yet |

The rows marked "no entry" or "nearest" are effects RR does not have yet. If the user adopts one, add it to `tools/fx/data_effects.py` or `data_transitions.py` and rebuild with `python3 tools/fx/build.py`, so the registry and the effect library page stay in step.
