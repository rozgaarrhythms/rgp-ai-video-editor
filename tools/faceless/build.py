#!/usr/bin/env python3.13
"""Faceless Reel: one command from reel.json to a finished, QA'd 9:16 reel.

    python3 tools/faceless/build.py "<folder>"                 # reads <folder>/reel.json
    python3 tools/faceless/build.py "<folder>" --only render,mux,qa
    python3 tools/faceless/build.py "<folder>" --out work/test.mp4 --no-sync

Steps (run alone with --only a,b,c):
    vo          Kokoro (af_heart 1.2 by default) reads each beat's `spoken` into its own wav (cached by text),
                silence trimmed, joined with `voice.gap` s between beats -> Raw/voice.wav + data/vo.json
    transcribe  faster-whisper medium.en word times on the joined track (cached by audio hash) -> data/words.json
    align       each beat lands on its `anchor_word` (searched inside its own clip), every `say` in props becomes
                `at` (seconds after the card came on), `sync: true` text gets per-word times -> data/timeline.json
    emit        assets copied into public/faceless/<id>/, captions built -> work/props.json
    audio       bg-music.mp3 >= 21 LU under the voice, sfx on cues, master -14 LUFS, limiter -> public/.../mix.wav
    render      npx remotion render Faceless (muted) -> work/render.mp4
    mux         ffmpeg render + mix.wav -> <slug>-V<n>.mp4, CAPTION.md from reel.json
    qa          loudness, anchors heard, safe zone pixels, stills > 2 s, frame 0, end screen -> data/qa.json,
                work/qa_sheet.jpg
    register    tools/tracker/tracker.py sync

Docs: tools/faceless/README.md. Schema example: tools/faceless/reel.example.json.
"""
import argparse, hashlib, importlib.util, json, os, re, shutil, subprocess, sys, time

HERE = os.path.dirname(os.path.abspath(__file__))
PROJ = os.path.abspath(os.path.join(HERE, "../.."))
TPL = os.path.join(PROJ, "Reels/rr-reel-template")
BED = os.path.join(PROJ, "bg-music.mp3")
END_PNG = os.path.join(PROJ, "RR-End-Screen-9x16.png")
STUDIO = os.path.join(HERE, "voice")
PY313 = sys.executable
FPS, END = 30, 108
TAIL = 1.2          # the last card holds this long after the last word, then the RR end screen
LEAD_IN = 0.05      # a card lands this much before its anchor word
SAFE = dict(x0=80, x1=1000, y0=250, y1=1500, nx=887, ny=860)
STEPS = ["vo", "transcribe", "align", "emit", "audio", "render", "mux", "qa", "register"]
MEDIA = re.compile(r"\.(png|jpe?g|webp|svg|gif|mp4|mov|m4v|webm)$", re.I)
VIDEO = re.compile(r"\.(mp4|mov|m4v|webm)$", re.I)
SFX = {"term": ("walk-sfx/whoosh2.mp3", -27), "cta": ("walk-sfx/whoosh.mp3", -24)}
VOICE_COMP = "acompressor=threshold=0.015:ratio=3:attack=2:release=90:knee=4:makeup=4"

# Motion Builder's fuzzy matcher and caption chunker are reused as-is (same behaviour as 124 / 126).
_spec = importlib.util.spec_from_file_location("mb", os.path.join(PROJ, "tools/motion_builder/build.py"))
mb = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(mb)
norm, find = mb.norm, mb.find


def run(cmd, **kw):
    r = subprocess.run(cmd, capture_output=True, text=True, **kw)
    if r.returncode:
        print("FAIL:", " ".join(map(str, cmd[:16])), "\n", (r.stderr or r.stdout)[-3000:])
        sys.exit(1)
    return r


def probe_dur(p):
    return float(run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p]).stdout)


def lufs(path, ss=None, to=None):
    cmd = ["ffmpeg", "-nostats"] + (["-ss", str(ss)] if ss is not None else []) + (["-to", str(to)] if to is not None else [])
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", run(cmd + ["-i", path, "-af", "ebur128", "-f", "null", "-"]).stderr)[-1])


def true_peak(path):
    log = run(["ffmpeg", "-nostats", "-i", path, "-af", "ebur128=peak=true", "-f", "null", "-"]).stderr
    return float(re.findall(r"Peak:\s+(-?[\d.]+|-inf)", log)[-1].replace("-inf", "-99"))


class Reel:
    def __init__(self, folder):
        self.root = os.path.abspath(folder)
        p = self.J("reel.json")
        if not os.path.exists(p):
            sys.exit(f"no reel.json in {self.root} (copy tools/faceless/reel.example.json)")
        self.cfg = json.load(open(p))
        self.id = re.sub(r"[^A-Za-z0-9_-]", "", str(self.cfg["id"]))
        self.pub_rel = f"faceless/{self.id}"
        self.pub = os.path.join(TPL, "public", self.pub_rel)
        for d in ("data", "work", "Raw/vo"):
            os.makedirs(self.J(d), exist_ok=True)
        os.makedirs(self.pub, exist_ok=True)
        self.timings = {}

    def J(self, *p):
        return os.path.join(self.root, *p)

    @property
    def beats(self):
        return self.cfg["beats"]


# ---------------------------------------------------------------- vo
def sha(s):
    return hashlib.sha1(s.encode() if isinstance(s, str) else s).hexdigest()[:10]


