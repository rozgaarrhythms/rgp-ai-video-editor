"""POV 1.2 fixed screen: the monitor shows a browser viewport at ONE scale for the whole clip.

The only motion inside the screen is what a real screen does: the page scrolls (a crop of a tall capture
of the same viewport width) and hover/tab states switch. A yellow highlighter strip wipes the line being
read, drawn on the page itself (so it is corner-pinned with the screen).
"""
import json, os
import cv2
import numpy as np

YELLOW = np.array([77, 225, 255], np.float32)  # BGR of #FFE14D


def ease(u):
    u = min(1.0, max(0.0, u))
    return u * u * (3 - 2 * u)


class FixedScreen:
    """cfg keys:
        dir: capture folder (capture.json + <state>.png)
        x0: device px where the viewport's left edge sits on the 1920 px screen
        states: [(t, state_name), ...]           state switches (hover / tab), instant like a real UI
        scroll: [(t0, t1, sy0, sy1), ...]         eased page scrolls in device px of the tall capture
        strips: [dict(t0, t1, state, lines=[(x, y, w, h) device px in tall capture], mode, fade_out)]
    """

    def __init__(self, folder, cfg):
        self.cfg = cfg
        d = os.path.join(folder, cfg["dir"])
        self.meta = json.load(open(os.path.join(d, "capture.json")))
        self.dpr = self.meta["dpr"]
        self.imgs = {k: cv2.imread(os.path.join(d, v["png"]), cv2.IMREAD_COLOR) for k, v in self.meta["states"].items()}
        self.x0 = cfg["x0"]
        for st in cfg.get("strips", []):
            if "lines" not in st:
                st["lines"] = self.resolve(st["spec"])

    def resolve(self, spec):
        """turn a strip spec into device-px line rects in the tall capture"""
        kind = spec[0]
        if kind == "rects":            # ("rects", state, name, [idx...])  rect list from a phrase
            _, state, name, idxs = spec
            return [self.rect(state, name, i) for i in idxs]
        if kind == "tip":              # ("tip", state, row): tooltip row = its two leaves (key + value)
            _, state, row = spec
            lv = self.meta["states"][state]["rects_css"]["tip"]["leaves"]
            a, b = lv[2 * row], lv[2 * row + 1]
            x0, y0 = min(a[1], b[1]), min(a[2], b[2])
            x1, y1 = max(a[1] + a[3], b[1] + b[3]), max(a[2] + a[4], b[2] + b[4])
            return [[x0 * self.dpr, y0 * self.dpr, (x1 - x0) * self.dpr, (y1 - y0) * self.dpr]]
        if kind == "rows":             # ("rows", state, name, n_rows, [row...]): split a wrapped element, measure ink
            _, state, name, n, rows = spec
            x, y, w, h = self.rect(state, name)
            img = self.imgs[state]
            out = []
            for r in rows:
                ya, yb = int(y + h * r / n), int(y + h * (r + 1) / n)
                band = img[ya:yb, int(x):int(x + w) + 40].max(2)
                cols = np.nonzero(band.max(0) > 90)[0]
                if len(cols):
                    out.append([x + cols[0], ya, cols[-1] - cols[0] + 1, yb - ya])
            return out
        raise ValueError(spec)

    def rect(self, state, name, idx=None):
        r = self.meta["states"][state]["rects_css"][name]
        if idx is not None:
            r = r[idx]
        return [v * self.dpr for v in r]

    def state_at(self, t):
        st = self.cfg["states"][0][1]
        for tt, s in self.cfg["states"]:
            if t >= tt:
                st = s
        return st

    def sy_at(self, t):
        segs = self.cfg["scroll"]
        sy = segs[0][2]
        for t0, t1, a, b in segs:
            if t >= t1:
                sy = b
            elif t >= t0:
                sy = a + (b - a) * ease((t - t0) / (t1 - t0))
        return sy

    def frame(self, t):
        st = self.state_at(t)
        img = self.imgs[st]
        sy = self.sy_at(t)
        H, W = img.shape[:2]
        # sub-pixel scroll: translate the tall image by -sy with linear interpolation
        iy = int(np.floor(sy)); fy = sy - iy
        y0 = max(0, iy); y1 = min(H, iy + 1081)
        band = img[y0:y1].astype(np.float32)
        if band.shape[0] < 1081:
            pad = np.zeros((1081 - band.shape[0], W, 3), np.float32)
            band = np.vstack([band, pad]) if iy >= 0 else np.vstack([pad, band])
        page = band[:1080] * (1 - fy) + band[1:1081] * fy
        page = self._strips(page, t, st, sy)
        screen = np.zeros((1080, 1920, 3), np.float32)
        xa, xb = max(0, self.x0), min(1920, self.x0 + W)
        screen[:, xa:xb] = page[:, xa - self.x0:xb - self.x0]
        return np.clip(screen, 0, 255).astype(np.uint8)

    def _strips(self, page, t, state, sy):
        for s in self.cfg.get("strips", []):
            if s.get("state") and s["state"] != state:
                continue
            t0, t1 = s["t0"], s["t1"]
            fade_out = s.get("fade_out", t1 + 0.6)
            if t < t0 or t > fade_out + 0.25:
                continue
            alpha = 1.0 - ease((t - fade_out) / 0.25) if t > fade_out else 1.0
            alpha *= ease((t - t0) / 0.08)
            lines = s["lines"]
            total = sum(l[2] for l in lines)
            done = total * ease((t - t0) / max(0.05, t1 - t0)) if s.get("wipe", True) else total
            acc = 0.0
            for (x, y, w, h) in lines:
                if done <= acc:
                    break
                vis = min(w, done - acc)
                acc += w
                padx, pady = 0.22 * h, 0.12 * h
                xa, xb = x - padx, x + vis + (padx if vis >= w else 0)
                ya, yb = y - sy - pady, y - sy + h + pady
                self._paint(page, xa, ya, xb, yb, s.get("mode", "dark"), alpha * s.get("strength", 0.9 if s.get("mode", "dark") == "dark" else 1.0))
        return page

    @staticmethod
    def _paint(page, xa, ya, xb, yb, mode, a):
        H, W = page.shape[:2]
        x0, x1 = int(max(0, np.floor(xa))), int(min(W, np.ceil(xb)))
        y0, y1 = int(max(0, np.floor(ya))), int(min(H, np.ceil(yb)))
        if x1 <= x0 or y1 <= y0:
            return
        reg = page[y0:y1, x0:x1]
        # soft edges (2 px) so the strip reads as ink, not a box
        mx = np.clip(np.minimum(np.arange(x0, x1) + 0.5 - xa, xb - (np.arange(x0, x1) + 0.5)) / 2.0, 0, 1)
        my = np.clip(np.minimum(np.arange(y0, y1) + 0.5 - ya, yb - (np.arange(y0, y1) + 0.5)) / 2.0, 0, 1)
        m = (my[:, None] * mx[None, :])[..., None] * a
        if mode == "multiply":          # light ground (tooltips): a real highlighter, text stays dark
            tinted = reg * (YELLOW / 255.0)
        else:                            # dark-mode page: highlighter-yellow ground, the light text turns dark
            L = reg.mean(2, keepdims=True) / 255.0
            tinted = YELLOW * (1.0 - 0.86 * np.clip(L * 1.15, 0, 1))
        page[y0:y1, x0:x1] = reg * (1 - m) + tinted * m
