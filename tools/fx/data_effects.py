# -*- coding: utf-8 -*-
"""
RGP effect registry.

Same row shape as the transitions file:
  (name, engine, params, intensity, apps, use, avoid, axes)

The `cc:` field carries CapCut's own marketing name where one exists.
Those names are CapCut's inventions, not industry standard. The row is
titled with the standard operation so the same thing is findable whichever
software Manvendra is sitting in front of.
"""

BASE = {"intensity": 6, "duration": 5}


def ax(*extra):
    out = dict(BASE)
    for e in extra:
        out.update(e)
    return out


EFFECTS = [

# ─────────────────────────────────────────────────────────────────────
("Blur & Focus", "Removing detail is the cheapest way to direct an eye. Everything in this family is a decision about where the viewer is not allowed to look.", [

 ("Gaussian Blur", "filt", {"--f1": "blur(9px)"}, 2,
  "pr:Gaussian Blur|ae:Gaussian Blur|dvr:Blur|fcp:Gaussian|cc:Blur|ff:gblur=sigma=9",
  "Even softening in all directions. Backgrounds, censoring, and softening a hard graphic edge.",
  "As a substitute for defocus. Real lenses do not blur like this.",
  ax({"radius": 8})),

 ("Lens Blur (bokeh)", "filt", {"--f1": "blur(7px) brightness(1.08) contrast(1.12)"}, 2,
  "pr:Camera Blur|ae:Camera Lens Blur|dvr:Lens Blur|fcp:Defocus|cc:Blurry Focus|ff:approximate with gblur+eq",
  "Highlights bloom into discs rather than smearing. What a real out-of-focus background looks like.",
  "Where the render time is not available. It is the expensive one.",
  ax({"radius": 8, "shape": 5})),

 ("Radial / Zoom Blur", "zoomblurfx", {}, 4,
  "pr:third party|ae:Radial Blur (Zoom)|dvr:Radial blur|fcp:n/a|cc:Radial Blur 2|ff:custom",
  "Streaks radiate from a centre point. Speed, impact, or focusing attention on the middle.",
  "On a subject that is not at the centre of the streaks.",
  ax({"amount": 6, "origin": 9})),

 ("Spin Blur", "spinblurfx", {}, 4,
  "pr:third party|ae:Radial Blur (Rotation)|dvr:Fusion|fcp:n/a|cc:n/a|ff:custom",
  "Rotational smear around a point. Disorientation, or a wheel in motion.",
  "Where nothing in frame is actually rotating.",
  ax({"amount": 6, "origin": 9})),

 ("Directional Blur", "dirblur", {}, 3,
  "pr:Directional Blur|ae:Directional Blur|dvr:Directional blur|fcp:n/a|cc:n/a|ff:custom convolution",
  "Smear along one axis. Fake motion blur, or a speed cue on a still.",
  "As a fix for genuinely shaky footage. It compounds the problem.",
  ax({"angle": 12, "length": 6})),

 ("Motion Blur", "mblur", {}, 2,
  "pr:Enable per-clip motion blur|ae:Motion Blur switch / ReelSmart|dvr:Motion blur|fcp:n/a|cc:n/a|ff:tblend/minterpolate",
  "True per-frame blur derived from actual movement. The difference between an animation that looks rendered and one that looks shot.",
  "Nothing. Every fast move should have it.",
  ax({"shutter": 6})),

 ("Tilt-Shift", "tiltshift", {}, 3,
  "pr:Gaussian + mask|ae:Camera Lens Blur + depth|dvr:Tilt shift|fcp:n/a|cc:n/a|ff:custom",
  "A sharp band across the frame, blur above and below. Makes real scale read as miniature.",
  "Portraits. It amputates the top of the head.",
  ax({"band": 6, "angle": 8})),

 ("Halo Blur", "haloblur", {}, 3,
  "pr:Blur + Glow composite|ae:Blur + Glow|dvr:n/a|fcp:n/a|cc:Halo Blur|ff:custom",
  "A blurred, brightened copy sits under the sharp one, so light spills past edges. CapCut's Halo Blur is this.",
  "Dark, low-contrast footage. There is nothing to spill.",
  ax({"spread": 6, "threshold": 5})),

 ("Vignette Blur", "vigblur", {}, 2,
  "pr:Gaussian + radial mask|ae:Blur + radial mask|dvr:Blur with power window|fcp:n/a|cc:Narrow Focus|ff:custom",
  "Sharp centre, soft edges. Pushes the eye to the middle without touching exposure.",
  "Wide shots where the edges carry information.",
  ax({"radius": 6, "falloff": 5})),

 ("Subject Highlight", "subjhigh", {}, 3,
  "pr:Mask + blur + exposure|ae:Roto Brush + blur|dvr:Magic Mask + blur|fcp:n/a|cc:Close-up Highlight|ff:external matte",
  "Everything except the subject is blurred and dimmed. The strongest attention tool there is.",
  "Without a clean matte. Edge crawl destroys it.",
  ax({"strength": 6, "feather": 5})),

 ("Sharpen", "filt", {"--f1": "contrast(1.14) saturate(1.05)"}, 2,
  "pr:Sharpen|ae:Unsharp Mask|dvr:Sharpen|fcp:Sharpen|cc:Sharpen|ff:unsharp",
  "Local contrast at edges. A little rescues soft footage. A lot creates halos and looks like a phone filter.",
  "Compressed footage. It sharpens the compression blocks too.",
  ax({"amount": 6})),

 ("Rack Focus", "rackfocus", {}, 2,
  "pr:Blur keys on masked layers|ae:Blur keys|dvr:Keyframed blur|fcp:n/a|cc:n/a|ff:custom",
  "Focus travels from one plane to another during the shot. Shifts attention without cutting.",
  "Without two clearly separated depth planes.",
  ax({"speed": 5})),
]),

# ─────────────────────────────────────────────────────────────────────
("Colour & Grade", "The largest family and the one that decides whether footage looks like a phone or like a film. Everything here is a curve, a matrix or a lookup table.", [

 ("Teal & Orange", "filt", {"--f1": "saturate(1.15) contrast(1.08) hue-rotate(-6deg)", "--tint": "teal"}, 2,
  "pr:Lumetri, split toning|ae:Lumetri|dvr:Color Warper|fcp:Color Board|cc:Filters > Movie|ff:colorbalance",
  "Warm skin against cool shadows. The default blockbuster grade because it separates a person from a background.",
  "Where the background is already warm. You will fight it all day.",
  ax({"strength": 8})),

 ("Bleach Bypass", "filt", {"--f1": "saturate(.45) contrast(1.35) brightness(1.04)"}, 3,
  "pr:Lumetri, desaturate + contrast|ae:Lumetri|dvr:Bleach bypass LUT|fcp:n/a|cc:n/a|ff:eq",
  "Silver retained in the print. Harsh, desaturated, high contrast. War films and hard news.",
  "Skin-tone-critical beauty work.",
  ax({"strength": 6})),

 ("Cross Process", "filt", {"--f1": "saturate(1.4) contrast(1.2) hue-rotate(12deg)"}, 4,
  "pr:Lumetri curves per channel|ae:Curves|dvr:Curves|fcp:n/a|cc:n/a|ff:curves",
  "Film developed in the wrong chemistry. Green shadows, blown highlights, unnatural and deliberate.",
  "Corporate work.",
  ax({"strength": 6})),

 ("Technicolor", "filt", {"--f1": "saturate(1.75) contrast(1.18)", "--tint": "tech"}, 4,
  "pr:Lumetri + channel mixer|ae:Channel Mixer|dvr:Color Warper|fcp:n/a|cc:Technicolor Flash|ff:colorchannelmixer",
  "Three-strip saturation. Reds sing, greens go emerald. 1950s musical.",
  "Skin. Technicolor makes everyone slightly sunburnt.",
  ax({"strength": 6})),

 ("Cinema Negative", "filt", {"--f1": "invert(1) hue-rotate(180deg) saturate(.8)"}, 5,
  "pr:Invert|ae:Invert|dvr:Invert|fcp:Invert|cc:Cinema Negative|ff:negate",
  "The image as a film negative. A one-second punctuation mark, never a look.",
  "For more than a beat. It is genuinely unpleasant to watch.",
  ax({"duration": 4})),

 ("Black & White", "filt", {"--f1": "grayscale(1) contrast(1.1)"}, 2,
  "pr:Lumetri, saturation 0|ae:Black & White|dvr:Saturation 0|fcp:Black & White|cc:B&W|ff:hue=s=0",
  "Removes colour as information. Forces the eye onto shape, contrast and face.",
  "Where colour was carrying the meaning. Check before you commit.",
  ax({"contrast": 6})),

 ("High Contrast Mono", "filt", {"--f1": "grayscale(1) contrast(1.9) brightness(.94)"}, 3,
  "pr:Lumetri curves|ae:Curves|dvr:Curves|fcp:n/a|cc:BW Punch|ff:eq",
  "Crushed blacks, blown whites, no midtones. Graphic and aggressive.",
  "Anywhere shadow detail matters.",
  ax({"contrast": 6})),

 ("Sepia", "filt", {"--f1": "sepia(.85) contrast(1.05)"}, 3,
  "pr:Tint|ae:Tint|dvr:n/a|fcp:Sepia|cc:Sepia|ff:colorchannelmixer=sepia",
  "Brown-toned monochrome. Past tense, said out loud.",
  "Any period more recent than about 1940.",
  ax({"strength": 5})),

 ("Duotone", "duotone", {}, 4,
  "pr:Tint + Lumetri|ae:Tint / Colorama|dvr:Fusion|fcp:n/a|cc:n/a|ff:colorchannelmixer",
  "Two colours map to shadows and highlights. Editorial, poster-like, extremely brandable.",
  "Where accurate skin is required.",
  ax({"pair": 20})),

 ("Split Tone", "filt", {"--f1": "contrast(1.06)", "--tint": "split"}, 2,
  "pr:Lumetri > Color Wheels|ae:Lumetri|dvr:Color Wheels|fcp:Color Wheels|cc:n/a|ff:colorbalance",
  "One colour into the shadows, another into the highlights, skin left alone. How professional grades are actually built.",
  "Nothing. This is the correct default technique.",
  ax({"shadow": 12, "highlight": 12})),

 ("Log to Rec.709", "filt", {"--f1": "contrast(1.32) saturate(1.22)"}, 1,
  "pr:Lumetri > Input LUT|ae:Lumetri|dvr:Color Space Transform|fcp:Camera LUT|cc:n/a|ff:lut3d",
  "The first move on any log footage. Puts flat grey footage into the contrast range a screen expects.",
  "Twice. Applying it on top of an already-converted clip crushes everything.",
  ax({"lut": 20})),

 ("Colour Boost", "filt", {"--f1": "saturate(1.35) contrast(1.06)"}, 2,
  "pr:Lumetri > Vibrance|ae:Vibrance|dvr:Saturation|fcp:Saturation|cc:Enhance|ff:eq=saturation",
  "Global saturation lift. The fastest way to make footage look worse if pushed past about 1.3.",
  "Skin-heavy frames. Vibrance is the safer control.",
  ax({"amount": 8})),

 ("Selective Colour", "selcolour", {}, 3,
  "pr:Lumetri > HSL Secondary|ae:Change to Color|dvr:HSL Qualifier|fcp:Color Mask|cc:n/a|ff:not practical",
  "One colour range isolated and pushed while the rest stays put. The brand red in a beige room.",
  "Where the target colour also appears on skin.",
  ax({"target": 12, "shift": 8})),

 ("Hue Shift", "filt", {"--f1": "hue-rotate(48deg) saturate(1.1)"}, 4,
  "pr:Lumetri > Hue|ae:Hue/Saturation|dvr:Hue rotate|fcp:n/a|cc:n/a|ff:hue=h=48",
  "Rotates every colour around the wheel. A whole-frame lie, useful for psychedelia and for fixing a bad white balance.",
  "Skin. It goes green fast.",
  ax({"angle": 12})),

 ("Posterize", "posterize", {}, 4,
  "pr:Posterize|ae:Posterize|dvr:Fusion|fcp:Posterize|cc:n/a|ff:elbg / lutyuv",
  "Continuous tone reduced to a few flat bands. Screenprint, risograph, comic.",
  "Gradients. They will band horribly, which may be the point.",
  ax({"levels": 6})),

 ("Threshold", "filt", {"--f1": "grayscale(1) contrast(9) brightness(1.1)"}, 5,
  "pr:Threshold|ae:Threshold|dvr:n/a|fcp:n/a|cc:n/a|ff:lutyuv",
  "Pure black and pure white, nothing else. Stencil, protest poster, logo extraction.",
  "Detail-critical footage.",
  ax({"level": 8})),

 ("Solarize", "filt", {"--f1": "invert(.42) contrast(1.4) saturate(1.3)"}, 5,
  "pr:Solarize|ae:Solarize|dvr:n/a|fcp:n/a|cc:n/a|ff:custom curve",
  "Tones above a point invert. A darkroom accident turned into a look.",
  "Anything that needs to read clearly.",
  ax({"point": 6})),

 ("HDR Look", "filt", {"--f1": "contrast(1.12) saturate(1.2) brightness(1.03)", "--tint": "hdr"}, 3,
  "pr:Lumetri shadows/highlights|ae:Shadow/Highlight|dvr:Curves|fcp:n/a|cc:HDR|ff:eq + unsharp",
  "Shadows lifted, highlights pulled back, local contrast raised. Detail everywhere, air nowhere.",
  "Anything wanting to feel cinematic. Cinema has black shadows.",
  ax({"strength": 6})),

 ("Luminance Isolate", "filt", {"--f1": "grayscale(1) brightness(1.15) contrast(1.5)"}, 3,
  "pr:Lumetri > Luma curve|ae:Luma matte|dvr:Luminance|fcp:n/a|cc:Luminance|ff:extractplanes=y",
  "Strip colour to look at brightness alone. A diagnostic, and occasionally a look.",
  "As a final grade without a reason.",
  ax({"gamma": 6})),

 ("Warm Grade", "filt", {"--f1": "sepia(.18) saturate(1.14) brightness(1.03)", "--tint": "warm"}, 1,
  "pr:Lumetri temperature +|ae:Photo Filter|dvr:Temperature|fcp:Color Board|cc:Warm|ff:colortemperature",
  "Temperature pushed toward amber. Comfort, memory, indoors, evening.",
  "Skin already flushed red.",
  ax({"amount": 8})),

 ("Cool Grade", "filt", {"--f1": "saturate(1.05) brightness(.99)", "--tint": "cool"}, 1,
  "pr:Lumetri temperature -|ae:Photo Filter|dvr:Temperature|fcp:Color Board|cc:Cool|ff:colortemperature",
  "Temperature pushed toward blue. Distance, night, clinical, technology.",
  "Warm-lit interiors. It will look like a broken white balance.",
  ax({"amount": 8})),

 ("Crushed Blacks", "filt", {"--f1": "contrast(1.28) brightness(.93)"}, 2,
  "pr:Lumetri > Lift down|ae:Levels|dvr:Lift|fcp:n/a|cc:n/a|ff:eq",
  "Shadow detail deliberately discarded. Instantly more cinematic, and irreversible.",
  "Footage you have not backed up ungraded.",
  ax({"amount": 6})),

 ("Faded Film", "filt", {"--f1": "contrast(.88) saturate(.85) brightness(1.06)", "--tint": "faded"}, 2,
  "pr:Lumetri, lift shadows|ae:Curves|dvr:Lift|fcp:n/a|cc:Cult Classic|ff:curves",
  "Shadows lifted to grey, saturation pulled back. A print that has sat in the sun.",
  "Where deep blacks are doing structural work in the frame.",
  ax({"lift": 6})),
]),

# ─────────────────────────────────────────────────────────────────────
("Light & Glow", "Adding light that was not in the room. The line between expensive and cheap here is whether the added light has a plausible source.", [

 ("Glow / Bloom", "glow", {}, 3,
  "pr:Glow|ae:Glow|dvr:Glow|fcp:Bloom|cc:Glow 2|ff:custom blend",
  "Bright areas bleed into their neighbours. Every real lens does this; adding it back makes digital look photographed.",
  "Flat, evenly lit frames. There is nothing to bloom.",
  ax({"threshold": 6, "radius": 6})),

 ("Soft Glow", "softglow", {}, 2,
  "pr:Glow, low threshold|ae:Glow, soft|dvr:Soft glow|fcp:n/a|cc:Dreamy Glow|ff:custom",
  "A gentle overall diffusion. Beauty, romance, memory. CapCut's Dreamy Glow is this plus a warm tint.",
  "Detail-critical product shots.",
  ax({"amount": 6})),

 ("Halation", "halationfx", {}, 2,
  "pr:Glow, red channel|ae:Glow + tint|dvr:Halation|fcp:n/a|cc:n/a|ff:custom",
  "Red-orange bleed specifically around bright edges, because film emulsion scatters red furthest. The most convincing single film cue there is.",
  "Nothing. Use it on everything, gently.",
  ax({"amount": 6, "threshold": 5})),

 ("Light Leak", "leakfx", {}, 3,
  "pr:Overlay clip, Screen|ae:Footage + Add|dvr:Overlay|fcp:n/a|cc:Soft Red Leak|ff:blend=screen",
  "Light entering the camera body where it should not. Warm, soft, edge-weighted.",
  "Modern hard-surface product work.",
  ax({"colour": 8, "position": 6})),

 ("Lens Flare", "flarefx", {}, 4,
  "pr:Lens Flare|ae:Optical Flares|dvr:Fusion flare|fcp:n/a|cc:n/a|ff:overlay",
  "A specular streak and ghost chain from a bright source.",
  "Without a light in frame to justify it. That is the tell.",
  ax({"type": 8, "size": 6})),

 ("Anamorphic Flare", "anaflare", {}, 4,
  "pr:third party|ae:Optical Flares|dvr:Fusion|fcp:n/a|cc:n/a|ff:custom",
  "The horizontal blue streak from an oval front element. Reads as cinema lens, expensively.",
  "Vertical video. The streak runs out of frame instantly.",
  ax({"length": 6})),

 ("God Rays", "godrays", {}, 4,
  "pr:third party|ae:CC Light Rays|dvr:Fusion|fcp:n/a|cc:Light Curtain|ff:custom",
  "Volumetric shafts from a bright point. Atmosphere made visible.",
  "Clean interiors with no haze. There is nothing for the light to catch on.",
  ax({"length": 6, "origin": 9})),

 ("Sparkle", "sparkle", {}, 4,
  "pr:third party|ae:CC Star Burst / Particular|dvr:Fusion particles|fcp:n/a|cc:Sparkle Grain|ff:overlay",
  "Small specular twinkles on highlights. Jewellery, water, celebration.",
  "Anything serious.",
  ax({"density": 6, "size": 5})),

 ("Star Filter", "starfilt", {}, 4,
  "pr:third party|ae:CC Star Burst|dvr:Fusion|fcp:n/a|cc:n/a|ff:custom",
  "Four or six point streaks from each highlight, as a physical cross-screen filter produces.",
  "Where highlights are everywhere. It turns to noise.",
  ax({"points": 4, "length": 5})),

 ("Diffusion Filter", "diffuse", {}, 2,
  "pr:Glow low + contrast down|ae:Glow + Levels|dvr:Soften|fcp:n/a|cc:n/a|ff:custom",
  "A Pro-Mist style haze. Halves the contrast in the highlights and softens skin without blurring detail.",
  "Nothing. It is the safest beauty tool in the list.",
  ax({"strength": 6})),

 ("Neon Glow", "neon", {}, 4,
  "pr:third party|ae:Glow + Find Edges|dvr:Fusion|fcp:n/a|cc:Arcane Neon|ff:custom",
  "Edges lifted and lit as if drawn in neon tube. CapCut's Arcane Neon is edge detect plus a two-colour glow.",
  "Faces held on screen. It reads as a mask.",
  ax({"colour": 8, "width": 5})),

 ("Rim Light", "rimlight", {}, 2,
  "pr:Mask + glow on the edge|ae:Roto + glow|dvr:Magic Mask + glow|fcp:n/a|cc:n/a|ff:external matte",
  "A hot edge along the subject's silhouette, separating them from the background. The single most useful cheat for a flat shoot.",
  "Without a clean matte.",
  ax({"colour": 8, "width": 5})),

 ("Torchlight Flicker", "torchflick", {}, 4,
  "pr:Opacity/exposure wiggle|ae:wiggle on Exposure|dvr:Keyframed gain|fcp:n/a|cc:Torchlight Flicker|ff:custom",
  "Irregular exposure pulses, as if lit by fire or a failing bulb.",
  "Long stretches. Two seconds is a mood, ten is a headache.",
  ax({"rate": 6, "depth": 5})),

 ("Shutter Flash", "shutterflash", {}, 4,
  "pr:White frames, 2f|ae:Solid + opacity|dvr:n/a|fcp:n/a|cc:Shutter Flash|ff:custom",
  "A press-camera flash burst with a dark frame either side. Reads as being photographed.",
  "Photosensitive audiences and slow content.",
  ax({"count": 5, "spacing": 5})),
]),

# ─────────────────────────────────────────────────────────────────────
("Film & Analog Texture", "Damage as decoration. All of it is a claim that the footage passed through a physical machine. The good versions are almost invisible; the bad ones are a costume.", [

 ("Film Grain", "grain", {}, 2,
  "pr:Noise|ae:Add Grain / Noise|dvr:Film Grain|fcp:Film Grain|cc:n/a|ff:noise=alls=8",
  "Fine random texture over the whole frame. Hides banding, unifies mismatched sources, and makes digital sit down.",
  "Nothing, if kept under about 6%. It is the most useful item in this family.",
  ax({"size": 6, "amount": 8})),

 ("Heavy Grain", "grain", {"--gsize": "2.4", "--gamt": ".38"}, 4,
  "pr:Noise, high|ae:Add Grain|dvr:Film Grain|fcp:n/a|cc:Vintage Noise|ff:noise=alls=26",
  "Coarse, obvious grain. Pushed film, low light, sixteen millimetre.",
  "Small screens. It will not survive Instagram's compression, it will fight it.",
  ax({"size": 6, "amount": 8})),

 ("Dust & Scratches", "dust", {}, 3,
  "pr:Overlay clip|ae:Overlay + blend|dvr:Overlay|fcp:n/a|cc:Noise Dust|ff:blend=screen",
  "White specks and vertical hairs. Print damage rather than emulsion damage.",
  "Clean modern footage with no other period cue. It reads as dirt on the lens.",
  ax({"density": 6})),

 ("Vertical Scratches", "scratch", {}, 3,
  "pr:Overlay clip|ae:Generate + jitter|dvr:n/a|fcp:n/a|cc:Grunge Marks|ff:overlay",
  "Thin bright lines running the height of frame, jittering frame to frame.",
  "Anywhere the lines cross a face and read as a rendering fault.",
  ax({"count": 5, "jitter": 5})),

 ("Vignette", "vignette", {}, 1,
  "pr:Lumetri > Vignette|ae:Mask + feather|dvr:Power window|fcp:Vignette|cc:Vignette|ff:vignette",
  "Corners darkened. Every lens does it. A little frames the subject; a lot looks like a phone app.",
  "Beyond about 30%. Past that it is a costume.",
  ax({"amount": 8, "feather": 6})),

 ("Damaged Vignette", "vignette", {"--vamt": ".7", "--vrough": "1"}, 4,
  "pr:Vignette + noise mask|ae:Mask + Turbulent Displace|dvr:n/a|fcp:n/a|cc:Damaged Vignette|ff:custom",
  "An irregular, burnt-looking edge rather than a clean oval. Reads as physical damage.",
  "Formal work of any kind.",
  ax({"amount": 6, "roughness": 5})),

 ("Gate Weave", "gateweave", {}, 1,
  "pr:Position wiggle, sub-pixel|ae:wiggle(2,2)|dvr:Camera shake, tiny|fcp:n/a|cc:n/a|ff:custom",
  "A drift of one or two pixels, slowly, because the film never sat perfectly still. The most under-used film cue there is.",
  "Nothing. Add it to every film-look grade.",
  ax({"amount": 5, "rate": 4})),

 ("Projector Flicker", "flicker", {}, 3,
  "pr:Opacity flicker|ae:Flicker expression|dvr:n/a|fcp:n/a|cc:n/a|ff:custom",
  "Exposure pulsing at a few cycles per second. A shutter running slightly out of sync.",
  "Long durations, and any photosensitive context.",
  ax({"rate": 6, "depth": 5})),

 ("8mm", "eightmm", {}, 4,
  "pr:Grain + gate + vignette + grade|ae:stack|dvr:stack|fcp:n/a|cc:Old Footage|ff:filter chain",
  "The full home-movie stack: heavy grain, weave, warm faded grade, soft corners, slightly wrong frame rate.",
  "Anything claiming to be current. It is a time stamp.",
  ax({"strength": 6})),

 ("Super 8", "supereight", {}, 4,
  "pr:as 8mm, warmer|ae:stack|dvr:stack|fcp:n/a|cc:Fuzzy Memory|ff:filter chain",
  "8mm with a warmer, softer grade and a slight frame jitter. Nostalgia at its most literal.",
  "The same places 8mm fails.",
  ax({"strength": 6})),

 ("16mm", "sixteenmm", {}, 3,
  "pr:Moderate grain + halation|ae:stack|dvr:stack|fcp:n/a|cc:n/a|ff:filter chain",
  "Finer than 8mm, still clearly film. Documentary and indie drama.",
  "Where the client asked for clean.",
  ax({"strength": 6})),

 ("VHS", "vhs", {}, 4,
  "pr:third party|ae:stack: chroma smear + scanlines|dvr:Fusion|fcp:n/a|cc:Old Film|ff:filter chain",
  "Chroma bleeding sideways, tracking noise, soft luma, 4:3 energy. Tape, not film.",
  "Anything post-2005 without an explicit period joke.",
  ax({"strength": 6, "tracking": 5})),

 ("Camcorder", "camcorder", {}, 4,
  "pr:Overlay UI + grade|ae:stack + text|dvr:stack|fcp:n/a|cc:Recording|ff:overlay",
  "Timecode, REC dot, battery icon, interlaced feel. A found-footage frame.",
  "Where the UI overlay covers the subject.",
  ax({"ui": 6})),

 ("Found Footage", "foundfootage", {}, 4,
  "pr:stack|ae:stack|dvr:stack|fcp:n/a|cc:Found Footage|ff:filter chain",
  "Heavy compression, dropped frames, colour shift, damage. Something recovered rather than shot.",
  "Content that needs to feel authoritative.",
  ax({"strength": 6})),

 ("Film Border", "filmborder", {}, 3,
  "pr:Overlay PNG|ae:Overlay|dvr:Overlay|fcp:n/a|cc:n/a|ff:overlay",
  "Sprocket holes and frame edge visible around the picture. A frame within the frame.",
  "9:16, where the border eats the safe zone.",
  ax({"style": 6})),

 ("Print Emulation", "printem", {}, 2,
  "pr:Print LUT|ae:Lumetri LUT|dvr:Film Look Creator|fcp:n/a|cc:n/a|ff:lut3d",
  "A LUT built from a real film stock and print process. Shoulder, toe, and cross-talk that curves cannot reproduce by hand.",
  "On top of another LUT. One transform only.",
  ax({"stock": 20})),
]),

# ─────────────────────────────────────────────────────────────────────
("Glitch & Digital Damage", "The image admits it is data. This family aged fastest of any in the list, so restraint is the only thing that keeps it alive.", [

 ("RGB Split", "rgbsplit", {}, 3,
  "pr:third party|ae:Channel offsets / Shift Channels|dvr:Fusion channel boolean|fcp:n/a|cc:Glitch|ff:custom split/merge",
  "The three colour channels offset from each other. One or two pixels reads as lens chromatic aberration; twenty reads as digital failure.",
  "Held for long. It is a spike, not a grade.",
  ax({"distance": 8, "angle": 8})),

 ("Chromatic Aberration", "rgbsplit", {"--split": "1.4px"}, 1,
  "pr:Lens distortion|ae:Optics Compensation + channel offset|dvr:Chromatic adaptation|fcp:n/a|cc:n/a|ff:custom",
  "The same operation as RGB Split, but at the edges only and at a fraction of a pixel, which is what real glass does.",
  "Nothing. This is the tasteful sibling.",
  ax({"amount": 5})),

 ("Scanlines", "scanlines", {}, 3,
  "pr:Overlay pattern|ae:Generate lines|dvr:Fusion|fcp:n/a|cc:n/a|ff:overlay pattern",
  "Horizontal dark lines across the frame. CRT, surveillance, terminal.",
  "High-detail footage. The lines destroy it.",
  ax({"spacing": 6, "opacity": 5})),

 ("CRT", "crt", {}, 4,
  "pr:stack|ae:stack: scanlines + curve + glow|dvr:Fusion|fcp:n/a|cc:n/a|ff:filter chain",
  "Scanlines, barrel curvature, phosphor glow and a slight colour fringe. A monitor, not a picture.",
  "9:16. CRTs were never this shape.",
  ax({"curve": 5, "glow": 5})),

 ("Bad Signal", "badsignal", {}, 5,
  "pr:third party|ae:Noise + displacement|dvr:Fusion|fcp:n/a|cc:n/a|ff:noise + custom",
  "Rolling interference, dropouts, static bursts. Broadcast under stress.",
  "For more than a second at a time.",
  ax({"severity": 6})),

 ("Digital Tear", "tearfx", {}, 5,
  "pr:third party|ae:Slice offsets|dvr:Fusion|fcp:n/a|cc:Slash Reveal|ff:custom",
  "Horizontal bands slide out of alignment. A frame buffer failing.",
  "Text. It becomes unreadable, which is sometimes the point.",
  ax({"slices": 6, "amount": 6})),

 ("Blocky Corruption", "blocky", {}, 5,
  "pr:Mosaic, keyed|ae:Mosaic + masks|dvr:Fusion|fcp:n/a|cc:n/a|ff:low bitrate encode",
  "Macroblocks freeze and smear as if the codec gave up. The authentic version is made by damaging the file, not by an effect.",
  "Client deliverables. Somebody will file a bug.",
  ax({"size": 6, "amount": 5})),

 ("Datamosh", "datamoshfx", {}, 5,
  "pr:external|ae:Pixel Motion Blur (approximation)|dvr:n/a|fcp:n/a|cc:n/a|ff:remove I-frames",
  "Motion from one scene painted onto the colours of another. Genuine datamosh means deleting keyframes from the encoded file.",
  "Any workflow that re-encodes afterwards. It will be destroyed.",
  ax({"length": 5})),

 ("Pixel Sort", "pixelsortfx", {}, 5,
  "pr:external|ae:third party|dvr:n/a|fcp:n/a|cc:n/a|ff:external",
  "Pixels reordered along rows or columns by luminance. Melts the frame into ribbons.",
  "Faces you need recognised.",
  ax({"threshold": 6, "direction": 4})),

 ("Hologram", "hologram", {}, 4,
  "pr:stack|ae:scanlines + glow + chroma|dvr:Fusion|fcp:n/a|cc:Livestream 3D|ff:filter chain",
  "Scanlines, cyan tint, edge glow, slight transparency. Projected rather than displayed.",
  "Where the subject needs weight and presence.",
  ax({"colour": 5, "flicker": 5})),

 ("Shade Glitch", "shadeglitch", {}, 4,
  "pr:third party|ae:Posterize + channel offset|dvr:Fusion|fcp:n/a|cc:Shade Glitch|ff:custom",
  "Tonal bands break apart and shift independently. CapCut's Shade Glitch is posterise plus per-band displacement.",
  "Gradients and skies. It shreds them.",
  ax({"bands": 6, "amount": 5})),

 ("Interlace", "interlace", {}, 3,
  "pr:Field rendering|ae:Interpret footage as interlaced|dvr:n/a|fcp:n/a|cc:n/a|ff:tinterlace",
  "Alternate lines from alternate moments. Broadcast video, combed on fast motion.",
  "Anything that will be viewed on a phone. It just looks broken.",
  ax({"strength": 4})),

 ("Screen Tear", "screentear", {}, 4,
  "pr:third party|ae:Two offset copies|dvr:Fusion|fcp:n/a|cc:n/a|ff:custom",
  "One horizontal seam where the top of the frame is a different moment from the bottom. A dropped vsync.",
  "Where the seam lands on the subject's eyes.",
  ax({"position": 6})),

 ("Static Burst", "static", {}, 5,
  "pr:Noise, 100%|ae:Noise|dvr:Noise|fcp:n/a|cc:n/a|ff:noise=alls=100",
  "Full-frame snow for two to four frames. A hard reset between ideas.",
  "Without an audio hit underneath. Silent static reads as an export failure.",
  ax({"length": 4})),
]),

# ─────────────────────────────────────────────────────────────────────
("Distort & Warp", "Geometry stops being trustworthy. Physically motivated distortion looks like a lens; unmotivated distortion looks like a plugin.", [

 ("Wave Warp", "wavefx", {}, 4,
  "pr:Wave Warp|ae:Wave Warp|dvr:Fusion|fcp:n/a|cc:n/a|ff:custom",
  "Travelling sine waves. Water, heat, unreality.",
  "Straight lines you need to stay straight.",
  ax({"amplitude": 6, "frequency": 6, "direction": 4})),

 ("Ripple", "ripplefx", {}, 4,
  "pr:Ripple|ae:CC Ripple Pulse|dvr:Fusion|fcp:Ripple|cc:n/a|ff:custom",
  "Rings expanding from a point. An impact made visible.",
  "Without a moment for the ripple to originate from.",
  ax({"origin": 9, "speed": 5})),

 ("Bulge", "bulgefx", {}, 4,
  "pr:Spherize|ae:Bulge|dvr:Fusion|fcp:n/a|cc:n/a|ff:lenscorrection",
  "A lens pushed into the frame. Comic emphasis, or a fisheye punch.",
  "Faces, unless the joke is the face.",
  ax({"amount": 6, "radius": 6, "origin": 9})),

 ("Fisheye", "fisheyefx", {}, 3,
  "pr:Lens Distortion|ae:Optics Compensation|dvr:Lens distortion|fcp:n/a|cc:n/a|ff:lenscorrection=k1=.3",
  "Barrel distortion across the whole frame. Action camera, skate, wide interior.",
  "Interviews. It makes noses enormous.",
  ax({"amount": 6})),

 ("Mirror", "mirror", {}, 4,
  "pr:Mirror|ae:Mirror|dvr:Fusion|fcp:Mirror|cc:n/a|ff:hflip + overlay",
  "One half of the frame reflected onto the other. Symmetry that was never there.",
  "Where the mirror line bisects a face into something uncanny.",
  ax({"axis": 4, "position": 6})),

 ("Kaleidoscope", "kaleidofx", {}, 5,
  "pr:Mirror stacked|ae:CC Kaleida|dvr:Fusion|fcp:n/a|cc:n/a|ff:custom",
  "Radial mirroring into a mandala. Music video, meditation, chaos.",
  "Narrative. It removes all spatial sense.",
  ax({"segments": 6, "rotation": 6})),

 ("Twirl", "twirlfx", {}, 5,
  "pr:Twirl|ae:Twirl|dvr:Fusion vortex|fcp:n/a|cc:n/a|ff:custom",
  "The frame rotates progressively more toward its centre.",
  "Almost everywhere. It is a very dated move.",
  ax({"angle": 6, "radius": 5})),

 ("Heat Haze", "heathaze", {}, 3,
  "pr:third party|ae:Turbulent Displace, low|dvr:Fusion|fcp:n/a|cc:Heat Print|ff:custom",
  "Small, slow, organic displacement. Hot air over a road. CapCut's Heat Print is this with an orange grade.",
  "Nothing, at low amounts. This is one of the good ones.",
  ax({"amount": 6, "speed": 5})),

 ("Liquify", "liquify", {}, 4,
  "pr:third party|ae:Liquify|dvr:Fusion|fcp:n/a|cc:n/a|ff:not practical",
  "Hand-painted local distortion. Fixing a bulge, or making one.",
  "Anything that must survive a legal review.",
  ax({"amount": 6})),

 ("Displacement Map", "dispmap", {}, 4,
  "pr:Displacement Map|ae:Displacement Map|dvr:Fusion displace|fcp:n/a|cc:n/a|ff:displace",
  "Another image drives where each pixel moves. The engine underneath warp, water, glass and most liquid transitions.",
  "Without understanding the source map. Results are unpredictable.",
  ax({"map": 20, "amount": 6})),

 ("Corner Pin", "cornerpin", {}, 2,
  "pr:Corner Pin|ae:Corner Pin|dvr:Fusion corner positioner|fcp:n/a|cc:n/a|ff:perspective",
  "Four corners moved independently. How you put a picture on a screen inside a shot.",
  "Without tracking data on a moving shot.",
  ax({"tracking": 3})),

 ("Polar Coordinates", "polar", {}, 5,
  "pr:n/a|ae:Polar Coordinates|dvr:Fusion coordinate space|fcp:n/a|cc:n/a|ff:custom",
  "Rectangular space bent into a circle. Tiny-planet shots, and abstract type work.",
  "Anything representational.",
  ax({"amount": 5})),
]),

# ─────────────────────────────────────────────────────────────────────
("Stylize", "The image stops pretending to be a photograph. Every one of these is a translation into a different medium.", [

 ("Halftone", "halftone", {}, 4,
  "pr:third party|ae:Color Halftone|dvr:Fusion|fcp:n/a|cc:Gritty Halftone|ff:custom",
  "Continuous tone rebuilt as dots of varying size. Newsprint, screenprint, comic.",
  "Small screens. The dot pattern will alias into moiré.",
  ax({"size": 6, "angle": 6})),

 ("Pixelate", "pixelate", {}, 3,
  "pr:Mosaic|ae:Mosaic|dvr:Pixelize|fcp:Censor|cc:Mosaic|ff:pixelize",
  "Square blocks of averaged colour. Censorship, low-fi, retro gaming.",
  "As censorship at low block counts. Pixelation is reversible; a solid box is not.",
  ax({"size": 8})),

 ("Mosaic Tiles", "mosaic", {}, 4,
  "pr:third party|ae:Mosaic + edges|dvr:Fusion|fcp:n/a|cc:n/a|ff:custom",
  "Pixelation with visible grout between the tiles. Reads as craft rather than as failure.",
  "Fine detail.",
  ax({"size": 6, "gap": 4})),

 ("Edge Detect", "edges", {}, 5,
  "pr:Find Edges|ae:Find Edges|dvr:Fusion|fcp:n/a|cc:n/a|ff:edgedetect",
  "Only the boundaries survive. Blueprint, x-ray, scanner.",
  "Where you need faces recognisable.",
  ax({"threshold": 6, "invert": 2})),

 ("Cartoon", "cartoon", {}, 4,
  "pr:third party|ae:Cartoon|dvr:Fusion|fcp:Comic|cc:n/a|ff:custom",
  "Flat colour regions with drawn outlines. Cel animation from live action.",
  "Fast motion. The outlines will boil.",
  ax({"levels": 5, "edge": 5})),

 ("Manga / Comic", "manga", {}, 4,
  "pr:third party|ae:Cartoon + halftone + speed lines|dvr:Fusion|fcp:n/a|cc:Action Manga|ff:filter chain",
  "High contrast monochrome, screentone dots, radial speed lines. CapCut's Action Manga is exactly this stack.",
  "Anything requiring subtlety.",
  ax({"lines": 5, "tone": 5})),

 ("Sketch", "sketch", {}, 4,
  "pr:third party|ae:Find Edges + Levels|dvr:Fusion|fcp:n/a|cc:n/a|ff:custom",
  "Pencil lines on paper. Works best on high-contrast subjects against clean backgrounds.",
  "Busy frames. It becomes scribble.",
  ax({"weight": 5})),

 ("Oil Paint", "oilpaint", {}, 4,
  "pr:third party|ae:third party|dvr:Fusion|fcp:n/a|cc:n/a|ff:not practical",
  "Brush-stroke clustering of colour. Slow to render and rarely worth it in motion.",
  "Motion. It crawls between frames.",
  ax({"brush": 5})),

 ("ASCII", "ascii", {}, 5,
  "pr:n/a|ae:third party|dvr:n/a|fcp:n/a|cc:n/a|ff:external",
  "The frame rebuilt from text characters. Terminal, hacker, deliberately anti-visual.",
  "Anywhere you want the image to be looked at rather than read.",
  ax({"density": 5})),

 ("Dither", "dither", {}, 4,
  "pr:n/a|ae:third party|dvr:n/a|fcp:n/a|cc:n/a|ff:paletteuse=dither",
  "Two-tone with a patterned error diffusion. Game Boy, early Mac, e-ink.",
  "Anything shown large.",
  ax({"pattern": 5})),

 ("Emboss", "emboss", {}, 5,
  "pr:Emboss|ae:Emboss|dvr:n/a|fcp:n/a|cc:n/a|ff:convolution",
  "The frame as grey relief. Almost never useful on its own; occasionally useful as a matte.",
  "As a final look.",
  ax({"depth": 4})),

 ("Risograph", "riso", {}, 4,
  "pr:stack|ae:Posterize + duotone + grain + misregistration|dvr:Fusion|fcp:n/a|cc:n/a|ff:filter chain",
  "Two or three spot colours, slightly misregistered, on textured paper. Currently the most fashionable print look.",
  "Where colour accuracy matters.",
  ax({"colours": 5, "offset": 4})),
]),

# ─────────────────────────────────────────────────────────────────────
("Time & Motion", "The rate at which frames arrive is itself an effect, and it is the one the audience feels rather than sees.", [

 ("Freeze Frame", "freeze", {}, 2,
  "pr:Frame Hold|ae:Freeze Frame|dvr:Freeze|fcp:Hold|cc:Freeze|ff:select + loop",
  "One frame held. A full stop, a name card moment, or a place to put text.",
  "On a motion-blurred frame. Step until you find a sharp one.",
  ax({"length": 8})),

 ("Freeze with Cutout", "freezecut", {}, 3,
  "pr:Frame Hold + roto|ae:Freeze + Roto Brush|dvr:Freeze + Magic Mask|fcp:n/a|cc:Fault Freeze|ff:external matte",
  "The subject freezes and lifts out of a still while the world keeps moving behind, or the reverse.",
  "Without a clean matte.",
  ax({"length": 6})),

 ("Speed Ramp", "speedrampfx", {}, 3,
  "pr:Time Remapping|ae:Time Remap|dvr:Retime curve|fcp:Speed|cc:Speed curve|ff:setpts",
  "Speed changing over time with eased handles. The single most identifiable technique in modern short-form.",
  "Below 60fps source. The slow section will stutter.",
  ax({"curve": 8, "ratio": 6})),

 ("Slow Motion", "slowmo", {}, 2,
  "pr:Rate Stretch|ae:Time Stretch|dvr:Retime|fcp:Retime|cc:Slow|ff:setpts=2*PTS",
  "Time stretched. Adds weight and grace to physical movement.",
  "Speech, unless the distortion is deliberate.",
  ax({"factor": 8})),

 ("Time Echo", "echo", {}, 4,
  "pr:third party|ae:Echo|dvr:Fusion|fcp:n/a|cc:n/a|ff:tmix",
  "Earlier frames persist as ghosts behind the current one. Motion becomes a visible trail.",
  "Anything that has to be read.",
  ax({"count": 6, "decay": 5})),

 ("Ghost Trail", "ghost", {}, 4,
  "pr:Opacity-stacked duplicates|ae:Echo, low opacity|dvr:Fusion|fcp:n/a|cc:n/a|ff:tmix",
  "A soft smear following a moving subject. Dream, speed, hallucination.",
  "Static shots. Nothing trails.",
  ax({"length": 6})),

 ("Strobe", "strobe", {}, 4,
  "pr:Posterize Time equivalent|ae:Posterize Time|dvr:n/a|fcp:n/a|cc:n/a|ff:fps=8",
  "Frame rate reduced to a handful per second. Dance floor, panic, machinery.",
  "Any photosensitive context, and any long duration.",
  ax({"rate": 6})),

 ("Stutter", "stutterfx", {}, 3,
  "pr:Duplicate 2-3 frames|ae:Time Remap steps|dvr:Frame hold|fcp:n/a|cc:Randomized Cuts|ff:custom",
  "Short repeats on the beat. Rhythm you can see. Cheap and extremely effective.",
  "Over dialogue.",
  ax({"repeats": 5, "spacing": 5})),

 ("Reverse", "reverse", {}, 3,
  "pr:Speed > Reverse|ae:Time Reverse|dvr:Reverse|fcp:Reverse|cc:Reverse|ff:reverse",
  "Time backwards. Best on actions with an obvious forward direction so the reversal reads.",
  "Speech and anything with legible text.",
  ax({"length": 5})),

 ("Optical Flow Retime", "optflow", {}, 2,
  "pr:Optical Flow interpolation|ae:Pixel Motion|dvr:Optical Flow|fcp:Optical Flow|cc:Smooth|ff:minterpolate",
  "New frames invented between real ones so extreme slow motion stays smooth.",
  "Crossing motion, fine detail, or anything where an artefact would be noticed.",
  ax({"quality": 4})),

 ("Time Displacement", "timedisp", {}, 5,
  "pr:n/a|ae:Time Displacement|dvr:Fusion|fcp:n/a|cc:n/a|ff:not practical",
  "Different parts of the frame show different moments, driven by a luminance map. Slit-scan.",
  "Anything with a deadline.",
  ax({"amount": 5})),
]),

# ─────────────────────────────────────────────────────────────────────
("Camera & Movement", "Motion added after the fact. The test is always whether it looks like a camera operator or like a keyframe.", [

 ("Handheld Shake", "shake", {}, 2,
  "pr:Transform + wiggle|ae:wiggle(3,8) on Position|dvr:Camera Shake|fcp:n/a|cc:Camera Movement|ff:custom",
  "Small, irregular, continuous movement. Turns a locked-off shot into a held one.",
  "On top of already handheld footage.",
  ax({"amount": 6, "frequency": 6})),

 ("Impact Shake", "impact", {}, 4,
  "pr:Position keys, decaying|ae:Expression with decay|dvr:Camera shake keyed|fcp:n/a|cc:Spin & Shake|ff:custom",
  "A single violent hit that settles over ten frames. The exclamation mark of motion design.",
  "Without a sound to land on.",
  ax({"amount": 6, "decay": 5})),

 ("Zoom Punch", "punch", {}, 4,
  "pr:Scale keys, 2 frames|ae:Scale hold keys|dvr:Dynamic zoom|fcp:n/a|cc:Inch Forward|ff:zoompan",
  "A fast scale step in and back. Emphasis on a word, a face, a number.",
  "More than a few times per minute.",
  ax({"amount": 6, "hold": 4})),

 ("Push In", "pushin", {}, 1,
  "pr:Scale keys, slow|ae:Scale, linear|dvr:Dynamic Zoom|fcp:Ken Burns|cc:n/a|ff:zoompan",
  "A slow scale up across the whole shot. Adds pressure without the viewer noticing. Use everywhere.",
  "Beyond about 12%. Past that the softness shows.",
  ax({"amount": 6, "duration": 6})),

 ("Pull Out", "pullout", {}, 1,
  "pr:Scale keys, reverse|ae:Scale|dvr:Dynamic Zoom|fcp:Ken Burns|cc:Back Off|ff:zoompan",
  "The slow reveal of context. Reads as an answer arriving.",
  "Where the wider frame contains something you did not want seen.",
  ax({"amount": 6, "duration": 6})),

 ("Ken Burns", "kenburns", {}, 1,
  "pr:Scale + Position keys|ae:Scale + Position|dvr:Dynamic Zoom|fcp:Ken Burns|cc:n/a|ff:zoompan",
  "Scale and drift together across a still. The reason stills can live in a video at all.",
  "Without upscaled source. You will run out of pixels.",
  ax({"direction": 8, "amount": 6})),

 ("Parallax 2.5D", "parallax", {}, 3,
  "pr:Nested layers|ae:Separated layers + camera|dvr:Fusion 3D|fcp:n/a|cc:3D Zoom|ff:not practical",
  "A still cut into depth planes that move at different rates. Fake dimensionality that reads as real.",
  "Images without clean depth separation.",
  ax({"planes": 5, "depth": 6})),

 ("Dolly Zoom", "dollyzoomfx", {}, 4,
  "pr:Scale + perspective|ae:Camera Z + zoom|dvr:Fusion|fcp:n/a|cc:n/a|ff:not practical",
  "Background scale changes while the subject holds. Dread, realisation, vertigo.",
  "Without a stable foreground subject.",
  ax({"amount": 5})),

 ("Whip Pan (in-shot)", "whipfx", {}, 4,
  "pr:Position + directional blur|ae:Position + Directional Blur|dvr:Fusion|fcp:n/a|cc:n/a|ff:custom",
  "A fast swing within one shot, used to move attention rather than to cut.",
  "Where there is nothing at the end of the swing.",
  ax({"distance": 6, "blur": 6})),

 ("Roll", "rollfx", {}, 4,
  "pr:Rotation keys|ae:Rotation|dvr:Fusion transform|fcp:n/a|cc:n/a|ff:rotate",
  "The horizon tilts and returns. Instability, energy, or a joke.",
  "Interviews and anything with on-screen text.",
  ax({"angle": 6})),

 ("Gimbal Float", "gimbal", {}, 1,
  "pr:Slow position drift|ae:wiggle(0.4,10)|dvr:n/a|fcp:n/a|cc:n/a|ff:custom",
  "Very slow, very smooth drift. A stabilised camera breathing rather than a locked-off one.",
  "Nothing. It is the quiet upgrade over a static frame.",
  ax({"amount": 5})),

 ("Wiggle Flicker", "wiggleflick", {}, 4,
  "pr:Position + opacity wiggle|ae:wiggle on both|dvr:n/a|fcp:n/a|cc:Wiggle Flicker|ff:custom",
  "Position jitter combined with exposure jitter. Nervous, unstable, deliberately cheap.",
  "Anything premium.",
  ax({"amount": 6, "rate": 5})),
]),

# ─────────────────────────────────────────────────────────────────────
("Overlay & Particle", "Something between the lens and the scene. Cheap to buy, cheap to abuse, and the fastest way to make a flat frame feel like it has air in it.", [

 ("Bokeh Overlay", "bokeh", {}, 3,
  "pr:Overlay clip, Screen|ae:Footage + Add|dvr:Overlay|fcp:n/a|cc:Light Bokeh|ff:blend=screen",
  "Out-of-focus light discs drifting across frame. Depth and warmth without touching the footage.",
  "Where the discs sit over a face.",
  ax({"density": 6, "size": 5})),

 ("Dust Motes", "motes", {}, 2,
  "pr:Overlay clip|ae:Particular|dvr:Fusion particles|fcp:n/a|cc:n/a|ff:blend=screen",
  "Fine specks drifting in a light shaft. Almost invisible, and it makes a room feel like a real room.",
  "Nothing. This is the subtle one.",
  ax({"density": 6})),

 ("Rain", "rain", {}, 4,
  "pr:Overlay clip|ae:CC Rainfall|dvr:Fusion particles|fcp:n/a|cc:n/a|ff:overlay",
  "Falling streaks. Only convincing if the footage was already wet or overcast.",
  "Sunlit exteriors. Nobody will believe it.",
  ax({"density": 6, "angle": 5})),

 ("Snow", "snow", {}, 4,
  "pr:Overlay clip|ae:CC Snowfall|dvr:Fusion particles|fcp:n/a|cc:n/a|ff:overlay",
  "Drifting flakes with depth variation. Same believability problem as rain.",
  "Warm-graded footage.",
  ax({"density": 6, "size": 5})),

 ("Smoke / Haze", "smoke", {}, 3,
  "pr:Overlay clip, Screen|ae:Fractal Noise|dvr:Fusion|fcp:n/a|cc:Thick Smoke|ff:blend=screen",
  "Atmosphere in the air. Separates planes, catches light, and makes any room look bigger.",
  "Where it obscures the subject rather than surrounding them.",
  ax({"density": 6, "speed": 5})),

 ("Fire / Embers", "embers", {}, 4,
  "pr:Overlay clip|ae:Particular|dvr:Fusion particles|fcp:n/a|cc:n/a|ff:blend=screen",
  "Rising sparks. Warm, dangerous, and almost always too much.",
  "Without a warm light source already in the frame.",
  ax({"density": 6})),

 ("Confetti", "confetti", {}, 4,
  "pr:Overlay clip|ae:Particular|dvr:Fusion|fcp:n/a|cc:n/a|ff:overlay",
  "Celebration made literal. Reveals, launches, wins.",
  "Anything sombre.",
  ax({"density": 6, "colour": 8})),

 ("Paper Texture", "paper", {}, 2,
  "pr:Overlay, Multiply|ae:Overlay + blend|dvr:Overlay|fcp:n/a|cc:n/a|ff:blend=multiply",
  "Fibre and tooth over the whole frame. Makes digital design feel printed.",
  "Where the texture reads as compression noise.",
  ax({"strength": 6, "stock": 8})),

 ("Lens Dirt", "lensdirt", {}, 2,
  "pr:Overlay, Screen, low|ae:Overlay + Add|dvr:Overlay|fcp:n/a|cc:n/a|ff:blend=screen",
  "Smudges and specks on the front element, visible only when a bright light hits them. A real-lens cue almost nobody adds.",
  "At high opacity. It should only appear in the flares.",
  ax({"amount": 5})),

 ("Prism Overlay", "prismfx", {}, 4,
  "pr:Overlay + blend|ae:Overlay|dvr:Fusion|fcp:n/a|cc:n/a|ff:blend=screen",
  "Refracted rainbow bands across one part of frame, as a prism held to the lens produces.",
  "The whole frame. It works as an edge accent only.",
  ax({"position": 6, "width": 5})),

 ("Sunset Imprint", "sunsetimp", {}, 3,
  "pr:Gradient overlay|ae:Ramp + blend|dvr:Fusion|fcp:n/a|cc:Sunset Imprints|ff:blend",
  "A warm gradient wash weighted to one edge, as if the sun is just out of frame.",
  "Cool grades, and any scene set indoors at night.",
  ax({"colour": 8, "position": 6})),
]),

# ─────────────────────────────────────────────────────────────────────
("Mask, Key & Layout", "Deciding what is in the frame at all. This is where compositing starts, and where the Type 1 house format lives.", [

 ("Chroma Key", "chroma", {}, 2,
  "pr:Ultra Key|ae:Keylight|dvr:3D Keyer|fcp:Keyer|cc:Chroma key|ff:colorkey / chromakey",
  "Green or blue removed to alpha. Still the cleanest matte if the screen was lit properly.",
  "Badly lit screens. No keyer saves an uneven green.",
  ax({"tolerance": 6, "spill": 5})),

 ("AI Matte / Roto", "aimatte", {}, 2,
  "pr:Auto Reframe / third party|ae:Roto Brush 2|dvr:Magic Mask|fcp:n/a|cc:Auto cutout|ff:external",
  "The subject separated from the background without a green screen. What makes the Type 1 format possible on location.",
  "Fine hair and motion blur. Check every frame at the edges.",
  ax({"quality": 4, "feather": 5})),

 ("Luma Key", "lumakey", {}, 3,
  "pr:Luma Key|ae:Extract|dvr:Luma keyer|fcp:n/a|cc:n/a|ff:lumakey",
  "Brightness becomes transparency. How you drop black off a stock light leak or an overlay.",
  "Footage where the subject shares the key's brightness.",
  ax({"threshold": 6})),

 ("Split Screen", "splitscreen", {}, 3,
  "pr:Crop + position|ae:Masks|dvr:Fusion|fcp:n/a|cc:Split|ff:hstack / vstack",
  "Two or more shots sharing the frame. Comparison, simultaneity, conversation.",
  "9:16 horizontally. Stack vertically instead.",
  ax({"panels": 5, "axis": 2})),

 ("Picture in Picture", "pip", {}, 2,
  "pr:Scale + position|ae:Scale + position|dvr:Fusion|fcp:n/a|cc:PIP|ff:overlay",
  "A small frame inside the main one. Reaction, screen capture, commentary.",
  "Where the inset covers the main subject.",
  ax({"position": 9, "size": 6})),

 ("Blurred Background Fill", "bgfill", {}, 2,
  "pr:Duplicate, scale, blur|ae:Duplicate + blur|dvr:Fusion|fcp:n/a|cc:BG Copy|ff:split + gblur + overlay",
  "A blown-up blurred copy of the shot fills the empty space when landscape footage goes into a vertical frame. Better than black bars, worse than a real crop.",
  "When a real 9:16 crop was possible. It is a compromise, not a look.",
  ax({"blur": 6, "scale": 5})),

 ("Frame in Frame", "frameinframe", {}, 3,
  "pr:Scale + border|ae:Scale + stroke|dvr:Fusion|fcp:n/a|cc:3D IG Post|ff:pad + overlay",
  "The shot inset with a visible border, often styled as a social post or a screen.",
  "Where the border eats the safe zone in 9:16.",
  ax({"style": 8, "size": 5})),

 ("Spotlight Mask", "spotlight", {}, 3,
  "pr:Mask + exposure|ae:Mask + Levels|dvr:Power window|fcp:n/a|cc:n/a|ff:custom",
  "Everything outside a shape is darkened. A finger pointing, without a finger.",
  "Where the shape moves and the tracking is not solid.",
  ax({"shape": 5, "falloff": 5})),

 ("Mirror Split", "mirrorsplit", {}, 4,
  "pr:Mirror|ae:Mirror|dvr:Fusion|fcp:n/a|cc:n/a|ff:hflip + hstack",
  "One half reflected to make an artificial symmetry.",
  "Faces. The result is uncanny.",
  ax({"axis": 4})),

 ("Clone / Twin", "clone", {}, 3,
  "pr:Masked duplicate|ae:Masked layers|dvr:Fusion|fcp:n/a|cc:n/a|ff:overlay + mask",
  "The same person twice in one shot, from a locked-off plate.",
  "Handheld plates. There is nothing to line up.",
  ax({"count": 4})),

 ("Text Behind Subject", "textbehind", {}, 2,
  "pr:Roto + layer order|ae:Roto Brush + text|dvr:Magic Mask|fcp:n/a|cc:n/a|ff:external matte",
  "Type sits between the subject and the background. Reads as considered design rather than an overlay.",
  "Without a clean matte on the subject's edge.",
  ax({"depth": 3})),
]),

# ─────────────────────────────────────────────────────────────────────
("Type & Kinetic", "Text as a motion element rather than a caption. In vertical video this is half the frame, so it is not a decoration.", [

 ("Word-by-word Captions", "kinetic", {}, 2,
  "pr:Essential Graphics + transcript|ae:Text + Time Remap|dvr:Subtitles|fcp:Captions|cc:Auto captions|ff:ass subtitles",
  "One or two words at a time, cut to the voice. The default caption style for short-form and the Type 1 house style.",
  "Long lines. Two words maximum per card.",
  ax({"style": 10, "position": 6})),

 ("Typewriter", "typewriter", {}, 3,
  "pr:Crop on a text layer|ae:Text animator, Range|dvr:Fusion text|fcp:Typewriter|cc:Typewriter|ff:ass karaoke",
  "Characters appearing in sequence. Terminal, message, thought forming.",
  "Long paragraphs. Nobody waits.",
  ax({"speed": 6})),

 ("Karaoke Highlight", "karaoke", {}, 2,
  "pr:Two text layers + mask|ae:Text animator|dvr:Fusion|fcp:n/a|cc:Highlight|ff:ass karaoke",
  "The full line is present and the spoken word is highlighted as it arrives. Higher comprehension than word-by-word for dense information.",
  "Where the line is longer than about seven words.",
  ax({"colour": 8, "style": 5})),

 ("Text Pop", "textpop", {}, 3,
  "pr:Scale keys with overshoot|ae:Scale + ease|dvr:Fusion|fcp:n/a|cc:n/a|ff:not practical",
  "Type arriving with a scale overshoot. Energy, emphasis, punchline.",
  "Every word. Reserve it for the one that matters.",
  ax({"overshoot": 6})),

 ("Text Shake", "textshake", {}, 4,
  "pr:Position wiggle on text|ae:wiggle on the text layer|dvr:Fusion|fcp:n/a|cc:n/a|ff:not practical",
  "Type vibrating in place. Volume, anger, alarm.",
  "Small type. It becomes unreadable.",
  ax({"amount": 5})),

 ("Text Glitch", "textglitch", {}, 4,
  "pr:third party|ae:Text + channel offset|dvr:Fusion|fcp:n/a|cc:n/a|ff:not practical",
  "Type with an RGB split and slice offsets. Technology, malfunction, urgency.",
  "Anywhere legibility is the job.",
  ax({"amount": 5})),

 ("Lower Third", "lowerthird", {}, 1,
  "pr:Essential Graphics|ae:Text + shape|dvr:Fusion titles|fcp:Lower Thirds|cc:n/a|ff:drawtext",
  "Name and role in the lower area. In 9:16 it moves up, because the lower third is where the platform UI lives.",
  "The literal bottom third of a vertical frame. It will be covered.",
  ax({"style": 10})),

 ("Text Mask Fill", "textfill", {}, 3,
  "pr:Track matte|ae:Alpha matte|dvr:Fusion|fcp:n/a|cc:n/a|ff:alphamerge",
  "Footage running inside the letterforms. Title cards and brand stings.",
  "Thin typefaces. Use the heaviest weight available.",
  ax({"font": 12})),
]),

# ─────────────────────────────────────────────────────────────────────
("Audio-reactive", "The picture takes its instructions from the soundtrack. Almost free to build, and it is what separates an edit that feels cut to music from one that merely has music under it.", [

 ("Beat Flash", "beatflash", {}, 3,
  "pr:Manual on transients|ae:Convert Audio to Keyframes|dvr:Fusion|fcp:n/a|cc:Beat sync|ff:not practical",
  "A short exposure lift on each accent. The cheapest way to make a cut feel scored.",
  "Slow music. It becomes a strobe on fast tracks.",
  ax({"threshold": 6, "amount": 5})),

 ("Beat Zoom", "beatzoom", {}, 3,
  "pr:Scale keys on the beat|ae:Audio amplitude to Scale|dvr:Fusion|fcp:n/a|cc:Beat sync|ff:not practical",
  "A scale pulse on every accent. Two percent reads as musical, ten percent reads as a meme.",
  "Above about 4%. Restraint is the whole game here.",
  ax({"amount": 6})),

 ("Bass Pulse", "basspulse", {}, 3,
  "pr:n/a|ae:Audio amplitude, low band|dvr:Fusion|fcp:n/a|cc:n/a|ff:not practical",
  "Low frequencies only drive the movement, so the picture breathes with the kick rather than with every hi-hat.",
  "Speech-led edits.",
  ax({"band": 5, "amount": 6})),

 ("Waveform Bars", "waveform", {}, 3,
  "pr:third party|ae:Audio Spectrum|dvr:Fusion|fcp:n/a|cc:n/a|ff:showwaves",
  "A visible spectrum or waveform drawn from the audio. Podcast clips and music posts.",
  "Where it competes with captions for the same space.",
  ax({"style": 8, "bands": 6})),

 ("Audio Shake", "audioshake", {}, 4,
  "pr:n/a|ae:Audio amplitude to Position|dvr:Fusion|fcp:n/a|cc:n/a|ff:not practical",
  "Camera shake driven by loudness. Impact that is automatically in time.",
  "Continuous loud audio. The shake never stops.",
  ax({"amount": 6})),
]),
]


