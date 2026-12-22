#!/usr/bin/env python3.13
"""Build with AI: one command from raw clips to the finished episode.

    python3 tools/bwai/build.py "<episode folder>"                       # -> <NNN-slug>-V<n>.mp4
    python3 tools/bwai/build.py "<episode folder>" --out work/x.mp4      # any output path inside the folder
    python3 tools/bwai/build.py "<episode folder>" --only cut,words      # some steps only (see STEPS)
    python3 tools/bwai/build.py "<episode folder>" --no-render           # stop before the render (re-time, Studio)

The episode folder holds `Raw Talking head/` (Manvendra's selfie takes + phone / desktop recordings) and `episode.json`,
the only hand-written file (see tools/bwai/README.md and episode.example.json). Everything else is derived:

    prep        every talking-head clip -> work/clips/<stem>.mov, 1080x1920 30 fps CFR, rotation applied, whole
                frame (scaled to fit, never cropped tighter), PCM audio. Cached by source size + mtime.
    transcribe  faster-whisper medium.en word times per clip -> work/transcripts/<hash>.json (cached by file hash)
    cut         auto EDL per clip: lead/trail trim, `drop` ranges, filler words, restarts ("whatever whatever"),
                dead air squeezed to 0.18 s, tightened towards `target_s` -> data/edl.json, speaker.mp4, voice.wav
    words       clip words mapped onto the cut, product-name fixes, optional per-clip `text` (Manvendra's real words
                aligned onto whisper times) -> data/words.json
    resolve     every `match` phrase -> cut seconds; beats, overlays, phone points -> data/props.json
    media       phone / desktop / teaser clips retimed to the words, 60 -> 30 fps, muted, blur boxes
    render      Remotion `BuildWithAI` with --props (muted, --concurrency N) -> work/render.mp4   } run in
    mix         voice + bg-music.mp3 >= 21 LU under, lift after the last word, -14 LUFS, TP <= -1.5 } parallel
    mux         ffmpeg render + mix -> output (audio from 0, Remotion audio never used)
    qa          duration, safe zone, phone holds >= 1.2 s, A/V sync -> work/qa_sheet.jpg + data/qa.json
    register    tools/tracker/tracker.py sync
"""
import argparse, concurrent.futures as cf, difflib, hashlib, json, os, re, shutil, subprocess, sys, time

HERE = os.path.dirname(os.path.abspath(__file__))
PROJ = os.path.abspath(os.path.join(HERE, "../.."))
TPL = os.path.join(PROJ, "Reels/rr-reel-template")
BED = os.path.join(PROJ, "bg-music.mp3")
PY313 = sys.executable
FPS, SR, END_S = 30, 48000, 3.6
STEPS = ["prep", "transcribe", "cut", "words", "resolve", "media", "render", "mix", "mux", "qa", "register"]
VID = (".mov", ".mp4", ".m4v")

# product names whisper mishears -> the spelling on screen (keys are normalised: lowercase, a-z0-9 only)
FIX = {
    "memora": "Memora", "memura": "Memora", "memoria": "Memora", "memorra": "Memora", "mamora": "Memora", "memoras": "Memora's",
    "notion": "Notion", "github": "GitHub", "gitub": "GitHub", "githubs": "GitHub's", "iphone": "iPhone", "iphones": "iPhones",
    "codex": "Codex", "codecs": "Codex", "ffmpeg": "FFmpeg", "fmpeg": "FFmpeg", "ytdlp": "yt-dlp",
}
FIX2 = {("cloud", "code"): ("Claude", "Code"), ("clod", "code"): ("Claude", "Code"), ("claude", "code"): ("Claude", "Code"),
        ("yt", "dlp"): ("yt-dlp", None), ("youtube", "dl"): ("yt-dlp", None)}
PROMPT = "Memora, Notion, GitHub, iPhone, Claude Code, Codex, yt-dlp, FFmpeg, Whisper, Instagram, Build with AI while we chill."
FILLERS = {"um", "uh", "uhm", "umm", "erm", "er", "hmm", "mm", "ah", "eh"}
DEFAULT_MODE = {"hook": "full", "none": "full", "phone": "phone"}  # everything else is a top card over Manvendra at 0.46 ("low")
TIME_KEYS = {"at", "until", "match"}


def run(cmd, **kw):
    r = subprocess.run(cmd, capture_output=True, text=True, **kw)
    if r.returncode:
        print("FAIL:", " ".join(map(str, cmd[:16])), "\n", (r.stderr or r.stdout)[-3000:])
        sys.exit(1)
    return r


def probe(p, entries="format=duration"):
    return run(["ffprobe", "-v", "error", "-show_entries", entries, "-of", "json", p]).stdout


def dur(p):
    return float(json.loads(probe(p))["format"]["duration"])


norm = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())


class Ep:
    def __init__(self, folder):
        self.root = os.path.abspath(folder)
        self.cfg = json.load(open(self.J("episode.json")))
        m = re.search(r"\((\d+)\)\s*$", os.path.basename(self.root))
        self.id = str(self.cfg.get("id") or (m.group(1) if m else "000"))
        self.raw = self.J(self.cfg.get("raw", "Raw Talking head"))
        self.pub_rel = f"bwai/{self.id}"
        self.pub = os.path.join(TPL, "public", self.pub_rel)
        for d in ("work/clips", "work/transcripts", "data"):
            os.makedirs(self.J(d), exist_ok=True)
        os.makedirs(self.pub, exist_ok=True)
        media = {b.get("src") for b in self.cfg.get("beats", []) if isinstance(b, dict)} | {(self.cfg.get("hook") or {}).get("teaser", {}).get("src")}
        media |= {b.get("teaser", {}).get("src") for b in self.cfg.get("beats", []) if isinstance(b.get("teaser"), dict)}
        if self.cfg.get("clips"):
            self.clips = [c if isinstance(c, dict) else {"file": c} for c in self.cfg["clips"]]
        else:
            self.clips = [{"file": f} for f in sorted(os.listdir(self.raw)) if f.lower().endswith(VID) and f not in media]
        for c in self.clips:
            c.setdefault("name", os.path.splitext(c["file"])[0])

    def J(self, *p):
        return os.path.join(self.root, *p)

    def proxy(self, c):
        return self.J(f"work/clips/{c['name']}.mov")


