"""Preset: hero product / object turntable on a seamless white sweep.

Studio cove (floor curving into the back wall), three area lights, the object
spinning at constant speed, optional title set into the wall behind it so the
type sits layered behind the subject. Built-in objects need no assets; pass
"model" to spin any .glb/.gltf/.obj/.fbx/.stl instead.
"""
import math
import os

import bpy

import rr3d as R

PARAMS = {
    "object": "bottle",            # bottle | rounded_box | sphere | torus | model
    "model": "",                   # path to .glb/.gltf/.obj/.fbx/.stl when object = model
    "look": "dark",                # dark (#121216 cove) | light (#FFFFFF cove)
    "quality": "fast",             # fast (<1 min / 4s) | hero (full GI + 48 samples)
    "color": "#E5303B",            # product body
    "accent": "#F5F0E8",           # cap / trim (flips to #0D0D0D when look="light")
    "finish": "gloss",             # gloss | satin | matte | metal
    "sweep": "#121216",            # backdrop cove colour (flips to #FFFFFF when look="light")
    "text": "AGENT KIT",           # set into the wall behind; "" for none
    "text_color": "#E5303B",
    "duration": 4.0,
    "turns": 0.5,                  # rotations over the shot
    "pedestal": True,
    "camera_move": "push",         # static | push | pull | orbit | crane | drift
    "camera_amount": 0.7,          # orbit swings the wall title by parallax: keep orbit <= 0.25 with text
    "dof": True,
}

FINISH = {"gloss": (0.18, 0.0, 0.7), "satin": (0.38, 0.0, 0.25),
          "matte": (0.7, 0.0, 0.0), "metal": (0.25, 1.0, 0.0)}
CAM = {"dist": 12.6, "elev": 8.5, "azim": 0.0, "lens": 70}
TARGET = (0, 0, 1.32)
TEXT_Z, TEXT_W = 2.95, 2.45   # wall title baseline height and width, metres
COVE_R, WALL_Y = 3.0, 4.5


def sweep_mesh(color, is_dark=True):
    prof = [(-14.0, 0.0), (WALL_Y - COVE_R, 0.0)]
    for i in range(1, 17):
        a = math.radians(90 * i / 16)
        prof.append((WALL_Y - COVE_R + COVE_R * math.sin(a), COVE_R - COVE_R * math.cos(a)))
    prof.append((WALL_Y, 16.0))
    xs = (-16.0, 16.0)
    verts = [(x, y, z) for (y, z) in prof for x in xs]
    faces = [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(len(prof) - 1)]
    me = bpy.data.meshes.new("GEO-sweep")
    me.from_pydata(verts, [], faces)
    for p in me.polygons:
        p.use_smooth = True
    ob = R.link(bpy.data.objects.new("GEO-sweep", me))
    # Subtle self-emission on light so white reads crisp; dark cove uses dark base + controlled specular pool
    if is_dark:
        return R.assign(ob, R.mat_principled("MAT-sweep", "#08080B", rough=0.52, metal=0.05))
    return R.assign(ob, R.mat_principled("MAT-sweep", color, rough=0.8, emission=color, strength=0.55))


def lathe(name, prof, seg=96):
    verts, faces = [], []
    n = len(prof)
    for i in range(seg):
        a = 2 * math.pi * i / seg
        verts += [(r * math.cos(a), r * math.sin(a), z) for r, z in prof]
    for i in range(seg):
        j = (i + 1) % seg
        for k in range(n - 1):
            faces.append((i * n + k, j * n + k, j * n + k + 1, i * n + k + 1))
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    for p in me.polygons:
        p.use_smooth = True
    ob = R.link(bpy.data.objects.new(name, me))
    return ob


