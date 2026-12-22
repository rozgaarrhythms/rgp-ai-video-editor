# YAP video editing — instructions for the editor tool

One file. Everything the tool needs to assemble a YAP video.

**YAP is a format with no effects.** A creator talks to camera, 30–90s, vertical. The only
operation performed on the footage is removing the parts where nobody is talking. Every
number below was measured off two published yap videos in `reference-reels/`, not assumed.

---


Everything a video-editing tool needs to assemble a YAP video, in one folder.
Copy this whole folder into the editing system.

## What YAP is

A creator talks casually to camera, 30–90 seconds, vertical. The talking carries the value.
It looks unedited and is not. The defining property: **there are no effects.** The only
operation performed on the footage is removing the parts where nobody is talking.

## The three rules that matter most

1. **No transitions. No zooms. No effects.** Verified across 100 seconds of reference
   footage: zero. Every cut is a jump cut in identical framing.
2. **Cut only silence.** The 2.5-second cut rhythm is a *byproduct* of deleting dead air,
   not a style applied on top.
3. **Captions are one word at a time**, and they move out of the speaker's way rather than
   sitting in a fixed slot. See the spec.

## What is deliberately NOT in this folder

B-roll. The creator supplies it manually. The assembly leaves labelled gaps.

---

## EDIT SPEC

Authoritative. Every number here was measured off two published yap videos, not assumed.
Provenance is in the provenance notes in each section.

---

## Canvas

| | |
|---|---|
| Aspect | 9:16 |
| Resolution | 1080 × 1920 |
| Frame rate | 30 fps |
| Colour | No grade. No LUT. Straight from camera. |

---

## Cuts

**The only cut operation is dead-air removal.** Nothing else.

| Parameter | Value |
|---|---|
| Method | Silence detection → remove |
| Silence threshold | −32 dB |
| Minimum silence to cut | 220 ms |
| Breath padding kept each side | 60 ms |
| Resulting cut density | ~one every 2.5 s (reference: 2.5 s and 2.6 s) |
| Transition type | **None.** Hard jump cut. |
| Cross-dissolve / fade / wipe / slide | **Banned** |

Cut density is an *output*, not a target. Do not insert cuts to reach 2.5 s. If a take runs
clean for 8 seconds, leave it at 8 seconds.

Jump cuts only read as intentional when the framing is identical either side. If the speaker
has physically moved a lot between takes, prefer the take that matches its neighbours.

---

## Zoom and camera moves

**None.**

The camera is locked off for the whole video. A static background object in the reference
reel sits at pixel-identical coordinates across a 4-second span of one continuous take
(correlation 0.99). The speaker appears to change size because she leans toward and away from
the lens — that is performance, not an effect.

> If the creator later wants punch-ins as a house variation, that is an addition to the
> format, not something inherited from the reference. Spec it explicitly before using it, and
> keep it to a single slow push no faster than 1.00 → 1.06 across a whole take. Do not apply
> zoom by default.

---

## Captions

### Style

| Parameter | Value |
|---|---|
| Mode | **One word on screen at a time** |
| Case | lowercase (matches the source word) |
| Font | Heavy geometric sans. CapCut "Classic" bold; equivalents: Poppins SemiBold, Montserrat Bold, Inter Bold |
| Weight | 700 |
| Letter spacing | −0.01 em (CapCut spacing −1) |
| Glyph height | ~85 px cap height |
| Outline | **None** |
| Background box | **None** |
| Shadow | Subtle only, for legibility on busy backgrounds |
| Animation | bounce-out |
| Timing source | Word-level timings (ElevenLabs Scribe or equivalent) |

Proper nouns must be corrected by hand after transcription — speech-to-text writes
pronunciation, not spelling. For YAP 01 specifically: **Gurgaon, Mussoorie, Purani Dilli,
Jama Masjid, Karim's, kulcha, nihari, Bangalore, Hyderabad, Chennai, Lucknow.**

### Placement — two positions, not one

