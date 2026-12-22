#!/usr/bin/env python3.13
"""POV 1.2 builder.

    python3 tools/pov12/build.py "<video folder>" render [--parts 2,3] [--frames N]
    python3 tools/pov12/build.py "<video folder>" audio
    python3 tools/pov12/build.py "<video folder>" mux

The video folder holds Raw/, visual-research/, work/ and tools/scenes.py (the only hand-authored
file). Output: <folder>/<SLUG>-V1.mp4.
"""
import importlib.util
import json
import os
import subprocess
import sys
from multiprocessing import Pool

import cv2
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from engine import Plate, Recording, Composer, Captions, homography, ease, smooth, OUT_W, OUT_H  # noqa
from screen import FixedScreen

ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
FPS = 30
FONT = os.path.join(ROOT, "Reels", "rr-reel-template", "public", "fonts", "PlusJakartaSans-Var.ttf")
END_SCREEN = os.path.join(ROOT, "RR-End-Screen-9x16.mp4")
MUSIC = os.path.join(ROOT, "bg-music.mp3")


SCENES_FILE = os.environ.get("POV12_SCENES", "scenes.py")


def load_scenes(folder):
    spec = importlib.util.spec_from_file_location("scenes", os.path.join(folder, "tools", SCENES_FILE))
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


# ------------------------------------------------------------------ timeline
def frames_of(part):
    """list of clip times, one per output frame, following the kept spans"""
    out = []
    for t0, t1 in part["spans"]:
        n = int(round((t1 - t0) * FPS))
        out += [t0 + j / FPS for j in range(n)]
    return np.array(out)


def audio_active(folder, clip):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", os.path.join(folder, clip), "-f", "f32le", "-ac", "1", "-ar", "48000", "-"],
                         capture_output=True).stdout
    a = np.frombuffer(raw, np.float32)
    w = 480
    n = len(a) // w
    db = 20 * np.log10(np.sqrt((a[:n * w].reshape(n, w) ** 2).mean(1)) + 1e-9)
    return db  # 10 ms hops


def word_times(folder, part, words):
    """caption units with start/end in clip time; starts snapped to the real speech onset"""
    db = audio_active(folder, part["clip"])
    active = db > -40
    units = []
    for text, a, b in part["groups"]:
        s, e = words[a][1], words[b][2]
        # whisper starts early after a pause: move to the first active 10 ms hop inside the word
        i0, i1 = int(max(0, (s - 0.05) * 100)), int(min(len(active) - 1, e * 100))
        hit = np.nonzero(active[i0:i1 + 1])[0]
        if len(hit):
            s = max(s, (i0 + hit[0]) / 100 - 0.03)
        units.append([text, s, max(e, s + 0.12)])
    # no overlaps
    for k in range(len(units) - 1):
        if units[k][2] > units[k + 1][1]:
            units[k][2] = units[k + 1][1]
    return units


def caption_at(units, t):
    cur = None
    for k, (text, s, e) in enumerate(units):
        nxt = units[k + 1][1] if k + 1 < len(units) else 1e9
        hold_to = nxt if nxt - e < 0.35 else e + 0.14
        if s - 0.02 <= t < hold_to:
            cur = (text, s)
    return cur


# ------------------------------------------------------------------ face tracking (selfies)
def track_face(path, n_frames):
    import mediapipe as mp
    from mediapipe.tasks import python as mpt
    from mediapipe.tasks.python import vision
    det = vision.FaceLandmarker.create_from_options(vision.FaceLandmarkerOptions(
        base_options=mpt.BaseOptions(model_asset_path=os.path.join(os.path.dirname(path), "..", "work", "face_landmarker.task")),
        num_faces=1))
    cap = cv2.VideoCapture(path)
    xs, ys = [], []
    while True:
        ok, f = cap.read()
        if not ok:
            break
        r = det.detect(mp.Image(image_format=mp.ImageFormat.SRGB, data=cv2.cvtColor(f, cv2.COLOR_BGR2RGB)))
        if r.face_landmarks:
            l = r.face_landmarks[0]
            xs.append(np.mean([l[i].x for i in (1, 33, 263)]) * 1920)
            ys.append(np.mean([l[i].y for i in (33, 263)]) * 1080)
        else:
            xs.append(np.nan); ys.append(np.nan)
    xs, ys = np.array(xs), np.array(ys)
    idx = np.arange(len(xs))
    v = ~np.isnan(xs)
    xs = np.interp(idx, idx[v], xs[v]); ys = np.interp(idx, idx[v], ys[v])
    return smooth(xs, 6), smooth(ys, 6)