def build_object(p, body, trim):
    kind = p["object"]
    parts = []
    if kind == "bottle":
        b = lathe("GEO-bottle", [(0.0, 0.0), (0.52, 0.0), (0.6, 0.06), (0.62, 0.2), (0.62, 1.32),
                                 (0.58, 1.5), (0.42, 1.66), (0.27, 1.76), (0.25, 1.95), (0.0, 1.95)])
        c = lathe("GEO-cap", [(0.0, 1.9), (0.27, 1.9), (0.3, 1.93), (0.3, 2.34), (0.27, 2.38), (0.0, 2.38)])
        parts = [R.assign(b, body), R.assign(c, trim)]
    elif kind == "rounded_box":
        bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, 1.1))
        o = bpy.context.active_object
        o.scale = (1.15, 0.42, 2.2)
        bpy.ops.object.transform_apply(scale=True)
        mod = o.modifiers.new("bevel", "BEVEL")
        mod.width, mod.segments = 0.16, 8
        bpy.ops.object.shade_smooth_by_angle()
        parts = [R.assign(o, body)]
    elif kind == "sphere":
        bpy.ops.mesh.primitive_uv_sphere_add(radius=1.0, location=(0, 0, 1.0), segments=96, ring_count=48)
        bpy.ops.object.shade_smooth()
        parts = [R.assign(bpy.context.active_object, body)]
    elif kind == "torus":
        bpy.ops.mesh.primitive_torus_add(major_radius=0.85, minor_radius=0.32, location=(0, 0, 1.2),
                                         rotation=(math.radians(90), 0, 0), major_segments=96, minor_segments=32)
        bpy.ops.object.shade_smooth()
        parts = [R.assign(bpy.context.active_object, body)]
    elif kind == "model":
        path = os.path.expanduser(p["model"])
        ext = os.path.splitext(path)[1].lower()
        before = set(bpy.data.objects)
        if ext in (".glb", ".gltf"):
            bpy.ops.import_scene.gltf(filepath=path)
        elif ext == ".obj":
            bpy.ops.wm.obj_import(filepath=path)
        elif ext == ".fbx":
            bpy.ops.import_scene.fbx(filepath=path)
        elif ext == ".stl":
            bpy.ops.wm.stl_import(filepath=path)
        else:
            raise ValueError(f"unsupported model type {ext}")
        parts = [o for o in bpy.data.objects if o not in before and o.type == "MESH"]
        if not parts:
            raise RuntimeError(f"no meshes in {path}")
    else:
        raise ValueError(f"unknown object {kind}")

    # one pivot on the floor at the centre; models are scaled to a 2.3 m height
    pivot = R.empty("CTL-spin")
    for o in parts:
        if o.parent is None or o.parent not in parts:
            o.parent = pivot
    if kind == "model":
        lo = [min(R.measure(o)[0][i] for o in parts) for i in range(3)]
        hi = [max(R.measure(o)[1][i] for o in parts) for i in range(3)]
        k = 2.3 / max(1e-6, max(hi[2] - lo[2], (hi[0] - lo[0]) * 1.4))
        pivot.scale = (k, k, k)
        pivot.location = (-(lo[0] + hi[0]) / 2 * k, -(lo[1] + hi[1]) / 2 * k, -lo[2] * k)
        outer = R.empty("CTL-turn")
        pivot.parent = outer
        return outer
    return pivot


