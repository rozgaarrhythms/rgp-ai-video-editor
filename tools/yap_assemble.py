#!/usr/bin/env python3
"""Assemble a YAP stage video from raw takes.

The only operation on the footage is removing the parts where nobody is
talking, per the YAP edit spec. No transitions, no dissolves, no room-tone
fill, the abrupt joins are the format.

Input:  an EDL of (take, start, end) segments chosen by hand from the
        transcripts, plus the source folder.
Output: one continuous 9:16 stage video with dead air gone, and a report of
        every cut it made.

Usage: yap_assemble.py <edl.json> <out.mp4>
"""
import json
import os
import re
import subprocess
import sys
import tempfile

# Spec values. Changing these changes the format, not just this video.
SILENCE_DB = -32
MIN_SILENCE = 0.220
BREATH_PAD = 0.060
PAUSE_HOLD = 0.400          # scripted beats are trimmed to this, not removed

# Sources are cut from build/norm/, which is already 1080x1920 at true CFR 30
# with audio resampled to match. That normalisation is what keeps lip sync:
# the raw takes range from 22 to 30 fps and start their video stream 43ms after
# their audio, so seeking into them directly drifts a little on every cut and
# the error accumulates across the whole assembly.
#
# Audio is passed through untouched. The spec allows levelling and nothing more,
# and FFT denoise audibly dulls the voice.


def run(cmd, **kw):
    return subprocess.run(cmd, capture_output=True, text=True, **kw)


def detect_silence(wav, start, end):
    """Silence windows inside [start, end], in absolute file time."""
    out = run([
        "ffmpeg", "-v", "info", "-ss", f"{start}", "-to", f"{end}", "-i", wav,
        "-af", f"silencedetect=noise={SILENCE_DB}dB:d={MIN_SILENCE}",
        "-f", "null", "-",
    ]).stderr
    starts = [float(m) for m in re.findall(r"silence_start: (-?[\d.]+)", out)]
    ends = [float(m) for m in re.findall(r"silence_end: (-?[\d.]+)", out)]
    windows = []
    for i, s in enumerate(starts):
        e = ends[i] if i < len(ends) else end - start
        windows.append((start + max(0.0, s), start + e))
    return windows


def keep_ranges(wav, start, end, holds):
    """Split [start,end] on silence, keeping a breath either side of each join.

    `holds` are timestamps the script marks as intentional beats; those are
    shortened to PAUSE_HOLD rather than closed up.
    """
    out, cursor = [], start
    for s, e in detect_silence(wav, start, end):
        s, e = max(s, start), min(e, end)
        if e - s < MIN_SILENCE:
            continue
        held = any(s - 0.35 <= h <= e + 0.35 for h in holds)
        seg_end = min(end, s + BREATH_PAD + (PAUSE_HOLD if held else 0.0))
        if seg_end - cursor > 0.05:
            out.append((cursor, seg_end))
        cursor = max(cursor, e - BREATH_PAD)
    if end - cursor > 0.05:
        out.append((cursor, end))
    return out


def main():
    edl = json.load(open(sys.argv[1]))
    out_path = sys.argv[2]
    src_dir = edl["source"]        # normalised takes, CFR 30
    audio_dir = edl["audio"]       # wavs used only for silence detection

    tmp = tempfile.mkdtemp(prefix="yap_")
    parts, report, total = [], [], 0.0

    for i, seg in enumerate(edl["segments"]):
        take = seg["take"]
        wav = os.path.join(audio_dir, f"{take}.wav")
        mp4 = os.path.join(src_dir, f"{take}.mp4")
        holds = seg.get("holds", [])
        ranges = keep_ranges(wav, seg["start"], seg["end"], holds)
        raw = seg["end"] - seg["start"]
        kept = sum(b - a for a, b in ranges)
        report.append(f"{i:02d} {take[-8:]}  {raw:5.2f}s -> {kept:5.2f}s  "
                      f"({len(ranges)} piece{'s' if len(ranges) != 1 else ''})  {seg.get('note','')}")
        total += kept

        for j, (a, b) in enumerate(ranges):
            # snap to the 30 fps grid: an off-grid cut rounds the video to whole frames but not the audio,
            # and over many pieces the audio runs long (077: +45 ms over 27 pieces before this)
            a, b = round(a * 30) / 30, round(b * 30) / 30
            if b - a < 1 / 30:
                continue
            part = os.path.join(tmp, f"p{i:03d}_{j:02d}.mp4")
            r = run([
                "ffmpeg", "-y", "-v", "error",
                # Accurate seek on a CFR source: decode from the preceding
                # keyframe and discard, so audio and video start on the same
                # instant rather than the nearest keyframe.
                "-accurate_seek", "-ss", f"{a:.3f}", "-to", f"{b:.3f}", "-i", mp4,
                "-c:v", "libx264", "-crf", "16", "-preset", "medium",
                "-pix_fmt", "yuv420p",
                "-c:a", "aac", "-b:a", "256k", "-ar", "48000", "-ac", "2",
                "-fps_mode", "cfr", "-r", "30",
                "-video_track_timescale", "30000",
                part,
            ])
            if r.returncode != 0:
                print(f"  ! failed {take} {a:.2f}-{b:.2f}: {r.stderr[-200:]}")
                continue
            parts.append(part)

    listfile = os.path.join(tmp, "list.txt")
    with open(listfile, "w") as f:
        for p in parts:
            f.write(f"file '{p}'\n")

    run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0",
         "-i", listfile, "-c", "copy", out_path])

    print("\n".join(report))
    print(f"\n{len(parts)} pieces, {total:.1f}s of speech -> {out_path}")
    dur = run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
               "-of", "csv=p=0", out_path]).stdout.strip()
    print(f"actual runtime: {dur}s")


if __name__ == "__main__":
    main()
