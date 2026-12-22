#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Type 4 step 5: re-cut the film against Manvendra's real read.

The scratch voice was only ever a ruler. Once there is a real recording, this
measures that instead and rewrites the same beats.json, so every visual re-flows
to the actual delivery. Nothing is hand-adjusted and nothing drifts.

Whisper runs locally with word-level timestamps. The script is already known, so
this is alignment, not transcription: each beat's words are walked against the
recognised word stream in order, and a beat starts at its first matched word and
ends at its last. Mishearings do not matter as long as most words in a beat
land, which is why the matcher tolerates gaps.

    python3 tools/type4/retime.py --vo "Raw Talking head/006-vo.wav"
    python3 tools/type4/emit.py          # then re-emit, then re-render

Add --model small.en for a better alignment on a noisy take. tiny is faster and
is usually enough for a clean studio read.
"""
import argparse, json, os, re, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
BEATS = os.path.join(HERE, "beats.json")


def norm(w):
    return re.sub(r"[^a-z0-9]", "", w.lower())


def transcribe(path, model, lang="en"):
    out = tempfile.mkdtemp(prefix="t4-whisper-")
    print("transcribing with whisper %s, this takes a while on a long read" % model)
    subprocess.run(
        ["whisper", path, "--model", model, "--language", lang,
         "--word_timestamps", "True", "--output_format", "json",
         "--output_dir", out, "--verbose", "False"],
        check=True)
    base = os.path.splitext(os.path.basename(path))[0]
    j = json.load(open(os.path.join(out, base + ".json")))
    words = []
    for seg in j["segments"]:
        for w in seg.get("words", []):
            n = norm(w["word"])
            if n:
                words.append((n, float(w["start"]), float(w["end"])))
    return words


def align(beats, words):
    """Walk the beats through the word stream in order. Greedy, forward only."""
    i = 0
    unmatched = []
    for b in beats:
        target = [norm(w) for w in b["vo"].split() if norm(w)]
        first = last = None
        hits = 0
        j = i
        # allow the stream to run ahead of a missed word, never behind
        for t in target:
            k = j
            limit = min(len(words), j + 12)
            while k < limit and words[k][0] != t:
                k += 1
            if k < limit:
                if first is None:
                    first = words[k][1]
                last = words[k][2]
                hits += 1
                j = k + 1
        if first is None or hits < max(2, len(target) * 0.35):
            unmatched.append(b["id"])
            continue
        b["start"] = round(first, 3)
        b["end"] = round(last, 3)
        b["dur"] = round(last - first, 3)
        i = j
    return unmatched


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--vo", required=True, help="the full voiceover, one continuous read")
    ap.add_argument("--model", default="small.en", choices=["tiny", "tiny.en", "small.en", "small"])
    ap.add_argument("--beats", default=BEATS)
    a = ap.parse_args()

    if not os.path.exists(a.vo):
        sys.exit("no such file: %s" % a.vo)

    data = json.load(open(a.beats))
    words = transcribe(a.vo, a.model)
    print("%d words recognised" % len(words))

    missed = align(data["beats"], words)
    data["timing_source"] = "real read (%s, whisper %s)" % (os.path.basename(a.vo), a.model)
    data["total"] = round(max(b["end"] for b in data["beats"]), 3)

    json.dump(data, open(a.beats, "w"), indent=1)

    m, s = divmod(data["total"], 60)
    print("\nre-timed to %d:%04.1f" % (m, s))
    if missed:
        print("\n%d beat(s) could not be matched and kept their previous timing:" % len(missed))
        for x in missed:
            print("   %s" % x)
        print("\nUsually this means the line was reworded on the day. Either update the\n"
              "script and re-run parse_script.py, or set start/dur by hand in beats.json.")
    else:
        print("every beat matched")
    print("\nnext:  python3 tools/type4/emit.py")


if __name__ == "__main__":
    main()
