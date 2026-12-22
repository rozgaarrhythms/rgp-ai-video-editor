"""Narration (Kokoro, local) and word timings (Whisper, local)."""

from __future__ import annotations

import difflib
import re
from pathlib import Path

import numpy as np
import soundfile as sf

from .config import KOKORO_DIR

_kokoro = None
_whisper = {}
SR = 24000


def kokoro():
    global _kokoro
    if _kokoro is None:
        import onnxruntime
        onnxruntime.set_default_logger_severity(3)
        from kokoro_onnx import EspeakConfig, Kokoro
        espeak = EspeakConfig(lib_path="/opt/homebrew/lib/libespeak-ng.dylib", data_path="/opt/homebrew/share/espeak-ng-data")
        _kokoro = Kokoro(str(KOKORO_DIR / "kokoro-v1.0.fp16.onnx"), str(KOKORO_DIR / "voices-v1.0.bin"), espeak_config=espeak)
    return _kokoro


def voices() -> list[str]:
    try:
        return sorted(kokoro().get_voices())
    except Exception:
        return ["am_michael"]


def speakable(text: str) -> str:
    t = text.replace("—", ", ").replace("–", " to ").replace("~", "about ")
    return re.sub(r"\s+", " ", t).strip()


def synth(text: str, voice: str, speed: float, out: Path) -> float:
    samples, rate = kokoro().create(speakable(text), voice=voice, speed=speed, lang="en-us")
    if rate != SR:
        x = np.linspace(0, len(samples), int(len(samples) * SR / rate), endpoint=False)
        samples = np.interp(x, np.arange(len(samples)), samples)
    sf.write(out, samples, SR)
    return len(samples) / SR


def whisper_model(name: str):
    if name not in _whisper:
        import whisper
        _whisper[name] = whisper.load_model(name)
    return _whisper[name]


def _norm(w: str) -> str:
    return re.sub(r"[^a-z0-9]", "", w.lower())


def word_times(wav: Path, text: str, duration: float, model: str | None) -> list[dict]:
    script = text.split()
    heard = []
    if model:
        try:
            res = whisper_model(model).transcribe(str(wav), language="en", word_timestamps=True, fp16=False)
            heard = [w for s in res["segments"] for w in s.get("words", [])]
        except Exception:
            heard = []
    times: list = [None] * len(script)
    if heard:
        a, b = [_norm(w) for w in script], [_norm(w["word"]) for w in heard]
        for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
            if tag == "equal":
                for k in range(i2 - i1):
                    times[i1 + k] = (heard[j1 + k]["start"], heard[j1 + k]["end"])
            elif j2 > j1:
                s, e = heard[j1]["start"], heard[j2 - 1]["end"]
                n = i2 - i1
                for k in range(n):
                    times[i1 + k] = (s + (e - s) * k / n, s + (e - s) * (k + 1) / n)
    if not heard or all(t is None for t in times):
        total = sum(len(w) + 1 for w in script) or 1
        pos = 0.0
        for k, w in enumerate(script):
            d = duration * (len(w) + 1) / total
            times[k] = (pos, pos + d)
            pos += d
    last = 0.0
    for k, t in enumerate(times):
        if t is None:
            nxt = next((times[j][0] for j in range(k + 1, len(times)) if times[j]), duration)
            times[k] = (last, nxt)
        last = times[k][1]
    return [{"t": w, "s": round(s, 3), "e": round(e, 3)} for w, (s, e) in zip(script, times)]
