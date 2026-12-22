#!/usr/bin/env python3
"""Measure where the subject actually sits in a matte, so the crop and the
composition's PLATE anchor can be set from data instead of guessed.

Usage: measure_subject.py <matte.mov>

Prints a suggested ffmpeg crop and the PLATE anchor (the subject's head-top
centre in crop-local coordinates), which theme.ts uses to keep the face put
while the speaker scales between strip and hero mode.
"""
import sys

import cv2
import numpy as np

MARGIN = 120


def main() -> None:
    cap = cv2.VideoCapture(sys.argv[1])
    W = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
    H = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))

    x0, y0, x1, y1 = W, H, 0, 0
    heads = []
    i = 0
    while True:
        ok, f = cap.read()
        if not ok:
            break
        if i % 15 == 0:
            g = cv2.cvtColor(f, cv2.COLOR_BGR2GRAY)
            ys, xs = np.where(g > 110)
            if len(xs) > 2000:
                x0, x1 = min(x0, xs.min()), max(x1, xs.max())
                y0, y1 = min(y0, ys.min()), max(y1, ys.max())
                # Head top = the narrow band at the very top of the silhouette.
                top = ys.min()
                band = xs[ys < top + 40]
                heads.append((int(band.mean()), int(top)))
        i += 1
    cap.release()

    cx = max(0, x0 - MARGIN)
    cy = max(0, y0 - MARGIN)
    cw = min(W - cx, (x1 - x0) + MARGIN * 2)
    ch = H - cy
    cw += cw % 2
    ch += ch % 2

    hx = int(np.median([h[0] for h in heads])) - cx
    hy = int(np.median([h[1] for h in heads])) - cy

    print(f'source        {W}x{H}, {i} frames')
    print(f'subject bbox  x {x0}-{x1}  y {y0}-{y1}')
    print()
    print(f'CROP="{cw}:{ch}:{cx}:{cy}"       # export CROP before prep_speaker.sh')
    print(f'PLATE = {{ w: {cw}, h: {ch}, anchorX: {hx}, anchorY: {hy} }}   # theme.ts')


if __name__ == '__main__':
    main()
