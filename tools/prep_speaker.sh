#!/usr/bin/env bash
# Turn a landscape talking-head recording into the three inputs the Type 1
# Remotion composition needs: an alpha cutout, the graded room backdrop, and a
# WAV for the transcript.
#
#   ./tools/prep_speaker.sh "Main Files /002-topic/002.mp4" 002
#
# Writes, beside the source recording:
#   <video folder>/build/<slug>-matte.mov        (intermediate)
#   <video folder>/build/<slug>-room-plate.png   (intermediate)
# and into the Remotion project:
#   public/speaker/<slug>-cutout.webm
#   public/speaker/<slug>-room-card.png
#   public/speaker/<slug>-audio.wav
#
# CROP is the region of the 1920x1080 source that contains the subject with
# room for gestures. Re-measure it per shoot with tools/measure_subject.py,
# the composition's PLATE constant must match whatever you set here.
set -euo pipefail

SRC="${1:?usage: prep_speaker.sh <source.mp4> <slug>}"
SLUG="${2:?usage: prep_speaker.sh <source.mp4> <slug>}"
CROP="${CROP:-1400:960:520:120}"

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PUB="$ROOT/Reels/rr-reel-template/public/speaker"
# Intermediates live next to the source recording so each video's working
# files stay in one folder.
OUTDIR="$(dirname "$SRC")/build"
MATTE="$OUTDIR/$SLUG-matte.mov"
mkdir -p "$OUTDIR" "$PUB"

echo "==> person matte (Apple Vision)"
swift "$ROOT/tools/person_matte.swift" "$SRC" "$MATTE"

echo "==> alpha cutout, graded, crop=$CROP"
ffmpeg -y -v error -i "$SRC" -i "$MATTE" -filter_complex "\
[0:v]crop=$CROP,\
eq=brightness=0.06:contrast=1.12:saturation=0.92,\
colorbalance=rm=0.03:bm=-0.05:rh=0.02:bh=-0.04,\
format=rgba[s];\
[1:v]crop=$CROP,format=gray[m];\
[s][m]alphamerge,format=yuva420p[o]" \
  -map "[o]" -c:v libvpx-vp9 -pix_fmt yuva420p -b:v 0 -crf 30 \
  -speed 4 -row-mt 1 -threads 8 -an "$PUB/$SLUG-cutout.webm"

echo "==> audio"
ffmpeg -y -v error -i "$SRC" -vn -c:a pcm_s16le -ar 44100 "$PUB/$SLUG-audio.wav"

echo "==> room plate (masked median) + backdrop grade"
python3 "$ROOT/tools/room_plate.py" "$SRC" "$MATTE" "$OUTDIR/$SLUG-room-plate.png"
python3 - "$OUTDIR/$SLUG-room-plate.png" "$PUB/$SLUG-room-card.png" <<'PY'
import sys
import cv2
import numpy as np

src, out = sys.argv[1], sys.argv[2]
p = cv2.imread(src).astype(np.float32)
H, W = p.shape[:2]

# It is a backdrop, not a subject. The blur also buries the inpainted core.
p = cv2.GaussianBlur(p, (0, 0), 5.5)
grey = cv2.cvtColor(p, cv2.COLOR_BGR2GRAY)[..., None]
p = grey * 0.45 + p * 0.55
p *= 0.40
p[..., 0] *= 0.88   # cool the blue spill
p[..., 2] *= 1.06   # a little warmth in the mids

yy, xx = np.mgrid[0:H, 0:W]
r = np.sqrt(((xx - W / 2) / (W / 2)) ** 2 + ((yy - H / 2) / (H / 2)) ** 2)
p *= np.clip(1.15 - 0.55 * r, 0, 1)[..., None]

cv2.imwrite(out, np.clip(p, 0, 255).astype(np.uint8))
print(f'room card -> {out}')
PY

echo "done:"
ls -la "$PUB/$SLUG-cutout.webm" "$PUB/$SLUG-audio.wav" "$PUB/$SLUG-room-card.png"
