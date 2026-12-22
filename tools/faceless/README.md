# Faceless Reel: voiceover plus motion, from one JSON file

This is a 9:16 faceless reel: a Kokoro voiceover, and one motion card per line, landing on the words. Each video has
**one hand-written file**, `reel.json`. Everything else is a script, so a cheap model can fill the file and no Opus
time goes on bespoke cards.

It is generalised from the hand-built 124 (`src/Bitcoin124`) and 126 (`src/NanoBanana126`). The card library is
generic: every string, number, picture and time comes from `reel.json`, and there are no topic strings in the code.

**Measured on 9 Dec 2026 (M4 Pro).** 126 rebuilt **cold in 1 min 45 s**, from an empty folder with no caches:
Kokoro 13 s, whisper 32 s, render 51 s (concurrency 4), mux and QA 7 s. The 124 rebuild took 78 s cold.

## Make a reel

1. Make a folder, e.g. `Main Files- RR/<Topic> (NNN)/`, and put any clips or images in `assets/` inside it.
2. Write `reel.json` there. Start from `reel.example.json`, or have a cheap model write it with `fill_prompt.md`
   (see below).
3. Run:
   ```bash
   python3 tools/faceless/build.py "Main Files- RR/<Topic> (NNN)"
   ```
4. Look at the outputs:
   - `<slug>-V<n>.mp4`, beside `CAPTION.md`
   - `work/qa_sheet.jpg`: every card early and late, with the IG safe-zone guides drawn on
   - `data/qa.json`: the machine QA report. `"ok": true` means no issues
5. To change anything, edit `reel.json` and run it again. Unchanged beats reuse their cached Kokoro wav, and
   whisper is cached by audio hash, so a re-run costs about a minute, mostly the render.

**Flags:**
- `--out work/test.mp4` writes a test file that the tracker ignores.
- `--no-sync` skips the tracker sync.
- `--no-render` re-times only. Preview in Studio with composition `Faceless` and `work/props.json`.
- `--only align,emit,render,mux,qa` runs only the named steps.
- `--concurrency 6` sets the render threads.

## What the script does

| Step | What |
|---|---|
| vo | Kokoro `af_heart` at 1.2x, through the `Faceless YT Channel/studio` `.venv`, reads each beat's `spoken` into its own wav. Wavs are cached by text, voice and speed. Leading and trailing silence is trimmed, and the clips are joined with `voice.gap` (0.22 s) between them into `Raw/voice.wav`. |
| transcribe | faster-whisper `medium.en` word times. |
| align | Each card starts on its `anchor_word`, searched only inside its own clip, so it can't land on the wrong line. Every `say` in props becomes `at`. `sync: true` text gets a time for each word. Number words match digits both ways, so "two point five" finds "2.5". |
| emit | Assets are copied into `public/faceless/<id>/`. Video assets are re-encoded to 1280 px, CFR 30, muted. Captions are built with Motion Builder's chunker: 3 words, one red hero word per chunk, taken from that beat's `emph`. Output is `work/props.json`. |
| audio | The voice gets one compressor (the TTS needs it). `bg-music.mp3` is held **at least 21 LU** under the voice, lifted after the last word and faded over 2.5 s. The master is set to **-14 LUFS** with the limiter at -3 dBFS, so true peak lands around -1.6 to -1.7. SFX fire on beat starts and on cues. |
| render | `npx remotion render Faceless` with `--props=work/props.json`, muted. |
| mux | ffmpeg puts the mix.wav audio on the render, so the audio starts at 0. Writes `CAPTION.md` from `reel.json`. |
| qa | Checks loudness, true peak and the bed gap. Checks anchors and cues were heard. **Safe zone:** content pixels outside x 80-1000 / y 250-1500, or right of 887 below y 860, still there 0.5 s later (entrance slides are let through). **Stills:** the card area must change within every 2 s. Frame 0 must show the hook, the last frame must be the RR end screen, and the size, duration and comment keyword in `CAPTION.md` are checked. Writes `data/qa.json` and `work/qa_sheet.jpg`. |
| register | Runs `tools/tracker/tracker.py sync`. It is skipped for `--out work/...`. |

