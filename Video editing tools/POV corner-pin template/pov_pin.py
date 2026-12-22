#!/usr/bin/env python3.13
"""POV corner-pin template (POV 1.2 rules, fast path). First build: 163 Awesome DESIGN.md.

    python3 pov_pin.py "<video folder>" words|render|exports|all

<video folder>/edit.json is the only hand-authored file (see README.md). Selfie and POV clips are
Flow 16:9; output is 9:16 1080x1920@30. POV clips: green monitor is keyed per frame, its quad is
tracked (hull extremes, smoothed), the screen recording is corner-pinned under the keyed plate so
the finger stays in front. One fixed window per POV clip, constant screen scale, no zoom or pan.
"""
import json, os, subprocess, sys
import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
FONT = os.path.join(ROOT, "Reels", "rr-reel-template", "public", "fonts", "PlusJakartaSans-Var.ttf")
END = os.path.join(ROOT, "RR-End-Screen-9x16.mp4")
MUSIC = os.path.join(ROOT, "bg-music.mp3")
W, H, FPS, SR = 1080, 1920, 30, 48000
BG = (18, 13, 11)  # BGR near-black
BLUE = (255, 170, 40)  # BGR electric blue
GREEN = (120, 255, 60)
RED = (61, 49, 240)


def font(size, wght=800):
    f = ImageFont.truetype(FONT, size)
    try:
        f.set_variation_by_axes([wght])
    except Exception:
        pass
    return f


def read_frames(path):
    cap = cv2.VideoCapture(path)
    out = []
    while True:
        ok, f = cap.read()
        if not ok:
            break
        out.append(f)
    return out, cap.get(cv2.CAP_PROP_FPS) or 24


def decode(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2)


def speech_span(a, pad0=0.12, pad1=0.30):
    m = a.mean(1); w = 480; n = len(m) // w
    db = 20 * np.log10(np.sqrt((m[:n * w].reshape(n, w) ** 2).mean(1)) + 1e-9)
    act = np.nonzero(db > -38)[0]
    if not len(act):
        return 0.0, len(a) / SR
    return max(0.0, act[0] / 100 - pad0), min(len(a) / SR, (act[-1] + 1) / 100 + pad1)


# ------------------------------------------------------------------ words
def words(folder, cfg):
    from faster_whisper import WhisperModel
    m = WhisperModel("small.en", device="cpu", compute_type="int8")
    out = {}
    for pid, p in cfg["parts"].items():
        clip = os.path.join(folder, p["clip"])
        if not os.path.exists(clip):
            continue
        segs, _ = m.transcribe(clip, word_timestamps=True, initial_prompt=cfg.get("prompt", ""))
        out[pid] = [[w.word.strip(), w.start, w.end] for s in segs for w in s.words]
        print(pid, " ".join(w[0] for w in out[pid]), flush=True)
    os.makedirs(os.path.join(folder, "work"), exist_ok=True)
    json.dump(out, open(os.path.join(folder, "work", "words.json"), "w"), indent=1)


def caption_units(ws, fix, accents):
    units = []
    ended = True
    for t, s, e in ws:
        raw = t
        t = fix.get(t.strip(".,!?").lower(), t.strip(",."))
        if units and not ended and (e - s < 0.16 or len(t) <= 2) and len(units[-1][0]) + len(t) < 14 and units[-1][3] == 1:
            units[-1][0] += " " + t; units[-1][2] = e; units[-1][3] = 2
        else:
            units.append([t, s, e, 1])
        ended = raw.rstrip()[-1:] in ".,!?"
    for k in range(len(units) - 1):
        units[k][2] = units[k + 1][1] if units[k + 1][1] - units[k][2] < 0.4 else units[k][2] + 0.15
    acc = {a.lower() for a in accents}
    return [(u[0], u[1], u[2], any(x.strip(".,!?").lower() in acc for x in u[0].split())) for u in units]


_cap_cache = {}


