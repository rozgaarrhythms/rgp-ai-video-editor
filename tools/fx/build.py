#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Builds Video-Effects-Transitions.html (self contained, double-clickable)
and Knowledge/fx-registry.json (the machine-readable half).

    python3 tools/fx/build.py

Everything the page needs is inlined: two clips of Manvendra's own footage, two
poster frames, the RR serif, the CSS and the JS. No network, no server.
"""
import base64, json, os, re, sys, urllib.parse

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
sys.path.insert(0, HERE)

from data_transitions import TRANSITIONS
from data_effects import EFFECTS, CAPCUT_ALIASES

MEDIA = os.environ.get("FX_MEDIA", os.path.join(HERE, "media"))
OUT_HTML = os.path.join(ROOT, "Video-Effects-Transitions.html")
OUT_JSON = os.path.join(ROOT, "Knowledge", "fx-registry.json")


# ── helpers ────────────────────────────────────────────────────────
def b64(path, mime):
    with open(path, "rb") as f:
        return "data:%s;base64,%s" % (mime, base64.b64encode(f.read()).decode())


def svg_uri(svg):
    return "url(\"data:image/svg+xml,%s\")" % urllib.parse.quote(svg, safe="")


def slug(s):
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")


def code(fam):
    """3-4 letter family code for the ID."""
    words = re.findall(r"[A-Za-z]+", fam)
    if len(words) == 1:
        return words[0][:4].upper()
    return "".join(w[0] for w in words[:4]).upper()


def parse_apps(s):
    out = {}
    for part in s.split("|"):
        if ":" in part:
            k, v = part.split(":", 1)
            out[k.strip()] = v.strip()
    return out


AXIS_CAP = 8   # asset libraries (mattes, LUTs, fonts) are content, not parameters


def variants(axes):
    n = 1
    for v in axes.values():
        n *= min(AXIS_CAP, max(1, int(v)))
    return n


def house_rule(kind, name, family, intensity):
    """What this means inside the RR formats. Type rules come from CLAUDE.md."""
    if kind == "tr":
        if name == "Hard Cut":
            t2 = "<b>Type 2</b> the only join permitted. Nothing else goes in a Yap."
        else:
            t2 = "<b>Type 2</b> banned. A Yap removes silence and nothing else."
        if family == "Editorial Cuts":
            t1 = "<b>Type 1</b> always available. Editorial choices are not effects."
        elif intensity <= 2:
            t1 = "<b>Type 1</b> safe anywhere, including under the speaker."
        elif intensity == 3:
            t1 = "<b>Type 1</b> fine on a scene change. Not between two speaker beats."
        else:
            t1 = "<b>Type 1</b> once per reel at most, and only on a spoken accent."
        t3 = "<b>Type 3</b> the board is static. This can only live inside the main video."
    else:
        if family in ("Type & Kinetic",):
            t1 = "<b>Type 1</b> core furniture. Captions sit off the face, never over it."
        elif intensity <= 2:
            t1 = "<b>Type 1</b> safe. Subtle work survives repetition."
        elif intensity == 3:
            t1 = "<b>Type 1</b> use on the animation layer, not on the speaker plate."
        else:
            t1 = "<b>Type 1</b> a spike only. Never a look held across the reel."
        t2 = "<b>Type 2</b> banned. Type 2 has no effects at all, by definition."
        t3 = "<b>Type 3</b> only inside the supplied clip. The board itself never moves."
    return t1 + "<br>" + t2 + "<br>" + t3


def call_syntax(kind, eid, axes):
    if kind == "tr":
        bits = ["apply %s @ 00:04.2" % eid, "dur=0.4"]
        if "direction" in axes:
            bits.append("dir=left")
        return " ".join(bits)
    bits = ["apply %s @ 00:04.2-00:07.0" % eid]
    if "intensity" in axes:
        bits.append("amount=55")
    return " ".join(bits)


# ── flatten the registry ───────────────────────────────────────────
def build(groups, kind, prefix):
    fams, items = [], []
    for fam_name, blurb, rows in groups:
        fam_code, fam_slug, ids = code(fam_name), slug(fam_name), []
        for i, row in enumerate(rows, 1):
            name, engine, params, intensity, apps, use, avoid, axes = row
            eid = "%s-%s-%02d" % (prefix, fam_code, i)
            a = parse_apps(apps)
            aka = CAPCUT_ALIASES.get(name, [])
            e = {
                "id": eid, "kind": kind, "name": name, "family": fam_name,
                "aka": aka,
                "famSlug": fam_slug, "engine": engine, "params": params,
                "intensity": intensity, "use": use, "avoid": avoid,
                "apps": a, "axes": axes, "variants": variants(axes),
                "aliasText": " ".join(list(a.values()) + aka),
                "call": call_syntax(kind, eid, axes),
                "house": house_rule(kind, name, fam_name, intensity),
            }
            items.append(e)
            ids.append(eid)
        fams.append({"name": fam_name, "slug": fam_slug, "blurb": blurb, "items": ids})
    return fams, items


famTr, itemsTr = build(TRANSITIONS, "tr", "TR")
famFx, itemsFx = build(EFFECTS, "fx", "FX")

tot_tr = sum(e["variants"] for e in itemsTr)
tot_fx = sum(e["variants"] for e in itemsFx)


# ── inline assets ──────────────────────────────────────────────────
media = {
    "posterA": b64(os.path.join(MEDIA, "posterA.jpg"), "image/jpeg"),
    "posterB": b64(os.path.join(MEDIA, "posterB.jpg"), "image/jpeg"),
    "clipA": b64(os.path.join(MEDIA, "clipA.mp4"), "video/mp4"),
    "clipB": b64(os.path.join(MEDIA, "clipB.mp4"), "video/mp4"),
}

NOISE = svg_uri(
    "<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'>"
    "<filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.82' numOctaves='3' stitchTiles='stitch'/>"
    "<feColorMatrix type='saturate' values='0'/></filter>"
    "<rect width='160' height='160' filter='url(%23n)'/></svg>")

DUST = svg_uri(
    "<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'>"
    "<filter id='d'><feTurbulence type='fractalNoise' baseFrequency='.5' numOctaves='1' stitchTiles='stitch'/>"
    "<feColorMatrix type='saturate' values='0'/>"
    "<feComponentTransfer><feFuncA type='discrete' tableValues='0 0 0 0 0 0 0 0 0 0 0 1'/></feComponentTransfer></filter>"
    "<rect width='200' height='200' filter='url(%23d)' fill='%23fff'/></svg>")

TXTMASK = svg_uri(
    "<svg xmlns='http://www.w3.org/2000/svg' width='300' height='120'>"
    "<text x='150' y='92' text-anchor='middle' font-family='Helvetica,Arial' font-weight='900' "
    "font-size='104' letter-spacing='-6' fill='%23fff'>WORD</text></svg>")

LOGOMASK = svg_uri(
    "<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'>"
    "<circle cx='100' cy='100' r='94' fill='%23fff'/>"
    "<rect x='40' y='86' width='120' height='28' fill='%23000'/></svg>")

# the RR serif already lives in the architecture catalogue; reuse it rather
# than shipping a second copy of the same base64
FONT = ""
arch = os.path.join(ROOT, "Video-Architecture.html")
if os.path.exists(arch):
    m = re.search(r"@font-face\{\s*font-family:\"RRSerif\".*?\}", open(arch).read(), re.S)
    if m:
        FONT = m.group(0)

SVGFILTERS = """
<svg id="fxdefs" width="0" height="0" aria-hidden="true" focusable="false"><defs>
 <filter id="fxwarp"><feTurbulence type="fractalNoise" baseFrequency="0.014" numOctaves="3" seed="7" result="t"/>
  <feDisplacementMap in="SourceGraphic" in2="t" scale="26" xChannelSelector="R" yChannelSelector="G"/></filter>
 <filter id="fxripple"><feTurbulence type="turbulence" baseFrequency="0.03 0.004" numOctaves="2" seed="3" result="t"/>
  <feDisplacementMap in="SourceGraphic" in2="t" scale="20" xChannelSelector="R" yChannelSelector="G"/></filter>
 <filter id="fxwave"><feTurbulence type="fractalNoise" baseFrequency="0.002 0.045" numOctaves="1" seed="11" result="t"/>
  <feDisplacementMap in="SourceGraphic" in2="t" scale="22" xChannelSelector="R" yChannelSelector="G"/></filter>
 <filter id="fxbulge"><feTurbulence type="fractalNoise" baseFrequency="0.005" numOctaves="1" seed="2" result="t"/>
  <feDisplacementMap in="SourceGraphic" in2="t" scale="58" xChannelSelector="R" yChannelSelector="G"/></filter>
 <filter id="fxmelt"><feTurbulence type="fractalNoise" baseFrequency="0.03 0.006" numOctaves="2" seed="5" result="t"/>
  <feDisplacementMap in="SourceGraphic" in2="t" scale="34" xChannelSelector="R" yChannelSelector="G"/></filter>
 <filter id="fxheat"><feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="2" seed="9" result="t">
   <animate attributeName="baseFrequency" dur="7s" values="0.02;0.028;0.02" repeatCount="indefinite"/></feTurbulence>
  <feDisplacementMap in="SourceGraphic" in2="t" scale="9" xChannelSelector="R" yChannelSelector="G"/></filter>
 <filter id="fxsort"><feTurbulence type="fractalNoise" baseFrequency="0.0008 0.9" numOctaves="1" seed="4" result="t"/>
  <feDisplacementMap in="SourceGraphic" in2="t" scale="46" xChannelSelector="R" yChannelSelector="A"/></filter>
 <filter id="fxkal" x="0" y="0" width="100%" height="100%">
  <feOffset in="SourceGraphic" dx="0" dy="0" x="0" y="0" width="52%" height="52%" result="q"/>
  <feTile in="q"/></filter>
 <filter id="fxrgb">
  <feColorMatrix in="SourceGraphic" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r"/>
  <feOffset in="r" dx="-4" dy="0" result="ro"/>
  <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="g"/>
  <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="b"/>
  <feOffset in="b" dx="4" dy="0" result="bo"/>
  <feBlend in="ro" in2="g" mode="screen" result="rg"/><feBlend in="rg" in2="bo" mode="screen"/></filter>
 <filter id="fxrgb2">
  <feColorMatrix in="SourceGraphic" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r"/>
  <feOffset in="r" dx="7" dy="-2" result="ro"/>
  <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="g"/>
  <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="b"/>
  <feOffset in="b" dx="-7" dy="2" result="bo"/>
  <feBlend in="ro" in2="g" mode="screen" result="rg"/><feBlend in="rg" in2="bo" mode="screen"/></filter>
 <filter id="fxedge"><feColorMatrix type="saturate" values="0" result="g"/>
  <feConvolveMatrix in="g" order="3" kernelMatrix="0 -1 0 -1 4 -1 0 -1 0" preserveAlpha="true"/></filter>
 <filter id="fxposter"><feComponentTransfer>
  <feFuncR type="discrete" tableValues="0 .28 .55 .8 1"/>
  <feFuncG type="discrete" tableValues="0 .28 .55 .8 1"/>
  <feFuncB type="discrete" tableValues="0 .28 .55 .8 1"/></feComponentTransfer></filter>
 <filter id="fxduo"><feColorMatrix type="saturate" values="0" result="g"/>
  <feComponentTransfer in="g">
   <feFuncR type="linear" slope="0.95" intercept="0.06"/>
   <feFuncG type="linear" slope="0.22" intercept="0.05"/>
   <feFuncB type="linear" slope="0.72" intercept="0.24"/></feComponentTransfer></filter>
 <filter id="fxemboss"><feConvolveMatrix order="3" kernelMatrix="-2 -1 0 -1 1 1 0 1 2" preserveAlpha="true"/></filter>
 <filter id="fxdirblur"><feGaussianBlur stdDeviation="9 0"/></filter>
 <filter id="fxhalation">
  <feColorMatrix type="matrix" values="1 0 0 0 -0.52  0 1 0 0 -0.52  0 0 1 0 -0.52  0 0 0 1 0" result="bright"/>
  <feGaussianBlur in="bright" stdDeviation="10" result="bl"/>
  <feColorMatrix in="bl" type="matrix" values="1.7 0 0 0 0  0 .55 0 0 0  0 0 .25 0 0  0 0 0 .8 0" result="warm"/>
  <feBlend in="SourceGraphic" in2="warm" mode="screen"/></filter>
