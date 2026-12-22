# 3D Storyboard: <video id and title>

Copy this file next to the video (`Main Files- RR/<NNN-slug>/3d/storyboard.md`), fill one
`## Shot` block per 3D shot, then render every shot with one command:

```bash
python3 tools/blender/render.py --storyboard "<path>/storyboard.md" --outdir "<path>/3d/"
```

Each shot lands as `shot-<id>.mp4` (silent, 1080x1920, 30 fps) plus `shot-<id>.mp4.params.json`,
the exact settings it was rendered with. The edit (Remotion / reel.py) places the shots, adds
voice, `bg-music.mp3` and the RR end screen. These are shots, not finished videos.

Rules for whoever fills this in:

- `preset:` must be a file in `tools/blender/presets/` (`python3 tools/blender/render.py --list`).
- `params` holds ONLY what changes from the preset's PARAMS. Leave a key out to keep the default.
- `duration:` in seconds; it overrides `params.duration`. Keep a shot 2 to 6 s.
- `vo:` is the line he says over this shot. It is not rendered; it is how the edit lines shots up.
- All type is Plus Jakarta Sans (the presets enforce it). Red is `#E5303B` unless the shot is on a
  light ground and needs `#CF2029` for contrast on small type.
- If no preset fits the shot, write `preset: NEW` and describe it under `notes:`. That shot needs
  an AI pass to become a new preset (see `Knowledge/blender-motion-pipeline.md`).
- A shot that opens the reel cannot start on an empty frame (frame 0 is the feed thumbnail).
  Open on a Remotion hook card, or let the edit start the shot at its settled frame.

---

## Shot 01

- **preset:** <title_reveal | logo_spin | phone_mock | stat_counter | iso_diagram | turntable>
- **duration:** <seconds>
- **vo:** <the spoken line>
- **notes:** <optional: intent, what it must not look like>

```json
{
}
```

## Shot 02

- **preset:** <preset>
- **duration:** <seconds>
- **vo:** <the spoken line>
- **notes:** <optional>

```json
{
}
```

---

## Param cheat sheet

All presets default to `look: "dark"` (`#0D0D0D` ground, `#F5F0E8` ink, `#E5303B` accent). Pass `"look": "light"` for the cream palette (`#F5F0E8` ground, `#141414` ink).

**title_reveal**: `text` (\n for lines), `subtitle`, `look`, `color`, `bg`, `subtitle_color`, `style`
flip|rise|drop, `stagger`, `letter_time`, `start`, `underline`, `depth`, `exit`,
`camera_move` static|push|pull|orbit|crane|drift, `camera_amount`.

**logo_spin**: `svg` (path to .svg), `title`, `subtitle`, `look`, `color`, `ink`, `tile` (bool),
`tile_color`, `use_svg_colors` (bool), `extrude`, `turns`, `camera_move`, `camera_amount`.

**phone_mock**: `screen` (path to .mp4/.mov/.png/.jpg), `device` phone|laptop, `headline`, `caption`,
`entrance` tilt_up|spin_in|float, `look`, `body_color`, `frame_color`, `ink`, `accent`,
`camera_move`, `camera_amount`.

**stat_counter**: `start_val`, `end_val`, `decimals`, `commas` (bool), `prefix`, `suffix`, `kicker`,
`label`, `bars` (array of numbers, `[]` for counter only), `look`, `number_color`, `color`, `ink`,
`bar_color`, `camera_move`, `camera_amount`.

**turntable**: `object` bottle|rounded_box|sphere|torus|model, `model` (path to .glb/.obj/.fbx/.stl),
`quality` fast|hero, `look`, `color`, `accent`, `finish` gloss|satin|matte|metal, `sweep`, `text`,
`text_color`, `turns`, `pedestal`, `dof`, `camera_move`, `camera_amount` (orbit with wall text: keep <= 0.25).

**iso_diagram**: `title`, `nodes` [{id, label, row, col, accent?, w?, d?, h?}], `edges` [[from, to]],
`look`, `bg`, `block`, `ink`, `accent`, `grid`, `stagger`, `camera_move` static|push|drift, `camera_amount`.
Rows run down the screen from 0; cols run -1 (left) to 1 (right). Keep labels under ~12 characters.

Every preset also takes `fps`, `samples` (EEVEE, default 32), `width`, `height`.
