# -*- coding: utf-8 -*-
"""
Type 4 step 3: the editorial layer. Which beat gets which scene, and what it needs.

This file is hand-authored and is the only place a visual decision lives.
parse_script.py can be re-run over a changed script without touching it.

ASSETS is the single registry. It generates three things that must agree:
the slot the composition expects, the filename Manvendra drops in, and the entry in
PROMPTS.md that tells him how to get it.

  kind  generate  an image to make in Manvendra's own image tool, prompt included
        capture   a screenshot of a named public page, URL included
        clip      a video to download, URL and the moment to take
"""

# ── asset registry ────────────────────────────────────────────────────
# id: (kind, filename, one-line purpose, prompt-or-source)
ASSETS = {
 # ---- cutouts for the PLATE scenes -------------------------------------
 "fly": ("generate", "a01-fly-topdown.png",
   "The fly at the small end of the fly-mouse-human escalation",
   "Top-down macro photograph of a single Drosophila melanogaster fruit fly, "
   "wings spread flat and symmetrical, bright red compound eyes, tan and black "
   "banded abdomen, translucent veined wings. Isolated on a pure white background, "
   "no shadow, even soft studio lighting, extremely sharp focus, full body in frame "
   "with a small margin. Scientific specimen photography. Square, transparent PNG."),

 "fly_side": ("generate", "a02-fly-side.png",
   "Sits beside the list of what a connectome does not capture",
   "Side profile macro photograph of a single Drosophila melanogaster fruit fly "
   "standing, facing left, red compound eye clearly visible, legs planted, wings "
   "folded along the back. Isolated on pure white, no shadow, even soft lighting, "
   "sharp focus throughout. Scientific specimen photography. Transparent PNG."),

 "brain": ("generate", "a03-connectome-brain.png",
   "The connectome render, the film's central object",
   "A three-dimensional scientific rendering of a fruit fly brain connectome: two "
   "symmetrical lobes built from thousands of fine threadlike neuron traces in "
   "magenta, violet, cyan and amber, densely interwoven, glowing faintly against "
   "pure black. Front-facing symmetrical view, the whole structure inside the frame. "
   "Neuroscience data visualisation, high detail. Transparent PNG."),

 "brain_half": ("generate", "a04-brain-hemisphere.png",
   "One hemisphere, for the male and female comparison",
   "A single hemisphere of a fruit fly brain connectome rendered in three dimensions, "
   "fine threadlike neuron traces in magenta and cyan, viewed from a three-quarter "
   "angle, glowing softly against pure black. Neuroscience data visualisation. "
   "Transparent PNG."),

 "microscope": ("generate", "a05-electron-microscope.png",
   "The imaging step",
   "A modern electron microscope, three-quarter view, matte grey and white housing, "
   "cylindrical column, clean laboratory equipment. Isolated on pure white, soft even "
   "studio lighting, subtle contact shadow, sharp focus. Product photography. "
   "Transparent PNG."),

 "tissue": ("generate", "a06-tissue-slice.png",
   "The slicing step",
   "An extreme close-up of an ultrathin biological tissue section on a glass slide, "
   "faint grey and beige striations, translucent, viewed flat from above. Isolated on "
   "pure white, even lighting. Scientific imagery. Transparent PNG."),

 "bucket": ("generate", "a07-bucket-water.png",
   "The leaky-integrate-and-fire analogy: signals fill a bucket until it tips",
   "A simple galvanised metal bucket, three-quarter view, half filled with clear water, "
   "clean and new, no rust. Isolated on pure white, soft even studio lighting, subtle "
   "contact shadow, sharp focus. Product photography. Transparent PNG."),

 "roadmap": ("generate", "a08-delhi-roadmap.png",
   "The Delhi analogy, the static map half",
   "A flat overhead street-map illustration of a dense city road network, thin dark grey "
   "roads on a plain off-white ground, no labels, no text, no place names, no icons, "
   "purely the geometry of intersecting streets. Clean vector cartography. Square, "
   "transparent PNG."),

 "traffic": ("generate", "a09-traffic-live.png",
   "The Delhi analogy, the living traffic half",
   "A flat overhead street-map illustration of the same dense city road network, thin "
   "dark grey roads on off-white, with the roads overlaid in thick red, amber and green "
   "congestion bands like a live traffic layer. No labels, no text, no icons. Clean "
   "vector cartography. Square, transparent PNG."),

 "mouse": ("generate", "a10-mouse.png",
   "Escalation: fly to mouse to human",
   "A live laboratory mouse, side profile facing left, white fur, pink ears and tail, "
   "standing. Isolated on pure white, soft even studio lighting, subtle contact shadow, "
   "sharp focus. Scientific specimen photography. Transparent PNG."),

 "head": ("generate", "a11-human-head-outline.png",
   "Escalation endpoint, deliberately abstract so it does not read as a real person",
   "A plain anatomical outline of a human head in profile facing left, drawn as a single "
   "clean dark grey line on pure white, no face, no features, no hair, no shading, "
   "medical diagram style. Transparent PNG."),

 "gamepad": ("generate", "a12-controller.png",
   "The thesis object: a biological game controller",
   "A modern black video game controller, viewed straight from above, symmetrical, matte "
   "finish, thumbsticks and buttons clearly visible. Isolated on pure white, soft even "
   "studio lighting, subtle contact shadow, sharp focus. Product photography. "
   "Transparent PNG."),

 "monitor": ("generate", "a13-monitor-neural.png",
   "The output side of the interface diagram",
   "A modern flat computer monitor on a slim stand, viewed straight on, displaying a dark "
   "screen with bright green oscilloscope traces and neural spike raster lines. Isolated "
   "on pure white, soft even studio lighting, sharp focus. Product photography. "
   "Transparent PNG."),

 # ---- documents to screenshot -----------------------------------------
 "doc_google": ("capture", "d01-google-blog.png",
   "The headline that started the confusion, for the yellow-highlight treatment",
   "https://research.google/blog/a-connectomics-milestone-mapping-the-complete-male-fruit-fly-brain/"
   "  Capture the title and first paragraph. Full browser width, light mode, no bookmarks bar."),

 "doc_cell": ("capture", "d02-cell-paper.png",
   "The primary paper, shown as evidence under the neuron and synapse counts",
   "https://www.cell.com/cell/fulltext/S0092-8674(26)00942-6"
   "  Capture the title block plus the abstract. Light mode, no browser chrome."),

 "doc_eon": ("capture", "d03-eon-limitations.png",
   "Eon's own limitations text, the caveat the viral clips dropped",
   "https://eon.systems/updates/embodied-brain-emulation"
   "  Capture the paragraph that states the model is missing biology and that mappings "
   "were hand-selected. That sentence is what the yellow highlight lands on."),

 "doc_doomfly": ("capture", "d04-doomfly-howitworks.png",
   "DOOMFLY's own method page, including the creator's not-validated caveat",
   "https://fly-brain-doom.awormuth.chatgpt.site/how-it-works"
   "  Capture the section describing the interface and the validation caveat."),

 "doc_em_connectome": ("capture", "d05-cell-em-connectome.jpg",
   "Open-access MaleCNS Figure 1: EM data, segmentation, synapses, and reconstruction",
   "https://pmc.ncbi.nlm.nih.gov/articles/PMC12636603/figure/F1/"
   "  Use Figure 1 from the MaleCNS collaboration paper. CC BY 4.0; attribution required."),

 "doc_sensory_motor": ("capture", "d06-cell-sensory-motor.jpg",
   "Open-access MaleCNS Figure 2: sensory classes, motor classes, and information flow",
   "https://pmc.ncbi.nlm.nih.gov/articles/PMC12636603/figure/F2/"
   "  Use Figure 2 from the MaleCNS collaboration paper. CC BY 4.0; attribution required."),

 "doc_sex_dimorphism": ("capture", "d07-cell-sex-dimorphism.jpg",
   "Open-access MaleCNS Figure 3: male/female and sexually dimorphic circuit comparison",
   "https://pmc.ncbi.nlm.nih.gov/articles/PMC12636603/figure/F3/"
   "  Use Figure 3 from the MaleCNS collaboration paper. CC BY 4.0; attribution required."),

 "doc_doom_io": ("capture", "d08-doom-input-output.png",
   "DOOMFLY creator diagram: pixels to sensory spikes to fixed game controls",
   "https://fly-brain-doom.awormuth.chatgpt.site/how-it-works"
   "  Use the input/output diagram from the creator's method page; retain source attribution."),

 # ---- clips to download ------------------------------------------------
 "clip_doom": ("clip", "c01-doomfly.mp4",
   "The cold open. First thing the viewer sees",
   "https://fly-brain-doom.awormuth.chatgpt.site/  Screen-record 8 to 10 seconds of the "
   "Doom view running with the neural activity panel visible. 1920x1080, 30fps."),

 "clip_minecraft": ("clip", "c02-minecraft-flywire.mp4",
   "The Minecraft escalation, and later the FlyWire fact-check",
   "https://youtu.be/BUkLWjcoBc0  Take two separate 6 second pieces: one of the fly agent "
   "moving in the glass enclosure, one of a labelled test chamber."),

 "clip_beatsaber": ("clip", "c03-beatsaber.mp4",
   "The escalation stack and the teacher-forcing fact-check",
   "https://x.com/_lyraaaa_/status/2097527368919470162  6 seconds of the Beat Saber run."),

 "clip_eon": ("clip", "c04-eon-embodied-fly.mp4",
   "The embodied virtual fly, walking and grooming",
   "https://eon.systems/updates/embodied-brain-emulation  6 to 8 seconds of the virtual "
   "fly body walking. Also mirrored on their GitHub."),

 "clip_hhmi": ("clip", "c05-hhmi-male-cns.mp4",
   "The real science visual, the male CNS cell-type animation",
   "https://youtu.be/NFeNxwjzueg  8 seconds of the rotating full CNS reconstruction."),

 "clip_codex": ("clip", "c06-flywire-codex.mp4",
   "Screen recording of the public database, proof it is inspectable",
   "https://codex.flywire.ai/  Screen-record 6 seconds: search a neuron type, let the 3D "
   "view render and rotate. 1920x1080."),

 "clip_car": ("clip", "c07-fly-driving.mp4",
   "The driving and parallel-parking beat of the escalation stack",
   "https://x.com/shiqway92/status/2097739843765772633  and the reference Reel "
   "https://www.instagram.com/reel/DdIYAT7MPKw/  4 seconds each."),

 "clip_minecraft_connectome": ("clip", "c08-minecraft-connectome.mp4",
   "Minecraft creator explains the older FlyWire-derived connectome and model",
   "https://youtu.be/BUkLWjcoBc0  Creator-source excerpt around 01:00-01:16; "
   "retain the FEMALE FLYWIRE / MINECRAFT label."),

 "clip_minecraft_neuroglancer": ("clip", "c09-minecraft-neuroglancer.mp4",
   "Minecraft creator browses and visualises the neural data",
   "https://youtu.be/BUkLWjcoBc0  Creator-source database/Neuroglancer excerpt; "
   "retain the FEMALE FLYWIRE / MINECRAFT label."),

 "clip_minecraft_interface": ("clip", "c10-minecraft-interface.mp4",
   "Minecraft creator shows the test chambers and hand-built event mappings",
   "https://youtu.be/BUkLWjcoBc0  Creator-source interface excerpt; make clear that the "
   "environment and mappings are engineered."),

 "clip_eon_world": ("clip", "c11-eon-world.mp4",
   "Wide establishing view of Eon's separately engineered virtual world",
   "https://eon.systems/updates/embodied-brain-emulation  First-party Eon project footage; "
   "retain the FEMALE FLYWIRE / EON label."),

 "clip_eon_brain_body": ("clip", "c12-eon-brain-body.mp4",
   "Eon sequence alternating the virtual body with simulated neural activity",
   "https://cdn.eon.systems/videos/blogpost-fly-video.mp4  First-party Eon footage; "
   "the body and lower-level controllers are separately engineered."),

 "clip_eon_banana": ("clip", "c13-eon-banana.mp4",
   "Quiet embodied-fly movement for the runnable-simulation threshold",
   "https://eon.systems/updates/embodied-brain-emulation  First-party Eon project footage; "
   "do not frame the movement as evidence of consciousness."),

 "clip_visual_motor": ("clip", "c14-visual-motor.mp4",
   "Official HHMI/Janelia visual-to-motor pathway animation",
   "https://www.youtube.com/watch?v=TQ0T4C7noMo  Use a short excerpt of the official "
   "scientific animation; credit HHMI Janelia Research Campus."),

 "clip_sex_dimorphism": ("clip", "c15-sex-dimorphism.mp4",
   "Official HHMI/Janelia male/female AOTU012 circuit comparison",
   "https://www.youtube.com/watch?v=mNV_ypFXKwg  Use a short excerpt of the official "
   "scientific animation; credit HHMI Janelia Research Campus."),
}


