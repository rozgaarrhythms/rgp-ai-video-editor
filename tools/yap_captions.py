#!/usr/bin/env python3
"""Build YAP caption data: one word at a time, placed and coloured by measurement.

The spec says the caption goes wherever it is not covering the speaker, and
flips to black over pale backgrounds. Both are decided here from the footage
itself rather than guessed:

  placement, occupancy of each candidate caption box in the person matte
  colour   , mean luminance of the frame behind the box

Usage: yap_captions.py <transcript.json> <stage.mp4> <matte.mov> <out.json>
"""
import json
import sys

import cv2
import numpy as np

FPS = 30
LOW_Y, HIGH_Y = 1450, 380      # caption box centres, fitted to this shoot
BOX_H, BOX_W = 110, 900
# Only leave the default position when it is fully blocked AND the alternative
# is genuinely clear; otherwise the caption flickers between the two.
LOW_BLOCKED, HIGH_CLEAR = 0.985, 0.15
PALE = 165                     # mean luminance above which white stops reading

# Speech-to-text writes pronunciation, not spelling.
FIXES = {
    'gurgaon': 'Gurgaon', 'mussoorie': 'Mussoorie', 'delhi': 'Delhi',
    'purani': 'Purani', 'jama': 'Jama', 'masjid': 'Masjid', "karim's": "Karim's",
    'karims': "Karim's", 'lucknow': 'Lucknow', 'bangalore': 'Bangalore',
    'hyderabad': 'Hyderabad', 'chennai': 'Chennai', 'nari': 'nihari',
    'kulcha': 'kulcha', 'nihari': 'nihari', 'nalli': 'nalli',
    'kholca': 'nihari', 'kholcha': 'nihari',
}

# Some corrections only apply next to another word: "Purani Delhi" is the city,
# but the old quarter is spelled Dilli.
CONTEXT_FIXES = [(('purani',), 'delhi', 'Dilli')]


def box(y):
    x0, x1 = (1080 - BOX_W) // 2, (1080 + BOX_W) // 2
    return slice(max(0, y - BOX_H // 2), y + BOX_H // 2), slice(x0, x1)


def main():
    tx, stage, matte, out = sys.argv[1:5]
    words = [w for w in json.load(open(tx))['words'] if w.get('type') == 'word']

    vid, mat = cv2.VideoCapture(stage), cv2.VideoCapture(matte)
    total = int(mat.get(cv2.CAP_PROP_FRAME_COUNT))
    low_occ, high_occ, low_lum, high_lum = [], [], [], []

    for i in range(total):
        okm, mf = mat.read()
        okv, vf = vid.read()
        if not (okm and okv):
            break
        if i % 3:
            continue
        g = cv2.cvtColor(mf, cv2.COLOR_BGR2GRAY) > 110
        y = cv2.cvtColor(vf, cv2.COLOR_BGR2GRAY)
        ls, lx = box(LOW_Y)
        hs, hx = box(HIGH_Y)
        low_occ.append((i, g[ls, lx].mean()))
        high_occ.append((i, g[hs, hx].mean()))
        low_lum.append(y[ls, lx].mean())
        high_lum.append(y[hs, hx].mean())
    vid.release(); mat.release()

    lo_f = np.array([f for f, _ in low_occ])
    lo_v = np.array([v for _, v in low_occ])
    hi_v = np.array([v for _, v in high_occ])
    lo_l, hi_l = np.array(low_lum), np.array(high_lum)

    def at(arr, frame):
        return float(arr[np.abs(lo_f - frame).argmin()])

    caps, switches = [], 0
    prev_pos = 'low'
    for w in words:
        f = int(w['start'] * FPS)
        pos = 'high' if (at(lo_v, f) >= LOW_BLOCKED and at(hi_v, f) <= HIGH_CLEAR) else 'low'
        if pos != prev_pos:
            switches += 1
        prev_pos = pos
        lum = at(lo_l if pos == 'low' else hi_l, f)
        text = w['text'].strip()
        key = text.lower().strip('.,!?')
        if key in FIXES:
            text = FIXES[key] + text[len(key):] if text.lower().startswith(key) else FIXES[key]
        for prevs, word, repl in CONTEXT_FIXES:
            if key == word and caps and caps[-1]['text'].lower().strip('.,') in prevs:
                text = repl + text[len(word):] if text.lower().startswith(word) else repl
        caps.append({
            'text': text,
            'start': round(w['start'], 3),
            'end': round(max(w['end'], w['start'] + 0.12), 3),
            'pos': pos,
            'color': '#000000' if lum > PALE else '#FFFFFF',
        })

    # A one- or two-word hop reads as a glitch, not a move. Anything shorter
    # than MIN_RUN words reverts to the default position.
    MIN_RUN = 3
    i = 0
    while i < len(caps):
        j = i
        while j < len(caps) and caps[j]['pos'] == caps[i]['pos']:
            j += 1
        if caps[i]['pos'] == 'high' and j - i < MIN_RUN:
            for k in range(i, j):
                caps[k]['pos'] = 'low'
        i = j
    switches = sum(1 for a, b in zip(caps, caps[1:]) if a['pos'] != b['pos'])

    json.dump({'lowY': LOW_Y, 'highY': HIGH_Y, 'captions': caps}, open(out, 'w'), indent=0)
    n_high = sum(1 for c in caps if c['pos'] == 'high')
    n_black = sum(1 for c in caps if c['color'] == '#000000')
    print(f'{len(caps)} words -> {out}')
    print(f'  placement: {len(caps)-n_high} low, {n_high} high ({switches} switches)')
    print(f'  colour:    {len(caps)-n_black} white, {n_black} black')
    print(f'  occupancy: low band mean {lo_v.mean():.2f}, high band mean {hi_v.mean():.2f}')
    print(f'  luminance: low band mean {lo_l.mean():.0f}, high band mean {hi_l.mean():.0f}')


if __name__ == '__main__':
    main()
