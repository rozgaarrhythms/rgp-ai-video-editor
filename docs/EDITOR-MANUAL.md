# RGP editor manual

The working manual behind the RR templates, kept in the author's own words. Start at [AGENTS.md](../AGENTS.md); come here for a Type's detail. "Manvendra" is the author.
Finished-video folders named in it (`Main Files- RR/...`) hold footage and are not in this repo.

Video editing, Reels, and YouTube content production workspace.

## What lives here

| Folder | Contents |
|--------|----------|
| `Reels/rr-reel-template/` | Remotion + video-use editing pipeline for 9:16 reels |
| `YT Videos/` | YouTube long-form content. Footage drops in `_INBOX/` (raw, screen, notes); check with `tools/yt_intake_check.py`; edit spec `Knowledge/video-type-youtube-longform.md` |
| `Editing Premiere File/` | Premiere project files |
| `Video editing tools/` | Standalone, shareable builders. One folder per tool |
| `Knowledge/` | Reel system docs, editing analysis, format research |
| `Reel_ref1.mp4` + `Reel_ref2.mp4` | Reference reels (analyzed via Higgsfield) |

## Reel Pipeline (current)

Source footage → `render_9x16.py` → 9:16 crop from 4K landscape (crop=1215:2160:1312:0) → split-screen segments (card top 60%, face bottom 40%) → concat → `out/reel.mp4`

Card animations built with PIL + ffmpeg → `edit/animations/build_cards.py`

## Brand Colors (RR)

- Red: `#F0313D`
- Dark: `#0D0D0D`
- Cream: `#F5F0E8`

## Fonts

- Helvetica Neue Black (900), headlines
- Helvetica Neue Medium (500), tags/labels
- Cormorant Garamond Bold Italic, editorial accent

## Format

Reels: 9:16, 1080x1920 @ 30fps
YouTube: 16:9, 1920x1080 (TBD)

## Video Types

Named, locked editing formats. Manvendra refers to these by number.

**Visual catalogue:** `Video-Architecture.html` in the project root (double-click it),
also live at (private link)

Every new type gets a plate on that page, same shape as Type 1 (frames, anatomy,
rules, build kit) so any two types can be compared. Update that page, never start
a second index.

### Type 1: Always Animation with Speaker
Landscape recording in, 9:16 reel out. Speaker cut out of his own room (Apple
Vision), stood in front of that room as a graded backdrop card, motion-design
asset above him changing every 3-5s locked to his spoken words.

- **Skill:** `rr-type-1` (global). Invoke it, do not re-derive the format.
- **Docs:** `Knowledge/video-type-1.md` + its plate in the catalogue above
- **Code:** `Reels/rr-reel-template/src/DesignSkills/`
- **Canonical build:** `Main Files /001-design skills/001-design-skills-V2.mp4`
- **Tools:** `tools/person_matte.swift`, `room_plate.py`, `prep_speaker.sh`,
  `measure_subject.py`, `build_captions.py`

Fixed: stage bands, type, colour, speaker treatment, caption position.
Per video: script, beat sheet, generated assets.

Each video lives in `Main Files /<NNN>-topic/` with its own `build/` and `data/`.

### Type 1.2: Always Animation with Speaker, light
Type 1 on a light ground. Bands, timing, motion, type, caption position and the
speaker cutout are **identical**. Only the palette changes.

```bash
npx remotion render DesignSkillsLight out/<name>-light-V1.mp4
```

Same component, one prop. `theme.ts` holds both palettes and emits every token
as a CSS custom property, so `C.red` is `var(--c-red)` and the Stage root picks
the ground. There is no second codebase, and adding the theme changed none of
the ~180 colour call sites.

- **Docs:** the "Type 1.2" section of `Knowledge/video-type-1.md` + its plate
- **Palette:** ported from `Video-Architecture.html`, not invented

The accent deepens to `#CF2029` on light. `#F0313D` reads 2.9:1 on beige and
fails; never carry a dark-mode accent onto a light ground unchanged.

