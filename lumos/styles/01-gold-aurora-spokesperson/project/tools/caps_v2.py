# v2 captions, from Manvendra's "Caption style.mp4": small white words tucked around one big key word.
# Pages are word-index ranges into analysis/transcript_base.json (whisper on Manvendra's trimmed.mp4).
# Writes src/v2/caps.json (Remotion) and audio/keys_v2.json (one keypress per word, as in Future of Jobs).
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))
W = json.load(open(os.path.join(HERE, "../analysis/transcript_base.json")))

# tl / big / br / tr = word indices; text overrides keep Manvendra's spelling, big words capitalised like the reference
PAGES = [
    dict(tl=[0], big=[1, 2], br=[3], t1=1.04, text={1: "Five"}),
    dict(tl=[4, 5], big=[6, 7], t1=1.95, text={6: "Work"}),
    # page 3 is drawn by the Offer scene: the small words sit on the giant HUGE / OFFER type
    dict(tl=[8, 9, 10], big=[11, 12], t1=4.18, graphic="offer"),
    dict(tl=[13, 14], big=[15], br=[16], t1=5.35, text={16: "course."}),
    dict(tl=[17, 18, 19], big=[20, 21], t1=6.82, text={20: "Completion"}, theme="light"),
    dict(tl=[22, 23, 24], big=[25], br=[26], t1=7.98, theme="light"),
    dict(tl=[27, 28], big=[29, 30], br=[31, 32, 33, 34], t1=10.05, text={29: "Three"}, theme="light"),
    dict(tl=[35], big=[36, 37, 38], t1=12.85, text={38: "tests"}, strike=12.05),
    dict(tl=[39, 40, 41, 42, 43], big=[44, 45], t1=14.6, text={39: "Your", 44: "Get"}),
    # the support rows are drawn by the checklist card; their words still get keypresses
    dict(tl=[46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58], big=[], t1=18.95, graphic="checklist"),
    dict(tl=[59, 60, 61, 62, 63], big=[64], t1=20.48, text={64: "Offer"}),
    dict(big=[65], br=[67, 68, 69, 70], t1=21.96, text={65: "WhatsApp", 70: "now."}),
]
# "DESIGN" typed into the WhatsApp field, one key per letter
TYPED = [19.70 + i * 0.09 for i in range(6)]

out, keys = [], []
for p in PAGES:
    pg = {"t1": p["t1"], "graphic": p.get("graphic"), "theme": p.get("theme", "dark"), "strike": p.get("strike")}
    for slot in ("tl", "big", "br", "tr"):
        ws = []
        for i in p.get(slot, []):
            w = p.get("text", {}).get(i, W[i]["w"])
            ws.append({"w": w, "at": W[i]["s"]})
            keys.append(W[i]["s"])
        pg[slot] = ws
    pg["t0"] = min(w["at"] for s in ("tl", "big", "br", "tr") for w in pg[s])
    out.append(pg)

json.dump(out, open(os.path.join(HERE, "../src/v2/caps.json"), "w"), indent=1)
keys += TYPED
json.dump(sorted(keys), open(os.path.join(HERE, "../audio/keys_v2.json"), "w"))
print(len(out), "pages,", len(keys), "keys")
