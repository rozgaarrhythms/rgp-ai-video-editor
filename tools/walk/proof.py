#!/usr/bin/env python3
"""Capture a real web page as a proof plate, with the quoted line located.

    python3 tools/walk/proof.py <out.png> <url> ["exact text on the page"] [--w 640] [--h 1500]

Chrome's own text fragment (#:~:text=) scrolls to the quote and tints it. This reads the tint back as
rectangles, removes it from the image, and writes <out>.json with the rects, so the composition can sweep
its own highlight across the real line instead of trusting a hand-placed box.
"""
import json, os, subprocess, sys, tempfile, urllib.parse
import numpy as np
from PIL import Image

CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
out, url = sys.argv[1], sys.argv[2]
args = sys.argv[3:]
h = int(args[args.index("--h") + 1]) if "--h" in args else 1500
w = int(args[args.index("--w") + 1]) if "--w" in args else 640      # a phone-width page: the text fills a 9:16 frame
text = next((a for a in args if not a.startswith("--") and not a.isdigit()), None)
if text:
    url += "#:~:text=" + urllib.parse.quote(text, safe="")
prof = tempfile.mkdtemp(prefix="walkproof")
subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars", f"--window-size={w},{h}",
                "--force-device-scale-factor=2", "--virtual-time-budget=10000",
                # light scheme: docs sites default to dark, and the Proof selection sweep only inverts correctly on a light page
                "--blink-settings=preferredColorScheme=1", f"--user-data-dir={prof}",
                f"--screenshot={out}", url], capture_output=True, timeout=120)
im = np.asarray(Image.open(out).convert("RGB")).astype(np.float32)
r, g, b = im[..., 0], im[..., 1], im[..., 2]
# the tint is a pale lilac: blue highest, green lowest
tint = (b > 235) & (r > 205) & (g > 185) & (g < 232) & (b - g > 18) & (r - g > 4)
rects = []
rows = tint.sum(1)
y = 0
H, W = tint.shape
while y < H:
    if rows[y] > 60:
        y0 = y
        while y < H and rows[y] > 60: y += 1
        cols = np.where(tint[y0:y].sum(0) > (y - y0) * 0.3)[0]
        if len(cols) and y - y0 > 14:
            rects.append([int(cols[0]), int(y0), int(cols[-1] - cols[0] + 1), int(y - y0)])
    y += 1
if rects:
    # divide the tint out inside the rects: text stays, the lilac goes back to the page colour
    samp = im[tint]
    col = np.median(samp, axis=0)
    for x, y0, w, hh in rects:
        reg = im[y0:y0 + hh, x:x + w]
        im[y0:y0 + hh, x:x + w] = np.clip(reg / col * 255.0, 0, 255)
    Image.fromarray(im.astype(np.uint8)).save(out)
json.dump({"w": W, "h": H, "rects": rects, "url": sys.argv[2], "text": text}, open(os.path.splitext(out)[0] + ".json", "w"))
print(out, W, H, "rects", rects)
