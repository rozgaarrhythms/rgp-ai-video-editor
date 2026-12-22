"""Remix: re-cut a folder of videos into new orders and lay a random theme song under each.

python3 remix.py SRC_DIR OUT_DIR [--music DIR] [--only N] [--force] [--keep-audio 0.0]

Per video: find scene cuts, break long scenes into 1.5-3.5 s pieces, open on a piece from the middle,
shuffle the rest, scale to 1080x1920, put a random song from the music folder under it (starting
somewhere in its first quarter), fade, master to -14 LUFS. Same seed per file name, so a re-run
gives the same cut; pass --salt to get a different one. Writes manifest.csv next to the outputs.
"""
import argparse, csv, hashlib, json, pathlib, random, re, subprocess, sys

MIN_SEG, PIECE_LO, PIECE_HI = 0.8, 1.5, 3.5


def run(cmd, **kw):
    return subprocess.run(cmd, capture_output=True, text=True, **kw)


def probe(p):
    r = run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration:stream=codec_type,width,height',
             '-of', 'json', str(p)])
    j = json.loads(r.stdout)
    dur = float(j['format']['duration'])
    v = next(s for s in j['streams'] if s['codec_type'] == 'video')
    return dur, v['width'], v['height']


def scene_cuts(p, thr=0.3):
    r = run(['ffmpeg', '-hide_banner', '-nostats', '-i', str(p), '-an', '-vf',
             f"scale=160:-2,select='gt(scene,{thr})',showinfo", '-f', 'null', '-'])
    return sorted(float(t) for t in re.findall(r'pts_time:([0-9.]+)', r.stderr))


def segments(dur, cuts, rng):
    edges = [0.0] + [c for c in cuts if 0.3 < c < dur - 0.3] + [dur]
    segs = []
    for a, b in zip(edges, edges[1:]):
        if b - a < MIN_SEG and segs:
            segs[-1] = (segs[-1][0], b)
            continue
        t = a
        while b - t > PIECE_HI + MIN_SEG:
            step = rng.uniform(PIECE_LO, PIECE_HI)
            segs.append((t, t + step))
            t += step
        segs.append((t, b))
    return [(round(a, 3), round(b, 3)) for a, b in segs if b - a > 0.2]


def reorder(segs, rng):
    n = len(segs)
    if n < 3:
        return list(range(n))[::-1]
    mid = rng.randrange(n // 3, max(n // 3 + 1, 2 * n // 3))
    rest = [i for i in range(n) if i != mid]
    for _ in range(20):
        rng.shuffle(rest)
        if all(b != a + 1 for a, b in zip(rest, rest[1:])) or n < 5:
            break
    return [mid] + rest


def mdur(f):
    return float(json.loads(run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'json',
                                 str(f)]).stdout)['format']['duration'])


def pick_music(music, used, rng, need):
    tracks = sorted(music.glob('*.mp3'))
    if not tracks:
        sys.exit(f'no .mp3 in {music}')
    long_enough = [t for t in tracks if mdur(t) >= need]
    tracks = long_enough or [max(tracks, key=mdur)]
    least = min(used.get(t.name, 0) for t in tracks)
    pool = [t for t in tracks if used.get(t.name, 0) == least]
    t = rng.choice(pool)
    used[t.name] = used.get(t.name, 0) + 1
    return t


