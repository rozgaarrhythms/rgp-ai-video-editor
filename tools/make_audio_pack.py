#!/usr/bin/env python3
"""Synthesise the SFX pack and a music bed for Type 1.

Everything here is generated, so there is no licence attached to any of it and
nothing has to be downloaded. UI sounds synthesise well; that is why they are
made rather than sourced. Music is the harder case and this bed is deliberately
minimal: a pulse, a pluck figure and a pad, sitting well under the voice.

Usage: make_audio_pack.py <out_dir>
"""
import os
import subprocess
import sys
import wave

import numpy as np

SR = 44100


def write(path, sig, peak=0.9):
    sig = np.asarray(sig, dtype=float)
    m = np.abs(sig).max()
    if m > 0:
        sig = sig / m * peak
    tmp = path.replace('.mp3', '.wav')
    with wave.open(tmp, 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((sig * 32767).astype(np.int16).tobytes())
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', tmp, '-b:a', '192k', path],
                   capture_output=True)
    os.remove(tmp)


def env(n, attack=0.002, decay=0.12, power=2.0):
    a = int(attack * SR)
    e = np.ones(n)
    e[:a] = np.linspace(0, 1, a)
    d = np.exp(-np.linspace(0, 6, max(1, n - a)) ** (2.0 / power))
    e[a:] = d[:n - a]
    return e


def noise(n, lo=None, hi=None):
    x = np.random.randn(n)
    f = np.fft.rfft(x)
    fr = np.fft.rfftfreq(n, 1 / SR)
    if lo:
        f[fr < lo] = 0
    if hi:
        f[fr > hi] = 0
    return np.fft.irfft(f, n)


def t(dur):
    return np.linspace(0, dur, int(dur * SR), endpoint=False)


# ── SFX ──────────────────────────────────────────────────────────────────────

def tick():
    n = int(0.045 * SR)
    return noise(n, 2200, 9000) * env(n, 0.0005, decay=0.02, power=3.0)


def pop():
    d = t(0.13)
    f = 760 * np.exp(-d * 16) + 190
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(d), 0.001, power=2.4)


def snap():
    n = int(0.09 * SR)
    body = noise(n, 1400, 7000) * env(n, 0.0004, power=3.4)
    d = t(0.09)
    thump = np.sin(2 * np.pi * 150 * d) * env(n, 0.001, power=1.6) * 0.5
    return body + thump


def swish(dur=0.26):
    n = int(dur * SR)
    x = noise(n, 500, 8000)
    sweep = np.linspace(0.15, 1.0, n) ** 2
    e = np.sin(np.linspace(0, np.pi, n)) ** 1.5
    return x * sweep * e


def whoosh(dur=0.55):
    n = int(dur * SR)
    x = noise(n, 200, 6500)
    # resonant band sweeping upward then away, the classic transition shape
    k = np.linspace(0, 1, n)
    x *= (0.25 + 0.75 * np.sin(np.pi * k) ** 2)
    d = t(dur)
    x += np.sin(2 * np.pi * (110 + 400 * k) * d) * np.sin(np.pi * k) ** 3 * 0.25
    return x


def riser(dur=0.9):
    n = int(dur * SR)
    d = t(dur)
    k = np.linspace(0, 1, n)
    tone = np.sin(2 * np.pi * np.cumsum(180 + 900 * k ** 2) / SR)
    return (tone * 0.6 + noise(n, 800, 9000) * 0.5) * (k ** 2.2)


def impact():
    d = t(0.4)
    n = len(d)
    sub = np.sin(2 * np.pi * (110 * np.exp(-d * 9) + 42) * d) * env(n, 0.001, power=1.1)
    crack = noise(n, 900, 6000) * env(n, 0.0005, power=3.6) * 0.45
    return sub + crack


def confirm():
    out = np.zeros(int(0.34 * SR))
    for i, f in enumerate([784, 1175]):     # G5 then D6
        d = t(0.22)
        s = np.sin(2 * np.pi * f * d) * env(len(d), 0.004, power=1.8)
        o = int(i * 0.075 * SR)
        out[o:o + len(s)] += s * 0.6
    return out


