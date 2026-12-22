#!/usr/bin/env python3
"""Type 9 (Walk and Talk) engine. Many phone clips in, one corrected base layer out.

    python3 tools/walk/build.py "<episode folder>" base|voice|transcribe|emit|audio|mux|publish|sync

Reads <folder>/walk.json:
    {"pub": "mischief", "src": "Mischief", "out": "EP1-mischief-1",
     "clips": ["IMG_0025", ...],            the takes that survive, in story order
     "fix": [["misshift", "Mischief"], ...], whisper spellings to correct
     "capmax": 16}

base        finds the speech in every clip by energy, drops the silences, matches face exposure and
            loudness across clips, and joins them at 1296x2304 (1.2x, headroom for punch-ins), 30 fps CFR
transcribe  per-clip whisper word timings carried through the EDL -> data/words.json (fixes applied)
emit        words + captions + clip boundaries -> src/<Src>/data.ts
audio       voice + bg-music bed + the cue sheet (<folder>/cues.json, written by the composition's own
            cue list) -> public/<pub>/mix.wav
mux         render + mix.wav -> <out>-V<n>.mp4, tracker sync
publish     copy that export + CAPTION.md into Main Files- RR/<tracked folder>/<NNN-slug>-V<n>.mp4, tracker sync
"""
import json, os, re, subprocess, sys, wave
import numpy as np

ROOT = os.path.abspath(sys.argv[1])
PROJ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
TPL = os.path.join(PROJ, "Reels", "rr-reel-template")
CFG = json.load(open(os.path.join(ROOT, "walk.json")))
PUB = os.path.join(TPL, "public", CFG["pub"])
BED = os.path.join(PROJ, "bg-music.mp3")
FPS, END = 30, 108
W, H = 1296, 2304
FACE_TARGET, LUFS_TARGET = 118.0, -17.0
BED_UNDER = 12      # LU the music sits under his voice while he talks; the cues carry the rest
MASTER = 1.5        # dB on the whole mix, so the voice lands near -20 LUFS like the other RR reels
PY = sys.executable
J = lambda *p: os.path.join(ROOT, *p)


def run(cmd, **kw):
    r = subprocess.run(cmd, capture_output=True, text=True, **kw)
    if r.returncode:
        sys.exit(f"FAILED: {' '.join(map(str, cmd))}\n{r.stderr[-2000:]}")
    return r


def speech(wav):
    w = wave.open(wav); sr = w.getframerate()
    x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
    hop = int(sr * 0.02); n = len(x) // hop
    db = 20 * np.log10(np.array([np.sqrt(np.mean(x[i * hop:(i + 1) * hop] ** 2) + 1e-12) for i in range(n)]))
    lo, hi = np.percentile(db, 10), np.percentile(db, 95)
    on = db > lo + 0.35 * (hi - lo)
    segs, s = [], None
    for i, v in enumerate(on):
        if v and s is None: s = i
        if not v and s is not None: segs.append([s * 0.02, i * 0.02]); s = None
    if s is not None: segs.append([s * 0.02, n * 0.02])
    out = []
    for a, b in segs:
        if out and a - out[-1][1] < 0.30: out[-1][1] = b
        elif b - a > 0.06: out.append([a, b])
    return out, n * 0.02


def stat(path, vf):
    log = run(["ffmpeg", "-v", "error", "-i", path, "-vf", vf + ",signalstats,metadata=print:key=lavfi.signalstats.YAVG:file=-",
               "-an", "-f", "null", "-"]).stdout
    v = [float(x.split("=")[1]) for x in log.splitlines() if "YAVG" in x]
    return sum(v) / len(v)


