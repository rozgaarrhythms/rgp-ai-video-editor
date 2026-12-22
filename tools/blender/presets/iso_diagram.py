"""Preset: isometric system diagram.

True isometric orthographic camera. Blocks rise off the ground on a stagger,
connector wires draw on between them, then packets run the wires on a loop.
Unlit four-tone faces, so every colour lands on its exact hex. Nodes are
placed on a screen grid (row down, col across), not in world coordinates, and
the camera frames the result inside the Instagram safe box by itself.
"""
import math

import bpy
from mathutils import Matrix, Vector

import rr3d as R

PARAMS = {
    "title": "PROMPT TO PIXELS",   # screen-flat headline; "" for none
    "look": "dark",                # dark (#0D0D0D) | light (#F5F0E8)
    "nodes": [                      # row: 0 = top of frame. col: -1 left .. 1 right
        {"id": "prompt", "label": "PROMPT", "row": 0, "col": -0.7},
        {"id": "board", "label": "STORYBOARD", "row": 1, "col": 0.7},
        {"id": "script", "label": "SCENE SCRIPT", "row": 2, "col": -0.7},
        {"id": "blender", "label": "BLENDER", "row": 3, "col": 0.7, "accent": True},
        {"id": "mp4", "label": "MP4", "row": 4, "col": -0.7},
    ],
    "edges": [["prompt", "board"], ["board", "script"], ["script", "blender"], ["blender", "mp4"]],
    "bg": "#0D0D0D",
    "block": "#1A1A20",
    "ink": "#F5F0E8",               # labels, wires, title
    "accent": "#E5303B",            # accent blocks + packets
    "grid": True,                   # faint ground grid
    "spacing": 2.6,                 # metres per grid step; raise to ~3.2 when nodes share a column
    "duration": 5.0,
    "stagger": 0.12,                # seconds between blocks
    "camera_move": "push",          # static | push | drift
    "camera_amount": 1.0,
}

BLOCK = (2.5, 1.5, 0.55)   # w (along world X, label axis), d, h
ISO = (math.radians(54.7356), 0.0, math.radians(45.0))
RIGHT = Vector((1, 1, 0)).normalized()     # screen right, on the ground
DOWN = Vector((1, -1, 0)).normalized()     # screen down, on the ground


