# Safe zone rules for Instagram Reels (9:16)

These are the rules we use on every vertical video. If text, a graphic or a face lands outside them, Instagram's buttons cover it or the phone screen cuts it off.

## The numbers (on a 1080 x 1920 canvas)

| Rule | Value |
|---|---|
| Canvas | 1080 x 1920, 9:16, 30 fps |
| Safe zone for text, graphics and faces | **x 80 to 1000, y 250 to 1500** |
| Top keep-out (header, "Reels", camera icon) | y 0 to 250 |
| Bottom keep-out (username, caption, audio) | y 1500 to 1920 |
| Right side, below y 860 (like, comment, share, more) | **stop at x 887** |
| Left edge | keep 80 px clear |
| Phone crop | about **51 px cut off each side** |

### Why the phone crop matters

Most phones are taller than 9:16 (about 19.5:9). Instagram fills the screen's height, so roughly 51 px gets cut off the left and right of your video, before the app's buttons cover anything. Text at x 40 that looks fine in your editor is gone on the phone. That is why the safe zone starts at x 80, not at the edge.

## What's in this folder

| File | What it is |
|---|---|
| `03-Safe-zone-overlay-1080x1920.png` | **Transparent overlay.** Put it on the top track in CapCut, Premiere, Final Cut or Canva while you edit, and hide it before export |
| `04-Safe-zone-guide.png` | The rules on one image, to keep on your phone |
| `05-Example-our-reel-with-overlay.jpg` | Two frames from one of our reels with the overlay on top: everything sits inside the red line |

## How to check a video before posting

1. Drop `03-Safe-zone-overlay-1080x1920.png` on top of your timeline.
2. Scrub through and stop on every new title, caption, chip or graphic. Nothing important should cross the red line.
3. Watch the right side below the middle of the screen: that's where the like, comment and share buttons sit.
4. If something doesn't fit, shorten the words or move it. Don't shrink the margins.
5. Hide the overlay, export, and check the final file on your phone once before posting.

To stamp the overlay on a still from the command line (needs ffmpeg):

```
ffmpeg -ss 5 -i video.mp4 -i 03-Safe-zone-overlay-1080x1920.png -filter_complex "[0][1]overlay" -frames:v 1 check.png
```

## Export settings we use

- 1080 x 1920, 30 fps, H.264, 8-bit, standard colour range (not "full range")
- AAC audio, 48 kHz, stereo
- Voice around -20 LUFS, background music about 10 dB under the voice
- In Instagram, turn on "Upload at highest quality" (Settings > Data usage and media quality)

Made by Rozgaar Rhythms.
