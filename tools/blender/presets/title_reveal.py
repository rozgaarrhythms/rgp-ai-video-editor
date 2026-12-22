"""Preset: kinetic 3D title reveal.

Extruded Plus Jakarta Sans ExtraBold, one object per glyph, each glyph flips
up off its baseline on a stagger, a red rule wipes in under the last line,
then the subtitle rises. The glyph face is exact brand red whatever the
camera does (unlit face material, darker sides give the depth).
"""
import math

import bpy

import rr3d as R

PARAMS = {
    "text": "MOTION\nIN 3D",       # \n splits lines
    "subtitle": "One prompt, one preset",
    "look": "dark",                # dark (#0D0D0D) | light (#F5F0E8)
    "color": "#E5303B",            # glyph face
    "bg": "#0D0D0D",               # dark ground default; flips to #F5F0E8 when look="light"
    "subtitle_color": "#F5F0E8",   # white ink on dark; flips to #141414 when look="light"
    "duration": 4.0,               # seconds
    "style": "flip",               # flip | rise | drop
    "stagger": 0.045,              # seconds between glyphs
    "letter_time": 0.55,           # seconds each glyph takes
    "start": 0.15,                 # seconds before the first glyph moves
    "underline": True,
    "depth": 0.16,                 # extrusion, in units of glyph height
    "camera_move": "push",         # static | push | pull | orbit | crane | drift
    "camera_amount": 1.0,
    "exit": False,                 # glyphs drop away over the last 0.5 s
}

LINE_GAP = 1.08          # line pitch, in glyph heights
MAX_W = 2.1              # metres; ~580 px at rest, <= 690 px after a full push (clears x 887)
CAM = {"dist": 10.0, "elev": 5.0, "azim": -9.0, "lens": 50}


def build(p):
    p = R.resolve_look(p, {"bg": "#0D0D0D", "subtitle_color": "#F5F0E8"})
    s = R.reset(p)
    R.world_split(p["bg"])
    red = p["color"]
    glyph_mat = R.mat_faces("MAT-glyph", R.shade(red, 0.62), R.shade(red, 0.48),
                            R.shade(red, 0.36), front=R.hex_rgb(red))
    ink_mat = R.mat_faces("MAT-ink", R.shade(p["subtitle_color"], 0.8),
                          R.shade(p["subtitle_color"], 0.6), R.shade(p["subtitle_color"], 0.5),
                          front=R.hex_rgb(p["subtitle_color"]))

    lines = [l for l in p["text"].split("\n") if l.strip()]
    built = []
    for li, line in enumerate(lines):
        g = R.text_glyphs(line, glyph_mat, size=1.0, extrude=p["depth"] / 2, bevel=0.012, name=f"GLY-{li}")
        x0 = min(R.measure(o)[0].x for o in g)
        x1 = max(R.measure(o)[1].x for o in g)
        built.append((g, x1 - x0))
    size = min(1.15, MAX_W / max(w for _, w in built))

    # stack lines; the block's vertical centre sits on the camera target
    pitch = LINE_GAP * 0.74 * size          # cap height of Jakarta ~0.74 em
    total = pitch * (len(lines) - 1) + 0.74 * size
    sub_h = 0.2 * size if p["subtitle"] else 0
    top = (total + sub_h * 1.9) / 2
    fps = int(p.get("fps", 30))
    f0 = R.sec(p, p["start"])
    step = p["stagger"] * fps
    dur = max(2, round(p["letter_time"] * fps))
    order = 0
    last_base = 0
    for li, (glyphs, _) in enumerate(built):
        base_z = top - 0.74 * size - li * pitch
        last_base = base_z
        for o in glyphs:
            o.location = (o.location.x * size, 0, base_z)
            o.scale = (size, size, size)
            fs = round(f0 + order * step)
            fe = fs + dur
            if p["style"] == "flip":
                R.tween(o, "rotation_euler", fs, fe, (math.radians(-100), 0, 0), (0, 0, 0), "outBack")
            elif p["style"] == "rise":
                R.tween(o, "location", fs, fe, (o.location.x, 0, base_z - 0.9 * size), (o.location.x, 0, base_z), "outExpo")
                R.tween(o, "rotation_euler", fs, fe, (math.radians(-35), 0, 0), (0, 0, 0), "outCubic")
            elif p["style"] == "drop":
                R.tween(o, "location", fs, fe, (o.location.x, -1.5, base_z + 2.4 * size), (o.location.x, 0, base_z), "outBack")
            else:
                raise ValueError(f"unknown style {p['style']}")
            if p["style"] != "rise":
                R.tween(o, "scale", fs - 1, fs, (0, 0, 0), (size,) * 3, "linear")
            if p["exit"]:
                ex = s.frame_end - round(0.5 * fps) + round(order * step * 0.4)
                R.tween(o, "location", ex, ex + round(0.35 * fps), tuple(o.location), (o.location.x, 0, base_z - 3), "outCubic")
            order += 1

    t_after = f0 + order * step + dur * 0.6
    width = max(w for _, w in built) * size
    if p["underline"]:
        bpy.ops.mesh.primitive_cube_add(size=1)
        bar = bpy.context.active_object
        bar.name = "GEO-underline"
        bar.data.transform(__import__("mathutils").Matrix.Translation((0.5, 0, 0.5)))
        bar.location = (-width / 2, 0, last_base - 0.16 * size)
        R.assign(bar, glyph_mat)
        full = (width, p["depth"] * size * 0.6, 0.075 * size)
        R.tween(bar, "scale", round(t_after), round(t_after + 0.5 * fps), (0.001, full[1], full[2]), full, "outExpo")

    if p["subtitle"]:
        sub = R.text_glyphs(p["subtitle"], ink_mat, size=1.0, weight="medium", extrude=0.03, bevel=0.0, name="SUB")
        sw = max(R.measure(o)[1].x for o in sub) - min(R.measure(o)[0].x for o in sub)
        ssize = min(0.2 * size / 0.74 * 1.0, width / sw)
        sz = last_base - 0.16 * size - 0.5 * size
        fs = round(t_after + 0.15 * fps)
        for i, o in enumerate(sub):
            x = o.location.x * ssize
            o.scale = (ssize,) * 3
            a = fs + round(i * 0.012 * fps)
            R.tween(o, "location", a, a + round(0.45 * fps), (x, 0, sz - 0.25), (x, 0, sz), "outExpo")
            R.tween(o, "scale", a - 1, a, (0, 0, 0), (ssize,) * 3, "linear")

    cam = R.camera(lens=CAM["lens"])
    # content centre sits at z=0; aim ~0.55 m low so the block lands on the
    # safe box centre (y ~875 px), not the frame centre
    R.camera_move(cam, (0, 0, -0.55), p, CAM)
    return s
