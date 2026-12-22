# -*- coding: utf-8 -*-
"""
RGP transition registry.

One row per distinct MECHANISM, not per preset. Directional and timing
variants live in `axes` because that is what they actually are: the same
mechanism with a different parameter. A row is:

  (name, engine, params, intensity, apps, use, avoid, axes)

engine    -> which demo renderer draws it (see fx.css)
params    -> CSS custom properties handed to that renderer
intensity -> 1 invisible .. 5 loud
apps      -> "key:label|key:label"  pr ae dvr fcp cc ff  (ff = ffmpeg/filtergraph)
axes      -> dict of parameter name -> number of useful settings
"""

D8 = {"direction": 8}
D4 = {"direction": 4}
BASE = {"duration": 6, "curve": 7}


def ax(*extra):
    out = dict(BASE)
    for e in extra:
        out.update(e)
    return out


TRANSITIONS = [

# ─────────────────────────────────────────────────────────────────────
("Dissolve & Fade", "The oldest family. Two images occupy the same frame at once and trade weight. Reads as time passing, or as a soft change of subject. Overuse is the single most common amateur tell.", [

 ("Cross Dissolve", "fade", {}, 1,
  "pr:Video Transitions > Dissolve > Cross Dissolve|ae:Opacity keyframes on the upper layer|dvr:Cross Dissolve|fcp:Cross Dissolve|cc:Basic > Fade|ff:xfade=transition=fade",
  "The default soft join. Time passing, a change of place, or a gentle change of subject.",
  "Between two shots of the same person talking. It reads as a mistake, not a choice.",
  ax()),

 ("Dip to Black", "dip", {"--dipc": "#000"}, 2,
  "pr:Dip to Black|ae:Black solid, opacity in and out|dvr:Dip to Color (black)|fcp:Fade to Color|cc:Basic > Fade Black|ff:xfade=transition=fadeblack",
  "A full stop. End of a section, end of a thought, a jump forward in time.",
  "Mid-sentence. It kills momentum, which is the whole point of it.",
  ax({"hold": 4})),

 ("Dip to White", "dip", {"--dipc": "#fff"}, 2,
  "pr:Dip to White|ae:White solid, opacity in and out|dvr:Dip to Color (white)|fcp:Fade to Color|cc:Basic > Flash White|ff:xfade=transition=fadewhite",
  "A brighter, more optimistic stop than black. Memory, dream, or a bright reveal.",
  "Dark footage on both sides. The white spike will hurt.",
  ax({"hold": 4})),

 ("Dip to Colour", "dip", {"--dipc": "#F0313D"}, 3,
  "pr:Dip to Black then recolour|ae:Coloured solid|dvr:Dip to Color|fcp:Fade to Color|cc:Custom|ff:color=c=red + xfade x2",
  "A branded stop. Dipping through the brand red ties a cut to identity.",
  "More than twice in a reel. It stops being a signature and becomes a tic.",
  ax({"hold": 4, "colour": 12})),

 ("Additive Dissolve", "additive", {}, 2,
  "pr:Additive Dissolve|ae:Add blend mode + opacity|dvr:Additive Dissolve|fcp:n/a, use blend|cc:n/a|ff:blend=all_mode=addition",
  "Highlights bloom through the middle of the blend. Good for light-heavy footage.",
  "Already-bright footage. It clips to white and loses detail.",
  ax()),

 ("Film Dissolve", "fade", {"--gamma": "linear"}, 1,
  "pr:Film Dissolve|ae:Blend in linear light|dvr:Film Dissolve|fcp:n/a|cc:n/a|ff:xfade with colorspace=linear",
  "A cross dissolve done in linear light, so the midpoint does not go muddy. Technically the correct dissolve.",
  "Nothing. If your NLE offers it, it is a better default than Cross Dissolve.",
  ax()),

 ("Non-Additive Dissolve", "nonadd", {}, 2,
  "pr:Non-Additive Dissolve|ae:Lighten blend|dvr:Non-Additive Dissolve|fcp:n/a|cc:n/a|ff:blend=all_mode=lighten",
  "The brighter pixel wins at every point. Bright subject on dark ground steps through cleanly.",
  "Two evenly lit shots. The result looks like a printing error.",
  ax()),

 ("Dither Dissolve", "dither", {}, 3,
  "pr:Dither Dissolve|ae:Noise-driven matte|dvr:n/a|fcp:n/a|cc:n/a|ff:xfade=transition=dissolve",
  "A pixel-noise dissolve. Digital, slightly retro, reads as a computer doing the work.",
  "Anything that wants to feel filmic or expensive.",
  ax({"grain": 5})),

 ("Blur Dissolve", "blurdiss", {"--bmax": "16px"}, 3,
  "pr:Cross Dissolve + Gaussian Blur keys|ae:Blur out, blur in|dvr:Blur Dissolve|fcp:Blur transition|cc:Blur|ff:gblur + xfade",
  "Both shots lose focus, trade, and come back. Softer than a whip, cleaner than a glitch.",
  "Short cuts. It needs at least 12 frames to read.",
  ax({"blur": 6})),

 ("Luminance Dissolve", "lumadiss", {}, 3,
  "pr:Gradient Wipe with luma matte|ae:Track Matte Luma|dvr:Luminance transition|fcp:Luma wipe|cc:n/a|ff:maskedmerge with luma matte",
  "The outgoing shot dissolves brightest-first, so the image dissolves by its own light.",
  "Flat, low-contrast footage. There is no luminance structure to key on.",
  ax()),

 ("Morph Cut", "morph", {}, 1,
  "pr:Morph Cut|ae:n/a|dvr:Smooth Cut|fcp:n/a|cc:n/a|ff:minterpolate (approximate)",
  "Hides a removed line in a talking head by warping between the two head positions. The invisible fix.",
  "Big movement between the two frames. It will smear into something horrible.",
  ax({"analysis": 3})),

 ("Cross Warp", "warpdiss", {}, 3,
  "pr:third party|ae:Displacement Map + dissolve|dvr:Fusion displace|fcp:n/a|cc:Warp|ff:displace filter",
  "A dissolve where both images bend into each other. Liquid, dreamy, expensive-looking.",
  "Text on screen. It turns type to mush.",
  ax({"amount": 5})),

 ("Cross Zoom Dissolve", "zoomdiss", {}, 3,
  "pr:Cross Dissolve + Scale keys|ae:Scale + opacity|dvr:Cross Zoom|fcp:n/a|cc:Zoom Fade|ff:zoompan + xfade",
  "A dissolve that also pushes in. Adds momentum to a soft join.",
  "Locked-off tripod work where the push has no motivation.",
  ax({"scale": 5})),
]),

# ─────────────────────────────────────────────────────────────────────
("Wipe", "A hard or soft edge travels across frame and replaces one image with the other. The most literal transition family. Geometry is the whole vocabulary.", [

 ("Linear Wipe", "wipe", {"--ang": "90deg", "--soft": "0%"}, 2,
  "pr:Wipe|ae:Linear Wipe|dvr:Edge Wipe|fcp:Wipe|cc:Wipe|ff:xfade=transition=wipeleft",
  "A clean edge crossing frame. Sequential, procedural, news-like.",
  "Emotional beats. A wipe announces itself as an edit.",
  ax(D8, {"softness": 5})),

 ("Soft Wipe", "wipe", {"--ang": "90deg", "--soft": "22%"}, 1,
  "pr:Wipe + feather|ae:Linear Wipe, Feather up|dvr:Edge Wipe, soften|fcp:Wipe, soften|cc:n/a|ff:xfade=smoothleft",
  "A wipe with a gradient edge. Half wipe, half dissolve. Much easier on the eye.",
  "When you need the edge to be legible as a shape.",
  ax(D8, {"softness": 6})),

 ("Gradient Wipe", "gradwipe", {}, 3,
  "pr:Gradient Wipe|ae:Gradient Wipe|dvr:Luma wipe with matte|fcp:n/a|cc:n/a|ff:maskedmerge",
  "A greyscale image drives the wipe order. Ink, clouds, paint, anything can become the wipe shape.",
  "Without a matte that reads at speed. Complex mattes turn to noise.",
  ax({"matte": 40, "softness": 5})),

 ("Barn Doors", "barn", {"--axis": "x"}, 2,
  "pr:Barn Doors|ae:Two linear wipes|dvr:Barn Door|fcp:n/a|cc:Open|ff:xfade=transition=horzopen",
  "The frame splits down the middle and opens, or closes, revealing the next shot.",
  "Vertical video where the split fights the subject's centre line.",
  ax({"axis": 2, "mode": 2})),

 ("Clock Wipe", "clock", {}, 3,
  "pr:Clock Wipe|ae:Radial Wipe|dvr:Clock|fcp:Clock|cc:n/a|ff:xfade=transition=radial",
  "A hand sweeps around the centre. Reads as time passing, literally.",
  "Anywhere you are not making a point about time. It is a very loud shape.",
  ax({"start": 8, "direction": 2})),

 ("Iris Round", "iris", {"--shape": "circle"}, 3,
  "pr:Iris Round|ae:Circle mask scale|dvr:Iris|fcp:n/a|cc:Circle|ff:xfade=transition=circleopen",
  "A circle grows or shrinks. Silent-film punctuation, or a focus pull to one object.",
  "Unless the circle centres on something worth centring on.",
  ax({"origin": 9, "mode": 2, "softness": 4})),

 ("Iris Box", "iris", {"--shape": "rect"}, 3,
  "pr:Iris Box|ae:Rect mask scale|dvr:Iris rectangle|fcp:n/a|cc:n/a|ff:xfade=transition=rectcrop",
  "A rectangle opens out of, or closes onto, a point. Reads more designed than a circle.",
  "Where the rectangle edges do not line up with anything in frame.",
  ax({"origin": 9, "mode": 2, "ratio": 4})),

 ("Iris Diamond", "iris", {"--shape": "diamond"}, 3,
  "pr:Iris Diamond|ae:Polygon mask|dvr:Iris diamond|fcp:n/a|cc:n/a|ff:custom geq mask",
  "A rotated square. Sharper and more graphic than the circle.",
  "Serious documentary work. It is decorative by nature.",
  ax({"origin": 9, "mode": 2})),

 ("Iris Star", "iris", {"--shape": "star"}, 4,
  "pr:n/a|ae:Polygon mask|dvr:Fusion polygon|fcp:n/a|cc:Shape|ff:custom mask",
  "A star grows through frame. Kids' content, novelty, deliberate camp.",
  "Almost everything else.",
  ax({"points": 5, "origin": 9})),

 ("Iris Heart", "iris", {"--shape": "heart"}, 4,
  "pr:n/a|ae:Shape layer mask|dvr:Fusion|fcp:n/a|cc:Shape|ff:custom mask",
  "The romance shape. Weddings, couples content, or irony.",
  "Anything with a straight face.",
  ax({"origin": 9})),

 ("Iris Shape (custom)", "iris", {"--shape": "tri"}, 3,
  "pr:Track matte|ae:Shape layer as matte|dvr:Fusion mask|fcp:Custom mask|cc:n/a|ff:alphamerge",
  "Any silhouette, including a logo, becomes the aperture. This is how brand stings are built.",
  "Shapes with fine detail. At speed, detail becomes mush.",
  ax({"shape": 30, "origin": 9})),

 ("Venetian Blinds", "blinds", {"--axis": "y"}, 4,
  "pr:Venetian Blinds|ae:Venetian Blinds|dvr:Blinds|fcp:Blinds|cc:n/a|ff:custom mask",
  "Parallel bars sweep open. Eighties broadcast, or a deliberate retro joke.",
  "Anything aiming at contemporary and expensive.",
  ax({"count": 6, "axis": 2, "direction": 2})),

 ("Band Wipe", "blinds", {"--axis": "x", "--bands": "6"}, 4,
  "pr:Band Wipe|ae:Block Dissolve|dvr:Band wipe|fcp:Band|cc:n/a|ff:custom mask",
  "Interlocking bands sweep in from both sides and meet.",
  "Fine detail footage. The bands chop faces in half.",
  ax({"count": 6, "axis": 2})),

 ("Checker Wipe", "checker", {}, 4,
  "pr:Checker Wipe|ae:Block Dissolve|dvr:n/a|fcp:n/a|cc:n/a|ff:custom mask",
  "A checkerboard fills in. Very nineties, very PowerPoint. Use knowingly or not at all.",
  "Any client work you want to be paid for twice.",
  ax({"grid": 5})),

 ("Random Blocks", "blocks", {}, 4,
  "pr:Random Blocks|ae:Block Dissolve|dvr:n/a|fcp:n/a|cc:n/a|ff:xfade=transition=dissolve",
  "Rectangles appear in random order until the new shot is complete. Digital, glitchy, loading-screen.",
  "Emotional or documentary beats.",
  ax({"grid": 6, "seed": 8})),

 ("Pixel Wipe", "pixwipe", {}, 4,
  "pr:n/a|ae:Mosaic + wipe|dvr:n/a|fcp:n/a|cc:Pixel|ff:xfade=transition=pixelize",
  "Both shots dissolve through a shared blocky low-resolution middle.",
  "High-end brand work. It reads cheap by design.",
  ax({"blocks": 6})),

 ("Diagonal Wipe", "wipe", {"--ang": "135deg", "--soft": "4%"}, 3,
  "pr:Wipe, rotate|ae:Linear Wipe at 45|dvr:Edge Wipe angled|fcp:n/a|cc:n/a|ff:xfade=transition=diagtl",
  "A wipe on the diagonal. More dynamic than horizontal, more designed.",
  "When the diagonal fights a strong horizon in the shot.",
  ax({"angle": 12, "softness": 5})),

 ("Circle Crop", "circlecrop", {}, 3,
  "pr:Iris Round + colour|ae:Mask + solid|dvr:n/a|fcp:n/a|cc:n/a|ff:xfade=transition=circlecrop",
  "The frame collapses to a circle on a flat colour, then opens on the next shot.",
  "Where the flat colour clashes with both shots.",
  ax({"colour": 12})),

 ("Wind Wipe", "wind", {}, 4,
  "pr:n/a|ae:Directional blur + wipe|dvr:n/a|fcp:n/a|cc:n/a|ff:xfade=transition=hlwind",
  "The image is blown off in streaks, revealing the next shot behind it.",
  "Anything requiring the outgoing image to stay legible.",
  ax(D4, {"streak": 5})),

 ("Squeeze", "squeeze", {"--axis": "y"}, 4,
  "pr:n/a|ae:Scale on one axis|dvr:n/a|fcp:n/a|cc:n/a|ff:xfade=transition=squeezev",
  "One shot squashes to a line and the next expands out of it. CRT power-off energy.",
  "Faces. Squashing a face is rarely flattering.",
  ax({"axis": 2})),

 ("Distance Wipe", "distance", {}, 3,
  "pr:n/a|ae:n/a|dvr:n/a|fcp:n/a|cc:n/a|ff:xfade=transition=distance",
  "Pixels swap based on how far apart the two images are in colour. Structural, strange, and free in ffmpeg.",
  "Where you need a predictable shape. This one is content-dependent.",
  ax()),
]),

# ─────────────────────────────────────────────────────────────────────
("Slide, Push & Cover", "The whole frame moves. The difference between the members of this family is only which layer moves and where the seam is. That difference is what makes one feel like a page turn and another like a shove.", [

 ("Push", "push", {"--dx": "-100%", "--dy": "0"}, 2,
  "pr:Push|ae:Position keys on both layers|dvr:Push|fcp:Slide|cc:Push|ff:xfade=transition=slideleft",
  "The new shot shoves the old one out of frame. Both layers move. Reads as sequence, as list, as next.",
  "Emotional cuts. Push is mechanical by nature.",
  ax(D4, {"overshoot": 4})),

 ("Slide In", "slide", {"--dx": "-100%", "--dy": "0"}, 2,
  "pr:Slide|ae:Position keys on the upper layer|dvr:Slide|fcp:Slide|cc:Slide|ff:overlay with x expression",
  "The new shot slides over the old one, which stays put. A card landing on a table.",
  "Where the underlying shot has motion. The stillness underneath will read as a freeze.",
  ax(D8, {"overshoot": 4})),

 ("Reveal", "reveal", {"--dx": "100%", "--dy": "0"}, 2,
  "pr:Slide (reverse)|ae:Position keys on the lower layer|dvr:Reveal|fcp:n/a|cc:n/a|ff:xfade=transition=revealleft",
  "The old shot slides away and uncovers the new one, which was underneath all along.",
  "When you want the incoming shot to feel active. Here it is passive.",
  ax(D8)),

 ("Cover", "slide", {"--dx": "0", "--dy": "-100%"}, 2,
  "pr:Slide|ae:Position keys|dvr:Cover|fcp:n/a|cc:n/a|ff:xfade=transition=coverup",
  "Same as Slide In but named for the direction of travel. Vertical cover is the reel-native version.",
  "Horizontally, in 9:16. There is no room for the move to read.",
  ax(D8)),

 ("Split Push", "splitpush", {}, 3,
  "pr:Two nested pushes|ae:Two masked layers|dvr:n/a|fcp:n/a|cc:Split|ff:custom overlay x2",
  "The frame splits in half and the two halves push away in opposite directions.",
  "Where the split line lands on a face.",
  ax({"axis": 2, "position": 5})),

 ("Centre Split", "centresplit", {}, 3,
  "pr:n/a|ae:Two masked halves|dvr:n/a|fcp:n/a|cc:n/a|ff:custom",
  "The outgoing shot tears down the middle and both halves exit, revealing what is behind.",
  "Slow beats. It is an energetic move.",
  ax({"axis": 2})),

 ("Elastic Slide", "slide", {"--dx": "-100%", "--ease": "cubic-bezier(.34,1.56,.64,1)"}, 3,
  "pr:Push + custom ease|ae:Overshoot keys|dvr:n/a|fcp:n/a|cc:Bounce|ff:not practical",
  "A slide that overshoots and settles. The whole feel is in the easing curve, not the move.",
  "Serious content. Overshoot reads playful.",
  ax(D8, {"overshoot": 6})),

 ("Stack Slide", "stackslide", {}, 3,
  "pr:Nested sequences|ae:3D layer offsets|dvr:Fusion|fcp:n/a|cc:n/a|ff:not practical",
  "The incoming shot slides in slightly behind the outgoing one, which lifts away. Depth without 3D.",
  "Flat graphic content where the implied depth is a lie.",
  ax(D4, {"depth": 5})),
]),

# ─────────────────────────────────────────────────────────────────────
("Zoom & Scale", "Scale is the loudest thing you can do cheaply. A zoom transition converts a cut into an impact, which is why every fast-cut reel on the internet leans on it.", [

 ("Zoom In (punch)", "zoompunch", {"--s": "2.4"}, 4,
  "pr:Scale keys + Transform|ae:Scale keyframes|dvr:Dynamic Zoom|fcp:Ken Burns|cc:Zoom In|ff:zoompan",
  "The outgoing shot rushes toward the lens and the cut lands at the peak. The workhorse of fast reels.",
  "More than a few times per minute. It goes from energy to nausea quickly.",
  ax({"scale": 6, "blur": 5})),

 ("Zoom Out", "zoomout", {"--s": "2.4"}, 4,
  "pr:Scale keys|ae:Scale keyframes|dvr:Dynamic Zoom|fcp:Ken Burns|cc:Zoom Out|ff:zoompan",
  "The incoming shot arrives from far away and settles. Reads as arriving somewhere new.",
  "Where the incoming shot has no clear centre to arrive at.",
  ax({"scale": 6, "blur": 5})),

 ("Cross Zoom", "crosszoom", {}, 4,
  "pr:Scale + blur + dissolve|ae:Scale, blur, opacity|dvr:Cross Zoom|fcp:n/a|cc:Zoom Blur|ff:zoompan + gblur + xfade",
  "A zoom out of one shot straight into a zoom in on the next, with a blur peak hiding the join. The Kolder zoom.",
  "Talking heads. The face distorts at the peak.",
  ax({"scale": 6, "blur": 6})),

 ("Zoom Blur Transition", "zoomblur", {}, 4,
  "pr:third party|ae:Radial Blur (Zoom) + scale|dvr:Fusion radial blur|fcp:n/a|cc:Zoom Blur|ff:zoompan + custom",
  "Radial streaks pull out from the centre while the cut happens. More violent than Cross Zoom.",
  "Text on screen at the moment of the cut.",
  ax({"amount": 6})),

 ("Prism Zoom", "prismzoom", {}, 4,
  "pr:third party|ae:Scale + RGB offset|dvr:Fusion|fcp:n/a|cc:n/a|ff:custom",
  "A zoom with the colour channels pulled apart at the peak. Reads as lens glass, not as digital glitch.",
  "Skin tones held on screen after the transition ends.",
  ax({"split": 5, "scale": 5})),

 ("Dolly Zoom Transition", "dollyzoom", {}, 4,
  "pr:Scale + perspective|ae:Camera + Z position|dvr:Fusion 3D|fcp:n/a|cc:n/a|ff:not practical",
  "Background scale changes while the subject stays the same size. The Vertigo move, used as a join.",
  "Without a clear foreground subject to anchor.",
  ax({"amount": 5})),

 ("Recursive Zoom", "recursive", {}, 5,
  "pr:Nested sequences|ae:Nested comps|dvr:Fusion|fcp:n/a|cc:n/a|ff:not practical",
  "The shot zooms into a copy of itself, forever. Droste. A statement, not a join.",
  "Anywhere you need the viewer to follow a narrative.",
  ax({"depth": 4})),

 ("Scale Snap", "scalesnap", {}, 3,
  "pr:Scale keys, hold ease|ae:Hold keyframes|dvr:n/a|fcp:n/a|cc:n/a|ff:zoompan stepped",
  "Two or three discrete scale steps rather than a smooth ramp. Reads as deliberate, edited, punchy.",
  "Smooth, floaty edits. It fights them.",
  ax({"steps": 4})),
]),

# ─────────────────────────────────────────────────────────────────────
("Whip & Camera Motion", "The camera itself makes the transition. Because the move is motivated by a physical gesture, these read as invisible even when they are enormous. The most valuable family in modern short-form.", [

 ("Whip Pan", "whip", {"--dx": "-130%"}, 4,
  "pr:Motion blur + position|ae:Directional Blur + position|dvr:Fusion directional blur|fcp:n/a|cc:Whip|ff:custom",
  "A hard horizontal swing smears the frame; the cut hides inside the smear. The single most used modern transition.",
  "Where neither shot has any motion to justify the swing.",
  ax(D4, {"blur": 6, "distance": 5})),

 ("Whip Pan (in-camera)", "whipcam", {}, 3,
  "pr:Cut inside the real swing|ae:n/a|dvr:n/a|fcp:n/a|cc:n/a|ff:trim only",
  "Shoot the swing for real at the end of shot A and the start of shot B, then cut in the middle. Free, and better than any plugin.",
  "Locked-off tripod shoots. There is no swing to cut into.",
  ax({"overlap": 4})),

 ("Swish Tilt", "whip", {"--dx": "0", "--dy": "-130%"}, 4,
  "pr:Motion blur + position|ae:Directional Blur vertical|dvr:Fusion|fcp:n/a|cc:n/a|ff:custom",
  "The vertical whip. In 9:16 this is the natural axis, and it is badly under-used.",
  "Where the subject's head exits frame and reads as a jump cut.",
  ax({"blur": 6, "distance": 5})),

 ("Camera Shake Cut", "shakecut", {}, 4,
  "pr:Transform wiggle|ae:wiggle() expression on Position|dvr:Camera Shake|fcp:n/a|cc:Shake|ff:vidstab reverse / custom",
  "A shake spike at the cut point. Impact without a whip. Pairs with a low thud in the mix.",
  "Without a sound to land on. Silent shake looks like a mistake.",
  ax({"amount": 6, "frequency": 5})),

 ("Roll", "roll", {}, 4,
  "pr:Rotation keys|ae:Rotation|dvr:Fusion transform|fcp:n/a|cc:Spin|ff:rotate filter",
  "The frame barrel-rolls through the cut. Skate, action, music.",
  "Interviews. It is a very loud gesture.",
  ax({"angle": 6, "direction": 2})),

 ("Spin Blur", "spinblur", {}, 5,
  "pr:third party|ae:Radial Blur (Spin) + rotation|dvr:Fusion|fcp:n/a|cc:Spin & Shake|ff:custom",
  "Rotation plus rotational blur. Everything smears around the centre.",
  "Anything that needs to stay readable through the join.",
  ax({"amount": 6})),

 ("Handheld Snap", "handheld", {}, 3,
  "pr:Position wiggle, small|ae:wiggle(6,8)|dvr:Camera Shake low|fcp:n/a|cc:n/a|ff:custom",
  "A small, organic lurch at the cut. Documentary energy without the gimmick.",
  "Locked graphics. The type will judder and look broken.",
  ax({"amount": 5})),

 ("Motion Blur Cut", "mblurcut", {}, 3,
  "pr:Enable Motion Blur on the move|ae:Motion Blur switch|dvr:Motion blur|fcp:n/a|cc:n/a|ff:tblend / minterpolate",
  "Any of the moves above, with real motion blur enabled rather than faked with Gaussian. The difference between cheap and expensive.",
  "Nothing. If your move has speed, it should have blur.",
  ax({"shutter": 5})),
]),

# ─────────────────────────────────────────────────────────────────────
("Glitch & Digital", "The image fails on purpose. Reads as technology, as urgency, as something breaking. Enormously overused since 2018, which means the restrained versions now stand out more than the loud ones.", [

 ("RGB Split Glitch", "rgbglitch", {}, 4,
  "pr:third party|ae:Channel offsets|dvr:Fusion channel boolean|fcp:n/a|cc:Glitch|ff:custom split/merge",
  "Red, green and blue separate and snap back through the cut. The default modern glitch.",
  "Skin held on screen after the join. It stains the grade.",
  ax({"split": 6, "duration": 4})),

 ("Digital Tear", "tear", {}, 5,
  "pr:third party|ae:Displacement + slice offsets|dvr:Fusion|fcp:n/a|cc:Slash Reveal|ff:custom",
  "Horizontal slices offset randomly. Signal failure, corrupted stream.",
  "Anything calm.",
  ax({"slices": 6, "amount": 5})),

 ("Datamosh", "datamosh", {}, 5,
  "pr:external, remove I-frames|ae:Pixel Motion Blur (approx)|dvr:n/a|fcp:n/a|cc:n/a|ff:strip keyframes manually",
  "Motion vectors from one shot painted onto the pixels of the next. The pixels smear into the new scene.",
  "Client work with a deadline. Real datamosh is unpredictable and slow.",
  ax({"length": 5})),

 ("Signal Loss", "signalloss", {}, 5,
  "pr:third party|ae:Noise + Levels|dvr:Fusion|fcp:n/a|cc:n/a|ff:noise filter",
  "The picture drops to static and comes back on the other shot. Broadcast failure.",
  "Where the static spike will be louder than anything either side.",
  ax({"noise": 5, "duration": 4})),

 ("Scanline Roll", "scanroll", {}, 4,
  "pr:third party|ae:Venetian blinds + offset|dvr:Fusion|fcp:n/a|cc:n/a|ff:custom",
  "A rolling bar sweeps the frame like a badly synced CRT, and the shot changes behind it.",
  "Modern, clean brand work.",
  ax({"speed": 5, "thickness": 4})),

 ("Pixel Sort", "pixelsort", {}, 5,
  "pr:external|ae:third party|dvr:n/a|fcp:n/a|cc:n/a|ff:external tool",
  "Pixels reorder along rows by brightness, smearing the frame into ribbons.",
  "Anything with a face you want recognisable.",
  ax({"threshold": 5, "direction": 4})),

 ("Stutter Cut", "stutter", {}, 3,
  "pr:Repeat 2-3 frames|ae:Time remap steps|dvr:Frame hold|fcp:Hold|cc:n/a|ff:setpts stepped",
  "Two or three frames repeat before the cut. Rhythm, not damage. Sits perfectly on a beat.",
  "Dialogue. It will chop a word.",
  ax({"repeats": 4, "length": 4})),

 ("Compression Artifact", "compress", {}, 4,
  "pr:Mosaic + posterize|ae:Mosaic|dvr:n/a|fcp:n/a|cc:n/a|ff:re-encode at low bitrate",
  "The image blocks up as if the bitrate collapsed, then recovers on the new shot.",
  "Where the client will think the export failed.",
  ax({"blocks": 5})),

 ("VHS Tracking Roll", "vhsroll", {}, 4,
  "pr:third party|ae:Offset + noise band|dvr:Fusion|fcp:n/a|cc:Old Footage|ff:custom",
  "The picture rolls vertically with a noise band, like a tape losing tracking.",
  "Anything shot in the last decade that is not making a period point.",
  ax({"speed": 4, "noise": 4})),

 ("Frame Repeat Glitch", "framerep", {}, 4,
  "pr:Frame hold, alternating|ae:posterizeTime|dvr:n/a|fcp:n/a|cc:Randomized Cuts|ff:fps filter",
  "Frames from both shots interleave for a few frames before settling. Machine indecision.",
  "Slow, considered edits.",
  ax({"length": 5})),
]),

# ─────────────────────────────────────────────────────────────────────
("Light & Optical", "The transition is made of light rather than geometry. These are the ones that look expensive, because on film they were physically real.", [

 ("Flash", "flash", {"--fc": "#fff"}, 3,
  "pr:White solid, 3 frames|ae:White solid + opacity|dvr:Flash|fcp:Flash|cc:Flash|ff:xfade=fadewhite short",
  "Three to five frames of white across the cut. Camera flash, memory, impact.",
  "Repeatedly. It is a photosensitivity risk as well as a cliche.",
  ax({"colour": 12, "length": 4})),

 ("Light Leak", "leak", {}, 3,
  "pr:Overlay clip, Screen blend|ae:Leak footage, Add|dvr:Overlay node|fcp:n/a|cc:Soft Red Leak|ff:blend=screen",
  "Warm light bleeds across the frame and the cut hides inside it. Analogue, nostalgic.",
  "Cool-graded footage. The warm leak will fight the grade.",
  ax({"colour": 8, "position": 6})),

 ("Film Burn", "filmburn", {}, 4,
  "pr:Burn overlay clip|ae:Burn footage + Add|dvr:Overlay|fcp:n/a|cc:n/a|ff:blend=screen",
  "The frame appears to burn through, orange and white, revealing the next shot.",
  "Contemporary tech content. It is a very specific period signal.",
  ax({"speed": 4})),

 ("Lens Flare Sweep", "flare", {}, 4,
  "pr:Lens Flare + position|ae:Optical Flares|dvr:Fusion flare|fcp:n/a|cc:n/a|ff:custom overlay",
  "A flare tracks across frame and the cut lands as it passes the centre.",
  "Without a light source in either shot to justify it.",
  ax({"colour": 6, "size": 5})),

 ("Bloom Burn", "bloom", {}, 3,
  "pr:Glow + exposure|ae:Glow|dvr:Bloom|fcp:n/a|cc:Dreamy Glow|ff:custom",
  "Highlights swell until they swallow the frame, then recede on the new shot. Softer than a flash.",
  "Low-key footage with no highlights to bloom.",
  ax({"threshold": 5, "radius": 5})),

 ("Halation Bleed", "halation", {}, 2,
  "pr:Glow, red-weighted|ae:Glow + tint|dvr:Halation|fcp:n/a|cc:n/a|ff:custom",
  "Red-orange bleed around highlights swells through the cut. The subtle, filmic cousin of Bloom.",
  "Nothing. This is the restrained one, and it survives repetition.",
  ax({"amount": 5})),

 ("Prism Sweep", "prism", {}, 4,
  "pr:third party|ae:RGB offset + gradient|dvr:Fusion|fcp:n/a|cc:n/a|ff:custom",
  "A rainbow refraction band crosses the frame and the shot changes behind it.",
  "Where the rainbow will read as a rendering error.",
  ax({"width": 5, "angle": 8})),

 ("Anamorphic Streak", "streak", {}, 4,
  "pr:third party|ae:Optical Flares streak|dvr:Fusion|fcp:n/a|cc:n/a|ff:custom",
  "A horizontal blue streak flares out from the highlights across the cut. Cinema-lens signature.",
  "4:3 or square. The streak needs width to read.",
  ax({"colour": 4, "length": 5})),

 ("Glow Dissolve", "glowdiss", {}, 2,
  "pr:Cross Dissolve + Glow|ae:Glow + opacity|dvr:n/a|fcp:n/a|cc:n/a|ff:custom",
  "A dissolve where the midpoint blooms. Hides the muddy middle that plain dissolves suffer from.",
  "Very little. It is a straight upgrade on Cross Dissolve for bright footage.",
  ax({"amount": 5})),
]),

# ─────────────────────────────────────────────────────────────────────
("Distort & Warp", "The image behaves like liquid, glass or rubber. Expensive when subtle, unwatchable when not.", [

 ("Warp", "warp", {}, 4,
  "pr:third party|ae:Turbulent Displace|dvr:Fusion displace|fcp:n/a|cc:Warp|ff:displace",
  "The frame bends and folds into the next shot. Dream logic.",
  "Anything with on-screen type.",
  ax({"amount": 6, "frequency": 5})),

 ("Ripple", "ripple", {}, 4,
  "pr:Wave Warp|ae:CC Ripple Pulse|dvr:Fusion ripple|fcp:Ripple|cc:n/a|ff:custom",
  "Concentric rings expand from a point, and the shot changes as they pass.",
  "Where the origin point is not motivated by anything in frame.",
  ax({"origin": 9, "frequency": 5})),

 ("Wave", "wave", {}, 4,
  "pr:Wave Warp|ae:Wave Warp|dvr:Fusion|fcp:n/a|cc:n/a|ff:custom",
  "Sine waves travel across the frame. Underwater, heat, hallucination.",
  "Straight architectural lines. They will wobble and read as a render bug.",
  ax({"amplitude": 5, "frequency": 5, "direction": 4})),

 ("Twirl", "twirl", {}, 5,
  "pr:Twirl|ae:Twirl|dvr:Fusion vortex|fcp:n/a|cc:n/a|ff:custom",
  "The frame spirals into its own centre and unwinds on the next shot.",
  "Almost everything. It is a 1998 move.",
  ax({"angle": 5, "radius": 5})),

 ("Bulge", "bulge", {}, 4,
  "pr:Spherize|ae:Bulge|dvr:Fusion|fcp:n/a|cc:n/a|ff:lenscorrection",
  "The centre of frame swells toward the viewer then bursts to the next shot.",
  "Faces near the centre. It caricatures them.",
  ax({"amount": 5, "radius": 5})),

 ("Pinch", "pinch", {}, 4,
  "pr:Spherize negative|ae:Bulge negative|dvr:Fusion|fcp:n/a|cc:n/a|ff:lenscorrection",
  "The inverse of Bulge. The frame sucks into a point.",
  "The same places Bulge fails.",
  ax({"amount": 5})),

 ("Liquid Melt", "melt", {}, 5,
  "pr:third party|ae:Liquify / Turbulent Displace|dvr:Fusion|fcp:n/a|cc:n/a|ff:custom",
  "The outgoing shot runs down the frame like wet paint.",
  "Fast cutting. Melt needs a full second to be worth it.",
  ax({"speed": 5, "amount": 5})),

 ("Stretch", "stretch", {}, 4,
  "pr:Scale, unlinked axes|ae:Scale X/Y separately|dvr:n/a|fcp:n/a|cc:n/a|ff:scale expression",
  "One axis stretches to breaking point and snaps into the next shot.",
  "Where the aspect distortion will be blamed on the export.",
  ax({"axis": 2, "amount": 5})),

 ("Shatter", "shatter", {}, 5,
  "pr:third party|ae:Shatter|dvr:Fusion particles|fcp:n/a|cc:n/a|ff:not practical",
  "The frame breaks into shards that fall away.",
  "Any brand that does not want to imply breakage.",
  ax({"pieces": 5, "gravity": 4})),

 ("Kaleidoscope", "kaleido", {}, 5,
  "pr:Mirror x4|ae:CC Kaleida|dvr:Fusion|fcp:n/a|cc:n/a|ff:custom",
  "The frame mirrors into a mandala and resolves on the new shot.",
  "Narrative work. It destroys spatial continuity.",
  ax({"segments": 6})),

 ("Fisheye Snap", "fisheye", {}, 4,
  "pr:Lens Distortion|ae:Optics Compensation|dvr:Lens distortion|fcp:n/a|cc:n/a|ff:lenscorrection",
  "A rapid barrel distortion in and out across the cut. GoPro energy.",
  "Interviews and anything with straight lines.",
  ax({"amount": 5})),
]),

# ─────────────────────────────────────────────────────────────────────
("3D & Perspective", "The flat frame is treated as an object in space. Every one of these has a strong period smell, so they are either a deliberate quote or a mistake.", [

 ("Card Flip", "flip", {}, 4,
  "pr:Flip Over|ae:3D layer rotation Y|dvr:Fusion 3D|fcp:n/a|cc:Flip|ff:not practical",
  "The frame turns like a card, the next shot printed on its back.",
  "Anywhere a literal card metaphor is wrong.",
  ax({"axis": 2, "direction": 2, "perspective": 4})),

 ("Cube Spin", "cube", {}, 4,
  "pr:Cube Spin|ae:3D layers on a cube|dvr:Fusion|fcp:n/a|cc:n/a|ff:not practical",
  "Two faces of a rotating cube. Slightly more three-dimensional than a flip.",
  "Anything after about 2009 that is not being ironic.",
  ax(D4, {"perspective": 4})),

 ("Page Peel", "peel", {}, 5,
  "pr:Page Peel|ae:CC Page Turn|dvr:Fusion|fcp:n/a|cc:n/a|ff:not practical",
  "A corner lifts and the page turns. Only honest in a book or magazine context.",
  "Everything else. It is the most dated transition in the list.",
  ax({"corner": 4, "curl": 4})),

 ("Fold", "fold", {}, 4,
  "pr:third party|ae:3D layers hinged|dvr:Fusion|fcp:n/a|cc:n/a|ff:not practical",
  "The frame folds along a centre hinge, origami-style, revealing the next.",
  "Fast cutting. The fold needs time to be legible.",
  ax({"axis": 2, "panels": 4})),

 ("Door Swing", "door", {}, 4,
  "pr:third party|ae:3D rotation, offset anchor|dvr:Fusion|fcp:n/a|cc:n/a|ff:not practical",
  "The frame swings open on a hinge at one edge.",
  "Where the hinge edge crosses the subject.",
  ax({"hinge": 4})),

 ("Perspective Push", "perspush", {}, 3,
  "pr:Corner Pin + position|ae:3D camera push|dvr:Fusion 3D|fcp:n/a|cc:Future Perspective|ff:not practical",
  "The outgoing shot rotates away in Z while the incoming shot arrives flat. Depth without the cube.",
  "Where the perspective distortion crops a face.",
  ax({"angle": 5, "depth": 5})),

 ("Depth Push (2.5D)", "depth", {}, 3,
  "pr:n/a|ae:Layer separation + camera|dvr:Fusion 3D|fcp:n/a|cc:3D Zoom|ff:not practical",
  "The shot is split into depth planes that separate as the camera pushes through into the next shot.",
  "Footage without clear foreground and background separation.",
  ax({"planes": 4, "depth": 5})),
]),

# ─────────────────────────────────────────────────────────────────────
("Mask & Object Reveal", "The shape of the transition comes from the content of the frame. These are the ones that look like nobody made them, which is the highest compliment a transition can get.", [

 ("Object Wipe", "objwipe", {}, 2,
  "pr:Cut inside the pass|ae:n/a|dvr:n/a|fcp:n/a|cc:n/a|ff:trim only",
  "Something crosses the lens close to camera; you cut while it fills frame. A hand, a wall, a passing car. Free and invisible.",
  "Where the passing object does not fully cover frame. The join will show.",
  ax({"coverage": 3})),

 ("Rotoscoped Reveal", "roto", {}, 3,
  "pr:Roto tool|ae:Roto Brush 2|dvr:Magic Mask|fcp:n/a|cc:Auto cutout|ff:external matte",
  "The subject is cut out and the world changes behind them. The Type 1 house move.",
  "Fast hair and motion blur without a good matte. The edges will crawl.",
  ax({"feather": 5, "quality": 3})),

 ("Text Mask Reveal", "textmask", {}, 3,
  "pr:Track Matte|ae:Alpha Matte on a text layer|dvr:Fusion text matte|fcp:n/a|cc:n/a|ff:alphamerge",
  "A word is the aperture. The next shot is inside the letterforms, which then scale off frame.",
  "Long words at small sizes. Use one or two words, set big.",
  ax({"word": 20, "scale": 5})),

 ("Logo Mask Reveal", "logomask", {}, 3,
  "pr:Track Matte|ae:Alpha Matte|dvr:Fusion|fcp:n/a|cc:n/a|ff:alphamerge",
  "The brand mark becomes the hole the next shot arrives through. The standard brand sting.",
  "Detailed logos. Simplify to a silhouette first.",
  ax({"scale": 5, "origin": 9})),

 ("Luma Matte Transition", "lumamatte", {}, 3,
  "pr:Track Matte Luma|ae:Luma Matte|dvr:Fusion|fcp:n/a|cc:n/a|ff:maskedmerge",
  "A moving greyscale clip drives the wipe. Ink, smoke, paint. Buy a matte pack once and you own hundreds of these.",
  "Mattes with soft grey mid-tones and no clear travel direction.",
  ax({"matte": 60, "invert": 2})),

 ("Split Screen Reveal", "splitreveal", {}, 3,
  "pr:Crop + position|ae:Masks + position|dvr:Fusion|fcp:n/a|cc:Split|ff:hstack/vstack",
  "The frame divides and the second shot occupies part of it before taking over.",
  "9:16 horizontally. There is not enough width.",
  ax({"divisions": 4, "axis": 2})),

 ("Shape Mask Wipe", "shapemask", {}, 3,
  "pr:Track matte|ae:Shape layer matte|dvr:Fusion|fcp:n/a|cc:n/a|ff:alphamerge",
  "A designed shape, in brand geometry, does the wiping. This is where a transition becomes an identity asset.",
  "Shapes that fight the format's safe zones.",
  ax({"shape": 30, "direction": 8})),

 ("Match Frame Mask", "matchframe", {}, 2,
  "pr:Manual mask, animated|ae:Animated mask|dvr:Fusion|fcp:n/a|cc:n/a|ff:not practical",
  "A shape in shot A, a door, a window, a screen, is masked and the next shot lives inside it.",
  "Handheld footage without tracking. The mask will slip.",
  ax({"tracking": 3})),
]),

# ─────────────────────────────────────────────────────────────────────
("Editorial Cuts", "No pixels are harmed. These are craft decisions about where the cut lands, and they carry more of the edit than every effect above combined. The demo here is a timeline, because that is what the technique actually is.", [

 ("Hard Cut", "tl_hard", {}, 1,
  "pr:Razor, no transition|ae:n/a|dvr:Blade|fcp:Blade|cc:Split|ff:concat",
  "One frame is the last of A, the next is the first of B. The correct default for almost everything, and the only join allowed in Type 2.",
  "Nothing. If you are unsure, this is the answer.",
  {"placement": 30}),

 ("Match Cut (graphic)", "tl_matchg", {}, 2,
  "pr:Align shapes across the cut|ae:n/a|dvr:n/a|fcp:n/a|cc:n/a|ff:n/a",
  "A shape, line or mass in shot A sits where a different one sits in shot B. The eye reads continuity, the brain reads meaning.",
  "Where the two shapes are only vaguely similar. It reads as a near-miss.",
  {"pairs": 40}),

 ("Match Cut (action)", "tl_matcha", {}, 2,
  "pr:Cut on the action|ae:n/a|dvr:n/a|fcp:n/a|cc:n/a|ff:n/a",
  "Cut mid-gesture and continue the gesture in the next shot. Invisible and used in every professional edit ever made.",
  "When the movement speeds do not match. The join will jar.",
  {"placement": 30}),

 ("Match Cut (audio)", "tl_matchau", {}, 2,
  "pr:Align a sound across the cut|ae:n/a|dvr:n/a|fcp:n/a|cc:n/a|ff:n/a",
  "A sound in A resolves into a similar sound in B. A phone ring becomes an alarm.",
  "Where the two sounds are close but not close enough to fuse.",
  {"pairs": 25}),

 ("Invisible Cut", "tl_invis", {}, 1,
  "pr:Hide the join in motion or dark|ae:n/a|dvr:n/a|fcp:n/a|cc:n/a|ff:n/a",
  "The cut is hidden by a whip, a black frame, an object pass, or a moment where nothing is legible. Two takes become one shot.",
  "Where the lighting shifts across the join. The eye catches exposure faster than it catches geometry.",
  {"method": 6}),

 ("Jump Cut", "tl_jump", {}, 3,
  "pr:Remove middle, same framing|ae:n/a|dvr:n/a|fcp:n/a|cc:n/a|ff:n/a",
  "Same shot, time removed, no attempt to hide it. Now the native grammar of talking-head content.",
  "Formal narrative. There it still reads as an error.",
  {"gap": 20}),

 ("J-Cut", "tl_j", {}, 1,
  "pr:Unlink, drag audio left|ae:n/a|dvr:n/a|fcp:n/a|cc:n/a|ff:filter_complex offset",
  "The audio of shot B starts before the picture of shot B. You hear the next scene before you see it. The single most useful editorial technique there is.",
  "Nothing. Use it constantly.",
  {"lead": 20}),

 ("L-Cut", "tl_l", {}, 1,
  "pr:Unlink, extend audio right|ae:n/a|dvr:n/a|fcp:n/a|cc:n/a|ff:filter_complex offset",
  "The audio of shot A continues over the picture of shot B. The reaction shot lives here.",
  "Nothing. The other half of the J-cut habit.",
  {"trail": 20}),

 ("Cutaway", "tl_cut", {}, 1,
  "pr:Insert B-roll on V2|ae:n/a|dvr:n/a|fcp:Connected clip|cc:Overlay|ff:overlay",
  "A shot of something else, laid over the main audio. Hides a jump cut and adds information at the same time.",
  "Where the cutaway has nothing to do with the line underneath it.",
  {"duration": 15}),

 ("Smash Cut", "tl_smash", {}, 3,
  "pr:Hard cut against the energy|ae:n/a|dvr:n/a|fcp:n/a|cc:n/a|ff:n/a",
  "Loud to silent, or calm to chaos, with no easing. The cut is the joke or the shock.",
  "More than once in a short piece. It only works when it is unexpected.",
  {"contrast": 10}),

 ("Cross Cut", "tl_cross", {}, 2,
  "pr:Interleave two sequences|ae:n/a|dvr:n/a|fcp:n/a|cc:n/a|ff:n/a",
  "Two things happening at once, alternating. Builds tension by withholding both.",
  "Where the two threads are not obviously related.",
  {"rhythm": 12}),

 ("Cutting on Action", "tl_action", {}, 1,
  "pr:Cut mid-movement|ae:n/a|dvr:n/a|fcp:n/a|cc:n/a|ff:n/a",
  "Cut while the subject is moving and the motion carries the eye over the join. The foundation of invisible editing.",
  "Static shots. There is no action to cut on.",
  {"placement": 30}),

 ("Freeze Frame Cut", "tl_freeze", {}, 3,
  "pr:Frame Hold + cut|ae:Freeze Frame|dvr:Freeze|fcp:Hold|cc:Freeze|ff:select + loop",
  "The picture stops, holds, and the next shot arrives out of the still. Punctuation for a punchline.",
  "Mid-word. Always freeze on a closed mouth or a completed gesture.",
  {"hold": 12}),

 ("Beat Cut", "tl_beat", {}, 2,
  "pr:Cut on the transient|ae:n/a|dvr:n/a|fcp:n/a|cc:Auto beat|ff:n/a",
  "Every cut lands on a musical accent. Costs nothing and does more for perceived quality than any effect.",
  "Speech-led edits where the music is a bed, not a driver.",
  {"subdivision": 8}),

 ("Fade Out / Fade In", "tl_fade", {}, 2,
  "pr:Two dips to black|ae:n/a|dvr:n/a|fcp:n/a|cc:n/a|ff:fade filters",
  "A full fade down, a beat of black, then a fade up. A chapter break, not a transition.",
  "Inside a 30-second reel. There is no time for a chapter break.",
  {"hold": 10}),
]),

# ─────────────────────────────────────────────────────────────────────
("Film & Analog", "Transitions that come from physical film handling. Every one of them is a reference to a machine that no longer runs.", [

 ("Splice", "splice", {}, 4,
  "pr:Splice overlay clip|ae:Overlay + jitter|dvr:n/a|fcp:n/a|cc:Old Film|ff:overlay",
  "The visible tape join between two reels, complete with a frame of dirt and a jump.",
  "Digital-native content with no film conceit.",
  ax({"dirt": 4})),

 ("Reel Change Cue", "reelcue", {}, 4,
  "pr:Circle burn overlay|ae:Solid circle, 4 frames|dvr:n/a|fcp:n/a|cc:n/a|ff:drawbox/overlay",
  "The cigarette burn in the top corner, then the shot changes. A projectionist's cue mark.",
  "Anything that is not making a cinema reference.",
  ax({"position": 4})),

 ("Countdown Leader", "leader", {}, 4,
  "pr:Leader clip|ae:Generate|dvr:n/a|fcp:n/a|cc:n/a|ff:overlay",
  "Academy leader counting down into the next section. A section break, not a cut.",
  "Anywhere the two seconds cannot be spared.",
  ax({"count": 3})),

 ("Projector Flicker Cut", "projflick", {}, 3,
  "pr:Opacity flicker|ae:Flicker expression|dvr:n/a|fcp:n/a|cc:Torchlight Flicker|ff:custom",
  "Exposure pulses across the cut like a gate out of sync.",
  "Photosensitive audiences. Keep it under three cycles.",
  ax({"rate": 5, "depth": 4})),

 ("Gate Weave Cut", "gateweave", {}, 2,
  "pr:Position wiggle, tiny|ae:wiggle(2,3)|dvr:n/a|fcp:n/a|cc:n/a|ff:custom",
  "A sub-pixel drift across the join, as if the film is not sitting perfectly in the gate. Almost invisible, and it is what makes film feel like film.",
  "Nothing. This is the good one.",
  ax({"amount": 4})),

 ("Scratch Wipe", "scratchwipe", {}, 4,
  "pr:Scratch overlay|ae:Overlay + wipe|dvr:n/a|fcp:n/a|cc:n/a|ff:blend",
  "Emulsion scratches sweep the frame and the shot changes behind them.",
  "Clean, modern grades.",
  ax({"density": 4})),
]),

# ─────────────────────────────────────────────────────────────────────
("Speed & Time", "The transition is a change in the rate of time. Native to short-form, and the only family here that is genuinely still fresh.", [

 ("Speed Ramp", "speedramp", {}, 3,
  "pr:Time Remapping with ease|ae:Time Remap|dvr:Retime curve|fcp:Speed transitions|cc:Speed curve|ff:setpts curve",
  "Slow, then a hard acceleration into the cut, then slow again. The defining move of modern short-form.",
  "Footage shot at 24 or 30fps. Ramps need 60fps or higher to survive the slow section.",
  ax({"curve": 8, "ratio": 6})),

 ("Freeze to Motion", "freeze2m", {}, 3,
  "pr:Frame Hold then release|ae:Time Remap hold|dvr:Freeze|fcp:Hold|cc:Fault Freeze|ff:custom",
  "Holds a still, then time resumes into the next shot. Reads as a thought landing.",
  "Blurred frames. Freeze only on a sharp one.",
  ax({"hold": 8})),

 ("Reverse Cut", "revcut", {}, 4,
  "pr:Reverse the tail of A|ae:Time Reverse|dvr:Reverse|fcp:Reverse|cc:Reverse|ff:reverse filter",
  "The last half second of A runs backwards into B. Reads as rewinding into the next idea.",
  "Speech. Reversed speech is unusable.",
  ax({"length": 5})),

 ("Strobe Cut", "strobecut", {}, 4,
  "pr:posterizeTime equivalent|ae:Posterize Time|dvr:n/a|fcp:n/a|cc:n/a|ff:fps filter",
  "The frame rate drops to a few frames per second across the join, then recovers.",
  "Photosensitivity. Keep it short and low contrast.",
  ax({"rate": 5, "length": 4})),

 ("Optical Flow Ramp", "opticalflow", {}, 2,
  "pr:Time Interpolation > Optical Flow|ae:Pixel Motion|dvr:Optical Flow|fcp:Optical Flow|cc:Smooth slow|ff:minterpolate",
  "Generated in-between frames make an extreme slow-down smooth rather than stuttery.",
  "Busy frames with crossing motion. Optical flow will produce artefacts you cannot fix.",
  ax({"quality": 3})),

 ("Time Echo", "timeecho", {}, 4,
  "pr:third party|ae:Echo|dvr:Fusion time|fcp:n/a|cc:n/a|ff:tmix",
  "Previous frames trail behind the current one through the cut. Motion becomes visible as a smear of stills.",
  "Anything that needs to be read quickly.",
  ax({"echoes": 5, "decay": 5})),
]),
]
