#!/usr/bin/env python3.13
"""POV 1.2 page captures for a FIXED screen (no zoom, no pan in the edit).

Each POV shows the page in a browser viewport of fixed CSS width at a fixed device scale (browser zoom).
Scrolling is rendered later by cropping a TALL capture of the same viewport width: the pixels of a
scroll are a translation of the page, so a crop of a tall capture is what a scroll shows. Hover states
(tooltips) and tab states are separate tall captures. Element rects for the highlighter are saved too.

    python3 tools/pov12/capture_pages.py <out_dir> <job.json>

job.json: {"url":..., "css_width":385, "dpr":3, "tall_css":2200, "anchor_js":"<js returning an element>",
           "anchor_offset_css":-900, "hide_sticky":true, "hide_panels":false,
           "states":[{"name":"none"}, {"name":"fable","hover":"<aria substring>"}, {"name":"tbs","click_text":"..."}],
           "rects":{"name": "<js returning [x,y,w,h] list in CSS px relative to the viewport>"}}
"""
import json, os, sys
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import cdp as C

HIDE_STICKY = """() => {
  for (const e of document.querySelectorAll('body *')) {
    const p = getComputedStyle(e).position;
    if ((p === 'fixed' || p === 'sticky') && !e.closest('#vg-tooltip-element')) e.style.setProperty('visibility', 'hidden', 'important');
  }
}"""
CSS_BASE = "html::-webkit-scrollbar, *::-webkit-scrollbar { display: none !important; } * { scrollbar-width: none !important; cursor: none !important; }"
CSS_PANELS = "div[class*='group col-span-full'] { visibility: hidden !important; }"

# JS helpers available to rect expressions
HELPERS = """() => {
window.__rr_rect = e => { const b = e.getBoundingClientRect(); return [b.left, b.top, b.width, b.height]; };
window.__rr_phrase = (root, phrase) => {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let full = '', nodes = [];
  while (walker.nextNode()) { nodes.push([walker.currentNode, full.length]); full += walker.currentNode.textContent; }
  const norm = s => s.replace(/[\\u2010-\\u2015\\u00a0]/g, m => (m === '\\u00a0' ? ' ' : '-'));
  const i = norm(full).indexOf(norm(phrase));
  if (i < 0) return null;
  const j = i + phrase.length;
  const r = document.createRange();
  for (const [n, off] of nodes) {
    const L = n.textContent.length;
    if (off <= i && i <= off + L) r.setStart(n, i - off);
    if (off <= j && j <= off + L) { r.setEnd(n, j - off); break; }
  }
  // one rect per visual line (merge fragments on the same line)
  const lines = [];
  for (const b of r.getClientRects()) {
    if (b.width < 1) continue;
    const l = lines.find(x => Math.abs(x[1] - b.top) < 4);
    if (l) { const x1 = Math.max(l[0] + l[2], b.right); l[0] = Math.min(l[0], b.left); l[2] = x1 - l[0]; l[3] = Math.max(l[3], b.height); }
    else lines.push([b.left, b.top, b.width, b.height]);
  }
  return lines;
};
window.__rr_tip = text => {
  let best = null, area = 1e12;
  for (const e of document.querySelectorAll('body *')) {
    if (e.closest('svg')) continue;
    const t = (e.textContent || '').replace(/\s+/g, '');
    if (!t.includes(text.replace(/\s+/g, '')) || !t.includes('Effort')) continue;
    const b = e.getBoundingClientRect();
    if (b.width < 20 || b.height < 20) continue;
    if (b.width * b.height < area) { area = b.width * b.height; best = e; }
  }
  return best;
};
window.__rr_lines = (text) => { const t = __rr_tip(text); if (!t) return null;
  const leaves = [];
  const w = document.createTreeWalker(t, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) { const n = w.currentNode; if (!n.textContent.trim()) continue;
    const r = document.createRange(); r.selectNodeContents(n); const b = r.getBoundingClientRect();
    leaves.push([n.textContent.trim(), b.left, b.top, b.width, b.height]); }
  return {box: __rr_rect(t), leaves}; };
window.__rr_find = re => [...document.querySelectorAll('p,div,span,figcaption,em,i')].find(e => e.children.length === 0 && re.test(e.textContent));
}"""