## reel.json

```jsonc
{
  "id": "126",                       // public/faceless/<id>/ and nothing else; any short id
  "slug": "126-nano-banana-3",       // output <slug>-V<n>.mp4
  "dark": true,                      // house dark style (black grid canvas, white cards)
  "calm": true,                      // calm mode (see "Calm mode" below); with "dark": false = white canvas
  "voice": {"name": "af_heart", "speed": 1.2, "gap": 0.22},
  "keyword": "BANANA",               // the DM trigger word; must appear in caption.body. Omit for an open ask
  "credits": ["Demo footage: Google, Google DeepMind."],   // appended to the caption body
  "fix": {"2 .5": "2.5"},            // on-screen caption spelling fixes (whisper writes pronunciation)
  "hot": ["banana"],                 // optional: extra red caption words for EVERY beat (the per-beat list is `emph`)
  "caption": {"body": "...", "keywords": ["..."], "hashtags": ["..."]},   // CAPTION.md in the house shape
  "beats": [ { "spoken": "...", "card": "DemoClip", "anchor_word": "first what's new", "props": { ... } } ]
}
```

**A beat** is one line of voiceover and one card:
- `spoken` is exactly what Kokoro reads. Write numbers the way they should be said ("two point five", "three cents").
- `card` is one of the cards below.
- `anchor_word` is the words the card lands on. It defaults to the first three words of `spoken`.
- `emph` is the caption's red words for this beat (house style: one red word per caption chunk). Give 1 to 2 key
  words per sentence: names, numbers, the hook noun, the word that carries the point (`["Higgsfield", "cheapest",
  "fastest"]`). Each caption chunk turns its first `emph` word red. Missing `emph` falls back to the anchor_word
  (minus filler), number words and digits, capitalised brand words in `spoken`, logo marks and the card's
  `*pill*` / `~red~` words. The keyword and the global `hot` list count in every beat.
