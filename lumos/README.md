# Lumos templates

Templates made for Lumos, a 3D-printed lamp brand. Two kinds: small-business storytelling and product motion. Open `Video-Architecture.html` in this folder for the look and the rules of the story formats.

| Template | Folder | Render |
|---|---|---|
| Daily Tidbit + Meme Sounds, 9:16 | `motion/` | `npx remotion render OrderDiaries002 out/tidbit.mp4` |
| Meme Sound + Meme Video, 9:16 | spec only, in `Video-Architecture.html` | not built yet |
| Product Launch Film, 16:9 | `motion/` | `npx remotion render LaunchFilm out/launch.mp4` |
| Product Motion, 9:16 | `motion/` | `npx remotion render BatShadowLampV2 out/product.mp4` |
| Gold Aurora Spokesperson, 9:16 | `styles/01-gold-aurora-spokesperson/` | see its `STYLE.md` |
| Remix, 9:16 | `remix/` | `python3 lumos/remix/remix.py SRC_DIR OUT_DIR --music MUSIC_DIR` |
| Blender product rig, 9:16 | `blender/` | see `blender/README.md` |

Preview with placeholders, from the repo root:

```bash
python3 tools/placeholders.py clips v2 od002 --project lumos/motion
python3 tools/placeholders.py all --project "lumos/styles/01-gold-aurora-spokesperson/project"
```

## Daily Tidbit: how it is put together

1. Record one voice file per line into `motion/public/od002/vo/1.wav`, `2.wav` and so on. Put the clips in `motion/public/od002/`.
2. Edit the script, shots and sound cues in `motion/od002/build_timeline.py`, then run it. It writes `motion/src/data/od002.json`.
3. Render. The voice pauses where a sound should land, and the music ducks under both.

`BatShadowLamp` (without V2) plays frames rendered by the Blender rig, so it needs those first.

## Meme sounds

`sfx-library/core.json` tags each sound by story moment (payment, fail, deadpan, realise and so on), with its source page. **The audio files are not included**, because they are not mine to relicense. Use sounds you have the rights to.
