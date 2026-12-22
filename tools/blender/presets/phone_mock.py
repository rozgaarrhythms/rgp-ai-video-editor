"""Preset: 3D phone or laptop mockup playing a real screen recording.

Builds a sleek rounded 3D phone (`device="phone"`) or open laptop
(`device="laptop"`) with a frame-synced movie/image texture mapped cleanly onto
its display (unlit emission so UI proof footage stays pixel-accurate), plus an
optional 3D headline above.
"""
import math
import os

import bpy

import rr3d as R

PARAMS = {
    "screen": "tests/iso_diagram-test.mp4",  # .mp4/.mov/.png/.jpg (relative to tools/blender/ or absolute)
    "device": "phone",                       # phone | laptop
    "headline": "LIVE ON SCREEN",            # 3D headline above device; "" for none
    "caption": "Real proof · zero mockups",  # subtitle under headline; "" for none
    "look": "dark",                          # dark (#0D0D0D) | light (#F5F0E8)
    "bg": "#0D0D0D",
    "body_color": "#1A1A22",                 # chassis colour
    "frame_color": "#343442",                # metallic rim
    "ink": "#F5F0E8",
    "accent": "#E5303B",
    "entrance": "tilt_up",                   # tilt_up | spin_in | float
    "duration": 4.0,
    "camera_move": "push",                   # static | push | pull | orbit | crane | drift
    "camera_amount": 0.7,
}

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CAM = {"dist": 11.8, "elev": 4.5, "azim": 0.0, "lens": 55}


def _resolve_media(path_str):
    p = os.path.expanduser(path_str)
    if not os.path.isabs(p):
        p = os.path.join(HERE, p)
    if not os.path.exists(p):
        raise FileNotFoundError(f"Screen media not found: {p}")
    return p


def _screen_material(media_path, target_aspect, frame_end):
    img = bpy.data.images.load(media_path, check_existing=True)
    iw, ih = max(1, img.size[0]), max(1, img.size[1])
    src_aspect = iw / ih

    # Cover-crop UV bounds so neither 9:16 nor 16:9 media ever stretches
    if src_aspect > target_aspect:
        vis_w = target_aspect / src_aspect
        u0, u1, v0, v1 = (1.0 - vis_w) / 2, (1.0 + vis_w) / 2, 0.0, 1.0
    else:
        vis_h = src_aspect / target_aspect
        u0, u1, v0, v1 = 0.0, 1.0, (1.0 - vis_h) / 2, (1.0 + vis_h) / 2

    m = bpy.data.materials.new("MAT-screen-video")
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    em = nt.nodes.new("ShaderNodeEmission")
    em.inputs["Strength"].default_value = 1.0
    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = img
    tex.extension = "CLIP"
    if img.source == "MOVIE":
        tex.image_user.use_auto_refresh = True
        tex.image_user.use_cyclic = True
        tex.image_user.frame_duration = max(1, img.frame_duration or frame_end)
        tex.image_user.frame_start = 1
        tex.image_user.frame_offset = 0
    nt.links.new(tex.outputs["Color"], em.inputs["Color"])
    nt.links.new(em.outputs[0], out.inputs["Surface"])
    return m, (u0, u1, v0, v1)


def _uv_quad(name, w, h, y_offset, mat, uv_bounds):
    u0, u1, v0, v1 = uv_bounds
    x, z = w / 2, h / 2
    me = bpy.data.meshes.new(name)
    me.from_pydata([(-x, y_offset, -z), (x, y_offset, -z), (x, y_offset, z), (-x, y_offset, z)], [], [(0, 1, 2, 3)])
    uv_layer = me.uv_layers.new(name="UVMap")
    uvs = [(u0, v0), (u1, v0), (u1, v1), (u0, v1)]
    for li, loop in enumerate(me.loops):
        uv_layer.data[li].uv = uvs[li]
    ob = R.link(bpy.data.objects.new(name, me))
    return R.assign(ob, mat)


