"""Run fal jobs and log every request for the cost sheet.

  python3 -I scripts/fal_run.py jobs/<job>.json [more.json ...]     # runs jobs in parallel
  python3 -I scripts/fal_run.py --pricing <endpoint> [...]          # unit prices from fal

job.json: {"name": "...", "endpoint": "...", "args": {...},
           "uploads": {"arg_name": "local/path" | ["a", "b"]}, "out": "outputs/<file>"}
Paths are relative to the project root. Multi-image results save as <out stem>_<n><ext>.
"""
import concurrent.futures as cf
import json
import os
import sys
import time
import urllib.request
from pathlib import Path

import fal_client

ROOT = Path(os.environ.get("PROJECT_ROOT", Path.cwd())).resolve()
# FAL_KEY from the environment, else the first of these .env files that exists.
ENVS = [ROOT / ".env"]
_uploaded = {}


def load_key():
    if os.environ.get("FAL_KEY"):
        return
    for env in ENVS:
        if env.exists():
            for line in env.read_text().splitlines():
                if line.startswith("FAL_KEY="):
                    os.environ["FAL_KEY"] = line.split("=", 1)[1].strip().strip('"')
                    return
    sys.exit("No FAL_KEY: export it, or put FAL_KEY=... in this project's .env")


def upload(rel):
    if rel not in _uploaded:
        _uploaded[rel] = fal_client.upload_file(str(ROOT / rel))
    return _uploaded[rel]


def run(job_path):
    job = json.loads(Path(job_path).read_text())
    args = dict(job["args"])
    for key, src in job.get("uploads", {}).items():
        args[key] = [upload(p) for p in src] if isinstance(src, list) else upload(src)
    t0 = time.time()
    handle = fal_client.submit(job["endpoint"], arguments=args)
    print(f"{job['name']}: submitted {handle.request_id}", flush=True)
    result = handle.get()
    secs = round(time.time() - t0, 1)
    out = ROOT / job["out"]
    out.parent.mkdir(parents=True, exist_ok=True)
    media = [result["video"]] if result.get("video") else (result.get("images") or [result.get("image")])
    saved = []
    for i, m in enumerate(m for m in media if m):
        p = out if len(media) == 1 else out.with_name(f"{out.stem}_{i}{out.suffix}")
        urllib.request.urlretrieve(m["url"], p)
        saved.append(str(p.relative_to(ROOT)))
    log = {"name": job["name"], "endpoint": job["endpoint"], "request_id": handle.request_id, "wall_seconds": secs,
           "args": args, "result_meta": {k: v for k, v in result.items() if k not in ("video", "images", "image")},
           "outputs": saved, "finished": time.strftime("%Y-%m-%d %H:%M:%S")}
    (ROOT / "logs").mkdir(exist_ok=True)
    (ROOT / "logs" / f"{job['name']}.json").write_text(json.dumps(log, indent=2))
    print(f"{job['name']}: done in {secs}s -> {', '.join(saved)}", flush=True)
    return job["name"], saved


def pricing(endpoints):
    q = "&".join(f"endpoint_id={e}" for e in endpoints)
    req = urllib.request.Request(f"https://api.fal.ai/v1/models/pricing?{q}", headers={"Authorization": f"Key {os.environ['FAL_KEY']}"})
    with urllib.request.urlopen(req, timeout=30) as r:
        print(json.dumps(json.loads(r.read()), indent=1))


if __name__ == "__main__":
    load_key()
    if sys.argv[1] == "--pricing":
        pricing(sys.argv[2:])
    else:
        with cf.ThreadPoolExecutor(int(os.environ.get("FAL_PAR", "4"))) as ex:
            futs = [ex.submit(run, p) for p in sys.argv[1:]]
            for f in cf.as_completed(futs):
                try:
                    f.result()
                except Exception as e:
                    print("FAILED:", e, flush=True)