def block_mesh(name, w, d, h):
    me = bpy.data.meshes.new(name)
    x, y = w / 2, d / 2
    v = [(-x, -y, 0), (x, -y, 0), (x, y, 0), (-x, y, 0), (-x, -y, h), (x, -y, h), (x, y, h), (-x, y, h)]
    f = [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
    me.from_pydata(v, [], f)
    return me


def flat_quad(name, x0, y0, x1, y1, z, mat):
    me = bpy.data.meshes.new(name)
    me.from_pydata([(x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z)], [], [(0, 1, 2, 3)])
    return R.assign(R.link(bpy.data.objects.new(name, me)), mat)


def flat_label(body, mat, max_w, cap):
    """Text lying on a top face, reading along world X."""
    o = R.text(body, size=1.0, weight="extrabold", extrude=0.0)
    R.assign(o, mat)
    lo, hi = R.measure(o)
    k = min(max_w / max(1e-6, hi.x - lo.x), cap / 0.74)
    o.scale = (k, k, k)
    o.data.align_y = "CENTER"
    return o


def polyline(a, b):
    """Manhattan route on the ground: along world X, then world Y."""
    z = 0.03
    return [Vector((a.x, a.y, z)), Vector((b.x, a.y, z)), Vector((b.x, b.y, z))]


def along(pts, t):
    seg = [(pts[i + 1] - pts[i]).length for i in range(len(pts) - 1)]
    d = t * sum(seg)
    for i, L in enumerate(seg):
        if d <= L or i == len(seg) - 1:
            return pts[i].lerp(pts[i + 1], min(1.0, d / max(L, 1e-6)))
        d -= L


def build(p):
    p = R.resolve_look(p, {"bg": "#0D0D0D", "block": "#1A1A20", "ink": "#F5F0E8"})
    pal = p["_pal"]
    is_dark = str(p.get("look", "dark")).lower() != "light"
    s = R.reset(p)
    s.render.use_motion_blur = False
    R.world_split(p["bg"])
    fps = int(p.get("fps", 30))
    end = s.frame_end

    bk = p["block"]
    if is_dark and bk == "#1A1A20":
        m_block = R.mat_faces("MAT-block", R.hex_rgb("#24242C"), R.hex_rgb("#191920"), R.hex_rgb("#131318"))
    else:
        m_block = R.mat_faces("MAT-block", R.hex_rgb(bk), R.shade(bk, 0.78), R.shade(bk, 0.6))
    ac = p["accent"]
    m_acc = R.mat_faces("MAT-accent", R.hex_rgb(ac), R.shade(ac, 0.62), R.shade(ac, 0.45))
    m_ink = R.mat_emit("MAT-ink", p["ink"])
    m_inv = R.mat_emit("MAT-ink-inv", "#FFFFFF")
    m_shadow = R.mat_emit("MAT-shadow", pal["shadow"] if is_dark else R.shade(p["bg"], 0.82))
    m_grid = R.mat_emit("MAT-grid", pal["grid"] if is_dark else R.shade(p["bg"], 0.95))
    m_packet = R.mat_faces("MAT-packet", R.hex_rgb(ac), R.shade(ac, 0.7), R.shade(ac, 0.55))

    CELL = float(p["spacing"])
    pos, blocks = {}, []
    t0 = R.sec(p, 0.2)
    for i, n in enumerate(p["nodes"]):
        c = RIGHT * (n.get("col", 0) * CELL) + DOWN * (n.get("row", i) * CELL)
        pos[n["id"]] = c
        w, d, h = n.get("w", BLOCK[0]), n.get("d", BLOCK[1]), n.get("h", BLOCK[2])
        acc = bool(n.get("accent"))
        ob = R.link(bpy.data.objects.new(f"GEO-{n['id']}", block_mesh(f"GEO-{n['id']}", w, d, h)))
        R.assign(ob, m_acc if acc else m_block)
        ob.location = c
        lab = flat_label(n["label"], m_inv if acc else m_ink, w * 0.84, d * 0.34)
        lab.parent = ob
        lab.location = (0, 0, h + 0.002)
        sh = flat_quad(f"SHD-{n['id']}", -w / 2 + 0.22, -d / 2 - 0.0, w / 2 + 0.22, d / 2, 0.001, m_shadow)
        sh.parent = ob
        fs = t0 + round(i * p["stagger"] * fps)
        fe = fs + round(0.5 * fps)
        R.tween(ob, "scale", fs, fe, (1, 1, 0.001), (1, 1, 1), "outBack")
        R.tween(ob, "location", fs - 1, fe, (c.x, c.y, -0.002), (c.x, c.y, 0), "linear")
        R.tween(sh, "scale", fs - 1, fs, (0, 0, 0), (1, 1, 1), "linear")
        R.tween(lab, "scale", fs - 1, fs, (0, 0, 0), tuple(lab.scale), "linear")
        blocks.append((ob, fe))

    # wires draw on, one after another, once both ends are standing
    wire_t = max(fe for _, fe in blocks)
    draw = round(0.32 * fps)
    wires = []
    for j, (a, b) in enumerate(p["edges"]):
        pts = polyline(pos[a], pos[b])
        cu = bpy.data.curves.new(f"WIRE-{a}-{b}", "CURVE")
        cu.dimensions = "3D"
        cu.bevel_depth = 0.035
        cu.use_fill_caps = True
        sp = cu.splines.new("POLY")
        sp.points.add(len(pts) - 1)
        for k, v in enumerate(pts):
            sp.points[k].co = (v.x, v.y, v.z, 1)
        wo = R.assign(R.link(bpy.data.objects.new(cu.name, cu)), m_ink)
        ws = wire_t + j * round(draw * 0.8)
        for f in sorted({1, end, *range(ws, ws + draw + 1)}):
            cu.bevel_factor_end = R.ease("inOutCubic", (f - ws) / draw)
            cu.keyframe_insert("bevel_factor_end", frame=f)
        wires.append((pts, ws + draw))

    # packets loop each wire once it exists
    period = round(0.9 * fps)
    for j, (pts, live) in enumerate(wires):
        bpy.ops.mesh.primitive_cube_add(size=0.22)
        pk = bpy.context.active_object
        pk.name = f"PKT-{j}"
        R.assign(pk, m_packet)

        def fn(f, pts=pts, live=live):
            if f < live:
                return tuple(pts[0])
            return tuple(along(pts, ((f - live) % period) / period) + Vector((0, 0, 0.1)))

        R.key_curve(pk, "location", range(1, end + 1), fn)
        R.key_curve(pk, "scale", range(1, end + 1), lambda f, live=live: (1, 1, 1) if f >= live else (0, 0, 0))

    content = [o for o, _ in blocks]
    if p["grid"]:
        lo = Vector((min(v.x for v in pos.values()), min(v.y for v in pos.values()))) - Vector((CELL * 3, CELL * 3))
        hi = Vector((max(v.x for v in pos.values()), max(v.y for v in pos.values()))) + Vector((CELL * 3, CELL * 3))
        step = CELL / 2
        x = lo.x
        while x <= hi.x:
            flat_quad("GRID", x - 0.012, lo.y, x + 0.012, hi.y, -0.01, m_grid)
            x += step
        y = lo.y
        while y <= hi.y:
            flat_quad("GRID", lo.x, y - 0.012, hi.x, y + 0.012, -0.01, m_grid)
            y += step

    # camera: true isometric, framed into the safe box (below the title band)
    cam = R.camera(ortho_scale=10)
    cam.rotation_euler = ISO
    cam.location = Vector((0, 0, 0)) + cam.rotation_euler.to_matrix() @ Vector((0, 0, 60))
    cam.data.clip_end = 200
    s.frame_set(end)
    box = dict(R.SAFE_CENTRED)
    if p["title"]:
        box["y0"] = 430
    os0 = R.fit_ortho(cam, content, margin=1.12, box=box)
    s.frame_set(1)

    title = None
    if p["title"]:
        title = R.text(p["title"], size=1.0, weight="extrabold")
        R.assign(title, m_ink)
        bpy.context.view_layer.update()
        tw = title.dimensions.x
        title.parent = cam

    move, k = p["camera_move"], float(p["camera_amount"])
    base_loc = cam.location.copy()
    right_s = cam.matrix_world.to_3x3() @ Vector((1, 0, 0))
    up_s = cam.matrix_world.to_3x3() @ Vector((0, 1, 0))
    H, W = s.render.resolution_y, s.render.resolution_x
    for f in range(1, end + 1):
        t = R.ease("inOutSine", (f - 1) / max(1, end - 1))
        osc = os0 * (1 + 0.06 * k * (1 - t)) if move == "push" else os0
        cam.data.ortho_scale = osc
        cam.data.keyframe_insert("ortho_scale", frame=f)
        cam.location = base_loc + (right_s * (0.6 * k * (t - 0.5)) if move == "drift" else Vector())
        cam.keyframe_insert("location", frame=f)
        if title:
            # pinned in screen space: ~800 px wide max, cap height <= 78 px, top at y ~290
            upp = osc / H
            size = min(860 * upp / tw, 78 * upp / 0.74)
            title.scale = (size, size, size)
            cy = (H / 2 - 290 - 78) * upp
            title.location = (0, cy, -10)
            title.keyframe_insert("scale", frame=f)
            title.keyframe_insert("location", frame=f)
    if title:
        tin = R.sec(p, 0.05)
        R.tween(title.data, "offset_y", tin, tin + round(0.45 * fps), -0.9, 0.0, "outExpo")
    return s
