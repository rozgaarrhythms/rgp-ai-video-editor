# 1. Read the reference

Goal: turn "I like how this feels" into rules with numbers, so the new edit can hit the same numbers with new content.

## Measure

```bash
bash ~/.claude/skills/video-copy-cat/scripts/cuts.sh references/ref1.mp4 references/analysis
```

- `ref1_cuts.txt`: one cut time per line (ffmpeg scene detection, threshold 0.15). Raise to 0.25 if it fires on flashes, lower to 0.1 if it misses hard cuts between similar shots.
- `ref1_sheet_5fps.jpg`: the whole reel at 5 fps on one sheet. Look at it.
- The printed rhythm: cut count, average frames per cut, and every burst (cuts 1 to 2 frames apart).

Then zoom on the two densest stretches at 15 fps (the script prints the command). Bursts only make sense frame by frame: in the the eyewear edit refs a "flash" at 5 fps turned out to be four separate 1-frame cuts.

The eyewear edit's numbers, for scale:

| | Ref 1 | Ref 2 |
|---|---|---|
| Length | 12 s, 720x1280, 30 fps | 12 s, 720x1280, 30 fps |
| Cuts | 24 (one every 15 frames) | 39 (one every 9 frames) |
| Bursts | 6 one-frame cuts after 7 s | 4 cuts in 4 frames at 2.47 s |

## Write the rules

Read the sheets and write 3 to 5 rules, each with a number. The eyewear edit's four:

1. **9 to 15 frames per cut, with 1 to 2 frame bursts.** Cuts cluster; single frames land as hits.
2. **4 to 8 layers live on every frame.** Footage, grade, a graphic, a damage pass, tiny edge text, grain, together.
3. **The graphics look hand-made.** Torn white paper, wobbly warning doodles, bordered prints. Flat, not glossy, so the glitches read as collage.
4. **The product turns into a graphic.** Ref 2 cuts to the sunglasses as a flat neon mark, stamped three times.

Also note, for each reference:

- **Opening move** (the first 4 to 15 frames): CRT on, glint, rack focus, a tap.
- **The signature transition** it repeats (paper tear, liquid peel, whip).
- **How text behaves**: typed, slammed, stamped, edge-mounted.
- **Colour**: one grade over everything, or a grade per world.
- **The ending**: logo build, hold length.
- **One frame pulled apart**: pick a dense frame and list every layer on it, bottom to top. This is the most useful single thing to show the user (The eyewear edit's was "Edit 1, frame 72: eight layers at once").

## Do not

- Do not copy the reference's footage, music, logos or exact graphics. Copy the numbers and the flavour.
- Do not average two references into mush. If they disagree (15 vs 9 frames per cut), let different edits take different ones.
