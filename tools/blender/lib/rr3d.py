"""Shared helpers for RR Blender presets. Runs inside Blender (bpy), 5.x.

Every preset imports this. Keep presets thin: geometry + PARAMS, nothing about
render settings, colour handling or easing lives in a preset.
"""
import math
import os

import bpy
from mathutils import Matrix, Vector

HERE = os.path.dirname(os.path.abspath(__file__))
FONTS = os.path.join(os.path.dirname(HERE), "fonts")
FONT_FILES = {
    "extrabold": "PlusJakartaSans-ExtraBold.ttf",
    "medium": "PlusJakartaSans-Medium.ttf",
}

RR = {
    "red": "#E5303B",
    "red_light_ground": "#CF2029",
    "dark": "#0D0D0D",
    "cream": "#F5F0E8",
    "white": "#FFFFFF",
    "ink": "#141414",
}

LOOKS = {
    "dark": {
        "bg": "#0D0D0D",
        "ink": "#F5F0E8",
        "subtitle_color": "#F5F0E8",
        "block": "#1A1A20",
        "sweep": "#121216",
        "accent": "#E5303B",
        "trim": "#F5F0E8",
        "grid": "#1B1B22",
        "shadow": "#050507",
        "bar": "#262630",
    },
    "light": {
        "bg": "#F5F0E8",
        "ink": "#141414",
        "subtitle_color": "#141414",
        "block": "#FFFFFF",
        "sweep": "#FFFFFF",
        "accent": "#E5303B",
        "trim": "#0D0D0D",
        "grid": "#E6E1D8",
        "shadow": "#C9C4BC",
        "bar": "#DFDAD0",
    },
}


def resolve_look(p, dark_defaults):
    """Return a copy of `p` where untouched dark defaults flip cleanly when look='light'."""
    out = dict(p)
    look = str(out.get("look", "dark")).lower()
    if look not in LOOKS:
        raise ValueError(f"unknown look '{look}' (expected 'dark' or 'light')")
    pal = LOOKS[look]
    if look != "dark":
        for k, dark_val in dark_defaults.items():
            if out.get(k) == dark_val and k in pal:
                out[k] = pal[k]
    out["_pal"] = pal
    return out

# Instagram safe zone in a 1080x1920 frame (CLAUDE.md hard rule).
SAFE = {"x0": 80, "x1": 1000, "y0": 250, "y1": 1500}
# Centred band that also clears the like/comment rail (x > 887 below y 860).
# Use it for anything that sits low in the frame.
SAFE_CENTRED = {"x0": 193, "x1": 887, "y0": 250, "y1": 1500}


# ---------------------------------------------------------------- colour

def hex_rgb(h):
    """'#E5303B' -> linear RGBA tuple (Blender colour sockets are linear)."""
    h = h.lstrip("#")
    out = []
    for i in (0, 2, 4):
        c = int(h[i:i + 2], 16) / 255.0
        out.append(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4)
    return (out[0], out[1], out[2], 1.0)


def shade(h, k):
    """Multiply a hex colour's linear value by k (k<1 darker)."""
    r, g, b, a = hex_rgb(h)
    return (r * k, g * k, b * k, a)


# ---------------------------------------------------------------- easing

def ease(name, t):
    t = max(0.0, min(1.0, t))
    if name == "linear":
        return t
    if name == "inOutCubic":
        return 4 * t ** 3 if t < 0.5 else 1 - (-2 * t + 2) ** 3 / 2
    if name == "outCubic":
        return 1 - (1 - t) ** 3
    if name == "outQuart":
        return 1 - (1 - t) ** 4
    if name == "outExpo":
        return 1.0 if t >= 1 else 1 - 2 ** (-10 * t)
    if name == "inOutSine":
        return -(math.cos(math.pi * t) - 1) / 2
    if name == "outBack":
        c1, c3 = 1.70158, 2.70158
        return 1 + c3 * (t - 1) ** 3 + c1 * (t - 1) ** 2
    raise ValueError(f"unknown ease {name}")


