"""Lumos motion shots for LUM-001 Bat Shadow Lamp. Blender 5.x, headless.

  blender -b --python shots.py -- --shot orbit --out ../renders/frames/orbit [--still 40] [--scale 50]
                                   [--frames 1:120] [--samples 48] [--blend out.blend]

Shots (30 fps, 1080x1920):
  hook     90 f  wall scene, lamp lit, giant shadow, slow push in       (opaque)
  orbit   240 f  studio, whip rotations for 4 callouts                  (RGBA, composited in Remotion)
  explode 180 f  studio, six parts separate, hold for labels, snap back  (RGBA)
  payoff  120 f  wall scene, dark -> click -> light -> pull back wide    (opaque)

Each run also writes <out>/anchors.json: per frame, every ANC-* empty projected
to pixels, so Remotion can pin callouts to the moving model.
"""
import argparse
import json
import math
import os
import sys

import bpy
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lamp_bat as L  # noqa: E402

SHOTS = {"hook": 90, "orbit": 240, "explode": 180, "payoff": 120}


# ---------------------------------------------------------------- easing / keys

def ease(name, t):
    t = max(0.0, min(1.0, t))
    if name == "linear":
        return t
    if name == "inOutCubic":
        return 4 * t ** 3 if t < 0.5 else 1 - (-2 * t + 2) ** 3 / 2
    if name == "outCubic":
        return 1 - (1 - t) ** 3
    if name == "outExpo":
        return 1.0 if t >= 1 else 1 - 2 ** (-10 * t)
    if name == "inOutSine":
        return -(math.cos(math.pi * t) - 1) / 2
    if name == "inOutQuint":
        return 16 * t ** 5 if t < 0.5 else 1 - (-2 * t + 2) ** 5 / 2
    if name == "outBack":
        c1, c3 = 1.2, 2.2
        return 1 + c3 * (t - 1) ** 3 + c1 * (t - 1) ** 2
    raise ValueError(name)


def track(keys, f):
    """keys: [(frame, value, ease_into_this_key)]; value may be a tuple."""
    if f <= keys[0][0]:
        return keys[0][1]
    for (f0, v0, _), (f1, v1, e) in zip(keys, keys[1:]):
        if f0 <= f <= f1:
            t = ease(e, (f - f0) / max(1, f1 - f0))
            if isinstance(v0, (tuple, list)):
                return tuple(a + (b - a) * t for a, b in zip(v0, v1))
            return v0 + (v1 - v0) * t
    return keys[-1][1]


def bake(obj, path, n, fn):
    for f in range(1, n + 1):
        val = fn(f)
        if "." in path:
            head, attr = path.rsplit(".", 1)
            setattr(obj.path_resolve(head), attr, val)
        else:
            setattr(obj, path, val)
        obj.keyframe_insert(data_path=path, frame=f)


def look_at(obj, target):
    d = Vector(target) - obj.location
    obj.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()


def rad(v):
    return tuple(math.radians(x) for x in v)


# ---------------------------------------------------------------- scene

def reset(n, args):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.fps = 30
    s.frame_start, s.frame_end = 1, n
    s.render.resolution_x, s.render.resolution_y = 1080, 1920
    s.render.resolution_percentage = args.scale
    s.render.engine = "BLENDER_EEVEE"
    s.eevee.taa_render_samples = args.samples
    s.eevee.use_raytracing = True
    s.eevee.ray_tracing_options.resolution_scale = "1"
    s.eevee.use_shadows = True
    s.eevee.shadow_ray_count = 2
    s.eevee.shadow_step_count = 12
    s.eevee.use_fast_gi = True
    s.render.use_motion_blur = True
    s.render.motion_blur_shutter = 0.45
    s.view_settings.view_transform = "AgX"
    s.view_settings.look = "AgX - Medium High Contrast"
    s.render.image_settings.file_format = "PNG"
    s.render.image_settings.color_mode = "RGBA"
    s.render.image_settings.compression = 30
    return s


def world(color, strength):
    w = bpy.data.worlds.new("WLD")
    bpy.context.scene.world = w
    w.use_nodes = True
    bg = w.node_tree.nodes.get("Background")
    bg.inputs["Color"].default_value = L.hex_lin(color)
    bg.inputs["Strength"].default_value = strength
    return w


