#!/usr/bin/env python3
"""Compute a per-frame ducking envelope from a voice track.

Lets a music bed sit loud in the gaps and pull back under speech, which is how
background music stays energetic without ever competing. A flat low level cannot
do both: quiet enough for the speech is too quiet for the gaps.

Fast attack so it gets out of the way on the first syllable, slow release so it
does not pump between words.

Usage: duck_envelope.py <voice.wav> <out.json> [fps]
"""
import json
import subprocess
import sys

import numpy as np

ATTACK_S = 0.08
RELEASE_S = 0.45
THRESHOLD = 0.02      # speech rms above this starts ducking


def main():
    src, out = sys.argv[1], sys.argv[2]
    fps = int(sys.argv[3]) if len(sys.argv) > 3 else 30

    raw = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", src, "-ac", "1", "-ar", "22050", "-f", "s16le", "-"],
        capture_output=True).stdout
    a = np.frombuffer(raw, dtype=np.int16).astype(float) / 32768
    sr = 22050

    win = sr // fps
    n = len(a) // win
    rms = np.array([np.sqrt((a[i * win:(i + 1) * win] ** 2).mean()) for i in range(n)])

    # How hard to duck, 0 (silence) to 1 (loud speech)
    drive = np.clip((rms - THRESHOLD) / 0.06, 0, 1)

    # Asymmetric smoothing: jump down fast, come back slowly.
    atk = 1.0 - np.exp(-1.0 / (ATTACK_S * fps))
    rel = 1.0 - np.exp(-1.0 / (RELEASE_S * fps))
    env = np.zeros(n)
    cur = 0.0
    for i, d in enumerate(drive):
        cur += (d - cur) * (atk if d > cur else rel)
        env[i] = cur

    json.dump({'fps': fps, 'frames': n,
               'duck': [round(float(x), 4) for x in env]}, open(out, 'w'))
    speech = (env > 0.5).mean()
    print(f'{n} frames at {fps}fps')
    print(f'  speech occupies {speech*100:.0f}% of the runtime')
    print(f'  duck range {env.min():.2f} to {env.max():.2f}')
    print(f'  -> {out}')


if __name__ == '__main__':
    main()
