#!/usr/bin/env python3
"""Bolt Strike — local builder.

Serves the tuner UI, receives rendered PNG frames from the browser canvas, and
encodes them with ffmpeg. Standard library only: no npm, no account, nothing
leaves this machine.
"""

from __future__ import annotations

import argparse
import http.server
import json
import mimetypes
import os
import shutil
import socket
import socketserver
import subprocess
import sys
import tempfile
import threading
import time
import uuid
import webbrowser
from pathlib import Path
from urllib.parse import urlparse, parse_qs

ROOT = Path(__file__).resolve().parent.parent
APP = ROOT / "app"
ASSETS = ROOT / "assets"
PRESETS = ROOT / "presets"
PROJECTS = ROOT / "projects"
SESSIONS: dict[str, dict] = {}
MAX_BODY = 64 * 1024 * 1024  # 64MB per frame ceiling

FFMPEG = shutil.which("ffmpeg") or "/opt/homebrew/bin/ffmpeg"


def safe_stem(s: str, fallback: str = "bolt-strike") -> str:
    s = "".join(c for c in (s or "") if c.isalnum() or c in "-_.")
    return s.strip(".-_") or fallback


def next_version(folder: Path, stem: str, ext: str = "mp4") -> Path:
    n = 1
    while (folder / f"{stem}-V{n}.{ext}").exists():
        n += 1
    return folder / f"{stem}-V{n}.{ext}"


