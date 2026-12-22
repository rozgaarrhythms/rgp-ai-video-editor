#!/usr/bin/env python3
"""Order Diaries 002 (first customer, part 1): VO word timings + shot list -> src/data/od002.json.

Times in SHOTS and FX are seconds in the ORIGINAL VO file (whisper clock), so a shot can be cut on a word.
Run: python3 od002/build_timeline.py
"""
import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))
FPS = 30
GAP = 0.14
SPEED = 1.2  # footage runs at 1.2x (Manvendra, 2026-12-13); VO stays at 1x
END_S = 4.0  # CTA: logo + Follow over the Harry Potter theme, then fade
# when a clip runs out at 1.2x, the rest of the shot is filled with a matching clip
FILL = {
    '0482': '0485', '0483': '0494', '0484': '0489', '0485': '0482', '0486': '0507', '0487': '0495', '0488': '0507',
    '0489': '0484', '0490': '0492', '0491': '0493', '0492': '0490', '0493': '0491', '0494': '0498', '0495': '0487',
    '0496': '0485', '0497': '0498', '0499': '0501', '0501': '0499', '0503': '0504', '0504': '0503', '0505': '0506',
    '0506': '0505', '0507': '0486', '0509': '0510', '0510': '0509', '0511': '0485', '0513': '0514', '0514': '0513',
}
CLIP_LEN = {
    '0482': 5.45, '0483': 3.75, '0484': 3.72, '0485': 7.54, '0486': 5.39, '0487': 11.04, '0488': 4.03,
    '0489': 5.04, '0490': 4.27, '0491': 6.07, '0492': 11.47, '0493': 9.57, '0494': 6.17, '0495': 6.92,
    '0496': 3.74, '0497': 2.2, '0498': 62.5, '0499': 4.24, '0501': 3.0, '0503': 10.54, '0504': 16.43,
    '0505': 3.35, '0506': 4.25, '0507': 10.1, '0509': 5.27, '0510': 3.77, '0511': 5.1, '0512': 99,
    '0513': 9.87, '0514': 10.34, 'gfx-new': 99, 'gfx-paid': 99, 'gfx-wait': 99,
}

# Roman Hinglish for each whisper word ('' = merge into previous word's slot, not shown)
ROMAN = {
    1: "Aaj humara sabse bada din tha, kyunki humein humara pehla order mila, aur last tak dekhna bhai, kyunki end mein ek kaand ho gaya.",
    2: "Toh hello guys, welcome to Lumos 3D",
    3: "Toh humara jo pehla customer tha, usse Batman ka nahi, ek custom Spider-Man ka shadow~lamp chahiye tha, jo ki kuch aisa dikhta hai.",
    4: "Toh bhai, humne customer ki requirement samjhi, usse DM mein baat ki, aur customer ne design bheja, aur humne sab-kuch lock kiya, aur customer bhai itna sahi tha ki usne advance mein paise pay kar diye.",
    5: "Toh phir kya tha, hum kaam pe lag gaye, _ Pasha Bhai ne apna printer start kiya, apna custom tool start kiya, jis pe image daali aur print maar diya, bas.",
    6: "Pehla print maarte hi ye samajh mein aaya ki ye design thoda complicated hai, aur isme jo edges ban rahe hain shadow ke, woh bahut clearly visible nahi hain.",
    7: "Shadow ki problem ke saath saath size ki bhi thodi si problem phas rahi thi, toh woh bhi humein samajhna tha, aur jo Gwen ko pakde rakhta hai, woh itna patla tha ki print hote hi toot gaya.",
    8: "Maine Pasha Bhai se poocha, bhai ban toh jayega na?",
    9: "Raat bahut ho chuki thi aur hum design karte karte thak gaye the, toh humne ek chhota sa break liya aur chai ke liye nikle. _",
    10: "Chai se wapas aake jo-bhi humne designing mein change kiye the, humne socha use print lagate hain, aur woh kuch-hi ghanton mein print ho gaya, par phir wahi. Teesri baar bhi wahi. Paisa aa chuka tha, customer wait kar raha hai, aur humare paas lamp ready nahi. Ab kya karein?",
    11: "Part 2 mein dekhte hain ki hum deliver kar payenge ya nahi. Follow kar lo, warna miss ho~jayega.",
}

