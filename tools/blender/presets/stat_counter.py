"""Preset: 3D animated stat counter + optional rising 3D bar chart.

Counts a giant extruded 3D number from `start_val` to `end_val` with eased
pacing (commas, prefix, suffix like "116x" or "3,320"), an eyebrow kicker above,
a label below, and an optional row of 3D extruded bars that rise in sync, with
the final hero bar highlighted in RR red.
"""
import math

import bpy

import rr3d as R

PARAMS = {
    "start_val": 0,
    "end_val": 3320,
    "decimals": 0,
    "commas": True,
    "prefix": "",
    "suffix": "",
    "kicker": "GITHUB IN 48 HOURS",     # small accent line above; "" for none
    "label": "OPEN SOURCE STARS",       # bold subtitle under the counter
    "bars": [0.18, 0.32, 0.48, 0.71, 1.0],  # [] for counter only
    "look": "dark",                     # dark (#0D0D0D) | light (#F5F0E8)
    "bg": "#0D0D0D",
    "number_color": "#F5F0E8",          # counter face (flips to #141414 when look="light")
    "color": "#E5303B",                 # accent bar + kicker + underline
    "ink": "#F5F0E8",                   # label colour
    "bar_color": "#262632",             # non-accent bars (flips to #DFDAD0 when look="light")
    "duration": 4.0,
    "camera_move": "push",              # static | push | pull | orbit | crane | drift
    "camera_amount": 0.85,
}

CAM = {"dist": 10.8, "elev": 4.5, "azim": 0.0, "lens": 52}


def _fmt(val, decimals, commas, prefix, suffix):
    if int(decimals) > 0:
        s = f"{val:,.{int(decimals)}f}" if commas else f"{val:.{int(decimals)}f}"
    else:
        iv = int(round(val))
        s = f"{iv:,}" if commas else str(iv)
    return f"{prefix}{s}{suffix}"


def _standing_text(body, mat, size, weight="extrabold", extrude=0.07, bevel=0.008, name="NUM"):
    o = R.text(body, size=size, weight=weight, extrude=extrude, bevel=bevel, align="CENTER", name=name)
    o.rotation_euler = (math.radians(90), 0, 0)
    return R.assign(o, mat)