# ─────────────────────────────────────────────────────────────────────
# Every effect name read off Manvendra's CapCut screen recording, pointed at the
# standard operation it actually is. CapCut invents its names; these are not
# industry terms and they do not exist outside that app. Searching any of
# them in the page lands on the right card.
CAPCUT_ALIASES = {
    "Heavy Grain":          ["Vintage Noise", "Grimy Noise", "Grainy Crackle"],
    "Film Grain":           ["Sparkle Grain"],
    "Dust & Scratches":     ["Noise Dust"],
    "Vertical Scratches":   ["Grunge Marks"],
    "Damaged Vignette":     ["Damaged Vignette", "Fever Damage 2", "Fever Damage"],
    "High Contrast Mono":   ["BW Punch", "BW Flash Snap", "Silent"],
    "Faded Film":           ["Cult Classic", "Western Action", "Fuzzy Memory"],
    "Crushed Blacks":       ["Grim Neo"],
    "Technicolor":          ["Technicolor Flash"],
    "Cinema Negative":      ["Cinema Negative"],
    "Luminance Isolate":    ["Luminance"],
    "HDR Look":             ["HDR"],
    "Halo Blur":            ["Halo Blur"],
    "Radial / Zoom Blur":   ["Radial Blur 2", "Radial Blur"],
    "Lens Blur (bokeh)":    ["Blurry Focus"],
    "Vignette Blur":        ["Narrow Focus"],
    "Subject Highlight":    ["Close-up Highlight"],
    "Heat Haze":            ["Heat Print", "Heat Damage", "Vintage Heat"],
    "Soft Glow":            ["Dreamy Glow", "Glow 2"],
    "Neon Glow":            ["Arcane Neon"],
    "Light Leak":           ["Soft Red Leak"],
    "Sunset Imprint":       ["Sunset Imprints"],
    "Bokeh Overlay":        ["Light Bokeh"],
    "Smoke / Haze":         ["Thick Smoke"],
    "God Rays":             ["Light Curtain"],
    "Torchlight Flicker":   ["Torchlight Flicker"],
    "Shutter Flash":        ["Shutter Flash", "Flash 2"],
    "RGB Split":            ["Glitch", "Glitch Cam Edit"],
    "Digital Tear":         ["Slash Reveal", "Slice Flash", "Glitch Flip"],
    "Shade Glitch":         ["Shade Glitch"],
    "Hologram":             ["Livestream 3D"],
    "Gritty Halftone":      ["Gritty Halftone"],
    "Halftone":             ["Gritty Halftone"],
    "Manga / Comic":        ["Action Manga"],
    "VHS":                  ["Old Film"],
    "8mm":                  ["Old Footage"],
    "Camcorder":            ["Recording"],
    "Found Footage":        ["Found Footage"],
    "Film Damage":          ["Film Damage"],
    "16mm":                 ["Film Damage"],
    "Freeze with Cutout":   ["Fault Freeze"],
    "Stutter":              ["Randomized Cuts", "Willful Cuts", "Scene Cuts"],
    "Handheld Shake":       ["Camera Movement"],
    "Impact Shake":         ["Spin & Shake"],
    "Zoom Punch":           ["Inch Forward"],
    "Pull Out":             ["Back Off"],
    "Wiggle Flicker":       ["Wiggle Flicker"],
    "Blurred Background Fill": ["BG Copy"],
    "Frame in Frame":       ["3D IG Post"],
    "Parallax 2.5D":        ["Future Perspective"],
    "Split Screen":         ["Vertical Cut"],
}
