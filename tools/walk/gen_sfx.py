"""The Type 9 sound kit, generated once with ElevenLabs sound-generation (house rule: never synthesised).

    python3 tools/walk/gen_sfx.py [name ...]

Writes Reels/rr-reel-template/public/walk-sfx/<name>.mp3. One sound per motion is the format, so the kit
is built from short, dry, quiet sounds that can repeat forty times without wearing out.
"""
import os, sys, json, pathlib, urllib.request, urllib.error


def key():
    for line in open(os.path.expanduser('~/Developer/video-use/.env')):
        if line.startswith('ELEVENLABS_API_KEY'):
            return line.split('=', 1)[1].strip().strip('"\'')
    sys.exit('no key')


OUT = pathlib.Path(__file__).resolve().parents[2] / 'Reels' / 'rr-reel-template' / 'public' / 'walk-sfx'
OUT.mkdir(parents=True, exist_ok=True)

SFX = {
    'whoosh':  (0.8, 'soft airy whoosh transition, quick and clean, gentle swish of air, no impact, dry'),
    'whoosh2': (0.9, 'smooth low whoosh pass-by, soft and rounded, short, dry'),
    'whip':    (0.5, 'very fast camera whip pan swish, tight and crisp, dry'),
    'pop':     (0.5, 'soft premium user interface pop, small rounded click, dry'),
    'bloop':   (0.5, 'cute soft bubble pop, single short water drop bloop, dry'),
    'tick':    (0.5, 'single tiny soft click, wooden tick, very short and dry'),
    'rise':    (1.2, 'short soft synth riser swell building upward, airy, clean, ends abruptly'),
    'thud':    (0.6, 'soft low thump impact, muted kick on felt, short decay, no high frequencies'),
    'shutter': (0.5, 'single camera shutter click, crisp, dry'),
    'marker':  (0.8, 'highlighter marker pen stroke dragged across paper, single squeaky swipe, dry'),
    'grow':    (1.0, 'playful ascending marimba pluck run, four quick soft notes rising, dry'),
    'ding':    (0.9, 'single bright small bell ding, clean, short tail'),
    'glitch':  (0.5, 'short digital glitch stutter, old television channel switch, crisp and tight'),
    'type':    (1.0, 'fast mechanical keyboard typing, six quick keystrokes, dry'),
    'plug':    (0.5, 'plastic connector plugged into a socket, single satisfying mechanical click snap, dry'),
    'count':   (1.0, 'fast mechanical counter ticking upward rapidly then stopping with a soft click, dry'),
    'sparkle': (0.9, 'small magical shimmer chime, soft glittering sparkle, short'),
    'paper':   (0.6, 'single sheet of paper sliding quickly onto a desk, soft, dry'),
}

k = key()
only = set(sys.argv[1:])
for name, (dur, prompt) in SFX.items():
    if only and name not in only: continue
    p = OUT / f'{name}.mp3'
    if p.exists() and not only: continue
    req = urllib.request.Request('https://api.elevenlabs.io/v1/sound-generation',
        data=json.dumps({'text': prompt, 'duration_seconds': dur, 'prompt_influence': 0.5}).encode(),
        headers={'xi-api-key': k, 'Content-Type': 'application/json'})
    try:
        with urllib.request.urlopen(req) as r: p.write_bytes(r.read())
    except urllib.error.HTTPError as e:
        print('FAIL', name, e.code, e.read()[:200]); continue
    print('ok', name, p.stat().st_size)
