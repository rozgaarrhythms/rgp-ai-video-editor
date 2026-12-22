# YouTube Long-Form: edit spec (F3 board walkthrough)

The edit side of format F3. Manvendra records himself walking one big board (screen +
face cam); this page says how that footage becomes a 16:9 YouTube master.
Upstream, the script, the board and the rundown are the CEO's:
`../RR Content Repository /Knowledge/longform-board-pipeline.md` (stage 7 of that
pipeline is this page) and `goal-formats.md` F3.

**Master:** 1920x1080, 30 fps CFR, 8 to 20 min.
**Not Type 4.** Type 4 is a scripted explainer with plates built in code. Here the
board *is* the visual; the edit cuts, syncs, frames and lands it.

---

## 1. Inputs

| Where | What | Notes |
|---|---|---|
| `YT Videos/_INBOX/raw/` | A-cam (face) takes, `<date>-<topic>-A-cam.mov` | Usually landscape 4K. The voice source |
| `YT Videos/_INBOX/screen/` | screen recordings, `<date>-<topic>-screen-NN.mov` | The board walk plus the LIVE ON SCREEN demos, in order |
| `YT Videos/_INBOX/notes/` | voice note or text with the topic and the board slug | Read it first |
| board output | `Visual Research Tool /visual-research/output/<slug>/board/rundown.md`, `assets.json`, `assets/` | Chapters, stops, KEY lines, **Editor** notes (where clips cut in) |

Run `python3 tools/yt_intake_check.py` first. It lists every file with duration,
resolution and fps, flags variable frame rate, and says what is missing. It is a report and exits 0,
even on an empty inbox; add `--strict` to exit 1 while anything is missing.

When the edit starts, move the inbox into `Main Files- RR/<NNN>-<topic>/Raw/`
and work there (`build/`, `data/`, `tools/` like every other video). The inbox
is empty again for the next shoot.

**Before any cut:**
- Normalise every file to true 30 fps CFR (`reference-av-sync-vfr`): screen
  recorders and phones are VFR and the container lies. Cut only from the
  normalised copies.
- Sync screen to A-cam by audio cross-correlation (the clap, or the screen
  recording's own mic). Lock them, then cut both together.

---

## 2. Structure

The rundown is the order. Never reorder chapters the rundown does not reorder.

| Segment | Length | Picture |
|---|---|---|
| Cold open | ~3:00 | Board zoomed out, then the first stops. Why now, proof, what you need, objections, the promise. Face bubble |
| Credentials | 0:20 to 0:45 | Full-frame A-cam |
| Chapters 1..N | 2 to 4 min each, about 8 to 10 | Board + face bubble. Each opens on the chapter frame (title box + summary) |
| CTA | 0:30 to 1:00 | Full-frame A-cam, then the payload repo / community link on screen |
| End screen | 3.6 s | `RR-End-Screen-16x9.mp4` (or `RREndScreenLandscape`), appended after the last word |

The opening frame is drawn: the zoomed-out board with him in the bubble, never a
fade from black (`feedback-frame-zero-drawn`).

**Cutting:**
- Remove dead air, false starts and retakes. Keep the last clean take of a line.
- Silence over about 0.6 s is trimmed down; breaths inside a sentence stay. Long
  form needs air, it is not a reel.
- **Every KEY line in the rundown survives the cut word for word.** If the take
  fluffs a KEY line and no clean take exists, flag it; never patch the words.
- Board pans between stops are kept when under ~1 s. A slow pan is cut to a
  straight cut on the settled stop.

---

## 3. Layout

**Base: the screen recording, full frame.** A Mac screen is 16:10 (2880x1800,
3456x2234). Crop it to 16:9 (trim top and bottom, usually the browser chrome and
the dock), then scale to 1920x1080. Never pad, never blur to fill
(`feedback-never-blur-to-fill`).

**Face bubble, bottom left, the whole walk:**
- 16:9 rounded rectangle, 400x225, corner radius 24, 40 px from left and bottom
- Cropped from the A-cam around the measured face centre (pull one full-res
  frame, find the face, derive the crop; never guess)
- 2 px hairline border at 20% white plus a soft shadow so it holds on a light board
- His room stays in the bubble; no matte, no cut-out (`feedback-keep-the-room`)
- The board's own layout keeps that corner clear. If a stop puts text there,
  push the post zoom up and right rather than move the bubble

**Full-frame A-cam** (bubble grows to full frame with a 0.4 s ease, the same
rectangle scaling, so it reads as a camera move):
1. The rundown's Editor note says so
2. Credentials and CTA
3. A story or opinion with no board reference for more than ~8 s
4. The screen holds still for more than ~10 s with nothing to read

Back to board + bubble the moment he points at the board again.

---

## 4. Clip inserts and b-roll

- **Source:** only what the rundown's Editor notes call for (`clip` blocks with
  URL and range, `assets/`), plus the LIVE ON SCREEN demo recordings. No stock.
