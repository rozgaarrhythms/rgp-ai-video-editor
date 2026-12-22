"""Type 7 talking-head reel engine, lifted from 024 FFmpeg City / 025 AgentCraft.

One script for every AI-clone street render, run against a video folder that
holds `video.json` and `tools/scenes.py` (the only hand-authored file):

    video.json  {"raw": "Raw/x_FINAL_1080p.mp4", "pub": "stickman", "src": "Stickman"}

    python3 tools/type7/reel.py "<folder>" edl         # silence trim -> data/edl.json
    python3 tools/type7/reel.py "<folder>" media       # speaker.mp4 + voice.wav into public/<pub>/
    python3 tools/type7/reel.py "<folder>" transcribe  # whisper on the trimmed voice -> data/cut16k.json
    python3 tools/type7/reel.py "<folder>" faces       # Apple Vision 4 fps -> data/face_track.json
    python3 tools/type7/reel.py "<folder>" emit        # scenes.py + transcript -> src/<src>/beats.ts
    python3 tools/type7/reel.py "<folder>" audio       # bg-music.mp3 ducked under the voice -> mix.wav
    python3 tools/type7/reel.py "<folder>" mux  work/render.mp4 <out>.mp4
    python3 tools/type7/reel.py "<folder>" sync <out>.mp4

Rules carried over: voice extracted by timestamp (the render's AAC drifts at
every 10 s join), never processed beyond 6 ms join fades; every trim edge on
the source's 24 fps grid; music is the root bg-music.mp3, bed held 10 LU under
the voice (pre-gain recalibrated per voice), +lift after the last word, 2.5 s
fade; final audio muxed by ffmpeg because Remotion's AAC lands 43-90 ms late.
"""
import importlib.util, json, os, re, subprocess, sys
from itertools import combinations

HERE = os.path.dirname(os.path.abspath(__file__))
PROJ = os.path.abspath(os.path.join(HERE, "../.."))
TPL = os.path.join(PROJ, "Reels/rr-reel-template")
BED = os.path.join(PROJ, "bg-music.mp3")
SRC_FPS, FPS, END = 24, 30, 108
GRADE = ("eq=contrast=1.06:saturation=1.08:gamma=0.98,"
         "colorbalance=rs=-0.015:bs=0.025:rh=0.025:gh=0.008:bh=-0.02,"
         "curves=master=0/0.015 0.25/0.23 0.75/0.77 1/0.985,cas=0.4")
DUCK = "sidechaincompress=threshold=0.05:ratio=2.5:attack=60:release=450:makeup=1:knee=4"

ROOT = os.path.abspath(sys.argv[1])
CFG = json.load(open(os.path.join(ROOT, "video.json")))
PUB = os.path.join(TPL, "public", CFG["pub"])
RAW = os.path.join(ROOT, CFG["raw"])
SRC_FPS = CFG.get("src_fps", SRC_FPS)   # 24 for AI-clone renders; 30 for Manvendra's own CFR-normalised phone footage
# Duck timing per video (default 60/450). RGP Ep 2 says "drops in 80 ms", so 073 sets 80 to make its own mix true.
DUCK = DUCK.replace("attack=60", f"attack={CFG.get('duck_attack_ms', 60)}").replace("release=450", f"release={CFG.get('duck_release_ms', 450)}")
J = lambda *p: os.path.join(ROOT, *p)
# A silent cold open before the first word (079's 2.5 s Opus intro): voice and duck start after it, film runs longer.
LEAD = float(CFG.get("lead_s", 0))


def run(cmd, **kw):
    r = subprocess.run(cmd, capture_output=True, text=True, **kw)
    if r.returncode:
        print("FAIL:", " ".join(map(str, cmd[:12])), "\n", r.stderr[-1500:]); sys.exit(1)
    return r


def probe_dur(p):
    return float(run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p]).stdout)


def edl_data():
    return json.load(open(J("data/edl.json")))


