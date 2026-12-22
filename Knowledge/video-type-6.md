# Type 6: Caption Motion

**Locked 2026-09-15** on `MCP vs CLI`. A 1920x1080 YouTube master where the
captions are the subject rather than the label, and the frame reframes around
them.

Say "Type 6" and this is what it means.

**In one line:** Type 5's reframing on Type 4's landscape stage, with a caption
system built from one heavy italic word and a handful of quiet ones.

**References:** `Knowledge/type6-refs/ref1.mp4`, `ref2.mp4`, `ref3.mp4`, pulled
from the Pinterest pins Manvendra sent. Both are "Before / After" showcases, so the
right-hand panel of each is the grammar.

## The caption rule, which is the whole format

A phrase is **never set in one uniform style**. It is small, light connective
words wrapped around exactly **one** word carrying a heavy italic serif and a
gradient.

```
small sans            heavy italic serif, gradient      small sans
"What's the"    →     "30,000ft"                   →    "view on"
```

That contrast is the effect. Set the whole line in the gradient and it stops
reading as premium and starts reading as a lyric video.

RR already owned the pairing before this format existed: **Helvetica Neue** for
the connectives, **Cormorant Garamond Bold Italic** for the one word that
matters. Both have been in `brand.ts` since Type 1. Nothing new was licensed.

**One card, one hero.** Never two.

## The cards

The unit is a *card*: a group of words sharing a layout, with per-word timings
inside it so the type can highlight the word being spoken while the arrangement
holds still.

```
python3 tools/type6/build_caption_cards.py <whisper.json> <out.ts>
```

Three rules end a card, in this order:

1. **A sentence always ends one.** Two sentences sharing a card reads as a miss.
2. A clause boundary, if the card is already longer than the flicker floor.
3. A hard ceiling: **four words, 2.1 seconds**. The format promises something
   changes every couple of seconds, and a card that outlives that is the one
   thing it cannot do.

Anything shorter than 0.75s folds back into its neighbour, because the sentence
rule exists to stop two sentences sharing a card, not to manufacture flickers.

On `MCP vs CLI`: **175 cards, mean 1.01s, min 0.42s, max 2.44s.**

### Choosing the hero

Scored bluntly and on purpose: stop words are disqualified, numbers win, a
capital *mid-sentence* is treated as a product name, and length breaks ties.
Contractions reduce to their stem first, otherwise "I'm" dodges the stop list
and wins a card it should never win.

### The descender trap, and the fix

The hero word is painted with `background-clip: text`, which clips a gradient to
the glyphs. The gradient is only painted inside the element's **background box**,
and with `line-height: 0.94` that box is shorter than the glyphs themselves. So
every descender fell outside it and was simply never painted.

It does not look like a paint bug. It looks like the bottom of the caption has
been cropped, which is how Manvendra reported it: `basically`, `spacing` and
`everything.` all ended flat at the baseline.

The fix is to give the background box room rather than to move the text:

```css
line-height: 1.05;
padding: 0.05em 0.18em 0.32em 0.05em;
margin: -0.05em -0.18em -0.32em -0.05em;   /* cancels the layout shift */
```

Padding grows the background box so the gradient reaches the descenders, and the
matching negative margin means nothing on screen moves. **Any gradient-filled
type in any future format needs this.** A `line-height` below 1 plus
`background-clip: text` will silently eat descenders every time.

### Proper nouns

Speech to text writes pronunciation, not spelling, and these captions are burned
into the picture. Whisper heard the title of this very video as **"NCP versus
CLI"**, and wrote "sedans 2.5" for Seedance. Corrections live in one `FIX` map in
the builder. Only put a name in it when you are certain: a confidently wrong
product name on screen is worse than an odd-looking one.

## Four layouts

There is no Instagram chrome in 16:9, so nothing is reserved at the bottom. What
replaces the safe zone as the governing constraint is simpler: **the captions
and the motion design must never want the same pixels.** Each layout names one
region for each.

| Layout | Speaker | Graphics | Captions |
|---|---|---|---|
| `full` | fills 1920x1080 | a band across the top | across his chest |
| `right` | 9:16 card right, rounded 26, 56px pad | the whole left half | under the graphic |
| `left` | mirrored | the whole right half | under the graphic |
| `motion` | gone | the frame | centred low |

The card is 545 x 968: height first, from the padding, and the width follows.

**Two proxies, not one.** A 9:16 card cannot be produced by squeezing the 16:9
file. It needs its own pre-cropped file centred on the face at x=1472 of the 4K
master, or he ends up off centre and soft at the same time.

```
mcp-16x9.mp4   1920x1080    scale=1920:1080
mcp-9x16.mp4    608x1080    crop=1215:2160:865:0
```

**Both are cut from the 4K master with Lanczos and a pass of contrast adaptive
sharpening (`cas=0.7`).** The recording is slightly soft out of camera, and a
plain downscale carries that softness straight into a frame where the speaker
is often the only photographic thing on screen. Sharpen at the proxy step, once,
rather than in the composition where it would be re-applied on every zoom.

## No blur, ever

The first pass cropped this 16:9 recording to 9:16 and filled the sides with a
blurred copy of itself. Manvendra's note: it defeats the point of the video.

He is right, and the rule generalises. **Blur is what you reach for when the
frame is the wrong shape.** The fix is never to blur; it is to stop making the
frame the wrong shape. A 16:9 recording gets a 16:9 master.

## Blocks and cards run on different clocks

A *block* is a stretch with one layout and usually one graphic. It is much
coarser than a caption card, deliberately: the captions change roughly every
second, and if the frame changed with them the result would strobe. The captions
carry the rhythm, the blocks carry the structure.

21 blocks over 177s, changing every 4 to 14 seconds. Boundaries land on section
starts read from the transcript, never on round numbers.

## Code

- **Composition:** `Reels/rr-reel-template/src/CaptionMotion/`, id `CaptionMotion`
- `stage.ts`: geometry, palette, the five gradients, per-layout zones
- `blocks.ts`: the layout sheet, one line per block
- `cards.ts`: generated, do not hand edit
- `scenes.tsx`: the motion-design scenes
- `index.tsx`: the reframe, the captions, the graphics layer
- **Tool:** `tools/type6/build_caption_cards.py`

## Colour

RR's palette pushed through a shade rather than used flat, which is the specific
thing that reads premium in the references. Five gradients rotate per card. A
flat brand red on a photo looks like a caption; the same red running into a warm
orange looks like it was designed.

`#4C8DFF` is the one colour added beyond the palette, confined to CLI so the two
ideas in the video can be told apart at a glance.

## Audio

Passed through untouched, as always. The proxies are muted.

## The build that shipped

`Main Files- RR/MCP vs CLI/mcp-vs-cli-TYPE6-V1.mp4`

| | |
|---|---|
| Resolution | 1920x1080 |
| Frame rate | 30 fps |
| Duration | 177.56s (2:57), 5325 frames |
| Video | H.264, 5.75 Mbps |
| Audio | AAC 48 kHz stereo |
| Size | 127.7 MB |

21 blocks, 175 caption cards. Finished by Manvendra in Antigravity on 2026-09-19 from
this composition. Two fixes landed there and both are now the format's: the
descender repair above, which touched 77 of the 175 cards, and the sharpened
proxies described under the four layouts.

Measured geometry, for anyone rebuilding it:

```
PAD 56     CARD_H 968     CARD_W 545     CARD_R 26
hero 122px     connectives 38px     reframe 0.5s
caption centre y = 900 in the card layouts
```
