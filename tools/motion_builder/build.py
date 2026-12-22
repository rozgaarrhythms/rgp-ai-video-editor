#!/usr/bin/env python3.13
"""RGP Motion Builder: a faceless video from a voiceover and code.

Manvendra records only the voice. Every picture is a motion graphic in Remotion, placed
on his words. The video folder holds `motion.json` (the only hand-authored file:
title, beats with their demo preset and on-screen line, CTA). This script does
the rest, and re-running it with a new VO re-times everything with no hand edits:

    python3 tools/motion_builder/build.py "<video folder>" --vo <file>      # Manvendra's real VO
    python3 tools/motion_builder/build.py "<video folder>" --placeholder    # macOS `say` stand-in
    python3 tools/motion_builder/build.py "<video folder>"                  # rebuild with motion.json's "vo"
    python3 tools/motion_builder/build.py "<video folder>" --face <clip>    # splitFace: Manvendra's 16:9 talking clip;
                                                     its audio becomes the VO, its picture fills the person card

Steps (each can be run alone with --only <step>[,<step>]):
    vo          VO -> 48 kHz mono public/motion/<id>/voice.wav (unprocessed, resample only)
    transcribe  faster_whisper medium.en, word timestamps -> data/words.json (cached by VO hash)
    align       each beat's term found in the words, in order -> data/timeline.json
    emit        timeline -> src/MotionBuilder/videos/v<id>.json + registry index.ts
    audio       bg-music.mp3 bed 10 LU under the voice, lift after the last word, 2.5 s fade,
                one sfx per beat start -> public/motion/<id>/mix.wav
    render      npx remotion render MB<id> (muted) -> work/render.mp4
    mux         ffmpeg: render + mix.wav -> <slug>-V<n>.mp4 (or -PLACEHOLDER.mp4), tracker sync
    verify      duration, frame 0 still, end-screen still -> build/checks/
"""
import argparse, difflib, hashlib, json, os, re, shutil, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
PROJ = os.path.abspath(os.path.join(HERE, "../.."))
TPL = os.path.join(PROJ, "Reels/rr-reel-template")
BED = os.path.join(PROJ, "bg-music.mp3")
PY313 = sys.executable
FPS, END = 30, 108          # RR end screen: 108 frames (3.6 s), appended after the last beat
TAIL = 1.2                  # seconds the CTA card holds after the last spoken word
LEAD_IN = 0.05              # a beat lands this much before its first word, so the eye is there first
NO_SYNC = False
STEPS = ["vo", "transcribe", "align", "emit", "audio", "render", "mux", "verify"]


def run(cmd, **kw):
    r = subprocess.run(cmd, capture_output=True, text=True, **kw)
    if r.returncode:
        print("FAIL:", " ".join(map(str, cmd[:14])), "\n", (r.stderr or r.stdout)[-2500:])
        sys.exit(1)
    return r


def probe_dur(p):
    return float(run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p]).stdout)


def lufs(path, ss=None, to=None):
    cmd = ["ffmpeg", "-nostats"] + (["-ss", str(ss)] if ss is not None else []) + (["-to", str(to)] if to is not None else [])
    log = run(cmd + ["-i", path, "-af", "ebur128", "-f", "null", "-"]).stderr
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", log)[-1])


class Video:
    def __init__(self, folder):
        self.root = os.path.abspath(folder)
        self.cfg_path = self.J("motion.json")
        self.cfg = json.load(open(self.cfg_path))
        self.id = str(self.cfg["id"])
        self.pub_rel = f"motion/{self.id}"
        self.pub = os.path.join(TPL, "public", self.pub_rel)
        self.comp = f"MB{re.sub(r'[^A-Za-z0-9]', '', self.id)}"
        for d in ("data", "work", "build/checks", "Raw"):
            os.makedirs(self.J(d), exist_ok=True)
        os.makedirs(self.pub, exist_ok=True)

    def J(self, *p):
        return os.path.join(self.root, *p)

    def save_cfg(self):
        json.dump(self.cfg, open(self.cfg_path, "w"), indent=2, ensure_ascii=False)
        open(self.cfg_path, "a").write("\n")

    @property
    def vo_path(self):
        return self.J(self.cfg["vo"])

    @property
    def tempvoice(self):
        """A TTS stand-in (Raw/vo_temp_<voice>.wav): output is <slug>-V1-TEMPVOICE.mp4 and the tracker is not synced."""
        return os.path.basename(self.cfg.get("vo", "")).lower().startswith("vo_temp")

    @property
    def placeholder(self):
        return "placeholder" in os.path.basename(self.cfg.get("vo", "")).lower()