def build(p):
    is_light = str(p.get("look", "dark")).lower() == "light"
    if is_light and p.get("accent") == "#F5F0E8":
        p = {**p, "accent": "#0D0D0D"}
    p = R.resolve_look(p, {"sweep": "#121216"})
    is_dark = not is_light
    hero = str(p.get("quality", "fast")).lower() == "hero"

    s = R.reset(p)
    if hero:
        s.eevee.use_raytracing = True
        s.eevee.use_fast_gi = True
        s.eevee.taa_render_samples = max(int(p.get("samples", 32)), 48)
    else:
        # Fast studio mode: direct 5-light studio speculars + Principled coat, no per-frame raytrace/GI (<40s / 4s)
        s.eevee.use_raytracing = False
        s.eevee.use_fast_gi = False
        s.eevee.taa_render_samples = min(int(p.get("samples", 16)), 20)
        s.render.use_motion_blur = False

    R.world_split("#0D0D0D" if is_dark else "#FFFFFF", "#FFFFFF", 0.06 if is_dark else 0.25)
    sweep_mesh(p["sweep"], is_dark=is_dark)

    rough, metal, coat = FINISH[p["finish"]]
    body = R.mat_principled("MAT-body", p["color"], rough, metal, coat)
    trim = R.mat_principled("MAT-trim", p["accent"], 0.32, 0.0, 0.35)

    base_z = 0.0
    if p["pedestal"]:
        bpy.ops.mesh.primitive_cylinder_add(radius=0.92, depth=0.14, location=(0, 0, 0.07), vertices=128)
        ped = bpy.context.active_object
        ped.name = "GEO-pedestal"
        mod = ped.modifiers.new("bevel", "BEVEL")
        mod.width, mod.segments = 0.03, 4
        bpy.ops.object.shade_smooth()
        ped_col = "#181820" if is_dark else p["sweep"]
        R.assign(ped, R.mat_principled("MAT-pedestal", ped_col, 0.32, metal=0.25 if is_dark else 0.0))
        base_z = 0.14

    spin = build_object(p, body, trim)
    spin.location.z += base_z
    end = s.frame_end
    turn = 2 * math.pi * float(p["turns"])
    R.key_curve(spin, "rotation_euler", [1, end],
                lambda f: (0, 0, math.radians(-25) + turn * (f - 1) / max(1, end - 1)))

    if p["text"]:
        tmat = R.mat_faces("MAT-walltext", R.shade(p["text_color"], 0.7), R.shade(p["text_color"], 0.55),
                           R.shade(p["text_color"], 0.45), front=R.hex_rgb(p["text_color"]))
        g = R.text_glyphs(p["text"], tmat, size=1.0, extrude=0.08, bevel=0.01, name="WALL")
        w = max(R.measure(o)[1].x for o in g) - min(R.measure(o)[0].x for o in g)
        size = min(1.6, TEXT_W / w)
        fps = int(p.get("fps", 30))
        for i, o in enumerate(g):
            x = o.location.x * size
            o.scale = (size,) * 3
            o.location = (x, WALL_Y - 0.2, TEXT_Z)
            a = 1 + round((0.25 + i * 0.04) * fps)
            R.tween(o, "location", a, a + round(0.6 * fps), (x, WALL_Y - 0.2, TEXT_Z - 0.8), (x, WALL_Y - 0.2, TEXT_Z), "outExpo")
            R.tween(o, "scale", a - 1, a, (0, 0, 0), (size,) * 3, "linear")

    R.area_light("LGT-key", (-3.6, -3.4, 4.4), TARGET, 340 if is_dark else 520, 2.6 if is_dark else 4.0)
    R.area_light("LGT-fill", (4.0, -3.2, 2.2), TARGET, 95 if is_dark else 140, 3.2 if is_dark else 5.0)
    R.area_light("LGT-rim", (2.2, 2.0, 3.6), TARGET, 480 if is_dark else 450, 1.4)
    if is_dark:
        R.area_light("LGT-rim-left", (-2.4, 1.8, 3.4), TARGET, 360, 1.4, color="#FFE8EA")
    R.area_light("LGT-top", (0, -0.5, 5.8), TARGET, 110 if is_dark else 160, 3.0 if is_dark else 6.0)

    cam = R.camera(lens=CAM["lens"])
    tgt = R.empty("CTL-focus", TARGET)
    if p["dof"]:
        cam.data.dof.use_dof = True
        cam.data.dof.focus_object = tgt
        cam.data.dof.aperture_fstop = 2.8
    R.camera_move(cam, TARGET, p, CAM)
    return s