# ------------------------------------------------------------------ POV per-frame parameters
def beat_params(part, t):
    """interpolated (T, s, bias, rec_t) at clip time t"""
    beats = part["beats"]
    lead, dur = 0.15, 0.40
    cur = beats[0]
    prev = beats[0]
    for k, b in enumerate(beats):
        if t >= b["t"] - lead:
            prev, cur = (beats[k - 1] if k > 0 else b), b
    if cur is prev:
        a = 1.0
    else:
        a = ease((t - (cur["t"] - lead)) / dur)
    T = (np.array(prev["T"]) * (1 - a) + np.array(cur["T"]) * a)
    s = prev["s"] * (1 - a) + cur["s"] * a
    bias = prev["bias"] * (1 - a) + cur["bias"] * a
    off = np.array(prev.get("off", (0, -45)), float) * (1 - a) + np.array(cur.get("off", (0, -45)), float) * a
    # recording time: last beat whose switch time has passed
    rec_t = None
    for b in beats:
        at = b.get("rec_at", b["t"])
        if t >= at:
            r = b["rec"]
            if isinstance(r, tuple):
                r0, r1, c0, c1 = r
                u = min(1.0, max(0.0, (t - c0) / (c1 - c0)))
                rec_t = r0 + (r1 - r0) * u
            else:
                rec_t = r
    if rec_t is None:
        rec_t = beats[0]["rec"] if not isinstance(beats[0]["rec"], tuple) else beats[0]["rec"][0]
    return T, s, bias, rec_t, off


def pov_plan(part, plate, tclip):
    """per output frame: view (x0,y0,s), window (cx,wy0,hwin), rec_t"""
    n = len(tclip)
    view = np.zeros((n, 3)); win = np.zeros((n, 3)); rec_t = np.zeros(n)
    Ts = np.zeros((n, 2)); ss = np.zeros(n); bias = np.zeros(n); pulses = np.zeros(n); offs = np.zeros((n, 2))
    beat_starts = [b["t"] for b in part["beats"][1:]]
    for j, t in enumerate(tclip):
        T, s, b, r, o = beat_params(part, t)
        Ts[j], ss[j], bias[j], rec_t[j], offs[j] = T, s, b, r, o
        p = 0.0
        for bs in beat_starts:
            d = t - bs
            if -0.1 <= d < 0.3:
                p = max(p, ease((d + 0.1) / 0.4))
            elif 0.3 <= d < 0.9:
                p = max(p, 1 - ease((d - 0.3) / 0.6))
        pulses[j] = p
    tip_uv = np.zeros((n, 2)); tipw = np.zeros(n); tip_x = np.zeros(n); qcx = np.zeros(n); qcy = np.zeros(n)
    for j, t in enumerate(tclip):
        i = min(plate.n - 1, int(round(t * plate.fps)))
        q = plate.quad_s[i]
        Hq = homography([[0, 0], [1920, 0], [1920, 1080], [0, 1080]], q)
        tipp = plate.tip[i]
        uv = cv2.perspectiveTransform(np.float32([[tipp]]), np.linalg.inv(Hq))[0][0]
        w = float(plate.tip_w[i])
        tip_uv[j] = w * uv + (1 - w) * np.array([960.0, 540.0])
        tipw[j] = w; tip_x[j] = tipp[0]; qcx[j] = q[:, 0].mean(); qcy[j] = q[:, 1].mean()
    # smooth the screen-space tip a little more so taps do not shake the page
    tip_uv = smooth(tip_uv, 2.0)
    s_s = smooth(ss, 1.5)
    x0 = Ts[:, 0] - (tip_uv[:, 0] + smooth(offs[:, 0], 1.5)) / s_s
    y0 = Ts[:, 1] - (tip_uv[:, 1] + smooth(offs[:, 1], 1.5)) / s_s
    x0 = np.clip(x0, 0, 1920 - 1920 / s_s); y0 = np.clip(y0, 0, 1080 - 1080 / s_s)
    # recording jumps are instant, but the pan must be smooth either side of them
    view[:, 0], view[:, 1], view[:, 2] = smooth(x0, 1.2), smooth(y0, 1.2), s_s
    hwin = 1000.0 - 80.0 * pulses
    wwin = hwin * 9 / 16
    lead = 3
    tip_lead = np.concatenate([tip_x[lead:], np.repeat(tip_x[-1:], lead)])
    cx_des = tipw * (tip_lead + bias * wwin) + (1 - tipw) * qcx
    cx = smooth(cx_des, 3.5)
    cx = np.clip(cx, wwin / 2, 1920 - wwin / 2)
    wy0 = np.clip(smooth(qcy, 5.0) - 410 * hwin / 1000.0, 0, 1080 - hwin)
    win[:, 0], win[:, 1], win[:, 2] = cx, wy0, hwin
    return view, win, rec_t


