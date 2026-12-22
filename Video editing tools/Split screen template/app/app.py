#!/usr/bin/env python3
"""
SPLIT SCREEN TEMPLATE — Local Video Tool
Type 1 + 50/50 Overlay Remotion Pipeline.

    Double-click "Start Split Screen.command"   (or: python3 app/app.py)

Opens http://localhost:7400.
Renders 1080x1920 30fps vertical video into `projects/<project>/`.
"""
import errno
import http.server
import json
import os
import re
import shutil
import socketserver
import subprocess
import sys
import urllib.parse
import webbrowser
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
PROJECTS = ROOT / "projects"
TEMPLATE = ROOT / "template"
PORT = 7400

SAFE = re.compile(r"[^A-Za-z0-9 ._-]")


def slug(s: str) -> str:
    """Project names become folder names, so this is a trust boundary."""
    out = SAFE.sub("", s).strip().strip(".")
    if not out:
        raise ValueError("project name must contain letters or digits")
    return out


def parse_multipart(ctype: str, body: bytes) -> dict:
    """Fields by name. Files keep their bytes and filename."""
    m = re.search(r'boundary=(?:"([^"]+)"|([^;]+))', ctype or "")
    if not m:
        raise ValueError("form was not sent as multipart")
    sep = b"--" + (m.group(1) or m.group(2)).strip().encode()
    out: dict = {}
    for part in body.split(sep)[1:-1]:
        head, blank, data = part.partition(b"\r\n\r\n")
        if not blank:
            continue
        head = head.decode("utf-8", "replace")
        name = re.search(r'name="([^"]*)"', head)
        if not name:
            continue
        data = data[:-2]  # remove trailing CRLF before boundary
        fn = re.search(r'filename="([^"]*)"', head)
        if fn:
            filename = fn.group(1)
            out[name.group(1)] = {"filename": filename, "data": data} if filename else None
        else:
            out[name.group(1)] = data.decode("utf-8", "replace")
    return out


def show(url: str) -> None:
    """Chrome if available, or system default."""
    for app in ("Google Chrome", "Brave Browser", "Microsoft Edge", "Safari"):
        if subprocess.run(["open", "-a", app, url], capture_output=True).returncode == 0:
            return
    webbrowser.open(url)


def next_version(folder: Path, name: str) -> Path:
    """V1, then V2, ... Never overwrite a previous render."""
    n = 1
    while (folder / f"{name}-V{n}.mp4").exists():
        n += 1
    return folder / f"{name}-V{n}.mp4"


def run(cmd: list[str], cwd: Path, w) -> int:
    p = subprocess.Popen(
        cmd, cwd=str(cwd), stdout=subprocess.PIPE, stderr=subprocess.STDOUT
    )
    while True:
        chunk = os.read(p.stdout.fileno(), 4096)
        if not chunk:
            break
        w(chunk.decode("utf-8", "replace"))
    return p.wait()


def build(f: dict, w) -> Path:
    """Processes uploads, runs prep.py, renders via Remotion, and writes spec."""
    project = slug(f.get("project", ""))
    trigger = (f.get("trigger") or "PDF").strip().upper()
    main = f.get("main")

    if not main or not main.get("data"):
        raise ValueError("Talking head video is required")

    folder = PROJECTS / project
    top_media_dir = folder / "assets/top-media"
    data_dir = folder / "data"
    top_media_dir.mkdir(parents=True, exist_ok=True)
    data_dir.mkdir(parents=True, exist_ok=True)

    w(f"project   {folder}\n")
    main_target = folder / "assets/talking-head.mp4"
    main_target.parent.mkdir(parents=True, exist_ok=True)
    main_target.write_bytes(main["data"])
    w(f"talking head  {main['filename']} ({len(main['data']) / 1e6:.1f} MB)\n")

    # Collect top media items
    top_media_list = []
    chapters_list = []
    for i in range(1, 9):  # support up to 8 top media slots
        up = f.get(f"top{i}")
        if not up or not up.get("data") or not up.get("filename"):
            continue
        ext = Path(up["filename"]).suffix.lower() or ".mp4"
        dst_item = top_media_dir / f"top_{len(top_media_list) + 1:02d}{ext}"
        dst_item.write_bytes(up["data"])
        
        title = (f.get(f"title{i}") or "").strip()
        if not title:
            title = Path(up["filename"]).stem.replace("_", " ").replace("-", " ").title()
        
        top_media_list.append({
            "title": title,
            "filename": dst_item.name
        })
        chapters_list.append({
            "title": title
        })
        w(f"top media {len(top_media_list)}   [{dst_item.name}] {title} ({len(up['data']) / 1e6:.1f} MB)\n")

    # Optional custom captions JSON
    cap_up = f.get("captions_file")
    if cap_up and cap_up.get("data") and cap_up.get("filename"):
        (data_dir / "captions.json").write_bytes(cap_up["data"])
        w("custom captions loaded from uploaded file\n")
    elif f.get("captions_text", "").strip():
        try:
            parsed = json.loads(f["captions_text"])
            (data_dir / "captions.json").write_text(json.dumps(parsed, indent=2) + "\n")
            w("custom captions loaded from text input\n")
        except Exception:
            w("warning: custom captions text was not valid JSON, using auto-generator\n")

    meta = {
        "title": project,
        "type": 1,
        "format": "50/50 Split Screen Overlay",
        "trigger": trigger,
        "top_media": top_media_list,
        "chapters": chapters_list
    }
    (data_dir / "meta.json").write_text(json.dumps(meta, indent=2) + "\n")

    w(f"\n[1/2] Normalising assets to CFR 30 & staging public Remotion files\n")
    if run([sys.executable, str(HERE / "prep.py"), str(folder)], ROOT, w):
        raise RuntimeError("Asset prep failed, see log above")

    out = next_version(folder, project)
    w(f"\n[2/2] Rendering Remotion composition SplitScreen -> {out.name}\n")
    if run(["npx", "remotion", "render", "SplitScreen", str(out)], TEMPLATE, w):
        raise RuntimeError("Remotion render failed, see log above")

    spec(folder, out, meta)
    return out


