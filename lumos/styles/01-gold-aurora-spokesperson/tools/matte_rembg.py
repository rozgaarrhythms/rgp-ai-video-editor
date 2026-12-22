import sys, os, time, subprocess, numpy as np
from PIL import Image
from rembg import new_session, remove
src_dir, out_dir, model = sys.argv[1], sys.argv[2], sys.argv[3]
names = sys.argv[4].split(",")
limit = int(sys.argv[5]) if len(sys.argv)>5 else 0
import os as _o
prov = _o.environ.get("PROV","CPUExecutionProvider").split(",")
sess = new_session(model, providers=prov)
W,H=1080,1920
for name in names:
    od=os.path.join(out_dir,name); os.makedirs(od,exist_ok=True)
    raw=subprocess.run(["ffmpeg","-v","error","-i",os.path.join(src_dir,name+".mov"),"-f","rawvideo","-pix_fmt","rgb24","-"],capture_output=True).stdout
    n=len(raw)//(W*H*3); fr=np.frombuffer(raw,np.uint8)[:n*W*H*3].reshape(n,H,W,3)
    t0=time.time()
    for i in range(n if not limit else min(n,limit)):
        if _o.path.exists(os.path.join(od,f"{i:04d}.png")) and not limit: continue
        m = remove(Image.fromarray(fr[i]), session=sess, only_mask=True, post_process_mask=False)
        a = np.array(m.convert("L"))
        Image.fromarray(np.dstack([fr[i],a]),"RGBA").save(os.path.join(od,f"{i:04d}.png"),compress_level=1)
    print(name, n, f"{(time.time()-t0)/max(1,(min(n,limit) if limit else n)):.2f}s/frame", flush=True)