# ------------------------------------------------------------------ prep
def prep_one(e, c):
    src, out = os.path.join(e.raw, c["file"]), e.proxy(c)
    stamp = f"{os.path.getsize(src)}-{int(os.path.getmtime(src))}"
    tag = out + ".src"
    if os.path.exists(out) and os.path.exists(tag) and open(tag).read() == stamp:
        return f"{c['name']} cached"
    # ffmpeg applies the rotation tag itself; scale to fit 1080x1920 and pad, never crop (077 rule)
    vf = "fps=30,scale=1080:1920:force_original_aspect_ratio=decrease:flags=lanczos,pad=1080:1920:(ow-iw)/2:(oh-ih)/2,setsar=1,format=yuv420p"
    run(["ffmpeg", "-y", "-v", "error", "-hwaccel", "videotoolbox", "-i", src, "-vf", vf, "-c:v", "libx264", "-preset", "veryfast",
         "-crf", "14", "-g", "30", "-c:a", "pcm_s16le", "-ar", str(SR), "-ac", "1", out])
    open(tag, "w").write(stamp)
    return f"{c['name']} {dur(out):.2f} s"


def step_prep(e):
    with cf.ThreadPoolExecutor(4) as ex:
        for r in ex.map(lambda c: prep_one(e, c), e.clips):
            print("  prep", r)


# ------------------------------------------------------------------ transcribe
def fhash(p):
    h = hashlib.sha1()
    with open(p, "rb") as f:
        h.update(str(os.path.getsize(p)).encode())
        h.update(f.read(8 << 20))
        f.seek(max(0, os.path.getsize(p) - (8 << 20)))
        h.update(f.read())
    return h.hexdigest()[:16]


def step_transcribe(e):
    model_name = e.cfg.get("whisper", "medium.en")
    prompt = PROMPT + " " + " ".join(e.cfg.get("names", []))
    model = None
    for c in e.clips:
        key = hashlib.sha1(f"{fhash(os.path.join(e.raw, c['file']))}|{model_name}|{prompt}".encode()).hexdigest()[:16]
        cache = e.J(f"work/transcripts/{c['name']}-{key}.json")
        if os.path.exists(cache):
            c["words"] = json.load(open(cache)); print(f"  {c['name']}: cached, {len(c['words'])} words"); continue
        if model is None:
            from faster_whisper import WhisperModel
            model = WhisperModel(model_name, device="cpu", compute_type="int8", cpu_threads=8)
        wav = e.J(f"work/clips/{c['name']}_16k.wav")
        run(["ffmpeg", "-y", "-v", "error", "-i", e.proxy(c), "-ac", "1", "-ar", "16000", wav])
        segs, _ = model.transcribe(wav, language="en", word_timestamps=True, initial_prompt=prompt, vad_filter=False, condition_on_previous_text=False)
        c["words"] = [[w.word.strip(), round(w.start, 3), round(w.end, 3)] for s in segs for w in s.words if w.word.strip()]
        json.dump(c["words"], open(cache, "w"))
        print(f"  {c['name']}: {' '.join(w for w, _, _ in c['words'])}")
    json.dump({c["name"]: c["words"] for c in e.clips}, open(e.J("data/clips_words.json"), "w"), indent=0)


def load_words(e):
    if not all("words" in c for c in e.clips):
        d = json.load(open(e.J("data/clips_words.json")))
        for c in e.clips:
            c["words"] = d[c["name"]]


# ------------------------------------------------------------------ cut
def pcm(path):
    import numpy as np
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-af", "highpass=f=120", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.float32)


