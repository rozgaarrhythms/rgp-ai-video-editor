#!/usr/bin/env python3
"""One PNG with a row per clip and N frames across, for review.

  python3 tools/blender/contact_sheet.py tests/*.mp4 --out tests/contact-sheet.png
  python3 tools/blender/contact_sheet.py shot.mp4 --frames 6 --guides   # IG safe zone drawn

Needs only ffmpeg.
"""
import argparse
import json
import os
import shutil
import subprocess
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
FONT = os.path.join(HERE, "fonts", "PlusJakartaSans-ExtraBold.ttf")
CELL_W = 360        # 1080x1920 at a third


def duration(path):
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "json", path],
                       capture_output=True, text=True, check=True)
    return float(json.loads(r.stdout)["format"]["duration"])


def has_drawtext():
    r = subprocess.run(["ffmpeg", "-hide_banner", "-filters"], capture_output=True, text=True)
    return " drawtext " in r.stdout


def esc(s):
    return s.replace("\\", "\\\\").replace(":", "\\:").replace("'", "’")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("clips", nargs="+")
    ap.add_argument("--out", required=True)
    ap.add_argument("--frames", type=int, default=5)
    ap.add_argument("--guides", action="store_true", help="draw the IG safe zone (x 80-1000, y 250-1500)")
    a = ap.parse_args()

    work = tempfile.mkdtemp(prefix="rr3d-sheet-")
    label = has_drawtext()   # homebrew ffmpeg without freetype has none; rows are then in argument order
    n = 0
    for clip in a.clips:
        d = duration(clip)
        name = os.path.splitext(os.path.basename(clip))[0]
        for i in range(a.frames):
            t = d * (0.06 + 0.9 * i / max(1, a.frames - 1)) if a.frames > 1 else d / 2
            t = min(t, d - 0.05)
            vf = []
            if a.guides:
                vf += ["scale=1080:1920", "drawbox=x=80:y=250:w=920:h=1250:color=0x00C853@0.9:t=4",
                       "drawbox=x=887:y=860:w=113:h=640:color=0xFF1744@0.6:t=4"]
            vf.append(f"scale={CELL_W}:-2")
            if label:
                vf.append(f"drawtext=fontfile='{FONT}':text='{esc(name)}  {t:.1f}s':x=12:y=h-30:"
                   "fontsize=17:fontcolor=white:box=1:boxcolor=black@0.55:boxborderw=6")
            subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-ss", f"{t:.3f}", "-i", clip, "-frames:v", "1",
                            "-vf", ",".join(vf), os.path.join(work, f"c_{n:04d}.png")], check=True)
            n += 1
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-framerate", "1", "-i", os.path.join(work, "c_%04d.png"),
                    "-vf", f"tile={a.frames}x{len(a.clips)}:padding=8:margin=8:color=0x0D0D0D",
                    "-frames:v", "1", os.path.abspath(a.out)], check=True)
    shutil.rmtree(work, ignore_errors=True)
    for r, clip in enumerate(a.clips, 1):
        print(f"row {r}: {os.path.basename(clip)}")
    print(a.out)


if __name__ == "__main__":
    main()