def lufs(path, ss=None, to=None):
    cmd = ["ffmpeg", "-nostats"] + (["-ss", str(ss)] if ss is not None else []) + (["-to", str(to)] if to is not None else [])
    log = subprocess.run(cmd + ["-i", path, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", log)[-1])


# ---------------------------------------------------------------- base layer
def base():
    os.makedirs(J("work/seg"), exist_ok=True); os.makedirs(J("data"), exist_ok=True); os.makedirs(PUB, exist_ok=True)
    PRE, POST, GAP = 0.08, 0.12, 0.14
    edl, t, n = [], 0.0, 0
    for name in CFG["clips"]:
        raw = J(name + ".MOV"); wav = J("work/wav", name + ".wav"); prox = J("work/proxy", name + ".mp4")
        segs, dur = speech(wav)
        keep = []
        for a, b in segs:
            a, b = max(0.0, a - PRE), min(dur, b + POST)
            if keep and a - keep[-1][1] < GAP: keep[-1][1] = b
            else: keep.append([a, b])
        for c, d in CFG.get("cut", {}).get(name, []):     # hand-picked ranges to drop (a flub, a repeat); clip seconds, set in a measured gap
            nxt = []
            for a, b in keep:
                if d <= a or c >= b: nxt.append([a, b]); continue
                if c - a > 0.1: nxt.append([a, c])
                if b - d > 0.1: nxt.append([d, b])
            keep = nxt
        face =stat(prox, "fps=2,crop=iw*0.34:ih*0.2:iw*0.33:ih*0.36")
        gamma = max(0.85, min(1.22, np.log(face / 255) / np.log(FACE_TARGET / 255)))
        gain = LUFS_TARGET - lufs(prox)
        for a, b in keep:
            frames = max(2, round((b - a) * FPS)); d = frames / FPS
            seg = J("work/seg", f"{n:03d}.mp4")
            # -ss BEFORE -i: the filters then see time from 0. After -i they see the clip's own clock, and the
            # fade-out below silences everything past (d - 0.02) s of the CLIP, which muted half the voice in V1's first mix.
            run(["ffmpeg", "-y", "-v", "error", "-ss", f"{a:.3f}", "-i", raw, "-t", f"{d:.6f}",
                 "-vf", f"scale={W}:{H}:flags=lanczos,fps={FPS},eq=gamma={gamma:.3f}:saturation=1.06:contrast=1.03,format=yuv420p",
                 "-af", f"volume={gain:.2f}dB,afade=t=in:d=0.012,afade=t=out:st={d - 0.02:.4f}:d=0.02,aresample=48000",
                 "-frames:v", str(frames), "-c:v", "libx264", "-preset", "medium", "-crf", "15", "-g", "30",
                 "-c:a", "pcm_s16le", "-ac", "1", "-f", "mov", seg])
            edl.append({"clip": name, "in": round(a, 3), "out": round(a + d, 3), "start": round(t, 4), "frames": frames,
                        "gamma": round(float(gamma), 3), "gain_db": round(gain, 2), "seg": n})
            t += d; n += 1
        print(f"  {name}: {len(keep)} piece(s), face {face:.0f} -> gamma {gamma:.2f}, gain {gain:+.1f} dB, runs to {t:.2f}s")
    lst = J("work/seg/list.txt")
    open(lst, "w").write("".join(f"file '{e['seg']:03d}.mp4'\n" for e in edl))
    run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", lst, "-c:v", "copy", "-an", f"{PUB}/base.mp4"])
    run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", lst, "-vn", "-ar", "48000", "-ac", "1",
         "-c:a", "pcm_s16le", f"{PUB}/voice.wav"])
    run(["ffmpeg", "-y", "-v", "error", "-i", f"{PUB}/voice.wav", "-ar", "16000", J("work/cut16k.wav")])
    json.dump({"duration": round(t, 4), "frames": round(t * FPS), "segments": edl}, open(J("data/edl.json"), "w"), indent=1)
    print(f"base.mp4 {t:.2f}s, {len(edl)} pieces from {len(CFG['clips'])} clips")


