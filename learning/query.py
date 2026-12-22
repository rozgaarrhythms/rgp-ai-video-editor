#!/usr/bin/env python3
"""Query the learning index before starting a new video.

  query.py "handheld"        free text across conditions, decisions and problems
  query.py --problems        every problem and its fix, newest first
  query.py --settings 2      settings used on every Type N build
  query.py --count           how many decisions are on record
"""
import glob
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))


def load():
    out = []
    for p in sorted(glob.glob(os.path.join(HERE, 'videos', '*.json'))):
        try:
            out.append(json.load(open(p)))
        except Exception as e:
            print(f'  skipping {os.path.basename(p)}: {e}')
    return out


def flat(o, prefix=''):
    """Every leaf as 'path: value', so free text search reaches nested fields."""
    if isinstance(o, dict):
        for k, v in o.items():
            yield from flat(v, f'{prefix}.{k}' if prefix else k)
    elif isinstance(o, list):
        for i, v in enumerate(o):
            yield from flat(v, f'{prefix}[{i}]')
    else:
        yield prefix, str(o)


def main():
    vids = load()
    if not vids:
        print('No records yet.')
        return
    arg = sys.argv[1] if len(sys.argv) > 1 else None

    if arg == '--count':
        d = sum(len(v.get('decisions', [])) for v in vids)
        p = sum(len(v.get('problems', [])) for v in vids)
        print(f'{len(vids)} videos, {d} decisions, {p} problems on record.')
        print('Fine tuning needs roughly 1000 examples per behaviour. '
              f'At {d}, retrieval is still the right mechanism.')
        return

    if arg == '--problems':
        for v in reversed(vids):
            for pr in v.get('problems', []):
                print(f"\n  [{v['id']}] {pr.get('what','')}")
                print(f"    cause: {pr.get('cause','')}")
                print(f"    fix  : {pr.get('fix','')}")
        return

    if arg == '--settings':
        want = sys.argv[2] if len(sys.argv) > 2 else None
        for v in vids:
            if want and str(v.get('type')) != str(want):
                continue
            print(f"\n  [{v['id']}] type {v.get('type')}  {v.get('brand','')}")
            for k, val in sorted(v.get('settings', {}).items()):
                print(f"    {k:24s} {val}")
        return

    if not arg:
        for v in vids:
            s = v.get('source', {})
            print(f"  [{v['id']}] type {v.get('type')}  {s.get('camera','?')}, "
                  f"{s.get('room','?')}  ->  {len(v.get('decisions',[]))} decisions")
        print('\nPass a search term, or --problems / --settings N / --count')
        return

    q = arg.lower()
    for v in vids:
        hits = [(k, val) for k, val in flat(v) if q in val.lower() or q in k.lower()]
        if hits:
            print(f"\n  [{v['id']}] type {v.get('type')}")
            for k, val in hits[:14]:
                print(f"    {k}\n      {val[:150]}")


if __name__ == '__main__':
    main()
