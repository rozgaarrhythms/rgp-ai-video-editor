#!/usr/bin/env python3
"""
Type 6 step 1: turn word timings into caption CARDS.

Type 1 chunks words into short lines and shows one at a time. Type 6 needs
something else, because in this format the captions are the motion design
rather than a label under it. So the unit here is a *card*: a group of words
that share a layout, plus the per-word timing inside it, so the type can
re-arrange between cards and still highlight the word being spoken.

Two rules decide where a card ends, in this order:

1. A clause boundary, because type that re-arranges mid-clause reads as a
   glitch rather than a decision.
2. A hard ceiling on duration, because the whole premise of the format is that
   something changes every two to three seconds. A card that outlives that is
   the one thing this format cannot do.

The ceiling wins over the boundary when they disagree: a ten second sentence
gets broken even if it has no comma in it, because holding still for ten
seconds is not this format.

    python3 tools/type6/build_caption_cards.py <whisper.json> <out.ts>
"""
import json
import sys

MAX_CARD_S = 2.1          # the format's promise, in seconds
MIN_CARD_S = 0.75         # below this a card reads as a flicker
# Four, not six. The references never hold more than a short phrase: one word
# doing the work and two or three holding it up. At six the hero stops reading
# as the point of the card and becomes one word in a sentence.
MAX_WORDS = 4
BREAK_AFTER = ('.', ',', '?', '!', ':', ';')

# Speech to text writes pronunciation, not spelling, and these captions are
# burned into the picture. 001 shipped "Kielkowski" for "Kowalski" and it is on
# the learning record as a permanent checklist item, so product names get
# corrected here, once, rather than in three places downstream.
#
# Only put a name in here when you are certain. A confidently wrong proper noun
# on screen is worse than an odd-looking one, so anything ambiguous stays as
# heard and gets raised with Manvendra instead.
# Words that never carry a card. Everything the reference edits leave small and
# light: articles, prepositions, auxiliaries, the connective tissue of a
# sentence. The emphasis word is chosen from what is left.
STOP = set("""
a an the and or but so if then than that this these those of in on at to for
with from by as is are was were be been being am do does did done have has had
it its i you your we our they them he she his her my me us their there here
what which who whom whose when where why how not no yes can could should would
will shall may might must just very really quite about into over under more
most much many some any each every all both few other another such own same
too also because while during before after again once out up down off
""".split())

FIX = {
    'ncp': 'MCP',
    'ncps': 'MCPs',
    'sedans': 'Seedance',
    'seedance': 'Seedance',
}


def words_from(path):
    data = json.load(open(path))
    out = []
    for seg in data.get('segments', []):
        for w in seg.get('words', []):
            text = w.get('word', '').strip()
            bare = text.strip('.,!?;:').lower()
            if bare in FIX:
                text = FIX[bare] + text[len(bare):] if text.lower().startswith(bare) else FIX[bare]
            if text:
                out.append({
                    'text': text,
                    'start': round(float(w['start']), 3),
                    'end': round(float(w['end']), 3),
                })
    return out


def hero_index(group):
    """Which word in this card carries the serif italic and the gradient.

    One word per card, never two. The reference edits keep every connective
    small and light and let a single word do the work, which is the entire
    reason the result reads premium rather than shouty. Scoring is deliberately
    blunt: a number or a capitalised product name beats a long noun, a long
    noun beats a short one, and a stop word can never win.
    """
    best, best_score = 0, -1e9
    for i, w in enumerate(group):
        raw = w['text'].strip('.,!?;:"\u2019\'')
        # "I'm" is "i", "you're" is "you". Without this the contraction dodges
        # the stop list and wins the card.
        bare = raw.lower().split("'")[0].split('\u2019')[0]
        if not bare:
            continue
        score = float(len(bare))
        if bare in STOP:
            score -= 100.0
        if any(c.isdigit() for c in bare):
            score += 12.0
        elif raw[:1].isupper() and i > 0 and not group[i - 1]['text'].rstrip().endswith(('.', '!', '?')):
            score += 8.0            # a capital mid-sentence is a product name
        if score > best_score:
            best, best_score = i, score
    return best


def cards(words):
    out, cur = [], []
    for w in words:
        cur.append(w)
        span = cur[-1]['end'] - cur[0]['start']
        sentence = w['text'].rstrip().endswith(('.', '!', '?'))
        clause = w['text'].rstrip().endswith(BREAK_AFTER)
        full = len(cur) >= MAX_WORDS or span >= MAX_CARD_S
        if sentence or (clause and span >= MIN_CARD_S) or full:
            out.append(cur)
            cur = []
    if cur:
        # A stray tail shorter than a flicker joins the card before it rather
        # than flashing on its own.
        if out and cur[-1]['end'] - cur[0]['start'] < MIN_CARD_S:
            out[-1].extend(cur)
        else:
            out.append(cur)

    # A sentence break always wins, which can leave a two word card on screen
    # for a quarter of a second. Fold anything that short back into its
    # neighbour: the rule exists to stop two sentences sharing a card, not to
    # manufacture flickers.
    merged = []
    for g in out:
        span = g[-1]['end'] - g[0]['start']
        if merged and span < MIN_CARD_S and len(merged[-1]) + len(g) <= MAX_WORDS:
            merged[-1].extend(g)
        else:
            merged.append(g)
    out = merged

    built = []
    for group in out:
        start, end = group[0]['start'], group[-1]['end']
        built.append({
            'start': round(start, 3),
            'end': round(end, 3),
            'hero': hero_index(group),
            'words': [
                {'t': w['text'], 's': round(w['start'], 3), 'e': round(w['end'], 3)}
                for w in group
            ],
        })
    # Close the gaps: a card holds until the next one starts, so the frame is
    # never empty between two spoken words.
    for i in range(len(built) - 1):
        built[i]['end'] = built[i + 1]['start']
    return built


def main():
    src, dst = sys.argv[1], sys.argv[2]
    built = cards(words_from(src))

    spans = [c['end'] - c['start'] for c in built]
    lines = [
        '// AUTO-GENERATED by tools/type6/build_caption_cards.py, do not edit by hand.',
        '//',
        '// A card is a group of words that share one layout. The per-word times',
        '// inside it are what let the type highlight the word being spoken while',
        '// the arrangement itself stays put until the next card.',
        '',
        'export type CardWord = { t: string; s: number; e: number };',
        '/** `hero` indexes the one word that gets the serif italic and the gradient. */',
        'export type Card = { start: number; end: number; hero: number; words: CardWord[] };',
        '',
        'export const CARDS: Card[] = [',
    ]
    for c in built:
        ws = ', '.join(
            "{ t: '%s', s: %s, e: %s }" % (w['t'].replace('\\', '\\\\').replace("'", "\\'"), w['s'], w['e'])
            for w in c['words']
        )
        lines.append(f"  {{ start: {c['start']}, end: {c['end']}, hero: {c['hero']}, words: [{ws}] }},")
    lines += ['];', '']

    open(dst, 'w').write('\n'.join(lines))
    print(f'{len(built)} cards -> {dst}')
    print(f'card length  min {min(spans):.2f}s  mean {sum(spans)/len(spans):.2f}s  max {max(spans):.2f}s')
    over = sum(1 for s in spans if s > MAX_CARD_S + 0.4)
    print(f'{over} cards hold longer than {MAX_CARD_S + 0.4:.1f}s')


if __name__ == '__main__':
    main()