def caption_sprite(text, accent):
    key = (text, accent)
    if key not in _cap_cache:
        f = font(92, 800)
        l, t, r, b = f.getbbox(text)
        size = 92
        while r - l > 860 and size > 50:
            size -= 6; f = font(size, 800); l, t, r, b = f.getbbox(text)
        im = Image.new("RGBA", (r - l + 40, b - t + 40), (0, 0, 0, 0))
        d = ImageDraw.Draw(im)
        col = (40, 170, 255) if accent else (255, 255, 255)
        d.text((20 - l, 20 - t), text, font=f, fill=col + (255,), stroke_width=7, stroke_fill=(0, 0, 0, 255))
        _cap_cache[key] = np.array(im)
    return _cap_cache[key]


def paste_rgba(dst, rgba, x, y, alpha=1.0):
    h, w = rgba.shape[:2]
    x0, y0 = max(0, x), max(0, y); x1, y1 = min(dst.shape[1], x + w), min(dst.shape[0], y + h)
    if x1 <= x0 or y1 <= y0:
        return
    s = rgba[y0 - y:y1 - y, x0 - x:x1 - x]
    a = s[:, :, 3:4].astype(np.float32) / 255 * alpha
    dst[y0:y1, x0:x1] = (dst[y0:y1, x0:x1] * (1 - a) + s[:, :, 2::-1] * a).astype(np.uint8)


