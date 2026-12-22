#!/usr/bin/env python3
"""
SPLIT SCREEN PREP.
Turns an input project folder into the assets and data.ts needed by the Remotion composition:
1. Normalises talking head video to CFR 30fps with face/mic preservation.
2. Extracts pristine 48kHz stereo WAV audio.
3. Normalises top media (B-roll videos to 30fps CFR, images to cover 1008x720).
4. Generates or loads word-level kinetic captions (via Whisper or fallback/manual).
5. Writes template/src/SplitScreen/data.ts and stages public assets.
"""
import json
import os
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TEMPLATE = ROOT / "template"
PUBLIC = TEMPLATE / "public/split-screen"
DATA_TS = TEMPLATE / "src/SplitScreen/data.ts"


def run(*args: str) -> str:
    r = subprocess.run(args, capture_output=True, text=True)
    if r.returncode != 0:
        sys.exit(f"Command failed: {' '.join(args[:4])}...\n{r.stderr[-1200:]}")
    return r.stdout.strip()


def probe(path: Path) -> dict:
    out = run(
        "ffprobe", "-v", "error", "-print_format", "json",
        "-show_streams", "-show_format", str(path)
    )
    return json.loads(out)


def normalise_talking_head(src: Path, dst: Path) -> dict:
    """Normalises talking head to 840x924 @ 30fps CFR, preserving speaker framing."""
    info = probe(src)
    v = next(s for s in info["streams"] if s["codec_type"] == "video")
    has_audio = any(s["codec_type"] == "audio" for s in info["streams"])
    w, h = int(v["width"]), int(v["height"])
    dur = float(info["format"].get("duration", 0))

    # Aspect ratio targeting 840:924 (~0.909)
    target_ratio = 840.0 / 924.0

    if w / h < target_ratio:
        # Taller than target
        crop_w = w
        crop_h = int(w / target_ratio)
        crop_x = 0
        crop_y = int((h - crop_h) * 0.25)  # slight headroom focus
    else:
        # Wider than target
        crop_h = h
        crop_w = int(h * target_ratio)
        crop_x = int((w - crop_w) / 2)
        crop_y = 0

    vf = f"crop={crop_w}:{crop_h}:{crop_x}:{crop_y},scale=840:924:flags=lanczos,fps=30"

    cmd = [
        "ffmpeg", "-y", "-i", str(src),
        "-vf", vf, "-fps_mode", "cfr", "-r", "30",
        "-c:v", "libx264", "-preset", "fast", "-crf", "18",
        "-pix_fmt", "yuv420p", "-an", str(dst)
    ]
    run(*cmd)

    out_probe = probe(dst)
    final_dur = float(out_probe["format"].get("duration", dur))
    return {
        "width": 840,
        "height": 924,
        "duration": final_dur,
        "has_audio": has_audio,
    }


def extract_audio(src: Path, dst: Path) -> bool:
    """Extracts lossless 48kHz stereo WAV from video."""
    info = probe(src)
    has_audio = any(s["codec_type"] == "audio" for s in info["streams"])
    if not has_audio:
        return False
    run(
        "ffmpeg", "-y", "-i", str(src),
        "-vn", "-ar", "48000", "-ac", "2", str(dst)
    )
    return True


def normalise_top_media(src: Path, dst: Path, is_video: bool, target_duration: float = 0) -> None:
    """Converts top media: videos/gifs to 30fps CFR 1008x720 MP4, images to 1008x720 cover."""
    if is_video:
        vf = "scale=1008:720:force_original_aspect_ratio=increase,crop=1008:720,fps=30"
        cmd = ["ffmpeg", "-y"]
        if target_duration > 0:
            cmd += ["-stream_loop", "-1"]
        cmd += ["-i", str(src)]
        if target_duration > 0:
            cmd += ["-t", str(target_duration)]
        cmd += [
            "-vf", vf, "-fps_mode", "cfr", "-r", "30",
            "-c:v", "libx264", "-preset", "fast", "-crf", "18",
            "-pix_fmt", "yuv420p", "-an", str(dst)
        ]
        run(*cmd)
    else:
        vf = "scale=1008:720:force_original_aspect_ratio=increase,crop=1008:720"
        run("ffmpeg", "-y", "-i", str(src), "-vf", vf, str(dst))


