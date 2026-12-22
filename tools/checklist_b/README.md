# Checklist Version B (F5) template

One JSON per video, one command:

    python3 tools/checklist_b/build.py "Main Files- RR/<folder>" [--version N] [--stills-only]

`<folder>/checklist-b.json` sets the headline (lines big/small + highlight words), window_title,
tabs[{label, items[{name, why}]}] (1-3 items per tab), keyword, cta_line, music, beats (beats.json),
window_beat, beats_per_tab, duration_s, background {clips glob, darken, soften_px, focus_x{file: 0-1}},
end_screen, count and script (CAPTION.md is copied from the script's "## Caption").
Paths are relative to the folder. Reference: `Main Files- RR/SaaS Security Checklist B (089)/`.

Code: `Reels/rr-reel-template/src/ChecklistB/` (composition `ChecklistB`, props-driven). `layout.ts`
measures text from `metrics.json` (Jakarta advance widths), fits the tabs, names and headline, and
throws before the first frame if anything leaves the IG safe zone. If no clips match the glob, the
build falls back to a placeholder background and adds `-PLACEHOLDER-BG` to the file name.