def pcm(path, sr=48000):
    import numpy as np
    raw = run_bytes(["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", "1", "-ar", str(sr), "-"])
    return np.frombuffer(raw, dtype=np.float32)


def run_bytes(cmd):
    r = subprocess.run(cmd, capture_output=True)
    if r.returncode:
        sys.exit(f"FAIL: {' '.join(cmd[:8])}\n{r.stderr.decode()[-1500:]}")
    return r.stdout


def trim(x, sr, thr_db=-45, pad=0.03):
    import numpy as np
    win = int(sr * 0.01)
    n = len(x) // win
    if n == 0:
        return x
    rms = np.sqrt((x[: n * win].reshape(n, win) ** 2).mean(axis=1) + 1e-12)
    on = np.where(20 * np.log10(rms) > thr_db)[0]
    if not len(on):
        return x
    a = max(0, on[0] * win - int(pad * sr))
    b = min(len(x), (on[-1] + 1) * win + int(pad * sr))
    return x[a:b]


def step_vo(r):
    import numpy as np
    vc = r.cfg.get("voice", {})
    voice, speed, gap = vc.get("name", "af_heart"), float(vc.get("speed", 1.2)), float(vc.get("gap", 0.22))
    jobs, files = [], []
    for i, b in enumerate(r.beats):
        text = b["spoken"].strip()
        out = r.J("Raw/vo", f"{i:02d}-{sha(f'{voice}|{speed}|{text}')}.wav")
        files.append(out)
        if not os.path.exists(out):
            jobs.append({"text": text, "voice": voice, "speed": speed, "out": out})
    if jobs:
        py = sys.executable
        if not os.path.exists(py):
            sys.exit(f"Kokoro venv not found: {py}")
        jp = r.J("work/kokoro_jobs.json")
        json.dump(jobs, open(jp, "w"), indent=1)
        print(f"  kokoro: {len(jobs)} of {len(r.beats)} beats to synthesize ({voice}, {speed}x)")
        p = subprocess.run([py, os.path.join(HERE, "kokoro_synth.py"), STUDIO, jp], cwd=STUDIO, capture_output=True, text=True)
        if p.returncode:
            sys.exit("kokoro failed:\n" + p.stderr[-2500:])
        print(p.stdout.rstrip())
    else:
        print(f"  kokoro: all {len(r.beats)} beats cached")
    keep = {os.path.basename(f) for f in files}
    for f in os.listdir(r.J("Raw/vo")):
        if f.endswith(".wav") and f not in keep:
            os.remove(r.J("Raw/vo", f))
    sr = 48000
    parts, clips, t = [], [], 0.0
    for i, f in enumerate(files):
        x = trim(pcm(f, sr), sr)
        if i:
            g = float(r.beats[i].get("gap_before", gap))   # per-beat pause before this line (e.g. room for a featured sound)
            parts.append(np.zeros(int(g * sr), dtype=np.float32))
            t += g
        clips.append({"n": i + 1, "s": round(t, 3), "e": round(t + len(x) / sr, 3), "file": os.path.relpath(f, r.root)})
        parts.append(x)
        t += len(x) / sr
    y = np.concatenate(parts)
    pk = float(np.abs(y).max())
    if pk > 0.99:
        y = y * (0.98 / pk)
    out = r.J("Raw/voice.wav")
    run_bytes_in(["ffmpeg", "-y", "-v", "error", "-f", "f32le", "-ar", str(sr), "-ac", "1", "-i", "-", "-c:a", "pcm_s16le", out], y.astype(np.float32).tobytes())
    run(["ffmpeg", "-y", "-v", "error", "-i", out, "-ar", "48000", "-ac", "1", "-c:a", "pcm_s16le", f"{r.pub}/voice.wav"])
    run(["ffmpeg", "-y", "-v", "error", "-i", out, "-ac", "1", "-ar", "16000", r.J("work/vo16k.wav")])
    json.dump({"voice": voice, "speed": speed, "gap": gap, "total": round(t, 3), "clips": clips}, open(r.J("data/vo.json"), "w"), indent=1)
    print(f"  vo: {len(clips)} clips joined -> Raw/voice.wav {t:.2f} s")


def run_bytes_in(cmd, data):
    p = subprocess.run(cmd, input=data, capture_output=True)
    if p.returncode:
        sys.exit(f"FAIL: {' '.join(cmd[:8])}\n{p.stderr.decode()[-1500:]}")


# ---------------------------------------------------------------- transcribe
def step_transcribe(r):
    out = r.J("data/words.json")
    h = hashlib.sha1(open(r.J("work/vo16k.wav"), "rb").read()).hexdigest()[:16]
    if os.path.exists(out) and json.load(open(out)).get("hash") == h:
        print("  transcribe: cached")
        return
    from faster_whisper import WhisperModel
    model = WhisperModel(r.cfg.get("whisper", "medium.en"), device="cpu", compute_type="int8")
    segs, _ = model.transcribe(r.J("work/vo16k.wav"), language="en", word_timestamps=True, condition_on_previous_text=False, vad_filter=False)
    words = [{"w": w.word.strip(), "s": round(w.start, 3), "e": round(w.end, 3)} for s in segs for w in s.words]
    json.dump({"hash": h, "words": words}, open(out, "w"), indent=1)
    print(f"  transcribe: {len(words)} words, last ends {words[-1]['e']:.2f} s")


# ---------------------------------------------------------------- align
def window(words, s, e):
    return [k for k, w in enumerate(words) if s - 0.12 <= w["s"] < e + 0.05]


