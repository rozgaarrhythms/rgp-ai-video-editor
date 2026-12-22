# v3 master (Manvendra's notes, 14 Dec): voice on top, music under it, SFX under the music.
#  - keypresses only in the opening scene (before the first flash)
#  - camera-flash SFX only up to 0:07 (flashes at frames 64, 163)
#  - dial ring (frames 242 → 267): "digital text" from youtube.com/shorts/XeHBIKgekY4 @ 0:05
#  - checklist card rising (frame 431): "slow whoosh" from the same Short @ 0:02
#  - each row tick: first second of youtube.com/shorts/X5aIWt7tYzE
#  - music: MAP-retro-futurist-science.wav (129.2 BPM), cut so its drop (14.14 s) lands on the
#    first flash (2.133 s), ducked under the voice, lifted for the end card, faded to close.
import json, os, subprocess
import numpy as np, soundfile as sf, pyloudnorm as pyln, random, glob

HERE = os.path.dirname(os.path.abspath(__file__))
STYLE = os.path.join(HERE, "../..")  # the style folder (assets/ lives here)
PROJ = os.path.join(HERE, "..")
SRC = os.path.join(STYLE, "assets/sfx/src")
SR = 48000
DUR = 25.0
N = int(DUR * SR)
OUT = os.path.join(HERE, "../public/audio/v3.wav")
meter = pyln.Meter(SR)

def ff(src, ss=None, t=None, af=None):
    cmd = ["ffmpeg", "-v", "error"]
    if ss is not None: cmd += ["-ss", str(ss)]
    if t is not None: cmd += ["-t", str(t)]
    cmd += ["-i", src, "-ac", "2", "-ar", str(SR)]
    if af: cmd += ["-af", af]
    raw = subprocess.run(cmd + ["-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).copy()

def fit(x):
    return np.pad(x, ((0, max(0, N - len(x))), (0, 0)))[:N]

def place(buf, clip, t):
    i = int(round(t * SR))
    if i < 0: clip, i = clip[-i:], 0
    n = min(len(clip), len(buf) - i)
    if n > 0: buf[i:i + n] += clip[:n]

def to_lufs(x, target):
    l = meter.integrated_loudness(x)
    return x * 10 ** ((target - l) / 20)

def fades(x, fin=0.004, fout=0.06):
    x = x.copy(); a = int(fin * SR); b = int(fout * SR)
    x[:a] *= np.linspace(0, 1, a)[:, None]; x[-b:] *= np.linspace(1, 0, b)[:, None]
    return x

# ---------- voice: cleaned, gently compressed, the loudest thing in the mix ----------
voice = fit(ff(os.path.join(PROJ, "public/footage/base.mov"), af="highpass=f=80,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120:makeup=2,equalizer=f=3000:t=q:w=1.2:g=2"))
VO_END = 21.97
voice = to_lufs(voice[: int(VO_END * SR)], -16.0)
voice = fit(voice)

# ---------- music ----------
DROP_TRACK, DROP_VIDEO = 14.141, 2.133
music = fit(ff(os.path.join(STYLE, "assets/music/MAP-retro-futurist-science.wav"), ss=DROP_TRACK - DROP_VIDEO, t=DUR + 0.5))
music = to_lufs(music, -23.0)
# sidechain duck from the voice envelope (fast attack, slow release)
env = np.sqrt(np.convolve((voice ** 2).mean(1), np.ones(int(0.05 * SR)) / int(0.05 * SR), mode="same"))
active = (20 * np.log10(env + 1e-9) > -45).astype(np.float32)
att, rel = 1 - np.exp(-1 / (0.03 * SR)), 1 - np.exp(-1 / (0.35 * SR))
g = np.zeros_like(active); s = 0.0
for i in range(len(active)):
    s += (active[i] - s) * (att if active[i] > s else rel); g[i] = s
duck_db = -6.0 * g
t = np.arange(N) / SR
lift = np.clip((t - 21.97) / 0.4, 0, 1) * 7.0               # end card: music comes up
fade = np.clip((DUR - t) / 2.6, 0, 1) ** 1.5                # close over the last 2.6 s
music *= (10 ** ((duck_db + lift) / 20) * fade)[:, None]

# ---------- SFX (each sits under the music) ----------
fx = np.zeros((N, 2), np.float32)
flash = fades(ff(os.path.join(STYLE, "assets/sfx/camera_flash.wav")))
for fr in (64, 163):                                         # shutter only up to 0:07
    place(fx, to_lufs(flash, -33), (fr - 1) / 30 - 0.03)
digital = fades(ff(os.path.join(SRC, "short_XeHBIKgekY4.wav"), ss=5.29, t=0.86))
place(fx, to_lufs(digital, -35), 242 / 30)                   # gold ring starts → completes
whoosh = fades(ff(os.path.join(SRC, "short_XeHBIKgekY4.wav"), ss=1.50, t=1.30), fout=0.25)
place(fx, to_lufs(whoosh, -34), 433 / 30 - 0.50)             # peak on the card's fastest frame
tick = fades(ff(os.path.join(SRC, "short_X5aIWt7tYzE.wav"), ss=0.0, t=1.0))
for row in (14.68, 15.90, 17.86):
    a = round(row * 30) + 3
    place(fx, to_lufs(tick, -35), a / 30 - 0.10)

# keypresses: opening scene only
random.seed(2026)
pool = [ff(p, af="highpass=f=180,lowpass=f=3500,lowpass=f=3500") for p in sorted(glob.glob(os.path.join(STYLE, "assets/sfx/keyboard/keypress-*.wav")))]
keys = np.zeros((N, 2), np.float32)
for k in json.load(open(os.path.join(HERE, "keys_v2.json"))):
    if k < DROP_VIDEO:
        place(keys, pool[random.randrange(len(pool))] * 10 ** (random.uniform(-3, 0) / 20), k + 0.01)
keys *= 10 ** (-12 / 20)

# ---------- master: -14 LUFS, soft limit, -1 dBFS ceiling ----------
mix = voice + music + fx + keys
mix = to_lufs(mix, -14.0)
peak = np.abs(mix).max()
if peak > 0.89:
    mix = np.tanh(mix / 0.89 * 0.9) * 0.89 / np.tanh(0.9)
mix = to_lufs(mix, -14.0)
mix = np.clip(mix, -0.891, 0.891)
os.makedirs(os.path.dirname(OUT), exist_ok=True)
sf.write(OUT, mix, SR, subtype="PCM_24")

def lu(x, a, b):
    seg = x[int(a * SR):int(b * SR)]
    return round(meter.integrated_loudness(seg), 1) if np.abs(seg).max() > 1e-6 else None
print("master LUFS", round(meter.integrated_loudness(mix), 2), "peak dBFS", round(20 * np.log10(np.abs(mix).max()), 2))
print("stems over 2.2-21.9 s  voice", lu(voice, 2.2, 21.9), " music", lu(music, 2.2, 21.9), " fx", lu(fx, 2.2, 21.9))