def plan_clip(e, c, x, gap_max, keep_pause):
    import numpy as np
    def rms(a, b):
        s = x[max(0, int(a * SR)):max(0, int(b * SR))]
        return 20 * np.log10(np.sqrt(np.mean(s ** 2)) + 1e-9) if len(s) else -120.0
    def quiet(t, w=0.06):
        return min((rms(s - 0.005, s + 0.005), s) for s in np.arange(t - w, t + w + 1e-9, 0.005))[1]
    D = len(x) / SR
    words = [w for w in c["words"] if not any(a <= (w[1] + w[2]) / 2 <= b for a, b in c.get("drop", []))]
    # drops: hand flubs + filler words + restarts (a word / 2-gram / 3-gram said twice in a row: keep the second)
    drops = [tuple(r) for r in c.get("drop", [])]
    cuts_fill = cuts_rest = 0
    for i, w in enumerate(words):
        if norm(w[0]) in FILLERS:
            drops.append((w[1] - 0.03, w[2] + 0.03)); cuts_fill += 1
    if not c.get("keep_repeats", e.cfg.get("keep_repeats", False)):
        nw = [norm(w[0]) for w in words]
        i = 0
        while i < len(words):
            for n in (3, 2, 1):
                if i + 2 * n <= len(words) and nw[i:i + n] == nw[i + n:i + 2 * n] and nw[i] and nw[i] not in {"bye", "very", "really", "so"}:
                    drops.append((words[i][1] - 0.02, words[i + n][1] - 0.04)); cuts_rest += 1; i += n; break
            else:
                i += 1
    a0, b0 = c.get("keep", [None, None]) if c.get("keep") else (None, None)
    live = [w for w in words if norm(w[0]) not in FILLERS]
    if a0 is None:
        a0 = max(0.0, live[0][1] - 0.15) if live else 0.0
    if b0 is None:
        b0 = min(D, live[-1][2] + 0.25) if live else D
    a0, b0 = max(0, quiet(a0)), min(D, quiet(b0))
    # energy pass: pauses over gap_max on a high-passed copy close to keep_pause
    fr = np.array([rms(t, t + 0.02) for t in np.arange(a0, b0, 0.02)])
    thr = np.percentile(fr, 90) - e.cfg.get("quiet_db", 10)
    q = fr < thr
    cutouts = []
    i = 0
    while i < len(q):
        if q[i]:
            j = i
            while j < len(q) and q[j]:
                j += 1
            s, t = a0 + i * 0.02, a0 + j * 0.02
            if t - s > gap_max and s > a0 + 0.05 and t < b0 - 0.05:
                cutouts.append((s + keep_pause / 2, t - keep_pause / 2))
            i = j
        else:
            i += 1
    # word-gap pass: noisy rooms hide pauses from the energy pass, so close whisper word gaps too
    lw = [w for w in live if a0 - 0.05 <= w[1] and w[2] <= b0 + 0.3]
    for k in range(len(lw) - 1):
        if lw[k + 1][1] - lw[k][2] > gap_max + 0.15:
            cutouts.append((quiet(lw[k][2] + 0.12, 0.04), quiet(lw[k + 1][1] - 0.08, 0.04)))
    cutouts += [(max(a0, s), min(b0, t)) for s, t in drops]
    cutouts = sorted((s, t) for s, t in cutouts if t > s)
    keep, cur = [], a0
    for s, t in cutouts:
        if s > cur:
            keep.append((cur, s))
        cur = max(cur, t)
    if cur < b0:
        keep.append((cur, b0))
    grid = lambda t: round(round(t * FPS) / FPS, 4)
    segs = [[c["name"], grid(s), grid(t)] for s, t in keep if grid(t) - grid(s) >= 2 / FPS]
    return segs, cuts_fill, cuts_rest


def step_cut(e):
    load_words(e)
    X = {}
    with cf.ThreadPoolExecutor(4) as ex:
        for c, x in zip(e.clips, ex.map(lambda c: pcm(e.proxy(c)), e.clips)):
            X[c["name"]] = x
    target = e.cfg.get("target_s")
    # loosest first; tighten until the cut fits target_s (or the tightest setting is reached)
    for gap_max, keep_pause in [(0.30, 0.18), (0.26, 0.16), (0.22, 0.14), (0.18, 0.12)]:
        segs, nf, nr = [], 0, 0
        for c in e.clips:
            s, f, r = plan_clip(e, c, X[c["name"]], gap_max, keep_pause)
            segs += s; nf += f; nr += r
        total = round(sum(b - a for _, a, b in segs), 4)
        if not target or total <= target:
            break
    print(f"  cut: {len(segs)} segments, {total:.2f} s (target {target or '-'}; pauses > {gap_max} s -> {keep_pause} s; "
          f"{nf} fillers, {nr} restarts removed)")
    if target and total > target * 1.05:
        print(f"  NOTE: {total:.1f} s is over target_s {target}; add `drop` ranges in episode.json to cut more")
    off, o = {}, 0.0
    for n, a, b in segs:
        off.setdefault(n, round(o, 4)); o += b - a
    json.dump({"fps": FPS, "segments": segs, "duration": total, "clip_starts": off, "gap_max": gap_max}, open(e.J("data/edl.json"), "w"), indent=0)
    names = [c["name"] for c in e.clips if c["name"] in off]
    idx = {n: i for i, n in enumerate(names)}
    ins = sum([["-i", e.proxy(c)] for c in e.clips if c["name"] in off], [])
    v = "".join(f"[{idx[n]}:v]trim=start_frame={round(a * FPS)}:end_frame={round(b * FPS)},setpts=PTS-STARTPTS[v{i}];" for i, (n, a, b) in enumerate(segs))
    v += "".join(f"[v{i}]" for i in range(len(segs))) + f"concat=n={len(segs)}:v=1:a=0,fps=30,format=yuv420p[o]"
    au = "".join(f"[{idx[n]}:a]atrim={a}:{b},asetpts=PTS-STARTPTS,afade=t=in:d=0.006,afade=t=out:st={b - a - 0.006:.4f}:d=0.006[a{i}];" for i, (n, a, b) in enumerate(segs))
    au += "".join(f"[a{i}]" for i in range(len(segs))) + f"concat=n={len(segs)}:v=0:a=1[o]"
    jobs = [["ffmpeg", "-y", "-v", "error", *ins, "-filter_complex", v, "-map", "[o]", "-an", "-c:v", "libx264", "-preset", "veryfast", "-crf", "15", "-g", "15", f"{e.pub}/speaker.mp4"],
            ["ffmpeg", "-y", "-v", "error", *ins, "-filter_complex", au, "-map", "[o]", "-ac", "1", "-ar", str(SR), "-c:a", "pcm_s16le", f"{e.pub}/voice.wav"]]
    with cf.ThreadPoolExecutor(2) as ex:
        list(ex.map(run, jobs))
    print(f"  cut: public/{e.pub_rel}/speaker.mp4 + voice.wav")


# ------------------------------------------------------------------ words
def fix_words(ws, extra):
    fx = {**FIX, **{norm(k): v for k, v in extra.items()}}
    out = []
    i = 0
    while i < len(ws):
        w, s, t = ws[i]
        nxt = ws[i + 1] if i + 1 < len(ws) else None
        pair = (norm(w), norm(nxt[0])) if nxt else None
        if pair in FIX2:
            a, b = FIX2[pair]
            tail = re.search(r"[.,?!]*$", nxt[0]).group(0)
            if b:
                out += [[a, s, t], [b + tail, nxt[1], nxt[2]]]
            else:
                out.append([a + tail, s, nxt[2]])
            i += 2; continue
        k = norm(w)
        if k in fx:
            tail = re.search(r"[.,?!]*$", w).group(0)
            w = fx[k] + tail
        out.append([w, s, t]); i += 1
    return out


