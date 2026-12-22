---
name: rr-type-2
description: Build a "Type 2" video, also called a YAP, the Manctum house format for casual talking-head reels where a person sits and talks about something for 30 to 90 seconds, vertical, with no effects at all. The only operation performed on the footage is removing the parts where nobody is talking; captions are one word at a time and there is an opening title card. Use whenever the user says "Type 2", "yap", "yapping video", "make a yap", gives a folder of talking-head takes for a casual to-camera reel, or mentions the Manctum page. Distinct from rr-type-1, which is the motion-design format.
---

# Type 2: Yap

**A person sits and talks.** The defining property is that there are **no
effects**. The only operation performed on the footage is removing the parts
where nobody is talking. The 2.5-second cut rhythm is a byproduct of that, not a
style laid on top.

**The authoritative spec is the creator's own file**, measured off two published
reels: `Knowledge/YAP-VIDEO-EDITING-GUIDE.md`.
Read it first. This skill is the process and the lessons from real builds.

**Docs:** `Knowledge/video-type-2.md` · **Code:** `Reels/rr-reel-template/src/Yap/`
**Reference build:** the author's Gurgaon reel (not in this repo)

## Do not add

Transitions. Zooms, push-ins, Ken Burns. Motion-graphic beats. Caption outlines
or boxes. Speed ramps. Colour grading. Stock footage.

If the creator asks for zoom or glitch transitions, say what the guide says:
jump cuts only read as intentional when the framing is identical either side, so
per-cut effects break the format. The one sanctioned variation is a single slow
push no faster than 1.00 → 1.06 across a whole take, specced explicitly.

## Process

1. **Ingest, and normalise every take before touching it.** This is the step
   that decides whether lip sync survives.
   - Measure the *true* frame rate per take: `nb_read_packets / duration`, not
     `r_frame_rate`. Phone takes are variable; the first real batch ranged from
     **22.1 to 29.95 fps** inside one shoot.
   - Compare video and audio `start_time`. They differed by 43 ms.
   - Transcode each take once to the delivery size at true CFR
     (`-vf ...,fps=30 -af aresample=async=1:first_pts=0 -fps_mode cfr -r 30`),
     then cut only from those files, with `-accurate_seek`.

   Cutting straight from variable-rate sources drifts a little on every cut and
   the error accumulates. It is invisible on a single take and obvious across
   fifty. Verify after assembly: video and audio stream durations should agree
   inside one frame.
   - Check the rotation flag. Confirm 9:16; if landscape, flag it, do not crop
     silently. Recording order is script order.
2. **Transcribe every take.** Denoise a *copy* for the transcript if the room is
   noisy, but **ship the audio unprocessed.** The spec allows levelling and
   nothing more. `afftdn` audibly dulls the voice and was rejected on the first
   build.
3. **Match takes to script lines** by text similarity, not position.
4. **Choose the best take.** Prefer the *last* complete attempt, a retry exists
   because the previous one was wrong. Reject false starts, stumbles, fillers,
   trailing-off. Prefer matching framing, then faster delivery.
5. **Build the EDL by hand** from the transcripts. Splice mid-sentence to rescue
   the good half of a fumbled line, on word boundaries.
6. **Assemble** with `scripts/yap_assemble.py`. Silence at −32 dB, minimum 220 ms,
   60 ms breath kept each side. Hard cuts, no dissolves, no room-tone fill.
7. **Re-transcribe the assembled stage video and read it.** Splices produce
   artefacts, a doubled word, a stray fragment. This check is not optional.
8. **Captions** with `scripts/yap_captions.py`, which decides placement and
   colour by measuring the person matte and the background luminance rather
   than assuming. One word at a time, Poppins SemiBold 700, ~85 px cap height,
   −0.01 em, no outline, no box, bounce-out.
9. **Title card**, top-left, small / huge / small with one line italic, first
   4-5 s.
10. **B-roll**, when the creator supplies it.
    - Clips arrive unnamed. Read six frames across each one and write an
      inventory of what each actually contains before choosing anything.
    - **Budget it.** The face is roughly 70% of runtime. Work out the cutaway
      seconds available and stick to it; there will be far more footage than
      budget, and spending it all turns a yap into a travel vlog.
    - Trim and rename each chosen clip into its own folder, named for what it
      shows, so the creator can swap any one of them.
    - Horizontal clips stay horizontal: centre at full width, letterbox on
      black, never crop to 9:16. The caption then lands on the black band,
      which reads better than over footage.
    - Mute the clip's own audio. The speaker's track runs unbroken underneath.
    - **Do not cut away inside the hook.** The opening line and the title need
      the face. The first cutaway comes after the title clears.
    - A soft camera shutter on each cut in, at about speech level, reads as an
      edit. One per cutaway, on the way in only; both ends gets busy.
    - If no footage is supplied, leave it out and emit a timecoded shot list.
      The video is complete without any.

## Before you start, and after you finish

**Before:** query the learning index. It holds every past build's conditions,
settings and failures, so this one starts from the last one's calibration.

```bash
python3 learning/query.py --problems      # reread these first
python3 learning/query.py "<condition>"   # handheld, bright room, close up
```

**After:** add a record to `learning/videos/`, and write a `CAPTION.md` beside
the output per `Knowledge/caption-strategy.md`. If the video asks for a specific
comment word, that word must appear in the caption; it is the DM trigger.

## Checks before delivering

- [ ] Runtime 30-90 s. Over? Cut a whole line, never speed up the footage.
- [ ] Every join is a hard cut; framing identical either side
- [ ] Zero zooms, zero transitions
- [ ] No caption covers the face
- [ ] Stage transcript re-read for splice artefacts
- [ ] Proper nouns corrected, including context-sensitive ones
- [ ] Ends on the last syllable then stops. No fade to black.

## House variations the creator has since asked for

These sit on top of the base spec and are now part of the format:

- **Slow push**, 1.000 to 1.045 across a whole narrative section, roughly 0.3%
  per second. It resets only at section boundaries. Never a per-cut punch-in:
  jump cuts stop reading as intentional the moment the framing differs across
  the join.
- **Light leak**, a warm streak sweeping the frame over about 0.45s, screen
  blended, on section joins only. It also covers the push reset.
- **Title card second colour.** The huge word takes an accent, not white,
  chosen for contrast against the room. Pink room, warm yellow.
- **Speaker pushed down under the title.** Translate the plate straight down
  about 150 px for the title's duration and fill the exposed top strip, which
  sits inside the platform chrome anyway. Do not scale up to fill the gap; that
  moves his head back toward the headline.

## After every render

Write a `RENDER-SPEC-V<n>.md` beside the output recording the numbers used:
caption size and font, title sizes and colours, push and leak settings, cut
thresholds, the EDL, and the measured A/V offset. The creator asks for this.

## Known

- A tight framing kills the two-position caption rule, there is no clear band,
  so every word resolves LOW. Tell the creator to sit further back if they want
  the caption to move.
- Silence removal alone will not hit the runtime target on a rambling take. The
  content cut is a judgement call; surface the weakest line rather than trimming
  everywhere.
