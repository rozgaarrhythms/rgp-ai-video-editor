#!/usr/bin/env python3
"""Checklist IP lead magnet: one branded PDF per Type 8 checklist video, written for an AI coding agent.

    python3 tools/type8/checklist_pdf.py "Main Files- RR/<video folder>"  # one video
    python3 tools/type8/checklist_pdf.py --all                            # every folder with checklist-pdf.json

Reads <folder>/checklist.json (the video's headline and labels) and <folder>/checklist-pdf.json (per item: who,
why, do; plus title, mode, intro). Writes <folder>/<NNN-slug>-CHECKLIST.pdf beside the video, which the posting
project's Telegram package picks up like CAPTION.md and the cover. The reader drops the PDF into Claude Code,
Codex or any coding CLI; page 1 tells them how, page 2 tells the agent what to do.

Rendered by headless Chrome (house font Plus Jakarta Sans, clickable links). Labels must match checklist.json
exactly and in order, so the PDF can never drift from what the video shows.
"""
from __future__ import annotations

import html
import json
import re
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
FILMS = ROOT / "Main Files- RR"
FONTS = ROOT / "Reels" / "rr-reel-template" / "public" / "fonts"
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"

# From RR | Social Media Posting Automation (references/project-context.md, scripts/build_report.py) and Manvendra's CV.
SOCIALS = [
    ("Instagram", "@rozgaarrhythms", "https://www.instagram.com/rozgaarrhythms/"),
    ("YouTube", "Rozgaar Rhythms", "https://www.youtube.com/channel/UCXxtbhjS3mZmFcrd-XFArVw"),
    ("LinkedIn", "Manvendra Kumar", "https://www.linkedin.com/in/manvendra-kumar-/"),
    ("X", "@rozgaarrhythms", "https://x.com/rozgaarrhythms"),
]

ICONS = {
    "Instagram": '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r="0.6" fill="currentColor"/>',
    "YouTube": '<rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path d="M10 9.2v5.6l4.8-2.8z" fill="currentColor"/>',
    "LinkedIn": '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 10.5v6M8 7.6v.1M11.5 16.5v-6M11.5 13c0-1.6 1-2.6 2.3-2.6s2.2.9 2.2 2.6v3.5"/>',
    "X": '<path d="M5 5l14 14M19 5L5 19"/>',
}

WHO = {"agent": "AGENT", "you": "YOU", "both": "AGENT + YOU"}

RULES = {
    "audit": [
        "First map the project: stack, folders, how it runs. Change nothing yet.",
        "Work through the items in order. Inspect the code for each one, then give it one status: "
        "<b>PASS</b>, <b>FIXED</b>, <b>NEEDS YOU</b> or <b>N/A</b>, with the file and line as evidence.",
        "Fix only what is safe and local. Ask before deleting anything, rewriting git history, changing auth, "
        "touching billing or production data, or adding a dependency.",
        "Never print a secret value. Refer to a secret by its variable name and file.",
        "Items tagged <b>YOU</b> need a human. Prepare everything you can (lists, steps, drafts) and mark them NEEDS YOU.",
        "If the project uses git, commit each fix on its own with a clear message.",
        "Finish with the report table on the last page.",
    ],
    "rules": [
        "First map the project: stack, folders, how it runs.",
        "Turn every item into a short, specific rule for this project. Write them into <b>CLAUDE.md</b> at the project "
        "root and the same rules into <b>AGENTS.md</b>. Merge with what is already there; never overwrite it.",
        "Where an item also asks for a check (a scan, a list), run it and put the result in the report.",
        "Do not change application code in this pass. This pass sets the rules every later session follows.",
        "Never print a secret value. Refer to a secret by its variable name and file.",
        "Finish with the report table on the last page, status <b>ADDED</b>, <b>ALREADY THERE</b> or <b>NEEDS YOU</b>.",
    ],
    "install": [
        "First ask which of these I want and which agent I run (Hermes Agent, Claude Code, Codex). Install nothing I did not pick.",
        "For each pick, open its GitHub link and read the README before installing. Use the README's install route for my agent; "
        "where it differs from this PDF, the README wins.",
        "Before installing, tell me in one line what it can reach: files, my browser, accounts, the network, paid APIs.",
        "Never ask me to paste an API key into the chat and never commit one. Have me set keys as environment variables.",
        "Install one at a time and check it loads before moving on.",
        "Finish with the report table on the last page, status <b>INSTALLED</b>, <b>SKIPPED</b> or <b>NEEDS YOU</b>.",
    ],
}

