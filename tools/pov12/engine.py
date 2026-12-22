#!/usr/bin/env python3.13
"""POV 1.2 engine: key a green monitor, corner-pin a screen recording into it, pan the
recording so a named element sits under the fingertip, and cut a 9:16 window.

Layer order per frame (all in 9:16 output space):
    dark screen backdrop -> recording warped into the tracked quad -> the PLATE with its
    green keyed transparent on top (so the hand and sleeve stay in front of the screen).
"""
import json
import math
import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

OUT_W, OUT_H = 1080, 1920


# ---------------------------------------------------------------- geometry
def homography(src_quad, dst_quad):
    return cv2.getPerspectiveTransform(np.float32(src_quad), np.float32(dst_quad))


def inflate(quad, px):
    q = np.array(quad, np.float64)
    c = q.mean(0)
    out = []
    for p in q:
        v = p - c
        out.append(p + v / (np.linalg.norm(v) + 1e-9) * px)
    return np.array(out)


def smooth(arr, sigma):
    from scipy.ndimage import gaussian_filter1d
    return gaussian_filter1d(np.asarray(arr, np.float64), sigma, axis=0, mode="nearest")


def ease(t):
    t = min(1.0, max(0.0, t))
    return t * t * (3 - 2 * t)


# ---------------------------------------------------------------- tracked plate
class Plate:
    """One POV (or selfie) clip: frames, per-frame quad and fingertip."""

    def __init__(self, path, track_json=None, tip_sigma=3.0):
        self.cap = cv2.VideoCapture(path)
        self.fps = self.cap.get(cv2.CAP_PROP_FPS)
        self.n = int(self.cap.get(cv2.CAP_PROP_FRAME_COUNT))
        frames = []
        while True:
            ok, f = self.cap.read()
            if not ok:
                break
            frames.append(cv2.imencode(".jpg", f, [cv2.IMWRITE_JPEG_QUALITY, 97])[1])
        self.frames = frames
        self.n = len(frames)
        self.quads = None
        self.tips = None
        if track_json:
            d = json.load(open(track_json))["frames"]
            self.quads = np.array([r["quad"] for r in d], np.float64)
            tip = np.array([r["tip"] if r["tip"] else [np.nan, np.nan] for r in d], np.float64)
            self.tip_valid = ~np.isnan(tip[:, 0])
            idx = np.arange(len(tip))
            if self.tip_valid.any():
                for k in range(2):
                    tip[:, k] = np.interp(idx, idx[self.tip_valid], tip[self.tip_valid, k])
                # fade validity in/out so the view does not snap when the hand enters or leaves
                w = smooth(self.tip_valid.astype(float), 3.0)
            else:
                w = np.zeros(len(tip))
            self.tip_raw = tip
            self.tip = smooth(tip, tip_sigma)
            self.tip_w = w
            self.quad_s = smooth(self.quads.reshape(len(self.quads), -1), 0.8).reshape(-1, 4, 2)

    def frame(self, t):
        i = min(self.n - 1, max(0, int(round(t * self.fps))))
        return i, cv2.imdecode(self.frames[i], cv2.IMREAD_COLOR)


# ---------------------------------------------------------------- recording (screen content)
class Recording:
    def __init__(self, path):
        cap = cv2.VideoCapture(path)
        self.fps = cap.get(cv2.CAP_PROP_FPS)
        self.frames = []
        while True:
            ok, f = cap.read()
            if not ok:
                break
            self.frames.append(cv2.imencode(".jpg", f, [cv2.IMWRITE_JPEG_QUALITY, 95])[1])
        self.n = len(self.frames)
        self.dur = self.n / self.fps

    def at(self, t):
        i = min(self.n - 1, max(0, int(round(t * self.fps))))
        return cv2.imdecode(self.frames[i], cv2.IMREAD_COLOR)


