#!/usr/bin/env python3
"""Proof capture for pages where a #:~:text= fragment breaks the render (code.visualstudio.com returned a blank page).

    python3 tools/walk/proof_dom.py <out.png> <url> <element id to scroll to, or - for the quote itself> "<exact text on the page>"

Playwright, light scheme, 640 CSS px at 2x like proof.py; the quote is located with a DOM Range, so the rects are
measured from layout instead of read back from a tint. Writes <out>.json in the same shape as proof.py."""
import json, sys
from playwright.sync_api import sync_playwright
out, url, anchor, quote = sys.argv[1:5]
with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome")
    pg = b.new_page(viewport={"width": 640, "height": 1500}, device_scale_factor=2, color_scheme="light")
    # "networkidle" never fires on sites with live analytics (runway.com timed out); load + settle instead
    pg.goto(url, wait_until="load", timeout=60000)
    pg.wait_for_timeout(4000)
    if anchor == "-":   # no id on the page (runway.com): scroll the quote's own scroll container to it
        pg.evaluate("""(q) => { const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n;
          while ((n = w.nextNode())) { if (n.textContent.indexOf(q) < 0) continue;
            const el = n.parentElement; let p = el.parentElement;
            while (p && !(p.scrollHeight > p.clientHeight + 4 && /(auto|scroll)/.test(getComputedStyle(p).overflowY))) p = p.parentElement;
            const top = el.getBoundingClientRect().top;
            if (p) p.scrollTop += top - 420; else window.scrollBy(0, top - 420);
            return; } }""", quote)
    else:
        pg.evaluate(f"document.getElementById('{anchor}').scrollIntoView({{block:'start'}}); window.scrollBy(0,-260)")
    pg.wait_for_timeout(800)
    rects = pg.evaluate("""(q) => {
      const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      let n; while ((n = w.nextNode())) { const i = n.textContent.indexOf(q); if (i >= 0) {
        const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + q.length);
        return [...r.getClientRects()].map(x => [x.left, x.top, x.width, x.height].map(v => Math.round(v * 2))); } }
      return []; }""", quote)
    pg.screenshot(path=out)
    b.close()
json.dump({"w": 1280, "h": 3000, "rects": rects, "url": url, "text": quote}, open(out[:-4] + ".json", "w"))
print(out, rects)
