#!/usr/bin/env python3.13
"""POV 1.2 tracker: per-frame monitor quad (from the green key) and fingertip.

    python3 tools/pov12/track.py <clip.mp4> <out.json> [--debug dbg.mp4]

quad = TL, TR, BR, BL of the GREEN region (outer edge), robust to a hand or sleeve
crossing an edge (Huber line fit per side, corners = line intersections).
tip  = foreground pixel farthest from where the arm enters the screen.
"""
import json, sys
import cv2
import numpy as np


def green_mask(f):
    b, g, r = [f[..., i].astype(np.int16) for i in range(3)]
    m = ((g - np.maximum(r, b)) > 40) & (g > 70)
    return m.astype(np.uint8) * 255


def line_fit(pts):
    vx, vy, x0, y0 = cv2.fitLine(pts.astype(np.float32), cv2.DIST_HUBER, 0, 0.01, 0.01).ravel()
    return np.array([x0, y0]), np.array([vx, vy])


def intersect(l1, l2):
    p, d = l1
    q, e = l2
    A = np.array([[d[0], -e[0]], [d[1], -e[1]]])
    t = np.linalg.solve(A, q - p)
    return p + t[0] * d


def dist_seg(pts, a, b):
    ab = b - a
    t = np.clip(((pts - a) @ ab) / (ab @ ab), 0, 1)
    proj = a + t[:, None] * ab
    return np.linalg.norm(pts - proj, axis=1)


