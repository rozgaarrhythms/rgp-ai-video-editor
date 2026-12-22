#!/usr/bin/env python3.13
"""Proof capture that measures the quote from the pixels, for pages where DOM rects lie.

    python3 tools/walk/proof_scan.py <out_dir> <name> <url> "<exact quote>" [<name> "<quote>" ...]

Scrolls the page's real scroll container (runway.com scrolls a div, not the window) in steps, screenshots each
viewport (640 CSS px at 2x, light scheme, like proof.py), reads every frame with Apple Vision OCR (tools/walk/ocr),
and for each quote keeps the frame where the quote's lines are found highest-but-fully on screen. Writes
<out_dir>/<name>.png and <name>.json in proof.py's shape: {"w","h","rects":[[x,y,w,h],...],"url","text"}.
"""
import json, os, re, subprocess, sys, tempfile
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
OCR = os.path.join(HERE, "ocr")
if not os.path.exists(OCR):
    subprocess.run(["swiftc", "-O", os.path.join(HERE, "ocr.swift"), "-o", OCR], check=True)

out_dir, url = sys.argv[1], sys.argv[3]
pairs = [(sys.argv[2], sys.argv[4])] + list(zip(sys.argv[5::2], sys.argv[6::2]))
norm = lambda s: re.sub(r"[^a-z0-9%]+", " ", s.lower()).strip()

tmp = tempfile.mkdtemp(prefix="proofscan")
frames = []
with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome")
    pg = b.new_page(viewport={"width": 640, "height": 1500}, device_scale_factor=2, color_scheme="light")
    pg.goto(url, wait_until="load", timeout=60000)
    pg.wait_for_timeout(4000)
    # fixed / sticky overlays (cookie banners, sticky headers) are hidden in OUR screenshot only, the same way
    # 070's capture.py does it. Nothing is clicked: no consent choice is made on the site.
    pg.evaluate("""() => document.querySelectorAll('body *').forEach(e => {
      const p = getComputedStyle(e).position; if (p === 'fixed' || p === 'sticky') e.style.visibility = 'hidden'; })""")
    # consent SDKs (OneTrust and the like) draw in their own containers; hide those too (display only, no click)
    pg.add_style_tag(content="#onetrust-consent-sdk,#onetrust-banner-sdk,.onetrust-pc-dark-filter,[id*=cookie],[class*=cookie],"
                     "[id*=Cookie],[class*=Cookie],[id*=consent],[class*=consent],[aria-label*=cookie i],[aria-label*=consent i]"
                     "{display:none!important}")
    pg.wait_for_timeout(500)
    total = pg.evaluate("""() => { let best = document.scrollingElement;
      document.querySelectorAll('*').forEach(e => { if (e.scrollHeight > e.clientHeight + 4 && /(auto|scroll)/.test(getComputedStyle(e).overflowY)
        && e.scrollHeight > best.scrollHeight) best = e; });
      window.__sc = best; return best.scrollHeight; }""")
    y = 0
    while y < total:
        pg.evaluate(f"window.__sc.scrollTop = {y}")
        pg.wait_for_timeout(600)
        f = os.path.join(tmp, f"f{y:06d}.png")
        pg.screenshot(path=f)
        frames.append(f)
        y += 1100
    b.close()

for name, quote in pairs:
    q = norm(quote)
    best = None
    for f in frames:
        lines = json.loads(subprocess.run([OCR, f], capture_output=True, text=True).stdout or "[]")
        lines.sort(key=lambda l: (l[1], l[0]))
        # consecutive OCR lines whose joined text contains the whole quote; keep only lines that carry part of it
        for i in range(len(lines)):
            joined, used = "", []
            for j in range(i, min(i + 6, len(lines))):
                joined = (joined + " " + norm(lines[j][4])).strip(); used.append(lines[j])
                if q in joined:
                    # drop leading lines that the quote doesn't need (the scan starts wherever it first fits)
                    while len(used) > 1 and q in " ".join(norm(l[4]) for l in used[1:]):
                        used = used[1:]
                    top = used[0][1]
                    if 300 <= top <= 2400 and (best is None or abs(top - 1100) < abs(best[0] - 1100)):
                        best = (top, f, [[l[0], l[1], l[2], l[3]] for l in used])
                    break
    if not best:
        print(f"{name}: quote NOT FOUND on any frame"); continue
    _, f, rects = best
    dst = os.path.join(out_dir, name + ".png")
    subprocess.run(["cp", f, dst])
    json.dump({"w": 1280, "h": 3000, "rects": rects, "url": url, "text": quote}, open(dst[:-4] + ".json", "w"))
    print(f"{name}: {len(rects)} line(s) at y {rects[0][1]} -> {dst}")
