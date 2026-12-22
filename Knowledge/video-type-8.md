# Type 8: Checklist

He reads a list on a green screen. He is keyed into the bottom half of the print beige ground, and every item is a floating chip above him: red on the item's first word, green tick on its last. The headline holds the top until the CTA, then a follow card lands in its box. Born on 029 Client Handover Checklist (12 Oct 2026), the first green screen shoot and the first Prerequisite Checklist IP video.

Catalogue plate: `Video-Architecture.html`, Type 08.

## Light or dark

One field in checklist.json: `"theme": "dark"` (default light). Manvendra, 13 Oct: dark mode for 032/033.

| Role | Light (print kit) | Dark |
|---|---|---|
| Ground | beige paper #EFEADD, grid, grain | near-black #0A0A0C, the same grid in 4% / 1.8% white, soft top light |
| Ink | #0D0D0D | #F5F2EC |
| Red (number, live chip) | #CF2029 | #F0313D (fails on beige, reads on black) |
| Done | #E2F3E7 fill, #1E9A50 line | 13% green glass, #2FBF6B line, #3DDC84 text |
| Follow card | white, ink edge | #141418, cream edge; red offset shadow in both |

**His bottom edge blends into the ground** (Manvendra: "blend in my crop from bottom"): a 260 source px mask on the cutout, plus a ground-coloured gradient from y 1560 to the frame bottom. Both start below the 1500 safe line, so his chest stays clean.

## The safe zone is the format

029 V1 was built with the headline at y 150 and chips at x 46 to 1034. On Manvendra's phone the Instagram header sat over the headline and the chips were cut at both edges. Two separate losses, both measured:

| Loss | Source | Numbers (1080x1920) |
|---|---|---|
| UI overlay | `Safeguarding Rules/04-Safe-zone-guide.png` | top 250, bottom 420 (y 1500 down), right 55 above y 860, right 193 below it |
| Phone crop | Manvendra's screenshot of V1, 12 Oct | a 19.5:9 phone fills its height and cuts **~51 px off each side** |

So: **content in x 80 to 1000, y 250 to 1500, nothing right of 887 below y 860.** This applies to every RR 9:16 video, not only Type 8; Type 8 is the first to enforce it in code.

`src/Type8/layout.ts` holds the numbers and `checkLayout()` runs before the first frame renders. It checks every chip grown by its tick pop and bob, the headline block, the follow card with its offset shadow, and his face (head top to chin). A violation throws and names the box. It also fails labels over 26 characters and headline lines over 34: rewrite them, never shrink the type.

## Anatomy

| Band | Y | What |
|---|---|---|
| Keep out | 0 to 250 | Paper only |
| Headline | 268 to 372 | Two lines, Plus Jakarta Sans 800, 46 px. `*15 things*` red, `_fix_` red then green at the end |
| Progress | 392 to 422 | Bar 280 px + `NN/15 FIXED` |
| List | 444 to ~900 | Chips 434x50, gap 8, columns at x 96 and 550, label 23 px. Left column gets ceil(n/2) |
| Him | head top 1070 | Keyed crop at scale 0.75 (900x810), head centred on x 540; chin ~1327, mid-chest ~1454, lower 200 source px fade out (1634 to 1784) |
| Keep out | 1500 to 1920 | Handle and caption over his chest |

The right column is the shorter one and must end above y 860; the left one runs down to 40 px above his head. `listGeom()` picks the **largest chip from 50 px down** that fits both: 15 items = 8 + 7 and 16 = 9 + 7 at 50 px (030, 031, 033), 19 = 11 + 8 at 44 px (032), 20 = 12 + 8 at 42 px (035, the longest so far). Font, icon tile and badge scale with the chip. Below 40 px it throws: cut items.

## Chip states

| State | When | Look |
|---|---|---|
| waiting | before its first word | sheet fill, hairline border, grey line icon, dashed empty check |
| live | first word | white, 2.5 px red border, 5 px red offset shadow, red icon tile, 1.024 pop |
| done | last word before the next item + 0.08 s | #E2F3E7 fill, #1E9A50 border and icon tile, check badge pops with a ring burst, 1.04 pop |

Chips bob 4 px on their own phase. No tick SFX (sound design rule).

## Pipeline

```bash
F="Main Files- RR/<Folder>"   # Raw/<green screen>.mp4, video.json {"raw","pub","src"}
python3 tools/type7/reel.py "$F" edl          # silence trim
python3 tools/type7/reel.py "$F" media        # voice.wav (speaker.mp4 is not used)
python3 tools/type7/reel.py "$F" transcribe   # whisper words -> data/cut16k.json
python3 tools/type8/key.py "$F" probe      # stills + head top per frame; check the key and framing
python3 tools/type8/key.py "$F" render     # public/<pub>/speaker_key.webm (VP9 + alpha)
#   write $F/checklist.json (headline, items: label/icon/says, cta, follow, head_top)
python3 tools/type8/checklist.py "$F"         # src/<src>/data.ts (+ index.tsx first time); register in Root.tsx
python3 tools/type7/reel.py "$F" audio        # bg-music 10 LU under, lift after last word
cd Reels/rr-reel-template
npx remotion still <Src> /tmp/g.png --frame=300 --props='{"guides":true}'   # look at it with the IG guides
npx remotion render <Src> "../../$F/work/render.mp4" --crf 14
cd ../.. && python3 tools/type7/reel.py "$F" mux "$F/work/render.mp4" "$F/<NNN>-checklist-<slug>-V1.mp4"
python3 tools/type7/reel.py "$F" sync "$F/<NNN>-checklist-<slug>-V1.mp4"
```