def draw_caption(frame, units, t, cy=1360):
    for text, s, e, acc in units:
        if s - 0.02 <= t < e:
            sp = caption_sprite(text, acc)
            k = 0.9 + 0.1 * min(1, (t - s) / 0.1)
            sp2 = cv2.resize(sp, None, fx=k, fy=k)
            paste_rgba(frame, sp2, W // 2 - sp2.shape[1] // 2, cy - sp2.shape[0] // 2)
            return


# ------------------------------------------------------------------ cards
def text_block(lines, size, color=(255, 255, 255), width=920, wght=800, spacing=1.08):
    f = font(size, wght)
    while max(f.getbbox(ln)[2] - f.getbbox(ln)[0] for ln, _ in lines) > width - 40 and size > 30:
        size -= 4; f = font(size, wght)
    rows = []
    for ln, col in lines:
        rows.append((ln, col or color))
    hs = [f.getbbox(r[0]) for r in rows]
    lh = int(size * spacing)
    im = Image.new("RGBA", (width, lh * len(rows) + 30), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    for i, (ln, col) in enumerate(rows):
        l, t, r, b = hs[i]
        d.text(((width - (r - l)) // 2 - l, i * lh + 10 - t // 2), ln, font=f, fill=tuple(col) + (255,))
    return np.array(im)


def image_card(img_bgr, w=940, radius=26, border=None):
    h = int(img_bgr.shape[0] * w / img_bgr.shape[1])
    im = cv2.resize(img_bgr, (w, h), interpolation=cv2.INTER_AREA)
    rgba = np.dstack([im[:, :, ::-1], np.full((h, w), 255, np.uint8)])
    mask = Image.new("L", (w, h), 0); ImageDraw.Draw(mask).rounded_rectangle([0, 0, w - 1, h - 1], radius, fill=255)
    rgba[:, :, 3] = np.array(mask)
    if border:
        b = Image.fromarray(rgba); ImageDraw.Draw(b).rounded_rectangle([1, 1, w - 2, h - 2], radius, outline=tuple(border) + (255,), width=6)
        rgba = np.array(b)
    return rgba


def mark_sprite(kind, size=170):
    im = Image.new("RGBA", (size, size), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    col = (240, 49, 61) if kind == "x" else (40, 230, 110)
    d.ellipse([4, 4, size - 4, size - 4], fill=col + (255,), outline=(255, 255, 255, 255), width=8)
    p = size * 0.3; q = size - p
    if kind == "x":
        d.line([p, p, q, q], fill=(255, 255, 255, 255), width=18); d.line([p, q, q, p], fill=(255, 255, 255, 255), width=18)
    else:
        d.line([size * 0.27, size * 0.52, size * 0.44, size * 0.68, size * 0.74, size * 0.34], fill=(255, 255, 255, 255), width=18, joint="curve")
    return np.array(im)


def load_visual(folder, spec):
    if spec.startswith("frame:"):
        path, at = spec[6:].rsplit("@", 1)
        cap = cv2.VideoCapture(os.path.join(folder, path)); cap.set(cv2.CAP_PROP_POS_MSEC, float(at) * 1000)
        return cap.read()[1]
    return cv2.imread(os.path.join(folder, spec))


# ------------------------------------------------------------------ POV tracking + pin
def track_quads(frames):
    qs = []
    for f in frames:
        hsv = cv2.cvtColor(f, cv2.COLOR_BGR2HSV)
        m = cv2.inRange(hsv, (40, 90, 60), (85, 255, 255))
        m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
        cs, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        if not cs:
            qs.append(None); continue
        c = max(cs, key=cv2.contourArea).reshape(-1, 2).astype(np.float32)
        hull = cv2.convexHull(c).reshape(-1, 2)
        s, d = hull.sum(1), hull[:, 0] - hull[:, 1]
        qs.append(np.array([hull[s.argmin()], hull[d.argmax()], hull[s.argmax()], hull[d.argmin()]], np.float32))
    good = [q for q in qs if q is not None]
    med = np.median(good, 0)
    arr = np.array([q if q is not None else med for q in qs])
    # corners are often occluded by the hand for a few frames: reject jumps against the median, then smooth
    dev = np.abs(arr - med).max((1, 2))
    arr[dev > 25] = med
    k = 7
    pad = np.concatenate([np.repeat(arr[:1], k, 0), arr, np.repeat(arr[-1:], k, 0)])
    sm = np.array([pad[i:i + 2 * k + 1].mean(0) for i in range(len(arr))])
    return sm


def green_alpha(f):
    hsv = cv2.cvtColor(f, cv2.COLOR_BGR2HSV)
    m = cv2.inRange(hsv, (38, 70, 45), (88, 255, 255))
    # drop small non-green specks inside the screen (AI dust) and keep the key soft at the edge
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
    return cv2.GaussianBlur(m, (5, 5), 0).astype(np.float32)[:, :, None] / 255


def despill(f, a):
    g = f.astype(np.int16)
    lim = np.maximum(g[:, :, 0], g[:, :, 2])
    near = (cv2.dilate((a[:, :, 0] > 0.02).astype(np.uint8), np.ones((9, 9), np.uint8)) > 0)
    g[:, :, 1] = np.where(near & (g[:, :, 1] > lim), lim, g[:, :, 1])
    return g.astype(np.uint8)


def render_pov(p, folder, plate, pfps, tclip, units, ff):
    quads = track_quads(plate)
    rec, rfps = read_frames(os.path.join(folder, p["screen"]))
    rh, rw = rec[0].shape[:2]
    src = np.float32([[0, 0], [rw, 0], [rw, rh], [0, rh]])
    cxq = float(np.median(quads[:, :, 0].mean(1)))
    cx = float(np.clip(cxq + p.get("win_dx", 0), 303.75, 1920 - 303.75))
    x0 = int(round(cx - 303.75)); ww = 608
    rec0, rate = p.get("screen_start", 0.0), p.get("screen_rate", 1.0)
    for t in tclip:
        i = min(len(plate) - 1, int(round(t * pfps)))
        f = plate[i]
        q = quads[i].copy()
        c = q.mean(0); q = c + (q - c) * 1.012
        Hm = cv2.getPerspectiveTransform(src, q.astype(np.float32))
        ri = min(len(rec) - 1, max(0, int((rec0 + (t - tclip[0]) * rate) * rfps)))
        warped = cv2.warpPerspective(rec[ri], Hm, (1920, 1080), flags=cv2.INTER_AREA, borderValue=(0, 0, 0))
        a = green_alpha(f)
        comp = (despill(f, a) * (1 - a) + warped * a).astype(np.uint8)
        win = comp[:, x0:x0 + ww]
        out = cv2.resize(win, (W, H), interpolation=cv2.INTER_CUBIC)
        draw_caption(out, units, t)
        ff.stdin.write(out.tobytes())


def selfie_frame(f, top=None):
    if top is None:
        win = f[:, 656:1264]
        return cv2.resize(win, (W, H), interpolation=cv2.INTER_CUBIC)
    # split: graphic band on top (0..top), selfie crop below, head at the band's top
    out = np.empty((H, W, 3), np.uint8); out[:] = BG
    bh = H - top
    cw = 820; ch = int(cw * bh / W)
    x0 = 960 - cw // 2; y0 = 40
    out[top:] = cv2.resize(f[y0:y0 + ch, x0:x0 + cw], (W, bh), interpolation=cv2.INTER_CUBIC)
    g = np.linspace(0, 1, 60)[:, None, None]
    out[top:top + 60] = (out[top:top + 60] * g + np.array(BG) * (1 - g)).astype(np.uint8)
    return out


def render_selfie(p, folder, plate, pfps, tclip, units, ff, cfg):
    gfx = p.get("graphics", [])
    sprites = []
    for g in gfx:
        if "image" in g:
            sp = image_card(load_visual(folder, g["image"]), w=g.get("w", 800), border=g.get("border"))
        else:
            sp = text_block([(ln, c) for ln, c in g["text"]], g.get("size", 96))
        mk = mark_sprite(g["mark"]) if g.get("mark") else None
        sub = text_block([(g["sub"], g.get("sub_color"))], 58, wght=700) if g.get("sub") else None
        sprites.append((g, sp, mk, sub))
    top = p.get("split", 900 if gfx else None)
    cap_y = top + 5 if top else 1360
    t0 = tclip[0]
    for t in tclip:
        i = min(len(plate) - 1, int(round(t * pfps)))
        out = selfie_frame(plate[i], top)
        lt = t - t0
        for g, sp, mk, sub in sprites:
            if not (g.get("t0", 0) <= lt < g.get("t1", 999)):
                continue
            age = lt - g.get("t0", 0)
            a = min(1, age / 0.18)
            y = g.get("y", 270) + int(30 * (1 - a))
            paste_rgba(out, sp, W // 2 - sp.shape[1] // 2, y, a)
            yb = y + sp.shape[0]
            if mk is not None and age > g.get("mark_at", 0.3):
                k = min(1, (age - g.get("mark_at", 0.3)) / 0.15)
                m2 = cv2.resize(mk, None, fx=0.6 + 0.4 * k, fy=0.6 + 0.4 * k)
                paste_rgba(out, m2, W // 2 + sp.shape[1] // 2 - m2.shape[1] + 10 - 40, yb - m2.shape[0] + 30)
            if sub is not None:
                paste_rgba(out, sub, W // 2 - sub.shape[1] // 2, yb + 20, a)
        draw_caption(out, units, t, cap_y)
        ff.stdin.write(out.tobytes())


def part_span(folder, p):
    a = decode(os.path.join(folder, p["clip"]))
    s, e = speech_span(a)
    s = p.get("start", s); e = p.get("end", e)
    return a, s, e


def render_part(folder, cfg, pid):
    p = cfg["parts"][pid]
    allw = json.load(open(os.path.join(folder, "work", "words.json")))
    units = caption_units(allw.get(pid, []), cfg.get("fix", {}), cfg.get("accents", []))
    a, s, e = part_span(folder, p)
    n = int(round((e - s) * FPS))
    tclip = s + np.arange(n) / FPS
    plate, pfps = read_frames(os.path.join(folder, p["clip"]))
    out = os.path.join(folder, "work", f"part_{pid}.mp4")
    ff = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                           "-c:v", "libx264", "-preset", "fast", "-crf", "16", "-pix_fmt", "yuv420p", out], stdin=subprocess.PIPE)
    if p.get("kind") == "pov":
        render_pov(p, folder, plate, pfps, tclip, units, ff)
    else:
        render_selfie(p, folder, plate, pfps, tclip, units, ff, cfg)
    ff.stdin.close(); ff.wait()
    json.dump({"start": s, "end": e, "frames": n}, open(out + ".json", "w"))
    print("part", pid, f"{s:.2f}-{e:.2f}s", n, "frames", flush=True)
    return pid


def _rp(args):
    return render_part(*args)


# ------------------------------------------------------------------ export
def export(folder, cfg, name, order):
    order = [pid for pid in order if os.path.exists(os.path.join(folder, cfg["parts"][pid]["clip"]))]
    voice = []
    for pid in order:
        p = cfg["parts"][pid]
        a = decode(os.path.join(folder, p["clip"]))
        meta = json.load(open(os.path.join(folder, "work", f"part_{pid}.mp4.json")))
        i0 = int(round(meta["start"] * SR)); nn = meta["frames"] * SR // FPS
        seg = a[i0:i0 + nn].copy()
        if len(seg) < nn:
            seg = np.vstack([seg, np.zeros((nn - len(seg), 2), np.float32)])
        f = int(0.008 * SR); r = np.linspace(0, 1, f, dtype=np.float32)[:, None]
        seg[:f] *= r; seg[-f:] *= r[::-1]
        voice.append(seg * 10 ** (p.get("gain_db", 0) / 20))
    voice = np.vstack(voice)
    dv = len(voice) / SR; total = dv + 3.6; nt = int(round(total * SR))
    v = np.zeros((nt, 2), np.float32); v[:len(voice)] = voice
    mono = voice.mean(1); w = 960; m = len(mono) // w
    rms = np.sqrt((mono[:m * w].reshape(m, w) ** 2).mean(1)); sdb = 20 * np.log10(np.median(rms[rms > 10 ** (-42 / 20)]) + 1e-9)
    mus = decode(MUSIC)
    if len(mus) < nt:
        mus = np.vstack([mus] * (nt // len(mus) + 1))
    mus = mus[:nt].copy(); mm = mus.mean(1)
    mr = np.sqrt((mm[:len(mm) // w * w].reshape(-1, w) ** 2).mean(1)); mdb = 20 * np.log10(np.median(mr[mr > 1e-4]) + 1e-9)
    t = np.arange(nt) / SR
    lift = np.clip((t - (dv - 0.25)) / 0.5, 0, 1)
    gain = (sdb - 18 - mdb) + 10 * lift * lift * (3 - 2 * lift)
    mus *= (10 ** (gain / 20))[:, None] * np.clip((total - t) / 2.5, 0, 1)[:, None]
    from scipy.io import wavfile
    wav = os.path.join(folder, "work", f"{name}.wav")
    wavfile.write(wav, SR, (v + mus).astype(np.float32))
    lst = os.path.join(folder, "work", f"{name}.txt")
    open(lst, "w").write("\n".join(f"file '{os.path.join(folder, 'work', f'part_{pid}.mp4')}'" for pid in order))
    body = os.path.join(folder, "work", f"{name}-body.mp4")
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", body], check=True)
    out = os.path.join(folder, f"{name}.mp4")
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", body, "-i", END, "-i", wav, "-filter_complex",
                    "[0:v]format=yuv420p,setsar=1[a];[1:v]scale=1080:1920,setsar=1,format=yuv420p,fps=30[b];[a][b]concat=n=2:v=1:a=0[v];"
                    "[2:a]volume=4.5dB,alimiter=limit=0.89:attack=3:release=40:level=disabled[aud]",
                    "-map", "[v]", "-map", "[aud]", "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-maxrate", "7M", "-bufsize", "14M",
                    "-pix_fmt", "yuv420p", "-r", "30", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart", "-shortest", out], check=True)
    print("wrote", out, f"voice {dv:.1f}s, total {total:.1f}s, parts {order}", flush=True)


def main():
    folder = os.path.abspath(sys.argv[1]); cmd = sys.argv[2]
    cfg = json.load(open(os.path.join(folder, "edit.json")))
    if cmd in ("words", "all"):
        words(folder, cfg)
    if cmd in ("render", "all"):
        ids = [pid for pid, p in cfg["parts"].items() if os.path.exists(os.path.join(folder, p["clip"]))]
        if "--parts" in sys.argv:
            ids = sys.argv[sys.argv.index("--parts") + 1].split(",")
        from multiprocessing import Pool
        with Pool(min(len(ids), 5)) as pool:
            list(pool.imap_unordered(_rp, [(folder, cfg, i) for i in ids]))
    if cmd in ("exports", "all"):
        for name, order in cfg["exports"].items():
            export(folder, cfg, name, order)


if __name__ == "__main__":
    main()