**Trap:** tokens are `var()`, so `${C.red}22` is invalid CSS and fails silently.
Use `color-mix(in srgb, ${C.red} 13%, transparent)`.

### Type 2: Yap
A person sits and talks, 30-90s, vertical. **No effects at all.** The only
operation on the footage is removing the parts where nobody is talking. One-word
captions, opening title card, nothing else. This is the Manctum page's format.

- **Skill:** `rr-type-2` (global). Invoke it, do not re-derive.
- **Spec (authoritative):** `Knowledge/YAP-VIDEO-EDITING-GUIDE.md`
- **Docs:** `Knowledge/video-type-2.md` + its plate in the catalogue above
- **Code:** `Reels/rr-reel-template/src/Yap/`
- **Reference build:** the author's Gurgaon reel (not in this repo)
- **Tools:** `tools/yap_assemble.py`, `tools/yap_captions.py`

Banned: transitions, zooms, motion graphics, caption boxes, grading, stock.
**Never crop Manvendra's landscape take into a face-filling 9:16** (Manvendra rejected 077 V1 for it, 24 Nov 2026: "the face is super zoomed"). A 16:9 recording stays whole as a band with motion around it (Type 5/6 lineage), even if a brief asks for the crop.
Per video: which take of each line wins, the EDL, title wording, B-roll slots.

### Type 3: Prompt Reveal
"Here is the video, and here is the prompt that made it." A static four-zone
9:16 board: the AI video on top, a red COMMENT <WORD> bar, reference asset tiles
bottom left, the full prompt scrolling bottom right. Built for DM automation.

**Build it with the tool, do not hand-build it and do not re-derive the format:**

```
Video editing tools/Prompt reveal template/Start Prompt Reveal.command
```

Double click. Four inputs at localhost:7300 with a live 9:16 preview: main
video, comment word, 1 to 3 reference assets, prompt. Output lands in that
kit's `projects/<name>/`. Costs no tokens, needs no account, nothing leaves the
machine. The folder is self contained: zip it and it works on any Mac.

- **Docs:** `Knowledge/video-type-3.md` + its plate in the catalogue above
- **Canonical code:** the kit's `template/src/PromptReveal/index.tsx`.
  `Reels/rr-reel-template/src/PromptReveal/` is a Studio-only second copy
- **Reference build:** the kit's `projects/test/test-V1.mp4`

Fixed: safe-zone grid, colours, Menlo, scroll easing, build-in stagger.
Per video: the four inputs. Asset count is the only geometry that varies.

The kit ships **no Helvetica Neue** on purpose. It is licensed to RR and the
folder is meant to be handed to other people. Never add it to a shareable kit.

### Type 4: Long Form Edit
The first RR format that is not 9:16. A 1920x1080 YouTube master, five to eight
minutes, for the AI News IP. Cream explainer plates alternating with a near-black
stage for the presenter and for borrowed footage.

- **Docs:** `Knowledge/video-type-4.md` (includes the reference read frame by frame)
- **Code:** `Reels/rr-reel-template/src/LongForm/`, composition id `LongForm`
- **Pipeline:** `tools/type4/`, see its README
- **First build:** `Main Files- RR/006- Fruit Fly Brain/006-fruit-fly-brain-BLOCKOUT-V1.mp4`

Seven scenes: `talk` `plate` `doc` `source` `montage` `card` `endcard`, plus twelve
plate layouts. Every beat is exactly one scene.

**Nothing is hand-timed.** The script is parsed to beats, macOS `say` reads a
throwaway scratch track, ffprobe measures it, and the cut is built from those
numbers. Estimating from words per minute drifts the pictures behind the voice by
minute four. When Manvendra records, `retime.py` runs whisper word timings on the real
read and the cut re-flows.