def build(src, out, music_file, mstart, segs, order, keep_audio, total, has_audio):
    parts, labels = [], []
    for k, i in enumerate(order):
        a, b = segs[i]
        parts.append(f"[0:v]trim={a}:{b},setpts=PTS-STARTPTS,"
                     f"scale=1080:1920:force_original_aspect_ratio=decrease,"
                     f"pad=1080:1920:(ow-iw)/2:(oh-ih)/2:color=black,setsar=1,fps=30[v{k}]")
        labels.append(f'[v{k}]')
        if keep_audio > 0 and has_audio:
            parts.append(f"[0:a]atrim={a}:{b},asetpts=PTS-STARTPTS[a{k}]")
    n = len(order)
    parts.append(''.join(labels) + f'concat=n={n}:v=1:a=0[v]')
    fade_out = max(total - 1.5, 0)
    parts.append(f"[1:a]atrim=0:{total:.3f},asetpts=PTS-STARTPTS,afade=t=in:d=0.3,"
                 f"afade=t=out:st={fade_out:.3f}:d=1.5,volume=1.0[m]")
    if keep_audio > 0 and has_audio:
        parts.append(''.join(f'[a{k}]' for k in range(n)) + f'concat=n={n}:v=0:a=1,volume={keep_audio}[o]')
        parts.append('[m][o]amix=inputs=2:duration=first:normalize=0[mx]')
        mix = '[mx]'
    else:
        mix = '[m]'
    parts.append(f'{mix}loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]')
    cmd = ['nice', '-n', '10', 'ffmpeg', '-v', 'error', '-y', '-threads', '2', '-i', str(src),
           '-stream_loop', '-1', '-ss', f'{mstart:.2f}', '-i', str(music_file),
           '-filter_complex', ';'.join(parts), '-map', '[v]', '-map', '[a]',
           '-c:v', 'h264_videotoolbox', '-b:v', '6M', '-profile:v', 'high', '-pix_fmt', 'yuv420p',
           '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', '-t', f'{total:.3f}', str(out)]
    r = run(cmd)
    if r.returncode:
        raise RuntimeError(r.stderr[-800:])


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('src'); ap.add_argument('out')
    ap.add_argument('--music', default=str(pathlib.Path(__file__).parent / 'music'))
    ap.add_argument('--only', type=int, default=0)
    ap.add_argument('--force', action='store_true')
    ap.add_argument('--keep-audio', type=float, default=0.0)
    ap.add_argument('--salt', default='')
    a = ap.parse_args()
    src, out, music = pathlib.Path(a.src), pathlib.Path(a.out), pathlib.Path(a.music)
    out.mkdir(parents=True, exist_ok=True)
    vids = sorted(p for p in src.iterdir() if p.suffix.lower() in ('.mp4', '.mov', '.m4v', '.webm'))
    if a.only:
        vids = vids[:a.only]
    man_p = out / 'manifest.csv'
    rows = {}
    if man_p.exists():
        rows = {r['source']: r for r in csv.DictReader(man_p.open())}
    used = {}
    for r in rows.values():
        used[r['music']] = used.get(r['music'], 0) + 1
    for i, v in enumerate(vids, 1):
        dst = out / f'{v.stem}_remix.mp4'
        if dst.exists() and not a.force and v.name in rows:
            continue
        rng = random.Random(int(hashlib.md5((v.name + a.salt).encode()).hexdigest()[:8], 16))
        try:
            dur, w, h = probe(v)
            has_audio = '"audio"' in run(['ffprobe', '-v', 'error', '-show_entries', 'stream=codec_type',
                                          '-of', 'json', str(v)]).stdout
            segs = segments(dur, scene_cuts(v), rng)
            order = reorder(segs, rng)
            total = sum(segs[k][1] - segs[k][0] for k in order)
            mf = pick_music(music, used, rng, total)
            md = mdur(mf)
            mstart = rng.uniform(0, min(md * 0.25, md - total)) if md > total + 1 else 0
            build(v, dst, mf, mstart, segs, order, a.keep_audio, total, has_audio)
            rows[v.name] = dict(source=v.name, output=dst.name, duration=f'{total:.1f}', pieces=len(segs),
                                order=' '.join(map(str, order)), music=mf.name, music_start=f'{mstart:.1f}',
                                status='ok')
            print(f'[{i}/{len(vids)}] ok {v.name} -> {mf.stem} ({len(segs)} pieces, {total:.1f}s)', flush=True)
        except Exception as e:
            rows[v.name] = dict(source=v.name, output='', duration='', pieces='', order='', music='',
                                music_start='', status=f'error: {str(e)[:200]}')
            print(f'[{i}/{len(vids)}] ERROR {v.name}: {e}', flush=True)
        with man_p.open('w', newline='') as f:
            wr = csv.DictWriter(f, fieldnames=['source', 'output', 'duration', 'pieces', 'order', 'music',
                                               'music_start', 'status'])
            wr.writeheader(); wr.writerows(rows.values())
    print('BATCH_DONE', sum(r['status'] == 'ok' for r in rows.values()), 'ok of', len(rows), flush=True)


if __name__ == '__main__':
    main()