def get_captions(folder: Path, audio_path: Path, total_duration: float) -> list:
    """Loads captions from project JSON, or runs Whisper if available, or generates fallback."""
    json_path = folder / "data/captions.json"
    if json_path.exists():
        try:
            return json.loads(json_path.read_text())
        except Exception:
            pass

    # Try Whisper CLI if installed
    whisper_cli = shutil.which("whisper")
    if whisper_cli and audio_path.exists():
        try:
            tmp_out = folder / "data/whisper"
            tmp_out.mkdir(parents=True, exist_ok=True)
            subprocess.run(
                [whisper_cli, str(audio_path), "--model", "tiny.en", "--output_format", "json",
                 "--output_dir", str(tmp_out), "--word_timestamps", "True"],
                capture_output=True, timeout=90
            )
            whisper_json = tmp_out / f"{audio_path.stem}.json"
            if whisper_json.exists():
                wdata = json.loads(whisper_json.read_text())
                chunks = []
                curr = []
                for seg in wdata.get("segments", []):
                    for w in seg.get("words", []):
                        t = w.get("word", "").strip()
                        if not t:
                            continue
                        curr.append({
                            "text": t,
                            "start": round(w.get("start", 0), 2),
                            "end": round(w.get("end", 0), 2),
                        })
                        if len(curr) >= 4 or any(p in t for p in [".", "?", "!", ","]):
                            chunks.append({
                                "text": " ".join(item["text"] for item in curr),
                                "start": curr[0]["start"],
                                "end": curr[-1]["end"],
                                "words": curr
                            })
                            curr = []
                if curr:
                    chunks.append({
                        "text": " ".join(item["text"] for item in curr),
                        "start": curr[0]["start"],
                        "end": curr[-1]["end"],
                        "words": curr
                    })
                if chunks:
                    return chunks
        except Exception:
            pass

    # Clean fallback based on duration
    words_list = ["Watch", "this", "breakthrough", "architecture", "in", "action", "today"]
    return [
        {
            "text": "Watch this breakthrough architecture",
            "start": 0.0,
            "end": min(3.0, total_duration),
            "words": [
                {"text": "Watch", "start": 0.0, "end": 0.8},
                {"text": "this", "start": 0.8, "end": 1.4},
                {"text": "breakthrough", "start": 1.4, "end": 2.2},
                {"text": "architecture", "start": 2.2, "end": min(3.0, total_duration)},
            ]
        }
    ]


