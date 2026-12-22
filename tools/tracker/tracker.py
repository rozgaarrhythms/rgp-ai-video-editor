#!/usr/bin/env python3
"""List every finished export (NNN-slug-V<n>.mp4) under Main Files- RR/ in video-tracker.json.

    python3 tools/tracker/tracker.py sync     # rewrite the list (the build tools call this after a render)
    python3 tools/tracker/tracker.py status   # print it
"""
import json
import re
import sys
from pathlib import Path

MAIN = Path(__file__).resolve().parents[2] / "Main Files- RR"
NAME = re.compile(r"(\d{3}[A-Z]?)-(.+)-V(\d+)\.mp4$")


def scan():
    latest = {}
    for p in MAIN.glob("*/*.mp4"):
        m = NAME.match(p.name)
        if m and int(m[3]) > latest.get(m[1] + m[2], {}).get("version", 0):
            latest[m[1] + m[2]] = {"id": m[1], "slug": m[2], "version": int(m[3]), "folder": p.parent.name, "file": p.name}
    return sorted(latest.values(), key=lambda v: v["id"], reverse=True)


if __name__ == "__main__":
    videos = scan()
    if "status" in sys.argv:
        print("\n".join(f"{v['id']}  V{v['version']}  {v['folder']}/{v['file']}" for v in videos) or "no exports yet")
    else:
        MAIN.mkdir(exist_ok=True)
        (MAIN / "video-tracker.json").write_text(json.dumps({"videos": videos}, indent=2) + "\n")
        print(f"tracker: {len(videos)} video(s)")