def build(p):
    is_light = str(p.get("look", "dark")).lower() == "light"
    if is_light:
        if p.get("number_color") == "#F5F0E8":
            p = {**p, "number_color": "#141414"}
        if p.get("bar_color") == "#262632":
            p = {**p, "bar_color": "#DFDAD0"}
    p = R.resolve_look(p, {"bg": "#0D0D0D", "ink": "#F5F0E8"})

    s = R.reset(p)
    s.render.use_motion_blur = False
    R.world_split(p["bg"])
    fps = int(p.get("fps", 30))
    end = s.frame_end

    num_mat = R.mat_faces("MAT-num", R.shade(p["number_color"], 0.75), R.shade(p["number_color"], 0.58),
                          R.shade(p["number_color"], 0.45), front=R.hex_rgb(p["number_color"]))
    acc_mat = R.mat_faces("MAT-acc", R.shade(p["color"], 0.65), R.shade(p["color"], 0.5),
                          R.shade(p["color"], 0.38), front=R.hex_rgb(p["color"]))
    ink_mat = R.mat_faces("MAT-ink", R.shade(p["ink"], 0.78), R.shade(p["ink"], 0.6),
                          R.shade(p["ink"], 0.48), front=R.hex_rgb(p["ink"]))
    bar_mat = R.mat_faces("MAT-bar", R.shade(p["bar_color"], 1.15 if not is_light else 0.95),
                          R.hex_rgb(p["bar_color"]), R.shade(p["bar_color"], 0.75), front=R.hex_rgb(p["bar_color"]))

    has_bars = bool(p.get("bars"))
    num_z = 0.42 if has_bars else -0.08

    # Measure final string width so counter never overflows IG safe zone x 193..887
    final_str = _fmt(float(p["end_val"]), p["decimals"], p["commas"], p["prefix"], p["suffix"])
    probe = _standing_text(final_str, num_mat, size=1.0, extrude=0.08, bevel=0.01, name="PROBE")
    lo_p, hi_p = R.measure(probe)
    raw_w = max(1e-4, hi_p.x - lo_p.x)
    bpy.data.objects.remove(probe)
    num_size = min(1.02, 1.92 / raw_w)

    # Pre-group consecutive frames that display the same formatted text -> deterministic, fast, persistent_data-safe
    count_end = max(2, round(float(p["duration"]) * 0.68 * fps))
    v0, v1 = float(p["start_val"]), float(p["end_val"])
    frame_strings = []
    for f in range(1, end + 1):
        # Step on twos during fast roll for crisp mechanical counter readability, exact at f=1 and f>=count_end
        fs = f if (f == 1 or f >= count_end) else (f - ((f - 1) % 2))
        t = R.ease("outExpo", (fs - 1) / max(1, count_end - 1)) if fs < count_end else 1.0
        val = v0 + (v1 - v0) * t
        frame_strings.append(_fmt(val, p["decimals"], p["commas"], p["prefix"], p["suffix"]))

    runs = []
    for f_idx, txt in enumerate(frame_strings, start=1):
        if runs and runs[-1][0] == txt:
            runs[-1][2] = f_idx
        else:
            runs.append([txt, f_idx, f_idx])

    counter_rig = R.empty("CTL-counter", (0, 0, num_z))
    R.tween(counter_rig, "scale", 1, round(0.35 * fps), (0.7, 0.7, 0.7), (1.0, 1.0, 1.0), "outBack")
    # Subtle impact pop when counter lands on final value
    R.key_curve(
        counter_rig,
        "location",
        range(max(1, count_end - 2), min(end, count_end + 8) + 1),
        lambda f: (0, 0, num_z + (0.06 * math.sin(math.pi * (f - count_end + 1) / 7) if count_end <= f <= count_end + 6 else 0.0)),
    )

    for r_i, (txt, fa, fb) in enumerate(runs):
        ob = _standing_text(txt, num_mat, size=num_size, extrude=0.09 * num_size, bevel=0.01 * num_size, name=f"GEO-num-{r_i:02d}")
        ob.parent = counter_rig
        ob.location = (0, 0, 0)
        key_frames = sorted({1, max(1, fa - 1), fa, fb, min(end, fb + 1), end})
        R.key_curve(ob, "scale", key_frames, lambda f, a=fa, b=fb: (1.0, 1.0, 1.0) if a <= f <= b else (0.0, 0.0, 0.0))

    if p["kicker"]:
        kg = R.text_glyphs(p["kicker"], acc_mat, size=1.0, weight="extrabold", extrude=0.025, bevel=0.0, name="KICK")
        kw = max(R.measure(o)[1].x for o in kg) - min(R.measure(o)[0].x for o in kg)
        ksize = min(0.24, 2.0 / max(1e-5, kw))
        kz = num_z + 0.78 * num_size + 0.24
        for i, o in enumerate(kg):
            x = o.location.x * ksize
            o.scale = (ksize,) * 3
            a = 1 + round(i * 0.015 * fps)
            R.tween(o, "location", a, a + round(0.35 * fps), (x, 0, kz + 0.2), (x, 0, kz), "outExpo")

    # Accent rule + label under the counter
    rule_w = min(2.15, max(1.2, raw_w * num_size * 0.92))
    bpy.ops.mesh.primitive_cube_add(size=1)
    rule = bpy.context.active_object
    rule.name = "GEO-rule"
    rule.data.transform(__import__("mathutils").Matrix.Translation((0.5, 0, 0.5)))
    rule.location = (-rule_w / 2, 0, num_z - 0.16)
    R.assign(rule, acc_mat)
    R.tween(rule, "scale", round(0.15 * fps), round(0.65 * fps), (0.001, 0.06, 0.045), (rule_w, 0.06, 0.045), "outExpo")

    if p["label"]:
        lg = R.text_glyphs(p["label"], ink_mat, size=1.0, weight="extrabold", extrude=0.035, bevel=0.004, name="LAB")
        lw = max(R.measure(o)[1].x for o in lg) - min(R.measure(o)[0].x for o in lg)
        lsize = min(0.28, 1.85 / max(1e-5, lw))
        lz = num_z - 0.48
        la = round(0.22 * fps)
        for i, o in enumerate(lg):
            x = o.location.x * lsize
            o.scale = (lsize,) * 3
            b = la + round(i * 0.015 * fps)
            R.tween(o, "location", b, b + round(0.4 * fps), (x, 0, lz - 0.22), (x, 0, lz), "outExpo")
            R.tween(o, "scale", max(1, b - 1), b, (0, 0, 0), (lsize,) * 3, "linear")

    if has_bars:
        vals = [float(v) for v in p["bars"]]
        vmax = max(1e-6, max(vals))
        n_bars = len(vals)
        total_w = min(1.85, 0.38 * n_bars)
        gap = 0.09
        bw = (total_w - gap * (n_bars - 1)) / max(1, n_bars)
        max_h = 0.95
        base_bar_z = -1.72
        for bi, val in enumerate(vals):
            bh = max(0.08, (val / vmax) * max_h)
            bx = -total_w / 2 + bw / 2 + bi * (bw + gap)
            bpy.ops.mesh.primitive_cube_add(size=1)
            bar = bpy.context.active_object
            bar.name = f"GEO-bar-{bi:02d}"
            bar.data.transform(__import__("mathutils").Matrix.Translation((0, 0, 0.5)))
            bar.location = (bx, 0.08, base_bar_z)
            bev = bar.modifiers.new("bevel", "BEVEL")
            bev.width, bev.segments = 0.018, 4
            is_peak = bi == n_bars - 1
            R.assign(bar, acc_mat if is_peak else bar_mat)
            bs = round((0.18 + bi * 0.08) * fps)
            be = bs + round(0.55 * fps)
            R.tween(bar, "scale", bs, be, (bw, 0.22, 0.001), (bw, 0.22, bh), "outBack")

    cam = R.camera(lens=CAM["lens"])
    R.camera_move(cam, (0, 0, -0.45), p, CAM)
    return s