PROMPT = {
    "audit": "Read this whole PDF. It is a checklist for my project. Follow the “For the AI agent” section, "
             "go through every item in order, fix what is safe, and give me the report table at the end. "
             "Ask me before anything risky.",
    "install": "Read this whole PDF. It is a list of agent skills and tools with their GitHub links. Follow the "
               "“For the AI agent” section: ask me which ones I want, install only those, one at a time, and give me "
               "the report table at the end.",
    "rules": "Read this whole PDF. Set these rules up for my project exactly as the “For the AI agent” section "
             "says, then give me the report table at the end.",
}


def headline(lines: list[str]) -> str:
    """checklist.json markup: *hero* is the red italic, _word_ is italic."""
    out = []
    for line in lines:
        s = html.escape(line)
        s = re.sub(r"\*(.+?)\*", r'<span class="hero">\1</span>', s)
        s = re.sub(r"_(.+?)_", r"<em>\1</em>", s)
        out.append(s)
    return " ".join(out)


def plain(lines: list[str]) -> str:
    return " ".join(re.sub(r"[*_]", "", l) for l in lines)


def link(it: dict) -> str:
    """Optional per-item "url" (install mode): a clickable source line under the item."""
    if not it.get("url"):
        return ""
    u = html.escape(it["url"])
    return f'<p class="url"><a href="{u}">{u.removeprefix("https://")}</a></p>'


def video_key(folder: Path) -> str:
    vids = sorted(folder.glob("[0-9][0-9][0-9]-*-V[0-9]*.mp4"), key=lambda p: p.stat().st_mtime)
    if not vids:
        raise SystemExit(f"no NNN-slug-V<n>.mp4 in {folder}; render the video first")
    return re.sub(r"-V\d+.*$", "", vids[-1].stem)


def social_row(cls: str) -> str:
    cells = []
    for name, handle, url in SOCIALS:
        cells.append(f'<a class="soc" href="{url}"><svg viewBox="0 0 24 24">{ICONS[name]}</svg>'
                     f'<span><b>{name}</b><i>{html.escape(handle)}</i></span></a>')
    return f'<div class="{cls}">{"".join(cells)}</div>'