def fixed_window_cx(plate, win_u):
    """one plate-x centre for the whole clip: the middle of screen u-range win_u, at mid height, median over frames"""
    xs = []
    for q in plate.quad_s:
        H = homography([[0, 0], [1920, 0], [1920, 1080], [0, 1080]], q)
        pts = cv2.perspectiveTransform(np.float32([[[win_u[0], 540], [win_u[1], 540]]]), H)[0]
        xs.append(pts[:, 0].mean())
    return float(np.clip(np.median(xs), 303.75, 1920 - 303.75))


# ------------------------------------------------------------------ render one part
def render_part(args):
    folder, pid, max_frames = args
    sc = load_scenes(folder)
    part = [p for p in sc.PARTS if p["id"] == pid][0]
    words = json.load(open(os.path.join(folder, "work", "words_small.en.json")))[part.get("words_key", str(pid))]
    units = word_times(folder, part, words)
    tclip = frames_of(part)
    if max_frames:
        tclip = tclip[:max_frames]
    clip = os.path.join(folder, part["clip"])
    comp = Composer()
    caps = Captions(FONT)
    out_path = os.path.join(folder, "work", f"render_part{pid}.mp4")
    ff = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{OUT_W}x{OUT_H}", "-r", str(FPS),
                           "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "12", "-pix_fmt", "yuv420p", "-r", str(FPS), out_path],
                          stdin=subprocess.PIPE)
    if part["kind"] == "pov" and "screen" in part:
        plate = Plate(clip, os.path.join(folder, part["track"]))
        scr = FixedScreen(folder, part["screen"])
        rows = np.arange(OUT_H, dtype=np.float32)
        u = np.clip((rows - 1320) / (1520 - 1320), 0, 1)
        scrim = (0.62 * u * u * (3 - 2 * u))[:, None, None]
        cx = fixed_window_cx(plate, part["win_u"])
        win = (cx, 0.0, 1080.0)
        print(f"part {pid}: fixed window centre plate x {cx:.1f}, 1080 tall, for the whole clip", flush=True)
        rev = part.get("reverse")
        for j, t in enumerate(tclip):
            tp = (rev - t) if rev else t
            i = min(plate.n - 1, max(0, int(round(tp * plate.fps))))
            frame = comp.pov(plate, i, scr.frame(t), (0.0, 0.0, 1.0), win)
            frame = (frame.astype(np.float32) * (1 - scrim)).astype(np.uint8)
            c = caption_at(units, t)
            if c:
                caps.draw(frame, c[0], scale=0.9 + 0.1 * ease((t - c[1]) / 0.10))
            ff.stdin.write(frame.tobytes())
    elif part["kind"] == "pov":
        plate = Plate(clip, os.path.join(folder, part["track"]))
        rec = Recording(os.path.join(folder, sc.RECORDINGS[part["rec"]]))
        view, win, rec_t = pov_plan(part, plate, tclip)
        rows = np.arange(OUT_H, dtype=np.float32)
        u = np.clip((rows - 1320) / (1520 - 1320), 0, 1)
        scrim = (0.62 * u * u * (3 - 2 * u))[:, None, None]
        for j, t in enumerate(tclip):
            i = min(plate.n - 1, int(round(t * plate.fps)))
            frame = comp.pov(plate, i, rec.at(rec_t[j]), tuple(view[j]), tuple(win[j]))
            frame = (frame.astype(np.float32) * (1 - scrim)).astype(np.uint8)
            c = caption_at(units, t)
            if c:
                age = t - c[1]
                sc_ = 0.9 + 0.1 * ease(age / 0.10)
                caps.draw(frame, c[0], scale=sc_)
            ff.stdin.write(frame.tobytes())
    else:
        plate = Plate(clip)
        fx, fy = track_face(clip, plate.n)
        # jump-cut punch-in: alternate window height per kept span so a cut inside a pause reads as an edit
        span_idx = np.zeros(len(tclip), int)
        k, base = 0, 0
        for si, (t0, t1) in enumerate(part["spans"]):
            n = int(round((t1 - t0) * FPS))
            span_idx[base:base + n] = si; base += n
        for j, t in enumerate(tclip):
            i = min(plate.n - 1, int(round(t * plate.fps)))
            hwin = 1080.0 if span_idx[j] % 2 == 0 else float(part.get("punch", 1010.0))
            wwin = hwin * 9 / 16
            cx = float(np.clip(fx[i] + 10, wwin / 2, 1920 - wwin / 2))
            wy0 = 0.0 if hwin == 1080.0 else (1080.0 - hwin) * 0.35
            frame = comp.selfie(plate, i, (cx, wy0, hwin))
            c = caption_at(units, t)
            if c:
                age = t - c[1]
                caps.draw(frame, c[0], scale=0.9 + 0.1 * ease(age / 0.10))
            ff.stdin.write(frame.tobytes())
    ff.stdin.close()
    ff.wait()
    return pid, len(tclip), out_path


