# 5. QA and ship

## Before calling an edit done

- **Contact sheet** every edit (8 frames, one per beat) and look at it. Render stills at the densest frames, not only the calm ones.
- **Cut rhythm against the reference**: run `scripts/cuts.sh` on your own render. Frames per cut and bursts should land near the reference's numbers.
- **Layers**: pick one dense frame per edit and count its live layers. Under 4 means it will feel thin next to the reference.
- **Product fidelity**: for every shot that shows the product, crop it and compare with the real product: shape, colour, tint, bridge, hinges, temples. Name what you checked.
- **Identity**: same face in every world. Flag any clip where she drifts.
- **Safe zone**: text and faces inside the platform's UI-free area (see `rr-house-rules.md` for Instagram's numbers).
- **Ending**: the last 7 frames are the settled logo, clean, no RGB.
- **Sound**: if there is no music yet, say so plainly. Map the sound hits per shot in the storyboard so the mix is quick later.

## Masters

- h264, CRF 14, yuv420p, 1080x1920, 30 fps (`render.sh`).
- Web previews for pages: 720 px wide, CRF 23 to 24, no audio, with a poster.
- Keep the 24 fps generation originals; the conformed copies are rebuildable.

## Hand-off to the user

Show the edits side by side with their shot tables, say what is generated and what is code, and list what is still open (music, real app screens, official wordmarks, consent for a real face). For a link the team can comment on, build it with the `videos-figma` skill, vertical-edit variant: each final cut beside its animatic, a clickable shot list that seeks both players, one comment thread per edit.

## Folder layout that travels

```
references/            the reels + analysis/ (cuts, sheets)
assets/                products: images, cutouts, 3D models
jobs/ logs/            every fal request and its log
outputs/char|worlds|r2|video|edits
scripts/               job writers, prep, fal_run.py
edit/                  the Remotion project (kit copy), public/ holds conformed media
storyboard/ showcase/  the animatic and the shareable page
```

Keep `.env` (the fal key) out of every copy and every deploy.
