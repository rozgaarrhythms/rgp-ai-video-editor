"""Preset: extruded 3D SVG logo spin + wordmark reveal.

Imports any SVG into Blender curves, extrudes and bevels it in 3D, places it on
an optional dark app-icon tile, spins it in on an ease and settles facing the
camera, with an optional 3D wordmark and subtitle underneath.
"""
import math
import os

import bpy
from mathutils import Vector

import rr3d as R

PARAMS = {
    "svg": "assets/rr-mark.svg",   # path to .svg (relative to tools/blender/ or absolute)
    "title": "FAST ANYTHING",      # wordmark below the mark; "" for none
    "subtitle": "5,665 STARS · MIT",
    "look": "dark",                # dark (#0D0D0D) | light (#F5F0E8)
    "bg": "#0D0D0D",
    "color": "#E5303B",            # mark colour (when use_svg_colors=False)
    "ink": "#F5F0E8",              # wordmark colour
    "tile": True,                  # sleek 3D squircle tile behind the mark
    "tile_color": "#181820",       # tile body (flips to #FFFFFF when look="light")
    "use_svg_colors": False,       # True keeps multi-colour SVG fills
    "extrude": 0.14,               # 3D extrusion depth of the mark
    "turns": 1.0,                  # spin-in revolutions before settling
    "duration": 4.0,
    "camera_move": "push",         # static | push | pull | orbit | crane | drift
    "camera_amount": 0.85,
}

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CAM = {"dist": 10.8, "elev": 4.0, "azim": 0.0, "lens": 52}


def _resolve_asset(path_str):
    p = os.path.expanduser(path_str)
    if not os.path.isabs(p):
        p = os.path.join(HERE, p)
    if not os.path.exists(p):
        raise FileNotFoundError(f"SVG not found: {p}")
    return p


def _build_tile(color, is_dark):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0.18, 0))
    t = bpy.context.active_object
    t.name = "GEO-logo-tile"
    t.scale = (2.15, 0.24, 2.15)
    bpy.ops.object.transform_apply(scale=True)
    bev = t.modifiers.new("bevel", "BEVEL")
    bev.width, bev.segments = 0.36, 10
    bpy.ops.object.shade_smooth_by_angle()
    edge = "#2A2A36" if is_dark else "#DFDBD2"
    mat = R.mat_faces("MAT-tile", R.hex_rgb(edge), R.hex_rgb(edge), R.shade(color, 0.7), front=R.hex_rgb(color))
    return R.assign(t, mat)