# words that get the indigo highlight chip (lowercase, punctuation stripped)
HL = {'pehla', 'order', 'kaand', 'lumos', '3d', 'batman', 'spider-man', 'shadow lamp', 'advance', 'printer', 'custom',
      'tool', 'complicated', 'edges', 'size', 'gwen', 'patla', 'toot', 'chai', 'teesri', 'ready', 'nahi.', 'deliver',
      'follow', 'pasha', 'dm', 'lock', 'wahi.'}

# (clip, clip in-point s, cut at VO-file time (None = end of VO), motion, focus x, focus y)
SHOTS = {
    1: [('0492', 1.2, 1.70, 'in', .5, .45), ('0509', 2.2, 3.40, 'in', .5, .5), ('0487', 1.6, 5.00, 'in', .5, .5),
        ('0503', 2.0, 6.50, 'in', .5, .42), ('0503', 4.0, None, 'punch', .5, .42)],
    2: [('0490', 0.8, None, 'in', .5, .5)],
    3: [('gfx-new', 0, 2.10, 'static', .5, .5), ('0495', 1.2, 3.55, 'in', .45, .55), ('0487', 8.6, None, 'in', .5, .5)],
    4: [('0483', 0.3, 2.95, 'in', .5, .5), ('0484', 0.2, 4.45, 'in', .45, .45), ('0489', 0.3, 5.15, 'out', .5, .4),
        ('0510', 1.2, None, 'in', .5, .5)],
    5: [('0482', 0.6, 1.95, 'in', .45, .45), ('0499', 0.3, 3.30, 'in', .5, .55), ('0495', 0.0, 4.55, 'out', .3, .5),
        ('0505', 0.4, 5.40, 'in', .5, .5), ('0501', 0.2, None, 'in', .5, .55)],
    6: [('0513', 0.6, 2.70, 'in', .45, .6), ('0486', 0.4, 4.65, 'in', .5, .6), ('0484', 0.5, 6.40, 'in', .4, .6),
        ('0489', 1.5, None, 'in', .5, .4)],
    7: [('0507', 0.3, 2.40, 'in', .5, .6), ('0488', 0.3, 4.35, 'out', .5, .6), ('0487', 2.4, 6.50, 'in', .5, .3),
        ('0514', 4.4, 8.50, 'in', .55, .5), ('0514', 7.2, None, 'punch', .55, .5)],
    8: [('0504', 1.0, None, 'in', .5, .4)],
    9: [('0485', 1.0, 2.95, 'in', .55, .45), ('0511', 0.2, None, 'in', .5, .6)],
    10: [('0506', 0.4, 2.70, 'in', .5, .5), ('0513', 2.5, 5.10, 'in', .45, .6), ('0514', 1.0, 5.80, 'in', .5, .5),
         ('0507', 4.0, 7.30, 'in', .5, .6), ('gfx-wait', 0, 9.40, 'static', .5, .5), ('0491', 1.0, 11.0, 'in', .5, .4),
         ('0504', 6.0, None, 'punch', .5, .4)],
    11: [('0493', 1.0, None, 'in', .5, .45)],
}

