#!/bin/bash
# Conform generated clips for the Remotion edit: 1080x1920, 30 fps, all-intra (-g 1), no audio.
# All-intra is what makes OffthreadVideo's per-frame seek (Media map=) land on the exact frame.
#   bash conform.sh <in_dir> <edit>/public/clips
set -e
export PATH=/opt/homebrew/bin:$PATH
IN="$1"; OUT="$2"; W="${W:-1080}"; H="${H:-1920}"
[ -d "$IN" ] && [ -n "$OUT" ] || { echo "usage: bash conform.sh <in_dir> <out_dir>"; exit 1; }
mkdir -p "$OUT"
for p in "$IN"/*.mp4; do
  o="$OUT/$(basename "$p")"
  [ -f "$o" ] && continue
  ffmpeg -v error -y -i "$p" -vf "scale=$W:$H:force_original_aspect_ratio=increase:flags=lanczos,crop=$W:$H,fps=30" \
    -c:v libx264 -crf 15 -preset medium -pix_fmt yuv420p -g 1 -an "$o"
  echo "conformed $(basename "$p")"
done