This is the detail most likely to be got wrong.

| Position | y (of 1920) | % of height | When |
|---|---|---|---|
| **LOW** (default) | ~1530 | 79 % | Normal. Speaker upright, hands low or still. |
| **HIGH** | ~600 | 31 % | When the speaker's hands or body occupy the lower-centre of frame. |

Horizontally centred in both positions.

The caption goes wherever it is **not covering the speaker**. It sits in the empty space:
below her when she is close and her gesture is low, above her head when she is standing back
or gesturing high. In the reference reel it spends most of its time LOW and jumps HIGH for a
few seconds when her hands come up.

Do not interpolate between the two. It cuts from one to the other on a word boundary.

See `evidence/caption-placement-8-frames.png` — eight frames on a 10 %-per-line grid, six LOW
and two HIGH.

### Colour

| Background | Caption colour |
|---|---|
| Normal footage | `#FFFFFF` |
| Light or pale background | `#000000` |

The colour flips for contrast. **The position rule is independent of the colour rule** —
never move a caption when you could recolour it.

---

## Title card

Opening only. Removed once the video is underway.

| | |
|---|---|
| Position | Top-left |
| Structure | small line → **huge bold word** → small line |
| Contrast device | One of the small lines set in *italic* |
| Font | Same family as the captions |
| Decoration | Optional cut-out stickers, sparingly |
| Duration | Roughly the first 4–5 seconds |

It exists to tell a scroller what the video is about before they have heard a sentence. Keep
it plain — "clean, not fancy" is the source instruction.

---

## Overlays

| | |
|---|---|
| Maximum | 2 per video |
| Kinds | Screenshot, sticker, photo |
| Placement | Upper portion of frame, over the room, never over the face |
| Never | Fabricated social proof. If a reaction screenshot is used it must be real. |

---

## Safe zones

| Zone | Value |
|---|---|
| Instagram top chrome | 250 px |
| Instagram bottom chrome | 420 px (conservative) |
| Speaker's face must finish above | y = 1500 |

Note the tension: the LOW caption sits at y≈1530, inside the conservative bottom-chrome
figure, and it reads fine in both published reference reels. The 420 px number is inherited
from a different in-house format and is stricter than reality. Verify on a real device before
moving the caption on account of it.

---

## Audio

| | |
|---|---|
| Music | Optional, ≤10 % volume, never in the last 40 % of the video |
| Voice | No compression beyond levelling. No de-essing that dulls it. |
| Room tone | Do not fill the cut points with room tone — the abrupt joins are the format |

---

## Banned outright

- Transitions of any kind
- Zooms, push-ins, Ken Burns
- Motion-graphic beats and animated assets *(this is what makes it a different in-house format, not a yap)*
- Caption outlines, boxes, drop-shadow blocks
- Speed ramps
- Colour grading
- Stock footage

---

## ASSEMBLY PROCESS

From a folder of raw takes to one finished stage video.