NUMS = {w: str(i) for i, w in enumerate("zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen "
                                         "fifteen sixteen seventeen eighteen nineteen twenty".split())}
NUMS.update({"thirty": "30", "forty": "40", "fifty": "50", "sixty": "60", "seventy": "70", "eighty": "80", "ninety": "90", "point": ".",
             "hundred": "00", "thousand": "000", "percent": "%"})


def numify(s):
    """Number words -> digits on both sides of a match ("two point five" and "2.5" both become 2.5)."""
    return re.sub(r"[a-z]+", lambda m: NUMS.get(m.group(0), m.group(0)), str(s).lower().replace("-", " "))


def locate(words, idx, phrase, floor=0.66):
    """Best fuzzy hit for `phrase` among words[idx] (a beat's own words). Returns the word index or None."""
    if not idx or not phrase:
        return None
    sub = [{"w": numify(words[k]["w"])} for k in idx]
    hit = find(sub, numify(phrase), 0, reach=len(sub), floor=floor)
    return idx[hit[0]] if hit else None


def sync_words(words, idx, text, start_k):
    """Each word of `text` (markup stripped) -> the time whisper heard it, in order from word start_k. Unheard
    words are interpolated between heard neighbours. Returns absolute seconds."""
    import difflib
    toks = [norm(numify(re.sub(r"[*~=]", "", w))) for w in str(text).split()]
    pool = [k for k in idx if k >= start_k]
    out, cur = [], 0
    for tk in toks:
        got = None
        for j in range(cur, min(len(pool), cur + 4)):
            if tk and difflib.SequenceMatcher(None, tk, norm(numify(words[pool[j]]["w"]))).ratio() >= 0.7:
                got = j
                break
        if got is not None:
            out.append(words[pool[got]]["s"])
            cur = got + 1
        else:
            out.append(None)
    known = [(i, v) for i, v in enumerate(out) if v is not None]
    if not known:
        return None
    for i, v in enumerate(out):
        if v is None:
            lo = max([k for k in known if k[0] < i], default=None, key=lambda k: k[0])
            hi = min([k for k in known if k[0] > i], default=None, key=lambda k: k[0])
            if lo and hi:
                out[i] = lo[1] + (hi[1] - lo[1]) * (i - lo[0]) / (hi[0] - lo[0])
            elif lo:
                out[i] = lo[1] + 0.12 * (i - lo[0])
            else:
                out[i] = hi[1] - 0.12 * (hi[0] - i)
    return out


def resolve(node, words, idx, s0, misses, path, hits):
    """Walk a beat's props: `say` -> `at`, `<x>_say` -> `<x>_at` (seconds after the card came on); `sync: true`
    on an object with `text` -> `word_at`. Unheard phrases are reported and left for the card's default timing."""
    if isinstance(node, list):
        return [resolve(x, words, idx, s0, misses, f"{path}[{i}]", hits) for i, x in enumerate(node)]
    if not isinstance(node, dict):
        return node
    out = {}
    for k, v in node.items():
        if isinstance(v, str) and (k == "say" or k.endswith("_say")):
            key = "at" if k == "say" else k[:-4] + "_at"
            wk = locate(words, idx, v)
            if wk is None:
                misses.append(f"{path}.{k} = {v!r}")
            else:
                out[key] = round(max(0.0, words[wk]["s"] - s0), 3)
                hits.append((path, k, v, words[wk]["s"]))
            out[k] = v
        else:
            out[k] = resolve(v, words, idx, s0, misses, f"{path}.{k}", hits)
    if node.get("sync") and node.get("text"):
        st = idx[0] if idx else 0
        if "at" in out:
            st = next((k for k in idx if words[k]["s"] >= s0 + out["at"] - 0.05), st)
        ts = sync_words(words, idx, node["text"], st)
        if ts:
            out["word_at"] = [round(max(0.0, x - s0), 3) for x in ts]
    return out


def step_align(r):
    words = json.load(open(r.J("data/words.json")))["words"]
    vo = json.load(open(r.J("data/vo.json")))
    clips = vo["clips"]
    beats, misses_all, anchors = [], {}, []
    for i, (b, c) in enumerate(zip(r.beats, clips)):
        nxt = clips[i + 1]["s"] if i + 1 < len(clips) else c["e"] + 0.5
        idx = window(words, c["s"], nxt)
        anchor = b.get("anchor_word") or " ".join(re.sub(r"[^\w' ]", " ", b["spoken"]).split()[:3])
        wk = locate(words, idx[:12], anchor, floor=0.6)
        heard = wk is not None
        s = 0.0 if i == 0 else round(max(0.0, (words[wk]["s"] if heard else c["s"]) - LEAD_IN), 3)
        anchors.append({"n": i + 1, "card": b["card"], "anchor": anchor, "heard": heard, "word": words[wk]["w"] if heard else None, "s": s})
        beats.append({"n": i + 1, "card": b["card"], "s": s, "idx": idx, "wi": wk if heard else (idx[0] if idx else 0)})
    last_word = words[-1]["e"] if words else vo["total"]
    total = round(max(last_word, clips[-1]["e"]) + TAIL, 3)
    for i, b in enumerate(beats):
        b["e"] = beats[i + 1]["s"] if i + 1 < len(beats) else total
    out_beats = []
    for b, src in zip(beats, r.beats):
        misses, hits = [], []
        props = resolve(src.get("props", {}), words, b["idx"], b["s"], misses, src["card"], hits)
        if misses:
            misses_all[f"{b['n']:02d} {src['card']}"] = misses
        out_beats.append({"n": b["n"], "card": src["card"], "s": b["s"], "e": round(b["e"], 3), "props": props, "wi": b["wi"],
                          "cues": [{"at": round(t - b["s"], 3), "say": v, "path": f"{p}.{k}"} for p, k, v, t in hits]})
    tl = {"id": r.id, "total_s": total, "last_word": last_word, "beats": out_beats, "anchors": anchors, "unheard_says": misses_all}
    json.dump(tl, open(r.J("data/timeline.json"), "w"), indent=1, ensure_ascii=False)
    for a, b in zip(anchors, out_beats):
        print(f"  {a['n']:>2} {b['s']:6.2f}-{b['e']:6.2f}  {a['card']:<15} {'heard ' + repr(a['word']) if a['heard'] else 'ANCHOR NOT HEARD: ' + repr(a['anchor'])}   {len(b['cues'])} cues")
    n_miss = sum(len(v) for v in misses_all.values())
    print(f"  total {total:.2f} s + end screen. anchors heard {sum(a['heard'] for a in anchors)}/{len(anchors)}, cue phrases unheard: {n_miss}")
    for k, v in misses_all.items():
        print(f"    {k}: {v}")