def align_text(text, hw, a, b):
    """Manvendra's real words (episode.json clip `text`) placed on whisper times; unmatched words interpolated."""
    sw = text.split()
    sk, hk = [norm(w) for w in sw], [norm(h[0]) for h in hw]
    sm = difflib.SequenceMatcher(a=sk, b=hk, autojunk=False)
    times = [None] * len(sw)
    for blk in sm.get_matching_blocks():
        for k in range(blk.size):
            times[blk.a + k] = (hw[blk.b + k][1], hw[blk.b + k][2])
    for op, i1, i2, j1, j2 in sm.get_opcodes():   # a replaced run of the same length takes the heard times 1:1
        if op == "replace" and i2 - i1 == j2 - j1:
            for k in range(i2 - i1):
                times[i1 + k] = (hw[j1 + k][1], hw[j1 + k][2])
    k = 0
    while k < len(sw):
        if times[k] is None:
            j = k
            while j < len(sw) and times[j] is None:
                j += 1
            t0 = times[k - 1][1] if k else a
            t1 = times[j][0] if j < len(sw) else min(b, t0 + 0.3 * (j - k))
            step = max(0.05, (t1 - t0) / (j - k))
            for q in range(k, j):
                times[q] = (t0 + (q - k) * step, t0 + (q - k + 1) * step)
            k = j
        else:
            k += 1
    return [[w, round(s, 3), round(t, 3)] for w, (s, t) in zip(sw, times)]


def step_words(e):
    load_words(e)
    edl = json.load(open(e.J("data/edl.json")))
    out = []
    for c in e.clips:
        segs, o = [], 0.0
        for n, a, b in edl["segments"]:
            if n == c["name"]:
                segs.append((a, b, o))
            o += b - a
        if not segs:
            continue
        hw = []
        for w, s, t in c["words"]:
            if norm(w) in FILLERS:
                continue
            m = (s + t) / 2
            for a, b, o in segs:
                if a - 0.02 <= m <= b + 0.02:
                    hw.append([w, round(o + max(0, s - a), 3), round(o + min(b - a, t - a), 3)])
                    break
        if c.get("text"):
            hw = align_text(c["text"], hw, segs[0][2], segs[-1][2] + segs[-1][1] - segs[-1][0])
        out += fix_words(hw, e.cfg.get("fix", {}))
    for i in range(1, len(out)):
        if out[i][1] < out[i - 1][1]:
            out[i][1] = out[i - 1][1]
    json.dump(out, open(e.J("data/words.json"), "w"), indent=0)
    print(f"  words: {len(out)} on the cut; {' '.join(w for w, _, _ in out[:14])} ...")


# ------------------------------------------------------------------ resolve
class Resolver:
    def __init__(self, words, clip_starts):
        self.W = words
        self.N = [norm(w[0]) for w in words]
        self.clips = clip_starts

    def find(self, phrase, after=0.0, where=""):
        p = [norm(x) for x in phrase.split() if norm(x)]
        for i in range(len(self.W) - len(p) + 1):
            if self.W[i][1] >= after - 1e-6 and self.N[i:i + len(p)] == p:
                return self.W[i][1]
        best = None   # fuzzy: whisper heard it a little differently
        tgt = " ".join(p)
        for i in range(len(self.W) - len(p) + 1):
            if self.W[i][1] < after:
                continue
            r = difflib.SequenceMatcher(a=tgt, b=" ".join(self.N[i:i + len(p)])).ratio()
            if r >= 0.78 and (best is None or r > best[0] + 0.02):
                best = (r, self.W[i][1])
        if best:
            print(f"  ~ fuzzy match {where} '{phrase}' at {best[1]:.2f} ({best[0]:.2f})")
            return best[1]
        near = " ".join(w for w, s, _ in self.W if after - 1 <= s <= after + 12)
        sys.exit(f"resolve: phrase not found {where}: '{phrase}' after {after:.2f} s\n  words there: {near}")


def parse_mark(s):
    m = re.match(r"^@([A-Za-z0-9_:.]+?)([+-]\d+(?:\.\d+)?)?$", s.strip())
    if not m:
        sys.exit(f"resolve: bad mark {s}")
    return m.group(1), float(m.group(2) or 0)


