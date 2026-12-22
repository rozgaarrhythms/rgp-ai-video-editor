#!/usr/bin/env python3
"""DM lead magnet for a video whose comment trigger sends a PROMPT (not a checklist video).

    python3 tools/prompt_pdf.py "Main Files- RR/<video folder>"

Reads <folder>/prompt-pdf.json (title, headline, intro, steps, the prompt, an example, the checks, why, catch) and
writes <folder>/<NNN-slug>-PROMPT-CHECKLIST.pdf beside the video. The "CHECKLIST.pdf" ending is on purpose: the
posting project's Telegram bot attaches any <id>-*CHECKLIST.pdf to the video's package.

Same brand as tools/type8/checklist_pdf.py (Plus Jakarta Sans, RR ink and red, clickable socials), rendered by
headless Chrome. No em or en dashes anywhere, checked.
"""
from __future__ import annotations

import html
import json
import re
import subprocess
import sys
import tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent / "type8"))
from checklist_pdf import CHROME, FONTS, ROOT, social_row, video_key  # noqa: E402


def hl(lines: list[str]) -> str:
    s = " ".join(html.escape(l) for l in lines)
    return re.sub(r"\*(.+?)\*", r'<span class="hero">\1</span>', s)


def build(folder: Path, key: str) -> str:
    d = json.loads((folder / "prompt-pdf.json").read_text())
    blob = json.dumps(d, ensure_ascii=False)
    if "—" in blob or "–" in blob:
        raise SystemExit("prompt-pdf.json contains an em or en dash; house rule says none")
    num = key.split("-")[0]
    e = html.escape
    prompt_text = d["prompt_intro"] + "\n\n" + "\n".join(f"{k}. {s}" for k, s in enumerate(d["prompt_steps"], 1))
    steps = "".join(f"<div><b>{k}</b>{e(s)}</div>" for k, s in enumerate(d["steps"], 1))
    psteps = "".join(f"<li>{e(s)}</li>" for s in d["prompt_steps"])
    checks = "".join(f'<li><span class="box"></span>{e(c)}</li>' for c in d["checks"])
    chips = "".join(f"<span>{e(c)}</span>" for c in d["chips"])
    return f"""<!doctype html><html lang="en"><head><meta charset="utf-8">
<title>{e(d['title'])} | Rozgaar Rhythms</title>
<meta name="author" content="Manvendra Kumar, Rozgaar Rhythms">
<style>
@font-face {{ font-family: Jakarta; src: url("{(FONTS / 'PlusJakartaSans-Var.ttf').as_uri()}"); font-weight: 200 800; font-style: normal; }}
@font-face {{ font-family: Jakarta; src: url("{(FONTS / 'PlusJakartaSans-Italic-Var.ttf').as_uri()}"); font-weight: 200 800; font-style: italic; }}
:root {{ --ink:#0D0D0D; --red:#CF2029; --red-dk:#F0313D; --cream:#F5F0E8; --paper:#FBF8F2; --mute:#5C574F; --line:#E4DDD0; --teal:#1F8F80; }}
@page {{ size: A4; margin: 16mm 15mm 18mm 15mm;
  @bottom-left {{ content: "Rozgaar Rhythms  \\00B7  {e(d['title'])}"; font: 500 7.5pt Jakarta; color: #8A847A; }}
  @bottom-right {{ content: counter(page) " / " counter(pages); font: 600 7.5pt Jakarta; color: #8A847A; }} }}
@page cover {{ margin: 0; @bottom-left {{ content: none }} @bottom-right {{ content: none }} }}
* {{ box-sizing: border-box; margin: 0; padding: 0; }}
html {{ -webkit-print-color-adjust: exact; print-color-adjust: exact; }}
body {{ font-family: Jakarta, sans-serif; color: var(--ink); font-size: 9.8pt; line-height: 1.5; }}
a {{ color: inherit; text-decoration: none; }}
.cover {{ page: cover; width: 210mm; height: 297mm; background: var(--ink); color: var(--cream); padding: 16mm 16mm 14mm;
  display: flex; flex-direction: column; position: relative; overflow: hidden; }}
.cover::before {{ content: ""; position: absolute; inset: 0; opacity: .05;
  background-image: linear-gradient(var(--cream) 1px, transparent 1px), linear-gradient(90deg, var(--cream) 1px, transparent 1px); background-size: 9mm 9mm; }}
.cover > * {{ position: relative; }}
.top {{ display: flex; justify-content: space-between; align-items: center; }}
.mark {{ display: flex; align-items: center; gap: 3mm; font-weight: 800; letter-spacing: .22em; font-size: 8.5pt; }}
.mark i {{ font-style: normal; background: var(--red-dk); color: #fff; width: 9mm; height: 9mm; border-radius: 2mm; display: grid; place-items: center; letter-spacing: 0; font-size: 10pt; }}
.tag {{ font-weight: 700; font-size: 7.5pt; letter-spacing: .2em; border: 1px solid rgba(245,240,232,.35); padding: 1.6mm 3mm; border-radius: 10mm; }}
.eyebrow {{ margin-top: 30mm; color: var(--red-dk); font-weight: 800; font-size: 8pt; letter-spacing: .28em; }}
h1 {{ margin-top: 6mm; font-weight: 800; font-size: 40pt; line-height: 1.06; letter-spacing: -.02em; }}
h1 .hero {{ color: var(--red-dk); font-style: italic; }}
.intro {{ margin-top: 8mm; font-size: 12.5pt; line-height: 1.5; color: rgba(245,240,232,.8); max-width: 155mm; }}
.meta {{ margin-top: 6mm; display: flex; gap: 2.5mm; flex-wrap: wrap; }}
.meta span {{ font-size: 7.6pt; font-weight: 600; letter-spacing: .06em; padding: 1.4mm 3mm; border-radius: 10mm; background: rgba(245,240,232,.08); }}
.vs {{ margin-top: 10mm; display: grid; grid-template-columns: 1fr 1fr; gap: 5mm; }}
.vs div {{ border-radius: 3mm; padding: 5mm 5.5mm; }}
.vs .old {{ border: 1px solid rgba(240,49,61,.55); }}
.vs .new {{ border: 1px solid rgba(43,217,196,.6); }}
.vs small {{ display: block; font-size: 6.8pt; letter-spacing: .2em; font-weight: 800; margin-bottom: 2mm; }}
.vs .old small {{ color: var(--red-dk); }} .vs .new small {{ color: #2BD9C4; }}
.vs p {{ font-size: 10.5pt; line-height: 1.4; }}
.how {{ margin-top: auto; background: var(--cream); color: var(--ink); border-radius: 4mm; padding: 7mm 8mm; }}
.how h2 {{ font-size: 8pt; letter-spacing: .24em; color: var(--red); font-weight: 800; }}
.steps {{ margin-top: 4mm; display: grid; grid-template-columns: repeat(3, 1fr); gap: 5mm; }}
.steps div {{ font-size: 9.2pt; line-height: 1.4; }}
.steps b {{ display: block; font-size: 17pt; font-weight: 800; color: var(--red); line-height: 1; margin-bottom: 1.5mm; }}
.by {{ margin-top: 7mm; display: flex; justify-content: space-between; align-items: flex-end; gap: 6mm; }}
.by p {{ font-size: 8.5pt; color: rgba(245,240,232,.7); white-space: nowrap; }}
.by p b {{ display: block; color: var(--cream); font-size: 11pt; font-weight: 700; }}
.socials {{ display: flex; gap: 4.5mm; flex-wrap: nowrap; }}
.soc {{ display: flex; align-items: center; gap: 1.8mm; }}
.soc svg {{ width: 5.6mm; height: 5.6mm; fill: none; stroke: currentColor; stroke-width: 1.7; stroke-linecap: round; flex: none; }}
.soc span {{ display: flex; flex-direction: column; line-height: 1.15; white-space: nowrap; }}
.soc b {{ font-size: 7.6pt; font-weight: 700; }} .soc i {{ font-style: normal; font-size: 6.8pt; opacity: .7; }}
.sec {{ font-size: 7.6pt; letter-spacing: .26em; font-weight: 800; color: var(--red); }}
h2.big {{ font-size: 19pt; font-weight: 800; letter-spacing: -.01em; margin: 1.5mm 0 4mm; }}
.prompt {{ background: var(--ink); color: var(--cream); border-radius: 3mm; padding: 6mm 7mm; font-size: 10pt; line-height: 1.55; break-inside: avoid; }}
.prompt small {{ display: flex; justify-content: space-between; font-size: 6.8pt; letter-spacing: .2em; font-weight: 700; color: var(--red-dk); margin-bottom: 3mm; }}
.prompt .fill {{ background: rgba(240,49,61,.22); border-radius: 1mm; padding: 0 1mm; }}
.prompt ol {{ margin-top: 3mm; padding-left: 5.5mm; display: grid; gap: 2mm; }}
.prompt ol li::marker {{ color: var(--red-dk); font-weight: 800; }}
.ex {{ margin-top: 6mm; background: var(--paper); border: 1px solid var(--line); border-left: 1.2mm solid var(--teal); border-radius: 2mm; padding: 5mm 6mm; break-inside: avoid; }}
.ex small {{ font-size: 6.8pt; letter-spacing: .2em; font-weight: 800; color: var(--teal); }}
.ex q {{ display: block; margin-top: 2mm; font-size: 10.5pt; font-style: italic; quotes: none; }}
.ex p {{ margin-top: 3mm; color: var(--mute); font-size: 9pt; }}
.checks {{ list-style: none; display: grid; gap: 0; }}
.checks li {{ display: flex; gap: 3.5mm; align-items: flex-start; padding: 3.2mm 0; border-top: 1px solid var(--line); font-size: 10.5pt; }}
.checks .box {{ margin-top: .6mm; width: 4.6mm; height: 4.6mm; border: 1.4px solid var(--ink); border-radius: 1mm; flex: none; }}
.why {{ margin-top: 8mm; display: grid; grid-template-columns: 1fr 1fr; gap: 5mm; break-inside: avoid; }}
.why div {{ background: var(--paper); border-radius: 2.5mm; padding: 5mm 5.5mm; font-size: 9.4pt; }}
.why b {{ display: block; font-size: 6.8pt; letter-spacing: .2em; color: var(--red); margin-bottom: 1.8mm; }}
.close {{ margin-top: 8mm; background: var(--ink); color: var(--cream); border-radius: 4mm; padding: 7mm 8mm; break-inside: avoid; }}
.close h2 {{ font-size: 16pt; font-weight: 800; line-height: 1.15; }} .close h2 span {{ color: var(--red-dk); font-style: italic; }}
.close p {{ margin: 2mm 0 5mm; color: rgba(245,240,232,.75); font-size: 9.4pt; }}
.close .socials {{ gap: 7mm; }}
.page2 {{ break-before: page; }}
</style></head><body>
<section class="cover">
  <div class="top"><div class="mark"><i>RR</i>ROZGAAR RHYTHMS</div><div class="tag">PROMPT {num} · YOU COMMENTED {e(d['trigger'])}</div></div>
  <div class="eyebrow">THE PROMPT FROM THE VIDEO</div>
  <h1>{hl(d['headline'])}</h1>
  <p class="intro">{e(d['intro'])}</p>
  <div class="meta">{chips}</div>
  <div class="vs">
    <div class="old"><small>TOKEN MAXXING</small><p>Ask AI to do the same job every day. Pay for every token, every day.</p></div>
    <div class="new"><small>TOKEN MINIMISING</small><p>Ask a strong model once to write the program. It runs on plain code: no tokens, no bill.</p></div>
  </div>
  <div class="how"><h2>HOW TO USE IT</h2><div class="steps">{steps}</div></div>
  <div class="by"><p><b>Manvendra Kumar</b>Rozgaar Rhythms</p>{social_row('socials')}</div>
</section>

<section class="page2">
  <div class="sec">STEP 1 · COPY THIS</div>
  <h2 class="big">The prompt</h2>
  <div class="prompt"><small><span>PASTE INTO CLAUDE CODE, CODEX OR ANY CODING AGENT</span><span>FILL THE RED PART</span></small>
    {e(d['prompt_intro']).replace('[', '<span class="fill">[').replace(']', ']</span>')}
    <ol>{psteps}</ol>
  </div>
  <div class="ex"><small>WHAT A FILLED-IN BRACKET LOOKS LIKE</small><q>{e(d['example'])}</q><p>{e(d['example_note'])}</p></div>
</section>

<section class="page2">
  <div class="sec">STEP 2 · BEFORE YOU RUN IT EVERY DAY</div>
  <h2 class="big">Check these five things</h2>
  <ul class="checks">{checks}</ul>
  <div class="why"><div><b>WHY</b>{e(d['why'])}</div><div><b>THE CATCH</b>{e(d['catch'])}</div></div>
  <div class="close"><h2>One prompt, <span>no daily bill.</span></h2>
    <p>Made by Manvendra Kumar at Rozgaar Rhythms. Follow for the next one.</p>{social_row('socials')}</div>
</section>
<!-- plain copy of the prompt for text selection: {e(prompt_text)} -->
</body></html>"""


def render(folder: Path) -> Path:
    key = video_key(folder)
    out = folder / f"{key}-PROMPT-CHECKLIST.pdf"
    with tempfile.TemporaryDirectory() as tmp:
        page = Path(tmp) / "prompt.html"
        page.write_text(build(folder, key), encoding="utf-8")
        subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--no-pdf-header-footer", f"--user-data-dir={tmp}/profile",
                        "--allow-file-access-from-files", f"--print-to-pdf={out}", page.as_uri()], check=True, capture_output=True, timeout=120)
    if not out.is_file() or out.stat().st_size < 10_000:
        raise SystemExit(f"Chrome did not write {out}")
    try:
        import pymupdf
        doc = pymupdf.open(out)
        doc.set_metadata({**doc.metadata, "author": "Manvendra Kumar, Rozgaar Rhythms", "creator": "Rozgaar Rhythms",
                          "subject": "A prompt for Claude Code, Codex and any AI coding agent"})
        doc.saveIncr()
    except ImportError:
        pass
    return out


if __name__ == "__main__":
    if len(sys.argv) != 2:
        raise SystemExit(__doc__)
    print(render(Path(sys.argv[1]).resolve()).relative_to(ROOT))
