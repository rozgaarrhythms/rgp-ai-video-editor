#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Type 4 step 2: a scratch voice track, so the edit is cut to real durations.

macOS `say` reads each beat to its own AIFF. ffprobe measures it. That gives an
exact per-beat length with no guessing at words-per-minute, and it costs nothing
and sends nothing off the machine.

The scratch track is a timing rig, never a deliverable. When Manvendra records the
real read, tools/type4/retime.py measures that instead and the same beats.json
is rewritten, so the composition re-cuts itself.

    python3 tools/type4/scratch_vo.py beats.json --voice Aman --rate 180
"""
import argparse, json, os, subprocess, sys

# `say` reads these as literal characters or mangles them.
SPEAKABLE = {
    "166,700": "one hundred sixty six thousand seven hundred",
    "124 million": "one hundred twenty four million",
    "160 trillion": "one hundred sixty trillion",
    "139,000": "one hundred thirty nine thousand",
    "44 person-years": "forty four person years",
    "three-dimensional": "three dimensional",
    "fruit-fly": "fruit fly",
    "nervous-system": "nervous system",
    "physics-based": "physics based",
    "lower-level": "lower level",
    "task-specific": "task specific",
    "teacher-forced": "teacher forced",
    "“": "", "”": "", "’": "'",
}


def speakable(text):
    for k, v in SPEAKABLE.items():
        text = text.replace(k, v)
    return text


def dur(path):
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration",
         "-of", "default=nw=1:nk=1", path],
        capture_output=True, text=True).stdout.strip()
    return float(out)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("beats")
    ap.add_argument("--voice", default="Aman")
    ap.add_argument("--rate", type=int, default=180, help="words per minute")
    ap.add_argument("--outdir", default="scratch")
    ap.add_argument("--gap", type=float, default=0.22, help="seconds of air after each beat")
    a = ap.parse_args()

    data = json.load(open(a.beats))
    os.makedirs(a.outdir, exist_ok=True)

    t = 0.0
    parts = []
    for b in data["beats"]:
        aiff = os.path.join(a.outdir, b["id"] + ".aiff")
        wav = os.path.join(a.outdir, b["id"] + ".wav")
        subprocess.run(["say", "-v", a.voice, "-r", str(a.rate),
                        "-o", aiff, speakable(b["vo"])], check=True)
        subprocess.run(["ffmpeg", "-v", "error", "-i", aiff, "-ar", "48000",
                        "-ac", "1", wav, "-y"], check=True)
        os.remove(aiff)

        d = dur(wav)
        b["start"] = round(t, 3)
        b["dur"] = round(d, 3)
        b["end"] = round(t + d, 3)
        b["vo_file"] = wav
        t += d + a.gap
        parts.append(wav)

    data["total"] = round(t, 3)
    data["timing_source"] = "scratch (macOS say, %s @ %dwpm)" % (a.voice, a.rate)

    # one continuous scratch bed, so the Remotion preview has something to play
    lst = os.path.join(a.outdir, "concat.txt")
    with open(lst, "w") as f:
        for p in parts:
            f.write("file '%s'\n" % os.path.abspath(p))
            f.write("outpoint %.3f\n" % (dur(p) + a.gap))
    bed = os.path.join(a.outdir, "scratch-vo.wav")
    subprocess.run(["ffmpeg", "-v", "error", "-f", "concat", "-safe", "0",
                    "-i", lst, "-ar", "48000", "-ac", "1", bed, "-y"], check=True)

    json.dump(data, open(a.beats, "w"), indent=1)
    m, s = divmod(t, 60)
    print("scratch VO  %s" % bed)
    print("total       %d:%04.1f  across %d beats" % (m, s, len(data["beats"])))
    print("longest     %s" % max(data["beats"], key=lambda b: b["dur"])["id"])
    for b in data["beats"][:4]:
        print("   %-30s %6.2fs  @%7.2f" % (b["id"], b["dur"], b["start"]))


if __name__ == "__main__":
    main()