def build_html(folder: Path, key: str) -> str:
    cl = json.loads((folder / "checklist.json").read_text())
    pdf = json.loads((folder / "checklist-pdf.json").read_text())
    labels = [i["label"] for i in cl["items"]]
    got = [i["label"] for i in pdf["items"]]
    if labels != got:
        missing = [l for l in labels if l not in got]
        extra = [l for l in got if l not in labels]
        raise SystemExit(f"checklist-pdf.json labels must match checklist.json in order.\n missing: {missing}\n extra: {extra}")
    for i in pdf["items"]:
        if i.get("who") not in WHO or not i.get("why") or not i.get("do"):
            raise SystemExit(f"item '{i['label']}' needs who (agent|you|both), why and do")
    blob = json.dumps(pdf)
    if "—" in blob or "–" in blob:
        raise SystemExit("checklist-pdf.json contains an em or en dash; house rule says none")

    mode = pdf.get("mode", "audit")
    num = key.split("-")[0]
    n = len(pdf["items"])
    do_label = {"rules": "Rule to save", "install": "Install"}.get(mode, "Agent does")

    items = []
    for k, it in enumerate(pdf["items"], 1):
        items.append(f"""
<div class="item">
  <div class="num">{k:02d}</div>
  <div class="body">
    <div class="ihead"><h3>{html.escape(it['label'])}</h3><span class="who who-{it['who']}">{WHO[it['who']]}</span><span class="box"></span></div>
    <p class="why">{html.escape(it['why'])}</p>
    <p class="do"><b>{do_label}</b>{html.escape(it['do'])}</p>{link(it)}
  </div>
</div>""")

    report_rows = "".join(f"<tr><td>{k:02d}</td><td>{html.escape(it['label'])}</td><td></td><td></td></tr>"
                          for k, it in enumerate(pdf["items"], 1))
    rules = "".join(f"<li>{r}</li>" for r in RULES[mode])
    statuses = {"rules": "ADDED / ALREADY THERE / NEEDS YOU", "install": "INSTALLED / SKIPPED / NEEDS YOU"}.get(mode, "PASS / FIXED / NEEDS YOU / N/A")
    title = html.escape(pdf["title"])

    return f"""<!doctype html><html lang="en"><head><meta charset="utf-8">
<title>{title} | Rozgaar Rhythms</title>
<meta name="author" content="Manvendra Kumar, Rozgaar Rhythms">
<meta name="description" content="{html.escape(plain(cl['headline']))}">
<style>
@font-face {{ font-family: Jakarta; src: url("{(FONTS / 'PlusJakartaSans-Var.ttf').as_uri()}"); font-weight: 200 800; font-style: normal; }}
@font-face {{ font-family: Jakarta; src: url("{(FONTS / 'PlusJakartaSans-Italic-Var.ttf').as_uri()}"); font-weight: 200 800; font-style: italic; }}
:root {{ --ink:#0D0D0D; --red:#CF2029; --red-dk:#F0313D; --cream:#F5F0E8; --paper:#FBF8F2; --mute:#5C574F; --line:#E4DDD0; }}
@page {{ size: A4; margin: 16mm 15mm 18mm 15mm;
  @bottom-left {{ content: "Rozgaar Rhythms  \\00B7  {title}"; font: 500 7.5pt Jakarta; color: #8A847A; }}
  @bottom-right {{ content: counter(page) " / " counter(pages); font: 600 7.5pt Jakarta; color: #8A847A; }} }}
@page cover {{ margin: 0; @bottom-left {{ content: none }} @bottom-right {{ content: none }} }}
* {{ box-sizing: border-box; margin: 0; padding: 0; }}
html {{ -webkit-print-color-adjust: exact; print-color-adjust: exact; }}
body {{ font-family: Jakarta, sans-serif; color: var(--ink); font-size: 9.6pt; line-height: 1.45; }}
a {{ color: inherit; text-decoration: none; }}

.cover {{ page: cover; width: 210mm; height: 297mm; background: var(--ink); color: var(--cream); padding: 16mm 16mm 14mm;
  display: flex; flex-direction: column; position: relative; overflow: hidden; }}
.cover::before {{ content: ""; position: absolute; inset: 0; opacity: .05;
  background-image: linear-gradient(var(--cream) 1px, transparent 1px), linear-gradient(90deg, var(--cream) 1px, transparent 1px);
  background-size: 9mm 9mm; }}
.cover > * {{ position: relative; }}
.top {{ display: flex; justify-content: space-between; align-items: center; }}
.mark {{ display: flex; align-items: center; gap: 3mm; font-weight: 800; letter-spacing: .22em; font-size: 8.5pt; }}
.mark i {{ font-style: normal; background: var(--red-dk); color: #fff; width: 9mm; height: 9mm; border-radius: 2mm;
  display: grid; place-items: center; letter-spacing: 0; font-size: 10pt; }}
.tag {{ font-weight: 700; font-size: 7.5pt; letter-spacing: .2em; border: 1px solid rgba(245,240,232,.35); padding: 1.6mm 3mm; border-radius: 10mm; }}
.eyebrow {{ margin-top: 34mm; color: var(--red-dk); font-weight: 800; font-size: 8pt; letter-spacing: .28em; }}
h1 {{ margin-top: 6mm; font-weight: 800; font-size: 37pt; line-height: 1.07; letter-spacing: -.02em; text-wrap: balance; }}
h1 .hero {{ color: var(--red-dk); font-style: italic; }}
h1 em {{ font-style: italic; font-weight: 300; }}
.intro {{ margin-top: 9mm; font-size: 12pt; line-height: 1.5; color: rgba(245,240,232,.78); max-width: 150mm; font-weight: 400; }}
.meta {{ margin-top: 6mm; display: flex; gap: 2.5mm; flex-wrap: wrap; }}
.meta span {{ font-size: 7.6pt; font-weight: 600; letter-spacing: .06em; padding: 1.4mm 3mm; border-radius: 10mm; background: rgba(245,240,232,.08); }}
.how {{ margin-top: auto; background: var(--cream); color: var(--ink); border-radius: 4mm; padding: 7mm 8mm 7mm; }}
.how h2 {{ font-size: 8pt; letter-spacing: .24em; color: var(--red); font-weight: 800; }}
.steps {{ margin-top: 4mm; display: grid; grid-template-columns: repeat(3, 1fr); gap: 5mm; }}
.steps div {{ font-size: 9pt; line-height: 1.4; }}
.steps b {{ display: block; font-size: 17pt; font-weight: 800; color: var(--red); line-height: 1; margin-bottom: 1.5mm; }}
.prompt {{ margin-top: 5mm; background: var(--ink); color: var(--cream); border-radius: 2.5mm; padding: 4.5mm 5mm; font-size: 9.2pt; line-height: 1.5; }}
.prompt small {{ display: block; font-size: 6.8pt; letter-spacing: .2em; font-weight: 700; color: var(--red-dk); margin-bottom: 1.6mm; }}
.by {{ margin-top: 7mm; display: flex; justify-content: space-between; align-items: flex-end; gap: 6mm; }}
.by p {{ font-size: 8.5pt; color: rgba(245,240,232,.7); white-space: nowrap; }}
.by p b {{ display: block; color: var(--cream); font-size: 11pt; font-weight: 700; }}
.socials {{ display: flex; gap: 4.5mm; flex-wrap: nowrap; }}
.soc {{ display: flex; align-items: center; gap: 1.8mm; }}
.soc svg {{ width: 5.6mm; height: 5.6mm; fill: none; stroke: currentColor; stroke-width: 1.7; stroke-linecap: round; flex: none; }}
.soc span {{ display: flex; flex-direction: column; line-height: 1.15; white-space: nowrap; }}
.soc b {{ font-size: 7.6pt; font-weight: 700; }}
.soc i {{ font-style: normal; font-size: 6.8pt; opacity: .7; }}

.sec {{ font-size: 7.6pt; letter-spacing: .26em; font-weight: 800; color: var(--red); }}
h2.big {{ font-size: 19pt; font-weight: 800; letter-spacing: -.01em; margin: 1.5mm 0 4mm; }}
.agent {{ background: var(--paper); border: 1px solid var(--line); border-left: 1.2mm solid var(--red); border-radius: 2mm; padding: 5mm 6mm 5mm 7mm; }}
.agent ol {{ padding-left: 5mm; display: grid; gap: 1.8mm; font-size: 9.4pt; }}
.agent ol li::marker {{ color: var(--red); font-weight: 800; }}
.legend {{ display: flex; gap: 2.5mm; margin: 4mm 0 7mm; font-size: 8pt; color: var(--mute); align-items: center; flex-wrap: wrap; }}

.item {{ display: grid; grid-template-columns: 13mm 1fr; gap: 2mm; padding: 4.2mm 0; border-top: 1px solid var(--line); break-inside: avoid; }}
.num {{ font-weight: 800; font-size: 15pt; color: var(--red); line-height: 1.1; letter-spacing: -.02em; }}
.ihead {{ display: flex; align-items: center; gap: 2.5mm; }}
.ihead h3 {{ font-size: 11.6pt; font-weight: 750; letter-spacing: -.005em; }}
.who {{ font-size: 6.4pt; font-weight: 800; letter-spacing: .14em; padding: .9mm 2.2mm; border-radius: 10mm; white-space: nowrap; }}
.who-agent {{ background: var(--ink); color: var(--cream); }}
.who-you {{ background: var(--red); color: #fff; }}
.who-both {{ background: transparent; color: var(--ink); border: 1px solid var(--ink); }}
.box {{ margin-left: auto; width: 4.6mm; height: 4.6mm; border: 1.4px solid var(--ink); border-radius: 1mm; flex: none; }}
.why {{ margin-top: 1.2mm; color: var(--mute); }}
.do {{ margin-top: 2mm; background: var(--paper); border-radius: 1.6mm; padding: 2.4mm 3.2mm; }}
.url {{ margin-top: 1.4mm; font-size: 8.4pt; font-weight: 600; color: var(--red); }}
.url a {{ text-decoration: underline; text-underline-offset: .6mm; }}
.do b {{ font-size: 6.6pt; letter-spacing: .16em; text-transform: uppercase; color: var(--red); font-weight: 800; margin-right: 2.2mm; }}

.report {{ break-before: page; }}
table {{ width: 100%; border-collapse: collapse; font-size: 8.8pt; margin-top: 2mm; }}
th {{ text-align: left; font-size: 6.8pt; letter-spacing: .16em; font-weight: 800; color: var(--mute); padding: 2mm 2mm; border-bottom: 1.4px solid var(--ink); }}
td {{ padding: 1.8mm 2mm; border-bottom: 1px solid var(--line); }}
td:first-child {{ color: var(--red); font-weight: 800; width: 9mm; }}
td:nth-child(3) {{ width: 30mm; }} td:nth-child(4) {{ width: 58mm; }}
.close {{ margin-top: 9mm; background: var(--ink); color: var(--cream); border-radius: 4mm; padding: 7mm 8mm; break-inside: avoid; }}
.close h2 {{ font-size: 16pt; font-weight: 800; line-height: 1.15; }}
.close h2 span {{ color: var(--red-dk); font-style: italic; }}
.close p {{ margin: 2mm 0 5mm; color: rgba(245,240,232,.75); font-size: 9.4pt; }}
.close .socials {{ gap: 7mm; }}
</style></head><body>

<section class="cover">
  <div class="top">
    <div class="mark"><i>RR</i>ROZGAAR RHYTHMS</div>
    <div class="tag">CHECKLIST {num}</div>
  </div>
  <div class="eyebrow">THE CHECKLIST, FOR YOUR AI AGENT</div>
  <h1>{headline(cl['headline'])}</h1>
  <p class="intro">{html.escape(pdf['intro'])}</p>
  <div class="meta"><span>{n} ITEMS</span>{''.join(f"<span>{html.escape(t)}</span>" for t in pdf.get("tools", ["CLAUDE CODE", "CODEX", "CURSOR", "ANY CODING CLI"]))}</div>
  <div class="how">
    <h2>HOW TO USE THIS PDF</h2>
    <div class="steps">
      <div><b>1</b>Open your project in Claude Code, Codex, Cursor or any AI coding CLI.</div>
      <div><b>2</b>Drag this PDF into the chat, or give the agent its file path.</div>
      <div><b>3</b>Paste the prompt below. The agent works through every item and reports back.</div>
    </div>
    <div class="prompt"><small>PASTE THIS PROMPT</small>{html.escape(pdf.get('prompt') or PROMPT[mode])}</div>
  </div>
  <div class="by">
    <p><b>Manvendra Kumar</b>Rozgaar Rhythms</p>
    {social_row('socials')}
  </div>
</section>

<section>
  <div class="sec">FOR THE AI AGENT</div>
  <h2 class="big">Read this before you start</h2>
  <div class="agent"><ol>{rules}</ol></div>
  <div class="legend">Who does it:
    <span class="who who-agent">AGENT</span> the agent can do it in code
    <span class="who who-you">YOU</span> needs a human
    <span class="who who-both">AGENT + YOU</span> the agent prepares, you finish
  </div>
  <div class="sec">THE CHECKLIST</div>
  <h2 class="big">{title}</h2>
  {''.join(items)}
</section>

<section class="report">
  <div class="sec">THE REPORT</div>
  <h2 class="big">Agent, fill this in when you are done</h2>
  <table><thead><tr><th>#</th><th>ITEM</th><th>STATUS</th><th>EVIDENCE / NEXT STEP</th></tr></thead><tbody>{report_rows}</tbody></table>
  <p style="margin-top:3mm;font-size:8pt;color:var(--mute)">Status: {statuses}. Evidence is a file and line, or what the human has to do next.</p>
  <div class="close">
    <h2>More checklists like this, <span>every week.</span></h2>
    <p>Made by Manvendra Kumar at Rozgaar Rhythms. If this saved you a bad day, follow for the next one.</p>
    {social_row('socials')}
  </div>
</section>
</body></html>"""


