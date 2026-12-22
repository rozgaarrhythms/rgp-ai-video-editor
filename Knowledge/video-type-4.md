# Type 4: Long Form Edit

The first RR format that is not 9:16. A 16:9 YouTube master, five to eight
minutes, built for the AI News IP. One presenter, one argument, and a visual
system that carries the explanation while the presenter carries the tone.

**Composition:** `LongForm` · 1920x1080 · 30fps
**Code:** `Reels/rr-reel-template/src/LongForm/`
**Pipeline:** `tools/type4/` (see its README)
**First build:** 006 Fruit Fly Brain

---

## The reference, read frame by frame

Ro0oney, *I Put A Fly's Conscious Brain into Minecraft*, `youtu.be/BUkLWjcoBc0`.
20:00, 1280x720, 29.97fps, 14 chapters, 536k views at time of analysis.

Sampled at 20 second intervals across the whole runtime, then at 2.5 second
intervals across 340-380s and 100-140s where the two techniques Manvendra called out
actually live.

The film runs 20 minutes on a vocabulary of six devices. That is the finding.
It is not a richly varied edit; it is a small set of well-made parts, reused
with discipline. Cloning the parts transfers. Cloning the runtime does not.

### Device 1: the plate

The workhorse. Roughly 40% of the film.

- Ground is near-white, around `#F2F2F2`, not pure white
- A grid sits on it in two weights: a heavy line about every 150px and a lighter
  one between, both around `#B8B8B8`
- The grid is **not axis-aligned**. It is tilted a few degrees and given a
  shallow perspective, so it recedes slightly toward the top of frame
- A heavy warm-grey vignette darkens all four corners. This is what stops the
  white reading as empty
- The grid drifts. Only a few pixels across a whole beat, but it never stops
- Assets are photo cutouts carrying a **thick white sticker outline**, roughly
  8 to 10px, plus a soft drop shadow. Confirmed clearly on the monkey cutout at
  220s and the fly at 540s
- Connectors are dashed, mid-grey, with arrowheads, and they **draw on** rather
  than fade in
- Labels are set in a clean sans, uppercase, wide letter-spacing. Occasional
  handwritten-feel accents in blue (`1/10th of a Second` at 380s)

### Device 2: the document

Manvendra identified this one precisely. At around 355s an academic paper page slides
in from the left over the live scene, floated at a **3D tilt** with a soft
shadow, drifting slowly, with a **yellow highlight** on one line of body text.

The important part is the restraint. The document is not made interactive and
not zoomed around. It is treated as evidence: shown, marked once, removed.

### Device 3: the source clip

Somebody else's footage, full frame, with a label. The film runs a great many of
these and always labels them. Around 500s a clip is letterboxed with a caption
bar reading `A "Matrix" for a fly / A real brain model driving a virtual body`.

### Device 4: the expert

At 100-140s and again through 960-1060s: a full-frame webcam recording of
Dr Arie Matsliah of Princeton, creator of Codex.

- A **stacked lower third**, three dark rounded bars, left-aligned, white text,
  arriving one after another: name, then role, then claim to authority
- A small **floating card** in the corner holding an explanatory chart, tilted
  slightly, with a **yellow elbow connector** drawn to it
- A **yellow keyword caption** at the bottom for the term being defined
  (`Leaky integrate and fire`)
- Cutaways to full-frame screen recordings of the tool being discussed

### Device 5: the annotation ring

Composited directly onto live footage, not onto the plate. A grey dashed circle
around the subject of attention, and a **progress ring** that fills green and
turns red when the state goes bad. Seen at 355-375s.

### Device 6: the title card

Black ground, distressed red display type, a specimen illustration behind it.
Reprised at the end with the credit block.

### What the film does with them

| Chapter | Start | Dominant device |
|---|---|---|
| Intro | 0:00 | title, source |
| A real scanned brain | 1:00 | plate, expert |
| The idea | 1:36 | plate, document |
| Fear: the escape circuit | 4:15 | source, ring |
| The blind spot test | 5:41 | plate, source |
| Touch and hearing | 8:00 | source |
| Taste, hunger, smell | 9:20 | plate |
| Heat, water, lure, sleep | 10:40 | source |
| Memory: path integration | 12:49 | plate |
| Courtship and aggression | 13:32 | source |
| The Fly | 16:00 | source |
| What is still unknown | 16:25 | expert |
| Why this matters | 17:40 | expert, plate |
| Is it conscious? | 19:15 | title |

