"""Kokoro TTS worker for tools/faceless/build.py. Runs in the repo venv (./setup.sh --voice),
loads the model once and writes one wav per job:

    python kokoro_synth.py <voice dir> <jobs.json>
    jobs.json = [{"text": "...", "voice": "af_heart", "speed": 1.2, "out": "/abs/path.wav"}, ...]
"""
import json
import sys
from pathlib import Path

studio, jobs = sys.argv[1], json.load(open(sys.argv[2]))
sys.path.insert(0, studio)
from pipeline.voice import synth  # noqa: E402

for j in jobs:
    d = synth(j["text"], j["voice"], float(j["speed"]), Path(j["out"]))
    print(f"  kokoro {d:5.2f} s  {Path(j['out']).name}", flush=True)
