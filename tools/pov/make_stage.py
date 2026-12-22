#!/usr/bin/env python3.13
"""POV 1.1 stage builder: one green screen photo -> a 9:16 stage with a hole.

    python3 tools/pov/make_stage.py Knowledge/pov-plates/pov11-monitor-desk.png

Writes
    Reels/rr-reel-template/public/pov/<name>-stage.png   1080x1920 RGBA, screen keyed out
    Reels/rr-reel-template/src/POV/plates/<name>.ts      the screen's four corners in frame px

The photo is never stretched. It is scaled to just overfill the width (room for the
handheld shake), sat on the bottom edge, and the wall above it is continued upward
from the photo's own top rows. That band is where the headline goes.
"""
import argparse
import re
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parents[2]
KIT = ROOT / 'Reels/rr-reel-template'
W, H = 1080, 1920
PLATE_W = 1110          # 15 px past each side, so the shake never shows an edge
FEATHER = 28            # px of photo top blended into the continued wall


def green_key(rgb):
    r, g, b = (rgb[..., i].astype(np.float32) for i in range(3))
    return g - np.maximum(r, b)


def screen_mask(rgb):
    k = green_key(rgb)
    m = (k > 60) & (rgb[..., 1] > 120)
    # the biggest green slab is the screen; dock icons on the laptop are also green
    ys, xs = np.nonzero(m)
    rows = np.bincount(ys, minlength=m.shape[0])
    big = rows > 0.5 * rows.max()
    y0, y1 = np.nonzero(big)[0][[0, -1]]
    m[: max(0, y0 - 6)] = False
    m[y1 + 6:] = False
    return m


def fit_corners(m):
    """Fit the four edges as lines on the middle 70% of each side, intersect them."""
    ys = np.nonzero(m.any(1))[0]
    xs = np.nonzero(m.any(0))[0]
    y0, y1, x0, x1 = ys[0], ys[-1], xs[0], xs[-1]
    ry = np.arange(int(y0 + 0.15 * (y1 - y0)), int(y1 - 0.15 * (y1 - y0)))
    rx = np.arange(int(x0 + 0.15 * (x1 - x0)), int(x1 - 0.15 * (x1 - x0)))
    left = np.polyfit(ry, [np.nonzero(m[y])[0][0] for y in ry], 1)
    right = np.polyfit(ry, [np.nonzero(m[y])[0][-1] + 1 for y in ry], 1)
    top = np.polyfit(rx, [np.nonzero(m[:, x])[0][0] for x in rx], 1)
    bot = np.polyfit(rx, [np.nonzero(m[:, x])[0][-1] + 1 for x in rx], 1)

    def meet(vert, horiz):
        # x = a*y + b and y = c*x + d
        a, b = vert
        c, d = horiz
        y = (c * b + d) / (1 - c * a)
        return a * y + b, y

    return [meet(left, top), meet(right, top), meet(right, bot), meet(left, bot)]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('plate')
    ap.add_argument('--name', default=None)
    a = ap.parse_args()
    src = Path(a.plate)
    name = a.name or re.sub(r'[^a-z0-9]+', '-', src.stem.lower()).strip('-')

    rgb = np.asarray(Image.open(src).convert('RGB'))
    m = screen_mask(rgb)
    quad_src = fit_corners(m)

    # alpha: soft key inside the screen's box, plus despill on the bezel edge
    ys, xs = np.nonzero(m)
    box = (slice(ys.min() - 8, ys.max() + 9), slice(xs.min() - 8, xs.max() + 9))
    k = green_key(rgb)
    hole = np.zeros(k.shape, np.float32)
    hole[box] = np.clip((k[box] - 30) / 70, 0, 1)
    out = rgb.astype(np.float32).copy()
    sub = out[box]
    lim = np.maximum(sub[..., 0], sub[..., 2]) + 6
    sub[..., 1] = np.where(k[box] > 0, np.minimum(sub[..., 1], lim), sub[..., 1])
    rgba = np.dstack([out, (1 - hole) * 255]).clip(0, 255).astype(np.uint8)

    s = PLATE_W / rgb.shape[1]
    ph = round(rgb.shape[0] * s)
    left, top = (W - PLATE_W) // 2, H - ph
    plate = Image.fromarray(rgba).resize((PLATE_W, ph), Image.LANCZOS)
    pa = np.asarray(plate).astype(np.float32)

    # continue the wall: the photo's top rows, smoothed across so they do not streak
    strip = pa[2:12, :, :3].mean(0)
    strip_img = Image.fromarray(np.repeat(strip[None], 40, 0).clip(0, 255).astype(np.uint8))
    strip = np.asarray(strip_img.filter(ImageFilter.GaussianBlur(36))).astype(np.float32)[20]
    band_h = top + FEATHER
    yy = np.arange(band_h, dtype=np.float32)[:, None, None]
    falloff = 1 - 0.11 * ((top - yy).clip(0) / top)  # a touch darker away from the lamp
    wall = strip[None] * falloff
    # grain to match the photo's own wall
    hp = pa[2:40, :, :3] - np.asarray(Image.fromarray(pa[2:40, :, :3].astype(np.uint8)).filter(ImageFilter.GaussianBlur(3))).astype(np.float32)
    rng = np.random.default_rng(43)
    wall = wall + rng.normal(0, max(1.0, float(hp.std())), wall.shape[:2])[..., None]

    stage = np.zeros((H, W, 4), np.float32)
    stage[:band_h, :, :3] = wall[:, -left:-left + W] if left < 0 else wall[:, :W]
    stage[:band_h, :, 3] = 255
    crop = pa[:, -left:-left + W] if left < 0 else pa[:, :W]
    ramp = np.ones(ph, np.float32)
    ramp[:FEATHER] = np.linspace(0, 1, FEATHER)
    a_ = crop[..., 3:4] / 255 * ramp[:, None, None]
    base = stage[top:]
    base[..., :3] = crop[..., :3] * a_ + base[..., :3] * (1 - a_)
    # the hole must stay a hole even under the feathered band
    base[..., 3:4] = np.maximum(a_ * 255, base[..., 3:4] * (crop[..., 3:4] / 255))
    stage[top:] = base

    out_png = KIT / 'public/pov' / f'{name}-stage.png'
    out_png.parent.mkdir(parents=True, exist_ok=True)
    Image.fromarray(stage.clip(0, 255).astype(np.uint8)).save(out_png, optimize=True)

    quad = [(left + s * x, top + s * y) for x, y in quad_src]
    ts = KIT / 'src/POV/plates' / f'{name}.ts'
    ts.parent.mkdir(parents=True, exist_ok=True)
    pts = ', '.join(f'[{x:.1f}, {y:.1f}]' for x, y in quad)
    ts.write_text(
        f"// Generated by tools/pov/make_stage.py from {src.name}. Do not edit.\n"
        f"export const PLATE = {{\n"
        f"  stage: 'pov/{name}-stage.png',\n"
        f"  /** Screen corners in frame px: TL, TR, BR, BL. */\n"
        f"  quad: [{pts}] as [number, number][],\n"
        f"  /** Top of the photo; everything above is continued wall. */\n"
        f"  photoTop: {top},\n"
        f"}};\n")
    print(f'stage  {out_png.relative_to(ROOT)}')
    print(f'plate  {ts.relative_to(ROOT)}')
    print('source quad', [(round(x, 1), round(y, 1)) for x, y in quad_src])
    print('frame quad ', [(round(x, 1), round(y, 1)) for x, y in quad], f'photo top {top}')


if __name__ == '__main__':
    main()
