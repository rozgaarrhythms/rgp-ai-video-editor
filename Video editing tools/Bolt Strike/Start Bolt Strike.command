#!/bin/bash
# Double-click this file. It checks the toolchain, then opens the tuner in your browser.
cd "$(dirname "$0")" || exit 1

echo "Bolt Strike"
echo "-----------"

missing=""
for t in python3 ffmpeg; do
  command -v "$t" >/dev/null 2>&1 || missing="$missing $t"
done
if [ -n "$missing" ]; then
  echo "Missing:$missing"
  echo
  case "$missing" in
    *ffmpeg*)  echo "  ffmpeg:  brew install ffmpeg" ;;
  esac
  case "$missing" in
    *python3*) echo "  python3: install Xcode command line tools, or python.org" ;;
  esac
  echo
  echo "Install what is listed, then double-click this file again."
  read -r -p "Press return to close." _
  exit 1
fi

exec python3 app/app.py
