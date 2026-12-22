#!/usr/bin/env bash
# RGP: Your AI video editor. One-time setup.
#   ./setup.sh             Python venv, npm packages, checks
#   ./setup.sh --voice     + Kokoro voice model (about 350 MB) for the Faceless Reel template
#   ./setup.sh --matte     + rembg background removal
#   ./setup.sh --skills    + the agent skills this repo is written for (Claude Code, Codex, Gemini, Cursor ...)
#   ./setup.sh --all       everything
set -euo pipefail
cd "$(dirname "$0")"
want() { for a in "${ARGS[@]:-}"; do [ "$a" = "$1" ] || [ "$a" = "--all" ] && return 0; done; return 1; }
ARGS=("$@")

missing=()
for c in node npm ffmpeg ffprobe git; do command -v "$c" >/dev/null || missing+=("$c"); done
if [ ${#missing[@]} -gt 0 ]; then
  echo "Missing: ${missing[*]}"
  echo "  macOS:   brew install node ffmpeg git"
  echo "  Ubuntu:  sudo apt install nodejs npm ffmpeg git"
  exit 1
fi
[ "$(node -p 'process.versions.node.split(".")[0]')" -ge 18 ] || { echo "Node 18 or newer is needed"; exit 1; }

PY=""
for p in python3.13 python3.12 python3.11 python3; do
  if command -v "$p" >/dev/null && "$p" -c 'import sys; sys.exit(not (3,11) <= sys.version_info[:2] <= (3,13))'; then PY=$p; break; fi
done
[ -n "$PY" ] || { echo "Python 3.11 to 3.13 is needed (macOS: brew install python@3.13)"; exit 1; }

echo "== Python packages (.venv, $($PY --version))"
[ -d .venv ] || "$PY" -m venv .venv
# uv is much faster than pip when it is installed (https://docs.astral.sh/uv)
pyi() { if command -v uv >/dev/null; then uv pip install --python .venv/bin/python "$@"; else .venv/bin/python -m pip install --progress-bar on "$@"; fi; }
echo "   first run downloads several hundred MB (Whisper brings PyTorch)"
pyi -r requirements.txt

echo "== Remotion projects"
for d in "Reels/rr-reel-template" "lumos/motion" "lumos/styles/01-gold-aurora-spokesperson/project"; do
  echo "   $d"; (cd "$d" && npm ci --no-audit --no-fund --loglevel=error)
done

if [ "$(uname)" = Darwin ] && command -v swiftc >/dev/null; then
  echo "== Apple Vision helpers (cut-out, OCR)"
  for t in tools/cutout/cutout tools/walk/ocr; do [ -x "$t" ] || swiftc -O "$t.swift" -o "$t"; done
fi

if want --voice; then
  echo "== Kokoro voice"
  pyi -r requirements-voice.txt
  M=tools/faceless/voice/models; mkdir -p "$M"
  U=https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0
  for f in kokoro-v1.0.fp16.onnx voices-v1.0.bin; do
    [ -s "$M/$f" ] || { curl -fL --progress-bar -o "$M/$f.part" "$U/$f" && mv "$M/$f.part" "$M/$f"; }
  done
fi
if want --matte; then echo "== rembg"; pyi -r requirements-matte.txt; fi

if want --skills; then
  echo "== Agent skills (each one is installed from its own repo, under its own licence)"
  # the three written for this repo
  for s in rr-type-1 rr-type-2 video-copy-cat; do
    mkdir -p "$HOME/.claude/skills"; [ -e "$HOME/.claude/skills/$s" ] || ln -s "$PWD/skills/$s" "$HOME/.claude/skills/$s"
  done
  for r in heygen-com/hyperframes latent-spaces/brag remotion-dev/skills NiazMorshed2007/reanimate greensock/gsap-skills \
           emilkowalski/skills pbakaus/impeccable Leonxlnx/taste-skill blader/humanizer hardikpandya/stop-slop; do
    echo "   $r"; npx -y skills add "$r" -g -y >/dev/null 2>&1 || echo "     could not install $r: run  npx skills add $r  yourself"
  done
  echo "   more optional skills: README.md, 'What to install'"
fi

echo
echo "Ready. Turn the venv on first, then try a template:"
echo "  source .venv/bin/activate"
echo "  python3 tools/placeholders.py yap"
echo "  cd Reels/rr-reel-template && npx remotion studio"
