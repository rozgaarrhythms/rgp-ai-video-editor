#!/usr/bin/env python3.13
"""Checklist Version B (F5): one command from <folder>/checklist-b.json to a muxed reel.

    python3 tools/checklist_b/build.py "Main Files- RR/<video folder>" [--version 1] [--stills-only]

Steps: read checklist-b.json -> resolve music, beat map and background clips
(glob; none found = placeholder background, output named -PLACEHOLDER-BG) ->
copy media into public/checklist-b/<id>/ -> write props -> Remotion render
(composition ChecklistB, muted) -> ffmpeg mux of the music (48 kHz AAC, padded
with silence under the end screen; the track is not cut) -> loudness and
duration report -> proofs/ frame grids (plain and with the safe-zone overlay)
-> CAPTION.md from the script if missing -> tracker sync.

Geometry and the safe-zone check live in src/ChecklistB/layout.ts and throw
before the first frame if anything leaves x 80-1000 / y 250-1500 / x 887 below 860.
"""
import argparse, glob, json, re, shutil, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
REMOTION = ROOT / "Reels/rr-reel-template"
OVERLAY = ROOT / "Safeguarding Rules/03-Safe-zone-overlay-1080x1920.png"
FPS = 30
END_S = 108 / FPS


def run(cmd, **kw):
    print("$", " ".join(str(c) for c in cmd)[:240], flush=True)
    return subprocess.run([str(c) for c in cmd], check=True, **kw)


def probe_dur(p: Path) -> float:
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(p)],
                         capture_output=True, text=True, check=True).stdout
    return float(out.strip())