def voice():
    """Rebuild only voice.wav from the EDL (the picture in base.mp4 is left alone)."""
    edl = json.load(open(J("data/edl.json")))["segments"]
    os.makedirs(J("work/aud"), exist_ok=True)
    for e in edl:
        d = e["frames"] / FPS
        run(["ffmpeg", "-y", "-v", "error", "-ss", f"{e['in']:.3f}", "-i", J(e["clip"] + ".MOV"), "-t", f"{d:.6f}", "-vn",
             "-af", f"volume={e['gain_db']:.2f}dB,afade=t=in:d=0.012,afade=t=out:st={d - 0.02:.4f}:d=0.02,aresample=48000,apad=whole_dur={d:.6f}",
             "-t", f"{d:.6f}", "-ac", "1", "-c:a", "pcm_s16le", J("work/aud", f"{e['seg']:03d}.wav")])
    lst = J("work/aud/list.txt")
    open(lst, "w").write("".join(f"file '{e['seg']:03d}.wav'\n" for e in edl))
    run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", lst, "-ar", "48000", "-ac", "1", "-c:a", "pcm_s16le", f"{PUB}/voice.wav"])
    run(["ffmpeg", "-y", "-v", "error", "-i", f"{PUB}/voice.wav", "-ar", "16000", J("work/cut16k.wav")])
    quiet = []
    for e in edl:
        log = subprocess.run(["ffmpeg", "-nostats", "-i", J("work/aud", f"{e['seg']:03d}.wav"), "-af", "volumedetect", "-f", "null", "-"], capture_output=True, text=True).stderr
        m = float(re.findall(r"mean_volume: (-?[\d.]+)", log)[-1])
        if m < -45: quiet.append((e["seg"], e["clip"], m))
    print(f"voice.wav {probe(f'{PUB}/voice.wav'):.3f}s from {len(edl)} pieces; silent pieces: {quiet or 'none'}")


def probe(p):
    return float(run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p]).stdout)


def transcribe():
    """The TEXT comes from each clip's own transcript (work/tx/<clip>.json, or work/tx_en/ where the language
    guess was wrong), carried through the EDL; the CLOCK is then corrected against whisper on the joined voice."""
    edl = json.load(open(J("data/edl.json")))["segments"]
    out = []
    for name in CFG["clips"]:
        p = J("work/tx_en", name + ".json")
        d = json.load(open(p if os.path.exists(p) else J("work/tx", name + ".json")))
        ws = [w for s in d["segments"] for w in s["words"]]
        pieces = [e for e in edl if e["clip"] == name]
        cuts = CFG.get("cut", {}).get(name, [])
        for w in ws:
            mid = (w["start"] + w["end"]) / 2
            if any(c <= mid <= d for c, d in cuts): continue
            e = min(pieces, key=lambda e: 0 if e["in"] <= mid <= e["out"] else min(abs(mid - e["in"]), abs(mid - e["out"])))
            a = min(max(w["start"], e["in"]), e["out"] - 0.04); b = min(max(w["end"], a + 0.04), e["out"])
            out.append({"w": w["word"].strip(), "s": round(e["start"] + a - e["in"], 3), "e": round(e["start"] + b - e["in"], 3), "clip": name[-4:]})
    for a, b in zip(out, out[1:]):
        if b["s"] < a["s"]: b["s"] = a["s"] + 0.02
        a["e"] = min(a["e"], b["s"]) if a["e"] > b["s"] else a["e"]
    for old, new in CFG.get("fix", []):
        toks = old.split()
        i = 0
        while i <= len(out) - len(toks):
            if [x["w"] for x in out[i:i + len(toks)]] == toks:
                rep = new.split()
                if len(rep) == len(toks):
                    for k, r in enumerate(rep): out[i + k]["w"] = r
                else:
                    out[i:i + len(toks)] = [{"w": new, "s": out[i]["s"], "e": out[i + len(toks) - 1]["e"], "clip": out[i]["clip"]}]
            i += 1
    # Retime against the joined voice. A word whisper placed inside a silence that the cut removed gets clamped
    # to the edge of its piece, up to 0.6 s off. The per-clip text is the better TEXT (names, one clip at a
    # time); the joined pass is the better CLOCK. Match word for word, in order, within 0.8 s.
    run([os.path.join(os.path.dirname(PY), "whisper"), J("work/cut16k.wav"), "--model", CFG.get("whisper", "small"), "--language", "en",
         "--word_timestamps", "True", "--output_format", "json", "--output_dir", J("data")])
    jw = [w for s in json.load(open(J("data/cut16k.json")))["segments"] for w in s["words"]]
    norm = lambda x: re.sub(r"[^a-z0-9]", "", x.lower())
    used, moved = -1, 0
    for w in out:
        keys = [norm(k) for k in w["w"].split()]
        if len(keys) > 1: continue                  # a token a fix merged ("The neuron stays"): its first word may not be in the audio at all
        reach = 0.8 if len(keys[0]) >= 4 else 0.25  # "the", "a", "to" repeat too often to be trusted far from home
        best = None
        for k in range(used + 1, len(jw)):
            if jw[k]["start"] > w["s"] + reach: break
            if jw[k]["start"] < w["s"] - reach: continue
            if norm(jw[k]["word"]) == keys[0] and (best is None or abs(jw[k]["start"] - w["s"]) < abs(jw[best]["start"] - w["s"])):
                best = k
        if best is not None:
            if abs(jw[best]["start"] - w["s"]) > 0.08: moved += 1
            w["s"], w["e"] = round(jw[best]["start"], 3), round(jw[best]["end"], 3)
            used = best
    for a, b in zip(out, out[1:]):
        if b["s"] <= a["s"]: b["s"] = round(a["s"] + 0.03, 3)
        if a["e"] > b["s"]: a["e"] = b["s"]
        if b["e"] <= b["s"]: b["e"] = round(b["s"] + 0.05, 3)
    json.dump(out, open(J("data/words.json"), "w"))
    print(f"{len(out)} words, {moved} retimed by more than 0.08 s against the joined voice")
    print(" ".join(f"{i}:{w['w']}[{w['s']:.2f}]" for i, w in enumerate(out)))


