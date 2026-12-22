#!/usr/bin/env python3
"""Offline infrastructure test, NOT six production edit implementations.

Run: python3 /absolute/path/to/tools/rgp_smoke_test.py
Creates isolated fixtures and six low-resolution, two-second layout renders in
Main Files- RR/RGP Smoke Tests/. Requires installed Remotion, cached Chrome,
~/.cache/whisper/small.en.pt, FFmpeg, Whisper, and macOS say/sandbox-exec.
No package installs, model downloads, or production composition modifications.
"""
import argparse
import errno
import json
import os
from pathlib import Path
import shutil
import socket
import subprocess
import sys
import tempfile
import time

ROOT = Path(__file__).resolve().parent.parent
PROJECT = ROOT / 'Reels/rr-reel-template'
MODEL = Path.home() / '.cache/whisper/small.en.pt'
PROFILE = '''(version 1)
(allow default)
(deny network*)
(allow network-bind (local ip "localhost:*"))
(allow network-inbound (local ip "localhost:*"))
(allow network-outbound (remote ip "localhost:*"))
'''


def run(args, work, timeout=300):
    args = [str(a) for a in args]
    with (work / 'commands.log').open('a') as log:
        log.write('\n' + repr(args) + '\n')
        log.flush()
        result = subprocess.run(args, cwd=work, stdout=log,
                                stderr=subprocess.STDOUT, timeout=timeout)
    if result.returncode:
        raise RuntimeError(f'Command failed ({result.returncode}): {args[0]}; '
                           f'see {work / "commands.log"}')


def write_json(path, data):
    path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + '\n')


def network_check():
    # EPERM proves denial; a timeout could merely mean an unavailable host.
    with socket.socket() as client:
        client.settimeout(2)
        try:
            client.connect(('1.1.1.1', 443))
        except OSError as error:
            if error.errno not in (errno.EPERM, errno.EACCES):
                raise RuntimeError('External network denial not proven') from error
        else:
            raise RuntimeError('External networking is not blocked')
    with socket.socket() as server:
        server.bind(('127.0.0.1', 0))
        server.listen(1)
        with socket.create_connection(server.getsockname(), timeout=2):
            accepted, _ = server.accept()
            accepted.close()


def verify_video(path, width, height, work):
    result = subprocess.run([
        'ffprobe', '-v', 'error', '-count_frames', '-show_streams',
        '-show_format', '-of', 'json', str(path),
    ], check=True, capture_output=True, text=True, timeout=60)
    data = json.loads(result.stdout)
    video = next(s for s in data['streams'] if s['codec_type'] == 'video')
    audio = next(s for s in data['streams'] if s['codec_type'] == 'audio')
    assert (video['width'], video['height']) == (width, height), path
    assert int(video['nb_read_frames']) == 60, path
    assert abs(float(data['format']['duration']) - 2) < 0.15, path
    assert audio['codec_name'] == 'aac', path
    assert path.stat().st_size > 1000, path
    # Decode the entire output as well as checking metadata.
    run(['ffmpeg', '-v', 'error', '-xerror', '-i', path, '-f', 'null', '-'], work)
    return {'file': str(path), 'frames': 60, 'width': width, 'height': height,
            'duration': float(data['format']['duration']),
            'bytes': path.stat().st_size, 'audio': 'aac', 'decode': 'passed'}


# TEST_COMPOSITION

# TEST_RENDERER

# TEST_WORKER

# TEST_MAIN