`says` in checklist.json is the first two or three words he says for that item, spelled the way whisper wrote them (031: "hard coded your", "set chorus to", "left two"). The label is what goes on screen, so mishearings never show. A line between the last item and the CTA (031: "Ask Claude to find every one") goes in `end` so the last chip ticks before it. The tick time comes from the last word before the next item, so whisper mishearing a word inside an item ("env variable" heard as "nvarib") cannot shift anything.

**Scale and placement (Manvendra, 12 Oct):** not edge to edge. Edge to edge makes his head read oversized and leaves only head and neck above the caption line. He is scaled to 0.75 and dropped until his mid-chest sits above y 1500. The source ends at his waist, so his last 200 source px fade into the paper; the check fails if that fade would start inside the safe area.

The kit's speaker numbers are measured in crop pixels on 029 (`SPK` in layout.ts: head top 128, chin 470, mid-chest 640, head centre x 578). `key.py probe` prints head top and head centre per sampled frame; if a new shoot frames him differently, update those numbers, or set `head_top` / `speaker_scale` in checklist.json, and let the check confirm.

## Key

**Head levelling (030/031):** Flow renders each 10 s part at its own framing height (031: head top 170, 99, 132 px). Keyed onto a still ground he would jump ~50 px at every join. `key.py render` first tracks the head top on every frame, finds shots where 10-frame medians step by more than 9 px, and shifts each shot so the head sits at 128 px in the crop (the number `SPK.head` is built on). Inside a shot nothing moves, so his own nods stay.


Colour difference: alpha from `g - max(r, b)`, ramped 0.025 to 0.11. It keys an unevenly lit screen in one setting because it measures how far green leads, not distance to one green. Largest blob only, holes filled, 3x3 erode (kills the ear fringe), 0.7 px soften, despill clamps green to max(r, b). Crop x 360 to 1560 of the 1920 source.

## Comment card, unit, install PDF (039, 21 Oct 2026)

- **Comment card.** When he says a trigger word, `"comment": {"word": "HERMES", "send": "send you", "note": "..."}` in checklist.json swaps the follow card for a comment field in the same box: the word types from the CTA, SEND presses on the first word of `send`. Same safe-zone box, so `checkLayout()` covers it.
- **`"unit"`** replaces FIXED in the `NN/NN FIXED` progress label (039: ADDED, for a list of tools).
- **Minimum live time.** Each chip stays red at least 0.4 s before it ticks (capped at the next item), so one-word items read.
- **PDF mode `install`** for lists of tools: the agent asks which ones you want, reads each README, says what each can reach, installs one at a time. Items may carry `"url"` (clickable under the item); `"tools"` overrides the cover's agent chips.
- **Hand cuts** for a clone stumble go in `data/edl.json` after `reel.py edl`; then run media, transcribe and key render again, never edl.

## Per video

Recording, `checklist.json`, head top if the framing changed, caption (`CAPTION.md`), cover (Thumbnail Designer Type 2). A comment box replaces the follow card only if he says a comment word; never invent a trigger.

## Reference build

- `Main Files- RR/Client Handover Checklist/029-checklist-client-handover-V1.mp4` is V1 as shipped, **with the safe zone bug**. Its code `src/Handover/` is frozen.
- `Type8Demo` (`src/Type8Demo/`) renders 029's data through the corrected kit. It is the install check and the layout reference.

## The PDF giveaway (since 14 Oct 2026)

Manvendra: the checklist IP works, so every checklist video ships a PDF the viewer can download and hand straight to
Claude Code, Codex or any coding CLI.

- **Input:** `<folder>/checklist-pdf.json`: `title`, `mode` (`audit` checks and fixes the project; `rules` writes
  CLAUDE.md + AGENTS.md, used for 030), `intro`, and per item `label` (must equal checklist.json, same order),
  `who` (`agent` / `you` / `both`), `why` (one line), `do` (what the agent does). No em or en dashes; the script refuses them.
- **Build:** `python3 tools/type8/checklist_pdf.py "<folder>"` or `--all`. Headless Chrome, Plus Jakarta Sans,
  A4. Runs on its own inside `tools/type7/reel.py mux` when the JSON exists.
- **Output:** `<NNN-slug>-CHECKLIST.pdf` beside the video. Cover (ink ground, headline from checklist.json, how to
  use, paste-in prompt, socials), agent rules, the items with checkboxes, report table, follow card.
- **Socials** (clickable, from the posting project and Manvendra's CV): instagram.com/rozgaarrhythms, YouTube channel
  UCXxtbhjS3mZmFcrd-XFArVw, linkedin.com/in/manvendra-kumar-, x.com/rozgaarrhythms. One list, `SOCIALS` in the script.
- **Telegram:** the posting bot's package sends it after the thumbnail. 029 to 033 were sent on 14 Oct by hand.