- `props` is the card's content.
- `gap_before` (optional, seconds) replaces `voice.gap` before this beat: a pause in the voice, e.g. room for a
  featured sound to play alone (135's three footsteps).

**Optional top-level keys:** `sfx_term` / `sfx_cta` (`["<path under public/>", dB]`) swap the card-change and CTA
whooshes; `limit_db` (default -3.0) sets the master limiter, lower it if true peak lands above -1.5. An `sfx` value with a
`/` is a path under `public/`; every sfx is pulled down `sfx_db` (-25 dB), so a sound meant to be heard clearly needs a
float WAV boosted to match.

**Conventions inside props** (every card):
- **Times.** `"say": "<words from this beat's line>"` makes an element appear when those words are heard.
  `"<name>_say"` sets `<name>_at` (for example `hl_say`, `lit_say`, `until_say`, `end_say`). A plain number
  `"at": 1.2` is seconds after the card came on. An element with no time gets a sensible stagger.
- **Text.** `*pill*` is a red pill, `~red~` is red ink, `==marker==` is a yellow marker sweep (at `hl_at`), and
  `\n` is a line break.
- **Marks** are one string:
  - `"logo:openai"` or `"logo:meta:#0467DF"` is a brand mark (`src/Faceless/logos.ts`, Simple Icons).
  - `"icon:lock"` is a lucide icon (`src/Type8/icons.ts` plus the extras in `kit.tsx`).
  - `"img:<path>"` is any picture.
  - `"#00A3FF"` is a colour swatch.
  - Any other text becomes a letter disc.
- **Media paths:**
  - `assets/x.mp4` is relative to the reel folder.
  - `public/…` is a file already in the template's public dir.
  - `tools/...` is relative to the project.
- **Common extras** that every card accepts:
  - `chips` is a list of strings or `{text, style: white|red|dark|green, size, mark, arrow: up|down, say}`. A chip
    shrinks to fit the 803 px column.
  - `stamp` / `stamps` is `{text, say, x, y, size, rot}`. It slams down with a thud sfx.
  - `sticker` / `stickers` is `{src, pos: right|left, x, y, w, rot, photo, say, label}`, a die-cut cut-out or a
    framed photo.
  - `note` is a grey footnote.
  - `pair` is `{from, to, say}`, drawn as "A → B".
  - `sfx` is set on any timed element: pop, thud, ding, tick, count, whip or paper (`public/walk-sfx`).

**Safe zone.** Cards are laid out by a stack that keeps the IG rule. A block may be 912 px wide only while it ends
above y 860. Anything lower is laid out at 803 px. If a stack runs past the 900 px zone, it is scaled down rather
than spilling. Absolute positions (`x`, `y` on stamps and stickers) are in card space: 912 x 900, top-left at
(84, 262).

## The cards

| Card | Use it for | Main props |
|---|---|---|
| `Headline` | the hook | `title` (big, frame 0), `kicker`, `media`; `hero {mark, size, disc, motion: fall, crack, crack_at, fall_say}`; `big_chip {text, arrow, say}`; `slots {count, say, label}` |
| `ModelLineup` | n contenders / logos | `items [{name, mark, hero, say, lit_say}]`, `layout: row \| grid \| tiles`, `title`, `kicker`, `accent`, `grid_say`, `title_say`; row + `media {src, credit, dim_say, chip}` = 126 hook; `swarm {mark, red_say}` |
| `DemoClip` | a 16:9 product clip | `title`, `media {src, from, rate, aspect, credit}`, `chips` |
| `ProofPlate` (`Screenshot`) | a real capture with highlights | `date {label, sub}`, `by {mark, text}`, `proof {src, crop:[x,y,w,h], nat_w, oy, w, url, say, rects:[{r:[x,y,w,h], say}]}`, `pair`, `gap_after_date` |
| `QuoteCard` | posts and replies as **quote cards, never fake screenshots** | `quotes [{who, handle, avatar, letter, text, say, sync, hl_say, counter, strike_say, tick_say, after, after_say, label}]` (label = "Quote card · post on X, as reported by …"), `head {mark, text}`, `badge`, `ask {text, sync, say, note}`, `sticker` (left/right layout), `proof` |
| `StatBoard` (`PriceTable`, `Timer`) | prices and stats | pill `rows [{label, value, value_style, note, hero, mark, say, count {to, decimals, prefix, say}}]` + `ring {rows, say, chip}`; or table `columns [{name, w, small}]` + `rows [{cells, mark, hero}]` + `hero_say`, `foot`; `media`; `timer {to, label "{v}", sub, say}` |
| `BarRace` | ranked numbers | `bars [{label, value, hero, mark, thumb}]`, `format {decimals, prefix, suffix}`, `max`, `ring_say`, `bars_at`; `swatch` header + `sub`; or `image {a, b, say, label_a, label_b}` (A → B wipe) + `bars_title` |
| `Scoreboard` | a results grid | `columns [{name, mark, hero}]`, `rows [{label, cells}]` (cells: `y` tick, `n` cross, `w` BEST, `warn`, text, text`!` winner, text`?` worst), `corner`, `highlight [{col, say, until_say}]` |
| `Counter` | a number that moves (`round` defaults to 1: set it to 0.1 with `decimals: 1`) | `from`, `to`, `prefix`, `suffix`, `decimals`, `round`, `media`, `say`, `end_say`, `mark`, `disc`, `chart {dir, label, sub, top, bottom}`, `big_chip`, `proof` |
| `FailGrid` | x of n failed | `subject {name, mark}`, `total`, `fails [indices]`, `say`, `others [{name, mark, value, bad}]` |
| `StampCut` | "their demo → OUR TEST" | `before {title, media}`, `grid [images]`, `cols`, `stamp {text, say}`, `caption`, `cut_at` |
| `Verdict` | test results dropped on a stage, ticked or crossed | `stage {color, label}`, `groups [{say, drop_say, chip, items [{img, label, verdict: y \| n, verdict_say, flat}]}]` |
| `Flow` | a one-way mechanism (A → B easy, back impossible, then an attack) | `nodes [{label, mark, mark_open, open_say}, …]`, `forward {label, say, go_say, ok}`, `back {say, label}`, `attack {say, tag, label}`, `burst {mark, disc, say}` |
| `CommentKeyword` | the DM CTA | `word`, `mark`, `chips` |
| `EndCard` | follow CTA | `title`, `handle`, `name`, `avatar`, `press_say` |

Code: `Reels/rr-reel-template/src/Faceless/` holds `kit.tsx` (primitives, layout stack, marks), `cards.tsx`
(the library) and `index.tsx` (the stage: card swaps, captions, end screen). To add a card, write it in `cards.tsx`
from the kit primitives, register it in `CARDS`, and add a row above.

## The 126 example

`examples/126.json` rebuilds 126 V2 card for card. `examples/124.json` does the same for 124 V2. Two of 126's
beats:

```json
{"spoken": "First, what's new. Rename the text on a soda can, and the new word still wraps around the metal.",
 "card": "DemoClip", "anchor_word": "first what's new",
 "props": {"title": "What's *new*", "media": {"src": "public/nanobanana126/soda.mp4", "credit": "Demo: Google"},
   "chips": [{"text": "Rename text: SOAP → ~SODA~", "say": "rename the text"},
             {"text": "still wraps around the metal", "style": "red", "say": "still wraps around"}]}},
{"spoken": "On Higgsfield it was the cheapest and the fastest.", "card": "StatBoard", "anchor_word": "on higgsfield it",
 "props": {"title": "On *Higgsfield* (2K)",
   "columns": [{"name": "Model", "w": 300}, {"name": "Credits", "w": 170}, {"name": "≈ $ on Plus", "w": 170}, {"name": "Direct from maker", "small": true}],
   "rows": [{"cells": ["Nano Banana 3", "1.75", "$0.086", "$0.050 (2K)"], "mark": "img:tools/faceless/examples/assets/banana.svg", "hero": true}, "…"],
   "hero_say": "the cheapest",
   "stamp": {"text": "CHEAPEST", "say": "the cheapest", "x": 430, "y": 640, "size": 48},
   "timer": {"to": 30, "label": "NB3 ~{v} s", "sub": "median per image · fastest", "say": "and the fastest"}}}
```

To check a rebuild against a hand-built reference:

```bash
python3 tools/faceless/compare.py "<folder>" <reference.mp4> <reference data/timeline.json>
```

This writes `work/side-by-side.jpg`, with every card at 35% and 85% of its span, and prints each card's start time
in the reference and in the rebuild.

## The cheap-model hook (who writes what)

- **Claude** writes `script.md`, gets it approved, and does QC: it reads `work/qa_sheet.jpg` and `data/qa.json`
  and fixes the beats that need it.
- **Gemini Flash or local Ollama (`gemma4`)** fills `reel.json` from the approved script, using `fill_prompt.md`.
  This is the expensive part when Opus does it by hand.
- **`build.py`** does everything else locally: Kokoro, whisper, Remotion, ffmpeg. There are no API calls.

```bash
# example with Ollama (not run by this job); review the JSON before building
ollama run gemma4 "$(cat tools/faceless/fill_prompt.md; echo; cat '<folder>/script.md')" > "<folder>/reel.json"
python3 tools/faceless/build.py "<folder>"
```

The builder is forgiving of a weak fill:
- An unheard `say` falls back to the card's default timing and is listed in QA.
- An unknown icon draws a neutral square.
- A chip that is too long shrinks to fit.
- An overfull card scales down.

An unknown `card` name or a missing asset stops the build with a clear message.

## Limits (what did not generalise from 124 and 126)

- **Bespoke drawings became stock parts.** 124's hand-drawn padlock and key are now lucide `lock` / `lock-open`
  / `key-round`. The bank and dome are lucide `landmark` / `flag`, and the browser is `app-window`. The coin
  glow became a plain drop shadow.
- **Motion is the library's.** 124 Elon's "(for now)" wobble and 126's sticker drop now come from the generic
  `QuoteCard.after` and `Verdict` motions, so they move slightly differently.
- **Proof crops are still hand-measured.** `crop` / `rects` / `oy` come from looking at the capture, so a cheap
  model cannot invent them. Leave `rects` empty, or have Claude add them in QC.
- **Per-beat TTS changes the pacing slightly.** Each beat is its own Kokoro read, so a line split across two cards
  gets a 0.22 s gap that V2 did not have. 126 card starts drift from V2 by -0.04 to -1.3 s over 76 s. 124 drifts
  +0.02 to +0.56 s.
- **The reference renders had rail faults too.** The template's QA found that 124/126 V2 cross the IG rail in
  several places: the 126 grey OUR TEST panel, the 124 Dec 1 chip, the NSA photo's rotated corner and the Prince
  cut-out. The template rebuilds fix all of them, so they differ there on purpose.

## Calm mode (`"calm": true`, 9 Dec 2026)

Made after 126 underperformed: too much on screen at once, and a muted viewer had to look up for the visual and down
for the caption. Calm mode is a switch, not a different template. The same reel.json renders calm.

- **One idea per screen:** each card drops `chips`, `stamp(s)`, `sticker(s)`, `note`, `pair`, `kicker`, `big_chip` and
  `badge`. `title` is dropped too, except on Headline, Flow, Verdict, StampCut, FailGrid, CommentKeyword and EndCard.
  QuoteCard and Counter drop their `proof`. CommentKeyword keeps its chips (the payload line).
- **Caption on the visual:** a small caption (52 px, weight 600, dark grey, the hot word in green) is the first block
  of the card's Stack, so it always sits right above the visual. Caption and visual are centred as one unit, a little
  above the middle of y 290-1440. Cards that don't use Stack (Flow, Verdict, CommentKeyword, EndCard, ModelLineup)
  get the caption at the top of the zone and the card scaled to 0.88 under it.
- **Canvas:** `"dark": false` gives plain white with red and green accents (the Office Walk / Type 9 look);
  `"dark": true` gives plain black. No grid.
- **Motion:** one gentle move per change. The new card rises 30 px and fades in, the old one fades out, with a slow
  1.5% push. No slides.
- **IG rail:** in calm mode the rail column is 784 px (19 px margin), a block is narrowed 70 px before the rail line,
  and BarRace, FailGrid and QuoteCard lay out to the width they're given.
- QA knows the white canvas: content means luma < 185, and frame 0 is checked by contrast.
- The first B versions are in `Main Files- RR/_calm-b/` (126, 128, 130), built with `--out work/<slug>-B.mp4 --no-sync`.
- **Media stage (Manvendra, 9 Dec, on 126):** in calm mode, DemoClip, Headline-with-media and ModelLineup-with-media beats
  show their clip on a big stage in a crisp rounded box (radius 24, same as the cards; Manvendra rejected the feathered
  edges on 9 Dec, so `feather: 0.08` is opt-in only). It fills the 803 px safe column,
  and caption + visual are centred on y 875. The camera moves on its own: a slow push, then a zoom. Steer it per beat
  inside `media`: `focus: [x, y]` (0..1 of the source; this turns on the tall crop and moves it), `zoom` (default 1.3
  with focus, 1.08 without), `zoom_say` (the word it lands on; default 40% into the beat), `zoom_d` (zoom time),
  `stage_h` (fixed height, e.g. for wide text that must not be cut). Without `focus` the clip shows whole and is
  never cropped, which keeps UI screen recordings readable. ModelLineup hands over from the stage to its lineup on
  `media.dim_say`. Example: `_calm-b/126-nano-banana-3-B/reel.json` beats 1-5.
- **Background (v3):** not flat white. Pale green, red and cream tints drift and a blurred conic revolves slowly
  (`CalmAurora` in `src/Faceless/index.tsx`, the Gold Family aurora idea in RR colours).
- **`"theme": "red"` on a beat's props:** the whole canvas turns red for that beat. The caption turns white, its hot
  word becomes a white pill with red text, and `*pills*` in titles flip to white with red text (no red on red).
  Verdict's own red stage goes transparent. Used on 126 beat 8 (transparent stickers).
- Calm layout centres every unit on the safe zone: Stack cards at 0.5, and non-Stack cards (Flow, Verdict,
  CommentKeyword, EndCard) with the caption at y 490 and the card at 0.88 under it. ModelLineup uses Stack once its
  media has handed over, so its caption sits on the tiles.
- QA in calm light measures content against the median of the frame's own keep-out area (55 levels), so the tints
  and red beats don't read as content.