# ---------------------------------------------------------------- emit
def asset(r, s):
    """A media path in props -> a public/-relative path Remotion can load. `public/...` is used in place; anything
    else (relative to the reel folder, or absolute) is copied into public/faceless/<id>/ (videos re-encoded to
    1280 px CFR 30, no audio)."""
    pre = "img:" if s.startswith("img:") else ""
    p = s[len(pre):]
    if p.startswith("public/"):
        if not os.path.exists(os.path.join(TPL, p)):
            sys.exit(f"asset not found: {os.path.join(TPL, p)}")
        return pre + p[len("public/"):]
    if os.path.exists(os.path.join(TPL, "public", p)) and not os.path.exists(os.path.join(r.root, p)):
        return s
    srcp = p if os.path.isabs(p) else os.path.join(r.root, p)
    if not os.path.exists(srcp) and os.path.exists(os.path.join(PROJ, p)):
        srcp = os.path.join(PROJ, p)          # project-relative, e.g. tools/faceless/examples/assets/...
    if not os.path.exists(srcp):
        sys.exit(f"asset not found: {srcp} (paths are relative to the reel folder, or start with public/)")
    name = re.sub(r"[^A-Za-z0-9._-]", "_", os.path.basename(srcp))
    dst = os.path.join(r.pub, name)
    if VIDEO.search(srcp):
        dst = os.path.splitext(dst)[0] + ".mp4"
        if not os.path.exists(dst) or os.path.getmtime(dst) < os.path.getmtime(srcp):
            run(["ffmpeg", "-y", "-v", "error", "-i", srcp, "-an", "-vf", "scale='min(1280,iw)':-2,fps=30", "-c:v", "libx264", "-crf", "18", "-preset", "fast", "-pix_fmt", "yuv420p", "-movflags", "+faststart", dst])
    elif not os.path.exists(dst) or os.path.getmtime(dst) < os.path.getmtime(srcp):
        shutil.copy2(srcp, dst)
    return pre + f"{r.pub_rel}/{os.path.basename(dst)}"


def map_assets(r, node):
    if isinstance(node, list):
        return [map_assets(r, x) for x in node]
    if isinstance(node, dict):
        return {k: map_assets(r, v) for k, v in node.items()}
    if isinstance(node, str) and MEDIA.search(node) and " " not in node.strip():
        return asset(r, node)
    return node


STOP = set("a an the and or but of to in on at for by with from is are was were be been it its it's this that those "
           "these we i you they he she our your their my me us just so then as if no not do does did has have had "
           "what's whats here's heres there's let's".split())
NUMWORDS = set("one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen twenty thirty "
               "forty fifty sixty seventy eighty ninety hundred thousand million billion trillion percent half".split())


def marked_words(node):
    """Every *pill* / ~red~ word and every logo:<brand> name inside a props tree."""
    found = set()
    def walk(n):
        if isinstance(n, dict):
            for v in n.values():
                walk(v)
        elif isinstance(n, list):
            for v in n:
                walk(v)
        elif isinstance(n, str):
            for m in re.findall(r"\*([^*]+)\*|~([^~]+)~", n):
                found.update(norm(w) for w in (m[0] or m[1]).split())
            m = re.match(r"logo:([a-z0-9]+)", n)
            if m:
                found.add(m.group(1))
    walk(node)
    return found


def beat_emph(r, b):
    """A beat's red caption words: reel.json `emph`, else its anchor_word (minus filler), number words, brand words
    (capitalised mid-sentence in `spoken`, or a logo mark) and the card's *pill* / ~red~ words. Digits are added at
    chunk level. The global `hot` list and the keyword join every beat's set."""
    if b.get("emph"):
        hs = {norm(x) for e in b["emph"] for x in str(e).split()}
    else:
        sp = b["spoken"]
        hs = {norm(w) for w in (b.get("anchor_word") or " ".join(sp.split()[:3])).split() if norm(w) not in {norm(x) for x in STOP}}
        hs |= {norm(w) for w in sp.split() if norm(w) in NUMWORDS}
        hs |= {norm(m.group(1)) for m in re.finditer(r"(?<![.?!]\s)(?<!^)\b([A-Z][A-Za-z0-9.-]+)", sp) if m.group(1) != "I"}
        hs |= marked_words(b.get("props", {}))
    hs |= {norm(x) for x in r.cfg.get("hot") or []}
    if r.cfg.get("keyword"):
        hs.add(norm(r.cfg["keyword"]))
    return {x for x in hs if len(x) > 1 or x.isdigit()}