# ---------------------------------------------------------------- data for the composition
def words():
    return [{"w": w["w"], "s": w["s"], "e": w["e"]} for w in json.load(open(J("data/words.json")))]


def captions(ws, maxc):
    """Two or three words a card, never across a sentence end or a clip join, as the reference does."""
    joins = [e["start"] for e in json.load(open(J("data/edl.json")))["segments"]][1:]
    caps, cur = [], []
    def flush():
        if cur:
            caps.append({"s": cur[0]["s"], "e": cur[-1]["e"], "t": " ".join(x["w"] for x in cur)})
            cur.clear()
    for i, w in enumerate(ws):
        if cur:
            text = " ".join(x["w"] for x in cur)
            gap = w["s"] - cur[-1]["e"]
            cut = any(cur[-1]["e"] - 0.05 <= j <= w["s"] + 0.05 for j in joins)
            if len(text) + 1 + len(w["w"]) > maxc or len(cur) >= 3 or text[-1] in ".?!" or (text[-1] == "," and len(cur) >= 2) or gap > 0.45 or cut:
                flush()
        cur.append(w)
    flush()
    for a, b in zip(caps, caps[1:]):          # hold each card until the next one, unless there is a real pause
        a["e"] = b["s"] if b["s"] - a["e"] < 0.6 else a["e"] + 0.25
    return caps


