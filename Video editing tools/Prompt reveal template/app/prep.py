#!/usr/bin/env python3
"""
TYPE 3 prep. Turns a video folder into the three things the composition needs:
a normalised 16:9 plate, two reference tiles, and a meta.json the render reads
for its duration.

    app/prep.py "projects/003-rs200-prompt-reveal"

Everything is written into <folder>/build/ and then copied into the Remotion
public/ dir, so the composition only ever reads staticFile paths.

The main video is normalised to true CFR 30 before anything else touches it.
Higgsfield delivers constant-rate files today, but Type 2 was bitten badly by
variable-rate sources drifting against audio across cuts, and normalising a
15-second clip costs nothing. Normalising a short clip costs seconds and removes a whole class of drift.
"""
import json
import os
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = ROOT / "template/public/prompt-reveal"

# 2x the largest tile box the composition can lay out (378x396, the one-asset
# full-height plate). Stills are scaled to cover that, so objectFit never has to
# upscale, whichever of the 1/2/3-asset layouts the board ends up using.
TILE_W, TILE_H = 756, 792


def run(*args: str) -> str:
    r = subprocess.run(args, capture_output=True, text=True)
    if r.returncode != 0:
        sys.exit(f"failed: {' '.join(args[:3])}...\n{r.stderr[-1500:]}")
    return r.stdout.strip()


def probe(path: Path) -> dict:
    out = run(
        "ffprobe", "-v", "error", "-print_format", "json",
        "-show_streams", "-show_format", str(path),
    )
    return json.loads(out)


def true_fps(path: Path) -> float:
    """Packets over duration. r_frame_rate lies on phone and some AI exports."""
    packets = run(
        "ffprobe", "-v", "error", "-select_streams", "v:0",
        "-count_packets", "-show_entries", "stream=nb_read_packets",
        "-of", "csv=p=0", str(path),
    )
    dur = float(probe(path)["format"]["duration"])
    return int(packets) / dur if dur else 0.0


def normalise_main(src: Path, dst: Path) -> dict:
    """CFR 30, 1920x1080, audio resampled against the same clock."""
    info = probe(src)
    v = next(s for s in info["streams"] if s["codec_type"] == "video")
    has_audio = any(s["codec_type"] == "audio" for s in info["streams"])
    w, h = int(v["width"]), int(v["height"])
    measured = true_fps(src)

    vf = (
        "scale=1920:1080:force_original_aspect_ratio=increase,"
        "crop=1920:1080,fps=30"
    )
    cmd = [
        "ffmpeg", "-y", "-i", str(src),
        "-vf", vf, "-fps_mode", "cfr", "-r", "30",
        "-c:v", "libx264", "-preset", "slow", "-crf", "16",
        "-pix_fmt", "yuv420p",
    ]
    if has_audio:
        # Levelled, never denoised. Ship the audio as recorded.
        cmd += ["-af", "aresample=async=1:first_pts=0", "-c:a", "aac", "-b:a", "256k"]
    else:
        cmd += ["-an"]
    cmd += [str(dst)]
    run(*cmd)

    out = probe(dst)
    return {
        "source": {"width": w, "height": h, "measured_fps": round(measured, 3)},
        "duration": round(float(out["format"]["duration"]), 3),
        "has_audio": has_audio,
    }


def tile(src: Path, dst: Path, crop: str | None, redact: list | None) -> None:
    """
    One reference tile at 2x the layout size. `crop` is an ffmpeg crop= expr.

    `redact` blurs regions given in tile pixel coordinates. Reference photos are
    shot on a phone in the real world and routinely carry things that should not
    be published at 1080p: number plates, faces, door numbers. This is the step
    that catches them, and it runs by default rather than on request.
    """
    vf = f"{crop}," if crop else ""
    vf += f"scale={TILE_W}:{TILE_H}:force_original_aspect_ratio=increase"
    run("ffmpeg", "-y", "-i", str(src), "-vf", vf, "-frames:v", "1", str(dst))

    if not redact:
        return
    from PIL import Image, ImageFilter
    im = Image.open(dst).convert("RGB")
    for x, y, w, h in redact:
        box = (x, y, x + w, y + h)
        im.paste(im.crop(box).filter(ImageFilter.GaussianBlur(14)), box)
    im.save(dst)


def main() -> None:
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    folder = Path(sys.argv[1])
    if not folder.is_absolute():
        folder = ROOT / folder
    build = folder / "build"
    build.mkdir(parents=True, exist_ok=True)
    PUBLIC.mkdir(parents=True, exist_ok=True)

    meta_path = folder / "data/meta.json"
    meta = json.loads(meta_path.read_text()) if meta_path.exists() else {}

    # ── main plate ────────────────────────────────────────────────────────
    src = folder / "assets/main-video.mp4"
    if not src.exists():
        sys.exit(
            f"missing {src}\n"
            "Drop the Higgsfield download there (any resolution, 16:9) and rerun."
        )
    stage = build / "main-1080p.mp4"
    meta["main"] = normalise_main(src, stage)
    shutil.copy2(stage, PUBLIC / "main.mp4")

    # ── reference tiles ───────────────────────────────────────────────────
    refs = meta.get("references", [])
    for ref in refs:
        rsrc = folder / "assets/reference" / ref["file"]
        if not rsrc.exists():
            print(f"  skip {ref['name']}: {rsrc} not found")
            continue
        out = build / f"ref-{ref['name']}.png"
        tile(rsrc, out, ref.get("crop"), ref.get("redact"))
        shutil.copy2(out, PUBLIC / f"ref-{ref['name']}.png")
        print(f"  tile {ref['name']} <- {ref['file']}")

    # ── prompt text, verbatim ─────────────────────────────────────────────
    #
    # The prompt is baked into a TS module rather than fetched at render time.
    # It is the one asset whose exact height decides the scroll speed, so it has
    # to be present on the very first frame the layout is measured on; a fetch
    # inside delayRender would work but adds a failure mode for no gain.
    prompt = (folder / "data/prompt.txt").read_text().rstrip("\n")
    meta["prompt_chars"] = len(prompt)
    meta["prompt_lines"] = prompt.count("\n") + 1

    meta_path.parent.mkdir(parents=True, exist_ok=True)
    meta_path.write_text(json.dumps(meta, indent=2) + "\n")

    src_dir = ROOT / "template/src/PromptReveal"
    src_dir.mkdir(parents=True, exist_ok=True)
    (src_dir / "data.ts").write_text(
        "// GENERATED by tools/type3_prep.py. Edit data/prompt.txt and rerun.\n"
        f"export const PROMPT = {json.dumps(prompt)};\n\n"
        f"export const META = {json.dumps(meta, indent=2)} as const;\n"
    )

    d = meta["main"]["duration"]
    print(
        f"\nmain {d}s ({round(d * 30)} frames @30) "
        f"source {meta['main']['source']['width']}x{meta['main']['source']['height']} "
        f"@ {meta['main']['source']['measured_fps']}fps measured"
    )
    print(f"prompt {meta['prompt_chars']} chars / {meta['prompt_lines']} lines")
    print(f"staged -> {PUBLIC}")


if __name__ == "__main__":
    main()