def render(folder: Path) -> Path:
    key = video_key(folder)
    out = folder / f"{key}-CHECKLIST.pdf"
    with tempfile.TemporaryDirectory() as tmp:
        page = Path(tmp) / "checklist.html"
        page.write_text(build_html(folder, key), encoding="utf-8")
        subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--no-pdf-header-footer", f"--user-data-dir={tmp}/profile",
                        "--allow-file-access-from-files", f"--print-to-pdf={out}", page.as_uri()],
                       check=True, capture_output=True, timeout=120)
    if not out.is_file() or out.stat().st_size < 10_000:
        raise SystemExit(f"Chrome did not write {out}")
    try:  # Chrome leaves Author empty and names itself Creator; PyMuPDF lives on python3.13
        import pymupdf
        doc = pymupdf.open(out)
        doc.set_metadata({**doc.metadata, "author": "Manvendra Kumar, Rozgaar Rhythms", "creator": "Rozgaar Rhythms",
                          "subject": "Checklist for Claude Code, Codex and any AI coding CLI"})
        doc.saveIncr()
    except ImportError:
        pass
    return out


def main() -> None:
    args = sys.argv[1:]
    if args == ["--all"]:
        folders = sorted(p.parent for p in FILMS.glob("*/checklist-pdf.json"))
    elif len(args) == 1:
        folders = [Path(args[0]).resolve()]
    else:
        raise SystemExit(__doc__)
    for f in folders:
        print(render(f).relative_to(ROOT))


if __name__ == "__main__":
    main()
