"""Blender-side entry. render.py calls:

blender -b --factory-startup --python-exit-code 1 -P run_preset.py -- \
    <preset.py> <params.json> <frames_dir> [--still N] [--scale PCT]
"""
import importlib.util
import json
import os
import sys

import bpy

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import rr3d  # noqa: E402

argv = sys.argv[sys.argv.index("--") + 1:]
preset_path, params_path, frames_dir = argv[:3]
still = int(argv[argv.index("--still") + 1]) if "--still" in argv else None
scale = int(argv[argv.index("--scale") + 1]) if "--scale" in argv else 100

spec = importlib.util.spec_from_file_location("preset", preset_path)
mod = importlib.util.module_from_spec(spec)
spec.loader.exec_module(mod)

with open(params_path) as f:
    params = json.load(f)

scene = mod.build(params)
rr3d.linearize_all()
scene.render.resolution_percentage = scale
scene.render.image_settings.file_format = "PNG"
scene.render.image_settings.color_mode = "RGB"
scene.render.use_persistent_data = True
if scene.camera is None:
    raise RuntimeError("preset built no camera")

os.makedirs(frames_dir, exist_ok=True)
if still is not None:
    scene.frame_set(still)
    scene.render.filepath = os.path.join(frames_dir, f"still_{still:04d}.png")
    bpy.ops.render.render(write_still=True)
else:
    scene.render.filepath = os.path.join(frames_dir, "frame_")
    bpy.ops.render.render(animation=True)
print(f"RR3D-OK frames={scene.frame_end} out={frames_dir}")