def emit():
    ws = words()
    caps = captions(ws, CFG.get("capmax", 16))
    edl = json.load(open(J("data/edl.json")))
    ts = os.path.join(TPL, "src", CFG["src"], "data.ts")
    L = ["// generated by tools/walk/build.py emit. Do not edit; change walk.json or data/words.json.",
         f"export const TOTAL_SECONDS = {edl['duration']};",
         f"export const PUB = '{CFG['pub']}';",
         "export const JOINS: number[] = " + json.dumps(sorted({e["start"] for e in edl["segments"]})) + ";",
         "export const WORDS: {w: string; s: number; e: number}[] = " + json.dumps(ws) + ";",
         "export const CAPS: {s: number; e: number; t: string}[] = " + json.dumps(caps) + ";", ""]
    os.makedirs(os.path.dirname(ts), exist_ok=True)
    open(ts, "w").write("\n".join(L))
    print(f"wrote {ts}: {len(ws)} words, {len(caps)} caption cards, last word {ws[-1]['e']:.2f}s")
    for i, w in enumerate(ws):
        print(f"{w['s']:7.2f} {w['w']}", end="   " if (i + 1) % 6 else "\n")
    print()


# ---------------------------------------------------------------- audio
def audio():
    """Voice, the bed, and every cue in cues.json at its baked level. One sound per motion is the format,
    so the cue sheet is long by design; levels are fixed per cue class in the kit, not mixed here."""
    total = json.load(open(J("data/edl.json")))["duration"]
    last = words()[-1]["e"]
    allt = total + END / FPS
    cues = json.load(open(J("cues.json"))) if os.path.exists(J("cues.json")) else []
    cues = [c for c in cues if c["t"] < allt - 0.05]
    SFX = os.path.join(TPL, "public", "walk-sfx")

    def build(bed_db, end_db=-6):
        a, b = last, last + 0.3
        lo, hi = 10 ** (bed_db / 20), 10 ** (end_db / 20)
        gain = f"if(lt(t,{a}),{lo:.4f},if(lt(t,{b}),{lo:.4f}+({hi:.4f}-{lo:.4f})*(t-{a})/{b - a},{hi:.4f}))"
        ins = ["-i", f"{PUB}/voice.wav", "-i", BED]
        fc = [f"[1:a]aresample=48000,atrim=0:{allt},asetpts=N/SR/TB,afade=t=in:d=0.3,volume='{gain}':eval=frame,afade=t=out:st={allt - 2.5}:d=2.5[bed]",
              f"[0:a]apad=whole_dur={allt}[v]"]
        tags = []
        for i, c in enumerate(cues):
            ins += ["-i", os.path.join(SFX, c["f"])]
            fc.append(f"[{i + 2}:a]aresample=48000,aformat=channel_layouts=mono,volume={c['db']}dB,adelay={int(c['t'] * 1000)}:all=1[c{i}]")
            tags.append(f"[c{i}]")
        if tags:
            fc.append("".join(tags) + f"amix=inputs={len(tags)}:normalize=0:duration=longest,apad=whole_dur={allt},atrim=0:{allt}[fx]")
            fc.append(f"[v][bed][fx]amix=inputs=3:normalize=0:duration=longest,volume={MASTER}dB,alimiter=limit=0.89:level=disabled:latency=1[m]")
        else:
            fc.append(f"[v][bed]amix=inputs=2:normalize=0:duration=longest,volume={MASTER}dB,alimiter=limit=0.89:level=disabled:latency=1[m]")
        script = J("work/mix.fc"); open(script, "w").write(";\n".join(fc))
        run(["ffmpeg", "-y", "-v", "error"] + ins + ["-/filter_complex", script, "-map", "[m]", "-t", f"{allt}",
             "-ar", "48000", "-c:a", "pcm_s16le", f"{PUB}/mix.wav"])
        run(["ffmpeg", "-y", "-v", "error", "-i", f"{PUB}/voice.wav", "-i", BED, "-filter_complex", fc[0], "-map", "[bed]",
             "-t", f"{allt}", "-ar", "48000", "-c:a", "pcm_s16le", J("work/bed_only.wav")])
        return lufs(f"{PUB}/voice.wav"), lufs(J("work/bed_only.wav"), 0, last)

    db = -24.0
    for _ in range(4):
        v, bd = build(db)
        gap = v - bd
        print(f"  bed gain {db:+.1f} dB: voice {v:.1f}, bed under speech {bd:.1f} = {gap:.1f} LU under")
        if abs(gap - BED_UNDER) <= 0.4: break
        db = round(db + (gap - BED_UNDER), 1)
    peak = re.findall(r"Peak:\s+(-?[\d.]+)", subprocess.run(["ffmpeg", "-nostats", "-i", f"{PUB}/mix.wav", "-af", "ebur128=peak=sample",
                      "-f", "null", "-"], capture_output=True, text=True).stderr)[-1]
    rep = {"voice_lufs": v, "bed_under_speech_lufs": bd, "gap_lu": round(v - bd, 1), "bed_gain_db": db, "mix_lufs": lufs(f"{PUB}/mix.wav"),
           "peak_dbfs": float(peak), "cues": len(cues), "last_word_s": last, "total_s": round(allt, 3)}
    json.dump(rep, open(J("data/audio.json"), "w"), indent=1)
    print(rep)


