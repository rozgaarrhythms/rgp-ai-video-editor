#!/usr/bin/env python3.13
"""POV 1.1 build: one command from a video folder's pov.json to NNN-slug-V<n>.mp4.

    python3 tools/pov/build.py "Main Files- RR/POV SNOTE Launch"
    python3 tools/pov/build.py "<folder>" --still 330     # one frame to check, no render

pov.json
    id, slug          043, pov-snote-launch
    plate             pov11-monitor (a plate made by make_stage.py)
    screen            the video that plays on the monitor, relative to the folder
    hook              his opening clip, relative to the folder, or null until it is shot
    hookIn, hookOut   optional trim of the hook, seconds
    hookGainDb        optional plain gain on his hook audio, to sit level with the screen's opening
    headline          1 to 3 lines, *word* is the one red chip, max 18 characters a line
    headlineOnHook    show the headline over his clip too (default true)

Steps: prep media (30 fps CFR, hook cropped to 9:16), bake mix.wav (his hook's own
audio, then the screen video's own soundtrack untouched, silence under the end screen;
never bg-music.mp3 in this IP), render silent, mux with ffmpeg
(Remotion's AAC lands 43-90 ms late), verify, sync the tracker.
"""
import sys
import argparse
import json
import re
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
KIT = ROOT / 'Reels/rr-reel-template'
END_S = 108 / 30


def sh(*cmd, **kw):
    return subprocess.run([str(c) for c in cmd], check=True, **kw)


def probe(path, entry='format=duration'):
    out = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', entry, '-of', 'csv=p=0', str(path)],
                         check=True, capture_output=True, text=True).stdout.strip()
    return out


def has_audio(path):
    return bool(probe(path, 'stream=codec_type').count('audio'))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('folder')
    ap.add_argument('--still', type=int, default=None)
    a = ap.parse_args()
    folder = (ROOT / a.folder).resolve() if not Path(a.folder).is_absolute() else Path(a.folder)
    cfg = json.loads((folder / 'pov.json').read_text())
    pub = f"pov/{cfg['id']}"
    out = KIT / 'public' / pub
    out.mkdir(parents=True, exist_ok=True)

    screen_src = folder / cfg['screen']
    screen = out / 'screen.mp4'
    if not screen.exists() or screen.stat().st_mtime < screen_src.stat().st_mtime:
        sh('ffmpeg', '-v', 'error', '-y', '-i', screen_src, '-vf', 'fps=30', '-an',
           '-c:v', 'libx264', '-crf', '14', '-preset', 'slow', '-pix_fmt', 'yuv420p', screen)
    screen_s = int(probe(screen, 'stream=nb_frames').strip(',')) / 30

    hook_s = 0.0
    hook_wav = None
    if cfg.get('hook'):
        hook_src = folder / cfg['hook']
        trim = []
        if cfg.get('hookIn') is not None:
            trim += ['-ss', str(cfg['hookIn'])]
        if cfg.get('hookOut') is not None:
            trim += ['-to', str(cfg['hookOut'])]
        hook = out / 'hook.mp4'
        # phone footage is VFR: force CFR before anything is cut against it
        sh('ffmpeg', '-v', 'error', '-y', *trim, '-i', hook_src,
           '-vf', 'scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30',
           '-fps_mode', 'cfr', '-an', '-c:v', 'libx264', '-crf', '14', '-pix_fmt', 'yuv420p', hook)
        hook_s = int(probe(hook, 'stream=nb_frames').strip(',')) / 30
        if has_audio(hook_src):
            hook_wav = out / 'hook.wav'
            # plain gain only (no compression or EQ) so a quiet phone voice doesn't jump against the screen's soundtrack
            sh('ffmpeg', '-v', 'error', '-y', *trim, '-i', hook_src, '-vn', '-ac', '2', '-ar', '48000', '-t', f'{hook_s:.3f}',
               '-af', f"volume={cfg.get('hookGainDb', 0)}dB", hook_wav)

    props = {
        'pub': pub, 'plate': cfg['plate'], 'screenSeconds': screen_s, 'hookSeconds': hook_s,
        'headline': cfg['headline'], 'headlineOnHook': cfg.get('headlineOnHook', True),
    }
    props_path = out / 'props.json'
    props_path.write_text(json.dumps(props, ensure_ascii=False, indent=2))

    if a.still is not None:
        png = folder / 'work' / f'still-{a.still}.png'
        png.parent.mkdir(exist_ok=True)
        sh('npx', 'remotion', 'still', 'POV11', png, f'--frame={a.still}', f'--props={props_path}', '--log=error', cwd=KIT)
        print(png)
        return

    # the POV IP plays the screen video's own soundtrack, untouched (Manvendra, 26 Oct): no bg-music
    total = hook_s + screen_s + END_S
    mix = out / 'mix.wav'
    if not has_audio(screen_src):
        raise SystemExit(f'{screen_src.name} has no audio track; the POV IP uses the screen video\'s own sound')
    ins, parts = [], []
    if hook_s:
        if hook_wav:
            ins += ['-i', hook_wav]
        else:
            ins += ['-f', 'lavfi', '-t', f'{hook_s:.3f}', '-i', 'anullsrc=r=48000:cl=stereo']
        parts.append(f'[{len(parts)}:a]aformat=sample_rates=48000:channel_layouts=stereo[a{len(parts)}]')
    ins += ['-t', f'{screen_s:.3f}', '-i', screen_src]
    parts.append(f'[{len(parts)}:a]aformat=sample_rates=48000:channel_layouts=stereo[a{len(parts)}]')
    chain = ''.join(f'[a{i}]' for i in range(len(parts)))
    graph = ';'.join(parts) + f';{chain}concat=n={len(parts)}:v=0:a=1,apad=whole_dur={total:.3f}[o]'
    sh('ffmpeg', '-v', 'error', '-y', *ins, '-filter_complex', graph, '-map', '[o]', '-c:a', 'pcm_s24le', mix)

    n = 1 + max([int(m.group(1)) for f in folder.glob(f"{cfg['id']}-{cfg['slug']}-V*.mp4")
                 if (m := re.search(r'-V(\d+)\.mp4$', f.name))] or [0])
    final = folder / f"{cfg['id']}-{cfg['slug']}-V{n}.mp4"
    silent = folder / 'work' / 'render-silent.mp4'
    silent.parent.mkdir(exist_ok=True)
    sh('npx', 'remotion', 'render', 'POV11', silent, f'--props={props_path}', '--muted', '--crf', '16', '--log=error', cwd=KIT)
    sh('ffmpeg', '-v', 'error', '-y', '-i', silent, '-i', mix, '-map', '0:v', '-map', '1:a',
       '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-shortest', '-movflags', '+faststart', final)

    vdur = float(probe(final).strip(','))
    end_png = folder / 'work' / f'end-check-V{n}.jpg'
    sh('ffmpeg', '-v', 'error', '-y', '-sseof', '-0.5', '-i', final, '-frames:v', '1', end_png)
    print(f'{final.relative_to(ROOT)}  {vdur:.2f}s  (hook {hook_s:.2f} + screen {screen_s:.2f} + end {END_S:.2f})')
    print(f'end screen check: {end_png.relative_to(ROOT)}')
    subprocess.run([sys.executable, str(ROOT / 'tools/tracker/tracker.py'), 'sync'], cwd=ROOT)


if __name__ == '__main__':
    main()