# ---------------------------------------------------------------- vo
def make_placeholder(v):
    """macOS `say` reads motion.json's spoken text. Stand-in until Manvendra records."""
    aiff = v.J("Raw/vo_placeholder.aiff")
    run(["say", "-v", v.cfg.get("placeholder_voice", "Daniel"), "-r", str(v.cfg.get("placeholder_rate", 200)),
         "-o", aiff, v.cfg["spoken"].replace("\n", " ")])
    run(["ffmpeg", "-y", "-v", "error", "-i", aiff, "-ar", "48000", "-ac", "1", "-c:a", "pcm_s16le", v.J("Raw/vo_placeholder.wav")])
    v.cfg["vo"] = "Raw/vo_placeholder.wav"
    v.save_cfg()


def set_vo(v, path):
    """Any format Manvendra sends (m4a from voice memos is fine). Copied into Raw/ so the folder stays self-contained."""
    src = os.path.abspath(path)
    if not os.path.exists(src):
        sys.exit(f"VO not found: {src}")
    raw = v.J("Raw")
    if os.path.dirname(src) != raw:
        dst = os.path.join(raw, os.path.basename(src))
        shutil.copy2(src, dst)
        src = dst
    v.cfg["vo"] = os.path.relpath(src, v.root)
    v.save_cfg()


def set_face(v, path):
    """splitFace swap-in: Manvendra's talking clip. Copied into Raw/, normalised to CFR 30 fps H.264 for Remotion (phone
    footage is VFR; see reference-av-sync-vfr), and its own audio, cut from the same normalised file so the two
    cannot drift, becomes the VO that whisper re-times every beat on."""
    src = os.path.abspath(path)
    if not os.path.exists(src):
        sys.exit(f"face clip not found: {src}")
    raw = v.J("Raw")
    if os.path.dirname(src) != raw:
        dst = os.path.join(raw, os.path.basename(src))
        shutil.copy2(src, dst)
        src = dst
    st = json.loads(run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height:stream_side_data=rotation",
                         "-of", "json", src]).stdout)["streams"][0]
    w, h = st["width"], st["height"]
    if any(abs(int(sd.get("rotation", 0))) in (90, 270) for sd in st.get("side_data_list", [])):
        w, h = h, w
    if w < h:
        print(f"  WARNING: {os.path.basename(src)} is portrait ({w}x{h}). The person card is landscape; record 16:9.")
    print(f"  face: {os.path.basename(src)} {w}x{h} -> CFR 30 fps -> public/{v.pub_rel}/face.mp4 (a minute or two)")
    norm_mp4 = v.J("work/face_cfr.mp4")
    run(["ffmpeg", "-y", "-v", "error", "-i", src, "-vf", "scale=1920:-2,fps=30", "-fps_mode", "cfr", "-c:v", "libx264", "-crf", "17",
         "-preset", "medium", "-pix_fmt", "yuv420p", "-c:a", "pcm_s16le", "-ar", "48000", "-ac", "1", norm_mp4])
    run(["ffmpeg", "-y", "-v", "error", "-i", norm_mp4, "-an", "-c:v", "copy", "-movflags", "+faststart", f"{v.pub}/face.mp4"])
    vo = v.J("Raw", os.path.splitext(os.path.basename(src))[0] + "_vo.wav")
    run(["ffmpeg", "-y", "-v", "error", "-i", norm_mp4, "-vn", "-c:a", "pcm_s16le", vo])
    v.cfg["face"] = os.path.relpath(src, v.root)
    v.cfg["vo"] = os.path.relpath(vo, v.root)
    v.cfg["layout"] = "splitFace"
    v.save_cfg()


def step_vo(v):
    # Resample only. Manvendra's voice ships unprocessed (house rule); leading/trailing silence is kept so
    # word times stay true to the file he sent.
    run(["ffmpeg", "-y", "-v", "error", "-i", v.vo_path, "-vn", "-ac", "1", "-ar", "48000", "-c:a", "pcm_s16le", f"{v.pub}/voice.wav"])
    run(["ffmpeg", "-y", "-v", "error", "-i", f"{v.pub}/voice.wav", "-ac", "1", "-ar", "16000", v.J("work/vo16k.wav")])
    print(f"  vo: {v.cfg['vo']} -> {probe_dur(f'{v.pub}/voice.wav'):.2f} s")