```bash
python3 tools/type4/parse_script.py "<script>.md" -o beats.json
python3 tools/type4/scratch_vo.py beats.json --voice Aman --rate 180
#   assign every new beat a scene in tools/type4/scenes.py
python3 tools/type4/emit.py                # writes beats.ts AND PROMPTS.md
cd Reels/rr-reel-template && npx remotion render LongForm out/<name>.mp4
```

`tools/type4/scenes.py` is the only hand-authored file, and it holds the asset
registry. `emit.py` generates the composition data and Manvendra's `PROMPTS.md` from
that one source, so the slot the code expects and the filename in the brief
cannot drift apart.

**The blockout renders before any asset exists.** Missing images draw a named
slot; talking-head beats are black cards carrying the direction, the line and the
seconds to fill. Review pacing there, before anything is shot.

The accent is `#CF2029` on the cream ground, not `#F0313D`. Same contrast trap as
Type 1.2. `#FFD54A` is the one colour added beyond the RR palette, confined to the
document highlight.

### Type 5: In-Frame Motion
The speaker is **not** cut out. The landscape recording stays whole and the edit
reframes it between 16:9, 1:1 and 4:5 inside one 9:16 stage, with motion design
taking whatever room the current ratio leaves. For shoots where the room is the
point and a Type 1 matte would delete it.

- **Docs:** `Knowledge/video-type-5.md` + its plate in the catalogue above
- **Code:** `Reels/rr-reel-template/src/LinkedIn/`, composition id `LinkedInTool`
- **First build:** `Main Files- RR/Linkedin Automation Tool /build/linkedin-automation-tool-V1.mp4`
- **No tools directory.** Three ffmpeg crops, whisper, `tools/build_captions.py`

**The one invariant:** every footage card shares a left edge, a width and a
bottom edge at y=1396. Only the top edge moves, and the progress bar is drawn on
that edge. A 16:9 to 4:5 change then reads as a camera decision, not a cut.

```
wide    16:9   h 567     square  1:1   h 1008
tall    4:5    h 1260    motion  card hidden
```

Graphic size is the inverse of footage size: `wide` gets the 508px band above
the card, `square` and `tall` get a 250px lower third on the card's own bottom,
`motion` gets the whole frame and must stay short.

**There is no full-bleed 9:16 layout, on purpose.** It discards 68% of the frame
width and deletes the room. 4:5 is the tightest the format goes.

Crops are measured, never guessed: pull one full-resolution frame, find the face
centre in master pixels, derive all three crop origins from that number.

**Trap:** a `<Sequence>` rebases `useCurrentFrame()` to its own start. Anything
hanging off the live card rectangle needs the film's absolute time, so beats are
sliced with a frame comparison in `GraphicsLayer` instead. Wrapped in Sequences
it renders silently and every overlay lands in open air.

### Type 6: Caption Motion
1920x1080 YouTube master where the **captions are the subject**, not the label.
Type 5's reframing on Type 4's landscape stage.

- **Docs:** `Knowledge/video-type-6.md` + its plate in the catalogue above
- **Code:** `Reels/rr-reel-template/src/CaptionMotion/`, id `CaptionMotion`
- **Tool:** `tools/type6/build_caption_cards.py`
- **References:** `Knowledge/type6-refs/`
- **First build:** `Main Files- RR/MCP vs CLI/mcp-vs-cli-TYPE6-V1.mp4`, 2:57

**The caption rule is the format.** A phrase is never one uniform style: small
light connectives around exactly **one** word in heavy italic serif with a
gradient. One card, one hero, never two. RR already owned the pairing since
Type 1, Helvetica Neue plus Cormorant Garamond Bold Italic.

Cards end on a sentence, always; then on a clause; then on a hard ceiling of
**four words, 2.1 seconds**. Anything under 0.75s folds into its neighbour.

Four layouts: `full`, `right` and `left` (9:16 card, 545x968, rounded 26, 56px
pad, the other half for graphics), and `motion`. Blocks change every 4 to 14
seconds; caption cards change every second. **They run on different clocks on
purpose**, because a frame that changed with every card would strobe.

