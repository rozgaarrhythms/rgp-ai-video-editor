#!/usr/bin/env python3
"""
PROMPT REVEAL, the local tool.  Type 3, without spending a token.

    Double-click "Start Prompt Reveal.command"   (or: python3 app/app.py)

Opens http://localhost:7300. Four inputs go in, a finished 1080x1920 reel comes
out into `Main Files /<project>/`, filed the same way every other video is.

The format is NOT configurable here, deliberately. Colours, layout, safe zones,
scroll easing and the pulse all live in
`template/src/PromptReveal/index.tsx` and stay put. This page only
swaps the four things that change per video: the main video, the comment word,
the reference assets, and the prompt.

Stdlib only. No pip install, no npm install, no Electron, no extension. The
video work is done by tools/type3_prep.py and Remotion, both of which already
existed; this file is a form and a subprocess call.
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
PORT = 7300

SAFE = re.compile(r"[^A-Za-z0-9 ._-]")
HANDLE = re.compile(r"@([A-Za-z0-9_]+)")


def slug(s: str) -> str:
    """Project names become folder names, so this is a trust boundary."""
    out = SAFE.sub("", s).strip().strip(".")
    if not out:
        raise ValueError("project name must contain letters or digits")
    return out


def handles(prompt: str) -> list[str]:
    """The @element names, in order of first appearance, deduped.

    Auto-fill only. Whatever is typed in the form wins, because a prompt can
    mention a handle it does not declare.
    """
    seen: list[str] = []
    for h in HANDLE.findall(prompt):
        if h not in seen:
            seen.append(h)
    return seen


def parse_multipart(ctype: str, body: bytes) -> dict:
    """Fields by name. Files keep their bytes and filename.

    `cgi` was removed in 3.13 and email.parser decodes the entire body as text,
    which costs seconds and hundreds of MB on a real video upload. Splitting on
    the boundary keeps it bytes the whole way.
    """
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
        data = data[:-2]  # the CRLF that belongs to the next boundary
        fn = re.search(r'filename="([^"]*)"', head)
        out[name.group(1)] = (
            {"filename": fn.group(1), "data": data} if fn
            else data.decode("utf-8", "replace")
        )
    return out


def show(url: str) -> None:
    """Chrome if it is here, whatever is default if it is not."""
    for app in ("Google Chrome", "Brave Browser", "Microsoft Edge", "Safari"):
        if subprocess.run(["open", "-a", app, url], capture_output=True).returncode == 0:
            return
    webbrowser.open(url)


def next_version(folder: Path, name: str) -> Path:
    """V1, then V2, ... Never overwrite a render Manvendra may already have posted."""
    n = 1
    while (folder / f"{name}-V{n}.mp4").exists():
        n += 1
    return folder / f"{name}-V{n}.mp4"


def build(f: dict, w) -> Path:
    """Everything from form fields to a finished mp4. `w` writes a log line."""
    project = slug(f.get("project", ""))
    trigger = (f.get("trigger") or "").strip().upper()
    model = (f.get("model") or "Seedance").strip()
    prompt = (f.get("prompt") or "").rstrip("\n")
    main = f.get("main")

    if not trigger:
        raise ValueError("comment word is required, it is the DM automation trigger")
    if not prompt.strip():
        raise ValueError("prompt is required")
    if not main or not main["data"]:
        raise ValueError("main video is required")

    folder = PROJECTS / project
    (folder / "assets/reference").mkdir(parents=True, exist_ok=True)
    (folder / "data").mkdir(parents=True, exist_ok=True)
    w(f"project   {folder}\n")

    (folder / "assets/main-video.mp4").write_bytes(main["data"])
    w(f"main      {main['filename']}  {len(main['data']) / 1e6:.1f} MB\n")

    (folder / "data/prompt.txt").write_text(prompt + "\n")

    auto = handles(prompt)
    refs = []
    for i in range(1, 4):
        up = f.get(f"ref{i}")
        if not up or not up.get("data"):
            continue
        ext = Path(up["filename"]).suffix.lower() or ".png"
        name = f"a{len(refs) + 1}"
        (folder / "assets/reference" / f"{name}{ext}").write_bytes(up["data"])
        element = (f.get(f"el{i}") or "").strip().lstrip("@")
        if not element:
            element = auto[len(refs)] if len(refs) < len(auto) else name
        kind = (f.get(f"kind{i}") or "").strip() or ("character" if not refs else "prop")
        refs.append({
            "name": name,
            "element": element,
            "kind": kind,
            "file": f"{name}{ext}",
            "fit": f.get(f"fit{i}") or "cover",
            "crop": None,
        })
        w(f"asset {len(refs)}   @{element}  {kind.upper()}  {up['filename']}\n")

    if not refs:
        raise ValueError("at least one reference asset is required")
    if len(refs) > 3:
        raise ValueError("the board lays out at most three reference assets")

    meta = {
        "title": project,
        "type": 3,
        "format": "Prompt Reveal",
        "model": model,
        "platform": "Higgsfield",
        "trigger": trigger,
        "references": refs,
    }
    (folder / "data/meta.json").write_text(json.dumps(meta, indent=2) + "\n")

    w(f"\n[1/2] normalising to CFR 30 and staging assets\n")
    if run([sys.executable, str(HERE / "prep.py"), str(folder)], ROOT, w):
        raise RuntimeError("prep failed, see the log above")

    out = next_version(folder, project)
    w(f"\n[2/2] rendering {out.name}\n")
    if run(["npx", "remotion", "render", "PromptReveal", str(out)], TEMPLATE, w):
        raise RuntimeError("render failed, see the log above")

    meta = json.loads((folder / "data/meta.json").read_text())
    spec(folder, out, meta)
    return out


def run(cmd: list[str], cwd: Path, w) -> int:
    p = subprocess.Popen(cmd, cwd=str(cwd), stdout=subprocess.PIPE,
                         stderr=subprocess.STDOUT)
    while True:
        chunk = os.read(p.stdout.fileno(), 4096)
        if not chunk:
            break
        w(chunk.decode("utf-8", "replace"))
    return p.wait()


def spec(folder: Path, out: Path, meta: dict) -> None:
    """RENDER-SPEC.md beside every render, per the standing rule."""
    src = meta["main"]["source"]
    (folder / "RENDER-SPEC.md").write_text(f"""# {meta['title']}, render spec

