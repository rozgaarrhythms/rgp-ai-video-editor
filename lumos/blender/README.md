# Blender product rig

`shots.py` renders four camera moves around a product: `hook`, `orbit`, `explode` and `payoff`. It also writes `anchors.json`, the screen position of each part in every frame, so Remotion can pin callouts to the moving model.

The lamp model is not included. To use the rig, put your own model module beside it as `lamp_bat.py` with:

| Name | What it must give |
|---|---|
| `COL` | dict of hex colours. Needs at least `"led"` |
| `LED_Z` | height of the light inside the product, in metres |
| `hex_lin(hex)` | hex colour to a linear RGBA tuple |
| `mat_pla(name, color, rough=, layer_bump=)` | returns a Blender material |
| `build(led_strength=0.0)` | builds the product and returns `(parts, materials)`. `parts` maps a name to its object and must include `"core"`, the part that glows |
| `anchors(parts)` | makes an empty named `ANC-<name>` on each part you want to label, and returns them |

The `explode` shot moves named parts, so adjust its part names and offsets to your model. Then:

```bash
blender -b --python lumos/blender/shots.py -- --shot orbit --out renders/orbit --still 40 --scale 50
```

For simpler shots that need no model code, use the presets in `tools/blender/`.