def area(name, loc, target, energy, size, color="#FFFFFF", size_y=None, spec_only=False):
    d = bpy.data.lights.new(name, "AREA")
    d.energy = energy
    if size_y:
        d.shape = "RECTANGLE"
        d.size, d.size_y = size, size_y
    else:
        d.size = size
    d.color = L.hex_lin(color)[:3]
    if spec_only:
        d.diffuse_factor = 0.0
    o = bpy.data.objects.new(name, d)
    bpy.context.scene.collection.objects.link(o)
    o.location = loc
    look_at(o, target)
    return o


def camera(lens, loc, target, shift_y=0.0, fstop=None, focus=None):
    d = bpy.data.cameras.new("CAM")
    d.lens = lens
    d.sensor_fit = "VERTICAL"
    d.sensor_height = 36
    d.clip_start = 0.01
    d.clip_end = 50
    d.shift_y = shift_y
    if fstop:
        d.dof.use_dof = True
        d.dof.aperture_fstop = fstop
        if focus is not None:
            d.dof.focus_object = focus
    o = bpy.data.objects.new("CAM", d)
    bpy.context.scene.collection.objects.link(o)
    o.location = loc
    look_at(o, target)
    bpy.context.scene.camera = o
    return o


def lamp(led=0.0):
    parts, mats = L.build(led_strength=led)
    root = bpy.data.objects.new("CTL-lamp", None)
    bpy.context.scene.collection.objects.link(root)
    anc = L.anchors(parts)
    for p in parts.values():
        p.parent = root
    # the LED: a small sphere light inside the glowing upper tube
    d = bpy.data.lights.new("LGT-led", "POINT")
    d.energy = 0.0
    d.shadow_soft_size = 0.0016
    d.color = L.hex_lin(L.COL["led"])[:3]
    led_o = bpy.data.objects.new("LGT-led", d)
    bpy.context.scene.collection.objects.link(led_o)
    led_o.parent = parts["core"]
    led_o.location = (0, 0, L.LED_Z)
    # the core is translucent PLA: the LED shines through it, so it must not block its own light
    for ob in bpy.data.objects:
        if ob.name in ("GEO-core", "GEO-diffuser", "GEO-filament"):
            ob.visible_shadow = False
    return root, parts, mats, anc, led_o


def studio_lights():
    world("#0B0D17", 0.06)
    area("LGT-key", (-0.55, -0.75, 0.55), (0, 0, 0.05), 14, 0.9, "#FFF4EA")
    area("LGT-rimL", (-0.55, 0.55, 0.30), (0, 0, 0.06), 45, 0.10, "#8F9CFF", size_y=0.9)
    area("LGT-rimR", (0.60, 0.45, 0.32), (0, 0, 0.06), 40, 0.10, "#DDE2FF", size_y=0.9)
    area("LGT-top", (0.05, 0.10, 0.75), (0, 0, 0.05), 8, 0.6, "#FFFFFF")
    area("LGT-strip", (0.35, -0.70, 0.25), (0, 0, 0.06), 30, 0.04, "#FFFFFF", size_y=0.8, spec_only=True)


def room(dark=True):
    """Bedroom corner after dark: table, warm off-white wall, faint moonlight."""
    world("#05060C", 0.06)
    wall_m = L.mat_pla("MAT-wall", "#D8D4CE", rough=0.9, layer_bump=0.0)
    desk_m = L.mat_pla("MAT-desk", "#2A2420", rough=0.45, layer_bump=0.0)
    bpy.ops.mesh.primitive_plane_add(size=4, location=(0, 0.30, 2.0), rotation=rad((90, 0, 0)))
    w = bpy.context.object
    w.name = "GEO-wall"
    w.data.materials.append(wall_m)
    bpy.ops.mesh.primitive_plane_add(size=4, location=(0, -1.70, 0.0))
    t = bpy.context.object
    t.name = "GEO-desk"
    t.data.materials.append(desk_m)
    area("LGT-moon", (-1.6, -1.2, 1.6), (0, 0.3, 0.4), 5, 1.2, "#5468FF")
    area("LGT-front-spec", (-0.35, -0.8, 0.30), (0, 0, 0.05), 6, 0.06, "#C7CEFF", size_y=0.6, spec_only=True)
    area("LGT-front-spec2", (0.40, -0.7, 0.18), (0, 0, 0.05), 4, 0.05, "#FFE2C4", size_y=0.5, spec_only=True)