# ---------------------------------------------------------------- transcribe
def sha(p):
    return hashlib.sha1(open(p, "rb").read()).hexdigest()[:16]


def step_transcribe(v):
    out = v.J("data/words.json")
    h = sha(v.J("work/vo16k.wav"))
    h += "-np"   # cache key carries the prompt mode, so a words.json from the old prompted path re-runs
    if os.path.exists(out) and json.load(open(out)).get("hash") == h:
        print("  transcribe: cached")
        return
    from faster_whisper import WhisperModel
    model = WhisperModel("medium.en", device="cpu", compute_type="int8")
    # NO prompt. The term list as initial_prompt (or hotwords, which faster_whisper also feeds in as a prompt)
    # makes whisper treat the matching audio as already said and drop the whole list (080 temp VO, 30 Nov:
    # 18 and 14 words heard of 55). Unprompted it hears all 55; align() is fuzzy, so "Fitts' Law" still lands.
    segs, _ = model.transcribe(v.J("work/vo16k.wav"), language="en", word_timestamps=True,
                               condition_on_previous_text=False, vad_filter=False)
    words = [{"w": w.word.strip(), "s": round(w.start, 3), "e": round(w.end, 3)} for s in segs for w in s.words]
    json.dump({"hash": h, "vo": v.cfg["vo"], "words": words}, open(out, "w"), indent=1)
    print(f"  transcribe: {len(words)} words, last ends {words[-1]['e']:.2f} s")
    want = len(v.cfg.get("spoken", "").split())
    if want and len(words) < 0.8 * want:
        print(f"  WARNING: heard {len(words)} words, the spoken text has {want}. Check data/words.json before rendering.")


# ---------------------------------------------------------------- align
def norm(s):
    return re.sub(r"[^a-z0-9]", "", s.lower())


def find(words, phrase, cur, reach=14, floor=0.62):
    """Best fuzzy window for `phrase` at or after word `cur`. Returns (i, j_exclusive, score) or None."""
    target = norm(phrase)
    n = len(phrase.split())
    best = None
    for i in range(cur, min(len(words), cur + reach)):
        for L in range(max(1, n - 1), n + 3):
            if i + L > len(words):
                break
            cand = "".join(norm(w["w"]) for w in words[i:i + L])
            sc = difflib.SequenceMatcher(None, target, cand).ratio() - 0.004 * (i - cur)
            if best is None or sc > best[2]:
                best = (i, i + L, sc)
    return best if best and best[2] >= floor else None


def find_k(words, kmap, i0, reach=45):
    """A card's inner beats: each named phrase found at or after the card's anchor word -> absolute seconds.
    Unheard ones are left out, so the card falls back to its own default timing."""
    out = {}
    for name, phrase in (kmap or {}).items():
        hit = find(words, phrase, i0, reach=reach, floor=0.66)
        if hit:
            out[name] = words[hit[0]]["s"]
    return out


