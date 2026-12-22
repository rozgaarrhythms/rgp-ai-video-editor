"""Type 8 green screen key (born on 029 Client Handover Checklist). Run with python3.13.

A colour-difference keyer: alpha comes from how far green leads the larger of
red and blue, not from distance to one key colour, so the uneven screen (bright
centre, dark falloff at the edges) keys in one setting. Despill clamps green to
max(r, b). Reads the raw through the same frame-snapped EDL as voice.wav, so
picture and voice stay locked.

    python3 tools/type8/key.py "<folder>" probe     # stills + per-frame [t, head top, shoulder l, r, head cx] -> work/key_probe/
    python3 tools/type8/key.py "<folder>" render    # public/<pub>/speaker_key.webm (VP9 + alpha), head levelled per shot
"""
import json, os, subprocess, sys
import cv2
import numpy as np

ROOT = os.path.abspath(sys.argv[1])
CFG = json.load(open(os.path.join(ROOT, "video.json")))
PROJ = os.path.abspath(os.path.join(ROOT, "../.."))
PUB = os.path.join(PROJ, "Reels/rr-reel-template/public", CFG["pub"])
RAW = os.path.join(ROOT, CFG["raw"])
W, H = 1920, 1080
X0, CW = 360, 1200          # output crop: x 360..1560 holds him with arm room
LO, HI = 0.025, 0.11        # spill (g - max(r,b)) where alpha starts / reaches 0


