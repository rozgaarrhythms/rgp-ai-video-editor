# Rozgaar Rhythms — 50/50 Split Screen Video Editing Tool

Local video rendering engine and visual builder for Rozgaar Rhythms Type 1 (50/50 Split Screen Overlay) reels, modeled after the proven architecture in `010-jev-typesafe-ai-preview.mp4`.

---

## ⚡ Quick Start

### 1. Launch the Builder
Double-click `Start Split Screen.command` in Finder, or run from terminal:
```bash
python3 app/app.py
```
This boots a zero-dependency local HTTP server at **`http://localhost:7400`** and opens your browser.

### 2. Add Assets in Browser
1. **Project Name & Trigger**: Name your reel (e.g. `010-jev-typesafe-ai`) and set the Instagram comment trigger keyword (e.g. `PDF` or `JEV`).
2. **Talking Head Video**: Drop your main speaker footage. The engine crops and scales it to `840×780`, preserving the entire speaker, microphone, and background (no cutout).
3. **Top Media Overlays**: Drop 1 to 4 B-roll videos or graphics. Each item automatically maps to a section chip with animated gear and chapter timestamp.
4. **Captions**: Auto-transcribed or drop a custom `captions.json`.

### 3. Click "BUILD REEL (1080×1920)"
The pipeline normalizes all assets to constant framerate (CFR 30fps), extracts 48kHz audio, bundles Remotion React code, and exports a finished 1080×1920 vertical video directly into `projects/<project>/<project>-V1.mp4`.

---

## 📐 Layout Specifications

All coordinates and dimensions sit strictly within Instagram reels safe zones:

```
┌─────────────────────────────────────────────────────────┐  Y: 0
│                   SAFE ZONE (Top 160px)                 │
├─────────────────────────────────────────────────────────┤  Y: 160
│   TOP 50% MEDIA BOX (W: 1008px, H: 720px, r: 24px)      │
│   • Video or image overlay                              │
│   • Section Chip ("01. ARCHITECTURE" + rotating gear)   │
│   • Chapter minimap indicator dots                      │
├─────────────────────────────────────────────────────────┤  Y: 880
│   CENTER CAPTION BAND (W: 1080px, H: 65px at Y: 915px)  │
│   • Word-by-word kinetic highlight (#F0313D / #F5F0E8)  │
├─────────────────────────────────────────────────────────┤  Y: 1005
│   BOTTOM 50% TALKING HEAD BOX (W: 840px, H: 780px)      │
│   • Whole human speaker (no cutout, mic & room intact)  │
│   • Lanczos scaled CFR 30fps video                      │
├─────────────────────────────────────────────────────────┤  Y: 1785
│   WATERMARK (@rozgaarrhythms)                           │
│   SAFE ZONE (Bottom 100px)                              │
└─────────────────────────────────────────────────────────┘  Y: 1920
```

---

## 📁 Directory Structure

```
Split screen template/
├── Start Split Screen.command    # Double-click launcher for macOS
├── README.md                     # This documentation
├── app/                          # Local web application
│   ├── app.py                    # Stdlib HTTP server (port 7400) & pipeline runner
│   ├── prep.py                   # Asset normalizer, Whisper transcriber & data generator
│   ├── index.html                # Responsive web UI with live 9:16 interactive preview
│   └── fonts/                    # Poppins fonts for offline rendering
├── projects/                     # Staged projects and rendered videos
│   └── <project-slug>/
│       ├── assets/
│       │   ├── talking-head.mp4  # Source talking head
│       │   └── top-media/        # B-roll overlay files
│       ├── data/
│       │   ├── meta.json         # Project metadata
│       │   └── captions.json     # Word-level captions
│       ├── <project>-V1.mp4      # Finished 1080×1920 render
│       └── RENDER-SPEC.md        # Complete render audit spec
└── template/                     # Remotion React/TypeScript rendering engine
    ├── package.json
    ├── remotion.config.ts
    ├── tsconfig.json
    ├── public/split-screen/      # Normalized assets served during render
    └── src/
        ├── Root.tsx              # Remotion Root composition
        ├── brand.ts              # Rozgaar Rhythms brand tokens
        └── SplitScreen/
            ├── index.tsx         # Root composition entry
            ├── theme.ts          # Safe zones, dimensions, colors
            ├── data.ts           # Schema & dynamic project data
            ├── shell.tsx         # 50/50 container layout
            ├── scenes.tsx        # Top overlay scenes & media switcher
            └── primitives.tsx    # Gear, Section Chip, Minimap dots
```

---

## 🛠️ CLI & Headless Workflow

To rebuild or script renders directly from terminal without the browser UI:

```bash
# 1. Normalise assets and update Remotion data
python3 app/prep.py "projects/example-project"

# 2. Render directly via Remotion
cd template
npx remotion render SplitScreen ../projects/example-project/example-project-V1.mp4
```

To run Remotion Preview Studio locally:
```bash
cd template
npx remotion preview
```