# sound effects / graphics keyed to VO-file times
# sound design (Manvendra, 2026-12-13): meme SFX, VO always on top. vol = level when no VO is playing (ducked under VO)
FX = [
    (1, 6.50, 'sfx', 'dun-dun', 0.55), (1, 6.50, 'shake', None, None),
    (2, 0.30, 'logo', None, None), (2, 0.30, 'sfx', 'bubble', 0.7),
    (3, 0.10, 'sfx', 'bubble', 0.8),
    (4, 3.56, 'sfx', 'click', 0.7), (4, 4.74, 'sfx', 'click', 0.7),
    (5, 2.50, 'sfx', 'click', 0.6), (5, 3.88, 'sfx', 'click', 0.7), (5, 4.82, 'sfx', 'click', 0.7), (5, 5.70, 'sfx', 'click', 0.6),
    (6, 8.60, 'sfx', 'bruh', 0.9),
    (7, 8.50, 'shake', None, None), (7, 8.50, 'sfx', 'xp-error', 1.0),
    (8, 0.10, 'name', 'Pasha Bhai', None), (8, 0.10, 'sfx', 'bubble', 0.6),
    (10, 1.64, 'sfx', 'click', 0.6),
    (10, 5.10, 'tries', None, None), (10, 5.16, 'sfx', 'xp-error', 1.0), (10, 5.84, 'sfx', 'bubble', 0.7),
    (10, 6.80, 'sfx', 'vine-boom', 1.0), (10, 6.80, 'shake', None, None),
    (10, 8.38, 'sfx', 'bubble', 0.6),
    (10, 9.30, 'dexter', None, None),
]
SECTION_WHOOSH = [3, 5, 6, 9, 10, 11]
# meme beats: the timeline pauses after a VO for the sound to land (s, shots, fx at offset into the hold)
HOLD = {
    4: (3.1, [('gfx-paid', 0, None, 'static', .5, .5)], [(0.05, 'sfx', 'paytm', 1.0), (2.5, 'sfx', 'bruh', 1.0)]),  # 'Paytm par [beep beep] prapt hue' (amount bleeped, Manvendra 2026-12-14)
    7: (2.5, [('0514', 7.0, None, 'punch', .55, .5)], [(0.0, 'sfx', 'oh-no', 1.0)]),
}


def add_shot(shots, clip, cin, a, b, motion, fxx, fyy, enter, vo, depth=0):
    """Place a shot from a to b (timeline s). Footage plays at SPEED, so it eats SPEED x its duration of the clip."""
    gfx = clip.startswith('gfx-')
    rate = 1.0 if gfx else SPEED
    ln = CLIP_LEN[clip] - 0.05
    need = (b - a) * rate
    if not gfx and cin + need > ln:
        cin = max(0.0, ln - need)
        if need > ln and (b - a) - ln / rate < 0.4:
            rate, cin = ln / (b - a), 0.0  # tiny overrun: ease this clip's speed instead of a flash cut
        elif need > ln and depth < 3:
            mid = a + ln / rate
            add_shot(shots, clip, 0.0, a, mid, motion, fxx, fyy, enter, vo, depth + 1)
            add_shot(shots, FILL[clip], 0.4, mid, b, motion, .5, .5, 'cut', vo, depth + 1)
            return
    if round(b * FPS) - round(a * FPS) <= 0:
        return
    shots.append({'clip': clip, 'from': round(a * FPS), 'dur': round(b * FPS) - round(a * FPS), 'clipIn': round(cin * FPS),
                  'rate': round(rate, 4), 'motion': motion, 'fx': fxx, 'fy': fyy, 'enter': enter, 'vo': vo})