**Never blur to fill a frame.** The first pass cropped this 16:9 recording to
9:16 and filled the sides with a blurred copy; Manvendra rejected it and the rule
generalises: blur is what you reach for when the frame is the wrong shape, so
fix the shape. A 16:9 recording gets a 16:9 master.

**Trap, and it costs a render:** `background-clip: text` only paints the
gradient inside the element's background box. With `line-height` below 1 that
box is shorter than the glyphs, so every descender goes unpainted and the
caption looks cropped along the baseline. Fix with `line-height: 1.05` plus
`padding: 0.05em 0.18em 0.32em 0.05em` and a matching negative margin. Applies
to any gradient-filled type in any format.

**Trap:** speech to text writes pronunciation. Whisper heard this video's own
title as "NCP versus CLI". Corrections live in one `FIX` map in the builder, and
only go in when you are certain.

### Type 7: Mechanism Motion
Motion design carries the video, not text design. Every beat is a **mechanism**
drawn in code (nodes, ports, wires with travelling packets, gauges, lattices,
dimension lines) or a **proof**: a real repo page, blog or official demo held up
in a titled Window. Near-black stage, hairline white, red rationed. Born on Jev
Video 2, locked on Top 6 Repos of the Week.

- **Docs:** `Knowledge/video-type-7.md` (the decision method, read it first)
- **Kit:** `Reels/rr-reel-template/src/Type7/` (theme, geometry, primitives,
  speaker, shell). Import from it; do not copy it again
- **First build:** `src/Jev2/`, frozen. `Main Files- RR/Jev video 2/build/011-jev2-motion-V1.mp4`
- **Second build:** `src/Top6/`, id `Top6`, `Main Files- RR/top_6_repo_of_the_week/build/012-top6-repos-V1.mp4`
- **Third build:** `src/Dots/`, id `Dots`, `Main Files- RR/Open AI- Dots/016-openai-dots-V2.mp4`.
  Motion beats built with `/brag` (slim mode on Opus); the product's own characters ride the wires as the packets
- **Per-video tools:** `<video>/tools/` holds `face_rects.swift`, `prep_media.py`,
  `scenes.py` (the only hand-authored file), `emit.py`
- **Shared engine (12 Oct, 026-028):** for talking-head renders, `tools/type7/reel.py "<folder>" edl|media|transcribe|faces|emit|audio|mux|sync`
  reads `<folder>/video.json` + `tools/scenes.py`; scenes import `src/Type7/reel.tsx` (`<Reel>`, Lower, Slam, CommentCta, wordAt). Sync step needs `python3.13`

**The rule:** `draws` names a mechanism or a proof, never a sentence. A fact he
asserts gets a mechanism, a fact he cites gets a proof, him being him gets a
speaker frame. Marks land on the word that names them.

The speaker is ONE full-frame video under a moving rectangle
(`off wide square tall hero pip`), so a shape change morphs like a camera move.
Never cut out on a real location. Type floor: labels 22-24, caption 31.

### Type 8: Checklist
A green screen read of a list. Him keyed into the bottom half of the print beige
ground; every item a floating chip above him, red on its first word, green tick
on its last. Headline on top until the CTA, then a follow card in the same box.
Born on 029 Client Handover Checklist (Prerequisite Checklist IP).

- **Docs:** `Knowledge/video-type-8.md` + its plate in the catalogue above
- **Kit:** `Reels/rr-reel-template/src/Type8/` (`layout.ts` geometry, `film.tsx`, `icons.ts`)
- **Tools:** `tools/type8/key.py` (green screen key), `tools/type8/checklist.py`
  (checklist.json + transcript -> `src/<Video>/data.ts`); trim/audio/mux via `tools/type7/reel.py`
- **Reference:** composition `Type8Demo`. 029 V1 and `src/Handover/` are frozen WITH the safe zone bug

