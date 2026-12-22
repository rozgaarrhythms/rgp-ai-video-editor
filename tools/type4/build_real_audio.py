#!/usr/bin/env python3
"""Build the production Type 4 timeline from Manvendra's real recordings.

The continuous M4A is the default narration source. Beats recorded on camera
use the camera track instead, so the visible lips and the audible voice always
come from the same take. Every source range is extracted independently with a
30 ms fade, pitch-preserving tempo correction, and then losslessly concatenated
before a single final loudness pass.

Whisper JSON is cached under the production edit directory. This script never
transcribes; it only aligns the known script to those immutable transcripts.
"""

from __future__ import annotations

import argparse
import difflib
import json
import re
import shutil
import subprocess
import wave
from pathlib import Path


ROOT = Path(__file__).resolve().parents[2]
PROD = ROOT / "Main Files- RR" / "006- Fruit Fly Brain"
PUBLIC = ROOT / "Reels" / "rr-reel-template" / "public" / "type4" / "006"
DEFAULT_BEATS = ROOT / "tools" / "type4" / "beats.json"
DEFAULT_FULL = PROD / "Raw Talking head" / "Full script Audio.m4a"
DEFAULT_TALK = PROD / "Raw Talking head" / "talking head.mp4"
DEFAULT_FULL_JSON = PROD / "edit" / "transcripts" / "Full script Audio.json"
DEFAULT_TALK_JSON = PROD / "edit" / "transcripts" / "talking head.json"

FULL_SPEED = 1.08
TALK_SPEED = 1.04
EDGE_IN = 0.06
EDGE_OUT = 0.09

# These source ranges were verified against the word-level camera transcript.
# s1-04 deliberately remains a document visually, but uses the contiguous
# camera audio after s1-03 for a natural L-cut.
CAMERA_RANGES = {
    "s1-social-cut-cold-03": [(0.00, 4.04)],
    "s1-social-cut-cold-04": [(4.46, 6.54)],
    "s1-social-cut-cold-09": [(6.94, 11.70)],
    "s2-what-scientists-actually-01": [(12.32, 15.00)],
    "s4-what-viral-demos-07": [(15.60, 24.94)],
    "s5-why-this-still-01": [(25.62, 28.88)],
    "s5-why-this-still-02": [(28.88, 46.34)],
    "s5-why-this-still-04": [(46.82, 52.60)],
    "s5-why-this-still-05": [(53.12, 64.70)],
    "s6-verdict-comment-prompt-01": [(64.96, 65.88)],
    "s6-verdict-comment-prompt-02": [(66.32, 69.84)],
    "s6-verdict-comment-prompt-03": [(70.06, 76.46)],
    "s6-verdict-comment-prompt-04": [(76.90, 81.60)],
    "s6-verdict-comment-prompt-05": [(81.94, 84.98)],
    "s6-verdict-comment-prompt-06": [(90.76, 99.18)],
    # The sign-off is an ad-lib: it is not in the written script and it is the
    # warmest thing in the recording, so the script was amended to match the
    # take rather than the take trimmed to match the script.
    "s6-verdict-comment-prompt-07": [(99.46, 103.62)],
}

# Non-contiguous edits remove the repeated Minecraft take and the stray article
# before "uploading a person". Two corrected restarts are pinned explicitly.
FULL_RANGES = {
    "s2-what-scientists-actually-05": [(110.24, 121.66)],
    "s2-what-scientists-actually-06": [(128.04, 144.66)],
    "s4-what-viral-demos-03": [
        (250.08, 250.28),
        (250.76, 262.86),
        (274.34, 286.42),
    ],
    "s5-why-this-still-06": [(387.22, 389.45), (389.69, 390.50)],
}

# This sentence is absent from both real recordings. Keeping the scratch voice
# for one isolated line would create an obvious synthetic voice discontinuity.
OMIT = {
    "s2-what-scientists-actually-04":
        "Not present in either real recording; omitted instead of mixing in scratch TTS."
}


def norm(token: str) -> str:
    return re.sub(r"[^a-z0-9]", "", token.lower())


def whisper_words(path: Path) -> list[dict]:
    data = json.loads(path.read_text(encoding="utf-8"))
    words: list[dict] = []
    for segment in data.get("segments", []):
        for word in segment.get("words", []):
            token = norm(word.get("word", ""))
            if token:
                words.append({
                    "token": token,
                    "raw": word.get("word", "").strip(),
                    "start": float(word["start"]),
                    "end": float(word["end"]),
                })
    return words