# ------------------------------------------------------------------ audio
def decode(path, rate=48000):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", "2", "-ar", str(rate), "-"], capture_output=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2)


def build_audio(folder, sc):
    sr = 48000
    voice = []
    for part in sc.PARTS:
        a = decode(os.path.join(folder, part["clip"]))
        g = 10 ** (sc.GAIN_DB[part["id"]] / 20)
        for t0, t1 in part["spans"]:
            n = int(round((t1 - t0) * FPS)) * sr // FPS
            i0 = int(round(t0 * sr))
            seg = a[i0:i0 + n].copy()
            if len(seg) < n:
                seg = np.vstack([seg, np.zeros((n - len(seg), 2), np.float32)])
            f = int(0.006 * sr)
            ramp = np.linspace(0, 1, f, dtype=np.float32)[:, None]
            seg[:f] *= ramp; seg[-f:] *= ramp[::-1]
            voice.append(seg * g)
    voice = np.vstack(voice)
    dur_voice = len(voice) / sr
    end = 3.6
    total = dur_voice + end
    n_total = int(round(total * sr))
    v = np.zeros((n_total, 2), np.float32); v[:len(voice)] = voice
    # speech level (median of active 20 ms windows) -> music 18 dB under
    mono = voice.mean(1); w = 960; m = len(mono) // w
    rms = np.sqrt((mono[:m * w].reshape(m, w) ** 2).mean(1)); act = rms > 10 ** (-42 / 20)
    speech_db = 20 * np.log10(np.median(rms[act]) + 1e-9)
    mus = decode(MUSIC)
    if len(mus) < n_total:
        mus = np.vstack([mus] * (n_total // len(mus) + 1))
    mus = mus[:n_total].copy()
    mm = mus.mean(1); mr = np.sqrt((mm[:len(mm) // w * w].reshape(-1, w) ** 2).mean(1)); mdb = 20 * np.log10(np.median(mr[mr > 1e-4]) + 1e-9)
    base_gain_db = (speech_db - 18.0) - mdb
    gain = np.full(n_total, base_gain_db, np.float32)
    t = np.arange(n_total) / sr
    last_word = dur_voice - 0.25
    lift = np.clip((t - last_word) / 0.5, 0, 1)
    gain += 10.0 * (lift * lift * (3 - 2 * lift))
    fade = np.clip((total - t) / 2.5, 0, 1)
    mus *= (10 ** (gain / 20))[:, None] * fade[:, None]
    mus[:int(0.4 * sr)] *= np.linspace(0, 1, int(0.4 * sr), dtype=np.float32)[:, None]
    mix = v + mus
    peak = float(np.abs(mix).max())
    print(f"voice {dur_voice:.2f}s, speech {speech_db:.1f} dBFS med, music {base_gain_db:+.1f} dB applied, mix peak {20*np.log10(peak+1e-9):+.1f} dBFS")
    wav = os.path.join(folder, "work", "mix.wav")
    from scipy.io import wavfile
    wavfile.write(wav, sr, mix.astype(np.float32))
    json.dump({"voice_dur": float(dur_voice), "total": float(total), "speech_db": float(speech_db), "music_gain_db": float(base_gain_db), "peak_db": float(20 * np.log10(peak + 1e-9))},
              open(os.path.join(folder, "work", "audio_info.json"), "w"))
    return wav


# ------------------------------------------------------------------ mux
def mux(folder, sc):
    parts = [os.path.join(folder, "work", f"render_part{p['id']}.mp4") for p in sc.PARTS]
    lst = os.path.join(folder, "work", "concat.txt")
    open(lst, "w").write("\n".join(f"file '{p}'" for p in parts))
    body = os.path.join(folder, "work", "body.mp4")
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", body], check=True)
    wav = os.path.join(folder, "work", "mix.wav")
    ver = sys.argv[sys.argv.index("--version") + 1] if "--version" in sys.argv else "1"
    out = os.path.join(folder, f"{sc.SLUG}-V{ver}.mp4")
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", body, "-i", END_SCREEN, "-i", wav, "-filter_complex",
                    "[0:v]format=yuv420p[a];[1:v]scale=1080:1920,format=yuv420p,fps=30[b];[a][b]concat=n=2:v=1:a=0[v];"
                    "[2:a]alimiter=limit=0.84:attack=3:release=40:level=disabled[aud]",
                    "-map", "[v]", "-map", "[aud]", "-c:v", "libx264", "-preset", "slow", "-crf", "20", "-maxrate", "7M", "-bufsize", "14M", "-pix_fmt", "yuv420p", "-r", "30",
                    "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart", "-shortest", out], check=True)
    print("wrote", out)


def main():
    folder = os.path.abspath(sys.argv[1])
    cmd = sys.argv[2]
    sc = load_scenes(folder)
    if cmd == "render":
        ids = [p["id"] for p in sc.PARTS]
        if "--parts" in sys.argv:
            ids = [int(x) for x in sys.argv[sys.argv.index("--parts") + 1].split(",")]
        mf = int(sys.argv[sys.argv.index("--frames") + 1]) if "--frames" in sys.argv else 0
        with Pool(min(len(ids), 6)) as pool:
            for pid, n, path in pool.imap_unordered(render_part, [(folder, i, mf) for i in ids]):
                print("part", pid, n, "frames ->", path, flush=True)
    elif cmd == "audio":
        build_audio(folder, sc)
    elif cmd == "mux":
        mux(folder, sc)


if __name__ == "__main__":
    main()
