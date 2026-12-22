# POV 1.2: Point at the Screen

First build 067 Astra Small Print (19 Nov 2026). Selfie talking head cut with a POV of Manvendra's monitor: in the Flow footage the monitor is flat chroma green and his finger points at it; in the edit the monitor shows a real screen recording and his finger stays in front.

- **Engine:** `tools/pov12/engine.py` (key, corner-pin, window, captions), `tools/pov12/track.py` (monitor quad + fingertip from the green key), `tools/pov12/build.py` (render, audio, mux). One hand-authored file per video: `<video>/tools/scenes.py`.
- **Order:** selfie, POV + recording, POV + recording, selfie, POV + recording, selfie. Every clip carries its own `@Me` audio.
- **Layers:** dark backdrop, recording warped into the tracked quad, then the plate with its green keyed transparent on top. The hand and sleeve stay in front, and any tracking error hides behind the bezel.
- **The trick:** the recording is panned and scaled so the element being named sits at his fingertip plus a per-beat offset. Pointing at a dot puts its tooltip under the hand, so search the offset on the real plate frames (hand coverage of the tooltip box) and point from underneath.
- **Recordings:** 1920x1080 at 60 fps, dark as served. Playwright's own Chrome is blocked by openai.com; use plain Chrome on a scratch profile over CDP. Pre-scroll pages so lazy media loads, and choose a recording time where animated panels are not white.
- **Window:** a 9:16 window cut from the 16:9 composite (Flow renders 16:9), 1000 plate px tall, following the fingertip, with a short punch-in pulse on each beat.
- **No motion design.** Word-by-word captions, centred low, inside the Instagram safe zone (auto-fit to 700 px, bottom scrim for contrast), bg-music.mp3, RR end screen.
- **Traps:** dark sleeve and bezel look identical to a green-edge fit (accept only bezel-thin edges); the AI leaves cursor-like specks on the green (key out small blobs); ffmpeg `alimiter` re-normalises unless `level=disabled`; check the voices across clips (pitch and brightness) before cutting.
- **Open each POV window on the element being named, not above it** (learning from 067, 19 Nov). The first beat of a POV started on a wide framing of the page, so the page's "5.5 points ahead ... 5% of the cost" sentence read legibly for about 0.4 s at the cut before the pan settled on the chart. Set the first beat's target and zoom to the named element, or a framing that shows nothing quotable. Never let a figure the script avoids (here the Xhigh point) be legible on screen, even briefly.
- **Per video:** script, beats (target in recording px, zoom, finger offset), recording times.

## Standing rules (Manvendra's review of 067 V3, 19 Nov 2026)

Manvendra: "the screen zooms in and out with the camera, so it looks like a zoomed picture, not an original screen, and the information sits lopsided. Keep the screen as it is, point the finger where it was, and highlight the line being read with a yellow strip. No zoom."

1. **No digital zoom or pan on the POV shots.** One fixed 9:16 window per POV clip for its whole duration: no punch-ins, no scale changes, no window following the fingertip. Flow's own handheld drift (and any push-in it rendered) is fine; added camera moves are not. Selfie punch-ins stay, subtle (1080 / 1040).
2. **The screen keeps one scale for the whole clip.** The page is corner-pinned to the tracked monitor at one size. The only motion inside the screen is what a real screen does: the page scrolling, tooltips appearing, a tab switching.
3. **Legibility comes from the capture, not the edit.** Capture the page at a fixed browser zoom (device scale 3) in a viewport whose width matches what the fixed window shows of the monitor, so every line fits inside the window and nothing is cut or lopsided. Outside the viewport the screen is black (the page background is black too).
4. **The finger is fixed, so the content comes to the finger.** Use the page's own scroll (and the hover/tab order) so the line being named sits just above the fingertip on its word. Scroll yes, scale no.
5. **Yellow highlighter strip on the line being read** (#FFE14D), drawn on the page inside the corner pin, wiping left to right in sync with the words, one strip at a time, each fading as the next starts. **Strip rule (approved on 067 V4):** on a light ground (white tooltips) the strip is a true multiply; on a dark-mode page it is a solid highlighter-yellow ground with the page's light text darkened (about 90% strength), because a 35 to 45% yellow over black reads as mud.
6. **Choose each window once** so the area he points at sits centred and as much of the monitor as possible shows. Cutting the monitor's edges is fine; moving the window is not.
7. **Never open a POV on a figure the script avoids** (here "5.5 points ... 5% of the cost"); start on the element being named.

## How V4 does it (tools/pov12/)

- `capture_pages.py <out> <job.json>`: plain Chrome over CDP (`cdp.py launch`), fixed CSS width at device scale 3, lazy media pre-loaded, scrollbars and cursor hidden, sticky header and mobile TOC bar hidden (so content can sit where a high finger points), demo panels hidden where they flash white. Saves one TALL capture per state (none / hover / tab) plus element rects: tooltip text leaves, phrase line boxes (DOM Range), legend boxes.
- `screen.py` `FixedScreen`: page scroll = an eased crop of the tall capture (a scroll is a pure translation), states switch instantly like a real UI, strips from the saved rects. The viewport is placed at `x0` on the 1920 px screen.
- `build.py` with `POV12_SCENES=scenes_v4.py`: `win_u` (the screen u-range to show) gives one fixed window centre from the median tracked quad; the composite uses a constant mapping (no view pan, no zoom).
- **When the finger's travel contradicts the order the content is named in,** play that POV plate in reverse (approved on 067 V4). The narration is off camera, so the audio is untouched. 067 part 2: the finger slid left to right, but Fable (right end of the chart) is named before Astra (left end); reversed, the finger meets each tooltip on its word.
- Find the finger's screen position per spoken word first (track JSON -> inverse homography), then choose viewport width, `x0`, scroll holds and strip times from those numbers.