def set_hot(r, caps, tl):
    """One red hero word per caption chunk, picked from the words of the beat the chunk sits in (first match wins)."""
    sets = [beat_emph(r, src) for src in r.beats]
    defaults = [not src.get("emph") for src in r.beats]
    for c in caps:
        k = max([i for i, b in enumerate(tl["beats"]) if b["s"] <= c["s"] + 0.15] or [0])
        hs, c["hot"] = sets[k], -1
        for n, x in enumerate(c["w"]):
            parts = [norm(p) for p in x["w"].split()]
            if any(p in hs for p in parts) or (defaults[k] and any(re.search(r"\d", p) for p in parts)):
                c["hot"] = n
                break
    return caps


def step_emit(r):
    tl = json.load(open(r.J("data/timeline.json")))
    words = json.load(open(r.J("data/words.json")))["words"]
    beats = [{"n": b["n"], "card": b["card"], "s": b["s"], "e": b["e"], "props": map_assets(r, b["props"])} for b in tl["beats"]]
    edges = [{"wi": b["wi"], "wj": b["wi"] + 1, "matched": True, "term": ""} for b in tl["beats"]]
    kw = r.cfg.get("keyword")
    caps = mb.captions(words, edges, kw, r.cfg.get("fix"), max_words=r.cfg.get("caption_words", 3), use_terms=False,
                       hot=[], cta_from=tl["beats"][-1]["s"] if kw else None)
    caps = set_hot(r, caps, tl)
    props = {"id": r.id, "total_s": tl["total_s"], "dark": bool(r.cfg.get("dark", True)), "calm": bool(r.cfg.get("calm", False)), "mix": f"{r.pub_rel}/mix.wav", "beats": beats, "captions": caps}
    json.dump(props, open(r.J("work/props.json"), "w"), indent=1, ensure_ascii=False)
    print(f"  emit: work/props.json, {len(beats)} cards, {len(caps)} caption chunks ({sum(c['hot'] >= 0 for c in caps)} red), {round(tl['total_s'] * FPS) + END} frames")


# ---------------------------------------------------------------- audio
def sfx_hits(tl, cfg):
    hits = []
    db = cfg.get("sfx_db", -25)
    for b in tl["beats"]:
        if b["n"] > 1:
            sx = {k: tuple(cfg.get(f"sfx_{k}", v)) for k, v in SFX.items()}   # reel.json may swap the swap/CTA whooshes: "sfx_term": [path, dB]
            f, d = sx["term"] if b["n"] < len(tl["beats"]) or b["card"] not in ("CommentKeyword", "EndCard") else sx["cta"]
            hits.append((f, b["s"] + LEAD_IN, d))
        def walk(n, key=None):
            if isinstance(n, dict):
                at = n.get("at")
                s = n.get("sfx") or ("thud" if key in ("stamp", "stamps") else None)
                if isinstance(at, (int, float)) and s:
                    hits.append((f"walk-sfx/{s}.mp3" if "/" not in s else s, b["s"] + at, db))
                for k, v in n.items():
                    walk(v, k)
            elif isinstance(n, list):
                for v in n:
                    walk(v, key)
        walk(b["props"])
    return [(os.path.join(TPL, "public", f), t, d) for f, t, d in hits if os.path.exists(os.path.join(TPL, "public", f))]