# ---------------------------------------------------------------- keying
def key_plate(frame, quad_inflated):
    """returns despilled BGR (float32), alpha_transparent (0..1 float32): 1 where the green was.
    Small non-green specks inside the screen (the AI left cursor-like marks) are keyed out too:
    only blobs that touch the screen edge (hand, sleeve) or are large survive."""
    h, w = frame.shape[:2]
    f = frame.astype(np.float32)
    b, g, r = f[..., 0], f[..., 1], f[..., 2]
    spill = g - np.maximum(r, b)
    a = np.clip((spill - 16.0) / (58.0 - 16.0), 0, 1)
    poly = np.zeros((h, w), np.uint8)
    cv2.fillConvexPoly(poly, np.int32(np.round(quad_inflated)), 255, lineType=cv2.LINE_AA)
    a = a * (poly.astype(np.float32) / 255.0)
    # --- specks
    core = cv2.erode(poly, np.ones((31, 31), np.uint8))
    opaque = ((a < 0.5) & (core > 0)).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(opaque, connectivity=8)
    ring = cv2.dilate(cv2.bitwise_not(core), np.ones((3, 3), np.uint8)) > 0  # outside the core
    for k in range(1, n):
        if st[k, cv2.CC_STAT_AREA] < 4000:
            ys, xs = np.nonzero(lab[st[k, 1]:st[k, 1] + st[k, 3], st[k, 0]:st[k, 0] + st[k, 2]] == k)
            ys += st[k, 1]; xs += st[k, 0]
            touches = (xs.min() <= 1 or ys.min() <= 1) or ring[ys, xs].any()
            if not touches:
                m = np.zeros((h, w), np.uint8); m[ys, xs] = 255
                m = cv2.dilate(m, np.ones((7, 7), np.uint8))
                a = np.maximum(a, (m > 0).astype(np.float32) * (poly > 0))
    # --- despill + warm the hand where it sits in front of the screen
    inside = cv2.dilate(poly, np.ones((5, 5), np.uint8)) > 0
    g2 = np.where(inside, np.minimum(g, np.maximum(r, b)), g)
    wsoft = cv2.GaussianBlur(cv2.dilate(poly, np.ones((21, 21), np.uint8)).astype(np.float32) / 255.0, (0, 0), 14)
    g3 = np.minimum(g2, 0.62 * r + 0.38 * b)
    g2 = g2 * (1 - wsoft) + g3 * wsoft
    out = np.dstack([b, g2, r])
    return out, a