def lufs(p: Path) -> float:
    err = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(p), "-af", "ebur128", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    m = re.findall(r"I:\s+(-?[\d.]+) LUFS", err)
    return float(m[-1]) if m else float("nan")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("folder")
    ap.add_argument("--version", type=int, default=1)
    ap.add_argument("--stills-only", action="store_true", help="render the proof stills only, no video")
    a = ap.parse_args()

    folder = Path(a.folder).resolve()
    spec = json.loads((folder / "checklist-b.json").read_text())
    vid, slug = spec["id"], spec["slug"]
    res = lambda rel: (folder / rel).resolve()

    # --- checks that need no render ---
    items = [i["name"] for t in spec["tabs"] for i in t["items"]]
    assert len(items) == spec.get("count", len(items)), f"{len(items)} items, headline says {spec['count']}"
    assert len(set(items)) == len(items), "duplicate item"
    for t in spec["tabs"]:
        assert 1 <= len(t["items"]) <= 3, f"tab {t['label']} has {len(t['items'])} items (max 3)"
    print(f"items: {len(items)} across {len(spec['tabs'])} tabs, all unique")

    music = res(spec["music"])
    beats = json.loads(res(spec["beats"]).read_text())["beats"]
    pub = REMOTION / "public/checklist-b" / vid
    if pub.exists():
        shutil.rmtree(pub)
    pub.mkdir(parents=True)

    bg = spec.get("background", {})
    clips = sorted(glob.glob(str(folder / bg["clips"]))) if bg.get("clips") else []
    if clips:
        cl = []
        for k, c in enumerate(clips):
            dst = pub / f"bg-{k:02d}{Path(c).suffix}"
            shutil.copy2(c, dst)
            cl.append({"src": f"checklist-b/{vid}/{dst.name}", "durationS": probe_dur(Path(c)),
                       "focusX": (bg.get("focus_x") or {}).get(Path(c).name, 0.5)})
        background = {"kind": "clips", "clips": cl, "darken": bg.get("darken", 0.38), "softenPx": bg.get("soften_px", 3)}
        tag = ""
        print(f"background: {len(cl)} clip(s)")
    else:
        background = {"kind": "placeholder"}
        tag = "-PLACEHOLDER-BG"
        print("background: master clips not found -> placeholder")

    props = {
        "id": vid, "count": spec.get("count"), "headline": spec["headline"], "windowTitle": spec["window_title"],
        "tabs": spec["tabs"], "keyword": spec["keyword"], "ctaLine": spec["cta_line"], "beats": beats,
        "windowBeat": spec.get("window_beat", 0), "beatsPerTab": spec.get("beats_per_tab", 5),
        "durationS": spec["duration_s"], "background": background, "endScreen": spec.get("end_screen", True),
    }
    build = folder / "build"
    build.mkdir(exist_ok=True)
    props_path = build / "props.json"
    props_path.write_text(json.dumps(props, indent=1, ensure_ascii=False))
    (REMOTION / "src/ChecklistB/last-props.json").write_text(json.dumps(props, indent=1, ensure_ascii=False))

    # --- proof times: before the drop, each tab settled, last tab hold, end screen ---
    b0 = beats[props["windowBeat"]]
    tab_t = [beats[props["windowBeat"] + i * props["beatsPerTab"]] if props["windowBeat"] + i * props["beatsPerTab"] < len(beats)
             else None for i in range(len(spec["tabs"]))]
    settle = [round(x + 1.6, 2) for x in tab_t if x is not None]
    proof_t = [1.0, round(b0 - 0.12, 2)] + settle + [round(spec["duration_s"] - 0.2, 2)]
    if props["endScreen"]:
        proof_t.append(round(spec["duration_s"] + END_S - 0.3, 2))

    proofs = folder / "proofs"
    proofs.mkdir(exist_ok=True)
    stills = build / "stills"
    if stills.exists():
        shutil.rmtree(stills)
    stills.mkdir()
    for k, s in enumerate(proof_t):
        run(["npx", "remotion", "still", "ChecklistB", stills / f"{k:02d}-{s:05.2f}s.png", f"--props={props_path}",
             f"--frame={int(round(s * FPS))}", "--log=error"], cwd=REMOTION)
    pngs = sorted(stills.glob("*.png"))
    cols = 4
    rows = -(-len(pngs) // cols)
    inputs, fc = [], []
    for k, p in enumerate(pngs):
        inputs += ["-i", p]
        s = p.stem.split("-")[1]
        fc.append(f"[{k}:v]scale=432:768[v{k}]")
    for k in range(len(pngs), rows * cols):
        fc.append(f"color=c=black:s=432x768:d=1[v{k}]")
    layout = "|".join(f"{(k % cols) * 432}_{(k // cols) * 768}" for k in range(rows * cols))
    fc.append("".join(f"[v{k}]" for k in range(rows * cols)) + f"xstack=inputs={rows * cols}:layout={layout}")
    grid = proofs / f"{vid}-{slug}-V{a.version}{tag}-grid.jpg"
    run(["ffmpeg", "-y", "-loglevel", "error", *inputs, "-filter_complex", ";".join(fc), "-frames:v", "1", "-q:v", "3", grid])
    # same grid with the IG safe-zone overlay on every frame
    inputs2, fco = [], []
    for k, p in enumerate(pngs):
        inputs2 += ["-i", p]
    inputs2 += ["-i", OVERLAY]
    ov = len(pngs)
    fco.append(f"[{ov}:v]split={len(pngs)}" + "".join(f"[o{k}]" for k in range(len(pngs))))
    for k in range(len(pngs)):
        fco.append(f"[{k}:v][o{k}]overlay,scale=432:768[v{k}]")
    for k in range(len(pngs), rows * cols):
        fco.append(f"color=c=black:s=432x768:d=1[v{k}]")
    fco.append("".join(f"[v{k}]" for k in range(rows * cols)) + f"xstack=inputs={rows * cols}:layout={layout}")
    grid2 = proofs / f"{vid}-{slug}-V{a.version}{tag}-safezone.jpg"
    run(["ffmpeg", "-y", "-loglevel", "error", *inputs2, "-filter_complex", ";".join(fco), "-frames:v", "1", "-q:v", "3", grid2])
    print("proofs:", grid.name, grid2.name)
    if a.stills_only:
        return

    # --- render (muted) and mux the music with ffmpeg (Remotion's AAC lands late) ---
    silent = build / f"{vid}-{slug}-V{a.version}{tag}-video.mp4"
    run(["npx", "remotion", "render", "ChecklistB", silent, f"--props={props_path}", "--muted", "--crf=16",
         "--concurrency=6", "--log=error"], cwd=REMOTION, timeout=1800)
    total = probe_dur(silent)
    mix = build / "mix.wav"
    run(["ffmpeg", "-y", "-loglevel", "error", "-i", music, "-af", "aresample=48000,apad", "-t", f"{total:.3f}",
         "-ac", "2", mix])
    final = folder / f"{vid}-{slug}-V{a.version}{tag}.mp4"
    run(["ffmpeg", "-y", "-loglevel", "error", "-i", silent, "-i", mix, "-map", "0:v", "-map", "1:a", "-c:v", "copy",
         "-c:a", "aac", "-b:a", "256k", "-ar", "48000", "-movflags", "+faststart", "-t", f"{total:.3f}", final])

    # --- report ---
    music_d = probe_dur(music)
    report = {"file": str(final), "duration_s": round(probe_dur(final), 3), "lufs_final": lufs(final),
              "lufs_music_source": lufs(music), "music_s": round(music_d, 3), "film_s": spec["duration_s"],
              "music_cut_off": music_d > spec["duration_s"] + 0.05, "background": background["kind"], "items": len(items),
              "tab_times": [round(x, 3) for x in tab_t if x is not None], "drop": b0}
    (build / f"report-V{a.version}{tag}.json").write_text(json.dumps(report, indent=1))
    print(json.dumps(report, indent=1))

    cap = folder / "CAPTION.md"
    if not cap.exists() and spec.get("script"):
        txt = res(spec["script"]).read_text()
        m = re.search(r"## Caption\n(.*)", txt, re.S)
        if m:
            cap.write_text(m.group(1).strip() + "\n")
    tracker = ROOT / "tools/tracker/tracker.py"
    if tracker.exists():
        subprocess.run([sys.executable, str(tracker), "sync"], cwd=ROOT)


if __name__ == "__main__":
    sys.exit(main())