# ---------------------------------------------------------------- shots

def shot_orbit(n, args):
    s = reset(n, args)
    s.render.film_transparent = True
    root, parts, mats, anc, led = lamp(led=0.35)
    led.data.energy = 0.05
    studio_lights()
    cam = camera(70, (0, -0.64, 0.235), (0, 0, 0.052), shift_y=-0.02)
    # (frame, (rotX tilt, rotZ spin), ease into this key)
    keys = [(1, (0, -38), "linear"), (52, (0, -24), "linear"),
            (64, (0, 88), "inOutQuint"), (112, (0, 100), "linear"),
            (124, (0, 200), "inOutQuint"), (172, (0, 214), "linear"),
            (184, (50, 358), "inOutQuint"), (240, (54, 366), "linear")]
    bake(root, "rotation_euler", n, lambda f: rad((track(keys, f)[0], 0, track(keys, f)[1])))
    return anc


EXPLODE = {  # part: (z offset when exploded, delay frames, small spin deg)
    "tray": (-0.075, 6, -12), "cells": (-0.036, 3, 10), "base": (0.0, 0, 0),
    "insert": (0.045, 3, 8), "core": (0.092, 6, -10), "shell": (0.175, 9, 6),
}


def shot_explode(n, args):
    s = reset(n, args)
    s.render.film_transparent = True
    root, parts, mats, anc, led = lamp(led=0.35)
    led.data.energy = 0.05
    studio_lights()
    tgt = Vector((0, 0, 0.065))
    cam = camera(60, (0, -0.9, 0.42), tgt, shift_y=0.0)
    ck = [(1, (0, -0.72, 0.30, 0.050), "linear"), (18, (0, -0.72, 0.30, 0.050), "linear"),
          (62, (0, -0.86, 0.36, 0.085), "inOutCubic"), (150, (0, -0.82, 0.34, 0.085), "linear"),
          (180, (0, -0.72, 0.30, 0.050), "inOutCubic")]

    def cam_at(f):
        x, y, z, tz = track(ck, f)
        cam.location = (x, y, z)
        look_at(cam, (0, 0, tz))

    for f in range(1, n + 1):
        cam_at(f)
        cam.keyframe_insert("location", frame=f)
        cam.keyframe_insert("rotation_euler", frame=f)
    bake(root, "rotation_euler", n, lambda f: rad((0, 0, track([(1, -30, "linear"), (180, 6, "linear")], f))))
    for name, (dz, delay, spin) in EXPLODE.items():
        ob = parts[name]
        k = [(1, 0.0, "linear"), (16 + delay, 0.0, "linear"), (60 + delay, 1.0, "outExpo"),
             (148, 1.0, "linear"), (172 + delay // 3, 0.0, "inOutCubic")]
        bake(ob, "location", n, lambda f, k=k, dz=dz: (0, 0, dz * track(k, f)))
        bake(ob, "rotation_euler", n, lambda f, k=k, sp=spin: rad((0, 0, sp * track(k, f))))
    return anc


def shot_wall(n, args, mode):
    s = reset(n, args)
    s.render.film_transparent = False
    s.render.image_settings.color_mode = "RGB"
    s.view_settings.look = "AgX - High Contrast"
    root, parts, mats, anc, led = lamp(led=0.0)
    room()
    root.rotation_euler = rad((0, 0, 0))
    core_bsdf = mats["core"].node_tree.nodes.get("Principled BSDF")
    fil = mats["filament"].node_tree.nodes.get("Emission")
    if mode == "hook":
        on = [(1, 1.0, "linear")]
        ck = [(1, (0.05, -1.05, 0.30, 0.34), "linear"), (90, (0.02, -0.86, 0.26, 0.32), "inOutSine")]
    else:
        # dark, click at 20, flicker, settle; camera starts tight on the lamp and pulls back to the wall
        on = [(1, 0.0, "linear"), (20, 0.0, "linear"), (22, 0.7, "outCubic"), (24, 0.15, "linear"),
              (27, 0.85, "outCubic"), (29, 0.55, "linear"), (36, 1.0, "outCubic")]
        ck = [(1, (0.0, -0.34, 0.11, 0.07), "linear"), (34, (0.0, -0.36, 0.115, 0.075), "linear"),
              (110, (0.03, -1.02, 0.29, 0.33), "inOutCubic"), (120, (0.03, -1.04, 0.29, 0.335), "linear")]
    cam = camera(26, (0, -1, 0.3), (0, 0, 0.3), fstop=4.0)
    focus = bpy.data.objects.new("CTL-focus", None)
    bpy.context.scene.collection.objects.link(focus)
    focus.location = (0, 0, 0.06)
    cam.data.dof.focus_object = focus
    cam.data.dof.aperture_fstop = 8.0
    fk = ([(1, (0, 0.22, 0.20), "linear")] if mode == "hook"
          else [(1, (0, 0, 0.07), "linear"), (40, (0, 0, 0.07), "linear"), (100, (0, 0.2, 0.2), "inOutSine")])
    bake(focus, "location", n, lambda f: track(fk, f))
    for f in range(1, n + 1):
        x, y, z, tz = track(ck, f)
        cam.location = (x, y, z)
        look_at(cam, (0, 0.30 if mode == "hook" else 0.0, tz))
        cam.keyframe_insert("location", frame=f)
        cam.keyframe_insert("rotation_euler", frame=f)
        k = track(on, f)
        led.data.energy = 9.0 * k
        led.data.keyframe_insert("energy", frame=f)
        core_bsdf.inputs["Emission Strength"].default_value = 3.0 * k
        core_bsdf.inputs["Emission Strength"].keyframe_insert("default_value", frame=f)
        fil.inputs["Strength"].default_value = 40.0 * k
        fil.inputs["Strength"].keyframe_insert("default_value", frame=f)
    return anc


# ---------------------------------------------------------------- export

def dump_anchors(anc, path):
    s = bpy.context.scene
    cam = s.camera
    W, H = 1080, 1920
    out = {"width": W, "height": H, "fps": s.render.fps, "frames": []}
    for f in range(s.frame_start, s.frame_end + 1):
        s.frame_set(f)
        row = {}
        for k, e in anc.items():
            p = world_to_camera_view(s, cam, e.matrix_world.translation)
            row[k] = [round(p.x * W, 1), round((1 - p.y) * H, 1), round(p.z, 4)]
        out["frames"].append(row)
    with open(path, "w") as fh:
        json.dump(out, fh)


def main():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    ap = argparse.ArgumentParser()
    ap.add_argument("--shot", required=True, choices=list(SHOTS))
    ap.add_argument("--out", required=True)
    ap.add_argument("--still", type=int)
    ap.add_argument("--scale", type=int, default=100)
    ap.add_argument("--samples", type=int, default=48)
    ap.add_argument("--frames")
    ap.add_argument("--blend")
    ap.add_argument("--no-render", action="store_true")
    args = ap.parse_args(argv)
    n = SHOTS[args.shot]
    if args.shot == "orbit":
        anc = shot_orbit(n, args)
    elif args.shot == "explode":
        anc = shot_explode(n, args)
    else:
        anc = shot_wall(n, args, args.shot)
    s = bpy.context.scene
    os.makedirs(args.out, exist_ok=True)
    if args.blend:
        bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(args.blend))
    if args.still:
        s.frame_set(args.still)
        s.render.filepath = os.path.join(os.path.abspath(args.out), f"still_{args.shot}_{args.still:04d}.png")
        bpy.ops.render.render(write_still=True)
        return
    dump_anchors(anc, os.path.join(args.out, "anchors.json"))
    if args.no_render:
        return
    if args.frames:
        a, b = (int(x) for x in args.frames.split(":"))
        s.frame_start, s.frame_end = a, b
    s.render.filepath = os.path.join(os.path.abspath(args.out), "f_####")
    s.render.use_overwrite = False
    s.render.use_placeholder = True
    bpy.ops.render.render(animation=True)


main()