Per video only `checklist.json` changes: headline, labels (max 26 chars), lucide
icon names, the first words he says per item, the CTA words, and `"theme": "dark"`
for the near-black version (032, 033). Chip size steps down on its own for long lists. He is scaled to
0.75 (never edge to edge, his head reads oversized) and dropped until his chest,
not his neck, sits above y 1500; his waist fades into the paper.

**The safe zone is checked in code.** `checkLayout()` throws before the first
frame if a chip (at its pop), the headline, the card or his face leaves
x 80 to 1000, y 250 to 1500, or crosses x 887 below y 860. Never loosen the
check to make a render pass; shorten the words.

**Every checklist video also gets a PDF giveaway** (Manvendra, 14 Oct 2026). Beside the
video: `checklist-pdf.json` (per item `who` agent|you|both, `why`, `do`; plus `title`,
`mode` audit|rules, `intro`), labels identical to checklist.json and in order.
`python3 tools/type8/checklist_pdf.py "<folder>"` (or `--all`) writes
`<NNN-slug>-CHECKLIST.pdf`: page 1 tells the reader to drop it into Claude Code / Codex
with a paste-in prompt, page 2 tells the agent how to run it, last page is the report
table. Branded RR + Manvendra Kumar, clickable Instagram / YouTube / LinkedIn / X (the
`SOCIALS` list in the script). `reel.py mux` builds it automatically before the tracker
sync, and the posting bot's Telegram package attaches it. Write the JSON with the caption.

### POV 1.1: Phone on a Real Screen, and Type 9: Walk and Talk (code PRESENT)

Both were thought lost in the 15 Nov format, but **the code is on disk** (checked 24 Nov 2026):

- **POV 1.1:** `src/POV/`, `tools/pov/` (make_stage.py, build.py), `Knowledge/video-pov-1.md`. First build 043 POV SNOTE Launch
- **Type 9 Walk and Talk:** `src/Walk/kit.tsx` (Card, Say, Pix, Sprite, Proof, Meme, Ident, Head, Caption, Pin, WalkFilm),
  `src/Mischief/` (064, not registered in Root), `tools/walk/` (build, proof, proof_dom, gen_sfx), `public/walk-sfx`,
  `public/walk-memes`, `Knowledge/video-type-9.md`. It compiles. 076 Runway Solaris reuses the kit for a white,
  full-screen card world mixed with 075's collage moves (`src/Solaris/`)

The plates in `Video-Architecture.html` remain the spec. Use the code, don't rebuild it.

### RGP Motion Builder: faceless VO, every picture in code
Manvendra records only a voiceover; every visual is a Remotion motion graphic placed on his words. First build 080.

- **One command:** `python3 tools/motion_builder/build.py "<folder>" --vo <file>` (or `--placeholder`).
  VO → faster_whisper word times → `data/timeline.json` → composition `MB<id>` → bg-music mix → mux → checks
- **Per video:** `motion.json` is the only hand-authored file (title, beats with demo preset + line, CTA)
- **Code:** `Reels/rr-reel-template/src/MotionBuilder/` (`demos.tsx` = the preset library, 19 Before/After UI demos)
- **Docs:** `Knowledge/video-type-motion-builder.md` (run it, add a demo, the presets)

### Build with AI episodes: one command (`tools/bwai/`)
Manvendra's "Build with AI · in your sleep" series (122 Ep 1, 125 Ep 2) is a template since 8 Dec 2026. Per episode the
only hand-written file is `episode.json` (clip order, drops, hook, beats with `match` phrases, phone points, keyword,
repo). `python3 tools/bwai/build.py "<folder>"` does prep, whisper, auto cut, media, render (`BuildWithAI`),
mix, mux, QA and tracker. 125 re-renders through it cold in 4.0 min. **Read `tools/bwai/README.md` first.**