def lerp(a, b, t):
    if isinstance(a, (int, float)):
        return a + (b - a) * t
    return [x + (y - x) * t for x, y in zip(a, b)]


def key_curve(obj, path, frames, fn, index=-1):
    """Key `path` on every frame in `frames`, value = fn(frame).

    Baking easing per frame keeps the motion exact and sidesteps Blender's
    F-curve handle API, which changed (layered Actions) in 5.0.
    """
    for f in frames:
        v = fn(f)
        target = obj
        attr = path
        if "." in path:
            head, attr = path.rsplit(".", 1)
            target = obj.path_resolve(head)
        setattr(target, attr, v)
        obj.keyframe_insert(data_path=path, frame=f, index=index)


def tween(obj, path, f0, f1, v0, v1, curve="outCubic", frame_end=None):
    """Animate path from v0 at f0 to v1 at f1; holds v0 before and v1 after."""
    end = frame_end or bpy.context.scene.frame_end
    span = max(1, f1 - f0)

    def fn(f):
        return lerp(v0, v1, ease(curve, (f - f0) / span))

    frames = sorted(set([1, end] + list(range(max(1, f0), min(end, f1) + 1))))
    key_curve(obj, path, frames, fn)


def linearize(obj):
    ad = obj.animation_data
    if not ad or not ad.action:
        return
    act = ad.action
    curves = list(getattr(act, "fcurves", []) or [])
    if not curves:
        for layer in act.layers:
            for strip in layer.strips:
                for bag in strip.channelbags:
                    curves.extend(bag.fcurves)
    for fc in curves:
        for kp in fc.keyframe_points:
            kp.interpolation = "LINEAR"


def linearize_all():
    for ob in bpy.data.objects:
        linearize(ob)
        if ob.data is not None and getattr(ob.data, "animation_data", None):
            linearize(ob.data)


# ---------------------------------------------------------------- scene

def reset(params):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    fps = int(params.get("fps", 30))
    s.render.fps = fps
    s.frame_start = 1
    s.frame_end = max(2, round(float(params["duration"]) * fps))
    s.render.resolution_x = int(params.get("width", 1080))
    s.render.resolution_y = int(params.get("height", 1920))
    s.render.resolution_percentage = 100
    s.render.engine = "BLENDER_EEVEE"
    s.eevee.taa_render_samples = int(params.get("samples", 32))
    if hasattr(s.eevee, "use_raytracing"):
        s.eevee.use_raytracing = bool(params.get("raytracing", False))
    s.render.use_motion_blur = bool(params.get("motion_blur", True))
    s.render.motion_blur_shutter = 0.5
    s.view_settings.view_transform = params.get("view_transform", "Standard")
    s.view_settings.look = "None"
    s.render.film_transparent = False
    return s


def sec(params, t):
    """Seconds -> frame number (1-based)."""
    return 1 + round(t * int(params.get("fps", 30)))


def world_split(bg_hex, ambient_hex="#FFFFFF", ambient=0.4):
    """Camera sees exactly bg_hex; objects are lit by a separate ambient.

    Under the Standard view transform an emission of bg_hex displays as
    bg_hex, so the background lands on the brand value with no grading.
    """
    w = bpy.data.worlds.new("RR-World")
    bpy.context.scene.world = w
    w.use_nodes = True
    nt = w.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputWorld")
    lp = nt.nodes.new("ShaderNodeLightPath")
    cam_bg = nt.nodes.new("ShaderNodeBackground")
    cam_bg.inputs["Color"].default_value = hex_rgb(bg_hex)
    cam_bg.inputs["Strength"].default_value = 1.0
    amb = nt.nodes.new("ShaderNodeBackground")
    amb.inputs["Color"].default_value = hex_rgb(ambient_hex)
    amb.inputs["Strength"].default_value = ambient
    mix = nt.nodes.new("ShaderNodeMixShader")
    nt.links.new(lp.outputs["Is Camera Ray"], mix.inputs["Fac"])
    nt.links.new(amb.outputs[0], mix.inputs[1])
    nt.links.new(cam_bg.outputs[0], mix.inputs[2])
    nt.links.new(mix.outputs[0], out.inputs["Surface"])
    return w


