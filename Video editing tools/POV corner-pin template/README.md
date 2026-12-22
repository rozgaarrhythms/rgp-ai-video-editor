# POV corner-pin template (POV 1.2 Point at the Screen, fast path)

Flow clips in (16:9, selfie parts + POV parts with a solid green monitor), 9:16 reels out, several
exports from one timeline (A/B hooks). First build: 163 Awesome DESIGN.md (15 Dec 2026), built in ~8 min.

```bash
python3 pov_pin.py "<video folder>" words     # faster_whisper small.en -> work/words.json (edit by hand if needed)
python3 pov_pin.py "<video folder>" render    # every part whose clip exists -> work/part_<id>.mp4 (parallel)
python3 pov_pin.py "<video folder>" exports   # voice + bg-music.mp3 + RR end screen -> <folder>/<export name>.mp4
python3 ../../tools/tracker/tracker.py sync   # NNN-slug-V1 or NNNA-slug-V1 names
```

`<video folder>/edit.json` is the only hand-authored file. See `edit.example.json` (163).

- `parts.<id>`: `clip` (missing clips are skipped, so a late re-render drops in with `render --parts <id>` + `exports`),
  `gain_db` (match clip loudness, measure with ebur128), `start`/`end` (override the auto speech trim).
- **POV part:** `"kind": "pov"`, `screen` (1920x1080 recording, highlight baked in or none), `screen_start`,
  `screen_rate`, `win_dx` (shift the fixed window). The green monitor is keyed per frame, its quad tracked
  (convex hull extremes, occluded corners fall back to the median, smoothed) and the recording corner-pinned
  under the plate, so the finger stays in front. One fixed 608x1080 window per clip: no zoom, no pan (067 rules).
- **Selfie part:** centred 9:16 crop. With `graphics` it becomes a split: dark top band (0..900) carrying an
  `image` card (`screen/x.png` or `frame:screen/x.mp4@1.0`, optional `mark` x|v, `border`, `sub` line) or a
  `text` headline, selfie below, captions on the seam above his face.
- Captions: word by word, Plus Jakarta Sans 800, white with black stroke, `accents` words in electric blue, `fix` map
  for ASR spellings.
- Audio: per-clip speech trim, 8 ms ramps, music 18 dB under speech, +10 dB after the last word, 2.5 s fade,
  +4.5 dB and a 0.89 limiter (lands ~-14.8 LUFS).

Not done here (use `tools/pov12/` for these): fingertip tracking, scroll-to-finger page captures, drawn yellow
strips. The fast path relies on the screen recording already carrying its highlight.