def spec(folder: Path, out: Path, meta: dict) -> None:
    """Writes RENDER-SPEC.md alongside the exported video."""
    num_top = len(meta.get("top_media", []))
    (folder / "RENDER-SPEC.md").write_text(f"""# {meta['title']} — Render Specification

Type 1 + 50/50 Overlay Reel. Built by `Video editing tools/Split screen template/`.

| Attribute | Value |
|---|---|
| Output File | `{out.name}` |
| Resolution | 1080×1920 (9:16 vertical) |
| Framerate | 30.000 fps constant (CFR) |
| Video Codec | H.264 / yuv420p |
| Audio Codec | Lossless AAC / 48kHz Stereo |
| DM CTA Trigger | **{meta['trigger']}** |
| Top Media Items | {num_top} overlay scenes |
| Top Box Ratio | 1008×720 (1.4:1 landscape window) |
| Bottom Box Ratio | 840×780 (whole speaker framed, no cutout) |

## Rebuild Command

```bash
python3 app/prep.py "projects/{folder.name}"
cd template && npx remotion render SplitScreen {out.name}
```
""")


class H(http.server.BaseHTTPRequestHandler):
    def log_message(self, *a):
        pass

    def do_GET(self):
        path = urllib.parse.urlparse(self.path).path
        if path == "/":
            return self.send_file(HERE / "index.html", "text/html")
        if path.startswith("/fonts/"):
            f = HERE / "fonts" / urllib.parse.unquote(path[7:])
            if f.parent == (HERE / "fonts") and f.is_file():
                return self.send_file(f, "font/ttf")
        if path.startswith("/video/"):
            f = (PROJECTS / urllib.parse.unquote(path[7:])).resolve()
            if PROJECTS.resolve() in f.parents and f.is_file():
                return self.send_file(f, "video/mp4")
        self.send_error(404)

    def do_POST(self):
        content_len = int(self.headers.get("Content-Length", 0))
        body = self.rfile.read(content_len)

        if self.path == "/reveal":
            folder = (PROJECTS / body.decode("utf-8", "replace")).resolve()
            if PROJECTS.resolve() in folder.parents and folder.exists():
                subprocess.run(["open", str(folder)])
            self.send_response(204)
            self.end_headers()
            return

        self.send_response(200)
        self.send_header("Content-Type", "text/plain; charset=utf-8")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Cache-Control", "no-store")
        self.end_headers()

        def w(s):
            try:
                self.wfile.write(s.encode("utf-8", "replace"))
                self.wfile.flush()
            except (BrokenPipeError, ConnectionResetError):
                pass

        w(" " * 600 + "\n")  # bypass browser buffering
        try:
            f = parse_multipart(self.headers.get("Content-Type", ""), body)
            out = build(f, w)
            rel = urllib.parse.quote(str(out.relative_to(PROJECTS)))
            w(f"\n@@DONE {rel}\n")
        except Exception as e:
            w(f"\n@@FAIL {e}\n")

    def send_file(self, f: Path, ctype: str):
        data = f.read_bytes()
        self.send_response(200)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)


def demo() -> None:
    assert slug("010 jev typesafe ai") == "010 jev typesafe ai"
    assert slug("../../etc/passwd") == "etcpasswd"
    assert slug("  clean-name  ") == "clean-name"
    print("Slug tests passed.")


if __name__ == "__main__":
    if "--test" in sys.argv:
        demo()
        sys.exit()
    for tool in ("ffmpeg", "ffprobe", "npx"):
        if not shutil.which(tool):
            sys.exit(f"{tool} not found on PATH")

    url = f"http://localhost:{PORT}"
    socketserver.ThreadingTCPServer.allow_reuse_address = True
    socketserver.ThreadingTCPServer.daemon_threads = True
    try:
        srv = socketserver.ThreadingTCPServer(("127.0.0.1", PORT), H)
    except OSError as e:
        if e.errno != errno.EADDRINUSE:
            raise
        print(f"Server already running at {url}. Opening browser tab...")
        show(url)
        sys.exit(0)

    with srv:
        print(f"Rozgaar Rhythms — Split Screen Tool -> {url}")
        print("Leave this terminal open while using the tool. Press Ctrl+C to stop.")
        show(url)
        try:
            srv.serve_forever()
        except KeyboardInterrupt:
            print("\nShutting down server.")

