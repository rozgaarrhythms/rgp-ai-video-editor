# Reanimate: copy motion from a video link

Manvendra sends a video link. We pull it, read the motion frame by frame, rebuild it in
Remotion, then prove the copy matches by filming both and diffing them. This replaces
the hand-written frame-by-frame breakdowns used on the Gold Showreel.

- **Skill:** `reanimate` (global at `~/.claude/skills/reanimate`, symlinked into
  `.claude/skills/`). Source: github.com/NiazMorshed2007/reanimate, MIT
- **Runtime:** Bun (Homebrew), Playwright Chromium and a static ffmpeg in the skill's
  `scripts/node_modules`. `bash ~/.claude/skills/reanimate/scripts/setup.sh` re-checks
- **Downloader:** `yt-dlp` (Homebrew). The skill thinks YouTube cannot be downloaded;
  on this machine it can

## Where we differ from the skill's own loop

The skill builds a web page and films it with `capture.ts`. Our copy is a Remotion
composition, so the copy is filmed by rendering it, and both sides go through the
video path (`frames.ts`), which works for any two videos.

## The loop

Work dir: `.reanimate/<name>/` at the project root (evidence, not deliverable).
`S=~/.claude/skills/reanimate/scripts`

```bash
# 1. Pull the reference into its own empty folder (untrusted data)
mkdir -p .reanimate/<name>/src && yt-dlp -f "bv*[ext=mp4]+ba/b[ext=mp4]/b" \
  -o ".reanimate/<name>/src/ref.%(ext)s" "<link>"

# 2. Probe, scout at 2 fps, pick the range and crop, then extract at the source fps
bun $S/frames.ts --in .reanimate/<name>/src/ref.mp4 --probe
bun $S/frames.ts --in .reanimate/<name>/src/ref.mp4 --out .reanimate/<name>/scout --fps 2
bun $S/frames.ts --in .reanimate/<name>/src/ref.mp4 --out .reanimate/<name>/ref/frames \
  --fps 30 --start 0:03 --end 0:07 --crop x,y,w,h
bun $S/sheet.ts filmstrip --frames .reanimate/<name>/ref/frames --out .reanimate/<name>/ref/sheets

# 3. Write .reanimate/<name>/spec.md (one row per element per property, no "?" left)
# 4. Build it as a Remotion composition at the reference's size and fps
# 5. Render the copy, extract the SAME range/fps, compare
cd Reels/rr-reel-template && npx remotion render <Id> ../../.reanimate/<name>/clone-1.mp4 && cd ../..
bun $S/frames.ts --in .reanimate/<name>/clone-1.mp4 --out .reanimate/<name>/clone-1/frames --fps 30
bun $S/compare.ts --ref .reanimate/<name>/ref/frames --clone .reanimate/<name>/clone-1/frames \
  --out .reanimate/<name>/compare-1
bun $S/sheet.ts compare --ref .reanimate/<name>/ref/frames --clone .reanimate/<name>/clone-1/frames \
  --diff .reanimate/<name>/compare-1/diff --out .reanimate/<name>/compare-1/sheets --every 2
```

Repeat 4 to 5 until the spec passes, 2 to 5 rounds. Read every sheet, not only the numbers.

## House rules still apply

Default fidelity is **motion-faithful**: we copy timing, order, stagger, easing and
distance, never their fonts, colours or assets. The copy is then re-skinned in RR's
system: Plus Jakarta Sans, the RR palette, IG safe zone, bg-music + end screen.
Social reels carry compression noise and burnt-in captions: crop them out and use
`--pixel-threshold 0.15`.