def step_audio(r):
    tl = json.load(open(r.J("data/timeline.json")))
    last = tl["last_word"]
    allt = (round(tl["total_s"] * FPS) + END) / FPS
    hits = sfx_hits(tl, r.cfg)
    vin = r.J("work/voice_proc.wav")
    run(["ffmpeg", "-y", "-v", "error", "-i", f"{r.pub}/voice.wav", "-af", r.cfg.get("voice_comp", VOICE_COMP), "-ar", "48000", "-ac", "1", "-c:a", "pcm_s16le", vin])

    def build(bed_db, path, voice_on=True, end_db=-5):
        a, b = last, last + 0.3
        lo, hi = 10 ** (bed_db / 20), 10 ** (end_db / 20)
        gain = f"if(lt(t,{a}),{lo:.4f},if(lt(t,{b}),{lo:.4f}+({hi:.4f}-{lo:.4f})*(t-{a})/{b - a},{hi:.4f}))"
        ins = ["-i", vin, "-i", BED]
        fc = (f"[1:a]aresample=48000,atrim=0:{allt},asetpts=N/SR/TB,afade=t=in:d=0.3,volume='{gain}':eval=frame[bed0];"
              f"[0:a]aresample=48000,apad=whole_dur={allt},asplit[v][sc];"
              f"[bed0][sc]sidechaincompress=threshold=0.05:ratio=2.5:attack=60:release=450:makeup=1:knee=4[bed1];"
              f"[bed1]afade=t=out:st={allt - 2.5}:d=2.5[bed];")
        fc += "[v]volume=1[vv];" if voice_on else "[v]volume=0[vv];"
        mix = ["[vv]", "[bed]"]
        for k, (p, t, db) in enumerate(hits if voice_on else []):
            ins += ["-i", p]
            fc += f"[{k + 2}:a]aresample=48000,aformat=channel_layouts=mono,volume={db}dB,adelay={round(t * 1000)}:all=1[s{k}];"
            mix.append(f"[s{k}]")
        fc += f"{''.join(mix)}amix=inputs={len(mix)}:normalize=0:duration=first,atrim=0:{allt},volume=-1dB[m]"
        run(["ffmpeg", "-y", "-v", "error", *ins, "-filter_complex", fc, "-map", "[m]", "-ar", "48000", "-ac", "1", "-c:a", "pcm_s16le", path])

    want = max(21.0, float(r.cfg.get("bed_gap_lu", 21)))
    db = -5.4
    for _ in range(5):
        build(db, f"{r.pub}/mix.wav")
        build(db, r.J("work/bed_only.wav"), voice_on=False)
        vo, bd = lufs(vin), lufs(r.J("work/bed_only.wav"), 0, last)
        gap = vo - bd
        if want <= gap <= want + 0.6:
            break
        db = round(db + (gap - want - 0.25), 2)
    print(f"  bed pre-gain {db:+.2f} dB: voice {vo:.1f}, bed under speech {bd:.1f} = {gap:.1f} LU under")
    tgt, lim = float(r.cfg.get("mix_target_lufs", -14)), 10 ** (float(r.cfg.get("limit_db", -3.0)) / 20)
    tmp = r.J("work/mix_pre.wav")
    shutil.copy2(f"{r.pub}/mix.wav", tmp)
    g = round(tgt - lufs(tmp), 2)
    for _ in range(6):
        run(["ffmpeg", "-y", "-v", "error", "-i", tmp, "-af", f"volume={g}dB,alimiter=limit={lim:.4f}:attack=5:release=60:level=disabled",
             "-ar", "48000", "-ac", "1", "-c:a", "pcm_s16le", f"{r.pub}/mix.wav"])
        got = lufs(f"{r.pub}/mix.wav")
        if abs(got - tgt) <= 0.2:
            break
        g = round(g + 1.4 * (tgt - got), 2)
    rep = {"music": "bg-music.mp3", "voice_lufs": vo, "bed_under_speech_lufs": bd, "gap_lu": round(gap, 1), "bed_pre_gain_db": db,
           "master_gain_db": g, "mix_lufs": got, "sfx_hits": len(hits), "last_word_s": last, "total_s": round(allt, 3)}
    json.dump(rep, open(r.J("data/audio.json"), "w"), indent=1)
    print(f"  audio: gap {rep['gap_lu']} LU, mix {got:.1f} LUFS, {len(hits)} sfx")


# ---------------------------------------------------------------- render + mux
def step_render(r, conc=4):
    out = r.J("work/render.mp4")
    print(f"  render Faceless -> work/render.mp4 (concurrency {conc})")
    run(["npx", "remotion", "render", "Faceless", out, f"--props={r.J('work/props.json')}", "--muted", "--crf", "16", "--log", "error",
         f"--concurrency={conc}"], cwd=TPL)
    print(f"  render: {probe_dur(out):.2f} s")


def out_name(r, override=None):
    if override:
        return override if os.path.isabs(override) else r.J(override)
    slug = r.cfg["slug"]
    n = 1
    while os.path.exists(r.J(f"{slug}-V{n}.mp4")):
        n += 1
    return r.J(f"{slug}-V{n}.mp4")


def caption_md(r):
    c = r.cfg.get("caption")
    if not c:
        return None
    if isinstance(c, str):
        text = c.rstrip() + "\n"
    else:
        body = c.get("body", "").rstrip()
        for cr in r.cfg.get("credits", []):
            if cr not in body:
                body += "\n" + cr
        text = body + "\n"
        if c.get("keywords"):
            text += "\n[" + ", ".join(c["keywords"]) + "]\n"
        if c.get("hashtags"):
            text += "\n\n" + " ".join(h if h.startswith("#") else "#" + h for h in c["hashtags"]) + "\n"
    return text


def step_mux(r, override=None):
    tl = json.load(open(r.J("data/timeline.json")))
    frames = round(tl["total_s"] * FPS) + END
    out = out_name(r, override)
    os.makedirs(os.path.dirname(out), exist_ok=True)
    run(["ffmpeg", "-y", "-v", "error", "-i", r.J("work/render.mp4"), "-i", f"{r.pub}/mix.wav", "-map", "0:v", "-map", "1:a",
         "-c:v", "copy", "-af", "apad", "-c:a", "aac", "-b:a", "320k", "-ar", "48000", "-t", f"{frames / FPS:.6f}", "-movflags", "+faststart", out])
    json.dump({"out": os.path.relpath(out, r.root)}, open(r.J("work/last_out.json"), "w"))
    text = caption_md(r)
    if text:
        open(r.J("CAPTION.md"), "w").write(text)
    print(f"  mux: {os.path.relpath(out, r.root)} ({frames} frames){' + CAPTION.md' if text else ''}")