def step_resolve(e):
    words = json.load(open(e.J("data/words.json")))
    edl = json.load(open(e.J("data/edl.json")))
    cut = edl["duration"]
    R = Resolver(words, edl["clip_starts"])
    beats = [dict(b) for b in e.cfg["beats"]]
    # pass 1: beat starts
    prev = 0.0
    for i, b in enumerate(beats):
        b.setdefault("id", f"b{i:02d}-{b['card']}")
        b.setdefault("mode", DEFAULT_MODE.get(b["card"], "low"))
        m = b.pop("match", None)
        if i == 0 and m in (None, 0, "start"):
            b["at"] = 0.0
        elif isinstance(m, dict) and "clip" in m:
            b["at"] = R.clips[m["clip"]] + m.get("offset", 0)
        else:
            phrase, off = (m["phrase"] if "phrase" in m else m["match"], m.get("offset", -0.1)) if isinstance(m, dict) else (m, -0.1)
            b["at"] = R.find(phrase, prev - 0.3, f"beat {b['id']}") + off
        b["at"] = round(max(prev if i else 0.0, b["at"]), 3)
        prev = b["at"]
    for i, b in enumerate(beats):
        b["end"] = beats[i + 1]["at"] if i + 1 < len(beats) else cut + 1.0
    ids = {b["id"]: b for b in beats}

    def T(spec, ctx, where):
        """number | 'phrase' | '@mark+0.2' | {'match': phrase, 'offset': x, 'after': spec}"""
        if isinstance(spec, (int, float)):
            return float(spec)
        if isinstance(spec, list):
            return T(spec[0], ctx, where) + spec[1]
        if isinstance(spec, dict):
            after = T(spec["after"], ctx, where) if "after" in spec else ctx["after"]
            if "clip" in spec:
                return R.clips[spec["clip"]] + spec.get("offset", 0)
            return R.find(spec["match"], after, where) + spec.get("offset", 0)
        if spec.startswith("@"):
            name, off = parse_mark(spec)
            if name.startswith("beat:"):
                return ids[name[5:]]["at"] + off
            if name.startswith("src:"):
                return ctx["src2cut"](float(name[4:])) + off
            if name.startswith("clip:"):
                return R.clips[name[5:]] + off
            if name in ctx["marks"]:
                return ctx["marks"][name] + off
            sys.exit(f"resolve: unknown mark {spec} in {where}")
        return R.find(spec, ctx["after"], where)

    def walk(o, ctx, where):
        if isinstance(o, dict):
            out = {}
            for k, v in o.items():
                if (k in TIME_KEYS or k.endswith("_at")) and isinstance(v, (str, int, float, dict, list)) and not (isinstance(v, list) and v and isinstance(v[0], dict)):
                    out["at" if k == "match" else k] = round(T(v, ctx, f"{where}.{k}"), 3)
                else:
                    out[k] = walk(v, ctx, where)
            return out
        if isinstance(o, list):
            return [walk(x, ctx, where) for x in o]
        return o

    for b in beats:
        marks = {"start": b["at"], "end": b["end"]}
        ctx = {"after": b["at"] - 0.5, "marks": marks, "src2cut": lambda s: sys.exit("resolve: @src: needs points")}
        pts = b.get("points")
        if pts:   # phone / desktop media retimed by anchors: [{src, at|match, name}]
            rp = []
            for k, p in enumerate(pts):
                t = T(p.get("at", p.get("match")), ctx, f"{b['id']}.points[{k}]")
                rp.append({"src": p["src"], "at": round(t, 3), **({"name": p["name"]} if p.get("name") else {}), **({"hold": True} if p.get("hold") else {})})
                if p.get("name"):
                    marks[p["name"]] = t
            b["points"] = rp
            S_ = [p["src"] for p in rp]; C_ = [p["at"] for p in rp]
            def s2c(s, S_=S_, C_=C_):
                for k in range(len(S_) - 1):
                    if S_[k] <= s <= S_[k + 1]:
                        return C_[k] + (s - S_[k]) / (S_[k + 1] - S_[k]) * (C_[k + 1] - C_[k])
                sys.exit(f"resolve: src {s} outside the points")
            ctx["src2cut"] = s2c
        if "card_at" in b:
            b["card_at"] = round(T(b["card_at"], ctx, f"{b['id']}.card_at"), 3)
        for k in list(b):
            if k in ("id", "card", "mode", "at", "end", "points", "card_at"):
                continue
            b[k] = walk(b[k], ctx, f"{b['id']}.{k}") if not (k.endswith("_at") or k in TIME_KEYS) else round(T(b[k], ctx, f"{b['id']}.{k}"), 3)
    ovs = []
    for k, o in enumerate(e.cfg.get("overlays", [])):
        ctx = {"after": 0.0, "marks": {}, "src2cut": None}
        if "after" in o:
            ctx["after"] = T(o["after"], ctx, f"overlay {k}")
        ov = {kk: v for kk, v in o.items() if kk != "after"}
        ov["at"] = round(T(o.get("at", o.get("match")), ctx, f"overlay {k}.at"), 3)
        ov.pop("match", None)
        u = o["until"]
        ov["until"] = round(ov["at"] + float(u[1:]) if isinstance(u, str) and u.startswith("+") else T(u, ctx, f"overlay {k}.until"), 3)
        ov.setdefault("kind", "chip")
        ovs.append(ov)
    props = {"dark": e.cfg.get("dark", True), "id": e.id, "ep": e.cfg["ep"], "pub": e.pub_rel, "cut_s": cut,
             "end_screen": True, "words": words, "hero": [norm(h) for h in e.cfg.get("hero", [])], "beats": beats, "overlays": ovs}
    e.props = props
    json.dump(props, open(e.J("data/props.json"), "w"), indent=1, ensure_ascii=False)
    for b in beats:
        print(f"  {b['at']:6.2f}  {b['mode']:5s}  {b['card']:8s} {b['id']}")


# ------------------------------------------------------------------ media
def blur_chain(boxes):
    f = ""
    for bx in boxes:
        x0, x1 = bx.get("x0", 0), bx.get("x1", 1)
        f += (f"split[m][c];[c]crop=iw*{x1 - x0}:ih*{bx['y1'] - bx['y0']}:iw*{x0}:ih*{bx['y0']},boxblur=28:3[b];"
              f"[m][b]overlay=W*{x0}:H*{bx['y0']}:enable='between(t,{bx['t0']},{bx['t1']})',")
    return f


def retime(src, segs, out, scale, pre=""):
    """segs: [(src_a, src_b, out_dur)] -> one 30 fps clip; scale like '-2:1920' or '912:-2'."""
    parts = "".join(f"[s{i}]trim={a}:{b},setpts=(PTS-STARTPTS)*{d / max(1e-3, b - a):.6f}[p{i}];" for i, (a, b, d) in enumerate(segs))
    split = f"[0:v]{pre}fps=60,scale={scale}:flags=lanczos,split={len(segs)}" + "".join(f"[s{i}]" for i in range(len(segs))) + ";"
    fc = split + parts + "".join(f"[p{i}]" for i in range(len(segs))) + f"concat=n={len(segs)}:v=1:a=0,fps=30,format=yuv420p[o]"
    run(["ffmpeg", "-y", "-v", "error", "-threads", "4", "-i", src, "-filter_complex", fc, "-map", "[o]", "-an", "-c:v", "libx264", "-crf", "15", "-preset", "veryfast", out])
    return out