The gameplay is the spine. **In Type 4 that spine is Manvendra on camera.** That
substitution is the whole adaptation: everywhere the reference cuts to its own
game footage to re-establish presence, Type 4 cuts to the presenter.

---

## The Type 4 scene grammar

Seven scenes. Every beat in a Type 4 film is exactly one of them.

| Scene | Ground | What it is for |
|---|---|---|
| `talk` | near-black | Manvendra on camera. Tone, turns, verdicts, the questions |
| `plate` | cream | Explanation. Twelve layouts, one grammar |
| `doc` | near-black | A real document, tilted, one line highlighted. Evidence |
| `source` | near-black | Someone else's footage, chipped and credited |
| `montage` | near-black | The escalation stack, one clip per phrase |
| `card` | near-black | A full-frame type statement. Twice per film at most |
| `endcard` | near-black | The question and the comment trigger |

`expert` exists in the code as an eighth for when a film has an interview clip.
006 has none, so it is unused rather than removed.

### The twelve plate layouts

`counters` `pipeline` `row` `definition` `bignum` `split` `compare` `three-up`
`radial` `strikelist` `bucket` `escalate`

Each takes assets and labels as data. Adding a thirteenth means adding a case to
`PlateScene`, not a new file.

---

## The visual system

Two grounds, alternating all the way through. Cream when explaining, near-black
when a person or a piece of footage is on screen. The alternation is what stops
five minutes of exposition flattening out.

| Token | Cream ground | Dark ground |
|---|---|---|
| ground | `#F5F0E8` | `#0D0D0D` |
| ink | `#16140F` | `#F5F0E8` |
| muted | `#6A6259` | `#8B847C` |
| accent | `#CF2029` | `#F0313D` |

**The accent differs by ground and that is not decoration.** `#F0313D` measures
2.9:1 on cream and fails. This is the same trap already documented for Type 1.2.
Never carry the dark-ground accent onto the light one.

**One colour is added beyond the RR palette:** `#FFD54A`, the document
highlight. A highlight has to mean "read this line", and a red mark over body
text reads as an error instead. It is confined to the `doc` scene so it never
competes with the accent.

Type is unchanged from the rest of the system: Helvetica Neue Black for
structure, Cormorant Garamond Bold Italic for the one editorial line per scene.

Sticker outlines are generated, not painted into the assets: eight stacked
`drop-shadow` calls at the stroke radius, then a real shadow. This means any
transparent PNG dropped into the folder gets the house treatment for free, and
Manvendra never has to ask an image tool for an outline.

---

## The blockout, and why it exists before the assets do

The film renders now, with nothing collected. Every missing asset draws its own
slot with the exact filename it is waiting for, and every talking-head beat is a
black card carrying the direction, the line, and the number of seconds it has to
fill.

So the cut is reviewable before anything is shot or generated. Pacing problems,
a beat that runs long, a section that repeats itself, all of it shows up in the
blockout, which is the cheapest possible place to find it.

`emit.py` scans `public/type4/006/` at build time and writes a `have` flag per
asset, so this never guesses and a missing file can never fail a render.

---

## Timing is measured, never estimated

A five minute cut has around forty visual changes. Estimating each from a
words-per-minute figure puts every beat slightly further out of step than the
last, and by minute four the pictures are visibly behind the voice.

So `scratch_vo.py` has macOS `say` read every beat to its own file and measures
it with ffprobe. Offline, free, nothing leaves the machine. The scratch read is
a ruler and is never a deliverable.

When Manvendra records for real, `retime.py` runs whisper with word-level timestamps,
walks the beats through the recognised word stream, and rewrites the same
`beats.json`. The film re-cuts itself to the real delivery.

006 measured 5:19.3 across 44 beats against a 5:10 target, so the script is
correctly sized as written.

---

## House rules

- **16:9 only.** The vertical cut of a Type 4 is a separate Type 1 build from
  the same script, not a crop. The 005 script already marks its social cut.
- **Every borrowed frame gets a chip.** Source, and where it matters, the
  caveat. The fact-check section of 006 is the format working as intended.
- **One editorial line per scene.** The Cormorant italic is a spice.
- **The card scene twice per film at most.** It stops working on the third.
- **Nothing static.** Even the plate grid drifts. A held frame in long form
  reads as a stall.