# ---------------------------------------------------------------- silence trim
def edl():
    if not os.path.exists(J("work/voice48k.wav")):
        run(["ffmpeg", "-y", "-v", "error", "-i", RAW, "-vn", "-af", "aresample=async=1", "-ar", "48000", "-ac", "1",
             "-c:a", "pcm_s16le", J("work/voice48k.wav")])
    dur = round(round(probe_dur(RAW) * SRC_FPS) / SRC_FPS, 4)
    log = run(["ffmpeg", "-nostats", "-i", J("work/voice48k.wav"), "-af", f"silencedetect=noise={CFG.get('silence_db', -38)}dB:d={CFG.get('silence_d', 0.25)}", "-f", "null", "-"]).stderr
    starts = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", log)]
    ends = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", log)]
    sil = []
    for a, b in zip(starts, ends + [dur] * (len(starts) - len(ends))):
        if sil and a - sil[-1][1] < 0.12:
            sil[-1][1] = b
        else:
            sil.append([a, b])
    snap = lambda t: round(t * SRC_FPS) / SRC_FPS
    keep, t = [], 0.0
    for s, e in sil:
        a, b = s + 0.10, e - 0.06
        if b - a < 1 / SRC_FPS:
            continue
        a, b = snap(a), snap(b)
        if a > t:
            keep.append([round(t, 4), round(a, 4)])
        t = b
    if t < dur:
        keep.append([round(t, 4), dur])
    keep = [k for k in keep if k[1] - k[0] >= 2 / SRC_FPS]
    out = round(sum(b - a for a, b in keep), 4)
    json.dump({"src_fps": SRC_FPS, "src_dur": dur, "keep": keep, "duration": out}, open(J("data/edl.json"), "w"), indent=1)
    print(f"{len(keep)} segments, {dur:.2f}s -> {out:.2f}s (cut {dur - out:.2f}s)")


# ---------------------------------------------------------------- media
def media():
    os.makedirs(PUB, exist_ok=True)
    keep = edl_data()["keep"]
    parts = "".join(f"[0:v]trim={a}:{b},setpts=PTS-STARTPTS[v{i}];" for i, (a, b) in enumerate(keep))
    cat = parts + "".join(f"[v{i}]" for i in range(len(keep))) + f"concat=n={len(keep)}:v=1:a=0"
    run(["ffmpeg", "-y", "-v", "error", "-i", RAW, "-filter_complex", cat + f",{GRADE},fps=30,format=yuv420p[o]", "-map", "[o]",
         "-an", "-c:v", "libx264", "-crf", "16", "-preset", "medium", f"{PUB}/speaker.mp4"])
    parts = "".join(f"[0:a]atrim={a}:{b},asetpts=PTS-STARTPTS,afade=t=in:d=0.006,afade=t=out:st={b - a - 0.006:.4f}:d=0.006[a{i}];"
                    for i, (a, b) in enumerate(keep))
    fc = parts + "".join(f"[a{i}]" for i in range(len(keep))) + f"concat=n={len(keep)}:v=0:a=1[o]"
    run(["ffmpeg", "-y", "-v", "error", "-i", J("work/voice48k.wav"), "-filter_complex", fc, "-map", "[o]",
         "-ar", "48000", "-c:a", "pcm_s16le", f"{PUB}/voice.wav"])
    run(["ffmpeg", "-y", "-v", "error", "-i", f"{PUB}/voice.wav", "-ac", "1", "-ar", "16000", J("work/cut16k.wav")])
    print("  speaker.mp4, voice.wav ->", PUB)


def transcribe():
    run([os.environ.get("WHISPER_BIN", "whisper"), J("work/cut16k.wav"), "--model", "small.en", "--word_timestamps", "True",
         "--output_format", "json", "--output_dir", J("work")])
    os.replace(J("work/cut16k.json"), J("data/cut16k.json"))
    d = json.load(open(J("data/cut16k.json")))
    for s in d["segments"]:
        print(" ".join(f"{w['word'].strip()}@{w['start']:.2f}" for w in s["words"]))


# ---------------------------------------------------------------- face track
def source_cuts():
    """Hard cuts inside the render (part joins, punch-ins), in source seconds."""
    log = run(["ffmpeg", "-nostats", "-i", RAW, "-vf", "select='gt(scene,0.3)',showinfo", "-an", "-f", "null", "-"]).stderr
    return [float(x) for x in re.findall(r"pts_time:([\d.]+)", log)]


def to_cut(t_src):
    o = 0.0
    for a, b in edl_data()["keep"]:
        if a <= t_src < b:
            return round(o + t_src - a, 3)
        o += b - a
    return None


