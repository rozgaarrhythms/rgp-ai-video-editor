# POV 1: the POV video IP

Manvendra, 26 Oct 2026. Two shots, every time:

1. **The hook: him, real footage.** In awe, in shock, walking, reacting to what Claude just made. Recorded by Manvendra; the plan is a bank of 3 to 5 hooks reused across videos.
2. **The POV: a phone held up to a real screen** playing what we made with Claude. One green screen photo per plate; our video is keyed onto the screen, and the whole photo drifts with a slow handheld shake so it never reads as a still.

A text hook sits on top from frame 0. Output is always 9:16.

POV 1.x versions are **plates**, not new codebases. Everything below is shared; a new version is one photo through `make_stage.py`.

| Version | Plate | Status |
|---|---|---|
| **POV 1.1** | `Knowledge/pov-plates/pov11-monitor-desk.png`: external monitor (16:9 green screen) above a MacBook on a desk | Defined, first build 043 |
| POV 1.2 | Manvendra's 9:16 plate (screen shaped for vertical content) | Next |

## Build

```bash
# once per plate
python3 tools/pov/make_stage.py Knowledge/pov-plates/<photo>.png --name <plate-id>
#   -> public/pov/<plate-id>-stage.png + src/POV/plates/<plate-id>.ts (add it to PLATES in src/POV/index.tsx)

# per video: write <folder>/pov.json, then
python3 tools/pov/build.py "Main Files- RR/<folder>" --still 330   # one frame to check
python3 tools/pov/build.py "Main Files- RR/<folder>"               # NNN-slug-V<n>.mp4, tracker synced
```

`pov.json`: `id`, `slug`, `plate`, `screen` (the video for the monitor), `hook` (his clip, or null until shot), optional `hookIn` / `hookOut` / `hookGainDb` (plain gain so a phone voice sits level with the screen's opening; 043 needed +6.5), `headline` (1 to 3 lines, `*word*` is the red chip), `headlineOnHook`.

Write `CAPTION.md` **before** the build: the build syncs the tracker, which can send the package to Manvendra.

## The plate (POV 1.1, 1080x1920)

| Band | Y | What |
|---|---|---|
| Keep out | 0 to 250 | continued wall only |
| Headline | 372 to ~560 | Jakarta 800 84 px, ink, one `#CF2029` chip, emoji allowed |
| Lamp bar | ~700 to 745 | from the photo |
| Screen | 761 to 1319 | x 42 to 1042, the video warped onto 4 measured corners |
| Laptop + desk | 1319 to 1920 | from the photo |

## Rules

- **Never stretch the photo.** Scale it to just overfill the width (1110, room for the shake), sit it on the bottom edge, and continue its wall upward from its own top rows. That band carries the headline. Never blur to fill.
- **The screen is warped, not boxed.** `make_stage.py` fits all four edges as lines and intersects them; the video goes on with one `matrix3d`. A rectangle leaves slivers of green at a 4 px keystone.
- **Key inside the screen's box only.** The laptop's dock has green icons.
- **A lit panel, not a pasted video:** brightness 0.96, a faint glare from the lamp, a soft falloff at the bezel. Nothing more.
- **Handheld is slow but visible.** Three layered sines per axis (0.1 to 1.3 Hz), about ±9 px x, ±7.5 px y, ±0.4°, 1.036 overscan (measured on 043 V2: 19 px x, 16 px y of drift over 40 s). V1 had half that and Manvendra called it too subtle. Keep the slow frequencies; turn amplitude, not speed.
- **The headline does not shake.** Phone text is added in post.
- **Headline is true.** 043: the SNOTE showreel was built in Remotion code, so "Premiere Pro + Opus 5.5" became "No Premiere Pro. Just Opus 5.5 😱".
- **Audio is the screen video's own soundtrack, untouched** (Manvendra, 26 Oct; the one exception to the bg-music.mp3 rule). His hook plays its own audio, then the video's audio starts on the cut, then silence under the RR end screen. build.py refuses a screen video with no audio track.
- **The screen video is 16:9.** 9:16 content waits for POV 1.2.

## Known limit

The POV 1.1 monitor spans almost the whole width, so its right ~150 px sits under Instagram's like/comment column below y 860 and ~51 px a side is lost to the phone crop. Fine for centred content like SNOTE's. If a video puts key text at the screen's edges, outpaint the photo to a wider room (Higgsfield `outpaint_image`) and rebuild the stage with the monitor smaller.

## Code

- `Reels/rr-reel-template/src/POV/index.tsx`, composition `POV11`
- `tools/pov/make_stage.py`, `tools/pov/build.py`
- First build: `Main Files- RR/POV SNOTE Launch/043-pov-snote-launch-V1.mp4`