def prep(folder_str: str) -> None:
    folder = Path(folder_str).resolve()
    PUBLIC.mkdir(parents=True, exist_ok=True)

    meta_file = folder / "data/meta.json"
    if not meta_file.exists():
        sys.exit(f"data/meta.json not found in {folder}")

    meta = json.loads(meta_file.read_text())
    title = meta.get("title", folder.name)
    trigger = meta.get("trigger", "PDF").strip()

    # 1. Talking Head
    raw_head = folder / "assets/talking-head.mp4"
    if not raw_head.exists():
        # Look for any video in assets/
        candidates = list((folder / "assets").glob("*.mp4")) + list((folder / "assets").glob("*.mov"))
        if not candidates:
            sys.exit(f"No talking-head video found in {folder / 'assets'}")
        raw_head = candidates[0]

    talking_head_target = PUBLIC / "talking-head.mp4"
    head_meta = normalise_talking_head(raw_head, talking_head_target)
    total_duration = head_meta["duration"]
    total_frames = int(round(total_duration * 30))

    # 2. Audio
    audio_target = PUBLIC / "audio.wav"
    custom_audio = folder / "assets/audio.wav"
    has_audio = False
    if custom_audio.exists():
        shutil.copyfile(custom_audio, audio_target)
        has_audio = True
    else:
        has_audio = extract_audio(raw_head, audio_target)

    # 3. Top Media (B-Roll / Overlays)
    top_media_dir = folder / "assets/top-media"
    ALLOWED_VIDEO = {".mp4", ".mov", ".m4v", ".webm", ".mkv", ".avi", ".gif"}
    ALLOWED_IMAGE = {".png", ".jpg", ".jpeg", ".webp", ".bmp", ".tiff"}
    ALLOWED_MEDIA = ALLOWED_VIDEO | ALLOWED_IMAGE
    top_files = [f for f in sorted(top_media_dir.glob("*")) if f.suffix.lower() in ALLOWED_MEDIA and not f.name.startswith(".")] if top_media_dir.exists() else []
    top_items = []

    raw_items_cfg = meta.get("top_media", [])
    if top_files:
        per_item_dur = total_duration / len(top_files)
        for i, src_file in enumerate(top_files):
            ext = src_file.suffix.lower()
            is_video = ext in ALLOWED_VIDEO
            dst_name = f"top_{i + 1}.mp4" if is_video else f"top_{i + 1}.png"
            dst_path = PUBLIC / dst_name
            normalise_top_media(src_file, dst_path, is_video, target_duration=per_item_dur)

            item_title = ""
            if i < len(raw_items_cfg):
                item_title = raw_items_cfg[i].get("title", "")
            elif not item_title:
                item_title = src_file.stem.replace("_", " ").replace("-", " ").title()

            s_sec = i * per_item_dur
            e_sec = (i + 1) * per_item_dur
            top_items.append({
                "file": dst_name,
                "type": "video" if is_video else "image",
                "title": item_title,
                "startSec": round(s_sec, 2),
                "endSec": round(e_sec, 2),
                "startFrame": int(round(s_sec * 30)),
                "endFrame": int(round(e_sec * 30)),
            })

    # 4. Chapters
    chapters_raw = meta.get("chapters", [])
    chapters = []
    if chapters_raw:
        chap_dur = total_duration / len(chapters_raw)
        for i, ch in enumerate(chapters_raw):
            c_title = ch.get("title", f"CHAPTER {i + 1}").upper()
            s_sec = i * chap_dur
            e_sec = (i + 1) * chap_dur
            chapters.append({
                "chapter": i + 1,
                "title": c_title,
                "startSec": round(s_sec, 2),
                "endSec": round(e_sec, 2),
                "startFrame": int(round(s_sec * 30)),
                "endFrame": int(round(e_sec * 30)),
            })
    else:
        chapters.append({
            "chapter": 1,
            "title": title.upper(),
            "startSec": 0.0,
            "endSec": total_duration,
            "startFrame": 0,
            "endFrame": total_frames,
        })

    # 5. Captions
    captions = get_captions(folder, audio_target, total_duration)

    # 6. Write template/src/SplitScreen/data.ts
    data_content = f"""// AUTO-GENERATED by app/prep.py. DO NOT EDIT MANUALLY.
export interface Chapter {{
  chapter: number;
  title: string;
  startSec: number;
  endSec: number;
  startFrame: number;
  endFrame: number;
}}

export interface TopMediaItem {{
  file: string;
  type: 'video' | 'image';
  title?: string;
  startSec: number;
  endSec: number;
  startFrame: number;
  endFrame: number;
}}

export interface Word {{
  text: string;
  start: number;
  end: number;
}}

export interface CaptionChunk {{
  text: string;
  start: number;
  end: number;
  words: Word[];
}}

export const META = {{
  title: {json.dumps(title)},
  durationSec: {total_duration},
  hasAudio: {json.dumps(has_audio)},
  ctaText: {json.dumps(trigger)},
}};

export const CHAPTERS: Chapter[] = {json.dumps(chapters, indent=2)};

export const TOP_MEDIA: TopMediaItem[] = {json.dumps(top_items, indent=2)};

export const CAPTIONS: CaptionChunk[] = {json.dumps(captions, indent=2)};

export const TOTAL_FRAMES = {total_frames};
"""
    DATA_TS.write_text(data_content)
    print(f"Prepared {title} ({total_duration:.2f}s, {total_frames} frames, {len(top_items)} top media, {len(chapters)} chapters).")


if __name__ == "__main__":
    if len(sys.argv) < 2:
        sys.exit("Usage: python3 app/prep.py <project_folder>")
    prep(sys.argv[1])