def faces():
    keep = edl_data()["keep"]
    joins, o = [0.0], 0.0
    for a, b in keep[:-1]:
        o += b - a; joins.append(round(o, 3))
    srcc = [c for c in (to_cut(t) for t in source_cuts()) if c is not None]
    cuts = sorted(set(joins + srcc))
    cuts = [c for i, c in enumerate(cuts) if i == 0 or c - cuts[i - 1] > 0.03]
    ff = J("work/ff"); os.makedirs(ff, exist_ok=True)
    for x in os.listdir(ff):
        os.remove(os.path.join(ff, x))
    run(["ffmpeg", "-y", "-v", "error", "-i", f"{PUB}/speaker.mp4", "-vf", "fps=4", os.path.join(ff, "%04d.png")])
    frames = sorted(os.listdir(ff))
    out = run(["swift", os.path.join(HERE, "face_rects.swift")] + frames, cwd=ff).stdout
    rows = {os.path.basename(l.split()[0]): l.split()[1:] for l in out.splitlines() if l.strip()}
    raw = []
    for i, x in enumerate(frames):
        r = rows.get(x)
        if r and r[0] != "none":
            raw.append((i / 4, float(r[0]), float(r[4]), float(r[3])))
    shot = lambda t: max(j for j, c in enumerate(cuts) if c <= t + 1e-6)
    pts = []
    for k in range(len(cuts)):
        ws = sorted(p[3] for p in raw if shot(p[0]) == k)
        if ws:
            med = ws[len(ws) // 2]
            pts += [(t, x, e) for t, x, e, w in raw if shot(t) == k and 0.6 * med <= w <= 1.6 * med]
    track = []
    for t, x, e in pts:
        k = shot(t)
        a, b = cuts[k], cuts[k + 1] if k + 1 < len(cuts) else 1e9
        win = [(xx, ee) for tt, xx, ee in pts if a <= tt < b and abs(tt - t) <= 0.5]
        track.append([round(t, 2), round(sum(w[0] for w in win) / len(win)), round(sum(w[1] for w in win) / len(win))])
    json.dump({"srcW": 1920, "srcH": 1080, "cuts": cuts, "track": track}, open(J("data/face_track.json"), "w"))
    print(f"{len(track)} samples ({len(raw) - len(pts)} dropped), {len(cuts)} shots: {cuts}")


# ---------------------------------------------------------------- beats.ts
def scenes_mod():
    spec = importlib.util.spec_from_file_location("scenes", J("tools/scenes.py"))
    m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
    return m


def words(fix):
    d = json.load(open(J("data/cut16k.json")))
    ws = [{"w": w["word"].strip(), "start": w["start"], "end": w["end"]} for s in d["segments"] for w in s["words"]]
    out, i = [], 0
    while i < len(ws):
        for bad, good in fix:
            b = bad.split()
            if [w["w"] for w in ws[i:i + len(b)]] == b:
                g = good.split()
                t0, t1 = ws[i]["start"], ws[i + len(b) - 1]["end"]
                step = (t1 - t0) / len(g)
                out += [{"w": x, "start": t0 + k * step, "end": t0 + (k + 1) * step} for k, x in enumerate(g)]
                i += len(b); break
        else:
            out.append(ws[i]); i += 1
    return out


def captions(ws, maxc=30):
    def balanced(unit):
        n = len(unit)
        txt = lambda a, b: " ".join(x["w"] for x in unit[a:b])
        for k in range(1, n + 1):
            best = None
            for cuts in combinations(range(1, n), k - 1):
                e = (0, *cuts, n)
                parts = [(e[i], e[i + 1]) for i in range(k)]
                lens = [len(txt(a, b)) for a, b in parts]
                if max(lens) > maxc and k < n:
                    continue
                score = max(lens) - 4 * sum(unit[b - 1]["w"].endswith(",") for a, b in parts[:-1])
                if best is None or score < best[0]:
                    best = (score, parts)
            if best:
                return [unit[a:b] for a, b in best[1]]
    units, cur, lines = [], [], []
    for i, w in enumerate(ws):
        cur.append(w)
        nxt = ws[i + 1] if i + 1 < len(ws) else None
        if not nxt or w["w"].endswith((".", "?", "!")) or nxt["start"] - w["end"] > 0.28 or (w["w"].endswith(",") and len(cur) >= 3):
            units.append(cur); cur = []
    for u in units:
        for part in balanced(u):
            lines.append({"start": part[0]["start"], "end": part[-1]["end"], "text": " ".join(x["w"] for x in part)})
    for a, b in zip(lines, lines[1:]):
        if b["start"] - a["end"] < 0.8:
            a["end"] = b["start"]
    for l in lines:
        l["start"], l["end"] = round(l["start"], 2), round(l["end"], 2)
    return lines


def emit():
    m = scenes_mod()
    total = edl_data()["duration"]
    rs = []
    for i, (bid, start, spk, eye, draws) in enumerate(m.BEATS):
        end = m.BEATS[i + 1][1] if i + 1 < len(m.BEATS) else total
        rs.append(dict(id=bid, start=start, end=round(end, 3), dur=round(end - start, 3), spk=spk, eye=eye, draws=draws))
    ws = words(getattr(m, "FIX", []))
    caps = captions(ws, getattr(m, "CAPMAX", 30))
    face = json.load(open(J("data/face_track.json")))
    ts = os.path.join(TPL, "src", CFG["src"], "beats.ts")
    L = [f"// GENERATED by tools/type7/reel.py from Main Files- RR/{os.path.basename(ROOT)}. Do not edit.",
         "// Source of truth: tools/scenes.py + data/cut16k.json + data/face_track.json", "",
         "import type { Spk } from '../Type7/speaker';", "",
         f"export const TOTAL_SECONDS = {total};", "",
         f"export type BeatId = {' | '.join(repr(r['id']) for r in rs)};", "",
         "export const BEATS: { id: BeatId; start: number; end: number; dur: number; spk: Spk; eye: string; draws: string }[] = ["]
    L += [f"  {{ id: '{r['id']}', start: {r['start']}, end: {r['end']}, dur: {r['dur']}, spk: '{r['spk']}', "
          f"eye: {json.dumps(r['eye'])}, draws: {json.dumps(r['draws'])} }}," for r in rs]
    L += ["];", "", "export const CAPS = ["]
    L += [f"  {{ start: {c['start']}, end: {c['end']}, text: {json.dumps(c['text'])} }}," for c in caps]
    L += ["];", "", "/** Every spoken word, after FIX, for scenes that land marks on a word. */",
          "export const WORDS: [string, number][] = " + json.dumps([[w["w"], round(w["start"], 2)] for w in ws]) + ";", "",
          "/** Apple Vision at 4 fps on the trimmed speaker; every trim join and source cut is a shot. */",
          f"export const FACE = {{ srcW: 1920, srcH: 1080, cx: 960, eye: 340, cuts: {json.dumps(face['cuts'])}, "
          f"track: {json.dumps(face['track'])} as [number, number, number][] }};", ""]
    os.makedirs(os.path.dirname(ts), exist_ok=True)
    open(ts, "w").write("\n".join(L))
    print(f"wrote {ts}: {len(rs)} beats, mean {total / len(rs):.2f}s, {len(caps)} caption lines, last word {ws[-1]['end']:.2f}s")
    for c in caps:
        print(f"  {c['start']:6.2f}-{c['end']:6.2f}  {c['text']}")


# ---------------------------------------------------------------- audio
def lufs(path, ss=None, to=None):
    cmd = ["ffmpeg", "-nostats"] + (["-ss", str(ss)] if ss is not None else []) + (["-to", str(to)] if to is not None else [])
    log = run(cmd + ["-i", path, "-af", "ebur128", "-f", "null", "-"]).stderr
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", log)[-1])


def audio():
    total = edl_data()["duration"] + LEAD
    ws = json.load(open(J("data/cut16k.json")))["segments"][-1]["words"]
    last = ws[-1]["end"] + LEAD
    allt = total + END / FPS

    def build(bed_db, end_db=-5):
        a, b = last, last + 0.3
        lo, hi = 10 ** (bed_db / 20), 10 ** (end_db / 20)
        gain = f"if(lt(t,{a}),{lo:.4f},if(lt(t,{b}),{lo:.4f}+({hi:.4f}-{lo:.4f})*(t-{a})/{b - a},{hi:.4f}))"
        fc = (f"[1:a]aresample=48000,atrim=0:{allt},asetpts=N/SR/TB,afade=t=in:d=0.3,volume='{gain}':eval=frame[bed0];"
              f"[0:a]adelay={round(LEAD * 1000)}:all=1,apad=whole_dur={allt},asplit[v][sc];"
              f"[bed0][sc]{DUCK}[bed1];[bed1]afade=t=out:st={allt - 2.5}:d=2.5[bed];"
              f"[v][bed]amix=inputs=2:normalize=0:duration=longest,volume=-1dB[m]")
        run(["ffmpeg", "-y", "-v", "error", "-i", f"{PUB}/voice.wav", "-i", BED, "-filter_complex", fc,
             "-map", "[m]", "-ar", "48000", "-c:a", "pcm_s16le", f"{PUB}/mix.wav"])
        fc2 = fc.replace("[v][bed]amix", "[v]volume=0[vz];[vz][bed]amix")
        run(["ffmpeg", "-y", "-v", "error", "-i", f"{PUB}/voice.wav", "-i", BED, "-filter_complex", fc2,
             "-map", "[m]", "-ar", "48000", "-c:a", "pcm_s16le", J("work/bed_only.wav")])
        return lufs(f"{PUB}/voice.wav"), lufs(J("work/bed_only.wav"), LEAD, last)

    db = -5.4
    for _ in range(3):
        v, bd = build(db)
        gap = v - bd
        print(f"  pre-gain {db:+.1f} dB: voice {v:.1f}, bed under speech {bd:.1f} = {gap:.1f} LU under")
        if abs(gap - 10) <= 0.3:
            break
        db = round(db + (gap - 10), 1)
    mix = lufs(f"{PUB}/mix.wav")
    peak = re.findall(r"Peak:\s+(-?[\d.]+)", run(["ffmpeg", "-nostats", "-i", f"{PUB}/mix.wav", "-af", "ebur128=peak=sample", "-f", "null", "-"]).stderr)[-1]
    end = lufs(J("work/bed_only.wav"), total + 0.2, allt - 0.2)
    rep = {"voice_lufs": v, "bed_under_speech_lufs": bd, "gap_lu": round(v - bd, 1), "pre_gain_db": db,
           "mix_lufs": mix, "peak_dbfs": float(peak), "end_screen_bed_lufs": end, "last_word_s": last, "total_s": round(allt, 3)}
    json.dump(rep, open(J("data/audio.json"), "w"), indent=1)
    print(rep)


# ---------------------------------------------------------------- deliver
def mux(src, out):
    frames = round((edl_data()["duration"] + LEAD) * FPS) + END
    run(["ffmpeg", "-y", "-v", "error", "-i", src, "-i", f"{PUB}/mix.wav", "-map", "0:v", "-map", "1:a",
         "-c:v", "copy", "-af", "apad", "-c:a", "aac", "-b:a", "320k", "-ar", "48000",
         "-t", f"{frames / FPS:.6f}", "-movflags", "+faststart", out])
    print(out, frames, "frames")
    # Checklist videos (Type 8) get their lead-magnet PDF before the tracker sees the render, so the Telegram
    # package carries it. Never fatal.
    if os.path.exists(J("checklist-pdf.json")):
        subprocess.run([sys.executable,
                        os.path.join(PROJ, "tools/type8/checklist_pdf.py"), ROOT], check=False)
    # Every finished render lands in the video tracker (Main Files- RR/VIDEO-TRACKER.xlsx). Never fatal.
    subprocess.run([sys.executable,
                    os.path.join(PROJ, "tools/tracker/tracker.py"), "sync"], check=False)


def sync(out):
    import numpy as np

    def pcm(path, ss, d):
        r = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(ss), "-t", str(d), "-i", path, "-ac", "1", "-ar", "8000", "-f", "f32le", "-"], capture_output=True)
        return np.frombuffer(r.stdout, np.float32)
    total = edl_data()["duration"]
    for t in [x for x in (1, 4, 7, 10, 13, 16) if x < total - 1.5]:
        a, b = pcm(f"{PUB}/voice.wav", t, 1.5), pcm(out, t, 1.5)
        n = min(len(a), len(b)); a, b = a[:n] - a[:n].mean(), b[:n] - b[:n].mean()
        seg = lambda k: (a[max(0, k):n + min(0, k)], b[max(0, -k):n - max(0, k)])
        k = max(range(-400, 401), key=lambda k: float(np.dot(*seg(k))))
        x, y = seg(k)
        print(f"t={t:5.1f}  lag {k / 8:+.1f} ms  r={np.corrcoef(x, y)[0, 1]:.2f}")


if __name__ == "__main__":
    step, rest = sys.argv[2], sys.argv[3:]
    globals()[step](*rest)
