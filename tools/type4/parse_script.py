#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Type 4 step 1: turn the script markdown into a beat list.

Reads the `### SECTION` headings and the `>` blockquote paragraphs beneath
them. One paragraph becomes one beat. Scene assignment is editorial and lives
in scenes.py, keyed by beat id, so re-running this never overwrites a
hand-made visual decision.

    python3 tools/type4/parse_script.py <script.md> -o beats.json
"""
import argparse, json, re, sys


def parse(md_path):
    lines = open(md_path).read().splitlines()
    in_script = False
    section = None
    sec_slug = None
    para = []
    beats = []
    sec_index = 0

    def flush():
        if not para:
            return
        text = " ".join(p.strip() for p in para).strip()
        para.clear()
        if not text:
            return
        n = sum(1 for b in beats if b["section"] == sec_slug) + 1
        beats.append({
            "id": "%s-%02d" % (sec_slug, n),
            "section": sec_slug,
            "section_title": section,
            "vo": text,
        })

    for ln in lines:
        if ln.startswith("## SCRIPT") or ln.strip() == "## SCRIPT":
            in_script = True
            continue
        if in_script and ln.startswith("## ") and not ln.startswith("## SCRIPT"):
            break
        if not in_script:
            continue

        if ln.startswith("### "):
            flush()
            section = ln[4:].strip()
            sec_index += 1
            base = re.sub(r"\(.*?\)", "", section)
            base = re.sub(r"[^a-zA-Z ]", " ", base).strip().lower()
            words = [w for w in base.split() if w not in ("the", "a", "an", "of")]
            sec_slug = "s%d-%s" % (sec_index, "-".join(words[:3]))
            continue

        if ln.startswith(">"):
            body = ln[1:].strip()
            if body:
                para.append(body)
            else:
                flush()
        else:
            flush()

    flush()
    return beats


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("script")
    ap.add_argument("-o", "--out", default="beats.json")
    a = ap.parse_args()

    beats = parse(a.script)
    if not beats:
        sys.exit("no beats parsed: check that the file has a '## SCRIPT' heading with '>' paragraphs")

    json.dump({"source": a.script, "beats": beats}, open(a.out, "w"), indent=1)
    words = sum(len(b["vo"].split()) for b in beats)
    print("%d beats, %d words, ~%.0fs at 150 wpm" % (len(beats), words, words / 150 * 60))
    sec = None
    for b in beats:
        if b["section"] != sec:
            sec = b["section"]
            print("\n  %s" % b["section_title"])
        print("    %-28s %3dw  %s" % (b["id"], len(b["vo"].split()), b["vo"][:64]))


if __name__ == "__main__":
    main()
