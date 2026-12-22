#!/usr/bin/env python3
"""Build a per-frame stabilisation track for a handheld talking-head shoot.

Type 1 anchors the speaker's head to a fixed point on the stage. That holds for
free on a locked-off tripod, but a handheld selfie drifts, 002 wandered 265px
horizontally, which reads as the whole composition sliding around.

Locking the head rigidly looks uncanny, so we only remove the *drift*: smooth
the measured head position hard to get the slow wander, and emit the negative of
that. Fast natural movement survives untouched.

Usage: track_subject.py <matte.mov> <out.json> [smooth_seconds]
"""
import json
import sys

import cv2
import numpy as np

THRESHOLD = 110
HEAD_BAND = 60
DEFAULT_SMOOTH = 1.6


def moving_average(a: np.ndarray, win: int) -> np.ndarray:
    if win < 3:
        return a.copy()
    pad = win // 2
    padded = np.pad(a, pad, mode='edge')
    kernel = np.ones(win) / win
    return np.convolve(padded, kernel, mode='same')[pad:pad + len(a)]


def main() -> None:
    matte, out = sys.argv[1], sys.argv[2]
    smooth_s = float(sys.argv[3]) if len(sys.argv) > 3 else DEFAULT_SMOOTH

    cap = cv2.VideoCapture(matte)
    fps = cap.get(cv2.CAP_PROP_FPS) or 30.0
    xs, ys = [], []
    last = None

    while True:
        ok, f = cap.read()
        if not ok:
            break
        g = cv2.cvtColor(f, cv2.COLOR_BGR2GRAY)
        yy, xx = np.where(g > THRESHOLD)
        if len(xx) > 5000:
            top = yy.min()
            band = xx[yy < top + HEAD_BAND]
            last = (float(band.mean()), float(top))
        # A frame where segmentation dropped out inherits the previous anchor
        # rather than snapping the whole composition to zero.
        xs.append(last[0] if last else 0.0)
        ys.append(last[1] if last else 0.0)
    cap.release()

    xs, ys = np.array(xs), np.array(ys)
    win = max(3, int(smooth_s * fps) | 1)
    drift_x = moving_average(xs, win)
    drift_y = moving_average(ys, win)

    # Offset is relative to the median resting position, so the subject sits
    # where the composition expects him rather than where frame 0 happened to be.
    dx = -(drift_x - np.median(drift_x))
    dy = -(drift_y - np.median(drift_y))

    json.dump(
        {
            'fps': fps,
            'frames': len(dx),
            'smoothSeconds': smooth_s,
            'offsets': [[round(float(a), 2), round(float(b), 2)] for a, b in zip(dx, dy)],
        },
        open(out, 'w'),
    )
    print(f'{len(dx)} frames, smoothing window {win}f ({smooth_s}s)')
    print(f'raw drift    x {xs.max() - xs.min():6.0f}px   y {ys.max() - ys.min():6.0f}px')
    print(f'corrected by x {dx.max() - dx.min():6.0f}px   y {dy.max() - dy.min():6.0f}px')
    print(f'-> {out}')


if __name__ == '__main__':
    main()
