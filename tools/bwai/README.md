# Build with AI: one-command episodes

Ep 1 (122) and Ep 2 (125) were hand-built by Opus and took about an hour each. This tool folds everything
they did into one script and one Remotion composition (`BuildWithAI`). Per episode you write **one file**,
`episode.json`. Any model can run it.

**Measured on 8 Dec 2026 (M4 Pro, concurrency 4):** Ep 2 re-rendered from raw 4K clips with no caches in
**4.0 min** end to end: prep 28 s, transcribe 41 s, cut 22 s, media 6 s, render + mix 136 s, mux / QA 5 s.

## Make an episode

1. **Drop the clips.** Make `Main Files- RR/<Topic> Build With AI EpN (NNN)/Raw Talking head/` and put in:
   - Manvendra's selfie takes (iPhone `.MOV`, any rotation)
   - phone screen recordings and desktop captures
2. **Write `episode.json`** in the episode folder. Copy `tools/bwai/episode.example.json` and see the fields below.
3. **Run it:**
   ```bash
   python3 tools/bwai/build.py "Main Files- RR/<episode folder>"
   ```
   The result is `<slug>-V<n>.mp4` in the folder. The script prints the wall-clock time and registers the video in the tracker.
4. **Look** at `work/qa_sheet.jpg` (one still per beat) and read the QA issues it prints (also saved in `data/qa.json`).
5. **Re-cut or re-time:** edit `episode.json` and run the script again.
   - Clip proxies and transcripts are cached, so a re-run costs about 3 minutes, mostly the render.
   - Beats follow the words, so a new cut re-times every card with no hand edits.

### Useful flags

```bash
--out work/test.mp4        # write somewhere other than the next V<n> (paths under work/ are ignored by the tracker)
--no-render                # stop after media; preview in Studio: npx remotion studio, composition BuildWithAI
                           #   (Studio's default props = the last episode built)
--only resolve,media       # run some steps only: prep transcribe cut words resolve media render mix mux qa register
--concurrency 6            # Remotion render threads (default 4)
```

## What each step does

| Step | What |
|---|---|
| prep | Each selfie take becomes a 1080x1920 30 fps CFR proxy (`work/clips/`). Rotation is applied and the frame is scaled to fit, **never cropped** (the 077 rule). |
| transcribe | faster-whisper `medium.en` word times, cached by file hash in `work/transcripts/`. The prompt includes the product names plus your `names`. |
| cut | Builds the EDL automatically. Trims lead and trail silence, applies your `drop` ranges, and removes fillers (um, uh) and restarts ("whatever whatever" keeps the second). Pauses over 0.30 s squeeze to 0.18 s. If the cut runs over `target_s`, the thresholds tighten. Writes `data/edl.json`, `speaker.mp4` and `voice.wav`. |
| words | Maps clip words onto the cut and fixes product names (Memora, Notion, GitHub, iPhone, Claude Code, Codex, yt-dlp, FFmpeg, plus `fix`). A clip's `text`, if given, is aligned onto whisper's times. |
| resolve | Turns every `match` phrase into cut seconds and writes `data/props.json`. A phrase it can't find stops the build and prints the words near that point. |
| media | Retimes the phone, desktop and teaser clips to the words, converts 60 to 30 fps, applies blur boxes, and **mutes** them. Audio stays only with `keep_audio`. |
| render + mix | Run in parallel. Remotion renders muted. The mix puts the voice over `bg-music.mp3` at least 21 LU under (default 23), lifts it 10 dB after the last word and fades over 2.5 s. Master: -14 LUFS, true peak at or below -1.5. |
| mux | ffmpeg, so audio starts at 0. Remotion audio is never used. |
| qa | Checks the duration, A/V sync, loudness and the music gap. Phone tags and `hold` screens must stay up at least 1.2 s. On card beats it also looks for white card pixels outside x 60 to 1020, which would mean a card is cut off. |
| register | Runs `tools/tracker/tracker.py sync`. |

## episode.json

**Top level:**
- `ep`: episode number.
- `slug`: output name, e.g. `130-topic-build-with-ai-ep3`.
- `target_s`: how long the cut should aim for.
- `names`: extra words for the whisper prompt.
- `fix`: `{"heard": "Shown"}`.
- `hero`: caption words that get the red pill (Memora-style defaults are built in).
- `music_gap_lu`: optional; never below 21.
- `keep_repeats`: set true to turn off restart removal.

**`clips`** (in order) is a list of objects:
- `file`
- `drop`: `[[a, b], ...]`, clip seconds to cut, for flubs and mumbles.
- `keep`: `[a, b]` to override the auto lead and trail trim.
- `text`: Manvendra's real words, when whisper mishears them.
- `keep_repeats`

If `clips` is left out, every video in `Raw Talking head/` that isn't a beat `src` is used, in name order.

**Times.** Anywhere a time is expected (`match`, `at`, `until`, any `*_at`), you can write one of these:

| Form | Meaning |
|---|---|
| `"a spoken phrase"` | Where that phrase starts, searched from the beat's start minus 0.5 s. |
| `{"match": "phrase", "offset": -0.1, "after": <time>}` | The same, with an offset. |
| `{"clip": "IMG_0419", "offset": 0}` | Where that take starts in the cut. |
| `"@start+0.3"` / `"@end-0.1"` | Relative to this beat. |
| `"@name"` | A named phone point. |
| `"@beat:<id>"` | Another beat's start. |
| `"@src:7.55"` | The cut time where phone source second 7.55 plays. |
| `12.4` | Plain cut seconds. |

For overlays, `"until": "+2.5"` means 2.5 s after the overlay's `at`.

**`beats`**: one per section, in order.
- Each beat has `id`, `card` and `match`. The beat starts 0.1 s before the phrase.
- Optional `mode`: `full` (Manvendra full frame), `low` (card on top, Manvendra at 0.46 below) or `phone`. Each card picks a sensible default.
- Optional `card_at`: when the card animates in.

| card | mode | fields |
|---|---|---|
| `hook` | full | `lines` (`{word}` = red wipe), `hi_at`, `teaser {src, in, out, dur, crop, until, w}` |
| `series` | low | `ep`, `title`, `title_at`, `sub` → BUILD WITH AI · EP NN |
| `title` | low | `kicker`, `title` (`{word}` red), `sub` |
| `phone` | phone | `src`, `points [{src, at, name, hold}]` (anchors: source second → spoken moment) or `in`/`out`/`speed`, `tail [src_a, src_b, dur]`, `blur [{t0, t1, y0, y1, x0, x1}]` (source s, fractions), `pans [{at, y, d}]`, `ring {at, until, x, y, w, h}`, `tap {at, x, y}`, `tags [{text, at, until, red}]`, `crop`, `keep_audio` |
| `band` | low | desktop 16:9 window on top, Manvendra below. `src`, `in`, `speed`, `crop`, `label`, `chips [{text, at}]`, `zoom [{at, until, scale, ox, oy}]` |
| `tiles` | low | `label`, `items [{icon, label, sub, at}]`, `arrows`, `last_red` |
| `flow` | low | `label`, `nodes [{icon, label, sub, at, badge, badge_at, tools [{text, at}]}]`, `packets [{at, from, to}]` |
| `chips` | low | `label`, `title`, `items [{text, icon, at}]` |
| `split` | low | `before`, `after`, `pile {icon, label, sub}`, `split_at`, `items [{icon, label, at}]` |
| `search` | low | `label`, `placeholder`, `from`, `to`, `hard {text, at}`, `tags_at`, `tags [[k, v]]` |
| `clip` | low | `icon`, `title`, `sub`, `src`, `in`, `out`, `crop`, `h` |
| `comment` | low | `keyword`, `sub`, `sub_at` (COMMENT <KEYWORD>) |
| `repo` | low | `url`, `name`, `badge`, `star_at`, `fork_at`, `rows [{label, sub, at}]` |
| `follow` | low | `ep` (next), `title`, `sub` |
| `none` | full | Manvendra only (captions still run) |

**Icons:** insta, bookmark, pin, chat, phone, laptop, notion, grid, book, app, link, search, star, fork, repo,
check, agent, terminal, plane, share, flag, briefcase, layers, arrowUR, tag, filter, bolt, cloud, code, doc,
mic, video, user, sparkle, moon.

**`overlays`**: top-strip extras that sit on full-frame beats.
- `chip`: `{kind:"chip", text, at, until, red}`
- `ep`: `{kind:"ep", ep, text}`, for the "Ep 1 ↗ on my page" chip.
- `big`: `{kind:"big", text}`, a huge red word such as "V2?".

The RR end screen (3.6 s) is appended automatically.

## Files

- `tools/bwai/build.py`: the pipeline.
- `tools/bwai/episode.example.json`: every card type in use.
- `Reels/rr-reel-template/src/BuildWithAI/`:
  - `film.tsx`: the composition, its modes, captions and phone layer.
  - `cards.tsx`: the card library.
  - `kit.tsx`: primitives and icons.
  - `SeriesCard.tsx`
  - `last-props.json`: the Studio default, written by the build.
- `tools/bwai/side_by_side_125.py`: the template-vs-V1 comparison used to sign this off.
  Run it from the project root: `python3 tools/bwai/side_by_side_125.py <tmp dir>`.
- Per episode:
  - `data/` holds edl, words, props, audio, qa and build_time.
  - `work/` holds the proxies, transcripts, render, mix, `qa_sheet.jpg` and `qa/`.
  - Media goes to `Reels/rr-reel-template/public/bwai/<NNN>/`.

## Rules the template already enforces

- Whole 9:16 selfie frame, never cropped tighter.
- Phone recordings full screen.
- Dark grid canvas, white cards, Plus Jakarta Sans, red `#CF2029` used sparingly.
- Cards inside x 84 to 996, y 262 to 802, and captions inside the IG safe zone.
- Frame 0 already shows the hook headline.
- `bg-music.mp3` plus the RR end screen.

Still yours per episode:
- `CAPTION.md` (the comment keyword must be in it)
- the thumbnail prompt
- the learning record