def find_sides(f):
    """Per-side robust lines of the green region. Only contour points whose outside is a
    bezel-thin dark band count; a dark sleeve (thick dark run) is rejected."""
    h, w = f.shape[:2]
    m = green_mask(f)
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
    n, lab, stats, _ = cv2.connectedComponentsWithStats(m)
    k = 1 + np.argmax(stats[1:, cv2.CC_STAT_AREA])
    cc = (lab == k).astype(np.uint8) * 255
    cs, _ = cv2.findContours(cc, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    c = max(cs, key=cv2.contourArea)[:, 0, :].astype(np.float64)
    hull = cv2.convexHull(c.astype(np.float32))[:, 0, :]
    s_, d_ = hull.sum(1), hull[:, 0] - hull[:, 1]
    q = np.array([hull[np.argmin(s_)], hull[np.argmax(d_)], hull[np.argmax(s_)], hull[np.argmin(d_)]])
    cen = q.mean(0)
    val = cv2.cvtColor(f, cv2.COLOR_BGR2HSV)[..., 2]
    lines, spans, ok_pts = [], [], []
    for it in range(3):
        sides = [(q[i], q[(i + 1) % 4]) for i in range(4)]
        ds = np.stack([dist_seg(c, a, b) for a, b in sides])
        near = np.argmin(ds, 0)
        lines, spans, ok_pts = [], [], []
        for i in range(4):
            a, b = sides[i]
            L = np.linalg.norm(b - a)
            t = ((c - a) @ (b - a)) / (L * L)
            sel = (near == i) & (ds[i] < 25) & (t > 0.06) & (t < 0.94)
            pts = c[sel]
            if len(pts) < 5:
                lines.append(None); spans.append(0.0); ok_pts.append(pts); continue
            nrm = np.array([-(b - a)[1], (b - a)[0]]); nrm /= np.linalg.norm(nrm)
            if (a + b) @ nrm / 2 - cen @ nrm < 0:
                nrm = -nrm
            good = np.zeros(len(pts), bool)
            for j, p in enumerate(pts):
                run = 0
                for step in range(3, 70, 3):
                    x, y = (p + nrm * step).astype(int)
                    if x < 0 or y < 0 or x >= w or y >= h:
                        break
                    if val[y, x] < 75:
                        run = step
                    else:
                        break
                good[j] = 6 <= run <= 40
            gp = pts[good]
            tt = ((gp - a) @ (b - a)) / (L * L) if len(gp) else np.array([0.0])
            span = float(tt.max() - tt.min()) if len(gp) > 10 else 0.0
            spans.append(span)
            ok_pts.append(gp)
            lines.append(line_fit(gp) if len(gp) > 10 else None)
        if all(l is not None for l in lines):
            q = np.array([intersect(lines[(i - 1) % 4], lines[i]) for i in range(4)])
    return lines, spans, q


def line_params(line, ref_mid, ref_dir):
    """offset along the reference normal at the side midpoint + angle, so lines can be interpolated"""
    p, d = line
    if d @ ref_dir < 0:
        d = -d
    nrm = np.array([-ref_dir[1], ref_dir[0]])
    off = (p - ref_mid) @ nrm
    ang = np.arctan2(d @ nrm, d @ ref_dir)
    return off, ang


def quad_from_track(src):
    cap = cv2.VideoCapture(src)
    per = []
    frames = []
    while True:
        ok, f = cap.read()
        if not ok:
            break
        frames.append(f)
        per.append(find_sides(f))
    n = len(per)
    # reference: median quad of frames where all four sides are well observed
    good = [i for i in range(n) if all(sp > 0.55 for sp in per[i][1]) and all(l is not None for l in per[i][0])]
    if not good:
        good = list(range(n))
    refq = np.median(np.array([per[i][2] for i in good]), 0)
    off = np.full((n, 4), np.nan); ang = np.full((n, 4), np.nan)
    mids, dirs = [], []
    for i in range(4):
        a, b = refq[i], refq[(i + 1) % 4]
        mids.append((a + b) / 2); dd = (b - a) / np.linalg.norm(b - a); dirs.append(dd)
    for k in range(n):
        lines, spans, _ = per[k]
        for i in range(4):
            if lines[i] is not None and spans[i] > 0.5:
                off[k, i], ang[k, i] = line_params(lines[i], mids[i], dirs[i])
    idx = np.arange(n)
    for arr in (off, ang):
        for i in range(4):
            v = ~np.isnan(arr[:, i])
            if v.sum() < 3:
                arr[:, i] = np.nanmedian(arr[:, i]) if v.any() else 0.0
                continue
            # reject outliers vs running median, then interpolate gaps
            from scipy.ndimage import median_filter
            med = median_filter(np.interp(idx, idx[v], arr[v, i]), size=15, mode='nearest')
            dev = np.abs(arr[:, i] - med)
            v &= ~(dev > (4 if arr is off else 0.012))
            arr[:, i] = np.interp(idx, idx[v], arr[v, i])
    # smooth lightly
    from scipy.ndimage import gaussian_filter1d
    off = gaussian_filter1d(off, 1.2, axis=0, mode="nearest"); ang = gaussian_filter1d(ang, 1.2, axis=0, mode="nearest")
    quads = []
    for k in range(n):
        L = []
        for i in range(4):
            nrm = np.array([-dirs[i][1], dirs[i][0]])
            d = dirs[i] * np.cos(ang[k, i]) + nrm * np.sin(ang[k, i])
            p = mids[i] + nrm * off[k, i]
            L.append((p, d))
        quads.append(np.array([intersect(L[(i - 1) % 4], L[i]) for i in range(4)]))
    return frames, quads


def find_tip(f, q, cc):
    h, w = f.shape[:2]
    poly = np.zeros((h, w), np.uint8)
    cv2.fillConvexPoly(poly, q.astype(np.int32), 255)
    inner = cv2.erode(poly, np.ones((9, 9), np.uint8))
    fg = cv2.bitwise_and(inner, cv2.bitwise_not(green_mask(f)))
    fg = cv2.morphologyEx(fg, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
    n, lab, stats, cent = cv2.connectedComponentsWithStats(fg)
    if n < 2 or stats[1:, cv2.CC_STAT_AREA].max() < 1500:
        return None
    k = 1 + np.argmax(stats[1:, cv2.CC_STAT_AREA])
    comp = (lab == k)
    ys, xs = np.nonzero(comp)
    pts = np.stack([xs, ys], 1).astype(np.float64)
    edge = cv2.bitwise_and(poly, cv2.bitwise_not(cv2.erode(poly, np.ones((31, 31), np.uint8))))
    touch = comp & (edge > 0)
    if touch.sum() < 20:
        base = pts.mean(0)
    else:
        ty, tx = np.nonzero(touch)
        base = np.array([tx.mean(), ty.mean()])
    dd = np.linalg.norm(pts - base, axis=1)
    top = pts[dd > dd.max() - 6]
    return top.mean(0), base, float(comp.sum())


def main():
    src, out = sys.argv[1], sys.argv[2]
    dbg = sys.argv[sys.argv.index("--debug") + 1] if "--debug" in sys.argv else None
    fps = cv2.VideoCapture(src).get(cv2.CAP_PROP_FPS)
    frames, quads = quad_from_track(src)
    recs, vw = [], None
    for f, q in zip(frames, quads):
        t = find_tip(f, q, None)
        recs.append({"quad": q.round(2).tolist(), "tip": None if t is None else t[0].round(1).tolist(),
                     "base": None if t is None else t[1].round(1).tolist()})
        if dbg:
            if vw is None:
                vw = cv2.VideoWriter(dbg, cv2.VideoWriter_fourcc(*"mp4v"), fps, (f.shape[1], f.shape[0]))
            d = f.copy()
            cv2.polylines(d, [q.astype(np.int32)], True, (0, 0, 255), 2)
            for p in q:
                cv2.circle(d, tuple(int(v) for v in p), 7, (0, 255, 255), -1)
            if t is not None:
                cv2.circle(d, tuple(int(v) for v in t[0]), 10, (255, 0, 255), 3)
            vw.write(d)
    if vw:
        vw.release()
    json.dump({"fps": fps, "frames": recs}, open(out, "w"))
    print(src, len(recs), "frames,", sum(1 for r in recs if r["tip"] is None), "without tip")


if __name__ == "__main__":
    main()