def empty(name, loc=(0, 0, 0)):
    e = bpy.data.objects.new(name, None)
    e.location = loc
    bpy.context.scene.collection.objects.link(e)
    return e


def link(obj):
    bpy.context.scene.collection.objects.link(obj)
    return obj


# ---------------------------------------------------------------- materials

def mat_principled(name, color, rough=0.4, metal=0.0, coat=0.0, emission=None, strength=1.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes.get("Principled BSDF")
    b.inputs["Base Color"].default_value = hex_rgb(color) if isinstance(color, str) else color
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if "Coat Weight" in b.inputs:
        b.inputs["Coat Weight"].default_value = coat
    if emission:
        b.inputs["Emission Color"].default_value = hex_rgb(emission)
        b.inputs["Emission Strength"].default_value = strength
    return m


def mat_emit(name, color, strength=1.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    em = nt.nodes.new("ShaderNodeEmission")
    em.inputs["Color"].default_value = hex_rgb(color) if isinstance(color, str) else color
    em.inputs["Strength"].default_value = strength
    nt.links.new(em.outputs[0], out.inputs["Surface"])
    return m


def mat_faces(name, top, side_x, side_y, front=None):
    """Unlit 'four tone' material chosen by world normal.

    Exact colours whatever the lighting: +Z gets `top`, +X `side_x`, the rest
    `side_y`. With `front` set, faces pointing at -Y (towards a front camera)
    get it instead, which keeps brand red exact on the face of 3D type.
    """
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    geo = nt.nodes.new("ShaderNodeNewGeometry")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    nt.links.new(geo.outputs["Normal"], sep.inputs[0])

    def gt(sock, v, neg=False):
        n = nt.nodes.new("ShaderNodeMath")
        n.operation = "LESS_THAN" if neg else "GREATER_THAN"
        nt.links.new(sock, n.inputs[0])
        n.inputs[1].default_value = v
        return n.outputs[0]

    def mix(fac, a, b):
        n = nt.nodes.new("ShaderNodeMix")
        n.data_type = "RGBA"
        nt.links.new(fac, n.inputs["Factor"])
        for sock, val in ((n.inputs["A"], a), (n.inputs["B"], b)):
            if isinstance(val, tuple):
                sock.default_value = val
            else:
                nt.links.new(val, sock)
        return n.outputs["Result"]

    c = mix(gt(sep.outputs["X"], 0.5), side_y, side_x)
    c = mix(gt(sep.outputs["Z"], 0.5), c, top)
    if front is not None:
        # soft ramp, so a glyph flipping up blends into its front colour
        # instead of snapping at a threshold
        mr = nt.nodes.new("ShaderNodeMapRange")
        mr.clamp = True
        nt.links.new(sep.outputs["Y"], mr.inputs["Value"])
        mr.inputs["From Min"].default_value = -0.55
        mr.inputs["From Max"].default_value = -0.95
        c = mix(mr.outputs["Result"], c, front)
    em = nt.nodes.new("ShaderNodeEmission")
    nt.links.new(c, em.inputs["Color"])
    nt.links.new(em.outputs[0], out.inputs["Surface"])
    return m


def assign(obj, mat):
    obj.data.materials.clear()
    obj.data.materials.append(mat)
    return obj


# ---------------------------------------------------------------- lights / camera

def area_light(name, loc, target, energy, size, color="#FFFFFF"):
    d = bpy.data.lights.new(name, "AREA")
    d.energy = energy
    d.size = size
    d.color = hex_rgb(color)[:3]
    o = link(bpy.data.objects.new(name, d))
    o.location = loc
    look_at(o, target)
    return o


def sun_light(name, rot_deg, energy, angle=8.0):
    d = bpy.data.lights.new(name, "SUN")
    d.energy = energy
    d.angle = math.radians(angle)
    o = link(bpy.data.objects.new(name, d))
    o.rotation_euler = [math.radians(a) for a in rot_deg]
    return o


def look_at(obj, target):
    direction = Vector(target) - obj.location
    obj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()


def camera(name="CAM-main", lens=50, ortho_scale=None):
    d = bpy.data.cameras.new(name)
    d.lens = lens
    d.sensor_fit = "VERTICAL"
    d.sensor_height = 36
    if ortho_scale:
        d.type = "ORTHO"
        d.ortho_scale = ortho_scale
    o = link(bpy.data.objects.new(name, d))
    bpy.context.scene.camera = o
    return o


def camera_move(cam, target, params, base):
    """Drive a perspective camera around `target` for the whole shot.

    base = dict(dist, elev, azim) in metres/degrees. params["camera_move"] is
    one of: static, push, pull, orbit, crane, drift.  params["camera_amount"]
    scales the move (1.0 = default strength).
    """
    s = bpy.context.scene
    move = params.get("camera_move", "push")
    k = float(params.get("camera_amount", 1.0))
    tgt = Vector(target)
    end = s.frame_end

    def pose(t):
        dist, elev, azim = base["dist"], base["elev"], base["azim"]
        e = ease("inOutSine", t)
        if move == "push":
            dist *= 1 - 0.14 * k * e
        elif move == "pull":
            dist *= 1 + 0.14 * k * e
        elif move == "orbit":
            azim += 40 * k * (e - 0.5)
        elif move == "crane":
            elev += 14 * k * (e - 0.5)
            dist *= 1 - 0.05 * k * e
        elif move == "drift":
            azim += 8 * k * (e - 0.5)
            elev += 3 * k * (e - 0.5)
        elif move != "static":
            raise ValueError(f"unknown camera_move {move}")
        el, az = math.radians(elev), math.radians(azim)
        return tgt + Vector((dist * math.cos(el) * math.sin(az),
                             -dist * math.cos(el) * math.cos(az),
                             dist * math.sin(el)))

    for f in range(1, end + 1):
        t = (f - 1) / max(1, end - 1)
        cam.location = pose(t)
        look_at(cam, tgt)
        cam.keyframe_insert("location", frame=f)
        cam.keyframe_insert("rotation_euler", frame=f)


def fit_ortho(cam, objs, margin=1.08, box=SAFE):
    """Frame objs in an ortho camera so they fill the IG safe box."""
    s = bpy.context.scene
    W, H = s.render.resolution_x, s.render.resolution_y
    bpy.context.view_layer.update()
    inv = cam.matrix_world.inverted()
    xs, ys = [], []
    for o in objs:
        for c in o.bound_box:
            p = inv @ (o.matrix_world @ Vector(c))
            xs.append(p.x)
            ys.append(p.y)
    w, h = max(xs) - min(xs), max(ys) - min(ys)
    cx, cy = (max(xs) + min(xs)) / 2, (max(ys) + min(ys)) / 2
    bw, bh = box["x1"] - box["x0"], box["y1"] - box["y0"]
    # ortho_scale spans the larger render dimension (H) when sensor_fit is VERTICAL
    px_per_m = min(bw / (w * margin), bh / (h * margin))
    cam.data.ortho_scale = H / px_per_m
    # centre the content on the safe box centre, not the frame centre
    bx = ((box["x0"] + box["x1"]) / 2 - W / 2) / px_per_m
    by = (H / 2 - (box["y0"] + box["y1"]) / 2) / px_per_m
    shift = cam.matrix_world.to_3x3() @ Vector((cx - bx, cy - by, 0))
    cam.location += shift
    return cam.data.ortho_scale


# ---------------------------------------------------------------- text

def font(weight="extrabold"):
    path = os.path.join(FONTS, FONT_FILES[weight])
    return bpy.data.fonts.load(path, check_existing=True)


def text(body, size=1.0, weight="extrabold", extrude=0.0, bevel=0.0, align="CENTER", name=None):
    cu = bpy.data.curves.new(name or f"TXT-{body[:12]}", "FONT")
    cu.body = body
    cu.font = font(weight)
    cu.size = size
    cu.extrude = extrude
    cu.bevel_depth = bevel
    cu.bevel_resolution = 2
    cu.align_x = align
    cu.align_y = "BOTTOM_BASELINE"
    return link(bpy.data.objects.new(cu.name, cu))


def text_glyphs(body, mat, size=1.0, weight="extrabold", extrude=0.12, bevel=0.012, name="GLY"):
    """Split 3D text into one mesh object per glyph, origin at glyph base centre.

    Blender has no per character transform, so the text is meshed once and the
    loose islands are grouped by x overlap (the dot of an i joins its stem).
    Returns objects sorted left to right, kerning preserved.
    """
    src = text(body, size, weight, extrude, bevel)
    dg = bpy.context.evaluated_depsgraph_get()
    me = src.evaluated_get(dg).to_mesh()
    # stand the text up: XY plane -> XZ plane, front face towards -Y
    verts = [Vector((v.co.x, -v.co.z, v.co.y)) for v in me.vertices]
    polys = [list(p.vertices) for p in me.polygons]
    src.evaluated_get(dg).to_mesh_clear()
    bpy.data.objects.remove(src)

    parent = list(range(len(verts)))

    def find(a):
        while parent[a] != a:
            parent[a] = parent[parent[a]]
            a = parent[a]
        return a

    # Blender's text mesh leaves caps and extruded sides unwelded, so join
    # vertices that share a position before finding islands
    seen = {}
    for i, v in enumerate(verts):
        k = (round(v.x, 5), round(v.y, 5), round(v.z, 5))
        if k in seen:
            parent[find(i)] = find(seen[k])
        else:
            seen[k] = i
    for p in polys:
        r0 = find(p[0])
        for v in p[1:]:
            rv = find(v)
            if rv != r0:
                parent[rv] = r0
    islands = {}
    for i, p in enumerate(polys):
        islands.setdefault(find(p[0]), []).append(i)
    groups = []
    for faces in islands.values():
        xs = [verts[v].x for f in faces for v in polys[f]]
        zs = [verts[v].z for f in faces for v in polys[f]]
        groups.append({"faces": faces, "x0": min(xs), "x1": max(xs), "z0": min(zs), "z1": max(zs),
                       "area": (max(xs) - min(xs)) * (max(zs) - min(zs))})
    groups.sort(key=lambda g: g["area"], reverse=True)

    def joins(g, m):
        # a dot, accent or second stroke: shares the host's columns but is
        # stacked above or below it. An 'o' tucked under a 'T' bar overlaps
        # the T in height, so it stays its own glyph.
        ox = min(g["x1"], m["x1"]) - max(g["x0"], m["x0"])
        stacked = g["z0"] >= m["z1"] - 1e-4 or g["z1"] <= m["z0"] + 1e-4
        return stacked and ox >= 0.5 * min(g["x1"] - g["x0"], m["x1"] - m["x0"])

    merged = []
    for g in groups:
        host = next((m for m in merged if joins(g, m)), None)
        if host:
            host["faces"] += g["faces"]
            for k, fn in (("x0", min), ("z0", min), ("x1", max), ("z1", max)):
                host[k] = fn(host[k], g[k])
        else:
            merged.append(dict(g))
    merged.sort(key=lambda g: g["x0"])

    out = []
    for i, g in enumerate(merged):
        used = sorted({v for f in g["faces"] for v in polys[f]})
        remap = {v: j for j, v in enumerate(used)}
        vs = [verts[v] for v in used]
        base = Vector(((min(v.x for v in vs) + max(v.x for v in vs)) / 2, 0, 0))  # pivot on the baseline
        m = bpy.data.meshes.new(f"{name}-{i:02d}")
        m.from_pydata([tuple(v - base) for v in vs], [], [[remap[v] for v in polys[f]] for f in g["faces"]])
        m.update()
        ob = link(bpy.data.objects.new(f"{name}-{i:02d}", m))
        ob.location = base
        assign(ob, mat)
        out.append(ob)
    return out


def measure(obj):
    bpy.context.view_layer.update()
    pts = [obj.matrix_world @ Vector(c) for c in obj.bound_box]
    lo = Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts)))
    hi = Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
    return lo, hi