def align(beats: list[dict], spoken: list[dict]) -> dict[str, dict]:
    canonical: list[str] = []
    spans: list[tuple[int, int]] = []
    for beat in beats:
        start = len(canonical)
        canonical.extend(norm(word) for word in beat["vo"].split() if norm(word))
        spans.append((start, len(canonical)))

    matcher = difflib.SequenceMatcher(
        None, canonical, [word["token"] for word in spoken], autojunk=False
    )
    mapping: dict[int, int] = {}
    for block in matcher.get_matching_blocks():
        for offset in range(block.size):
            mapping[block.a + offset] = block.b + offset

    result: dict[str, dict] = {}
    for beat, (start, end) in zip(beats, spans):
        indices = [mapping[i] for i in range(start, end) if i in mapping]
        coverage = len(indices) / max(1, end - start)
        if not indices:
            result[beat["id"]] = {"coverage": coverage, "ranges": []}
            continue

        lo, hi = min(indices), max(indices)
        target = canonical[start:end]
        # Recover lightly misheard edge words such as Developer/Developers.
        if target:
            candidates = range(max(0, lo - 5), min(len(spoken), lo + 2))
            fuzzy = max(candidates, key=lambda i: difflib.SequenceMatcher(
                None, target[0], spoken[i]["token"]
            ).ratio())
            if difflib.SequenceMatcher(None, target[0], spoken[fuzzy]["token"]).ratio() >= 0.72:
                lo = min(lo, fuzzy)

            candidates = range(max(0, hi - 1), min(len(spoken), hi + 6))
            fuzzy = max(candidates, key=lambda i: difflib.SequenceMatcher(
                None, target[-1], spoken[i]["token"]
            ).ratio())
            if difflib.SequenceMatcher(None, target[-1], spoken[fuzzy]["token"]).ratio() >= 0.72:
                hi = max(hi, fuzzy)

        result[beat["id"]] = {
            "coverage": coverage,
            "ranges": [(spoken[lo]["start"], spoken[hi]["end"])],
        }
    return result


def run(command: list[str]) -> None:
    subprocess.run(command, check=True)


def extract_segment(source: Path, start: float, end: float, speed: float, out: Path) -> None:
    duration = max(0.08, (end - start) / speed)
    fade_out = max(0.0, duration - 0.03)
    audio_filter = (
        f"atempo={speed:.6f},aresample=48000,"
        "aformat=sample_fmts=s16:channel_layouts=stereo,"
        f"afade=t=in:st=0:d=0.03,afade=t=out:st={fade_out:.6f}:d=0.03"
    )
    run([
        "ffmpeg", "-y", "-v", "error",
        "-ss", f"{start:.6f}", "-to", f"{end:.6f}", "-i", str(source),
        "-vn", "-af", audio_filter, "-c:a", "pcm_s16le", str(out),
    ])


def wav_duration(path: Path) -> float:
    with wave.open(str(path), "rb") as wav:
        return wav.getnframes() / wav.getframerate()