class Handler(http.server.BaseHTTPRequestHandler):
    server_version = "BoltStrike/1.0"

    # quieter log
    def log_message(self, fmt, *args):
        if "/render/frame" in (self.path or ""):
            return
        sys.stderr.write("  %s\n" % (fmt % args))

    # ---------- helpers ----------
    def _send(self, code: int, body: bytes, ctype: str = "text/plain; charset=utf-8", extra=None):
        self.send_response(code)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        for k, v in (extra or {}).items():
            self.send_header(k, v)
        self.end_headers()
        try:
            self.wfile.write(body)
        except (BrokenPipeError, ConnectionResetError):
            pass

    def _json(self, code: int, obj):
        self._send(code, json.dumps(obj).encode(), "application/json")

    def _file(self, path: Path):
        if not path.is_file():
            return self._send(404, b"not found")
        # keep the served tree inside the kit
        try:
            path.resolve().relative_to(ROOT)
        except ValueError:
            return self._send(403, b"forbidden")
        ctype = mimetypes.guess_type(str(path))[0] or "application/octet-stream"
        data = path.read_bytes()
        self._send(200, data, ctype)

    def _body(self) -> bytes:
        n = int(self.headers.get("Content-Length") or 0)
        if n <= 0:
            return b""
        if n > MAX_BODY:
            raise ValueError("payload too large")
        return self.rfile.read(n)

    # ---------- GET ----------
    def do_GET(self):
        u = urlparse(self.path)
        p = u.path
        if p in ("/", "/index.html"):
            return self._file(APP / "index.html")
        if p.startswith("/app/"):
            return self._file(APP / p[len("/app/"):])
        if p.startswith("/assets/"):
            return self._file(ASSETS / p[len("/assets/"):])
        if p.startswith("/presets/"):
            return self._file(PRESETS / p[len("/presets/"):])
        if p == "/health":
            return self._json(200, {"ok": True})
        return self._send(404, b"not found")

    # ---------- POST ----------
    def do_POST(self):
        u = urlparse(self.path)
        q = parse_qs(u.query)
        try:
            if u.path == "/render/start":
                return self.render_start()
            if u.path == "/render/frame":
                return self.render_frame(q)
            if u.path == "/render/finish":
                return self.render_finish(q)
            if u.path == "/preset/save":
                return self.preset_save()
        except Exception as exc:  # surface to the UI rather than dying silently
            return self._json(500, {"error": f"{type(exc).__name__}: {exc}"})
        return self._send(404, b"not found")

    def render_start(self):
        cfg = json.loads(self._body() or b"{}")
        sid = uuid.uuid4().hex[:12]
        tmp = Path(tempfile.mkdtemp(prefix="boltstrike-"))
        SESSIONS[sid] = {
            "dir": tmp,
            "name": safe_stem(cfg.get("name")),
            "fps": max(1, int(cfg.get("fps") or 30)),
            "frames": max(1, int(cfg.get("frames") or 1)),
            "w": int(cfg.get("width") or 1920),
            "h": int(cfg.get("height") or 1080),
            "alpha": bool(cfg.get("alpha")),
            "got": 0,
            "started": time.time(),
        }
        print(f"  render {sid}: {SESSIONS[sid]['w']}x{SESSIONS[sid]['h']} "
              f"@{SESSIONS[sid]['fps']}fps, {SESSIONS[sid]['frames']} frames"
              f"{', ALPHA (ProRes 4444)' if SESSIONS[sid]['alpha'] else ''}")
        return self._json(200, {"sid": sid})

    def render_frame(self, q):
        sid = (q.get("sid") or [""])[0]
        s = SESSIONS.get(sid)
        if not s:
            return self._json(400, {"error": "unknown render session"})
        n = int((q.get("n") or ["0"])[0])
        data = self._body()
        if not data:
            return self._json(400, {"error": "empty frame"})
        (s["dir"] / f"{n:06d}.png").write_bytes(data)
        s["got"] += 1
        return self._json(200, {"ok": True, "n": n})

    def render_finish(self, q):
        sid = (q.get("sid") or [""])[0]
        s = SESSIONS.get(sid)
        if not s:
            return self._json(400, {"error": "unknown render session"})
        tmp: Path = s["dir"]
        pngs = sorted(tmp.glob("*.png"))
        if not pngs:
            return self._json(400, {"error": "no frames were received"})

        outdir = PROJECTS / s["name"]
        outdir.mkdir(parents=True, exist_ok=True)
        alpha = s.get("alpha")
        out = next_version(outdir, s["name"], "mov" if alpha else "mp4")

        head = [FFMPEG, "-y", "-v", "error", "-framerate", str(s["fps"]), "-i", str(tmp / "%06d.png")]
        if alpha:
            # ProRes 4444 keeps a real alpha channel — what Premiere wants for a
            # layer you drop over other footage.
            codec = ["-c:v", "prores_ks", "-profile:v", "4444",
                     "-pix_fmt", "yuva444p10le", "-alpha_bits", "16",
                     "-vendor", "apl0", "-bits_per_mb", "8000"]
        else:
            codec = ["-c:v", "libx264", "-preset", "slow", "-crf", "16",
                     "-pix_fmt", "yuv420p", "-movflags", "+faststart"]
        cmd = head + codec + [str(out)]
        proc = subprocess.run(cmd, capture_output=True, text=True)
        if proc.returncode != 0:
            return self._json(500, {"error": (proc.stderr or "ffmpeg failed").strip()[:600]})

        shutil.rmtree(tmp, ignore_errors=True)
        SESSIONS.pop(sid, None)
        size = out.stat().st_size
        print(f"  wrote {out}  ({size/1e6:.1f} MB, {len(pngs)} frames)")
        try:
            subprocess.run(["open", "-R", str(out)], check=False)
        except Exception:
            pass
        return self._json(200, {"path": str(out), "stem": out.stem, "bytes": size})

    def preset_save(self):
        cfg = json.loads(self._body() or b"{}")
        stem = safe_stem(cfg.get("name"), "preset")
        PRESETS.mkdir(parents=True, exist_ok=True)
        p = PRESETS / f"{stem}.json"
        p.write_text(json.dumps(cfg.get("state") or {}, indent=2), encoding="utf-8")
        return self._json(200, {"path": str(p)})


class Server(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True
    allow_reuse_address = True


def free_port(preferred: int) -> int:
    for port in [preferred] + list(range(preferred + 1, preferred + 40)):
        with socket.socket() as s:
            try:
                s.bind(("127.0.0.1", port))
                return port
            except OSError:
                continue
    return 0


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--port", type=int, default=7310)
    ap.add_argument("--no-open", action="store_true")
    args = ap.parse_args()

    if not shutil.which("ffmpeg") and not Path(FFMPEG).exists():
        print("ffmpeg not found. Install it with:  brew install ffmpeg")
        return 1
    for d in (PROJECTS, PRESETS):
        d.mkdir(parents=True, exist_ok=True)

    port = free_port(args.port)
    if not port:
        print("No free port available.")
        return 1

    url = f"http://127.0.0.1:{port}/"
    srv = Server(("127.0.0.1", port), Handler)
    print()
    print("  Bolt Strike is running.")
    print(f"  {url}")
    print("  Press Control-C here to stop it.")
    print()
    if not args.no_open:
        threading.Timer(0.6, lambda: webbrowser.open(url)).start()
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        print("\n  Stopped.")
    finally:
        srv.server_close()
        for s in SESSIONS.values():
            shutil.rmtree(s["dir"], ignore_errors=True)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
