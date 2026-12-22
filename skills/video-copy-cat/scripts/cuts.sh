#!/bin/bash
# Read a reference reel's cut grammar.
#   bash cuts.sh ref.mp4 [out_dir] [threshold]
# Writes <name>_cuts.txt (one cut time per line), <name>_sheet_5fps.jpg (contact sheet) and prints
# the rhythm: cut count, frames per cut, and bursts (cuts 1-2 frames apart).
set -e
export PATH=/opt/homebrew/bin:$PATH
IN="$1"; OUT="${2:-.}"; TH="${3:-0.15}"
[ -f "$IN" ] || { echo "usage: bash cuts.sh ref.mp4 [out_dir] [threshold]"; exit 1; }
mkdir -p "$OUT"
N="$(basename "${IN%.*}")"
FPS=$(ffprobe -v error -select_streams v:0 -show_entries stream=r_frame_rate -of csv=p=0 "$IN" | awk -F/ '{printf "%.3f", ($2 ? $1/$2 : $1)}')
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$IN")
ffmpeg -v info -i "$IN" -vf "select='gt(scene,$TH)',showinfo" -f null - 2>&1 \
  | grep -o 'pts_time:[0-9.]*' | cut -d: -f2 > "$OUT/${N}_cuts.txt"
ffmpeg -v error -y -i "$IN" -vf "fps=5,scale=180:-1,tile=10x6" -frames:v 1 "$OUT/${N}_sheet_5fps.jpg"
awk -v fps="$FPS" -v dur="$DUR" '
  {t[NR]=$1}
  END {
    n=NR; printf "%s cuts in %.2f s at %s fps\n", n, dur, fps
    if (n) printf "one cut every %.1f frames on average\n", dur*fps/(n+1)
    b=0; for (i=2;i<=n;i++) if ((t[i]-t[i-1])*fps <= 2.5) { b++; printf "  burst at %.2f s (%.0f f after the last cut)\n", t[i], (t[i]-t[i-1])*fps }
    printf "%d burst cuts (<= 2 frames apart)\n", b
  }' "$OUT/${N}_cuts.txt"
echo "-> $OUT/${N}_cuts.txt, $OUT/${N}_sheet_5fps.jpg"
echo "Zoom on a dense stretch: ffmpeg -ss <start> -t 3 -i \"$IN\" -vf fps=15,scale=160:-1,tile=9x5 ${N}_A_15fps.jpg"