def crop_aspect(e, m):
    if m.get("crop"):
        w, h = [float(x) for x in m["crop"].split(":")[:2]]
        return w / h
    s = json.loads(run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height:stream_side_data=rotation",
                        "-of", "json", os.path.join(e.raw, m["src"])]).stdout)["streams"][0]
    rot = abs(int(next((d.get("rotation", 0) for d in s.get("side_data_list", [])), 0)))
    return (s["height"] / s["width"]) if rot in (90, 270) else (s["width"] / s["height"])


def step_media(e):
    props = e.props if hasattr(e, "props") else json.load(open(e.J("data/props.json")))
    jobs = []
    for b in props["beats"]:
        src = b.get("src")
        tz = b.get("teaser")
        if tz and tz.get("src"):
            f = f"{b['id']}-teaser.mp4"
            segs = [(tz["in"], tz["out"], tz.get("dur", tz["until"] + 0.35))]
            pre = f"crop={tz['crop']}," if tz.get("crop") else ""
            jobs.append((os.path.join(e.raw, tz["src"]), segs, f"{e.pub}/{f}", f"{tz.get('px', 1120)}:-2", pre))
            tz["file"], tz["aspect"] = f, crop_aspect(e, tz)
        if not src:
            continue
        f = f"{b['id']}.mp4"
        pre = (f"crop={b['crop']}," if b.get("crop") else "") + blur_chain(b.get("blur", []))
        win = b["end"] - b["at"]
        if b.get("points"):
            P = b["points"]
            segs = [(P[i]["src"], P[i + 1]["src"], P[i + 1]["at"] - P[i]["at"]) for i in range(len(P) - 1)]
            first = P[0]["at"]
            tail = b.get("tail", [P[-1]["src"], P[-1]["src"] + 1.0, 0.45])
            segs.append(tuple(tail))
        else:
            a, z = b.get("in", 0.0), b.get("out")
            spd = b.get("speed")
            if spd:
                z = a + spd * (win + 0.45)
            elif z is None:
                z = a + win + 0.45
            segs = [(a, z, win + 0.45)]
            first = b["at"]
        b["media_at"] = round(first if b["card"] != "clip" else b.get("card_at", b["at"]), 3)
        b["file"] = f
        scale = "-2:1920" if b["mode"] == "phone" else (f"{b.get('px', 912)}:-2" if b["card"] == "band" else f"{b.get('px', 800)}:-2")
        if b["mode"] == "phone":
            asp = crop_aspect(e, b)
            b["w"] = round(1920 * asp)
        else:
            b["aspect"] = crop_aspect(e, b)
        jobs.append((os.path.join(e.raw, src), segs, f"{e.pub}/{f}", scale, pre))
        if b.get("keep_audio"):
            b["_audio"] = {"src": os.path.join(e.raw, src), "in": segs[0][0], "at": first, "len": sum(s[2] for s in segs[:-1]) or win, "db": b.get("audio_db", -6)}
    with cf.ThreadPoolExecutor(4) as ex:
        for r in ex.map(lambda j: retime(*j), jobs):
            print("  media", os.path.relpath(r, TPL))
    e.props = props
    json.dump(props, open(e.J("data/props.json"), "w"), indent=1, ensure_ascii=False)
    shutil.copy(e.J("data/props.json"), os.path.join(TPL, "src/BuildWithAI/last-props.json"))


# ------------------------------------------------------------------ render
def step_render(e, conc):
    out = e.J("work/render.mp4")
    run(["npx", "remotion", "render", "BuildWithAI", out, f"--props={e.J('data/props.json')}", "--muted", "--crf=16",
         f"--concurrency={conc}", "--log=error"], cwd=TPL)
    print(f"  render: work/render.mp4, {dur(out):.2f} s")


# ------------------------------------------------------------------ mix
def loud(path, extra=None):
    af = "ebur128=peak=true" if not extra else f"{extra},ebur128=peak=true"
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", path, "-af", af, "-f", "null", "-"], capture_output=True, text=True).stderr
    tail = r[r.rfind("Summary:"):]
    return float(re.search(r"I:\s+(-?[\d.]+) LUFS", tail).group(1)), float(re.search(r"Peak:\s+(-?[\d.]+) dBFS", tail).group(1))


