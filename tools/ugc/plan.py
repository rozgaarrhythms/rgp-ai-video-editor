#!/usr/bin/env python3.13
"""UGC Sticker planner: place every sticker clear of his eyes and mouth, inside the Instagram safe zone.

    python3 tools/ugc/plan.py "<episode folder>"

Reads   <folder>/walk.json (src), <folder>/stickers.json (hand-authored: what, when, how big),
        <folder>/data/face.json (eyes / mouth boxes over time, output px, from the base layer)
Writes  src/<Src>/stickers.ts, <folder>/cues.json (one soft pop per sticker entrance)
Fails   loudly if a sticker cannot fit without touching his eyes or mouth.

stickers.json: {"headline": ["line 1", "line 2"], "headline_to": 3.9,
                "stickers": [{"id", "kind": img|clip|brand|pill, "src"|"brand"|"text", "t": [in, out],
                              "w": [max, min], "ar": width/height, "pref": "low"|"side", "tilt": deg}]}
"""
import json, math, os, sys

ROOT = os.path.abspath(sys.argv[1])
PROJ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
CFG = json.load(open(os.path.join(ROOT, "walk.json")))
SPEC = json.load(open(os.path.join(ROOT, "stickers.json")))
FACE = json.load(open(os.path.join(ROOT, "data", "face.json")))
EDL = json.load(open(os.path.join(ROOT, "data", "edl.json")))

SAFE = dict(l=80, r=1000, t=250, b=1500, rLow=887, lowY=860)
TOP = 430            # below the caption band (y 262 to ~400)
HEAD_BOTTOM = 560    # the headline block, while it is up
MARGIN = SPEC.get("margin", 40)   # around eyes and mouth; V2 uses 16 so chin, straps and shoulders can be covered
TILTS = [4.0, -5.0, 3.0, -4.0, 5.0, -3.0]


def inter(a, b):
    return not (a[2] <= b[0] or b[2] <= a[0] or a[3] <= b[1] or b[3] <= a[1])


FRAME = SPEC.get("frame", {"s": 1.0, "x": 0, "y": 0})


def framed(x, y, t):
    """where a base-layer pixel lands on screen: Head is translate(x,y) scale(s) about (540, 576), s creeping 0.006/s to +0.035"""
    s = FRAME["s"] + min(0.035, t * 0.006)
    return 540 + (x - 540) * s + FRAME.get("x", 0), 576 + (y - 576) * s + FRAME.get("y", 0)


def danger(t0, t1):
    """union of eyes and mouth boxes while the sticker is up (plus a beat either side), in screen px"""
    boxes = []
    for f in FACE:
        if t0 - 0.15 <= f["t"] <= t1 + 0.15:
            for k in ("eyes", "mouth"):
                ax, ay, bx, by = f[k]
                x0, y0 = framed(ax, ay, f["t"]); x1, y1 = framed(bx, by, f["t"])
                boxes.append((x0 - MARGIN, y0 - MARGIN, x1 + MARGIN, y1 + MARGIN))
    if not boxes:
        raise SystemExit(f"no face samples between {t0} and {t1}")
    return boxes


def fit(st, t0, t1, others, tilt, w):
    boxes = danger(t0, t1)
    h = w / st["ar"]
    rad = math.radians(abs(tilt))
    bw, bh = w * math.cos(rad) + h * math.sin(rad), w * math.sin(rad) + h * math.cos(rad)
    top = max(TOP, HEAD_BOTTOM if t0 < SPEC.get("headline_to", 0) else TOP)
    cands = []
    y = top
    while y + bh <= SAFE["b"]:
        right = SAFE["rLow"] if y + bh > SAFE["lowY"] else SAFE["r"]
        x = SAFE["l"]
        while x + bw <= right:
            r = (x, y, x + bw, y + bh)
            if not any(inter(r, b) for b in boxes) and not any(inter(r, o) for o in others):
                cx = x + bw / 2
                if st.get("pref", "low") == "low":
                    score = (y + bh) * 1.0 - abs(cx - 540) * 0.6
                else:
                    score = abs(cx - 540) * 1.0 + (y + bh) * 0.2
                cands.append((score, r))
            x += 6
        y += 6
    if not cands:
        return None
    (x0, y0, x1, y1) = max(cands)[1]
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    return dict(x=round(cx - w / 2, 1), y=round(cy - h / 2, 1), w=round(w, 1), h=round(h, 1)), (x0, y0, x1, y1)


