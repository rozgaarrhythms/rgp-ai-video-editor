#!/bin/bash
# Render compositions to out/. Usage: bash render.sh [Hypercut ...]
set -e
export PATH=/opt/homebrew/bin:$PATH
cd "$(dirname "$0")"
mkdir -p out
for c in ${@:-Hypercut}; do
  npx remotion render "$c" "out/$c.mp4" --codec=h264 --crf=14 --pixel-format=yuv420p
done
