# Type 9: Walk and Talk

The format of the series **"Come walk with me to the office while we discuss AI"**. Manvendra himself, real
footage, phone selfie on the walk to work. Born 12 Nov 2026 on EP1, Mischief 1. Built from scratch on
Fable 5.2: nothing is carried over from Types 1 to 8 except the Instagram safe zone, Plus Jakarta Sans,
`bg-music.mp3` and the RR end screen.

- **Kit:** `Reels/rr-reel-template/src/Walk/kit.tsx`
- **Engine:** `tools/walk/build.py` (base, transcribe, emit, audio, mux, sync), `tools/walk/proof.py`,
  `tools/walk/gen_sfx.py`
- **First build (approved by Manvendra, 13 Nov 2026):** `src/Mischief/`, id `Mischief`,
  `Main Files- RR/Mischief 1 (064)/064-mischief-1-V1.mp4` (raws and build files in
  `Office Walk+ AI Discussion/EP1- Mischief 1/`). Plate 09 in `Video-Architecture.html`
- **Reference:** three reels by @asmaijazkhann (DfXBrY2NJxX Anthropic IPO, DfNzJyXtRpJ Antonelli,
  Dd9d8XZt78C Nike)

## What the reference does, and why it works

Read frame by frame, one frame a second, then every second frame on the motion cards.

| Thing | What she does | Why |
|---|---|---|
| Opening | 1 s of her face, then 3 s of a card that DRAWS the hook claim | The face says a person is talking; the card proves there is something to look at |
| Ident | At 9 to 14 s: "I'm Asma, I research things I find fascinating, today: X". Her own black and white cutout holding a sign | The series is the product. The ident is the same every time, the sign changes |
| Rhythm | 78 cuts in 139 s. Inserts are about 60% of the runtime | No shot outlives one thought |
| Cards | White ground. ONE continuous drawn world; the camera drifts the whole time and whips between regions | A camera move reads as one idea leading to the next; a cut reads as a new slide |
| Type | Small light grey connectives around one big dark word. Words arrive pale as she says them and darken | The card is the caption while it is up, so the caption proper only shows on her face |
| Shapes | Vertical gradient blocks with paler pixels scattered in them. Pixel-art objects. Dot grids | Flat vector reads corporate; pixels read hand-made |
| Colour | Red and a green-teal on white, gold as the third. Red is her hair | Two colours carry meaning (bad/old, good/new); the third is for objects |
| Proof | Every cited number: the real article, the line selected in browser blue | She is not asking to be believed |
| Memes | After a surprising number: greyscale clip, its own blown-up pixels filling the frame, grain, the line in white, in her own language | The meme is the audience reacting. Greyscale keeps it inside the palette |
| Face | Returns for opinion and connective tissue ("So basically", "How amazing"). Slow push in, a blur rack on the way back | Him being him is the only thing the cards cannot do |
| Sound | A cue on every entrance, whip, landing and highlight, under a music bed | The picture never moves silently |
| Judder | Pixel objects move on twos or threes while the camera is smooth | It makes the drawn things feel like stop motion |

## The format

**Base layer.** Many phone clips in, one corrected cut out. `build.py base` finds the speech in each clip
by energy, drops the silences, matches face exposure across clips (gamma to a face luma of 118), matches
loudness (-17 LUFS per clip, gain only), and joins at 1296x2304, 30 fps CFR. The extra 20% is headroom so
a punch-in never upscales.

**Framing.** `ZOOMS` in the episode's `plan.ts`. A key without `d` is a punch (a cut), with `d` a push,
and he is always creeping in at 0.6% a second. Selfie footage is already tight: wide is 1.0, tight is
1.07 to 1.12, never more. Changes land on a clip join or on the word that earns them.

**Caption.** Plus Jakarta Sans 500, 46 px, white, two or three words, y 290, above his head, only while he
is on screen. A soft dark bloom sits behind it because his sky is brighter than her room.

**Cards** (`Card`). Children are placed in world pixels. `cam` is the camera path; a whip is a key with a
short `d`. The card creeps from 96.5% up to exactly 100% and drifts around its own centre, so content
only ever sits inside where it was drawn. `Say` takes word indices from `data.ts`, so the type cannot
drift off the voice.

**Proof** (`Proof` + `proof.py`). Chrome captures the real page at phone width with a text fragment, the
tool reads the tint back as rectangles and removes it, and the composition sweeps a browser-style
selection across the measured line. The page sits x 70 to 940.

**Meme** (`Meme`). Clips come from `Manctum | Video Work/Manctum | SFX, MEME work/`. ffmpeg bakes the plate
(grey, 18x32 mosaic fill, grain) into `public/walk-memes/`; the label is set in the composition. Film and
creator clips only: no politicians in an RR video.

**Ident** (`Ident`). His cutout (Apple Vision matte of one frame), black and white, behind a gold board:
"Come walk with me to the OFFICE", red tag "while we discuss AI", EPISODE NN. Same card every episode.

**Pin** (`Pin`). The one overlay allowed on the footage: a teal note pinned low left while he talks.

## Design system