- **Clips** cut in full screen at the point the Editor note names, bubble hidden.
  3 to 15 s, then back to the board.
- **Clip audio** muted unless the note keeps it. If kept, it plays in a pause in
  his read, never under his voice.
- **Labels:** every borrowed clip carries a source tag top left for its whole
  run (`youtube.com/@channel`, `github.com/org/repo`), Plus Jakarta Sans 600,
  28 px, on a black 80% pill.
- **Live demos** (`demo` stops) run as recorded, bubble on, with zoom rules below.
  Trim waiting (loading, typing a long path) with a straight cut, not a speed ramp.

---

## 5. Screen-recording zoom rules

The board already zooms live while he records. A post zoom is only for legibility.

- Zoom when text a viewer must read would be under ~24 px tall at 1080p (code,
  file content, a terminal, a small screenshot on the board).
- **Never zoom while the board is panning or zooming in the recording.** Wait
  until it settles, zoom, hold.
- Scale ceiling: the recording's own pixels. A 2880-wide capture zooms to 1.5x
  with no loss; a 3456-wide one to 1.8x. Past that it softens; don't.
- Ease in and out over 0.4 to 0.6 s (ease-in-out cubic). Hold at least 3 s, or
  until he moves on.
- Target: the active stop's bounding box from `layout.json`, or the cursor for a
  live demo. Keep the target clear of the face bubble.
- One zoom per stop. A second zoom inside a hold is a new stop.

---

## 6. Captions

- **No burned-in running captions.** Long-form viewers use YouTube's own CC.
- Deliver `<NNN-slug>.srt` timed to the final cut: whisper on the final mix,
  then a terms pass against the rundown (model names, repo names, file names).
  Speech to text writes pronunciation; fix only what you are sure of, in one FIX
  map, as in Type 6.
- **On-screen text is allowed only for:** a command or URL he says (`git clone ...`),
  and the chapter title card if the board's chapter frame is not on screen.
  Plus Jakarta Sans, top centre, clear of the bubble.

---

## 7. Chapters file

`<NNN-slug>-CHAPTERS.txt` beside the master, pasted into the description.

```
00:00 Intro
03:05 Who I am
03:40 1. Every AI starts from zero
06:12 2. Three words you need
...
18:30 Get the starter folder
```

- First line is `00:00`, at least 3 chapters, each at least 10 s, ascending
  (YouTube ignores the whole list otherwise)
- Titles come from the rundown's chapter headings, shortened if needed
- Times come from the final cut: the chapter's first word in the whisper
  alignment of the final mix, not from the timeline by eye
- The script validates the rules and refuses to write a broken list

---

## 8. Audio

- **His voice ships unprocessed** (`feedback-audio-and-specs`): no denoise, no
  de-esser, no compression. Levelling only, to about -14 LUFS integrated,
  -1 dBTP. Denoise a copy for whisper if the room is noisy.
- Voice is extracted by timestamp from the A-cam, joins get 6 ms fades.
- **Music is `bg-music.mp3`**, always, about 18 dB under the voice for the whole
  video, lifted about 10 dB after the last word to carry the end screen, faded
  over the final 2.5 s. The end screen's own track is silence.
- Final audio muxed with ffmpeg from `mix.wav`; Remotion's AAC lands 43 to 90 ms
  late. Verify the offset is 0 ms.

---