def build(p):
    is_light = str(p.get("look", "dark")).lower() == "light"
    if is_light and p.get("tile_color") == "#181820":
        p = {**p, "tile_color": "#FFFFFF"}
    p = R.resolve_look(p, {"bg": "#0D0D0D", "ink": "#F5F0E8"})
    is_dark = not is_light

    s = R.reset(p)
    R.world_split(p["bg"])
    fps = int(p.get("fps", 30))
    end = s.frame_end

    svg_path = _resolve_asset(p["svg"])
    before = set(bpy.data.objects)
    bpy.ops.import_curve.svg(filepath=svg_path)
    imported = [o for o in bpy.data.objects if o not in before and o.type == "CURVE"]
    if not imported:
        raise RuntimeError(f"No curves imported from {svg_path}")

    # Convert imported curves into extruded meshes standing upright in XZ (facing -Y)
    mark_mat = R.mat_faces("MAT-logo", R.shade(p["color"], 0.65), R.shade(p["color"], 0.5),
                           R.shade(p["color"], 0.38), front=R.hex_rgb(p["color"]))

    # Measure raw XY bounds of imported SVG curves first so extrude scales proportionally
    bpy.context.view_layer.update()
    lo_raw = Vector((min(R.measure(o)[0].x for o in imported), min(R.measure(o)[0].y for o in imported), 0))
    hi_raw = Vector((max(R.measure(o)[1].x for o in imported), max(R.measure(o)[1].y for o in imported), 0))
    span_raw = max(1e-5, max(hi_raw.x - lo_raw.x, hi_raw.y - lo_raw.y))
    target_span = 1.35 if p["tile"] else 1.75
    norm_k = target_span / span_raw

    rig = R.empty("CTL-logo-spin", (0, 0, 0.52))
    cx = (lo_raw.x + hi_raw.x) / 2
    cy = (lo_raw.y + hi_raw.y) / 2

    for idx, co in enumerate(imported):
        co.name = f"GEO-svg-{idx:02d}"
        co.data.dimensions = "2D"
        co.data.fill_mode = "BOTH"
        co.data.extrude = (float(p["extrude"]) * 0.5) / norm_k
        co.data.bevel_depth = 0.012 / norm_k
        co.data.bevel_resolution = 2
        if p["use_svg_colors"] and co.data.materials and co.data.materials[0]:
            col = co.data.materials[0].diffuse_color
            c_rgba = (col[0], col[1], col[2], 1.0)
            m = R.mat_faces(f"MAT-svg-{idx}", tuple(v * 0.65 for v in c_rgba[:3]) + (1.0,),
                            tuple(v * 0.5 for v in c_rgba[:3]) + (1.0,),
                            tuple(v * 0.38 for v in c_rgba[:3]) + (1.0,), front=c_rgba)
            R.assign(co, m)
        else:
            R.assign(co, mark_mat)

        # Stand upright (SVG XY -> world XZ, facing -Y) and centre at rig origin
        holder = R.empty(f"CTL-svg-part-{idx:02d}")
        holder.parent = rig
        holder.rotation_euler = (math.radians(90), 0, 0)
        holder.scale = (norm_k, norm_k, norm_k)
        co.parent = holder
        co.location = (-cx, -cy, (idx * 0.002) / norm_k)

    if p["tile"]:
        tile = _build_tile(p["tile_color"], is_dark)
        tile.parent = rig
        tile.location = (0, 0.16, 0)

    # Spin in on outBack and settle cleanly, with subtle float
    settle_f = max(2, round(min(2.1, float(p["duration"]) * 0.56) * fps))
    start_ang = -2 * math.pi * float(p["turns"]) - math.radians(22)
    R.tween(rig, "scale", 1, round(0.45 * fps), (0.001, 0.001, 0.001), (1.0, 1.0, 1.0), "outBack")
    for f in range(1, end + 1):
        if f <= settle_f:
            e = R.ease("outCubic", (f - 1) / max(1, settle_f - 1))
            rz = start_ang * (1.0 - e)
            rx = math.radians(-18) * (1.0 - e)
        else:
            tail = (f - settle_f) / max(1, end - settle_f)
            rz = math.radians(4.0) * math.sin(tail * math.pi)
            rx = 0.0
        bob = 0.04 * math.sin(2 * math.pi * (f - 1) / max(1, end - 1))
        rig.rotation_euler = (rx, 0, rz)
        rig.location = (0, 0, 0.52 + bob)
        rig.keyframe_insert("rotation_euler", frame=f)
        rig.keyframe_insert("location", frame=f)

    ink_mat = R.mat_faces("MAT-ink", R.shade(p["ink"], 0.78), R.shade(p["ink"], 0.6),
                          R.shade(p["ink"], 0.48), front=R.hex_rgb(p["ink"]))
    acc_mat = R.mat_faces("MAT-sub", R.shade(p["color"], 0.75), R.shade(p["color"], 0.55),
                          R.shade(p["color"], 0.45), front=R.hex_rgb(p["color"]))

    if p["title"]:
        glyphs = R.text_glyphs(p["title"], ink_mat, size=1.0, weight="extrabold", extrude=0.06, bevel=0.008, name="WORD")
        w = max(R.measure(o)[1].x for o in glyphs) - min(R.measure(o)[0].x for o in glyphs)
        tsize = min(0.48, 1.82 / max(1e-5, w))
        tz = -1.08
        t_start = round(0.42 * fps)
        for i, o in enumerate(glyphs):
            x = o.location.x * tsize
            o.scale = (tsize,) * 3
            a = t_start + round(i * 0.025 * fps)
            R.tween(o, "location", a, a + round(0.45 * fps), (x, 0, tz - 0.45), (x, 0, tz), "outExpo")
            R.tween(o, "scale", max(1, a - 1), a, (0, 0, 0), (tsize,) * 3, "linear")

        if p["subtitle"]:
            sub = R.text_glyphs(p["subtitle"], acc_mat, size=1.0, weight="medium", extrude=0.02, bevel=0.0, name="SUB")
            sw = max(R.measure(o)[1].x for o in sub) - min(R.measure(o)[0].x for o in sub)
            ssize = min(0.22, 1.65 / max(1e-5, sw))
            sz = tz - 0.38
            sa = t_start + round(0.28 * fps)
            for i, o in enumerate(sub):
                x = o.location.x * ssize
                o.scale = (ssize,) * 3
                b = sa + round(i * 0.012 * fps)
                R.tween(o, "location", b, b + round(0.4 * fps), (x, 0, sz - 0.22), (x, 0, sz), "outExpo")
                R.tween(o, "scale", max(1, b - 1), b, (0, 0, 0), (ssize,) * 3, "linear")

    cam = R.camera(lens=CAM["lens"])
    R.camera_move(cam, (0, 0, -0.35), p, CAM)
    return s