### Faceless Reel: voiceover + motion from one JSON (`tools/faceless/`)
Since 9 Dec 2026, every faceless VO reel (124/126 style) goes through this tool instead of getting bespoke Opus cards.
Per video the only hand-written file is `reel.json`: beats {spoken, card, anchor_word, props} + caption + keyword + credits.
`python3 tools/faceless/build.py "<folder>"` runs Kokoro af_heart 1.2 (one wav per beat), whisper, the
`Faceless` composition (generic cards in `src/Faceless/`), mix (bed >= 21 LU, -14 LUFS), mux, CAPTION.md, QA
(`data/qa.json`, `work/qa_sheet.jpg`). 126 rebuilt cold in 1:45. A cheap model fills reel.json with
`tools/faceless/fill_prompt.md`; Claude writes the script and does QC. **Read `tools/faceless/README.md` first.**

## 3D shots: the Blender pipeline (`tools/blender/`)

Headless Blender 5.3 + EEVEE renders 9:16 3D shots from parameterised presets
(`title_reveal`, `turntable`, `iso_diagram`). A repeat look is a JSON file and one command,
no model: `python3 tools/blender/render.py <preset> --params p.json --out shot.mp4`, or
`--storyboard <file>.md` for every shot (template `tools/blender/storyboard.md`). Shots are silent;
the edit adds voice, bg-music and the end screen. Only a look with no preset needs AI, once.
**Read `Knowledge/blender-motion-pipeline.md` first**, including how to add a preset.

## Instagram safe zone, every 9:16 video (HARD RULE)

Manvendra, 12 Oct 2026, from his phone: 029 V1's headline sat under the Instagram
header and its chips were cut at both edges. Two separate losses:

- UI overlay (`Safeguarding Rules/04-Safe-zone-guide.png`): top 250, bottom 420,
  right 55, and right 193 below y 860 (like, comment, share)
- Phone crop: a 19.5:9 phone fills its height and cuts **~51 px off each side**

Text, graphics and his face live in **x 80 to 1000, y 250 to 1500**, nothing
right of x 887 below y 860. Check a still with these guides before any render.

## The transition and effect library

`Video-Effects-Transitions.html` at the project root (double-click it), also live at
(private link) . The companion
to the architecture catalogue: that page is the grammar, this one is the vocabulary.

- **130 transitions** in 13 families, **161 effects** in 13 families, every one with a
  live demo running on 004 (light ground) against 001 (dark ground)
- Each card carries the Premiere, After Effects, Resolve, Final Cut, CapCut and ffmpeg
  name for the same thing, plus what to use it for and what not to use it for
- **CapCut's names are CapCut's own inventions.** "Fever Damage 2" is a chroma shift,
  a red grade, a vignette and noise. Every name from Manvendra's CapCut recording is aliased
  onto the standard operation, so searching it lands on the right card
- Editorial cuts (J-cut, L-cut, match cut) and the pure-time effects draw a **timeline**,
  not a picture, because a J-cut is not something that happens to pixels

**Machine-readable half:** `Knowledge/fx-registry.json`. Read it before building; do not
re-derive a transition. Manvendra picks by ID:

```
RGP: apply TR-WCM-01 @ 00:04.2 dur=0.4 dir=left
RGP: apply FX-GDD-01 @ 00:04.2-00:07.0 amount=55
```

Every entry carries its **house rules**: which of Type 1, 1.2, 2 and 3 permit it. Type 2
permits `TR-EC-01` Hard Cut and nothing else, and no effects at all.

**Rebuild** with `python3 tools/fx/build.py`. Source of truth is
`tools/fx/data_transitions.py` and `tools/fx/data_effects.py`; the HTML and the JSON are
both generated from them, so they cannot drift. Add a row there, never to the HTML.

## Copying motion from a video link: reanimate

Manvendra sends a link, we copy the motion. Skill `reanimate` (global, symlinked into
`.claude/skills/`), plus `yt-dlp` to pull the link. **Read `Knowledge/reanimate-workflow.md`
first.** Our copy is a Remotion render, not a web page, so both sides go through the
skill's video path (`frames.ts` then `compare.ts`), never `capture.ts` on the copy.
Default is motion-faithful: copy timing, stagger and easing, then re-skin in RR's
font, palette and safe zone. Evidence lives in `.reanimate/<name>/`.