def step_mix(e):
    props = e.props if hasattr(e, "props") else json.load(open(e.J("data/props.json")))
    cut = props["cut_s"]; total = round(cut + END_S, 3)
    last = props["words"][-1][2] if props["words"] else cut
    GAP = max(21.0, float(e.cfg.get("music_gap_lu", 23.0)))     # Manvendra's 122 note: the bed sits 21 LU or more under him
    LIFT, FADE = 10.0, 2.5
    W = lambda p: e.J("work", p)
    run(["ffmpeg", "-y", "-v", "error", "-i", f"{e.pub}/voice.wav", "-af", e.cfg.get("voice_fx", "highpass=f=80,afftdn=nr=8:nf=-40"), "-ar", "48000", "-ac", "1", W("voice_clean.wav")])
    v_i, _ = loud(W("voice_clean.wav"))
    run(["ffmpeg", "-y", "-v", "error", "-stream_loop", "-1", "-i", BED, "-t", f"{total}", "-ac", "2", "-ar", "48000", W("bed_raw.wav")])
    b_i, _ = loud(W("bed_raw.wav"), f"atrim=0:{cut}")
    pre = (v_i - GAP) - b_i
    la = last + 0.25
    vol = (f"volume='{pre:.2f}dB',volume='if(lt(t,{la:.3f}),1,pow(10,{LIFT}/20*min(1,(t-{la:.3f})/0.6)))':eval=frame,"
           f"afade=t=out:st={total - FADE:.3f}:d={FADE}")
    run(["ffmpeg", "-y", "-v", "error", "-i", W("bed_raw.wav"), "-af", vol, W("bed.wav")])
    bu_i, _ = loud(W("bed.wav"), f"atrim=0:{cut}")
    ins = ["-i", W("voice_clean.wav"), "-i", W("bed.wav")]
    fc = f"[0:a]aformat=channel_layouts=stereo,apad=whole_dur={total}[v];"
    mixin = "[v][1:a]"
    n = 2
    for b in props["beats"]:   # phone audio only when the episode says keep_audio
        a = b.get("_audio")
        if a:
            ins += ["-ss", f"{a['in']}", "-t", f"{a['len']}", "-i", a["src"]]
            fc += f"[{n}:a]aformat=channel_layouts=stereo,aresample=48000,volume={a['db']}dB,adelay={int(a['at'] * 1000)}:all=1[x{n}];"
            mixin += f"[x{n}]"; n += 1
    fc += f"{mixin}amix=inputs={n}:normalize=0:duration=longest,atrim=0:{total}[m]"
    run(["ffmpeg", "-y", "-v", "error", *ins, "-filter_complex", fc, "-map", "[m]", W("premix.wav")])
    m_i, _ = loud(W("premix.wav"))
    g = -14.0 - m_i
    def master(gain):
        run(["ffmpeg", "-y", "-v", "error", "-i", W("premix.wav"), "-af",
             f"volume={gain:.2f}dB,aresample=192000,alimiter=limit=0.81:attack=3:release=60:level=false,aresample=48000", "-c:a", "pcm_s24le", W("mix.wav")])
        return loud(W("mix.wav"))
    f_i, f_tp = master(g)
    if f_i < -14.1:
        f_i, f_tp = master(g + (-14.0 - f_i))
    out = {"music": os.path.basename(BED), "voice_lufs": v_i, "bed_under_speech_lufs": bu_i, "gap_lu": round(v_i - bu_i, 2),
           "end_lift_db": LIFT, "last_word_s": last, "cut_s": cut, "total_s": total, "mix_lufs": f_i, "true_peak_dbtp": f_tp}
    json.dump(out, open(e.J("data/audio.json"), "w"), indent=1)
    print(f"  mix: voice {v_i} LUFS, bed {out['gap_lu']} LU under, master {f_i} LUFS, TP {f_tp} dBTP")


# ------------------------------------------------------------------ mux / qa / register
def out_path(e, override):
    if override:
        return e.J(override)
    slug = e.cfg.get("slug") or f"{e.id}-build-with-ai-ep{e.cfg['ep']}"
    n = 1
    while os.path.exists(e.J(f"{slug}-V{n}.mp4")):
        n += 1
    return e.J(f"{slug}-V{n}.mp4")


def step_mux(e, out):
    props = json.load(open(e.J("data/props.json")))
    frames = round(props["cut_s"] * FPS) + round(END_S * FPS)
    os.makedirs(os.path.dirname(out), exist_ok=True)
    run(["ffmpeg", "-y", "-v", "error", "-i", e.J("work/render.mp4"), "-i", e.J("work/mix.wav"), "-map", "0:v", "-map", "1:a", "-c:v", "copy",
         "-af", "apad", "-c:a", "aac", "-b:a", "320k", "-ar", "48000", "-t", f"{frames / FPS:.6f}", "-movflags", "+faststart", out])
    e.out = out
    print(f"  mux: {os.path.relpath(out, e.root)}")