</defs></svg>
"""

PAGE_CSS = open(os.path.join(HERE, "page.css")).read()
FX_CSS = open(os.path.join(HERE, "fx.css")).read()
FX_JS = open(os.path.join(HERE, "fx.js")).read()

DATA = {
    "famTr": famTr, "famFx": famFx,
    "transitions": itemsTr, "effects": itemsFx,
    "media": media,
    "meta": {
        "transitions": len(itemsTr), "effects": len(itemsFx),
        "famTr": len(famTr), "famFx": len(famFx),
        "variantsTr": tot_tr, "variantsFx": tot_fx,
    },
}

ROOTVARS = """:root{
  --imgA:url("%s"); --imgB:url("%s");
  --noise:%s; --dustmask:%s; --txtmask:%s; --logomask:%s;
  --sig:var(--signal);
}""" % (media["posterA"], media["posterB"], NOISE, DUST, TXTMASK, LOGOMASK)

HTML = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>RGP Transition &amp; Effect Library</title>
<style>
%(font)s
%(page)s
%(rootvars)s
%(fx)s
</style>
</head>
<body>
%(svg)s
<div class="wrap">

<header class="mast">
  <p class="eyebrow">Rozgaar Rhythms · RGP · Editing Reference 02</p>
  <h1>Every join and every treatment, <em>with the motion attached.</em></h1>
  <p class="lede">
    %(ntr)s transition mechanisms and %(nfx)s effect operations, each one moving on Manvendra's own footage
    so the name and the thing are never separated. Names are the standard operation, with the
    Premiere, After Effects, Resolve, Final Cut, CapCut and ffmpeg equivalent on every card.
    <b>CapCut's names are CapCut's inventions</b>; "Fever Damage 2" is a chroma shift, a red grade,
    a vignette and noise, and it is filed here under those.
  </p>
  <div class="mastfoot">
    <span><b>%(ntr)s</b> transitions</span>
    <span><b>%(nfx)s</b> effects</span>
    <span><b>%(nfam)s</b> families</span>
    <span><b>%(tvar)s</b> addressable settings</span>
    <span>companion to <b>Video-Architecture.html</b></span>
  </div>

  <details class="howto">
    <summary>How to use this with RGP</summary>
    <p>This is a registry, not a mood board. Every card carries a stable ID, so picking one is
      an instruction rather than a description. Open any card and copy its call line.</p>
    <ol>
      <li>Find the thing. Search by name, by what it does, or by the CapCut name you saw in the app.</li>
      <li>Open it. Read <b>Do not use it</b> before <b>Use it for</b> — that line saves more edits than the other one.</li>
      <li>Copy the call, for example <code>RGP: apply TR-WCM-01 @ 00:04.2 dur=0.4 dir=left</code>, and send it.</li>
      <li>RGP reads <code>Knowledge/fx-registry.json</code>, which is generated from the same source as this page,
        and builds it. No re-deriving the format, no guessing which whip pan Manvendra meant.</li>
    </ol>
    <p>The count is honest. There are not ten thousand distinct transitions in the world; there are
      roughly a hundred and fifty mechanisms, each with direction, easing, duration and intensity.
      Multiplying those out gives <b>%(tvar)s</b> settings that are genuinely different and genuinely
      renderable, rather than ten thousand names for the same wipe.</p>
  </details>

  <nav class="tabs" role="tablist">
    <button class="tab on" data-t="tr" role="tab" aria-selected="true">Transitions <span>%(ntr)s</span></button>
    <button class="tab" data-t="fx" role="tab" aria-selected="false">Video effects <span>%(nfx)s</span></button>
  </nav>
</header>

<div class="controls">
  <div class="crow1">
    <input id="q" type="search" placeholder="Search a name, a CapCut name, an ffmpeg filter, or what it does   ( / )" autocomplete="off">
    <select id="app" aria-label="Filter by software">
      <option value="">Any software</option>
      <option value="pr">Has a Premiere equivalent</option>
      <option value="ae">Has an After Effects equivalent</option>
      <option value="dvr">Has a Resolve equivalent</option>
      <option value="fcp">Has a Final Cut equivalent</option>
      <option value="cc">Has a CapCut equivalent</option>
      <option value="ff">Buildable in ffmpeg</option>
    </select>
    <div class="ints" role="group" aria-label="Maximum loudness">
      <button class="btn" data-int="1" title="Invisible only">1</button>
      <button class="btn" data-int="2" title="Quiet and below">2</button>
      <button class="btn" data-int="3" title="Moderate and below">3</button>
      <button class="btn" data-int="4" title="Loud and below">4</button>
    </div>
    <button class="btn" id="pause" aria-pressed="false">&#10074;&#10074;&nbsp; pause motion</button>
    <label class="speed">speed <input id="speed" type="range" min="0.7" max="3.4" step="0.1" value="1.5"><span id="speedv">1.5s</span></label>
    <button class="btn" id="theme">&#9682; system</button>
  </div>
  <div class="chips" id="fams"></div>
  <p class="tally"><b id="count">0</b> showing <span id="elsewhere"></span></p>
</div>

<main>
  <div class="pane on" id="pane-tr" role="tabpanel"></div>
  <div class="pane" id="pane-fx" role="tabpanel"></div>
</main>

<footer class="foot">
  <p><b>Demo footage</b> is 004 GPT-6 Astra (light ground) against 001 Design Skills (dark ground),
    chosen because the two are unmistakable from each other, so a transition reads at thumbnail size.
    Grid tiles animate on a still frame; open a card to see the same mechanism on the real clips.</p>
  <p><b>Editorial cuts and the pure-time effects</b> draw a timeline rather than a picture, because a
    J-cut is not something that happens to pixels. Pretending otherwise would teach the wrong thing.</p>
  <p><b>Rebuild</b> with <code>python3 tools/fx/build.py</code>. The source of truth is
    <code>tools/fx/data_transitions.py</code> and <code>tools/fx/data_effects.py</code>;
    this page and <code>Knowledge/fx-registry.json</code> are both generated from them, so they cannot drift.</p>
</footer>
</div>

<div id="drawer" hidden>
  <div class="drscrim"></div>
  <div class="drpanel" role="dialog" aria-modal="true" aria-label="Detail">
    <button class="drclose">esc &nbsp;close</button>
    <div id="drbody"></div>
  </div>
</div>

<script>window.RGP=%(data)s;</script>
<script>%(js)s</script>
</body>
</html>
""" % {
    "font": FONT, "page": PAGE_CSS, "rootvars": ROOTVARS, "fx": FX_CSS,
    "svg": SVGFILTERS, "data": json.dumps(DATA, separators=(",", ":")), "js": FX_JS,
    "ntr": len(itemsTr), "nfx": len(itemsFx), "nfam": len(famTr) + len(famFx),
    "tvar": "{:,}".format(tot_tr + tot_fx),
}