def sweep(dur=1.2):
    n = int(dur * SR)
    k = np.linspace(0, 1, n)
    x = noise(n, 1200, 9000) * (0.3 + 0.7 * np.sin(np.pi * k))
    return x * 0.55


def stamp():
    d = t(0.5)
    n = len(d)
    sub = np.sin(2 * np.pi * (90 * np.exp(-d * 7) + 38) * d) * env(n, 0.001, power=1.0)
    body = noise(n, 300, 3000) * env(n, 0.0008, power=2.8) * 0.55
    return sub * 1.1 + body


# ── music bed ────────────────────────────────────────────────────────────────

def bed(dur=100.0, bpm=104):
    """Minimal, energetic, and low. A pulse, a pluck figure, a pad.

    Kept sparse on purpose: it has to sit under a voice for the whole runtime
    without ever competing with it.
    """
    n = int(dur * SR)
    out = np.zeros(n)
    beat = 60.0 / bpm
    bar = beat * 4

    # Am, F, C, G. Roots and the pentatonic notes that sit over them.
    prog = [(220.00, [440.00, 523.25, 659.25]),
            (174.61, [349.23, 440.00, 523.25]),
            (261.63, [523.25, 659.25, 783.99]),
            (196.00, [392.00, 493.88, 587.33])]

    for b in range(int(dur / bar) + 1):
        root, notes = prog[b % 4]
        b0 = b * bar

        # sub pulse on 1 and 3, the thing that carries the energy
        for k in (0, 2):
            s = int((b0 + k * beat) * SR)
            d = t(0.42)
            v = np.sin(2 * np.pi * root / 2 * d) * env(len(d), 0.006, power=1.2) * 0.5
            if s + len(v) < n:
                out[s:s + len(v)] += v

        # pluck figure on eighths, alternating through the chord
        for k in range(8):
            s = int((b0 + k * beat / 2) * SR)
            f = notes[(k + b) % 3] * (2 if k % 4 == 3 else 1)
            d = t(0.20)
            v = (np.sin(2 * np.pi * f * d) + 0.3 * np.sin(4 * np.pi * f * d))
            v *= env(len(d), 0.003, power=2.6) * (0.12 if k % 2 else 0.2)
            if s + len(v) < n:
                out[s:s + len(v)] += v

        # pad, quiet, just to glue it
        s = int(b0 * SR)
        d = t(bar)
        pad = sum(np.sin(2 * np.pi * f / 2 * d) for f in notes) / 3
        pad *= np.sin(np.linspace(0, np.pi, len(d))) ** 0.6 * 0.09
        if s + len(pad) < n:
            out[s:s + len(pad)] += pad

    # gentle high cut so it never fights the voice, which lives above 1kHz
    f = np.fft.rfft(out)
    fr = np.fft.rfftfreq(n, 1 / SR)
    f *= np.clip(1.0 - (fr - 2000) / 6000, 0.12, 1.0)
    out = np.fft.irfft(f, n)

    out[:int(1.5 * SR)] *= np.linspace(0, 1, int(1.5 * SR))
    out[-int(2.5 * SR):] *= np.linspace(1, 0, int(2.5 * SR))
    return out


def main():
    out = sys.argv[1]
    os.makedirs(out, exist_ok=True)
    np.random.seed(7)
    pack = {
        'tick': tick(), 'pop': pop(), 'snap': snap(),
        'swish': swish(), 'whoosh': whoosh(), 'riser': riser(),
        'impact': impact(), 'confirm': confirm(), 'sweep': sweep(),
        'stamp': stamp(),
    }
    for k, v in pack.items():
        write(os.path.join(out, f'{k}.mp3'), v, peak=0.85)
        print(f'  {k:9s} {len(v)/SR:.2f}s')
    write(os.path.join(out, 'bed.mp3'), bed(), peak=0.72)
    print(f'  {"bed":9s} 100.00s')


if __name__ == '__main__':
    main()
