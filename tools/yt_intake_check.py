#!/usr/bin/env python3
"""YouTube long-form intake check: what is in YT Videos/_INBOX, how long, and what is missing.

    python3 tools/yt_intake_check.py            # the default inbox
    python3 tools/yt_intake_check.py <folder>   # any folder with raw/ screen/ notes/
    python3 tools/yt_intake_check.py --strict   # exit 1 if anything is missing (for gating)

Spec: Knowledge/video-type-youtube-longform.md. A report, so it exits 0 even on an empty inbox;
with --strict it exits 1 while anything is missing. Exit 2 = the inbox folder itself is not there.
"""
import json, os, re, subprocess, sys

PROJ = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
ARGS = [a for a in sys.argv[1:] if not a.startswith("--")]
STRICT = "--strict" in sys.argv[1:]
INBOX = os.path.abspath(ARGS[0]) if ARGS else os.path.join(PROJ, "YT Videos", "_INBOX")
VIDEO = {".mov", ".mp4", ".m4v", ".mkv"}
AUDIO = {".m4a", ".mp3", ".wav", ".aac", ".caf"}
TEXT = {".txt", ".md"}
NAME = {
    "raw": re.compile(r"^\d{4}-\d{2}-\d{2}-[a-z0-9-]+-A-cam(-\d{2})?\.\w+$"),
    "screen": re.compile(r"^\d{4}-\d{2}-\d{2}-[a-z0-9-]+-screen-\d{2}\.\w+$"),
}


def probe(path):
    try:
        out = subprocess.run(
            ["ffprobe", "-v", "error", "-count_packets", "-select_streams", "v:0",
             "-show_entries", "stream=width,height,r_frame_rate,nb_read_packets:format=duration",
             "-of", "json", path], capture_output=True, text=True, timeout=300).stdout
        d = json.loads(out or "{}")
    except (OSError, subprocess.TimeoutExpired, json.JSONDecodeError):
        return {}
    dur = float(d.get("format", {}).get("duration") or 0)
    s = (d.get("streams") or [{}])[0]
    info = {"dur": dur}
    if s.get("width"):
        n = int(s.get("nb_read_packets") or 0)
        num, _, den = (s.get("r_frame_rate") or "0/1").partition("/")
        nominal = float(num) / float(den or 1) if float(den or 1) else 0
        real = n / dur if dur else 0
        info.update(w=s["width"], h=s["height"], fps=real,
                    vfr=bool(real and nominal and abs(real - nominal) > 0.5))
    return info


def clock(sec):
    sec = int(round(sec))
    return f"{sec // 3600}:{sec // 60 % 60:02d}:{sec % 60:02d}" if sec >= 3600 else f"{sec // 60}:{sec % 60:02d}"


def files(sub):
    d = os.path.join(INBOX, sub)
    if not os.path.isdir(d):
        return None
    return sorted(f for f in os.listdir(d) if not f.startswith(".") and os.path.isfile(os.path.join(d, f)))


def main():
    print(f"Inbox: {INBOX}\n")
    if not os.path.isdir(INBOX):
        print("MISSING  the inbox folder itself. Create it with raw/ screen/ notes/ (see its README.md)")
        return 2
    missing, warn, total = [], [], {}
    for sub in ("raw", "screen", "notes"):
        got = files(sub)
        if got is None:
            missing.append(f"{sub}/ folder does not exist")
            continue
        print(f"{sub}/  ({len(got)} file{'s' * (len(got) != 1)})")
        total[sub] = 0.0
        for f in got:
            ext = os.path.splitext(f)[1].lower()
            path = os.path.join(INBOX, sub, f)
            line = f"  {f}"
            if ext in VIDEO | AUDIO:
                i = probe(path)
                total[sub] += i.get("dur", 0)
                line += f"  {clock(i.get('dur', 0))}"
                if "w" in i:
                    line += f"  {i['w']}x{i['h']}  {i['fps']:.2f} fps"
                    if i.get("vfr"):
                        line += "  VFR"
                        warn.append(f"{sub}/{f} is variable frame rate: normalise to 30 fps CFR before cutting")
                if not i:
                    warn.append(f"{sub}/{f}: ffprobe could not read it")
            elif ext not in TEXT:
                warn.append(f"{sub}/{f}: unexpected file type {ext or '(none)'}")
            if sub in NAME and ext in VIDEO and not NAME[sub].match(f):
                warn.append(f"{sub}/{f}: name should look like "
                            + ("<date>-<topic>-A-cam.mov" if sub == "raw" else "<date>-<topic>-screen-01.mov"))
            if sub in ("raw", "screen") and ext not in VIDEO:
                warn.append(f"{sub}/{f}: not a video")
            print(line)
        if got and sub != "notes":
            print(f"  total {clock(total[sub])}")
        print()

    raw = [f for f in files("raw") or [] if os.path.splitext(f)[1].lower() in VIDEO]
    scr = [f for f in files("screen") or [] if os.path.splitext(f)[1].lower() in VIDEO]
    notes = [f for f in files("notes") or [] if os.path.splitext(f)[1].lower() in TEXT | AUDIO]
    if files("raw") is not None and not raw:
        missing.append("raw/: no camera take (A-cam)")
    if files("screen") is not None and not scr:
        missing.append("screen/: no screen recording of the board walk")
    if files("notes") is not None and not notes:
        missing.append("notes/: no voice note or text with the topic")
    if raw and scr and total.get("raw") and abs(total["raw"] - total.get("screen", 0)) > 60:
        warn.append(f"camera {clock(total['raw'])} vs screen {clock(total['screen'])}: "
                    "more than a minute apart, check nothing is missing before syncing")
    topics = {m.group(1) for f in raw + scr
              for m in [re.match(r"^\d{4}-\d{2}-\d{2}-([a-z0-9-]+?)-(?:A-cam|screen)", f)] if m}
    if len(topics) > 1:
        warn.append(f"more than one topic in the inbox: {', '.join(sorted(topics))}. One video at a time")

    for w in warn:
        print(f"WARN     {w}")
    for m in missing:
        print(f"MISSING  {m}")
    if not raw and not scr and not notes:
        print("EMPTY    nothing dropped yet. See YT Videos/_INBOX/README.md for what goes where")
    if not missing:
        print("READY    everything needed is here. Next: move it to Main Files- RR/<NNN>-<topic>/Raw/ "
              "and follow Knowledge/video-type-youtube-longform.md")
    return 1 if (missing and STRICT) else 0


if __name__ == "__main__":
    sys.exit(main())