RESERVE = ["brain_half", "doc_cell", "doc_doomfly"]
"""Registered but not placed in the edit. Evidence stingers worth having if a
beat needs strengthening in review. PROMPTS.md marks these optional so Manvendra does
not spend a generation on something the cut does not currently use."""


# ── beat to scene map ─────────────────────────────────────────────────
# Every beat id from parse_script.py must appear exactly once.
SCENES = {
 # ── 1. cold open ──────────────────────────────────────────────────────
 "s1-social-cut-cold-01": ("source", {"clip": "clip_doom", "chip": "MALE CNS / DOOM",
    "credit": "DOOMFLY", "chip_delay": 1.4}),
 "s1-social-cut-cold-02": ("montage", {"clips": ["clip_car", "clip_car", "clip_beatsaber",
    "clip_minecraft"], "chips": ["A CAR", "PARALLEL PARKING", "BEAT SABER", "MINECRAFT"],
    "fits": ["contain", "contain", "contain", "cover"]}),
 "s1-social-cut-cold-03": ("talk", {"note": "Hard tonal turn. Slow down, straight to lens."}),
 "s1-social-cut-cold-04": ("doc", {"doc": "doc_google",
    "scribble": {"x": 78, "y": 410, "w": 990, "h": 205}, "scribble_delay": 6}),
 "s1-social-cut-cold-05": ("plate", {"layout": "counters", "hero": "brain",
    "counters": [["166,700", "NEURONS"], ["124M+", "SYNAPSES"]]}),
 "s1-social-cut-cold-06": ("plate", {"layout": "pipeline",
    "nodes": [["brain", "WIRING DIAGRAM"], ["bucket", "NEURON RULES"], ["gamepad", "GAME CONTROLS"]]}),
 "s1-social-cut-cold-07": ("card", {"lines": ["MAP", "SIMULATION", "MIND"], "sep": "≠",
    "foot": "three different things"}),
 "s1-social-cut-cold-08": ("plate", {"layout": "three-up", "hero": "brain",
    "columns": [["MALE CNS", "Doom"], ["FLYWIRE", "Minecraft, Eon"], ["OVERFITTED", "Beat Saber"]]}),
 "s1-social-cut-cold-09": ("talk", {"note": "The question. End on it, do not rush off."}),

 # ── 2. what was mapped ────────────────────────────────────────────────
 "s2-what-scientists-actually-01": ("talk", {"note": "Reset. Calm, explanatory register."}),
 "s2-what-scientists-actually-02": ("plate", {"layout": "definition", "hero": "brain",
    "term": "CONNECTOME", "gloss": "a wiring diagram of a nervous system"}),
 "s2-what-scientists-actually-03": ("source", {"image": "doc_em_connectome",
    "fit": "contain", "chip": "SLICE / IMAGE / TRACE",
    "callout": "EM data → segmentation → synapses",
    "credit": "MaleCNS collaboration / CC BY 4.0"}),
 "s2-what-scientists-actually-04": ("plate", {"layout": "bignum", "hero": "tissue",
    "big": "160 trillion", "sub": "three-dimensional pixels"}),
 "s2-what-scientists-actually-05": ("plate", {"layout": "split",
    "left": ["AI", "traced the shapes"], "right": ["HUMANS", "44 person-years checking"]}),
 "s2-what-scientists-actually-06": ("source", {"clip": "clip_hhmi",
    "credit": "Source · HHMI Janelia", "credit_top": True}),
 "s2-what-scientists-actually-07": ("montage", {
    "clips": ["clip_visual_motor", "clip_sex_dimorphism"],
    "chips": ["SENSORY → MOTOR / MALE CNS", "MALE ↔ FEMALE / DIMORPHIC CIRCUITS"],
    "credit": "HHMI Janelia",
    "caveat": "scientific pathway animation / not a behavioural simulation"}),

 # ── 3. how a map starts thinking ──────────────────────────────────────
 "s3-how-static-map-01": ("plate", {"layout": "definition", "hero": "roadmap",
    "term": "A MAP", "gloss": "does not run by itself"}),
 "s3-how-static-map-02": ("plate", {"layout": "compare", "hero": "roadmap",
    "left": ["roadmap", "THE MAP"], "right": ["traffic", "THE TRAFFIC"]}),
 "s3-how-static-map-03": ("plate", {"layout": "compare", "hero": "traffic",
    "left": ["roadmap", "A CONNECTOME GIVES YOU THIS"], "right": ["traffic", "NOT THIS"]}),
 "s3-how-static-map-04": ("plate", {"layout": "strikelist", "hero": "fly_side",
    "items": ["memories", "hunger", "hormones", "learning history", "live chemistry"]}),
 "s3-how-static-map-05": ("plate", {"layout": "bucket", "hero": "bucket",
    "caption": "signals fill it · it crosses a threshold · it fires · it empties"}),
 "s3-how-static-map-06": ("plate", {"layout": "definition", "hero": "gamepad",
    "term": "THE INTERFACE", "gloss": "where biology becomes an engineered control system"}),
 "s3-how-static-map-07": ("source", {"image": "doc_doom_io", "fit": "contain",
    "chip": "MALE CNS / DOOM / CREATOR METHOD",
    "callout": "pixels → sensory spikes → fixed game controls", "credit": "DOOMFLY"}),
 "s3-how-static-map-08": ("plate", {"layout": "split",
    "left": ["BIOLOGY", "the wiring"], "right": ["ENGINEERING", "the rules and the interface"]}),

 # ── 4. what the demos really show ─────────────────────────────────────
 "s4-what-viral-demos-01": ("card", {"lines": ["THE DEMOS", "NEED LABELS"], "sep": "→",
    "foot": "dataset · neuron model · interface"}),
 "s4-what-viral-demos-02": ("source", {"clip": "clip_doom", "chip": "MALE CNS / DOOM",
    "credit": "DOOMFLY", "chip_delay": 0.5, "caveat": "creator: fly behaviour not validated"}),
 "s4-what-viral-demos-03": ("montage", {
    "clips": ["clip_minecraft", "clip_minecraft_connectome", "clip_minecraft_neuroglancer",
              "clip_minecraft_interface"],
    "chips": ["FEMALE FLYWIRE / MINECRAFT", "FEMALE FLYWIRE / CONNECTOME",
              "FEMALE FLYWIRE / DATABASE", "FEMALE FLYWIRE / ENGINEERED INTERFACE"],
    "credit": "Ro0oney", "caveat": "different dataset / ~139,000 neurons / engineered mappings"}),
 "s4-what-viral-demos-04": ("montage", {
    "clips": ["clip_eon_world", "clip_eon_brain_body"],
    "chips": ["FEMALE FLYWIRE / EON / VIRTUAL WORLD",
              "FEMALE FLYWIRE / EON / BRAIN + BODY"],
    "credit": "Eon Systems", "caveat": "separate physics body / simplified LIF model"}),
 "s4-what-viral-demos-05": ("doc", {"doc": "doc_eon",
    "scroll": True,
    "scribble": {"x": 160, "y": 1310, "w": 1500, "h": 160}, "scribble_delay": 118}),
 "s4-what-viral-demos-06": ("source", {"clip": "clip_beatsaber",
    "chip": "TEACHER-FORCED / CONTESTED DEMO",
    "fit": "contain", "credit": "@_lyraaaa_", "chip_delay": 0.5,
    "caveat": "replay data · overfitted to one track"}),
 "s4-what-viral-demos-07": ("talk", {"note": "Land 'the spectacle travelled faster than the caveat'."}),

 # ── 5. why it matters ─────────────────────────────────────────────────
 "s5-why-this-still-01": ("talk", {"note": "Turn back toward the science. Warmer."}),
 "s5-why-this-still-02": ("source", {"clip": "clip_codex", "chip": "FLYWIRE CODEX · PUBLIC",
    "credit": "codex.flywire.ai", "chip_delay": 0.8, "presenter_until": 0.24}),
 "s5-why-this-still-03": ("plate", {"layout": "definition", "hero": "brain",
    "term": "THE HARD PART", "gloss": "behaviour inside a living body"}),
 "s5-why-this-still-04": ("source", {"image": "doc_sensory_motor", "fit": "contain",
    "chip": "CONNECTIONS ARE MAPPED",
    "callout": "behaviour inside a living body is harder",
    "credit": "MaleCNS collaboration / CC BY 4.0", "presenter_until": 0.28}),
 "s5-why-this-still-05": ("plate", {"layout": "escalate",
    "steps": [["fly", "FLY"], ["mouse", "MOUSE"], ["head", "HUMAN"]],
    "presenter_until": 0.24}),
 "s5-why-this-still-06": ("card", {"lines": ["ONE VIRAL DEMO", "A HUMAN UPLOAD"], "sep": "≠",
    "foot": "not even close"}),
 "s5-why-this-still-07": ("source", {"clip": "clip_eon_banana",
    "chip": "FEMALE FLYWIRE / EON", "credit": "Eon Systems", "chip_delay": 0.7,
    "caveat": "runnable simplified simulation / not evidence of consciousness"}),

 # ── 6. verdict ────────────────────────────────────────────────────────
 "s6-verdict-comment-prompt-01": ("talk", {"note": "Verdict framing. Sit forward."}),
 "s6-verdict-comment-prompt-02": ("talk", {"note": "Flat and certain."}),
 "s6-verdict-comment-prompt-03": ("plate", {"layout": "definition", "hero": "brain",
    "term": "SIMULATION", "gloss": "built from one of the most detailed maps ever made",
    "presenter_until": 0.28}),
 "s6-verdict-comment-prompt-04": ("talk", {"note": "Warm. Almost an aside."}),
 "s6-verdict-comment-prompt-05": ("talk", {"note": "Open the question out to camera."}),
 # The question card no longer carries the call to action. The sign-off beat
 # below is the last thing in the film, so the CTA belongs there: a card that
 # asks a question and simultaneously asks for a subscribe splits the viewer's
 # attention at the exact moment the question is supposed to land.
 "s6-verdict-comment-prompt-06": ("endcard", {"question": "When do you stop calling it software\nand start treating it like life?",
    "show_cta": False}),
 "s6-verdict-comment-prompt-07": ("outro", {"note": "The ad-libbed sign-off. Straight to camera, let it breathe.",
    "cta": "Subscribe + follow", "cta_sub": "for more research-led AI stories"}),
}
