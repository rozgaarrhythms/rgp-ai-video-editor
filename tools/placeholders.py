#!/usr/bin/env python3
"""Fill a template's empty media slots with labelled grey placeholders, so it previews before you have footage.

    python3 tools/placeholders.py --list            # media folders and how many slots each has
    python3 tools/placeholders.py yap               # fill public/yap/
    python3 tools/placeholders.py apple linkedin    # several ("all" fills every template)
    python3 tools/placeholders.py clips v2 --project lumos/motion      # another Remotion project
    python3 tools/placeholders.py yap --clean       # remove the placeholders again (never your own files)

Sizes and durations come from the project's media-slots.json, measured on the original videos.
Existing files are never overwritten: drop your own media in under the same name and it wins.
"""
import argparse
import json
import subprocess
import sys
import tempfile
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
RR = "Reels/rr-reel-template"
FONT = ROOT / RR / "public/fonts/PlusJakartaSans-Var.ttf"


def card(name, w, h, clear=False):
    """Grey card with the slot name. For cut-outs: a transparent frame with a person-shaped blob."""
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0) if clear else (58, 58, 62, 255))
    d = ImageDraw.Draw(im)
    if clear:
        u, cx = min(w, h), w / 2
        d.ellipse((cx - u * .13, h * .18, cx + u * .13, h * .18 + u * .32), fill=(150, 150, 156, 255))
        d.rounded_rectangle((cx - u * .32, h * .18 + u * .36, cx + u * .32, h + u * .2), int(u * .16), fill=(120, 120, 126, 255))
    else:
        d.rectangle((0, 0, w - 1, h - 1), outline=(240, 49, 61, 255), width=max(2, min(w, h) // 160))
    size = max(10, int(min(w / max(8, len(name)) * 1.5, h / 6)))
    d.text((w / 2, h / 2), name, font=ImageFont.truetype(str(FONT), size), fill=(255, 255, 255, 255), anchor="mm")
    return im


def make(rel, PUB, SLOTS):
    out, s = PUB / rel, SLOTS[rel]
    if out.exists():
        return None
    out.parent.mkdir(parents=True, exist_ok=True)
    ext = out.suffix.lower()
    if ext == ".svg":
        out.write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {s["w"]} {s["h"]}"><circle cx="50%" cy="50%" r="45%" fill="#8a8a90"/></svg>')
        return rel
    if "s" not in s:
        im = card(out.name, s["w"], s["h"], "matte" in rel)
        (im if ext == ".png" else im.convert("RGB")).save(out)
        return rel
    dur = str(max(0.5, s["s"]))
    silent = ["-f", "lavfi", "-t", dur, "-i", "anullsrc=r=48000:cl=stereo"]
    if "w" not in s:
        cmd = silent
    else:
        w, h = s["w"] // 2 * 2, s["h"] // 2 * 2
        with tempfile.NamedTemporaryFile(suffix=".png", delete=False) as t:
            card(out.name, w, h, ext == ".webm").save(t.name)
        cmd = ["-loop", "1", "-framerate", "5", "-t", dur, "-i", t.name, *(silent if s.get("audio") else [])]
        cmd += (["-c:v", "libvpx-vp9", "-pix_fmt", "yuva420p", "-deadline", "realtime", "-cpu-used", "8", "-b:v", "400k"] if ext == ".webm"
                else ["-c:v", "libx264", "-preset", "ultrafast", "-pix_fmt", "yuv420p"])
        cmd += ["-shortest"] if s.get("audio") else []
    r = subprocess.run(["ffmpeg", "-v", "error", "-n", *cmd, str(out)], capture_output=True, text=True)
    if "w" in s:
        Path(t.name).unlink()
    if r.returncode:
        out.unlink(missing_ok=True)
        sys.exit(f"{rel}: {r.stderr[-400:]}")
    return rel


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("folders", nargs="*")
    ap.add_argument("--list", action="store_true")
    ap.add_argument("--clean", action="store_true")
    ap.add_argument("--project", default=RR, help="Remotion project folder with a media-slots.json")
    a = ap.parse_args()
    PUB = ROOT / a.project / "public"
    SLOTS = json.loads((ROOT / a.project / "media-slots.json").read_text())
    MADE = PUB / ".placeholders.json"
    if a.list or not a.folders:
        for k, n in sorted(Counter(k.split("/")[0] for k in SLOTS).items()):
            print(f"{n:4d}  {k}")
        return
    made = set(json.loads(MADE.read_text())) if MADE.exists() else set()
    pick = [k for k in SLOTS if a.folders == ["all"] or k.split("/")[0] in a.folders]
    if not pick:
        sys.exit("no such folder; try --list")
    if a.clean:
        gone = made & set(pick)
        for k in gone:
            (PUB / k).unlink(missing_ok=True)
        made -= gone
        print(f"removed {len(gone)}")
    else:
        with ThreadPoolExecutor(4) as ex:
            new = [k for k in ex.map(lambda k: make(k, PUB, SLOTS), pick) if k]
        made |= set(new)
        print(f"made {len(new)}, kept {len(pick) - len(new)} existing")
    MADE.write_text(json.dumps(sorted(made)))


if __name__ == "__main__":
    main()