def place(st, others, tilt):
    """biggest size first; if even the minimum cannot clear his eyes and mouth, shift the sticker later
    (up to max_shift s, same duration) before giving up. Never shrinks below the minimum."""
    t0, t1 = st["t"]
    wmax, wmin = st["w"]
    sizes = list(range(int(wmax), int(wmin), -10)) + [wmin]
    shift = 0.0
    while shift <= st.get("max_shift", 0.0) + 1e-6:
        for w in sizes:
            got = fit(st, t0 + shift, t1 + shift if st.get("shift_end", True) else t1, others, tilt, w)
            if got:
                return got[0], got[1], shift
        shift += 0.1
    for w in range(int(wmin) - 10, 249, -10):      # capped by the safe zone: largest that still clears eyes and mouth
        got = fit(st, t0, t1, others, tilt, w)
        if got:
            print(f"  ({st['id']} CAPPED at {w} px: nothing from {wmin} px up clears his mouth inside y 1500, even shifted {st.get('max_shift', 0)} s)")
            return got[0], got[1], 0.0
    raise SystemExit(f"sticker {st['id']} ({t0}-{t1}s) does not fit anywhere clear of his eyes and mouth")


def main():
    total = EDL["duration"]
    out, placed, cues = [], [], []
    for i, st in enumerate(SPEC["stickers"]):
        t0, t1 = st["t"]
        t1 = min(t1, total)
        tilt = st.get("tilt", TILTS[i % len(TILTS)])
        others = [p["bbox"] for p in placed if not (p["t1"] <= t0 or t1 <= p["t0"])]
        if len(others) >= 2:
            raise SystemExit(f"sticker {st['id']}: more than two stickers would be on screen at once")
        geo, bbox, sh = place(dict(st, t=[t0, t1]), [(o[0] - 20, o[1] - 20, o[2] + 20, o[3] + 20) for o in others], tilt)
        if sh:
            t0, t1 = round(t0 + sh, 2), round(min(total, t1 + sh) if st.get("shift_end", True) else t1, 2)
            print(f"  ({st['id']} shifted {sh:+.1f} s to clear his mouth)")
        placed.append(dict(t0=t0, t1=t1, bbox=bbox))
        rec = dict(id=st["id"], kind=st["kind"], src=st.get("src", ""), brand=st.get("brand", ""),
                   text=st.get("text", ["", ""]), **{"from": t0, "to": t1}, **geo, tilt=tilt)
        out.append(rec)
        cues.append({"t": round(t0, 3), "f": "pop.mp3", "db": st.get("pop_db", -15)})
        print(f"  {st['id']:8s} {t0:6.2f}-{t1:6.2f}s  {geo['w']:.0f}x{geo['h']:.0f} at ({geo['x']:.0f},{geo['y']:.0f}) tilt {tilt:+.0f}")
    hl = SPEC.get("headline")
    ts = os.path.join(PROJ, "Reels", "rr-reel-template", "src", CFG["src"], "stickers.ts")
    L = ["// generated by tools/ugc/plan.py. Do not edit; change stickers.json.",
         "import { StickerT } from '../Ugc/kit';",
         f"export const HEADLINE: [string, string] = {json.dumps(hl)};",
         f"export const HEADLINE_TO = {SPEC.get('headline_to', 3.9)};",
         f"export const FRAME = {json.dumps(FRAME)};",
         "export const STICKERS: StickerT[] = " + json.dumps(out, indent=1) + ";", ""]
    open(ts, "w").write("\n".join(L))
    json.dump(cues, open(os.path.join(ROOT, "cues.json"), "w"), indent=1)
    print(f"wrote {ts} ({len(out)} stickers) and cues.json ({len(cues)} pops); none touches his eyes or mouth, all inside x 80-1000 (887 below y 860), y {TOP}-1500, margin {MARGIN} px")


if __name__ == "__main__":
    main()
