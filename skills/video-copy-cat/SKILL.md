---
name: video-copy-cat
description: Copy a reference reel's editing style onto new content. Measure the reference frame by frame (cut rhythm, live layers, graphic flavour), turn it into a frame-timed storyboard, generate one shared bank of on-model stills and clips, then cut short vertical hypercuts in Remotion with a ready kit of 30 code effects (paper tear, RGB hit, CRT on, tracking bracket, collage slam, brand strip, word slam, NO SIGNAL, liquid peel, recursive zoom, logo from paper). Built from the eyewear app-intro edits. Use when the user says "copy cat", "video copy cat", "copy this edit", "edit it like this reel", "match this reference", "same editing style as", "hypercut", "make it cut like the reference", sends a reference reel with new footage or a brand, or wants an app intro, brand opener, product sizzle or 6 to 15 s high-energy vertical edit.
---

# Video Copy Cat

Take a reel the user likes, work out exactly why it feels the way it does, and rebuild that feel around a different brand, product or person. Nothing is copied from the reference itself: its **grammar** is copied (how often it cuts, how many layers run at once, what the graphics look like), and every frame is new.

The proof is the eyewear app intro : two reference reels became four 6 s edits, 23 generated clips and 47 stills, with every effect written in code.

## The five phases (do them in order, show the user after each one marked ★)

1. **Read the reference** (`reference/1-read-the-reference.md`). Run `scripts/cuts.sh` on each reel, then look at the contact sheets and the 15 fps strips of the densest stretches. Write the reference's rules as numbers: frames per cut, burst cuts, layers per frame, graphic flavour, how the product appears. ★ Show the rules.
2. **Storyboard in frames** (`reference/2-storyboard.md`). One shot table per edit: `[start, end)` frames, shot kind (generated / code / effect / UI), what is on screen, live layers, and the sound hit. Several edits share one asset bank. ★ The user picks or trims edits before anything is spent.
3. **Generate one shared bank** (`reference/3-generation-bank.md`). Lock identity first (one anchor face plus a turnaround), then one approved still per world, then clips from those stills with **start and end frames**, so every clip ends on a QA'd frame. Product-only shots are locked so the product sits at the same size and place in every frame. ★ Show the stills before any video spend.
4. **Cut it in Remotion** (`reference/4-edit-in-remotion.md`). Copy `kit/` (it renders as it is, with placeholders), conform the clips with `scripts/conform.sh`, then write each edit as a list of `<S f={[a,b]}>` shots and `<Run>` sub-cut runs from the shot table. Effects come from `kit/src/fx.tsx`.
5. **QA and ship** (`reference/5-qa-and-ship.md`). Contact-sheet every edit, check product fidelity crop by crop, check the safe zone, then render masters at CRF 14. For a shareable page use the `videos-figma` skill (vertical-edit variant: final cut beside its animatic, clickable shot list).

## The grammar that made the eyewear edit work (the short version)

- **Cut every 9 to 15 frames, with 1 to 2 frame bursts.** Runs like `[6,6,5,5,5,4,4,4,4,3,3,3,2,2,2,2]` accelerate into a hit. Single frames land as hits, not as images.
- **4 to 8 layers live on every frame**: footage, grade, a graphic, a damage pass, tiny edge text (HUD), grain. Effects overlap instead of taking turns.
- **Hand-made graphics, not glossy ones**: torn paper, wobbly doodles, bordered prints, typed mono labels.
- **The product becomes a graphic** at least once: a flat neon icon, a brand strip, a word slam.
- **One move, many worlds**: generate the same action (put-on, head turn) in every world and match-cut between them, each cut playing the *next* slice of its own clip (`offset + f`), so the motion never restarts.
- **Clips are raw material, not shots.** Generate 5 s, use 4 to 24 frames, ramp them (`map={(f) => 20 + f * 2}`), freeze them (`map={() => 40}`), or push them.
- **Every edit ends on the logo assembling from paper**, a 10 to 12 frame build and a 7 frame settled hold.
- Keep one edit deliberately cleaner (fewer effects, rhythmic match cuts) so the user has a polished option next to the loud ones.

## Files

| Path | What |
|---|---|
| `reference/1-read-the-reference.md` | Cut detection, contact sheets, turning a reel into numbered rules |
| `reference/2-storyboard.md` | The shot table format, shot kinds, the the eyewear edits as worked timings |
| `reference/3-generation-bank.md` | Identity anchor, world stills, start and end frame clips, product lock, prompt templates, fal |
| `reference/4-edit-in-remotion.md` | The kit, every effect and when to use it, recipes for each shot type |
| `reference/5-qa-and-ship.md` | QA checklist, render settings, showcase hand-off |
| `reference/rr-house-rules.md` | **Read this in any RR project**: what changes for Rozgaar Rhythms videos |
| `kit/` | Remotion starter: `fx.tsx` (the effect kit), `Hypercut.tsx` (a 180-frame skeleton), fonts, placeholders. `npm install && npx remotion studio` |
| `scripts/cuts.sh` | Reference cut list, rhythm stats and contact sheet |
| `scripts/conform.sh` | Clips to 1080x1920, 30 fps, all-intra for frame-exact seeking |
| `scripts/fal_run.py` | Runs fal job JSONs in parallel and logs each request (key from `FAL_KEY` or the project's `.env`) |

## Rules

- **Read the user's reference first, every time.** The the eyewear edit numbers are a starting point; a new reference sets its own.
- Storyboard before spend. Stills before video. Approve stills before clips.
- The product must be exact: name its critical details in every prompt, check every generated frame against the real product, and prefer real 3D renders or cutouts over AI redraws when the frame is about the product.
- Real people: use a face only when the user has confirmed the person agreed, or it is an AI character. Say so before shipping.
- Never print, log or commit API keys. `fal_run.py` reads `FAL_KEY` from the environment or a project `.env`, never from a shared file.
- Shared pages show unit prices only, never spend totals.
- No em dashes or en dashes in anything written for the user.