def padded(ranges: list[tuple[float, float]]) -> list[tuple[float, float]]:
    return [
        (max(0.0, start - EDGE_IN), end + EDGE_OUT)
        for start, end in ranges
    ]


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--beats", type=Path, default=DEFAULT_BEATS)
    parser.add_argument("--full-audio", type=Path, default=DEFAULT_FULL)
    parser.add_argument("--talk-video", type=Path, default=DEFAULT_TALK)
    parser.add_argument("--full-json", type=Path, default=DEFAULT_FULL_JSON)
    parser.add_argument("--talk-json", type=Path, default=DEFAULT_TALK_JSON)
    parser.add_argument("--out", type=Path, default=PROD / "edit" / "hybrid-vo.wav")
    args = parser.parse_args()

    for path in (args.beats, args.full_audio, args.talk_video, args.full_json, args.talk_json):
        if not path.exists():
            raise SystemExit(f"missing input: {path}")

    data = json.loads(args.beats.read_text(encoding="utf-8"))
    beats = data["beats"]
    full_alignment = align(beats, whisper_words(args.full_json))
    talk_alignment = align(beats, whisper_words(args.talk_json))

    work = PROD / "edit" / "audio_segments"
    work.mkdir(parents=True, exist_ok=True)
    args.out.parent.mkdir(parents=True, exist_ok=True)
    PUBLIC.mkdir(parents=True, exist_ok=True)

    extracted: list[Path] = []
    report_rows: list[dict] = []
    cursor = 0.0

    for beat in beats:
        beat_id = beat["id"]
        if beat_id in OMIT:
            beat["omit"] = True
            beat["audio_source"] = "omitted"
            beat["start"] = round(cursor, 6)
            beat["end"] = round(cursor, 6)
            beat["dur"] = 0.0
            report_rows.append({
                "id": beat_id, "source": "omitted", "coverage": 0.0,
                "ranges": [], "duration": 0.0, "note": OMIT[beat_id],
            })
            continue

        is_camera = beat_id in CAMERA_RANGES
        source = args.talk_video if is_camera else args.full_audio
        speed = TALK_SPEED if is_camera else FULL_SPEED
        alignment = talk_alignment if is_camera else full_alignment
        raw_ranges = CAMERA_RANGES.get(beat_id) or FULL_RANGES.get(beat_id)
        if raw_ranges is None:
            raw_ranges = alignment[beat_id]["ranges"]
        if not raw_ranges or alignment[beat_id]["coverage"] < 0.55:
            raise SystemExit(
                f"unsafe alignment for {beat_id}: {alignment[beat_id]['coverage']:.0%}"
            )

        ranges = padded(raw_ranges)
        beat_start = cursor
        beat_files: list[Path] = []
        for range_index, (start, end) in enumerate(ranges, 1):
            segment = work / f"{len(report_rows) + 1:02d}-{beat_id}-{range_index}.wav"
            extract_segment(source, start, end, speed, segment)
            extracted.append(segment)
            beat_files.append(segment)
            cursor += wav_duration(segment)

        # The silent hold belongs to whatever beat finishes the film. It is the
        # room the end card needs to land in, so it follows the last beat rather
        # than sitting wherever it was first written.
        tail_hold = 2.5 if beat_id == beats[-1]["id"] else 0.0
        beat["omit"] = False
        beat["audio_source"] = "camera" if is_camera else "full"
        beat["audio_ranges"] = [[round(a, 3), round(b, 3)] for a, b in ranges]
        beat["playback_rate"] = speed
        beat["start"] = round(beat_start, 6)
        beat["end"] = round(cursor + tail_hold, 6)
        beat["dur"] = round(cursor - beat_start + tail_hold, 6)
        if is_camera:
            beat["talk_start"] = round(ranges[0][0], 3)
            beat["talk_end"] = round(ranges[-1][1], 3)

        report_rows.append({
            "id": beat_id,
            "source": beat["audio_source"],
            "coverage": alignment[beat_id]["coverage"],
            "ranges": beat["audio_ranges"],
            "duration": beat["dur"],
            "note": f"{tail_hold:.1f}s silent CTA hold" if tail_hold else "",
        })

    concat_list = work / "concat.txt"
    concat_list.write_text(
        "".join(f"file '{path.as_posix()}'\n" for path in extracted),
        encoding="utf-8",
    )
    unmastered = work / "hybrid-unmastered.wav"
    run([
        "ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0",
        "-i", str(concat_list), "-c:a", "pcm_s16le", str(unmastered),
    ])
    run([
        "ffmpeg", "-y", "-v", "error", "-i", str(unmastered),
        "-af", "loudnorm=I=-16:LRA=7:TP=-1.5",
        "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", str(args.out),
    ])
    shutil.copy2(args.out, PUBLIC / "hybrid-vo.wav")

    data["timing_source"] = (
        f"hybrid real voice; full {FULL_SPEED:.2f}x; camera {TALK_SPEED:.2f}x"
    )
    data["voiceover_file"] = "hybrid-vo.wav"
    data["talk_video_file"] = "talking-head-graded.mp4"
    data["frame_padding"] = 0.0
    data["total"] = round(max(beat["end"] for beat in beats if not beat.get("omit")), 6)
    args.beats.write_text(json.dumps(data, indent=1) + "\n", encoding="utf-8")

    lines = [
        "# Real-audio alignment report\n",
        "The continuous narration is the default source. Camera audio replaces it for "
        "recorded beats; the two sources never overlap. Tempo changes use FFmpeg "
        "`atempo`, which preserves pitch.\n",
        f"- Full narration speed: {FULL_SPEED:.2f}×\n",
        f"- Camera speed: {TALK_SPEED:.2f}×\n",
        f"- Final timeline: {data['total']:.2f}s\n",
        "- Loudness target: -16 LUFS, -1.5 dBTP\n",
        "\n| Beat | Source | Match | Source range(s) | Output | Note |\n",
        "|---|---:|---:|---|---:|---|\n",
    ]
    for row in report_rows:
        ranges = ", ".join(f"{a:.2f}–{b:.2f}" for a, b in row["ranges"]) or "—"
        lines.append(
            f"| `{row['id']}` | {row['source']} | {row['coverage']:.0%} | "
            f"{ranges} | {row['duration']:.2f}s | {row['note']} |\n"
        )
    (PROD / "edit" / "alignment-report.md").write_text("".join(lines), encoding="utf-8")

    print(f"hybrid VO  {args.out}")
    print(f"timeline   {data['total']:.2f}s")
    print(f"segments   {len(extracted)} source ranges across {len(report_rows)} beats")
    print(f"camera     {len(CAMERA_RANGES)} beats")
    print(f"omitted    {', '.join(OMIT)}")


if __name__ == "__main__":
    main()