def step_align(v):
    words = json.load(open(v.J("data/words.json")))["words"]
    beats, cur, misses = [], 0, []
    for k, b in enumerate(v.cfg["beats"]):
        m = b.get("match", b["term"])
        # a strong match anywhere in the next 40 words first: a short reach can start the window on the
        # previous line's last word when a long line sits between two anchors (084: "status. Then there is my vault")
        hit = find(words, m, cur, reach=40, floor=0.85) or find(words, m, cur) or find(words, m, cur, reach=40, floor=0.72)
        if hit:
            i, j, sc = hit
            beats.append({**b, "n": k + 1, "s": words[i]["s"], "ws": words[i]["s"], "wi": i, "wj": j, "w_end": words[j - 1]["e"], "score": round(sc, 2), "matched": True,
                          "heard": " ".join(w["w"] for w in words[i:j]), "k_abs": find_k(words, b.get("k"), i)})
            cur = j
        else:
            beats.append({**b, "n": k + 1, "s": None, "matched": False})
            misses.append(b["term"])
    cta = v.cfg.get("cta")
    cta_s = None
    if cta:
        hit = find(words, cta["match"], cur, reach=30, floor=0.6)
        cta_s = words[hit[0]]["s"] if hit else None
        v._cta_i = hit[0] if hit else None
        v._cta_k = find_k(words, cta.get("k"), hit[0]) if hit else {}
    last_word = words[-1]["e"]
    # Unheard terms are interpolated between their heard neighbours, so a bad take still renders in order.
    anchors = [(k, b["s"]) for k, b in enumerate(beats) if b["s"] is not None]
    end_anchor = cta_s if cta_s is not None else last_word
    for k, b in enumerate(beats):
        if b["s"] is None:
            lo = max([a for a in anchors if a[0] < k], default=(-1, 0.0))
            hi = min([a for a in anchors if a[0] > k], default=(len(beats), end_anchor))
            b["s"] = round(lo[1] + (hi[1] - lo[1]) * (k - lo[0]) / (hi[0] - lo[0]), 3)
    for k, b in enumerate(beats):
        b["s"] = 0.0 if k == 0 else round(max(0.0, b["s"] - LEAD_IN), 3)
    for k, b in enumerate(beats):
        nxt = beats[k + 1]["s"] if k + 1 < len(beats) else (cta_s - LEAD_IN if cta_s is not None else last_word + 0.4)
        b["e"] = round(nxt, 3)
    total = round(last_word + TAIL, 3)
    for b in beats:
        b["k_rel"] = {n: round(max(0.0, a - b["s"]), 3) for n, a in (b.get("k_abs") or {}).items()}
    cta_rel = {n: round(max(0.0, a - ((cta_s - LEAD_IN) if cta_s is not None else 0)), 3) for n, a in (getattr(v, "_cta_k", {}) or {}).items()}
    tl = {"id": v.id, "vo": v.cfg["vo"], "words_last_end": last_word, "total_s": total,
          "beats": [{k: b[k] for k in ("n", "term", "s", "e", "matched") if k in b} | ({"heard": b["heard"], "score": b["score"]} if b["matched"] else {}) for b in beats],
          "cta": {"s": round((cta_s if cta_s is not None else beats[-1]["e"]) - LEAD_IN, 3), "e": total, "matched": cta_s is not None, "k": cta_rel}}
    for tb, b in zip(tl["beats"], beats):
        if b.get("k_rel") or b.get("k"):
            tb["k"] = b["k_rel"]
            missing = sorted(set(b.get("k") or {}) - set(b["k_rel"]))
            if missing:
                tb["k_missing"] = missing
    json.dump(tl, open(v.J("data/timeline.json"), "w"), indent=1)
    v._beats, v._tl = beats, tl
    for b in tl["beats"]:
        print(f"  {b['n']:>2} {b['s']:6.2f}-{b['e']:6.2f}  {b['term']:<22} {'heard ' + repr(b.get('heard')) if b['matched'] else 'NOT HEARD, interpolated'}")
    print(f"  cta {tl['cta']['s']:.2f}  ({'heard' if tl['cta']['matched'] else 'NOT HEARD'})   total {total:.2f} s + end screen")
    if misses:
        print(f"  WARNING: {len(misses)} term(s) not heard: {misses}")


# ---------------------------------------------------------------- emit
PUNCT = re.compile(r"[.,!?;:]$")