def main():
    out, job = sys.argv[1], json.load(open(sys.argv[2]))
    os.makedirs(out, exist_ok=True)
    W, dpr, tall = job["css_width"], job["dpr"], job["tall_css"]
    meta = {"css_width": W, "dpr": dpr, "tall_css": tall, "states": {}}
    with sync_playwright() as p:
        b, pg = C.connect(p, job["url"])
        cdp = pg.context.new_cdp_session(pg)
        # pre-warm lazy media at the final width
        cdp.send("Emulation.setDeviceMetricsOverride", {"width": W, "height": 900, "deviceScaleFactor": dpr, "mobile": False})
        pg.wait_for_timeout(1200)
        total = pg.evaluate("document.documentElement.scrollHeight")
        y = 0
        while y < total:
            pg.evaluate(f"window.scrollTo(0,{y})"); pg.wait_for_timeout(120); y += 700
        pg.wait_for_timeout(2500)
        pg.add_style_tag(content=CSS_BASE + (CSS_PANELS if job.get("hide_panels") else ""))
        pg.evaluate(HELPERS)
        # tall viewport, anchored so the content we need is inside it
        cdp.send("Emulation.setDeviceMetricsOverride", {"width": W, "height": tall, "deviceScaleFactor": dpr, "mobile": False})
        pg.wait_for_timeout(1500)
        anchor_top = pg.evaluate(f"(() => {{ const e = ({job['anchor_js']}); return e.getBoundingClientRect().top + scrollY; }})()")
        scroll_y = max(0, anchor_top + job.get("anchor_offset_css", -400))
        pg.evaluate(f"window.scrollTo(0,{scroll_y})"); pg.wait_for_timeout(800)
        if job.get("hide_sticky"):
            pg.evaluate(HIDE_STICKY)
        pg.mouse.move(W - 2, tall - 2)  # parked, off any chart
        pg.wait_for_timeout(600)
        meta["scroll_y_css"] = scroll_y
        for st in job["states"]:
            name = st["name"]
            if "click_text" in st:
                loc = pg.get_by_text(st["click_text"], exact=True).first
                loc.click(); pg.wait_for_timeout(1500)
                pg.mouse.move(W - 2, tall - 2); pg.wait_for_timeout(500)
            if "hover" in st:
                c = pg.evaluate("""s => { const e = [...document.querySelectorAll('svg.marks path[role=graphics-symbol]')].find(p => (p.getAttribute('aria-label') || '').includes(s));
                                         const b = e.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; }""", st["hover"])
                pg.mouse.move(c[0] + 6, c[1] - 6, steps=4); pg.mouse.move(c[0], c[1], steps=4); pg.wait_for_timeout(900)
                st["hover_at_css"] = c
            if "pre_js" in st:
                pg.evaluate(st["pre_js"]); pg.wait_for_timeout(600)
            pg.evaluate(f"window.scrollTo(0,{scroll_y})"); pg.wait_for_timeout(300)
            path = os.path.join(out, f"{name}.png")
            import base64
            shot = cdp.send("Page.captureScreenshot", {"format": "png", "fromSurface": True})
            open(path, "wb").write(base64.b64decode(shot["data"]))
            rects = {}
            for rn, js in st.get("rects", {}).items():
                rects[rn] = pg.evaluate(f"(() => {{ {js} }})()")
            meta["states"][name] = {"png": f"{name}.png", "rects_css": rects, "hover_at_css": st.get("hover_at_css")}
            print(name, "captured", {k: v for k, v in rects.items()})
            if "hover" in st:
                pg.mouse.move(W - 2, tall - 2); pg.wait_for_timeout(500)
        json.dump(meta, open(os.path.join(out, "capture.json"), "w"), indent=1)


if __name__ == "__main__":
    main()