def mux(src, out):
    frames = json.load(open(J("data/edl.json")))["frames"] + END
    run(["ffmpeg", "-y", "-v", "error", "-i", src, "-i", f"{PUB}/mix.wav", "-map", "0:v", "-map", "1:a", "-c:v", "copy",
         "-af", "apad", "-c:a", "aac", "-b:a", "320k", "-ar", "48000", "-t", f"{frames / FPS:.6f}", "-movflags", "+faststart", out])
    print(out, frames, "frames")
    subprocess.run([PY, os.path.join(PROJ, "tools/tracker/tracker.py"), "sync"], check=False)


def publish(out):
    """Mirror a finished export into Main Files- RR/<folder>/<NNN-slug>-V<n>.mp4 with its CAPTION.md, where the
    tracker, the auto cover and the Telegram bot look. walk.json: "tracked": {"folder": ..., "name": "NNN-slug"}."""
    import shutil
    tr = CFG.get("tracked")
    if not tr:
        sys.exit('walk.json has no "tracked" block: this episode has no pipeline number yet')
    ver = re.search(r"-V(\d+)\.mp4$", out).group(1)
    dst = os.path.join(PROJ, "Main Files- RR", tr["folder"]); os.makedirs(dst, exist_ok=True)
    target = os.path.join(dst, f"{tr['name']}-V{ver}.mp4")
    shutil.copy2(out, target)
    for extra in ("CAPTION.md", f"RENDER-SPEC-V{ver}.md"):
        if os.path.exists(J(extra)): shutil.copy2(J(extra), os.path.join(dst, extra))
    open(os.path.join(dst, "STATUS.md"), "w").write(f"V{ver} exported {tr['name']}. Source and build files: {os.path.relpath(ROOT, PROJ)}/\n")
    print(target)
    subprocess.run([PY, os.path.join(PROJ, "tools/tracker/tracker.py"), "sync"], check=False)


def sync(out):
    def pcm(path, ss, d):
        r = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(ss), "-t", str(d), "-i", path, "-ac", "1", "-ar", "8000", "-f", "f32le", "-"], capture_output=True)
        return np.frombuffer(r.stdout, np.float32)
    total = json.load(open(J("data/edl.json")))["duration"]
    for t in [x for x in (1, 12, 30, 55, 80, 105) if x < total - 1.5]:
        a, b = pcm(f"{PUB}/voice.wav", t, 1.5), pcm(out, t, 1.5)
        n = min(len(a), len(b)); a, b = a[:n] - a[:n].mean(), b[:n] - b[:n].mean()
        seg = lambda k: (a[max(0, k):n + min(0, k)], b[max(0, -k):n - max(0, k)])
        k = max(range(-400, 401), key=lambda k: float(np.dot(*seg(k))))
        x, y = seg(k)
        print(f"t={t:5.1f}  lag {k / 8:+.1f} ms  r={np.corrcoef(x, y)[0, 1]:.2f}")


if __name__ == "__main__":
    step, rest = sys.argv[2], sys.argv[3:]
    globals()[step](*rest)
