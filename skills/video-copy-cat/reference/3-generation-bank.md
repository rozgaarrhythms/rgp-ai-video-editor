# 3. Generate one shared bank

The order is the method: **identity, then worlds as stills, then motion**. Each step is approved before the next one spends money.

## Step 1: lock identity

- One anchor face (front, clean studio light) plus one turnaround sheet (front, three-quarter, profile). Every later call gets the anchor as Image 1.
- Every prompt repeats the identity sentence word for word: "The woman is the exact same person as in Image 1: identical face, features, eye colour, freckles, skin tone and long dark-brown layered hair...".
- A single generated anchor is also what got the eyewear edit past Seedance's likeness filter (a real photo was blocked in earlier eyewear tests).
- Real person's face: only with the user's confirmation that they agreed. Flag it in every hand-off until confirmed.

## Step 2: product intake

For each product: front and 45 degree images, a packshot, a background-removed cutout, and the 3D model if one exists (The eyewear edit's try-on GLBs). Write each product's **critical details** as a phrase and put it in every prompt that shows it: "a thin straight black metal double-bridge bar across the top", "perforated metal side shields". The model redesigns anything you do not name.

## Step 3: one still per world

Image-edit model with references `[anchor, product cutout, packshot]` (the eyewear edit: GPT Image 2.5 Flare edit, 1152x2048). Prompt shape:

```
Editorial fashion photograph, vertical 9:16. <identity sentence>
She is wearing the exact <product> from Image 2 (Image 3 is another view): same frame shape, colour, material,
lens tint, bridge and temples, correct scale. Do not redesign. Critical product details: <details>.
<scene>. She wears a <wardrobe>. Medium close-up from mid-chest up, looking into the lens. 50mm lens.
Photorealistic, real skin texture, cinematic colour. No text, no logos, no watermark.
```

QA each still against the product crop by crop before going on. These approved stills become Image 4 ("the exact location, wardrobe, light and colour grade to match") for every other still in that world.

## Step 4: the stills each clip starts and ends on

Per world, from the approved still: a **start** still and an **end** still for every move.

- Put-on: start = bare face, glasses held open below the chin. End = the approved world still. Seedance interpolates the put-on and lands exactly on the QA'd frame.
- Head turn: start = head turned 40 degrees to frame left, end = 40 degrees to frame right (use the turnaround as a reference).
- Macro, wide, fisheye, selfie, hand-held product: one start still each.

## Step 5: clips

Image-to-video with `image_url` and `end_image_url` (the eyewear edit: Seedance 2.5, 5 s, 720p for the bank, 1080p for the 3 hero close-ups, no audio). Every motion prompt ends with:

```
One continuous shot, no cuts. The <product> keep exactly the same shape, colour and tint the whole time. Natural, realistic motion.
```

Notes:

- Seedance outputs 24 fps. Conform to 30 fps all-intra before editing (`scripts/conform.sh`).
- Front-on stills give almost no head motion. Start from a three-quarter still when the move is a turn.
- "Locked-off camera" stops the model inventing camera moves you would rather add in code (Drift, push).
- QA three frames per clip (0.5 s, 2.5 s, 4.5 s): identity, product shape and tint, no morphing.

## Product-only shots (lens lock)

For product roulettes, every scene must place the product at the **same width and height on screen**, or the cuts jitter. Prompt for "front-on and level, nose bridge at the exact centre, spanning about 70% of the width", then measure each product's box and scale and shift each frame to match (`examples (not shipped)/scripts/prep_edit.py`, `lock_e2`). That is what makes each cut read as one frame turning into the next.

When the frame is about the product, prefer real renders: The eyewear edit's try-on rush, slot grid and brand cards use front views rendered from the brand's own GLBs (`examples (not shipped)/src/glb.tsx`, three.js with a room environment), not AI redraws. Compress GLBs with `gltf-transform optimize --compress quantize`; Draco files did not load in model-viewer.

## Running it on fal

Write every request as a job JSON, then run them in parallel:

```bash
PROJECT_ROOT=$PWD python3 -I ~/.claude/skills/video-copy-cat/scripts/fal_run.py jobs/bank/*.json
```

```json
{"name": "puton_air", "endpoint": "bytedance/seedance-2.5/us/image-to-video",
 "args": {"prompt": "...", "duration": "5", "resolution": "720p", "generate_audio": false},
 "uploads": {"image_url": "outputs/r2/puton_air.png", "end_image_url": "outputs/worlds/air_137974.png"},
 "out": "outputs/video/puton_air.mp4"}
```

Every request is logged to `logs/<name>.json` for the cost sheet. Generate job files from one script (`examples (not shipped)/scripts/make_jobs_r2.py` holds every the eyewear edit prompt template: worlds, turns, put-ons, hands, macro, wide, fisheye, selfie, product scenes, empty plates, clips). Check `--pricing <endpoint>` before a batch and tell the user the unit price.