def captions(words, beats, cta_word=None, fix=None, max_words=4, gap=0.6, hold=0.5, use_terms=True, hot=None, cta_from=None):
    """Spoken words -> caption-pill chunks (splitFace). A heard term is shown as motion.json spells it, a chunk
    breaks on punctuation, on a beat edge, on a pause, or at max_words. Hard cuts: a chunk holds to the next one."""
    toks, k = [], 0
    words = [dict(x) for x in words]
    for bad, good in (fix or {}).items():            # multi-word fixes ("tail skill" -> "Tailscale"): the first word
        bw = bad.split()                             # takes the fix, the rest are blanked, so indices stay put
        if len(bw) < 2:
            continue
        for i in range(len(words) - len(bw) + 1):
            if [norm(x["w"]) for x in words[i:i + len(bw)]] == [norm(x) for x in bw]:
                last = words[i + len(bw) - 1]["w"]
                words[i]["w"] = good + (last[-1] if PUNCT.search(last) else "")
                words[i]["e"] = words[i + len(bw) - 1]["e"]
                for x in words[i + 1:i + len(bw)]:
                    x["w"] = ""
    starts = {b["wi"]: b for b in beats if b.get("matched") and use_terms}
    edges = {b["wi"] for b in beats if b.get("matched")}
    while k < len(words):
        b = starts.get(k)
        if b:
            last = words[b["wj"] - 1]["w"]
            toks.append({"w": b["term"] + (last[-1] if PUNCT.search(last) else ""), "s": words[k]["s"], "e": words[b["wj"] - 1]["e"], "n": len(b["term"].split()), "edge": True, "brk": True})
            k = b["wj"]
            continue
        w = words[k]["w"]
        if not w:
            k += 1
            continue
        brk = False
        for bad, good in (fix or {}).items():         # speech-to-text writes pronunciation; motion.json caption_fix
            if " " not in bad and norm(w) == norm(bad):
                w = good + (w[-1] if PUNCT.search(w) else "")
        if cta_word and norm(w) == norm(cta_word) and (cta_from is None or words[k]["s"] >= cta_from - 0.5):   # only the CTA's own "vault"
            w, brk = cta_word + (w[-1] if PUNCT.search(w) else ""), True
        toks.append({"w": w, "s": words[k]["s"], "e": words[k]["e"], "n": 1, "edge": k in edges, "brk": brk})
        k += 1
    chunks, cur = [], []
    for tk in toks:
        if cur and (tk["edge"] or sum(x["n"] for x in cur) + tk["n"] > max_words or PUNCT.search(cur[-1]["w"]) or cur[-1]["brk"] or tk["s"] - cur[-1]["e"] > gap):
            chunks.append(cur)
            cur = []
        cur.append(tk)
    if cur:
        chunks.append(cur)
    out = []
    for i, c in enumerate(chunks):
        nxt = chunks[i + 1][0]["s"] if i + 1 < len(chunks) else None
        e = nxt if nxt is not None and nxt - c[-1]["e"] < 1.0 else c[-1]["e"] + hold
        item = {"t": " ".join(x["w"] for x in c), "s": round(c[0]["s"], 3), "e": round(e, 3)}
        if hot is not None:   # fullCards: per-word times for the word-by-word build, and the one red hero word
            hs = {norm(h) for h in hot}
            item["w"] = [{"w": re.sub(r"^[\"'(]+|[\"'),.!?;:]+$", "", x["w"]), "s": round(x["s"], 3)} for x in c]
            item["hot"] = next((n for n, x in enumerate(c) if norm(x["w"]) in hs), -1)
        out.append(item)
    return out


def step_emit(v):
    if not hasattr(v, "_tl"):
        step_align(v)
    tl, beats = v._tl, v._beats
    words = json.load(open(v.J("data/words.json")))["words"]
    frames = round(tl["total_s"] * FPS) + END
    out = {
        "id": v.id, "comp": v.comp, "slug": v.cfg["slug"], "layout": v.cfg.get("layout", "beforeAfterList"),
        "title": v.cfg["title"], "subtitle": v.cfg.get("subtitle", ""), "dark": bool(v.cfg.get("dark", False)),
        "fps": FPS, "total_s": tl["total_s"], "frames": frames, "end_frames": END,
        "voice": f"{v.pub_rel}/voice.wav", "mix": f"{v.pub_rel}/mix.wav",
        "beats": [{k: b.get(k) for k in ("n", "term", "demo", "line", "before", "after", "s", "e", "matched", "ws", "card")} | {"k": b.get("k_rel") or {}} for b in beats],
        "title_lines": v.cfg.get("title_lines") or [v.cfg["title"]],
        "face": f"{v.pub_rel}/face.mp4" if v.cfg.get("face") and os.path.exists(f"{v.pub}/face.mp4") else None,
        "captions": captions(words, beats, v.cfg.get("cta", {}).get("word"), v.cfg.get("caption_fix"),
                             max_words=v.cfg.get("caption_words", 4), use_terms=v.cfg.get("caption_terms", True), hot=v.cfg.get("caption_hot"),
                             cta_from=tl["cta"]["s"] if tl["cta"].get("matched") else None),
        "cta": {**v.cfg.get("cta", {}), "s": tl["cta"]["s"], "e": tl["cta"]["e"], "k": tl["cta"].get("k", {})},
        "words": words,
    }
    vdir = os.path.join(TPL, "src/MotionBuilder/videos")
    json.dump(out, open(os.path.join(vdir, f"v{v.id}.json"), "w"), indent=1, ensure_ascii=False)
    names = sorted(f[1:-5] for f in os.listdir(vdir) if re.match(r"v.+\.json$", f))
    idx = ["// GENERATED by tools/motion_builder/build.py. Do not edit; edit the video folder's motion.json.",
           "import type { MBVideo } from '../types';"]
    idx += [f"import v{re.sub(r'[^A-Za-z0-9]', '_', n)} from './v{n}.json';" for n in names]
    idx += ["", "export const VIDEOS: MBVideo[] = [" + ", ".join(f"v{re.sub(r'[^A-Za-z0-9]', '_', n)} as unknown as MBVideo" for n in names) + "];", ""]
    open(os.path.join(vdir, "index.ts"), "w").write("\n".join(idx))
    print(f"  emit: src/MotionBuilder/videos/v{v.id}.json, composition {v.comp}, {frames} frames ({frames / FPS:.2f} s)")


