#!/bin/bash
# Double-click this file. It checks the toolchain, installs the render engine on
# first run, then opens the Split Screen builder in your browser.
cd "$(dirname "$0")" || exit 1

echo "========================================"
echo " Rozgaar Rhythms — 50/50 Split Screen"
echo "========================================"
echo

missing=""
for t in python3 node npx ffmpeg ffprobe; do
  command -v "$t" >/dev/null 2>&1 || missing="$missing $t"
done
if [ -n "$missing" ]; then
  echo "Missing dependencies:$missing"
  echo
  case "$missing" in
    *ffmpeg*|*ffprobe*) echo "  ffmpeg:  brew install ffmpeg" ;;
  esac
  case "$missing" in
    *node*|*npx*) echo "  node:    brew install node   (or nodejs.org)" ;;
  esac
  case "$missing" in
    *python3*) echo "  python3: install Xcode command line tools, or python.org" ;;
  esac
  echo
  echo "Install what is listed, then double-click this file again."
  read -r -p "Press return to close." _
  exit 1
fi

if [ ! -d template/node_modules ]; then
  echo "First run detected. Installing Remotion render engine (takes ~1-2 minutes)..."
  ( cd template && npm install ) || { echo "npm install failed."; read -r -p "Press return." _; exit 1; }
  echo
fi

exec python3 app/app.py