Type 3, Prompt Reveal. Built by `app/app.py` in the Prompt reveal template kit.

| | |
|---|---|
| Output | `{out.name}` |
| Format | 1080x1920, 30fps, h264 + aac |
| Duration | {meta['main']['duration']}s ({round(meta['main']['duration'] * 30)} frames) |
| Trigger word | **{meta['trigger']}** |
| Model shown | {meta['model']} |
| Prompt | {meta['prompt_chars']} chars / {meta['prompt_lines']} lines |
| Reference assets | {len(meta['references'])} ({', '.join('@' + r['element'] for r in meta['references'])}) |

## Source

Main video {src['width']}x{src['height']} @ {src['measured_fps']}fps measured,
normalised to true CFR 30 at 1920x1080 before compositing.
Audio {'present, passed through unprocessed' if meta['main']['has_audio'] else 'none'}.

## Rebuild

```bash
python3 app/prep.py "projects/{folder.name}"
cd template && npx remotion render PromptReveal out.mp4
```

The prompt must contain the comment word **{meta['trigger']}** in its caption,
because that is what the DM automation matches on.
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
        body = self.rfile.read(int(self.headers.get("Content-Length", 0)))
        if self.path == "/reveal":
            folder = (PROJECTS / body.decode()).resolve()
            if PROJECTS.resolve() in folder.parents:
                subprocess.run(["open", str(folder)])
            self.send_response(204)
            self.end_headers()
            return

        self.send_response(200)
        self.send_header("Content-Type", "text/plain; charset=utf-8")
        # Without nosniff, Chrome withholds the body from fetch()'s reader until
        # it has ~512 bytes to sniff a MIME type from. The build log dribbles out
        # a line at a time and then blocks on ffmpeg, so the progress bar sat at
        # "Starting" for the whole render. curl never showed it because curl does
        # not sniff. This header is the fix; the preamble below is the belt.
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Cache-Control", "no-store")
        self.end_headers()

        def w(s):
            try:
                self.wfile.write(s.encode("utf-8", "replace"))
                self.wfile.flush()
            except (BrokenPipeError, ConnectionResetError):
                pass  # tab closed mid-build; the render carries on and lands

        w(" " * 600 + "\n")
        try:
            f = parse_multipart(self.headers["Content-Type"], body)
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
    """The two bits of real logic: name sanitising and handle extraction."""
    assert slug("003 rs200 prompt-reveal") == "003 rs200 prompt-reveal"
    assert slug("../../etc/passwd") == "etcpasswd"
    assert slug("  ok  ") == "ok"
    for bad in ("", "  ", "///", "..."):
        try:
            slug(bad)
            raise AssertionError(f"{bad!r} should be rejected")
        except ValueError:
            pass
    assert handles("@2_manny @rs_200 rides\nSUBJECT: @2_manny again") == ["2_manny", "rs_200"]
    assert handles("no handles here") == []
    print("ok")


if __name__ == "__main__":
    if "--test" in sys.argv:
        demo()
        sys.exit()
    for tool in ("ffmpeg", "ffprobe", "npx"):
        if not shutil.which(tool):
            sys.exit(f"{tool} not on PATH")
    url = f"http://localhost:{PORT}"
    socketserver.ThreadingTCPServer.allow_reuse_address = True
    socketserver.ThreadingTCPServer.daemon_threads = True
    try:
        srv = socketserver.ThreadingTCPServer(("127.0.0.1", PORT), H)
    except OSError as e:
        if e.errno != errno.EADDRINUSE:
            raise
        # Already up, from another window or a previous launch. Opening the tab
        # is what the user wanted anyway, so do that instead of a stack trace.
        print(f"Already running. Opening {url}")
        show(url)
        sys.exit(0)
    with srv:
        print(f"Prompt Reveal  ->  {url}\n\nLeave this window open. Close it to stop.")
        show(url)
        try:
            srv.serve_forever()
        except KeyboardInterrupt:
            print("\nStopped.")
