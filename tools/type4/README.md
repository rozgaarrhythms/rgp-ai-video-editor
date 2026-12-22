# Type 4 pipeline

Five steps. Each one writes a file the next one reads, so any step can be re-run
alone and nothing is hand-timed.

```
005-fruit-fly-brain.md          the script Manvendra wrote
  │
  ├─1─ parse_script.py     ──▶  beats.json          44 beats, text only
  │
  ├─2─ scratch_vo.py       ──▶  beats.json + wav    real durations, macOS `say`
  │                             (throwaway ruler, never a deliverable)
  │
  ├─3─ scenes.py                the only hand-authored file: which beat gets
  │                             which visual, and every asset the film needs
  │
  ├─4─ emit.py             ──▶  src/LongForm/beats.ts    what Remotion renders
  │                        ──▶  PROMPTS.md               what Manvendra has to go get
  │
  └─5─ retime.py           ──▶  beats.json          re-cut to the real read
                                then re-run emit.py
```

## Doing it again for the next video

```bash
python3 tools/type4/parse_script.py "Main Files- RR/00N-topic/script.md" -o beats.json
python3 tools/type4/scratch_vo.py beats.json --voice Aman --rate 180
#   edit scenes.py: assign a scene to every new beat id, register new assets
python3 tools/type4/emit.py
cd Reels/rr-reel-template && npx remotion render LongForm out/00N-blockout.mp4
```

`emit.py` fails loudly if a beat has no scene, so a half-mapped script cannot
render by accident.

## When the recording arrives

```bash
python3 tools/type4/retime.py --vo "Main Files- RR/006- Fruit Fly Brain/Raw Talking head/006-vo.wav"
python3 tools/type4/emit.py
```

Drop the on-camera takes into `Raw Talking head/` named by beat id
(`s1-social-cut-cold-03.mp4`). The blockout prints that filename on every black
card, so there is no guessing which take belongs where.

## Why the scratch read exists

A five minute cut has around forty visual changes. Estimating each one from a
words-per-minute figure puts every beat slightly further out of step than the
last, and by minute four the pictures are visibly behind the voice. Measuring a
throwaway read costs nothing, runs offline, and removes the drift completely.