# ---------------------------------------------------------------- the compositor
class Composer:
    def __init__(self, grain=1.6, black_lift=7, soften=0.55):
        self.rng = np.random.default_rng(7)
        self.grain, self.black_lift, self.soften = grain, black_lift, soften

    def pov(self, plate, i, rec_img, view, win):
        """plate: Plate; i: plate frame index; rec_img: BGR recording frame;
        view = (x0, y0, s) in recording px; win = (cx, y0, hwin) plate window (hwin = plate rows shown)."""
        _, pf = plate.frame(i / plate.fps)
        q = plate.quad_s[i]
        qi = inflate(q, 9)
        despilled, a = key_plate(pf, qi)
        cx, wy0, hwin = win
        k = OUT_H / hwin
        wwin = hwin * 9 / 16
        wx0 = cx - wwin / 2
        A = np.array([[k, 0, -wx0 * k], [0, k, -wy0 * k], [0, 0, 1]], np.float64)
        # plate -> out (cubic, upscale)
        plate_out = cv2.warpAffine(despilled, A[:2], (OUT_W, OUT_H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
        a_out = cv2.warpAffine(a, A[:2], (OUT_W, OUT_H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT)
        # recording -> screen space -> plate quad -> out
        x0, y0, s = view
        V = np.array([[s, 0, -x0 * s], [0, s, -y0 * s], [0, 0, 1]], np.float64)
        Hq = homography([[0, 0], [1920, 0], [1920, 1080], [0, 1080]], q)
        Ht = A @ Hq @ V
        under = cv2.warpPerspective(rec_img, Ht, (OUT_W, OUT_H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_CONSTANT, borderValue=(0, 0, 0))
        under = under.astype(np.float32)
        if self.soften:
            under = cv2.GaussianBlur(under, (0, 0), self.soften)
        under = self.black_lift + under * (1 - self.black_lift / 255.0)
        if self.grain:
            under += self.rng.normal(0, self.grain, (OUT_H, OUT_W, 1)).astype(np.float32)
        out = plate_out * (1 - a_out[..., None]) + under * a_out[..., None]
        return np.clip(out, 0, 255).astype(np.uint8)

    def selfie(self, plate, i, win):
        _, pf = plate.frame(i / plate.fps)
        cx, wy0, hwin = win
        k = OUT_H / hwin
        wwin = hwin * 9 / 16
        wx0 = cx - wwin / 2
        A = np.array([[k, 0, -wx0 * k], [0, k, -wy0 * k]], np.float64)
        out = cv2.warpAffine(pf, A, (OUT_W, OUT_H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
        # a touch of sharpening: the source is 1080p blown up 1.78x
        blur = cv2.GaussianBlur(out, (0, 0), 1.1)
        out = cv2.addWeighted(out, 1.35, blur, -0.35, 0)
        return out


# ---------------------------------------------------------------- captions
class Captions:
    def __init__(self, font_path, size=104, weight=800):
        self.font = ImageFont.truetype(font_path, size)
        try:
            self.font.set_variation_by_axes([weight])
        except Exception:
            pass
        self.size = size
        self.cache = {}

    def layer(self, text, scale=1.0):
        key = (text, round(scale, 2))
        if key in self.cache:
            return self.cache[key]
        f = self.font
        bbox = f.getbbox(text)
        tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
        pad = 40
        im = Image.new("RGBA", (tw + pad * 2, th + pad * 2), (0, 0, 0, 0))
        sh = Image.new("RGBA", im.size, (0, 0, 0, 0))
        ImageDraw.Draw(sh).text((pad - bbox[0], pad - bbox[1] + 5), text, font=f, fill=(0, 0, 0, 200))
        sh = sh.filter(ImageFilter.GaussianBlur(7))
        im = Image.alpha_composite(im, sh)
        d = ImageDraw.Draw(im)
        d.text((pad - bbox[0], pad - bbox[1]), text, font=f, fill=(255, 255, 255, 255), stroke_width=0)
        if abs(scale - 1.0) > 0.01:
            im = im.resize((max(1, int(im.width * scale)), max(1, int(im.height * scale))), Image.LANCZOS)
        arr = np.array(im)
        self.cache[key] = arr
        return arr

    def draw(self, frame, text, cx=OUT_W // 2 - 20, cy=1455, scale=1.0, opacity=1.0, max_w=700):
        """max_w keeps every caption inside the Instagram safe zone (x 80 to 887 below y 860)"""
        natural = self.layer(text, 1.0).shape[1] - 80
        if natural * scale > max_w:
            scale = max_w / natural
        arr = self.layer(text, scale)
        h, w = arr.shape[:2]
        x0, y0 = int(cx - w / 2), int(cy - h / 2)
        xa, ya = max(0, x0), max(0, y0)
        xb, yb = min(OUT_W, x0 + w), min(OUT_H, y0 + h)
        if xb <= xa or yb <= ya:
            return frame
        sub = arr[ya - y0:yb - y0, xa - x0:xb - x0]
        al = (sub[..., 3:4].astype(np.float32) / 255.0) * opacity
        rgb = sub[..., 2::-1].astype(np.float32)
        reg = frame[ya:yb, xa:xb].astype(np.float32)
        frame[ya:yb, xa:xb] = np.clip(reg * (1 - al) + rgb * al, 0, 255).astype(np.uint8)
        return frame