| Token | Value | Use |
|---|---|---|
| ground | `#FFFFFF` | every card |
| ink | `#151515` | the big word |
| mid / soft | `#6F6F6F` / `#C4C4C4` | connectives / a word before it is said |
| red | `#D5323E` to `#5B0E1A`, text `#CF2029` | the old way, the biological, the warning |
| teal | `#43B88E` to `#0E4A3B`, text `#16795C` | the new way, the software, the win |
| gold | `#E6CB6C` to `#B08E2A` | objects, pins, the ident board |
| select | `#2F6BF6` | the proof selection, nowhere else |

Type: Plus Jakarta Sans only. Big word 600 at 100 to 190 px, tracking -0.045em, leading 0.98.
Connective 300 at 44 to 48 px. Labels never under 26 px.

Motion: `eInOut` (quintic) for the camera, `back` overshoot for pops, `step(t, 12)` for anything drawn
in pixels. Rack focus in and out over 0.14 s.

## Sound

`plan.ts` holds the cue sheet beside the timings it hangs off; `walk-cues.mjs` writes `cues.json`;
`build.py audio` bakes it. Levels are fixed per sound class in `plan.ts`, never mixed at render time.

- Kit: `public/walk-sfx/`, 18 sounds from ElevenLabs sound generation plus the library's vine boom
- Card in: whoosh. Card out: softer whoosh. Whip: whip. Landings: pop, bloop, tick. Proof: shutter,
  paper, then marker on the selection. Meme: glitch then boom. Punch-in: a thud 5 dB down
- Bed: `bg-music.mp3`, 12 LU under his voice, lifted after the last word for the end screen

This is the one format where a cue on every motion is the brief (Manvendra, 12 Nov 2026). The older rule,
structure only and nothing under a head beat, still holds for every other Type.

## Per episode

1. Drop the clips in `Office Walk+ AI Discussion/EP<N>- <topic>/`, proxy and transcribe each one
2. Write `walk.json`: the takes that survive in story order, the spelling fixes
3. `build.py base`, `voice` (prints silent pieces: must say none), `transcribe`, `emit`
4. Capture proofs, cut memes, write `src/<Src>/plan.ts` and `index.tsx`
5. Stills with guides (`node walk-stills.mjs <Id> <dir> <times>`), then render, `walk-cues.mjs`,
   `build.py audio`, `mux`, `sync`
6. `build.py publish <export>`: copies the export and CAPTION.md into `Main Files- RR/<Topic> (NNN)/`
   as `NNN-slug-V<n>.mp4` so the tracker, the auto cover and the Telegram bot pick it up

## Episode log

- **EP1 Mischief 1 (064)**, `src/Mischief/`, approved 13 Nov 2026
- **EP2 VS Code Setup (065)**, `src/VsCode/`, 13 Nov 2026. 8 clips, 189.8 s, 26 inserts (20 cards incl. a shared
  three-panel editor for the tour, 3 proofs, 3 memes), 3 pins, 173 cues

## Hand cuts inside a clip (`walk.json` "cut")

`"cut": {"IMG_0059": [[0, 2.0], [36.56, 38.75]]}` drops clip-second ranges before the pieces are built, and
`transcribe` drops every word whose midpoint falls inside one, so the captions and cards never show a removed
word. Use it for a flub, a stutter or a doubled sign-off. Set each edge in a measured gap: print 20 ms RMS around
the boundary and put the edge where the level is at the floor, never on whisper's word time alone.

## Traps

- **Docs sites render dark by default in headless Chrome** (OpenAI, Claude docs), and the Proof sweep only
  inverts correctly on a light page. `proof.py` now passes `--blink-settings=preferredColorScheme=1`
- **A text fragment can blank the page.** code.visualstudio.com returned an empty capture with `#:~:text=`.
  `tools/walk/proof_dom.py` (Playwright) scrolls to an element id and measures the quote with a DOM Range
- **No politicians in memes** applies to the library too: "Kare to kare kya" is a politician on stage, rejected

- **`-ss` after `-i` plus a fade-out mutes the voice.** Placed after the input, ffmpeg's filters see the
  clip's own clock, so `afade=t=out:st=<piece length>` silenced everything past that many seconds of the
  CLIP. Half the voice was gone from 77 s on and nothing looked wrong: the picture was fine, the sync check
  printed `r=nan`, whisper on the cut returned 179 words instead of 371. `-ss` goes BEFORE `-i`, and
  `build.py voice` reports any silent piece
- **Text from the clips, clock from the cut.** Each clip's own transcript has the better words. But a word
  whisper placed inside a silence the cut removed gets clamped to the edge of its piece, up to 0.6 s off
  (30 of 361 words on EP1). `transcribe` retimes every word against whisper on the joined voice
- **The limiter adds 5 ms.** `alimiter` needs `latency=1` or the mix sits 5 ms late against the picture
- **His clips start mid-word.** He starts talking as he taps record, so the first syllable of a clip is
  often gone. The caption states the sentence; nothing can restore the sound
- **A caption fades in from its start time.** A still taken exactly on a caption boundary shows none.
  Check stills a tenth of a second later before calling it a bug
- **Card drift pushes type out of the safe zone** if the creep grows outward. It must end at 100%
- **A desktop-width capture is unreadable at 9:16.** Capture at 640 CSS px
