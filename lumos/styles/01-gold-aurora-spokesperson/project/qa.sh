#!/bin/sh
# usage: ./qa.sh <from> <to> <frame1,frame2,...> [render=1]  → labelled contact sheet of half-res stills
SP="${QA_DIR:-/tmp/rgp-qa}"; mkdir -p "$SP"
FROM=$1; TO=$2; LIST=$3
if [ "${4:-1}" = "1" ]; then
  npx remotion render src/index.ts ReelV2 "$SP/qa_$FROM.mp4" --frames=$FROM-$TO --scale=0.5 --log=error --concurrency=4 --muted || exit 1
fi
python3 - "$SP/qa_$FROM.mp4" "$FROM" "$LIST" "$SP/sheet_$FROM.png" <<'PY'
import sys, subprocess, numpy as np
from PIL import Image, ImageDraw
src, base, lst, out = sys.argv[1], int(sys.argv[2]), [int(x) for x in sys.argv[3].split(",")], sys.argv[4]
w, h = 540, 960
raw = subprocess.run(["ffmpeg","-v","error","-i",src,"-f","rawvideo","-pix_fmt","rgb24","-"],capture_output=True).stdout
n = len(raw)//(w*h*3); arr = np.frombuffer(raw,np.uint8)[:n*w*h*3].reshape(n,h,w,3)
cols = 5; rows = (len(lst)+cols-1)//cols
sheet = Image.new("RGB",(cols*w, rows*h),"black")
for i, fr in enumerate(lst):
    im = Image.fromarray(arr[min(n-1, fr-base)]); d = ImageDraw.Draw(im)
    d.rectangle([0,0,60,26],fill="red"); d.text((6,6),str(fr),fill="white")
    d.line([(0,125),(w,125)],fill=(255,0,0)); d.line([(0,h-200),(w,h-200)],fill=(255,0,0))
    sheet.paste(im,((i%cols)*w,(i//cols)*h))
sheet.save(out); print(out)
PY
