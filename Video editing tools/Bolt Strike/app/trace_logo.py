#!/usr/bin/env python3
"""Trace assets/logo.png into vector paths and write them into engine.js.

The logo is flat two-colour art, so tracing it keeps it razor sharp when the
ending scales it ~70x. Run this after swapping assets/logo.png.

    python3 app/trace_logo.py            # retrace, patch engine.js in place
    python3 app/trace_logo.py --print    # just print the block

Needs Pillow + numpy (the same interpreter Remotion/Playwright use has them; if
yours doesn't:  python3 -m pip install pillow numpy).
"""
from __future__ import annotations

import sys
from pathlib import Path

try:
    from PIL import Image
    import numpy as np
except ImportError:
    sys.exit("needs Pillow + numpy:  python3 -m pip install pillow numpy")

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "assets" / "logo.png"
ENGINE = ROOT / "app" / "engine.js"

UP = 6            # upsample for sub-pixel edges
EPS = 0.35        # Douglas-Peucker tolerance, original-pixel units
MARK_A = "/* LOGO_VEC:start */"
MARK_B = "/* LOGO_VEC:end */"


def dominant_two(rgb, mask):
    px = rgb[mask]
    cols, counts = np.unique(px.reshape(-1, 3), axis=0, return_counts=True)
    order = np.argsort(-counts)
    top = [tuple(int(c) for c in cols[i]) for i in order[:2]]
    # brighter one is the gold face, darker is the bronze shadow
    top.sort(key=sum)
    return top[1], top[0]  # gold, bronze


def largest_components(mask, min_frac=0.004):
    H, W = mask.shape
    lab = np.zeros((H, W), np.int32)
    seen = np.zeros((H, W), bool)
    out, cur = [], 0
    total = int(mask.sum())
    for sy, sx in np.argwhere(mask):
        if seen[sy, sx]:
            continue
        cur += 1
        stack = [(sy, sx)]
        seen[sy, sx] = True
        n = 0
        while stack:
            y, x = stack.pop()
            lab[y, x] = cur
            n += 1
            for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                ny, nx = y + dy, x + dx
                if 0 <= ny < H and 0 <= nx < W and mask[ny, nx] and not seen[ny, nx]:
                    seen[ny, nx] = True
                    stack.append((ny, nx))
        if n >= total * min_frac:
            out.append(cur)
    return lab, out


def trace_boundary(mask):
    H, W = mask.shape
    ys, xs = np.nonzero(mask)
    if len(ys) == 0:
        return []
    start = (int(ys.min()), int(xs[ys == ys.min()].min()))
    nb = [(-1, 0), (-1, 1), (0, 1), (1, 1), (1, 0), (1, -1), (0, -1), (-1, -1)]
    contour, cur, b, guard = [start], start, 6, 0
    while guard < 4_000_000:
        guard += 1
        hit = False
        for k in range(8):
            i = (b + 1 + k) % 8
            ny, nx = cur[0] + nb[i][0], cur[1] + nb[i][1]
            if 0 <= ny < H and 0 <= nx < W and mask[ny, nx]:
                b = (i + 5) % 8
                cur = (ny, nx)
                hit = True
                break
        if not hit:
            break
        if cur == start and len(contour) > 2:
            break
        contour.append(cur)
    return contour


def dp(points, eps):
    if len(points) < 3:
        return points

    def rec(pts):
        if len(pts) < 3:
            return pts
        a, b = np.array(pts[0], float), np.array(pts[-1], float)
        ab = b - a
        L = float(np.hypot(*ab))
        if L < 1e-9:
            d = np.array([np.hypot(*(np.array(p, float) - a)) for p in pts])
        else:
            def cross2(p):
                q = np.array(p, float) - a
                return abs(ab[0] * q[1] - ab[1] * q[0]) / L
            d = np.array([cross2(p) for p in pts])
        i = int(np.argmax(d))
        if d[i] > eps:
            return rec(pts[:i + 1])[:-1] + rec(pts[i:])
        return [pts[0], pts[-1]]

    n = len(points)
    h = n // 2
    return rec(points[:h + 1])[:-1] + rec(points[h:] + [points[0]])[:-1]


def path_for(mask):
    lab, comps = largest_components(mask)
    for cid in comps:
        c = trace_boundary(lab == cid)
        if len(c) < 4:
            continue
        pts = [(x / UP, y / UP) for (y, x) in c]
        simp = dp(pts, EPS)
        if len(simp) >= 3:
            return "M" + " L".join(f"{x:.2f},{y:.2f}" for x, y in simp), len(c), len(simp)
    return None, 0, 0


def main() -> int:
    if not SRC.is_file():
        return f"no {SRC}"
    im = Image.open(SRC).convert("RGBA")
    W0, H0 = im.size
    big = im.resize((W0 * UP, H0 * UP), Image.LANCZOS)
    a = np.asarray(big).astype(int)
    al, rgb = a[..., 3], a[..., :3]
    solid = al > 128
    gold, bronze = dominant_two(rgb, solid)
    d_gold = np.abs(rgb - np.array(gold)).sum(2)
    d_bronze = np.abs(rgb - np.array(bronze)).sum(2)
    mask_gold = solid & (d_gold <= d_bronze)

    sil, nb1, nv1 = path_for(solid)
    gld, nb2, nv2 = path_for(mask_gold)
    if not sil or not gld:
        return "trace failed (art is not a clean two-colour shape?)"
    print(f"  silhouette {nb1} boundary pts -> {nv1} vertices", file=sys.stderr)
    print(f"  gold face  {nb2} boundary pts -> {nv2} vertices", file=sys.stderr)

    block = (
        f"{MARK_A}\n"
        f"  const LOGO_VEC = {{\n"
        f"    vb: {max(W0, H0)},\n"
        f'    bronze: "#{bronze[0]:02X}{bronze[1]:02X}{bronze[2]:02X}",\n'
        f'    gold: "#{gold[0]:02X}{gold[1]:02X}{gold[2]:02X}",\n'
        f'    sil: "{sil} Z",\n'
        f'    gld: "{gld} Z",\n'
        f"  }};\n"
        f"  {MARK_B}"
    )

    if "--print" in sys.argv:
        print(block)
        return 0

    src = ENGINE.read_text()
    i, j = src.find(MARK_A), src.find(MARK_B)
    if i < 0 or j < 0:
        return f"markers {MARK_A} / {MARK_B} not found in engine.js"
    ENGINE.write_text(src[:i] + block + src[j + len(MARK_B):])
    print(f"  patched {ENGINE}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
