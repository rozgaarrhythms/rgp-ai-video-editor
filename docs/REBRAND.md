# Make it yours

The templates ship with Rozgaar Rhythms and Lumos branding so they render as they are. Change these before you publish.

| What | Where |
|---|---|
| Colours, fonts, brand name | `Reels/rr-reel-template/src/brand.ts` |
| Type 1 palettes (dark and light) | `Reels/rr-reel-template/src/DesignSkills/theme.ts` |
| End screen layers (`base`, `ig`, `yt` for `9x16` and `16x9`) | `Reels/rr-reel-template/public/rr-end-screen/` |
| End screen videos the ffmpeg tools append | `RR-End-Screen-9x16.mp4`, `RR-End-Screen-16x9.mp4` |
| Music bed | `bg-music.mp3` (any track you have the rights to) |
| Social links in the PDF giveaway | `SOCIALS` in `tools/type8/checklist_pdf.py` |
| Lumos colours, fonts and logo | `lumos/motion/src/brand.ts`, `lumos/motion/src/logoPaths.ts`, `lumos/motion/public/brand/` |
| Style 01 palette and logo | `lumos/styles/01-gold-aurora-spokesperson/project/src/v2/look.ts`, `public/logo.png` |

To re-render the end screen videos after changing the layers:

```bash
cd Reels/rr-reel-template
npx remotion render RREndScreenVertical ../../RR-End-Screen-9x16.mp4
npx remotion render RREndScreenLandscape ../../RR-End-Screen-16x9.mp4
```

Then search for what is left: `grep -rniE "rozgaar|lumos" Reels/rr-reel-template/src lumos tools`.