# ---------------------------------------------------------------- audio
def step_audio(v):
    tl = json.load(open(v.J("data/timeline.json")))
    last = tl["words_last_end"]
    allt = (round(tl["total_s"] * FPS) + END) / FPS
    sfx = v.cfg.get("sfx") or {}
    hits = []
    if sfx.get("term"):
        hits += [(os.path.join(TPL, "public", sfx["term"]), b["s"] + LEAD_IN * (b["n"] > 1), sfx.get("term_db", -20)) for b in tl["beats"]]
    if sfx.get("cta"):
        hits.append((os.path.join(TPL, "public", sfx["cta"]), tl["cta"]["s"], sfx.get("cta_db", -14)))
    # fullCards accents: "Card.kname" -> sfx file, fired on that inner beat's word
    cards = {b.get("card"): b for b in v.cfg["beats"]}
    for key, f in (sfx.get("k") or {}).items():
        card, kn = key.split(".", 1)
        if card == (v.cfg.get("cta") or {}).get("card"):
            rel = tl["cta"].get("k", {}).get(kn)
            base = tl["cta"]["s"]
        else:
            tb = next((x for x, b in zip(tl["beats"], v.cfg["beats"]) if b.get("card") == card), None)
            rel = (tb or {}).get("k", {}).get(kn)
            base = (tb or {}).get("s", 0)
        if rel is not None and card in cards | {(v.cfg.get("cta") or {}).get("card"): 1}:
            hits.append((os.path.join(TPL, "public", f), base + rel, sfx.get("k_db", -22)))
    hits = [h for h in hits if os.path.exists(h[0])]
    # voice_comp (optional, AI voices only): one compressor on the VO before the mix, so a TTS read with an 18 dB
    # peak-to-loudness ratio reaches -14 LUFS without a limiter doing the work. The bed gap is measured against it.
    vin = f"{v.pub}/voice.wav"
    if v.cfg.get("voice_comp"):
        vin = v.J("work/voice_proc.wav")
        run(["ffmpeg", "-y", "-v", "error", "-i", f"{v.pub}/voice.wav", "-af", v.cfg["voice_comp"], "-ar", "48000", "-ac", "1", "-c:a", "pcm_s16le", vin])

    def build(bed_db, end_db=-5, voice_on=True, path=None):
        a, b = last, last + 0.3
        lo, hi = 10 ** (bed_db / 20), 10 ** (end_db / 20)
        gain = f"if(lt(t,{a}),{lo:.4f},if(lt(t,{b}),{lo:.4f}+({hi:.4f}-{lo:.4f})*(t-{a})/{b - a},{hi:.4f}))"
        ins = ["-i", vin, "-i", BED]
        fc = (f"[1:a]aresample=48000,atrim=0:{allt},asetpts=N/SR/TB,afade=t=in:d=0.3,volume='{gain}':eval=frame[bed0];"
              f"[0:a]aresample=48000,apad=whole_dur={allt},asplit[v][sc];"
              f"[bed0][sc]sidechaincompress=threshold=0.05:ratio=2.5:attack=60:release=450:makeup=1:knee=4[bed1];"
              f"[bed1]afade=t=out:st={allt - 2.5}:d=2.5[bed];")
        mixin = ["[vv]", "[bed]"]
        fc += "[v]volume=1[vv];" if voice_on else "[v]volume=0[vv];"
        for k, (p, t, db) in enumerate(hits if voice_on else []):
            ins += ["-i", p]
            fc += f"[{k + 2}:a]aresample=48000,aformat=channel_layouts=mono,volume={db}dB,adelay={round(t * 1000)}:all=1[s{k}];"
            mixin.append(f"[s{k}]")
        fc += f"{''.join(mixin)}amix=inputs={len(mixin)}:normalize=0:duration=first,atrim=0:{allt},volume=-1dB[m]"
        run(["ffmpeg", "-y", "-v", "error", *ins, "-filter_complex", fc, "-map", "[m]", "-ar", "48000", "-ac", "1", "-c:a", "pcm_s16le", path])

    db = -5.4
    want_gap = v.cfg.get("bed_gap_lu", 10)
    for _ in range(4):
        build(db, path=f"{v.pub}/mix.wav")
        build(db, voice_on=False, path=v.J("work/bed_only.wav"))
        vo, bd = lufs(vin), lufs(v.J("work/bed_only.wav"), 0, last)
        gap = vo - bd
        print(f"  pre-gain {db:+.1f} dB: voice {vo:.1f}, bed under speech {bd:.1f} = {gap:.1f} LU under")
        if abs(gap - want_gap) <= 0.3:
            break
        db = round(db + (gap - want_gap), 1)
    tgt = v.cfg.get("mix_target_lufs")
    if tgt is not None:
        # Master loudness only: one static gain on the finished mix (the voice itself stays unprocessed), with a
        # true-peak limiter at -1 dBFS in case a quiet phone read needs a big lift.
        # limit_db (default -1): the limiter ceiling. 124 uses -2 so the AAC file's true peak stays at or under -1.5 dBTP.
        lim = 10 ** (v.cfg.get("limit_db", -1.0) / 20)
        tmp = v.J("work/mix_pre.wav")
        shutil.copy2(f"{v.pub}/mix.wav", tmp)
        g = round(tgt - lufs(tmp), 2)
        for _ in range(6):   # the limiter eats a little loudness; re-aim until within 0.2 LU
            run(["ffmpeg", "-y", "-v", "error", "-i", tmp, "-af", f"volume={g}dB,alimiter=limit={lim:.4f}:attack=5:release=60:level=disabled",
                 "-ar", "48000", "-ac", "1", "-c:a", "pcm_s16le", f"{v.pub}/mix.wav"])
            got = lufs(f"{v.pub}/mix.wav")
            if abs(got - tgt) <= 0.2:
                break
            g = round(g + 1.4 * (tgt - got), 2)   # overshoot the step: the limiter takes back ~30% of any lift
        print(f"  master: {g:+.2f} dB to {tgt} LUFS (limiter {v.cfg.get('limit_db', -1.0)} dBFS)")
    peak = re.findall(r"Peak:\s+(-?[\d.]+)", run(["ffmpeg", "-nostats", "-i", f"{v.pub}/mix.wav", "-af", "ebur128=peak=sample", "-f", "null", "-"]).stderr)[-1]
    rep = {"music": "bg-music.mp3", "voice_lufs": vo, "bed_under_speech_lufs": bd, "gap_lu": round(gap, 1), "pre_gain_db": db,
           "mix_lufs": lufs(f"{v.pub}/mix.wav"), "peak_dbfs": float(peak), "sfx_hits": len(hits), "last_word_s": last, "total_s": round(allt, 3)}
    json.dump(rep, open(v.J("data/audio.json"), "w"), indent=1)
    print(f"  audio: {rep}")