**Input:** a folder of talking-head clips (the creator's folder is named `Talking Head`),
plus the script for that video (the **YAP 01 SEQUENCE** section below for the first one).

**Output:** one 9:16 video, captioned, with labelled empty gaps where B-roll will be dropped
in manually.

---

## Step 1 — Ingest

Read every clip in the folder. **The recording order is the script order** — the creator
films the lines in sequence, so filename or creation-time order already matches the script.
Do not re-order based on content.

Normalise first:
- Check the rotation flag. A clip can arrive 3840×2160 with `rotation=90`, meaning it is
  actually portrait. Normalise to display orientation before anything else.
- Confirm 9:16. If a clip is landscape, it was shot wrong — flag it, do not crop silently.

---

## Step 2 — Transcribe every clip

Word-level timings, per clip. This drives everything downstream: take selection, silence
trimming, and captions.

---

## Step 3 — Match takes to script lines

Each script line will exist in one or more takes. The creator records with a
read-one-line-memorise-say-it method, so:

- One clip may contain several lines.
- One line may have been attempted several times in a row.
- **Repeated attempts sit next to each other.** A retry immediately follows a fumble.

Match each spoken segment to its script line by text similarity, not by position.

---

## Step 4 — Choose the best take of each line

When a line was attempted more than once:

1. **Prefer the last complete attempt.** A retry exists because the previous one was wrong.
2. Reject any take with a false start, an audible stumble, a swallowed word, or a filler
   ("umm", "uhh", "wait", "sorry", "ek minute").
3. Reject a take that trails off instead of landing the last word.
4. If two takes are both clean, prefer the one whose framing matches its neighbours — jump
   cuts only work when the framing either side is the same.
5. Prefer the faster delivery. Yap runs 220–250 wpm; a slow read reads as a read.

Log every rejected take and why, so the creator can override.

---

## Step 5 — Trim

Within each chosen take:

- Cut everything before the first word and after the last word.
- Remove internal silence over 220 ms.
- Leave 60 ms of breath either side of every join.
- Remove filler words even mid-sentence, if the join is clean.

Do not smooth the joins. Hard cuts. No dissolves, no room-tone fill.

---

## Step 6 — Assemble

Concatenate the chosen takes in script order. Result is the **stage video**: one continuous
talking head, dead air gone, no captions yet.

At this point check the runtime. Target band is 30–90 s. If it has run long, the fix is
cutting a whole line, never speeding up the footage.

---

## Step 7 — Insert B-roll gaps

The creator adds B-roll manually. The assembly's job is to leave the holes and label them.

For each B-roll slot named in the sequence file:

- Keep the speaker's audio running underneath, uninterrupted.
- Leave the video track empty for the duration of that line, with a labelled placeholder
  showing the slot name and its duration.
- Do not guess at footage. Do not substitute stock.

If no B-roll is available for a slot, the fallback is simply staying on the speaker's face —
the video is complete without any B-roll at all.

---

## Step 8 — Captions

Burn in per the **EDIT SPEC** section below. One word at a time.

Placement is content-aware, not fixed:
- Default LOW at y≈1530.
- Switch HIGH to y≈600 for any stretch where the speaker's hands or body occupy the
  lower-centre of frame.
- Switch back on a word boundary, never mid-word, never as a slide.

Recolour to black over pale backgrounds rather than repositioning.

Correct proper nouns by hand before rendering.

---

## Step 9 — Title card

Add over the opening 4–5 seconds per the spec. Top-left, small / huge / small.

---

## Step 10 — Check before delivering

- [ ] Runtime inside 30–90 s
- [ ] Zero transitions — every join is a hard cut
- [ ] Zero zooms; framing identical across every join
- [ ] No caption is covering the speaker's face at any point
- [ ] Caption never sits under the Instagram bottom chrome in a way that clips it
- [ ] Proper nouns spelled correctly
- [ ] Every B-roll gap is labelled and the audio runs under it
- [ ] The final word is not cut short — the video ends on the last syllable, then stops
- [ ] No fade to black at the end. It just stops.

---

## YAP 01 SEQUENCE

**The Gurgaon office-trip itinerary** · 304 words · 35 lines · target 1:16–1:31


---

## How to read this table

`#` is the script order. The creator filmed these in this order, so raw takes should map to
this sequence top to bottom.

`SHOW` is the video track. **FACE** means stay on the speaker. **B#** means leave a labelled
empty gap for manual B-roll, with the speaker's audio continuing underneath.

`PAUSE` marks a beat the creator holds — treat it as an intentional silence and **do not trim
it to zero**. Trim it to roughly 400 ms rather than removing it.


| # | Line | SHOW |
|---:|---|---|
| 1 | If your office is sending you to Gurgaon for a week, rule number one. | FACE |
| 2 | After six pm, stop trying to make friends with your colleagues. | FACE |
| 3 | One dinner, two dinners, fine. That's polite. | FACE |
| 4 | After that, the evening is yours. | FACE |
| 5 | Because Gurgaon is not a sad city. You just have to plan it. | FACE |
| 6 | If you drink, the wine shops there are decorated like malls. | **B1** · wine shop interior — highest-value cutaway in the video |
| 7 | I'm not exaggerating. Some of them look better than actual bars. | **B1b** · hold wine shop a beat longer, or a second angle |
|  | *— PAUSE — hold ~400 ms, do not trim to zero* | |
| 8 | Now if you don't drink, and you came for the food. | FACE |
| 9 | Honestly, Gurgaon is not where North Indian food peaks. | FACE |
| 10 | The real answer is Lucknow. But that's a different trip. | FACE |
| 11 | From Gurgaon, your closest fix is Delhi. | FACE |
| 12 | One hour in a cab. Purani Dilli, near Jama Masjid. | **B2** · Old Delhi street |
| 13 | Karim's. Kulcha, nihari, all of it. | **B3** · food — two or three clips, fast |
| 14 | That entire lane is insane if you eat non-veg. | FACE |
| 15 | For veg, I genuinely don't know. | FACE |
| 16 | So if you know a good veg place there, put it in the comments. | FACE |
| 17 | I'll use it in the next one. | FACE |
|  | *— PAUSE — hold ~400 ms, do not trim to zero* | |
| 18 | Now the actual week. | FACE |
| 19 | Monday to Thursday, do the city. Clubs, food, whatever you're into. | FACE |
| 20 | Friday night is where it gets good. | FACE |
| 21 | Rent a car and start driving to Mussoorie around midnight. | **B4** · night driving |
| 22 | Five, six hours. You reach Saturday morning. | FACE |
| 23 | Sleep like you died. Wake up at twelve. | FACE |
| 24 | And then you've got all of Saturday in the hills. | **B5** · best Mussoorie shot — let this one breathe |
| 25 | Now here's the part people get wrong. | FACE |
| 26 | Do not drive back on Saturday night. | FACE |
| 27 | Sleep there. Wake up at five on Sunday. | FACE |
| 28 | Start driving by six. | FACE |
| 29 | You're back in Delhi by twelve-thirty, one. | FACE |
| 30 | Which is enough time for an evening flight. | FACE |
| 31 | We went around March, April. Off season. | **B6** · anything showing it was empty |
| 32 | Mussoorie wasn't crowded and it was still fun. | FACE |
|  | *— PAUSE — hold ~400 ms, do not trim to zero* | |
| 33 | So if you're flying up from Bangalore, Hyderabad, Chennai. | FACE |
| 34 | That's how you see the North on your company's money. | FACE |
| 35 | And seriously. Go look at one of those wine shops. | FACE |

---

## B-roll slots, collected

| Slot | Over the line | Footage needed |
|---|---|---|
| **B1** | "the wine shops there are decorated like malls" | Wine shop interior. Highest-value shot in the video. |
| **B1b** | "Some of them look better than actual bars" | Same clip held longer, or a second angle |
| **B2** | "Purani Dilli, near Jama Masjid" | Old Delhi street |
| **B3** | "Karim's. Kulcha, nihari, all of it." | Food — two or three clips in fast succession |
| **B4** | "start driving to Mussoorie around midnight" | Night driving |
| **B5** | "all of Saturday in the hills" | Best Mussoorie shot. Longest hold of any B-roll. |
| **B6** | "We went around March, April. Off season." | Anything showing it was empty |

Seven slots, one line each except B3 which takes a rapid series.

**Everything not listed is the speaker's face.** Face is roughly 70 % of the runtime and that
ratio is deliberate — the moment footage outweighs face this stops being a yap and becomes a
travel vlog.

### Place-name captions

Each B-roll slot gets a small caption naming the place. Keep it in a corner, small, and
**never in the band where the word captions live** — neither the LOW band around y≈1530 nor
the HIGH band around y≈600.

### If a slot has no footage

Stay on the face. Every line works spoken. The video is deliverable with zero B-roll.