def step_qa(e, out):
    import numpy as np
    from PIL import Image
    props = json.load(open(e.J("data/props.json")))
    audio = json.load(open(e.J("data/audio.json")))
    info = json.loads(probe(out, "stream=codec_type,width,height,r_frame_rate,start_time,duration:format=duration"))
    vs = next(s for s in info["streams"] if s["codec_type"] == "video")
    au = next(s for s in info["streams"] if s["codec_type"] == "audio")
    D = float(info["format"]["duration"])
    exp = props["cut_s"] + END_S
    issues = []
    if (vs["width"], vs["height"]) != (1080, 1920) or vs["r_frame_rate"] != "30/1":
        issues.append(f"format {vs['width']}x{vs['height']} @ {vs['r_frame_rate']}")
    if abs(D - exp) > 0.1:
        issues.append(f"duration {D:.2f} s, expected {exp:.2f}")
    tgt = e.cfg.get("target_s")
    if tgt and abs(props["cut_s"] - tgt) > 0.15 * tgt:
        issues.append(f"cut {props['cut_s']:.1f} s is more than 15% off target_s {tgt}")
    sync = abs(float(au.get("start_time", 0))) < 0.01 and abs(float(vs.get("start_time", 0))) < 0.01 and abs(float(au["duration"]) - float(vs["duration"])) < 0.05
    if not sync:
        issues.append(f"A/V start or length mismatch (a {au.get('start_time')}/{au['duration']}, v {vs.get('start_time')}/{vs['duration']})")
    if audio["gap_lu"] < 21 - 0.3:
        issues.append(f"music only {audio['gap_lu']} LU under the voice")
    if audio["mix_lufs"] < -14.5 or audio["mix_lufs"] > -13.5 or audio["true_peak_dbtp"] > -1.5:
        issues.append(f"loudness {audio['mix_lufs']} LUFS / TP {audio['true_peak_dbtp']}")
    # phone readability: every tag and every `hold` screen state on screen >= 1.2 s
    for b in props["beats"]:
        if b["mode"] != "phone":
            continue
        for g in b.get("tags", []):
            if g["until"] - g["at"] < 1.2:
                issues.append(f"{b['id']}: tag '{g['text']}' only {g['until'] - g['at']:.2f} s")
        P = b.get("points", [])
        for k in range(len(P) - 1):
            if P[k].get("hold") and P[k + 1]["at"] - P[k]["at"] < 1.2:
                issues.append(f"{b['id']}: hold at src {P[k]['src']} only {P[k + 1]['at'] - P[k]['at']:.2f} s")
    # stills at each beat change (+0.9 s) and the final second; safe-zone scan on card beats
    qa = e.J("work/qa"); shutil.rmtree(qa, ignore_errors=True); os.makedirs(qa)
    def look(b):   # a still once the card has landed: after card_at, inside the beat and inside the cut
        a = max(b["at"], b.get("card_at", b["at"]))
        return min(b["end"] - 0.15, props["cut_s"] - 0.1, a + max(0.9, min(2.2, (b["end"] - a) * 0.6)))
    times = [(b["id"], look(b)) for b in props["beats"]] + [("end", D - 0.5)]
    times = [("frame0", 0.0)] + times
    def grab(k_t):
        k, (bid, t) = k_t
        p = f"{qa}/{k:02d}.png"
        run(["ffmpeg", "-y", "-v", "error", "-ss", f"{t:.3f}", "-i", out, "-frames:v", "1", p])
        return p, bid, t
    with cf.ThreadPoolExecutor(6) as ex:
        shots = list(ex.map(grab, enumerate(times)))
    modes = {b["id"]: b["mode"] for b in props["beats"]}
    for p, bid, t in shots:
        if modes.get(bid) != "low":
            continue
        im = np.asarray(Image.open(p).convert("L")).astype(np.int16)
        band = im[250:860]
        edge = np.concatenate([band[:, :60], band[:, 1020:]], axis=1)
        if (edge > 200).mean() > 0.02:
            issues.append(f"{bid} @ {t:.2f}: bright pixels outside x 60-1020 in the card zone (card cut off?)")
    # contact sheet with labels
    from PIL import ImageDraw
    th = [Image.open(p).convert("RGB").resize((270, 480)) for p, _, _ in shots]
    cols = 8
    rows = (len(th) + cols - 1) // cols
    sheet = Image.new("RGB", (cols * 270, rows * 510), (20, 20, 20))
    d = ImageDraw.Draw(sheet)
    for k, (im, (_, bid, t)) in enumerate(zip(th, shots)):
        x, y = (k % cols) * 270, (k // cols) * 510
        sheet.paste(im, (x, y))
        d.text((x + 6, y + 486), f"{t:5.2f}s {bid}"[:40], fill=(230, 230, 230))
    sheet.save(e.J("work/qa_sheet.jpg"), quality=88)
    res = {"output": os.path.relpath(out, e.root), "duration_s": round(D, 3), "expected_s": round(exp, 3), "sync_ok": sync,
           "audio": audio, "issues": issues, "sheet": "work/qa_sheet.jpg"}
    json.dump(res, open(e.J("data/qa.json"), "w"), indent=1)
    print(f"  qa: {D:.2f} s, sync {'ok' if sync else 'FAIL'}, {len(issues)} issue(s); sheet work/qa_sheet.jpg")
    for i in issues:
        print("   !", i)


def step_register(e):
    r = subprocess.run([PY313, os.path.join(PROJ, "tools/tracker/tracker.py"), "sync"], capture_output=True, text=True)
    print("  tracker:", (r.stdout.strip().splitlines() or ["synced"])[-1][:160] if r.returncode == 0 else f"sync failed: {r.stderr[-300:]}")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("folder")
    ap.add_argument("--out", help="output path inside the episode folder (default <slug>-V<n>.mp4)")
    ap.add_argument("--only", help="comma list of steps: " + ",".join(STEPS))
    ap.add_argument("--no-render", action="store_true", help="stop after media (re-time only, preview in Studio)")
    ap.add_argument("--concurrency", type=int, default=4)
    a = ap.parse_args()
    t0 = time.time()
    e = Ep(a.folder)
    steps = a.only.split(",") if a.only else STEPS[:6] if a.no_render else STEPS
    out = out_path(e, a.out)
    timing = {}
    k = 0
    while k < len(steps):
        s = steps[k]
        ts = time.time()
        if s == "render" and k + 1 < len(steps) and steps[k + 1] == "mix":   # render and mix run side by side
            print("[render + mix]")
            with cf.ThreadPoolExecutor(2) as ex:
                fr = ex.submit(step_render, e, a.concurrency); fm = ex.submit(step_mix, e)
                fm.result(); fr.result()
            timing["render+mix"] = round(time.time() - ts, 1); k += 2; continue
        print(f"[{s}]")
        if s == "render":
            step_render(e, a.concurrency)
        elif s in ("mux", "qa"):
            globals()[f"step_{s}"](e, getattr(e, "out", None) or out)
        else:
            globals()[f"step_{s}"](e)
        timing[s] = round(time.time() - ts, 1)
        k += 1
    wall = time.time() - t0
    print("timing:", ", ".join(f"{k} {v}s" for k, v in timing.items()))
    print(f"WALL CLOCK: {wall / 60:.1f} min ({wall:.0f} s) for {len(steps)} steps -> {os.path.relpath(out, e.root) if 'mux' in steps else '-'}")
    json.dump({"wall_s": round(wall, 1), "steps": timing, "concurrency": a.concurrency, "when": time.strftime("%Y-%m-%d %H:%M")},
              open(e.J("data/build_time.json"), "w"), indent=1)


if __name__ == "__main__":
    main()
