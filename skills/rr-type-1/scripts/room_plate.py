#!/usr/bin/env python3
"""Recover the empty room from a locked-off talking-head recording.

A plain temporal median is not enough for a seated speaker: he never leaves
his seat, so the median at his own pixels is still him. Instead we take a
*masked* median, throwing away the subject on every frame using the Vision
matte, so each background pixel is built only from the moments it was actually
visible. Whatever is never revealed (the core of his torso) gets inpainted,
which is safe, because that region sits behind him in the final composite.

Usage: room_plate.py <source.mp4> <matte.mov> <out.png> [samples]
"""
import sys

import cv2
import numpy as np

SAMPLES = 140
BANDS = 8
MATTE_THRESHOLD = 40
DILATE = 25  # push past the matte edge so no subject halo leaks into the plate


def main() -> None:
    src, matte_path, out = sys.argv[1], sys.argv[2], sys.argv[3]
    n_samples = int(sys.argv[4]) if len(sys.argv) > 4 else SAMPLES

    cap = cv2.VideoCapture(src)
    mcap = cv2.VideoCapture(matte_path)
    total = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    W = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
    H = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    idx = np.linspace(0, total - 1, min(n_samples, total)).astype(int)
    kernel = np.ones((DILATE, DILATE), np.uint8)

    frames, masks = [], []
    for i in idx:
        cap.set(cv2.CAP_PROP_POS_FRAMES, int(i))
        mcap.set(cv2.CAP_PROP_POS_FRAMES, int(i))
        ok, f = cap.read()
        mok, m = mcap.read()
        if not (ok and mok):
            continue
        g = cv2.cvtColor(m, cv2.COLOR_BGR2GRAY)
        subject = cv2.dilate((g > MATTE_THRESHOLD).astype(np.uint8), kernel)
        frames.append(f)
        masks.append(subject.astype(bool))
    cap.release()
    mcap.release()
    print(f'{len(frames)} samples from {total} frames, {W}x{H}')

    plate = np.zeros((H, W, 3), np.uint8)
    never = np.zeros((H, W), np.uint8)
    band = H // BANDS + 1

    for s in range(BANDS):
        y0, y1 = s * band, min((s + 1) * band, H)
        if y0 >= y1:
            break
        stack = np.stack([f[y0:y1] for f in frames]).astype(np.float32)
        mstack = np.stack([m[y0:y1] for m in masks])
        stack[mstack] = np.nan

        with np.errstate(all='ignore'):
            med = np.nanmedian(stack, axis=0)
        hole = np.all(np.isnan(med), axis=2)
        med = np.nan_to_num(med)
        plate[y0:y1] = np.clip(med, 0, 255).astype(np.uint8)
        never[y0:y1] = hole.astype(np.uint8) * 255
        del stack, mstack, med
        print(f'  band {s + 1}/{BANDS}  holes {hole.mean() * 100:.1f}%')

    holes = cv2.dilate(never, np.ones((9, 9), np.uint8))
    if holes.any():
        plate = cv2.inpaint(plate, holes, 12, cv2.INPAINT_TELEA)
        print(f'inpainted {holes.mean() / 255 * 100:.1f}% of the frame')

    cv2.imwrite(out, plate)
    print(f'wrote {out}')


if __name__ == '__main__':
    main()