def reader():
    keep = json.load(open(os.path.join(ROOT, "data/edl.json")))["keep"]
    parts = "".join(f"[0:v]trim={a}:{b},setpts=PTS-STARTPTS[v{i}];" for i, (a, b) in enumerate(keep))
    fc = parts + "".join(f"[v{i}]" for i in range(len(keep))) + f"concat=n={len(keep)}:v=1:a=0,fps=30,format=rgb24[o]"
    return subprocess.Popen(["ffmpeg", "-v", "error", "-i", RAW, "-filter_complex", fc, "-map", "[o]",
                             "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)


def key(rgb):
    f = rgb[:, X0:X0 + CW].astype(np.float32) / 255.0
    r, g, b = f[..., 0], f[..., 1], f[..., 2]
    spill = g - np.maximum(r, b)
    a = 1.0 - np.clip((spill - LO) / (HI - LO), 0, 1)
    # Keep only the largest blob (him); kills specks of screen texture.
    m = (a > 0.5).astype(np.uint8)
    n, lab, stats, _ = cv2.connectedComponentsWithStats(m, 8)
    if n > 1:
        big = 1 + int(np.argmax(stats[1:, cv2.CC_STAT_AREA]))
        body = (lab == big).astype(np.uint8)
        body = cv2.dilate(body, np.ones((9, 9), np.uint8))
        a = a * body
        # fill holes inside him (black shirt folds can read faintly green)
        cnts, _ = cv2.findContours((lab == big).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        solid = np.zeros_like(body)
        cv2.drawContours(solid, cnts, -1, 1, -1)
        solid = cv2.erode(solid, np.ones((7, 7), np.uint8))
        a = np.maximum(a, solid.astype(np.float32))
    a = cv2.erode(a, np.ones((3, 3), np.uint8))
    a = cv2.GaussianBlur(a, (3, 3), 0.7)
    g2 = np.minimum(g, np.maximum(r, b))
    out = np.dstack([r, g2, b])
    return (np.clip(out, 0, 1) * 255).astype(np.uint8), (np.clip(a, 0, 1) * 255).astype(np.uint8)


def frames():
    p = reader()
    n = W * H * 3
    while True:
        buf = p.stdout.read(n)
        if len(buf) < n:
            break
        yield np.frombuffer(buf, np.uint8).reshape(H, W, 3)
    p.wait()


def probe():
    out = os.path.join(ROOT, "work/key_probe"); os.makedirs(out, exist_ok=True)
    rows = []
    for i, fr in enumerate(frames()):
        if i % 15:
            continue
        rgb, a = key(fr)
        ys, xs = np.nonzero(a > 128)
        top = int(ys.min())
        band = a[min(top + 520, H - 1)] > 128   # shoulder row
        bx = np.nonzero(band)[0]
        head = a[top + 60] > 128
        hx = np.nonzero(head)[0]
        rows.append([round(i / 30, 2), top, int(bx.min()) + X0 if len(bx) else -1, int(bx.max()) + X0 if len(bx) else -1,
                     int((hx.min() + hx.max()) / 2) + X0 if len(hx) else -1])
        if i % 90 == 0:
            bg = np.empty_like(rgb); bg[:] = (0xEF, 0xEA, 0xDD)  # paper
            al = a[..., None] / 255.0
            comp = (rgb * al + bg * (1 - al)).astype(np.uint8)
            cv2.imwrite(os.path.join(out, f"k{i:04d}.png"), cv2.cvtColor(comp, cv2.COLOR_RGB2BGR))
    json.dump(rows, open(os.path.join(ROOT, "data/key_bbox.json"), "w"))
    for r in rows:
        print(r)


HEAD_TARGET = 128   # head top in crop pixels that src/Type8/layout.ts (SPK.head) is built around


def head_top(a):
    rows = np.nonzero((a > 128).sum(axis=1) > 40)[0]
    return int(rows[0]) if len(rows) else None


def level_offsets():
    """Per-frame vertical shift so his head top sits at HEAD_TARGET in every shot. Flow renders its
    10 s parts at different heights (030 O2: 166, 96, 127 px), and on a still ground a keyed speaker
    jumping at each part join reads as a glitch, not a cut. Shots are found where the head-top
    median jumps; inside a shot the offset is constant, so his own movement is kept."""
    tops = [head_top(key(fr)[1]) for fr in frames()]
    t = np.array([x if x is not None else np.nan for x in tops], float)
    t = np.where(np.isnan(t), np.nanmedian(t), t)
    # 10-frame medians either side; a step over 9 px is a shot change. Head drift inside a shot measured
    # at most ~6 px on 030 (whose parts step by 16, 18 and 10 px), so 9 separates them.
    w, step = 10, 9
    cuts = [0]
    for i in range(w, len(t) - w):
        d = abs(np.median(t[i:i + w]) - np.median(t[i - w:i]))
        if d > step and i - cuts[-1] > 2 * w:
            cuts.append(i)
        elif d > step and cuts[-1] > 0 and i - cuts[-1] <= 2 and d > abs(np.median(t[cuts[-1]:cuts[-1] + w]) - np.median(t[cuts[-1] - w:cuts[-1]])):
            cuts[-1] = i   # same step, sharper a frame later: move the cut onto it
    cuts.append(len(t))
    off = np.zeros(len(t), int)
    for a, b in zip(cuts, cuts[1:]):
        m = int(round(np.median(t[a:b])))
        off[a:b] = HEAD_TARGET - m if abs(HEAD_TARGET - m) > 6 else 0
        print(f"  shot frames {a}-{b - 1}: head top {m} -> shift {off[a]:+d}")
    return off


def shift(img, dy):
    if dy == 0:
        return img
    out = np.zeros_like(img)
    if dy > 0:
        out[dy:] = img[:-dy]
    else:
        out[:dy] = img[-dy:]
    return out


def render():
    os.makedirs(PUB, exist_ok=True)
    off = level_offsets()
    tmp = os.path.join(ROOT, "work/speaker_key.mov")
    enc = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgba", "-s", f"{CW}x{H}", "-r", "30",
                            "-i", "-",
                            "-c:v", "prores_ks", "-profile:v", "4444", "-pix_fmt", "yuva444p10le", "-alpha_bits", "16", tmp],
                           stdin=subprocess.PIPE)
    n = 0
    for fr in frames():
        rgb, a = key(fr)
        dy = int(off[min(n, len(off) - 1)])
        enc.stdin.write(shift(np.dstack([rgb, a]), dy).tobytes()); n += 1
    enc.stdin.close(); enc.wait()
    print(n, "frames ->", tmp)
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", tmp, "-c:v", "libvpx-vp9", "-pix_fmt", "yuva420p", "-b:v", "0", "-crf", "18",
                    "-row-mt", "1", "-deadline", "good", "-cpu-used", "2", "-auto-alt-ref", "0", os.path.join(PUB, "speaker_key.webm")], check=True)
    print("->", os.path.join(PUB, "speaker_key.webm"))


if __name__ == "__main__":
    globals()[sys.argv[2]]()