**Every reference gets its moves named** in `Knowledge/motion-lexicon.md` (ML- IDs beside the FX library's IDs,
plus why each move works). The cut-out collage style is a kit: `src/Collage/kit.tsx`, first build `src/OneInsult/`
(075). Cut-outs: `tools/cutout/cutout <in> <out.png>` (Apple Vision subject lift; `--person` keeps the one person
under the crop centre in a group photo). Assets come from the visual researcher and must not be ones the reference
used. A copy with new pictures is judged by cut times and side-by-side sheets, never by pixel mismatch.

**The Motion Log** (`Knowledge/motion-log/index.html`, live at
(private link)) is Manvendra's memory log of this process: one entry per
reference, one row per named move, reference clip beside ours, status copied / partial / review. Every
reanimate job adds its entry there (clips in `clips/<NNN>-<key>-ref|ours.mp4`, rows in `MOVES`). Never start
a second log.

## House font: Plus Jakarta Sans for everything (HARD RULE)

Manvendra, 3 Oct 2026: every piece of type set on screen, graphics, labels, chips,
headings, readouts and **every number**, is Plus Jakarta Sans (any weight 200
to 800, roman or italic). The only exemption is a locked Type's caption
style (Types 1 to 6 keep theirs); everything else in those videos is Jakarta.

- Files: `public/fonts/PlusJakartaSans-Var.ttf` + `-Italic-Var.ttf` (OFL),
  family `PlusJakartaSans`, registered in `src/brand.ts`; stack is `BRAND.fonts.house`
- The Type 7 kit's `FONT.mono` / `FONT.sans` point at it. Max weight 800
- Locked caption components name their legacy face explicitly (`BRAND.fonts.sans`)
- Never Menlo, Helvetica or a system font for new graphics

## Every video uses bg-music.mp3 and ends on the RR end screen (HARD RULE)

Manvendra, 2 Oct 2026: "we will always use this music", and every video ends on the
end screen. No exceptions for any Type or tool; a skill's bundled music (e.g.
/brag's) is never used unless Manvendra names a track for that video.

- **Music:** `bg-music.mp3` in this root. Bake it ~18 dB under the voice, lift
  it ~10 dB after the last word to carry the end screen, fade over the final
  2.5 s. The end screen's own audio track is silence
- **End screen:** `RR-End-Screen-9x16.mp4` / `RR-End-Screen-16x9.mp4` (PNGs
  beside them), or in Remotion `RREndScreenVertical` / `RREndScreenLandscape`
  from `src/RREndScreen`, 108 frames (3.6 s), appended after the last beat
- **Check both before calling a video done:** the mix's music input is
  `bg-music.mp3`, and a still from the final second shows the end screen

## Every video also gets a caption

The Instagram description, not the on-screen caption. Fixed shape, one blank line
before the keywords and two before the hashtags:

```
<body>

[keyword, keyword]


#tag #tag #tag
```

Strategy in `Knowledge/caption-strategy.md`. Save as `CAPTION.md` beside the
video. **If the video asks people to comment a specific word, that word must be
in the caption**, because it is the DM automation trigger. An open ask like "put
it in the comments" is not a trigger; never invent one the video does not say.

## The learning index

`learning/` holds one JSON per finished video: shoot conditions, settings used,
decisions with their measurements, problems with their fixes, and Manvendra's verdict.

**Query it before starting a new build**, so the next video starts from the last
one's calibration:

```bash
python3 learning/query.py "handheld"     python3 learning/query.py --problems
python3 learning/query.py --settings 2   python3 learning/query.py --count
```

Add a record after every finished video. This is the learning graph, and it is
structured data on purpose: at 9 decisions on record, retrieval is the right
mechanism and fine tuning is not. Revisit that around video 40 to 50.