def _rounded_slab(name, w, d, h, bevel_w, mat, loc=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    o = bpy.context.active_object
    o.name = name
    o.scale = (w, d, h)
    bpy.ops.object.transform_apply(scale=True)
    bev = o.modifiers.new("bevel", "BEVEL")
    bev.width, bev.segments = bevel_w, 8
    bpy.ops.object.shade_smooth_by_angle()
    return R.assign(o, mat)


def build(p):
    p = R.resolve_look(p, {"bg": "#0D0D0D", "ink": "#F5F0E8"})
    s = R.reset(p)
    s.render.use_motion_blur = False
    R.world_split(p["bg"], "#FFFFFF", 0.22)
    fps = int(p.get("fps", 30))
    end = s.frame_end

    media_path = _resolve_media(p["screen"])
    rig = R.empty("CTL-device", (0, 0, -0.35 if p["headline"] else -0.1))

    m_body = R.mat_faces("MAT-chassis", R.hex_rgb(p["frame_color"]), R.hex_rgb(p["frame_color"]),
                         R.shade(p["body_color"], 0.8), front=R.hex_rgb(p["body_color"]))
    m_bezel = R.mat_emit("MAT-bezel", "#070709")

    dev = str(p.get("device", "phone")).lower()
    if dev == "phone":
        pw, pd, ph = 1.52, 0.12, 3.08
        body = _rounded_slab("GEO-phone-body", pw, pd, ph, 0.16, m_body)
        body.parent = rig
        sw, sh = pw - 0.13, ph - 0.15
        bezel = _uv_quad("GEO-phone-bezel", sw + 0.04, sh + 0.04, -pd / 2 - 0.002, m_bezel, (0, 1, 0, 1))
        bezel.parent = rig
        smat, uvs = _screen_material(media_path, sw / sh, end)
        scr = _uv_quad("GEO-phone-screen", sw, sh, -pd / 2 - 0.005, smat, uvs)
        scr.parent = rig
        # Subtle Dynamic Island pill
        pill = _uv_quad("GEO-phone-island", 0.34, 0.075, -pd / 2 - 0.008, m_bezel, (0, 1, 0, 1))
        pill.parent = rig
        pill.location = (0, 0, sh / 2 - 0.11)
    elif dev == "laptop":
        lw, ld, lh = 2.65, 0.08, 1.72
        lid = _rounded_slab("GEO-laptop-lid", lw, ld, lh, 0.06, m_body, loc=(0, 0, 0.18))
        lid.parent = rig
        sw, sh = lw - 0.16, lh - 0.18
        bezel = _uv_quad("GEO-laptop-bezel", sw + 0.05, sh + 0.05, -ld / 2 - 0.002, m_bezel, (0, 1, 0, 1))
        bezel.parent = rig
        bezel.location.z = 0.18
        smat, uvs = _screen_material(media_path, sw / sh, end)
        scr = _uv_quad("GEO-laptop-screen", sw, sh, -ld / 2 - 0.005, smat, uvs)
        scr.parent = rig
        scr.location.z = 0.18
        # Keyboard base extending forward
        base = _rounded_slab("GEO-laptop-base", lw, 1.55, 0.075, 0.03, m_body, loc=(0, -0.74, -lh / 2 + 0.16))
        base.parent = rig
    else:
        raise ValueError(f"unknown device '{dev}' (expected 'phone' or 'laptop')")

    # Device entrance + subtle 3D hero pose
    ent = p.get("entrance", "tilt_up")
    settle = max(2, round(min(1.5, float(p["duration"]) * 0.42) * fps))
    base_z = -0.22 if p["headline"] else -0.05
    for f in range(1, end + 1):
        t_all = (f - 1) / max(1, end - 1)
        if f <= settle:
            e = R.ease("outCubic", (f - 1) / max(1, settle - 1))
            if ent == "spin_in":
                rx = math.radians(-14) * (1 - e) + math.radians(4)
                rz = math.radians(-195) * (1 - e) + math.radians(8)
                dz = -0.6 * (1 - e)
            elif ent == "float":
                rx, rz, dz = math.radians(4), math.radians(8), 0.0
            else:  # tilt_up
                rx = math.radians(42) * (1 - e) + math.radians(4)
                rz = math.radians(-18) * (1 - e) + math.radians(8)
                dz = -1.1 * (1 - e)
        else:
            rx = math.radians(4) + math.radians(2.0) * math.sin(t_all * math.pi)
            rz = math.radians(8) - math.radians(6.0) * ((f - settle) / max(1, end - settle))
            dz = 0.04 * math.sin(2 * math.pi * t_all)
        rig.location = (0, 0, base_z + dz)
        rig.rotation_euler = (rx, 0, rz)
        rig.keyframe_insert("location", frame=f)
        rig.keyframe_insert("rotation_euler", frame=f)

    if p["headline"]:
        ink_mat = R.mat_faces("MAT-head", R.shade(p["ink"], 0.78), R.shade(p["ink"], 0.6),
                              R.shade(p["ink"], 0.48), front=R.hex_rgb(p["ink"]))
        acc_mat = R.mat_faces("MAT-cap", R.shade(p["accent"], 0.75), R.shade(p["accent"], 0.55),
                              R.shade(p["accent"], 0.45), front=R.hex_rgb(p["accent"]))
        hg = R.text_glyphs(p["headline"], ink_mat, size=1.0, weight="extrabold", extrude=0.05, bevel=0.008, name="HEAD")
        hw = max(R.measure(o)[1].x for o in hg) - min(R.measure(o)[0].x for o in hg)
        hsize = min(0.42, 1.95 / max(1e-5, hw))
        hz = 1.68 if dev == "phone" else 1.38
        for i, o in enumerate(hg):
            x = o.location.x * hsize
            o.scale = (hsize,) * 3
            a = 1 + round(i * 0.02 * fps)
            R.tween(o, "location", a, a + round(0.4 * fps), (x, 0, hz + 0.35), (x, 0, hz), "outExpo")
        if p["caption"]:
            cg = R.text_glyphs(p["caption"], acc_mat, size=1.0, weight="medium", extrude=0.02, bevel=0.0, name="CAP")
            cw = max(R.measure(o)[1].x for o in cg) - min(R.measure(o)[0].x for o in cg)
            csize = min(0.21, 1.75 / max(1e-5, cw))
            cz = hz - 0.28
            ca = round(0.22 * fps)
            for i, o in enumerate(cg):
                x = o.location.x * csize
                o.scale = (csize,) * 3
                b = ca + round(i * 0.01 * fps)
                R.tween(o, "location", b, b + round(0.35 * fps), (x, 0, cz - 0.18), (x, 0, cz), "outExpo")
                R.tween(o, "scale", max(1, b - 1), b, (0, 0, 0), (csize,) * 3, "linear")

    cam = R.camera(lens=CAM["lens"])
    R.camera_move(cam, (0, 0, -0.25), p, CAM)
    return s
