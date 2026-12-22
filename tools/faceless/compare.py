#!/usr/bin/env python3.13
"""Side-by-side sheet: a hand-built reference render vs the Faceless template rebuild, card for card.

    python3 tools/faceless/compare.py "<template folder>" <reference.mp4> <reference timeline.json> [--ours work/x.mp4]

The reference timeline is Motion Builder's data/timeline.json (beats + cta). Card k of the rebuild is paired with
reference beat k (the CTA counts as the last beat). Each card is sampled at 35% and 85% of its own span, so the
two sides show the same moment of the card even though the voice timing differs. Writes <folder>/work/side-by-side.jpg.
"""
import argparse, json, os, subprocess
from PIL import Image, ImageDraw

ap = argparse.ArgumentParser()
ap.add_argument("folder"); ap.add_argument("ref"); ap.add_argument("ref_tl"); ap.add_argument("--ours")
a = ap.parse_args()
F = os.path.abspath(a.folder)
ours = os.path.join(F, a.ours or json.load(open(os.path.join(F, "work/last_out.json")))["out"])
tl = json.load(open(os.path.join(F, "data/timeline.json")))
rt = json.load(open(a.ref_tl))
rb = [(b["s"], b["e"]) for b in rt["beats"]] + ([(rt["cta"]["s"], rt["cta"]["e"])] if rt.get("cta") else [])
ob = [(b["s"], b["e"], b["card"]) for b in tl["beats"]]
if len(rb) != len(ob):
    print(f"WARNING: reference has {len(rb)} cards, rebuild {len(ob)}; pairing the first {min(len(rb), len(ob))}")
W, H = 216, 384
def grab(src, t):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{max(0, t):.3f}", "-i", src, "-frames:v", "1", "-vf", f"scale={W}:{H}", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True).stdout
    return Image.frombytes("RGB", (W, H), raw)
rows = [("frame 0", 0.0, 0.0)]
for k, ((rs, re_), (s, e, card)) in enumerate(zip(rb, ob)):
    for f in (0.35, 0.85):
        rows.append((f"{k + 1:02d} {card} {int(f * 100)}%", rs + (re_ - rs) * f, s + (e - s) * f))
cols = 5
cw = 2 * W + 26
sheet = Image.new("RGB", (cols * cw + 10, ((len(rows) + cols - 1) // cols) * (H + 30) + 44), (18, 18, 18))
d = ImageDraw.Draw(sheet)
d.text((10, 12), f"left = reference {os.path.basename(a.ref)}   right = Faceless template {os.path.basename(ours)}", fill=(240, 240, 240))
for k, (lab, t1, t2) in enumerate(rows):
    x, y = (k % cols) * cw + 10, (k // cols) * (H + 30) + 44
    sheet.paste(grab(a.ref, t1), (x, y)); sheet.paste(grab(ours, t2), (x + W + 4, y))
    d.text((x, y + H + 6), f"{lab}  ref {t1:.1f}s | tpl {t2:.1f}s", fill=(210, 210, 210))
out = os.path.join(F, "work/side-by-side.jpg")
sheet.save(out, quality=86)
print("card starts (reference vs template):")
for k, ((rs, _), (s, _, card)) in enumerate(zip(rb, ob)):
    print(f"  {k + 1:2d} {card:15s} {rs:6.2f} {s:6.2f}  d={s - rs:+.2f}")
print(out)