## 9. Thumbnail handoff

YouTube covers are **16:9, 1280x720** (the reel system's 9:16 canvas does not
apply). Covers are generated by Manvendra in ChatGPT from a prompt we write, under
the house cover rules: Plus Jakarta Sans, 2 to 6 words, one hero word, exactly
one red element, type layered behind and in front of him, oversized clothing.

Deliver beside the master:
- `THUMBNAIL-PROMPT.md`: three options, 16:9, every word and his face inside the
  centre 80% (YouTube's timestamp badge sits bottom right)
- `thumb-stills/`: 3 to 5 clean 1920x1080 PNGs, no text: the zoomed-out board,
  2 or 3 strong A-cam expressions, the single best proof on the board

Open gap (checked 29 Nov 2026): no 16:9 YouTube cover mode exists. The reel
cover tools in `../Thumbnail Designer/Type 2/tool/` (`new_release.py`) are 9:16,
and `THUMBNAIL-SYSTEM.md` / `thumb_prompt.py` named in CLAUDE.md are not on disk.
Until a 16:9 mode exists, the prompt is written by hand from the rules above and
handed to the Thumbnail Designer session.

---

## 10. Export

| | |
|---|---|
| File | `Main Files- RR/<NNN>-<topic>/<NNN-slug>-V<n>.mp4` (tracker naming) |
| Video | H.264 High, 1920x1080, 30 fps CFR, yuv420p, 16 to 20 Mbps VBR, `+faststart` |
| Audio | AAC-LC 320 kbps, 48 kHz stereo |
| Loudness | voice about -14 LUFS integrated, -1 dBTP |
| Beside it | `.srt`, `-CHAPTERS.txt`, `CAPTION.md` (YouTube description: hook, chapters, payload link, community link), `THUMBNAIL-PROMPT.md`, `RENDER-SPEC-V<n>.md` |

One master, no compressed copies. After the render: `python3.13
tools/tracker/tracker.py sync`, and add a `learning/` record when Manvendra signs it off.

**Check before calling it done:** a still from the final second is the end
screen; the music input is `bg-music.mp3`; A/V offset 0 ms; every KEY line is in
the transcript; the chapters file passes.

---

## 11. Scripts vs AI

Deterministic steps are scripts so they cost no tokens and never drift. Judgment
steps are AI, checked by a still or a contact sheet before render.

| Step | Who | Tool |
|---|---|---|
| Inventory the inbox, durations, VFR, what's missing | Script | `tools/yt_intake_check.py` |
| Normalise to 30 fps CFR | Script | ffmpeg (`reference-av-sync-vfr`) |
| Sync screen to A-cam | Script | audio cross-correlation *(to build)* |
| Transcribe, word timings | Script | whisper (as in `tools/type4/retime.py`) |
| Match KEY lines and chapter starts to the transcript | Script | aligner like `retime.py` *(to build)* |
| Silence trim, EDL | Script | `tools/type7/reel.py edl` logic, long-form thresholds |
| Pick the winning take of a repeated line | AI | reads transcript against the rundown |
| Bubble vs full frame per segment | AI | rundown Editor notes + the transcript |
| Clip and demo placement | AI | Editor notes, `assets.json` |
| Zoom targets and holds | AI, checked by stills | `layout.json` boxes, cursor |
| Face crop for the bubble | Script | measured face centre (`tools/cutout` Vision, or `face_rects.swift`) |
| Music bed, ducking, end screen, mux | Script | `reel.py audio` / `mux` logic |
| `.srt` + terms pass | Script, then AI on the FIX map | whisper + FIX map |
| Chapters file + validation | Script | from the alignment *(to build)* |
| Description, thumbnail prompt | AI | `Knowledge/caption-strategy.md`, thumbnail system |
| Tracker sync, render spec | Script | `tracker.py sync` |

*(to build)* marks the pieces that do not exist yet. They go in `tools/yt/`
when the first long-form footage lands, built against real files rather than
guessed. The composition is a new Remotion id (working name `LongBoard`) in
`Reels/rr-reel-template/src/LongBoard/`: base screen layer, bubble rectangle,
clip inserts, zoom keyframes, end screen.