# ---------------------------------------------------------------- render + mux
def out_name(v, override=None):
    if override:
        return v.J(override)
    slug = v.cfg["slug"]
    if v.placeholder:
        return v.J(f"{slug}-PLACEHOLDER.mp4")
    if v.tempvoice:
        return v.J(f"{slug}-V1-TEMPVOICE.mp4")
    n = 1
    while os.path.exists(v.J(f"{slug}-V{n}.mp4")):
        n += 1
    return v.J(f"{slug}-V{n}.mp4")


def step_render(v):
    out = v.J("work/render.mp4")
    print(f"  render {v.comp} -> work/render.mp4 (a few minutes)")
    props = ["--props", json.dumps({"dark": True})] if v.cfg.get("dark") else []   # 121/123 dark house style (src/theme.ts)
    run(["npx", "remotion", "render", v.comp, out, "--muted", "--crf", "16", "--log", "error", *props], cwd=TPL)
    print(f"  render: {probe_dur(out):.2f} s")


def step_mux(v, override=None):
    tl = json.load(open(v.J("data/timeline.json")))
    frames = round(tl["total_s"] * FPS) + END
    out = out_name(v, override)
    run(["ffmpeg", "-y", "-v", "error", "-i", v.J("work/render.mp4"), "-i", f"{v.pub}/mix.wav", "-map", "0:v", "-map", "1:a",
         "-c:v", "copy", "-af", "apad", "-c:a", "aac", "-b:a", "320k", "-ar", "48000",
         "-t", f"{frames / FPS:.6f}", "-movflags", "+faststart", out])
    v._out = out
    print(f"  mux: {out} ({frames} frames)")
    if NO_SYNC or v.tempvoice:
        print("  tracker sync skipped (" + ("--no-sync" if NO_SYNC else "stand-in voice") + ")")
        return
    subprocess.run([PY313, os.path.join(PROJ, "tools/tracker/tracker.py"), "sync"], check=False, capture_output=True)


