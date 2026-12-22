# Type 2: Yap

**A person sits and talks.** 30-90s, vertical, no effects. First build:
the author's Gurgaon reel (not in this repo) (99.9s, 28 segments, 59 cuts).

Type 2 is the opposite of [Type 1](video-type-1.md). Type 1 is built; Type 2 is
*uncovered*. The only operation performed on the footage is removing the parts
where nobody is talking. Everything else that looks like editing is a byproduct
of that one operation.

Spec lives with the brand, not here:
`Knowledge/YAP-VIDEO-EDITING-GUIDE.md`.
That file is authoritative and was measured off two published reels. This one
records what the first real build taught us on top of it.

## The pipeline

```
Talking Head/*.mp4  (20 raw takes, 304s)
   │
   ├─ ffmpeg ──────────────► build/audio/*.wav
   │    highpass 80Hz + afftdn noise reduction + loudnorm levelling
   │
   ├─ ElevenLabs Scribe ───► data/tx/*.json      one transcript per take
   │
   ├─ hand-built EDL ──────► data/edl.json       which take, which attempt
   │
   ├─ tools/yap_assemble.py ► build/stage.mp4
   │    silence removal at -32dB / 220ms / 60ms breath, 9:16 crop, hard cuts
   │
   ├─ tools/person_matte.swift ► where he actually is in frame
   │    └─ tools/yap_captions.py ► data/captions.json
   │         placement and colour decided by measurement, not assumption
   │
   └─ Remotion src/Yap/ ───► the finished video
        one-word captions + title card. Nothing else is added.
```

## What the first build taught us

**The takes were shot 16:9.** The spec says flag it rather than crop silently.
Flagged, and the creator authorised the crop. 3840×2160 gives a 1215×2160 slice
at 9:16, still above 1080×1920, so nothing was lost. Worth fixing at the source.

**Retries sit next to fumbles, exactly as the spec predicts.** Six of twenty
takes contained a false start followed immediately by the clean attempt. Two
needed a mid-sentence splice to recover the good half of a sentence:
- "…decorated like *hell*" → spliced to "…are actually" + "decorated like malls"
- "You can take a cab or a re--" → started at the retry

Both splices produced artefacts on the first pass (a doubled "actually", a
stray "There's a"). **Re-transcribe the assembled stage video and read it**, do
not trust the join. That check is now part of the process.

**The two-position caption rule did not fire, and that is a shoot note.**
Measured occupancy of the person matte across the whole film:

| Band | Mean coverage |
|---|---|
| y 0-240 | 0-3 % (but this is Instagram's top chrome) |
| y 320-960 | ~50 %, his face |
| y 960-1920 | 64-96 %, torso, arms, mic |

There is no position that does not cover him, so the rule collapses to "cover
the least important part", which is the torso. All 351 words resolved LOW. The
reference creator sits further back; **to get the caption movement, sit back so
there is clear frame above your head or beside you.**

Caption sits at y=1450, not the spec's 1530, his mic and hand ride higher in
frame than the reference, and 1450 keeps the word clear of the bottom chrome
while staying well below his face (which ends at y≈1090).

**Proper nouns need two passes.** Scribe wrote "kholca" for nihari and "Purani
Delhi" for Purani Dilli. Context-sensitive fixes ("Delhi" → "Dilli" only after
"Purani") are in `tools/yap_captions.py`.

## V2: what the first review changed

**Lip sync was drifting, and the cause was in the source.** Takes ranged from
22.1 to 29.95 fps (true rate, measured as packets over duration; the container
claims 47/1) and the video stream started 43 ms after the audio. Applying
`fps=30` while cutting stretched the slow takes against audio running at true
speed, and the error accumulated across 59 cuts. Fix: normalise every take once
to true CFR 30 with `aresample=async=1`, then cut only from those with
`-accurate_seek`. Measured offset after the fix is 20 ms across 99 s.

**The audio was over-processed.** `afftdn` noise reduction dulled the voice. The
spec allows levelling and nothing more. V2 ships the audio untouched. Denoise a
copy for the transcript if the room is noisy; do not ship it.

**Push and light leaks were added** as house variations, at the creator's
request, within the limits the guide sets out. See below.

**Captions came down from 121 px to 98 px.** Still readable on a phone, no
longer shouting.

**Title card:** the huge word takes a second colour (#FFC531) rather than white,
and the speaker is translated straight down 150 px while it is up so the
headline sits over background instead of his head. Translate, do not scale:
scaling up to fill the gap moves his head back toward the title.

## On zoom

The creator asked for "zoom in, zoom out, small glitch transitions". **The build
has none, deliberately.** The guide bans them outright, and its own delivery
checklist requires "zero zooms; framing identical across every join", because
jump cuts only read as intentional when the framing matches either side. Adding
per-cut punch-ins would actively break the thing that makes the format work.

The guide does leave one door open: a single slow push no faster than
1.00 → 1.06 across a whole take, specced explicitly. That is available if the
creator wants it as a house variation; it is not a per-cut effect.

## Runtime

99.9s against a 76-91s target. Silence removal took 304s of raw down to 97s of
speech; the rest is content. The guide's fix for overrun is **cutting a whole
line, never speeding up the footage**. The most generic line is the Monday-to-
Thursday bridge ("hop on food, party, clubbing, chill around the city", ~8s),
cutting it lands the video at ~92s.

## B-roll (V3)

30 clips plus a photo arrived unnamed, 234s of footage. Reading six frames off
each was enough to identify every one; the inventory is in
`data/BROLL-INVENTORY.md`.

**The budget is the whole game.** The guide puts the face at roughly 70% of
runtime. On a 99.1s film that is about 30s of cutaway against 234s available, so
most of the footage stays on the shelf. V3 uses 32.4s across 14 cutaways, 67.3%
face.

Rules that came out of the first pass:

- **Never cut away inside the hook.** The first placement landed at 0.8s, before
  the viewer had seen a face or read the title. Moved to 91.6s over "on your
  company's money", where the office footage is also a better match.
- **Horizontal stays horizontal.** Centred at full width, letterboxed on black,
  never cropped to 9:16. The caption then falls on the black band below the clip
  and reads better than it does over footage.
- **The speaker's audio never stops.** The plate stays mounted and only its
  opacity goes to zero, so the track keeps running under every cutaway. The
  clip's own audio is muted.
- **One shutter per cutaway, on the way in.** Measured at peak 0.11 to 0.26
  against speech peaks of 0.07 to 0.23, so it sits at about speech level: audible
  as an edit, not as an effect. Marking both ends gets busy.

Trimmed clips live in `Trimmed B-roll from the videos/`, named for what they
show. Swapping a file there and re-rendering changes that cutaway.
