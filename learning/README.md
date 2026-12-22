# Learning index

One record per finished video, linking **the conditions of the shoot** to **the
settings chosen** to **what went wrong** to **the verdict**.

This is the learning graph. It is structured data rather than model weights, on
purpose: at three videos, and even at a hundred, there is nowhere near enough
material to fine tune anything. What actually makes the next video better is
starting from the last one's calibration instead of from zero, and that is a
lookup, not a training run.

It is also readable and editable by hand, which weights are not. If a threshold
here is wrong, correct it and the next build uses the corrected one.

## Before starting a new video

```bash
python3 learning/query.py "handheld"          # what did we do on a handheld shoot
python3 learning/query.py "bright room"       # room card or not
python3 learning/query.py --problems          # every failure and its fix
python3 learning/query.py --settings 2        # every setting used on Type 2 builds
```

## After finishing one

Add `videos/<id>.json`. Fields that matter:

- `source` : what arrived. Resolution, true fps range, rotation flag, camera,
  room, framing. These are the *inputs* a future decision keys off.
- `settings` : the numbers actually used. Not the plan, what shipped.
- `decisions` : each judgement call as measured value, choice, reason. This is
  the most valuable field. It is what turns one build into a rule.
- `problems` : what went wrong and what fixed it. Reread before every build.
- `verdict` : Manvendra's actual words.

## Why the fields are shaped this way

Every real decision in these builds has the same form: **measure the input,
compare against a threshold, choose.** Speaker scale comes from a test render.
Room card comes from a hole percentage. Drift correction comes from measured
wander. So the record stores the measurement alongside the choice, which means a
future build can check whether its own measurement falls on the same side of the
line.

## Still to do

- **Local vision labelling for B-roll.** At 100 videos with 30 clips each that is
  3,000 clips to identify. A local vision model through ollama could pre label a
  folder. Worth building when clip volume justifies it, not before.
- **Revisit fine tuning around video 40 to 50.** Manvendra wants this done at some
  point. The honest blocker is data volume: LoRA needs roughly a thousand
  examples per behaviour and today there are about sixty decisions total. Check
  the count in `query.py --count` before reopening it.