def main():
    words = json.load(open(os.path.join(HERE, 'vo_words_whisper.json')))
    t = 0.35
    vo, caps, shots, fx = [], [], [], []
    starts = {}
    for i in range(1, 12):
        w = words[str(i)]
        roman = ROMAN[i].split(' ')
        assert len(roman) == len(w), f'VO {i}: {len(roman)} roman vs {len(w)} whisper'
        tin = max(0.0, w[0]['start'] - 0.12)
        tout = w[-1]['end'] + 0.22
        starts[i] = (t, tin)
        g = lambda x, i=i: starts[i][0] + (x - starts[i][1])
        vo.append({'i': i, 'from': round(t * FPS), 'startFrom': round(tin * FPS), 'dur': round((tout - tin) * FPS)})
        # captions: 1-3 words, break on punctuation
        cur = []
        items = [(r.replace('~', ' '), x) for r, x in zip(roman, w)]
        merged = []
        for r, x in items:
            if r == '_':
                if merged:
                    merged[-1] = (merged[-1][0], {**merged[-1][1], 'end': x['end']})
                continue
            merged.append((r, x))
        for r, x in merged:
            cur.append((r, x))
            text = ' '.join(a for a, _ in cur)
            if len(cur) >= 3 or len(text) >= 18 or r.endswith((',', '.', '?', '!')):
                caps.append(cur)
                cur = []
        if cur:
            caps.append(cur)
        # merge orphans (one word) into a neighbour when it fits
        j = len(caps) - 1
        first = len(caps) - 1
        while first > 0 and caps[first - 1][0][1] in w:
            first -= 1
        ln = lambda c: len(' '.join(a for a, _ in c))
        k = first
        while k < len(caps):
            c = caps[k]
            if len(c) == 1 and len(caps) > 1:
                if k > first and ln(caps[k - 1]) + ln(c) + 1 <= 22:
                    caps[k - 1] = caps[k - 1] + c
                    del caps[k]
                    continue
                if k + 1 < len(caps) and ln(caps[k + 1]) + ln(c) + 1 <= 22:
                    caps[k + 1] = c + caps[k + 1]
                    del caps[k]
                    continue
            k += 1
        # shots
        segs = SHOTS[i]
        seg_start = 0.0 if i == 1 else t
        for k, (clip, cin, cut, motion, fxx, fyy) in enumerate(segs):
            end = g(cut) if cut is not None else t + (tout - tin) + GAP
            enter = 'whip' if (k == 0 and i in SECTION_WHOOSH) else 'cut'
            add_shot(shots, clip, cin, seg_start, end, motion, fxx, fyy, enter, i)
            seg_start = end
        t += (tout - tin) + GAP
        if i in HOLD:
            hl, hshots, hfx = HOLD[i]
            for (clip, cin, _, motion, fxx, fyy) in hshots:
                add_shot(shots, clip, cin, t, t + hl, motion, fxx, fyy, 'cut', i)
            for (off, kind, arg, vol) in hfx:
                fx.append({'at': round((t + off) * FPS), 'kind': kind, 'arg': arg, 'vol': vol})
            t += hl
    total_vo = t
    # captions -> frames, with per-word highlight flags
    cap_out = []
    for c in caps:
        ws = []
        for r, x in c:
            key = r.lower().strip(',.?!')
            ws.append({'t': r.rstrip(','), 'hl': key in HL or r.lower() in HL, 's': x['start']})
        # find VO of this caption
        cap_out.append({'words': ws, 'from': None, 'raw': [x for _, x in c]})
    # assign global times: walk VOs again
    idx = 0
    for i in range(1, 12):
        n_words = len([r for r in ROMAN[i].split(' ') if r != '_'])
        taken = 0
        while taken < n_words:
            c = cap_out[idx]
            s0, tin = starts[i]
            c['from'] = round((s0 + c['raw'][0]['start'] - tin) * FPS)
            for wd in c['words']:
                wd['at'] = round((s0 + wd.pop('s') - tin) * FPS)
            c['to'] = round((s0 + c['raw'][-1]['end'] - tin) * FPS)
            taken += len(c['raw'])
            del c['raw']
            idx += 1
    for a, b in zip(cap_out, cap_out[1:]):
        if b['from'] - a['to'] < 8:
            a['to'] = b['from']
        else:
            a['to'] += 6
    for (i, at, kind, arg, vol) in FX:
        s0, tin = starts[i]
        fx.append({'at': round((s0 + at - tin) * FPS), 'kind': kind, 'arg': arg, 'vol': vol})
    for i in SECTION_WHOOSH:
        s0, _ = starts[i]
        fx.append({'at': round(s0 * FPS) - 2, 'kind': 'sfx', 'arg': 'shutter', 'vol': 0.8})
    end_card = round(total_vo * FPS)
    out = {'fps': FPS, 'voEnd': end_card, 'voSpans': [[v['from'], v['from'] + v['dur']] for v in vo], 'total': end_card + round(END_S * FPS), 'vo': vo, 'shots': shots, 'captions': cap_out, 'fx': fx}
    json.dump(out, open(os.path.join(HERE, '..', 'src', 'data', 'od002.json'), 'w'), indent=1, ensure_ascii=False)
    print(f'VO ends {total_vo:.2f}s, total {out["total"] / FPS:.2f}s, {len(shots)} shots, {len(cap_out)} captions')


if __name__ == '__main__':
    main()