# The artifact host wraps content in its own <!doctype>/<head>/<body>, so that
# flavour ships the same page with the document scaffolding stripped and the
# <title> and <style> moved to the top of the content.
if "--artifact" in sys.argv:
    dest = sys.argv[sys.argv.index("--artifact") + 1]
    body = HTML.split("<body>", 1)[1].rsplit("</body>", 1)[0]
    head = HTML.split("<style>", 1)[1].split("</style>", 1)[0]
    art = ("<title>RGP Transition &amp; Effect Library</title>\n"
           "<style>\n" + head + "\n</style>\n" + body)
    with open(dest, "w") as f:
        f.write(art)
    print("artifact  %s  (%.0f KB)" % (dest, os.path.getsize(dest) / 1024))
    sys.exit(0)

with open(OUT_HTML, "w") as f:
    f.write(HTML)

os.makedirs(os.path.dirname(OUT_JSON), exist_ok=True)
reg = {
    "generated_by": "tools/fx/build.py",
    "meta": DATA["meta"],
    "families": {"transitions": famTr, "effects": famFx},
    "entries": {e["id"]: {k: v for k, v in e.items() if k not in ("aliasText",)}
                for e in itemsTr + itemsFx},
}
with open(OUT_JSON, "w") as f:
    json.dump(reg, f, indent=1)

print("html  %s  (%.0f KB)" % (OUT_HTML, os.path.getsize(OUT_HTML) / 1024))
print("json  %s  (%.0f KB)" % (OUT_JSON, os.path.getsize(OUT_JSON) / 1024))
print("      %d transitions / %d effects / %d families / %s settings"
      % (len(itemsTr), len(itemsFx), len(famTr) + len(famFx), "{:,}".format(tot_tr + tot_fx)))
