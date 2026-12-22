#!/usr/bin/env python3
"""Render a Blender preset to an MP4. No AI in this path.

  python3 tools/blender/render.py title_reveal --params p.json --out shot.mp4
  python3 tools/blender/render.py turntable --set duration=3 --set color='"#0D0D0D"' --out t.mp4
  python3 tools/blender/render.py iso_diagram --still 60 --out frame.png     # one frame
  python3 tools/blender/render.py --storyboard storyboard.md --outdir build/  # every shot

Params resolve as: preset PARAMS < --params file < --set overrides. The
resolved set is written next to the output as <out>.params.json, so any shot
can be re-rendered exactly.
"""
import argparse
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import time

HERE = os.path.dirname(os.path.abspath(__file__))
PRESETS = os.path.join(HERE, "presets")
BLENDER = shutil.which("blender") or "/opt/homebrew/bin/blender"


def preset_path(name):
    p = name if name.endswith(".py") else os.path.join(PRESETS, f"{name}.py")
    if not os.path.exists(p):
        have = sorted(f[:-3] for f in os.listdir(PRESETS) if f.endswith(".py"))
        sys.exit(f"no preset '{name}'. Presets: {', '.join(have)}")
    return os.path.abspath(p)


def preset_defaults(path):
    """Read PARAMS without bpy: exec only the dict literal."""
    src = open(path).read()
    m = re.search(r"^PARAMS\s*=\s*(\{.*?^\})", src, re.S | re.M)
    if not m:
        sys.exit(f"{path} has no top-level PARAMS dict")
    return eval(m.group(1), {"__builtins__": {}}, {"True": True, "False": False, "None": None})


def resolve(name, params=None, sets=()):
    path = preset_path(name)
    p = dict(preset_defaults(path))
    p.setdefault("fps", 30)
    p.setdefault("samples", 32)
    if params:
        p.update(params)
    for kv in sets:
        k, _, v = kv.partition("=")
        try:
            p[k] = json.loads(v)
        except json.JSONDecodeError:
            p[k] = v
    given = set(params or {}) | {kv.partition("=")[0] for kv in sets}
    unknown = given - set(preset_defaults(path)) - {"fps", "samples", "width", "height",
                                                               "view_transform", "motion_blur", "raytracing"}
    if unknown:
        print(f"warning: {os.path.basename(path)} ignores params {sorted(unknown)}", file=sys.stderr)
    return path, p


def render(name, params, out, still=None, scale=100, keep=False):
    path, p = resolve(name, params.get("_file"), params.get("_sets", ()))
    out = os.path.abspath(out)
    os.makedirs(os.path.dirname(out), exist_ok=True)
    work = tempfile.mkdtemp(prefix="rr3d-")
    pj = os.path.join(work, "params.json")
    json.dump(p, open(pj, "w"), indent=2)
    cmd = [BLENDER, "-b", "--factory-startup", "--python-exit-code", "1",
           "-P", os.path.join(HERE, "lib", "run_preset.py"), "--", path, pj, work, "--scale", str(scale)]
    if still is not None:
        cmd += ["--still", str(still)]
    t = time.time()
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode != 0 or "RR3D-OK" not in r.stdout:
        sys.stderr.write(r.stdout[-4000:] + r.stderr[-4000:])
        sys.exit(f"blender failed on {name} (frames kept in {work})")
    if still is not None:
        shutil.move(os.path.join(work, f"still_{still:04d}.png"), out)
    else:
        enc = ["ffmpeg", "-y", "-loglevel", "error", "-framerate", str(p["fps"]),
               "-i", os.path.join(work, "frame_%04d.png"), "-c:v", "libx264", "-preset", "slow",
               "-crf", "16", "-pix_fmt", "yuv420p", "-movflags", "+faststart", out]
        subprocess.run(enc, check=True)
    json.dump({"preset": os.path.basename(path)[:-3], **p}, open(out + ".params.json", "w"), indent=2)
    if not keep:
        shutil.rmtree(work, ignore_errors=True)
    print(f"{name}: {out} ({time.time() - t:.0f}s)")
    return out


# ---------------------------------------------------------------- storyboard

SHOT = re.compile(r"^##\s+Shot\s+(\S+)(.*?)(?=^##\s+Shot\s|\Z)", re.S | re.M)


def parse_storyboard(path):
    shots = []
    for sid, body in SHOT.findall(open(path).read()):
        field = lambda k: (re.search(rf"^\s*[-*]?\s*\**{k}\**\s*:\s*\**\s*(.+)$", body, re.M | re.I) or [None, ""])[1].strip()
        preset = field("preset").strip("`")
        if not preset or preset.startswith("<"):
            continue
        js = re.search(r"```json\s*(\{.*?\})\s*```", body, re.S)
        params = json.loads(js.group(1)) if js else {}
        dur = field("duration").rstrip("s ")
        if dur and not dur.startswith("<"):
            params["duration"] = float(dur)
        shots.append({"id": sid, "preset": preset, "params": params, "vo": field("vo")})
    return shots


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("preset", nargs="?")
    ap.add_argument("--params", help="JSON file of overrides")
    ap.add_argument("--set", action="append", default=[], metavar="KEY=JSON", help="one override, repeatable")
    ap.add_argument("--out", help="output .mp4 (or .png with --still)")
    ap.add_argument("--still", type=int, help="render this one frame to PNG")
    ap.add_argument("--scale", type=int, default=100, help="resolution percent, 50 for a quick look")
    ap.add_argument("--storyboard", help="render every shot in a storyboard.md")
    ap.add_argument("--outdir", default=".", help="where storyboard shots land")
    ap.add_argument("--list", action="store_true", help="list presets and their PARAMS")
    ap.add_argument("--keep", action="store_true", help="keep the PNG frames")
    a = ap.parse_args()

    if a.list:
        for f in sorted(os.listdir(PRESETS)):
            if f.endswith(".py"):
                print(f"\n{f[:-3]}\n" + json.dumps(preset_defaults(os.path.join(PRESETS, f)), indent=2))
        return
    if a.storyboard:
        shots = parse_storyboard(a.storyboard)
        if not shots:
            sys.exit("no filled shots found (each needs '## Shot NN' and a 'preset:' line)")
        for s in shots:
            render(s["preset"], {"_file": s["params"]}, os.path.join(a.outdir, f"shot-{s['id']}.mp4"),
                   scale=a.scale, keep=a.keep)
        return
    if not a.preset or not a.out:
        ap.error("need a preset and --out")
    overrides = json.load(open(a.params)) if a.params else None
    render(a.preset, {"_file": overrides, "_sets": a.set}, a.out, a.still, a.scale, a.keep)


if __name__ == "__main__":
    main()