# ---------------------------------------------------------------- qa
def frames_at(path, times, w=1080, h=1920):
    """Exact frames at the given seconds, as uint8 arrays (one ffmpeg seek each)."""
    import numpy as np
    out = []
    for t in times:
        raw = run_bytes(["ffmpeg", "-v", "error", "-ss", f"{max(0, t):.3f}", "-i", path, "-frames:v", "1", "-vf", f"scale={w}:{h}", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"])
        out.append(np.frombuffer(raw, dtype=np.uint8).reshape(h, w, 3) if len(raw) == w * h * 3 else None)
    return out


def stream(path, fps, w, h, to=None):
    import numpy as np
    cmd = ["ffmpeg", "-v", "error", "-i", path] + (["-t", f"{to:.3f}"] if to else []) + ["-vf", f"fps={fps},scale={w}:{h}", "-f", "rawvideo", "-pix_fmt", "gray", "-"]
    raw = run_bytes(cmd)
    n = len(raw) // (w * h)
    return np.frombuffer(raw[: n * w * h], dtype=np.uint8).reshape(n, h, w)


def step_qa(r, override=None):
    import numpy as np
    from PIL import Image, ImageDraw
    lo = json.load(open(r.J("work/last_out.json")))["out"] if not override else override
    out = r.J(lo)
    tl = json.load(open(r.J("data/timeline.json")))
    au = json.load(open(r.J("data/audio.json")))
    body = tl["total_s"]
    info = json.loads(run(["ffprobe", "-v", "error", "-show_entries", "stream=codec_type,width,height,r_frame_rate:format=duration", "-of", "json", out]).stdout)
    vs = [s for s in info["streams"] if s["codec_type"] == "video"][0]
    dur = float(info["format"]["duration"])
    issues = []
    # loudness
    I, tp = lufs(out), true_peak(out)
    if abs(I - float(r.cfg.get("mix_target_lufs", -14))) > 0.5:
        issues.append(f"loudness {I:.1f} LUFS, target {r.cfg.get('mix_target_lufs', -14)}")
    if tp > -1.5:
        issues.append(f"true peak {tp:.1f} dBTP > -1.5")
    if au["gap_lu"] < 21:
        issues.append(f"bed only {au['gap_lu']} LU under the voice (< 21)")
    # anchors and cues
    an = tl["anchors"]
    for a in an:
        if not a["heard"]:
            issues.append(f"beat {a['n']} {a['card']}: anchor {a['anchor']!r} not heard")
    for k, v in tl["unheard_says"].items():
        issues.append(f"beat {k}: cue not heard: {'; '.join(v)}")
    # safe zone: content pixels outside x 80-1000 / y 250-1500 / the rail, on settled frames (not mid-swap)
    starts = [b["s"] for b in tl["beats"]]
    ts = [round(x * 0.5, 2) for x in range(int(body * 2))]
    ts = [t for t in ts if all(not (s - 0.05 <= t < s + 0.55) for s in starts[1:])]
    g = stream(out, 2, 540, 960, to=body)
    light = r.cfg.get("calm") and not r.cfg.get("dark", True)
    # content = not canvas. Calm light: whatever stands off the frame's own background (white, the moving tints, or a
    # full red theme beat), measured against the median of the keep-out area; dark: anything brighter than 70.
    ink = (lambda f, o: np.abs(f.astype(np.int16) - int(np.median(f[o]))) > 55) if light else (lambda f, o: f > 70)
    yy, xx = np.mgrid[0:960, 0:540]
    X, Y = xx * 2, yy * 2
    outside = (X < SAFE["x0"]) | (X >= SAFE["x1"]) | (Y < SAFE["y0"]) | (Y >= SAFE["y1"]) | ((X >= SAFE["nx"]) & (Y >= SAFE["ny"]))
    # an element popping or sliding in (0.34 s) may pass the edge; content that is still outside 0.5 s later is a fault
    zone_bad = []
    for t in ts:
        k = int(round(t * 2))
        if k + 1 >= len(g):
            break
        n = int((ink(g[k], outside) & outside).sum())
        if n > 12 and int((ink(g[k + 1], outside) & outside).sum()) > 12:
            zone_bad.append((t, n))
    if zone_bad:
        issues.append(f"safe zone: content outside x80-1000/y250-1500/rail at {', '.join(f'{t:.1f}s ({n}px)' for t, n in zone_bad[:8])}")
    # stills: the card region (y < 1180) must change within every 2 s while it is on screen
    f5 = stream(out, 5, 270, 480, to=body)
    card = f5[:, 60:295, :].astype(np.int16)
    d = np.abs(np.diff(card, axis=0)).mean(axis=(1, 2))
    still, run_s, worst = [], 0, (0, 0)
    for i, v in enumerate(d):
        if v < 0.35:
            run_s += 1
            if run_s / 5 > 2.0 and (not still or still[-1][1] != i):
                still.append(((i - run_s + 1) / 5, (i + 1) / 5))
        else:
            run_s = 0
    merged = []
    for a, b in still:
        if merged and a <= merged[-1][1] + 0.2:
            merged[-1] = (merged[-1][0], b)
        else:
            merged.append((a, b))
    if merged:
        issues.append(f"card still > 2 s at {', '.join(f'{a:.1f}-{b:.1f}s' for a, b in merged[:6])}")
    # frame 0 is drawn; the last second is the RR end screen
    f0, fl = frames_at(out, [0, dur - 0.4])
    zone0 = f0[262:1162, 84:996].mean()
    if light:
        zone0 = f0[262:1162, 84:996].std()   # white canvas: drawn = contrast, not brightness
    if zone0 < 8:
        issues.append("frame 0 is blank (hook must be on screen at frame 0)")
    end_ok = None
    if os.path.exists(END_PNG) and fl is not None:
        ref = np.asarray(Image.open(END_PNG).convert("RGB").resize((1080, 1920)), dtype=np.int16)
        end_ok = float(np.abs(ref - fl.astype(np.int16)).mean())
        if end_ok > 18:
            issues.append(f"last frame does not look like the RR end screen (mean diff {end_ok:.1f})")
    if (vs["width"], vs["height"]) != (1080, 1920):
        issues.append(f"size {vs['width']}x{vs['height']}")
    want = (round(body * FPS) + END) / FPS
    if abs(dur - want) > 0.08:
        issues.append(f"duration {dur:.2f} s, expected {want:.2f}")
    kw = r.cfg.get("keyword")
    if kw and os.path.exists(r.J("CAPTION.md")) and kw.lower() not in open(r.J("CAPTION.md")).read().lower():
        issues.append(f"keyword {kw} missing from CAPTION.md")
    # sheet: two stills per card (early + late) with the safe-zone guides, plus frame 0 and the end screen
    shots = [("frame 0", 0.0)]
    for b in tl["beats"]:
        span = b["e"] - b["s"]
        shots.append((f"{b['n']:02d} {b['card']}", b["s"] + min(1.2, span * 0.35)))
        if span > 2.6:
            shots.append((f"{b['n']:02d} late", b["e"] - 0.35))
    shots.append(("end screen", dur - 0.4))
    imgs = frames_at(out, [t for _, t in shots], 270, 480)
    cols = 8
    sheet = Image.new("RGB", (cols * 280 + 10, ((len(shots) + cols - 1) // cols) * 512 + 40), (20, 20, 20))
    dr = ImageDraw.Draw(sheet)
    dr.text((10, 12), f"{r.cfg['slug']}  {dur:.2f}s  {I:.1f} LUFS  TP {tp:.1f}  bed -{au['gap_lu']} LU  issues {len(issues)}", fill=(235, 235, 235))
    for k, ((lab, t), im) in enumerate(zip(shots, imgs)):
        if im is None:
            continue
        x, y = (k % cols) * 280 + 10, (k // cols) * 512 + 40
        tile = Image.fromarray(im)
        td = ImageDraw.Draw(tile)
        s = 0.25
        td.rectangle([SAFE["x0"] * s, SAFE["y0"] * s, SAFE["x1"] * s, SAFE["y1"] * s], outline=(0, 200, 255))
        td.line([SAFE["nx"] * s, SAFE["ny"] * s, SAFE["nx"] * s, SAFE["y1"] * s], fill=(0, 200, 255))
        sheet.paste(tile, (x, y))
        dr.text((x, y + 484), f"{lab} {t:.1f}s"[:40], fill=(220, 220, 220))
    sheet.save(r.J("work/qa_sheet.jpg"), quality=86)
    rep = {"file": lo, "duration_s": round(dur, 2), "size": f"{vs['width']}x{vs['height']}", "lufs": I, "true_peak_dbtp": tp,
           "bed_gap_lu": au["gap_lu"], "music": au["music"], "anchors_heard": f"{sum(a['heard'] for a in an)}/{len(an)}",
           "cues_unheard": sum(len(v) for v in tl["unheard_says"].values()), "safe_zone_frames_checked": len(ts),
           "safe_zone_violations": zone_bad, "stills_over_2s": merged, "frame0_zone_mean": round(float(zone0), 1),
           "end_screen_diff": end_ok, "issues": issues, "ok": not issues}
    json.dump(rep, open(r.J("data/qa.json"), "w"), indent=1)
    print(f"  qa: {dur:.2f} s, {I:.1f} LUFS, TP {tp:.1f} dBTP, bed -{au['gap_lu']} LU, anchors {rep['anchors_heard']}, "
          f"zone frames {len(ts)} ({len(zone_bad)} bad), stills>2s {len(merged)}")
    for i in issues:
        print(f"  QA ISSUE: {i}")
    print("  sheet: work/qa_sheet.jpg, report: data/qa.json")


def step_register(r, override=None):
    if override and "work/" in override:
        print("  register: skipped (output under work/)")
        return
    subprocess.run([PY313, os.path.join(PROJ, "tools/tracker/tracker.py"), "sync"], check=False, capture_output=True)
    print("  register: tracker synced")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("folder")
    ap.add_argument("--only", help="comma list of steps: " + ",".join(STEPS))
    ap.add_argument("--out", help="output path inside the folder (default <slug>-V<n>.mp4)")
    ap.add_argument("--no-render", action="store_true", help="stop after audio (preview in Studio: composition Faceless)")
    ap.add_argument("--no-sync", action="store_true", help="skip the tracker sync")
    ap.add_argument("--concurrency", type=int, default=4)
    a = ap.parse_args()
    r = Reel(a.folder)
    steps = a.only.split(",") if a.only else STEPS[:5] if a.no_render else STEPS
    if a.no_sync and "register" in steps:
        steps.remove("register")
    t0 = time.time()
    for s in steps:
        print(f"[{s}]")
        t1 = time.time()
        fn = globals()[f"step_{s}"]
        if s == "render":
            fn(r, a.concurrency)
        elif s in ("mux", "qa", "register"):
            fn(r, a.out)
        else:
            fn(r)
        r.timings[s] = round(time.time() - t1, 1)
    r.timings["total"] = round(time.time() - t0, 1)
    json.dump(r.timings, open(r.J("data/timings.json"), "w"), indent=1)
    print("timings (s): " + ", ".join(f"{k} {v}" for k, v in r.timings.items()))


if __name__ == "__main__":
    main()
