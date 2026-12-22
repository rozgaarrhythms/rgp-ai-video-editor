# RGP: Your AI video editor

**Give an AI coding agent your footage and a script. It cuts, captions, animates, mixes and exports the finished video.**

RGP is the editing system behind [Rozgaar Rhythms](https://www.instagram.com/rozgaarrhythms/), opened up for everyone. It holds **31 templates**, the tools that build them, and a memory of every decision made along the way. It is written so that any frontier LLM (Claude, GPT, Gemini, or whatever comes next) can open the folder, read one file, and start editing.

There is no timeline to drag. Every video is code: Remotion for the picture, FFmpeg for the cut and the mix, Python for the measuring, and an agent to drive it.

![Fourteen of the templates](docs/img/templates.jpg)

<img src="docs/img/demo.gif" width="260" alt="Motion Builder demo reel">

*Made with one command from [this JSON file](examples/motion-builder-demo/motion.json). No footage, no timeline: `python3 tools/motion_builder/build.py "examples/motion-builder-demo" --placeholder`*

---

## Why I built this

I started my career in video editing and marketing. Today I work as an AI Solutions Architect. Through all of it, one thing has mattered to me more than anything else: **visual design.** How a frame is composed, when a word lands, how much air sits around a headline.

I started RGP around the time Sonnet 4.6 came out. Back then even Opus could not make a proper video. The models could write the code, but they had no eye. Captions sat under the Instagram buttons. Heads got cropped. Every animation eased the same way. And each new chat made the same mistakes again, because nothing carried over from the last one.

So I stopped asking for better prompts and built the layer around the model instead:

- I wrote down every rule I edit by, with the number I measured and not just the opinion.
- I turned each format that worked into a **template**, so a good edit only has to be designed once.
- I logged every video: what we shot, what we chose, what broke, how we fixed it, and whether I approved it. That became the **memory graph** the agent reads before it starts the next one.
- I put the rules that must never break into code, so a render stops before it can go wrong.

The models got better on their own. The taste came from here.

## What I mean by "trained the memory graph"

I did not fine-tune a model, and you don't need to either. The learning lives in files, and the agent looks it up. In proper terms:

| Term | What it is in RGP |
|---|---|
| **Agent harness** | This repo: the tools, rules and checks wrapped around the LLM. The model is the brain, the harness is the editing suite |
| **Context engineering** | [AGENTS.md](AGENTS.md) routes the agent to the one spec it needs for this video, so its context window isn't filled with all the others |
| **Long-term agent memory** | [`learning/`](learning/): 57 finished videos, 187 decisions and 165 problems with their fixes, one JSON record per video |
| **Retrieval (RAG), not fine-tuning** | `python3 learning/query.py "bright room"` pulls the past videos that match before a new build. 187 decisions are far too few to fine-tune on, and a lookup is easy to read and correct |
| **Memory graph** | Each record links shoot conditions → settings → problem → fix → verdict. It is structured JSON with keyword search. There is no graph database and no embeddings |
| **Grounding** | Every claim on screen gets a real proof: a repo page, a paper, a source with the line highlighted |
| **Deterministic guardrails** | The Instagram safe zone, loudness and duration are checked by code, not by the model's judgement. In the Checklist template a layout that breaks the safe zone throws before the first frame renders |
| **Deterministic timing** | Word-level speech recognition (ASR) decides when a graphic lands. The model never guesses a timestamp |
| **Human in the loop** | You approve the still, then the render. The verdict goes back into memory |
| **Multi-model orchestration** | A frontier model designs a new format once. After that, a small cheap model can fill in the JSON for the next video |
| **Prompt pack / skills** | [`skills/`](skills/): editing formats packaged as Agent Skills, so "make this a Type 1" is a full instruction |

## I now have 31 templates

**24 from Rozgaar Rhythms (RR) and 7 from Lumos**, my 3D-printed lamp brand. 29 are working code. Two (marked *spec*) are written edit guides that an agent can follow or build from.

### RR templates (24)

| # | Template | Shape | What it is | Where |
|---|---|---|---|---|
| 1 | **Type 1: Always Animation with Speaker** | 9:16 | You, cut out of your room, with a motion-design panel above you that changes every 3 to 5 seconds on your words | [spec](Knowledge/video-type-1.md) · `src/DesignSkills` |
| 2 | **Type 1.2: Light** | 9:16 | The same format on a cream ground. One prop switches it | [spec](Knowledge/video-type-1.md) · `DesignSkillsLight` |
| 3 | **Type 2: Yap** | 9:16 | Casual talking head. Dead air removed, one-word captions, title card, no effects | [spec](Knowledge/video-type-2.md) · `src/Yap` |
| 4 | **Type 3: Prompt Reveal** | 9:16 | The AI video on top, the prompt that made it scrolling below, a COMMENT bar in between | [app](Video%20editing%20tools/Prompt%20reveal%20template) |
| 5 | **Type 4: Long Form Edit** | 16:9 | 5 to 8 minute YouTube explainer. Renders a full blockout before any asset exists | [spec](Knowledge/video-type-4.md) · `tools/type4` |
| 6 | **Type 5: In-Frame Motion** | 9:16 | The shot stays whole and reframes between 16:9, 1:1 and 4:5 while graphics use the space left | [spec](Knowledge/video-type-5.md) · `src/LinkedIn` |
| 7 | **Type 6: Caption Motion** | 16:9 | The captions are the design: one hero word per phrase in gradient serif italic | [spec](Knowledge/video-type-6.md) · `src/CaptionMotion` |
| 8 | **Type 7: Mechanism Motion** | 9:16 | Every beat is a drawn mechanism (nodes, wires, gauges) or a real proof in a window | [spec](Knowledge/video-type-7.md) · `src/Type7` |
| 9 | **Type 8: Checklist** | 9:16 | Green-screen read of a list. Each item turns red on its first word and ticks green on its last. Also makes a PDF giveaway | [spec](Knowledge/video-type-8.md) · `src/Type8` |
| 10 | **Checklist, Version B** | 9:16 | The checklist as a tabbed app window over your plate | [guide](tools/checklist_b/README.md) |
| 11 | **POV 1.1: Phone on a Real Screen** | 9:16 | Your screen recording tracked onto a monitor filmed on a phone | [spec](Knowledge/video-pov-1.md) · `tools/pov` |
| 12 | **POV 1.2: Point at the Screen** | 9:16 | Your finger points at a real page. The green monitor is keyed, tracked and corner-pinned, and the finger stays in front | [spec](Knowledge/video-pov-1-2.md) · `tools/pov12` · [fast path](Video%20editing%20tools/POV%20corner-pin%20template) |
| 13 | **Type 9: Walk and Talk** | 9:16 | Selfie walk, cut with full-screen white cards, proofs and memes | [spec](Knowledge/video-type-9.md) · `tools/walk` |
| 14 | **Type 10: White Studio** | 9:16 | You in a white room, giant red words landing behind you | `src/Studio` · built in `src/Blamed` |
| 15 | **UGC Sticker** | 9:16 | Phone-style video with stickers placed clear of your eyes and mouth | [spec](Knowledge/video-ugc-sticker.md) · `tools/ugc` |
| 16 | **Cut-out Collage** | 9:16 | Paper cut-outs, tape and texture, stop-motion feel | `src/Collage` · built in `src/OneInsult` |
| 17 | **RGP Motion Builder** | 9:16 | Voiceover in, 19 ready-made before/after UI demos out | [spec](Knowledge/video-type-motion-builder.md) · `tools/motion_builder` |
| 18 | **Build with AI (episodes)** | 9:16 | Selfie takes plus screen recordings, auto-cut from one `episode.json` | [guide](tools/bwai/README.md) |
| 19 | **Faceless Reel** | 9:16 | No camera at all: local AI voice plus motion from one `reel.json` | [guide](tools/faceless/README.md) |
| 20 | **Split Screen 50/50** | 9:16 | Two clips stacked, in a browser app | [app](Video%20editing%20tools/Split%20screen%20template) |
| 21 | **Bolt Strike** | 16:9 | A lightning logo sting with a live tuner | [app](Video%20editing%20tools/Bolt%20Strike) |
| 22 | **Hype Up** | 9:16 | News hype cut: your take between fast proof cards | `src/Hype078` |
| 23 | **3D shots in Blender** | 9:16 | Six presets: title reveal, turntable, isometric diagram, logo spin, stat counter, phone mock | [guide](Knowledge/blender-motion-pipeline.md) · `tools/blender` |
| 24 | **YouTube long-form board walk** *(spec)* | 16:9 | 8 to 20 minutes of you walking through one big board | [spec](Knowledge/video-type-youtube-longform.md) |

### Lumos templates (7)

| # | Template | Shape | What it is | Where |
|---|---|---|---|---|
| 25 | **Daily Tidbit + Meme Sounds** | 9:16 | A small-business story, with a sound on every emotional beat | `OrderDiaries002` in [`lumos/motion`](lumos/motion) |
| 26 | **Meme Sound + Meme Video** *(spec)* | 9:16 | The same, with meme clips playing while the voice pauses | [catalogue](lumos/Video-Architecture.html) |
| 27 | **Style 01: Gold Aurora Spokesperson** | 9:16 | A 20 to 30 second offer ad: hard push-in, one gold word at a time, flash cuts, cut-out over an aurora | [spec](lumos/styles/01-gold-aurora-spokesperson/STYLE.md) |
| 28 | **Product Launch Film** | 16:9 | Product film cut to the beat, with an exploded view | `LaunchFilm` in [`lumos/motion`](lumos/motion) |
| 29 | **Product Motion** | 9:16 | Rotating product with callouts pinned to its parts | `BatShadowLampV2` in [`lumos/motion`](lumos/motion) |
| 30 | **Remix** | 9:16 | Re-cuts a folder of videos into new versions with new music | [`lumos/remix`](lumos/remix) |
| 31 | **Blender product rig** | 9:16 | Hook, orbit, explode and payoff camera shots for your own 3D model | [`lumos/blender`](lumos/blender) |

**See them all:** download the repo and double-click `Video-Architecture.html` for every RR format with frames, anatomy and rules. `lumos/Video-Architecture.html` covers the Lumos ones.

## What you get in this

- **31 templates**, plus the code of the videos they came from: 99 Remotion compositions in the RR project and 12 more under `lumos/`.
- **A library of 130 transitions and 161 effects**, each with a live demo, an ID, and its name in Premiere, After Effects, Resolve, Final Cut, CapCut and FFmpeg. Open `Video-Effects-Transitions.html`. The agent reads [`fx-registry.json`](Knowledge/fx-registry.json), so you can say *"apply TR-WCM-01 at 00:04"*.
- **The memory:** 57 video records with settings, problems and fixes.
- **22 knowledge docs:** format specs, sound design, caption strategy, a motion vocabulary and the Blender pipeline.
- **Tools** for speaker cut-outs, green screen, screen tracking, word-timed captions, voice ducking and mastering, QA sheets and PDF giveaways.
- **A safe-zone overlay and guide** for Instagram Reels.
- **3 Agent Skills** written for this system: `rr-type-1`, `rr-type-2` and `video-copy-cat`.
- **A placeholder tool.** You can preview any template before you shoot anything.
- End screens, music bed, sound effects and open-licence fonts to start with. Swap in your own brand.

## What to install

### 1. The basics

| Tool | Why | Get it |
|---|---|---|
| [Node.js](https://nodejs.org) 18+ | Runs Remotion | `brew install node` |
| [FFmpeg](https://ffmpeg.org) | Every cut, mix and export | `brew install ffmpeg` |
| [Python](https://python.org) 3.11 to 3.13 | The editing tools | `brew install python@3.13` |
| An AI coding agent | The editor itself | [Claude Code](https://claude.com/claude-code), Codex, Gemini CLI, Cursor, or any agent that can read files and run commands |
| Xcode Command Line Tools *(macOS)* | Apple Vision cut-outs and text reading | `xcode-select --install` |
| [Blender](https://www.blender.org) 5+ *(optional)* | 3D shots | `brew install --cask blender` |

### 2. Installed for you by `./setup.sh`

| Package | Why |
|---|---|
| [Remotion](https://www.remotion.dev) 4 | Video in React. Every template renders through it |
| [HyperFrames](https://github.com/heygen-com/hyperframes) | Video in HTML. `/brag` runs on it |
| [faster-whisper](https://github.com/SYSTRAN/faster-whisper) and [Whisper](https://github.com/openai/whisper) | A timestamp for every word |
| [MediaPipe](https://github.com/google-ai-edge/mediapipe), [OpenCV](https://opencv.org), NumPy, SciPy, Pillow | Face position, tracking, measuring, contact sheets |
| [Playwright](https://playwright.dev), [PyMuPDF](https://pymupdf.readthedocs.io), [yt-dlp](https://github.com/yt-dlp/yt-dlp) | Page captures, PDFs, reference links |
| [Kokoro](https://github.com/thewh1teagle/kokoro-onnx) (`--voice`) | Free local voice for the Faceless Reel |
| [rembg](https://github.com/danielgatis/rembg) (`--matte`) | Background removal when you are not on a Mac |

### 3. Agent skills from GitHub

RGP is built to work alongside these. `./setup.sh --skills` installs the ones marked ●. The rest are optional. They belong to their authors and install from their own repos.

| Skill | What it adds | Install |
|---|---|---|
| ● [hyperframes](https://github.com/heygen-com/hyperframes) | HTML video, about 450 ready blocks, media search, rebuilding a video from a file | `npx skills add heygen-com/hyperframes` |
| ● [brag](https://github.com/latent-spaces/brag) | `/brag`: turns a project into a launch video | `npx skills add latent-spaces/brag` |
| ● [remotion-dev/skills](https://github.com/remotion-dev/skills) | Official Remotion best practice | `npx skills add remotion-dev/skills` |
| ● [reanimate](https://github.com/NiazMorshed2007/reanimate) | Copies the motion of a reference, frame by frame, and checks it | `npx skills add NiazMorshed2007/reanimate` |
| ● [gsap-skills](https://github.com/greensock/gsap-skills) | Official GSAP animation | `npx skills add greensock/gsap-skills` |
| ● [emilkowalski/skills](https://github.com/emilkowalski/skills) | Motion taste: easing, choreography, animation review | `npx skills add emilkowalski/skills` |
| ● [impeccable](https://github.com/pbakaus/impeccable) | Design critique and polish | `npx skills add pbakaus/impeccable` |
| ● [taste-skill](https://github.com/Leonxlnx/taste-skill) | Stops generic AI-looking design | `npx skills add Leonxlnx/taste-skill` |
| ● [humanizer](https://github.com/blader/humanizer) and [stop-slop](https://github.com/hardikpandya/stop-slop) | Scripts and captions that sound human | `npx skills add blader/humanizer` |
| [video-use](https://github.com/browser-use/video-use) | Edits raw footage by conversation | Clone it, then follow its README |
| [agent-video-toolkit](https://github.com/digitalsamba/agent-video-toolkit) | FFmpeg, MoviePy, ElevenLabs and Playwright-recording skills | Clone it, then follow its README |
| [stickman-video-director](https://github.com/doorlessai/stickman-video-director) | Stick-figure explainers | `npx skills add doorlessai/stickman-video-director` |
| [anatomy](https://github.com/wheresryan22/anatomy) | Crafted explainer visuals | `npx skills add wheresryan22/anatomy` |
| [threejs-skills](https://github.com/CloudAI-X/threejs-skills) | 3D scenes in the browser | `npx skills add CloudAI-X/threejs-skills` |
| [claudedesignskills](https://github.com/freshtechbro/claudedesignskills) | Motion, Framer and 3D web skills | See its README |
| [higgsfield-ai/skills](https://github.com/higgsfield-ai/skills) | AI image and video generation (paid account) | `npx skills add higgsfield-ai/skills` |
| [claude-mem](https://github.com/thedotmack/claude-mem) | Memory across chat sessions | `npx claude-mem install` |

## Quick start

```bash
git clone https://github.com/rozgaarrhythms/rgp-ai-video-editor.git
cd rgp-ai-video-editor
./setup.sh                      # add --voice, --matte, --skills or --all
source .venv/bin/activate
```

**1. Check it works.** This needs no footage:

```bash
cd Reels/rr-reel-template && npx remotion render Example out/example.mp4 && cd ../..
```

**2. Preview a template with placeholders:**

```bash
python3 tools/placeholders.py speaker
cd Reels/rr-reel-template && npx remotion studio      # open "DesignSkills"
```

**3. Open the folder in your agent and talk to it:**

> Read AGENTS.md. My footage is in `Main Files- RR/001-my-topic/Raw/`. Make it a Type 1. Show me a still before you render.

> Read AGENTS.md. I have no footage. Write a 25 second script about password managers and build it as a Faceless Reel.

> Here is a reel I like: `<link>`. Tell me which of our transitions and effects it uses, then plan my next video in that style.

**4. Make it yours.** Change the colours, fonts, handle and end screen. [docs/REBRAND.md](docs/REBRAND.md) lists the files.

## How it works

```mermaid
flowchart LR
  A[Footage + script] --> B[Agent reads AGENTS.md]
  B --> C[(Memory<br/>learning/)]
  B --> D[Template spec<br/>Knowledge/]
  C --> E[Beat sheet JSON]
  D --> E
  A --> F[Whisper<br/>word timings]
  F --> E
  E --> G[Remotion / Blender<br/>picture]
  E --> H[FFmpeg<br/>voice, music, SFX]
  G --> I[Mux + QA checks<br/>safe zone, loudness, stills]
  H --> I
  I --> J{You approve?}
  J -- no --> E
  J -- yes --> K[Final MP4]
  J -- verdict --> C
```

## Good to know

- **Built on a Mac.** The Apple Vision cut-outs and the macOS placeholder voice need macOS. Remotion, FFmpeg, captions, mixing and most of the Python should run on Linux and Windows (WSL), but I have not tested them there. Use `--matte` for cut-outs.
- **Footage is not included.** My raw footage, client work, licensed fonts and third-party music and clips are left out on purpose. `media-slots.json` lists every file a template expects, with its size and length.
- **The end screen and logos are my brand.** They ship as working examples. Please replace them before you publish.
- **Remotion has its own licence.** It is free for individuals and small teams. Larger companies need a [company licence](https://www.remotion.dev/license).
- Some docs keep my own notes, dates and video numbers. That is the memory, and it explains *why* each rule exists.

## Keywords

AI video editor · agentic video editing · agent harness · context engineering · agent memory · knowledge graph · retrieval-augmented generation (RAG) · Agent Skills · Claude Code · Codex · Gemini CLI · Remotion · HyperFrames · FFmpeg · Whisper word-level captions · motion design · motion graphics · kinetic typography · Instagram Reels · YouTube Shorts · TikTok · faceless video · programmatic video · video as code · multimodal AI · human in the loop · deterministic guardrails · Blender automation

## Contributing and licence

New templates are welcome: see [CONTRIBUTING.md](CONTRIBUTING.md). The code is under the [MIT licence](LICENSE). Names, logos and likenesses, and everything other people made, are covered in [THIRD_PARTY.md](THIRD_PARTY.md).

Built by **Manvendra Kumar** · [Instagram @rozgaarrhythms](https://www.instagram.com/rozgaarrhythms/) · [YouTube Rozgaar Rhythms](https://www.youtube.com/channel/UCXxtbhjS3mZmFcrd-XFArVw)