def step_verify(v, override=None):
    out = getattr(v, "_out", None) or out_name(v, override)
    if v.placeholder or v.tempvoice or override:
        pass
    elif not os.path.exists(out):   # out_name gives the NEXT free V<n>; verify the last one written
        n = int(re.search(r"-V(\d+)\.mp4$", out).group(1)) - 1
        out = v.J(f"{v.cfg['slug']}-V{n}.mp4")
    info = json.loads(run(["ffprobe", "-v", "error", "-show_entries", "stream=codec_type,width,height,r_frame_rate:format=duration", "-of", "json", out]).stdout)
    vs = [s for s in info["streams"] if s["codec_type"] == "video"][0]
    dur = float(info["format"]["duration"])
    chk = v.J("build/checks")
    run(["ffmpeg", "-y", "-v", "error", "-i", out, "-frames:v", "1", f"{chk}/frame0.png"])
    run(["ffmpeg", "-y", "-v", "error", "-sseof", "-0.5", "-i", out, "-frames:v", "1", f"{chk}/last.png"])
    tl = json.load(open(v.J("data/timeline.json")))
    mids = [(b["s"] + b["e"]) / 2 for b in tl["beats"]] + [tl["cta"]["s"] + 0.8]
    for f in os.listdir(chk):
        if f.startswith("beat") and f.endswith(".png"):
            os.remove(os.path.join(chk, f))
    for k, t in enumerate(mids):
        run(["ffmpeg", "-y", "-v", "error", "-ss", f"{t:.3f}", "-i", out, "-frames:v", "1", "-vf", "scale=360:640", f"{chk}/beat{k + 1:02d}.png"])
    run(["ffmpeg", "-y", "-v", "error", "-pattern_type", "glob", "-i", f"{chk}/beat*.png", "-vf", "tile=5x4", "-frames:v", "1", f"{chk}/contact.png"])
    a = json.load(open(v.J("data/audio.json")))
    print(f"  verify: {vs['width']}x{vs['height']} @ {vs['r_frame_rate']}, {dur:.2f} s, music {a['music']} gap {a['gap_lu']} LU")
    print(f"  checks: {chk}/frame0.png, last.png, contact.png")
    if (vs["width"], vs["height"]) != (1080, 1920):
        sys.exit("verify: wrong size")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("folder")
    ap.add_argument("--vo", help="voiceover file (any format); becomes motion.json's vo")
    ap.add_argument("--face", help="splitFace: Manvendra's landscape talking clip; its audio is the VO, its video fills the person card")
    ap.add_argument("--placeholder", action="store_true", help="generate a macOS `say` VO from motion.json's spoken text")
    ap.add_argument("--only", help="comma list of steps: " + ",".join(STEPS))
    ap.add_argument("--no-render", action="store_true", help="stop after audio (re-time + Studio preview only)")
    ap.add_argument("--out", help="output filename inside the folder (default <slug>-V<n>.mp4)")
    ap.add_argument("--no-sync", action="store_true", help="do not run the video tracker sync after mux")
    a = ap.parse_args()
    global NO_SYNC
    NO_SYNC = a.no_sync
    v = Video(a.folder)
    if a.placeholder:
        make_placeholder(v)
    if a.vo:
        set_vo(v, a.vo)
    if a.face:
        set_face(v, a.face)
    steps = a.only.split(",") if a.only else STEPS[:5] if a.no_render else STEPS
    for s in steps:
        print(f"[{s}]")
        fn = globals()[f"step_{s}"]
        fn(v, a.out) if s in ("mux", "verify") else fn(v)


if __name__ == "__main__":
    main()
