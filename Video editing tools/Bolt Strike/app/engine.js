/* Bolt Strike — animation engine.
   This file is the ONLY renderer. The live preview and the final render both call
   drawFrame(), so what you tune is exactly what you get. Never draw anywhere else. */

(function (global) {
  "use strict";

  /* ---------- deterministic randomness ---------- */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- easing ---------- */
  const EASES = {
    linear: t => t,
    easeIn: t => t * t,
    easeOut: t => 1 - (1 - t) * (1 - t),
    easeInOut: t => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
    expoIn: t => (t === 0 ? 0 : Math.pow(2, 10 * t - 10)),
    expoOut: t => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t)),
    backOut: t => 1 + 2.70158 * Math.pow(t - 1, 3) + 1.70158 * Math.pow(t - 1, 2),
    hold: () => 0,
  };
  const EASE_NAMES = Object.keys(EASES);

  /* ---------- keyframe sampling ----------
     keys[prop] = [{f: frame, v: value, e: easeName}, ...] sorted by f.
     The ease on a key governs the segment LEAVING that key. */
  function sampleProp(layer, prop, frame) {
    const ks = layer.keys && layer.keys[prop];
    if (!ks || ks.length === 0) return layer.props[prop];
    if (ks.length === 1) return ks[0].v;
    if (frame <= ks[0].f) return ks[0].v;
    if (frame >= ks[ks.length - 1].f) return ks[ks.length - 1].v;
    for (let i = 0; i < ks.length - 1; i++) {
      const a = ks[i], b = ks[i + 1];
      if (frame >= a.f && frame <= b.f) {
        const span = b.f - a.f;
        if (span <= 0) return b.v;
        const t = (frame - a.f) / span;
        const fn = EASES[a.e] || EASES.easeInOut;
        return a.v + (b.v - a.v) * fn(t);
      }
    }
    return ks[ks.length - 1].v;
  }

  /* Resolve every declared prop of a layer at a frame, honouring layer.timeOffset
     and layer.speed (speed 2 = plays twice as fast). */
  function resolve(layer, frame) {
    const local = (frame - (layer.timeOffset || 0)) * (layer.speed == null ? 1 : layer.speed);
    const out = {};
    for (const k in layer.props) out[k] = sampleProp(layer, k, local);
    out.__local = local;
    return out;
  }

  /* ---------- helpers ---------- */
  function fitCover(iw, ih, W, H) {
    const s = Math.max(W / iw, H / ih);
    return { s, w: iw * s, h: ih * s };
  }

  /* ---------- the logo as vector ----------
     Traced from assets/logo.png (160x160 flat two-tone) at 6x with sub-pixel edge
     recovery, Douglas-Peucker simplified to 29 vertices per region, 99.5% IoU
     against the source. Vector so it stays razor sharp when the ending blows it
     up past 30x, where the 160px bitmap turned to mush. */
  /* trace_logo.py regenerates the block between these markers — keep them. */
  /* LOGO_VEC:start */
  const LOGO_VEC = {
    vb: 160,
    bronze: "#997415",
    gold: "#FFC223",
    sil: "M65.00,0.00 L117.33,0.00 L119.50,2.67 L119.67,5.17 L100.00,40.17 L98.67,43.50 L99.33,44.00 L105.50,44.00 L140.33,43.17 L142.83,45.00 L143.33,46.67 L143.00,49.17 L141.00,51.67 L69.67,127.67 L59.33,138.83 L57.67,139.83 L55.50,140.00 L37.00,159.83 L34.17,159.83 L32.17,157.00 L32.17,154.50 L48.00,100.33 L47.50,99.83 L19.50,99.83 L18.00,98.83 L17.00,97.00 L17.00,94.83 L18.00,92.50 L63.33,1.83 Z",
    gld: "M80.00,0.00 L117.33,0.00 L119.50,2.67 L119.67,5.17 L100.00,40.17 L98.67,42.83 L99.00,43.83 L140.33,43.17 L142.83,45.00 L143.33,46.67 L143.00,49.17 L141.00,51.67 L82.00,114.50 L59.33,138.83 L57.67,139.83 L55.83,140.00 L53.83,138.17 L53.17,135.00 L67.83,85.50 L67.33,85.00 L39.17,85.00 L37.00,83.50 L36.50,81.67 L37.00,78.67 L39.17,74.50 L59.83,36.83 L61.17,33.50 L75.17,7.50 L78.33,1.83 Z",
  };
  /* LOGO_VEC:end */
  let _vecPaths = null;
  function vecPaths() {
    if (!_vecPaths) _vecPaths = { sil: new Path2D(LOGO_VEC.sil), gld: new Path2D(LOGO_VEC.gld) };
    return _vecPaths;
  }

  const _sil = new Map();
  /** Solid-colour silhouette of an image, cached. */
  function silhouette(img, colour) {
    const key = colour + "@" + (img.__id || (img.__id = Math.random()));
    if (_sil.has(key)) return _sil.get(key);
    const c = document.createElement("canvas");
    c.width = img.naturalWidth || img.width;
    c.height = img.naturalHeight || img.height;
    const x = c.getContext("2d");
    x.drawImage(img, 0, 0);
    x.globalCompositeOperation = "source-in";
    x.fillStyle = colour;
    x.fillRect(0, 0, c.width, c.height);
    _sil.set(key, c);
    return c;
  }

  /* ---------- layer painters ---------- */

  function drawBackground(ctx, p, W, H, A) {
    ctx.save();
    ctx.globalAlpha = p.opacity;
    if (A.bg && A.bg.complete && A.bg.naturalWidth) {
      const iw = A.bg.naturalWidth, ih = A.bg.naturalHeight;
      const f = fitCover(iw, ih, W, H);
      const w = f.w * p.scale, h = f.h * p.scale;
      ctx.translate(W / 2 + p.x * W, H / 2 + p.y * H);
      ctx.rotate((p.rotation * Math.PI) / 180);
      if (p.brightness !== 1) ctx.filter = `brightness(${p.brightness})`;
      ctx.drawImage(A.bg, -w / 2, -h / 2, w, h);
    } else {
      ctx.fillStyle = "#0e0e0e";
      ctx.fillRect(0, 0, W, H);
    }
    ctx.restore();
  }

  /* Build the arc's spine: a jagged horizontal path with stable large-scale shape
     plus per-frame crackle, so it reads as a live electric filament. */
  function arcSpine(p, W, H, frame, seed) {
    const N = Math.max(8, Math.round(p.segments));
    const x0 = p.xStart * W, x1 = p.xEnd * W, y = p.y * H;
    const amp = p.amplitude * H;
    const base = mulberry32(seed);
    const off = [];
    for (let i = 0; i <= N; i++) off.push(base() * 2 - 1);
    const crk = mulberry32(seed + Math.floor(frame) * 977);
    const pts = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N;
      // taper: tight at both ends, loose in the middle
      const taper = Math.sin(Math.PI * t);
      const jitter = (crk() * 2 - 1) * p.crackle * H;
      pts.push({
        x: x0 + (x1 - x0) * t,
        y: y + (off[i] * amp + jitter) * taper,
      });
    }
    return pts;
  }

  function strokePath(ctx, pts, upto, w, colour, blur, alpha) {
    if (upto < 2) return;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = colour;
    ctx.lineWidth = w;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.shadowColor = colour;
    ctx.shadowBlur = blur;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < upto; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.stroke();
    ctx.restore();
  }

  function drawArc(ctx, p, W, H, A, frame, seed) {
    if (p.opacity <= 0 || p.progress <= 0) return null;
    const pts = arcSpine(p, W, H, frame, seed);
    const N = pts.length - 1;
    const upto = Math.max(2, Math.round(p.progress * N) + 1);
    const head = pts[Math.min(upto - 1, N)];
    const g = p.glow;
    const a = p.opacity;

    strokePath(ctx, pts, upto, p.thickness * 9.0, "rgba(255,140,10,1)", 44 * g, 0.17 * a);
    strokePath(ctx, pts, upto, p.thickness * 4.2, "rgba(255,186,52,1)", 28 * g, 0.34 * a);
    strokePath(ctx, pts, upto, p.thickness * 1.8, "rgba(255,224,132,1)", 15 * g, 0.7 * a);
    strokePath(ctx, pts, upto, p.thickness * 0.7, "rgba(255,253,240,1)", 8 * g, 1.0 * a);

    // forked branches near the leading edge
    if (p.branches > 0) {
      const br = mulberry32(seed + 31 + Math.floor(frame) * 13);
      const n = Math.round(p.branches);
      for (let i = 0; i < n; i++) {
        const idx = Math.max(1, Math.floor(upto * (0.35 + 0.6 * br())));
        if (idx >= upto) continue;
        const o = pts[idx];
        const ang = (br() * 2 - 1) * 1.1;
        const len = (0.02 + 0.05 * br()) * W;
        const seg = [{ x: o.x, y: o.y }];
        let cx = o.x, cy = o.y;
        for (let k = 0; k < 3; k++) {
          cx += (Math.cos(ang) * len) / 3 + (br() * 2 - 1) * 6;
          cy += (Math.sin(ang) * len) / 3 + (br() * 2 - 1) * 10;
          seg.push({ x: cx, y: cy });
        }
        strokePath(ctx, seg, seg.length, p.thickness * 1.4, "rgba(255,205,90,1)", 16 * g, 0.35 * a);
        strokePath(ctx, seg, seg.length, p.thickness * 0.5, "rgba(255,250,225,1)", 6 * g, 0.75 * a);
      }
    }

    // head flare
    if (p.progress < 0.999) {
      const r = p.thickness * 16 * g;
      const grd = ctx.createRadialGradient(head.x, head.y, 0, head.x, head.y, r);
      grd.addColorStop(0, `rgba(255,255,246,${0.95 * a})`);
      grd.addColorStop(0.35, `rgba(255,214,96,${0.5 * a})`);
      grd.addColorStop(1, "rgba(255,170,30,0)");
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.fillStyle = grd;
      ctx.beginPath(); ctx.arc(head.x, head.y, r, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    return head;
  }

  function drawImpact(ctx, p, W, H, seed) {
    const t = p.t;
    if (t <= 0 || t >= 1 || p.opacity <= 0) return;
    const cx = p.x * W, cy = p.y * H;
    const rnd = mulberry32(seed + 5501);
    const a = p.opacity;

    // core flash — fast in, fast out
    const flash = Math.pow(1 - t, 2.2) * Math.min(1, t / 0.08);
    if (flash > 0.001) {
      const r = p.size * H * (0.35 + 1.5 * t);
      const grd = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
      grd.addColorStop(0, `rgba(255,255,252,${0.95 * flash * a})`);
      grd.addColorStop(0.25, `rgba(255,228,140,${0.55 * flash * a})`);
      grd.addColorStop(1, "rgba(255,170,30,0)");
      ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.fillStyle = grd;
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }

    // starburst rays
    const nr = Math.round(p.rays);
    const rayLife = Math.pow(1 - t, 1.6) * Math.min(1, t / 0.06);
    if (rayLife > 0.001) {
      ctx.save(); ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < nr; i++) {
        const ang = (i / nr) * Math.PI * 2 + (rnd() - 0.5) * 0.35;
        const len = p.size * H * (0.6 + 2.4 * rnd()) * (0.4 + 1.5 * t);
        const w = p.size * H * 0.055 * (0.5 + rnd());
        ctx.save();
        ctx.translate(cx, cy); ctx.rotate(ang);
        const grd = ctx.createLinearGradient(0, 0, len, 0);
        grd.addColorStop(0, `rgba(255,255,245,${0.9 * rayLife * a})`);
        grd.addColorStop(0.5, `rgba(255,205,80,${0.45 * rayLife * a})`);
        grd.addColorStop(1, "rgba(255,160,20,0)");
        ctx.fillStyle = grd;
        ctx.beginPath(); ctx.moveTo(0, -w); ctx.lineTo(len, 0); ctx.lineTo(0, w); ctx.closePath(); ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }

    // spark particles
    const ns = Math.round(p.sparks);
    ctx.save(); ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < ns; i++) {
      const ang = rnd() * Math.PI * 2;
      const sp = (0.25 + 1.0 * rnd()) * p.size * H * 2.6;
      const life = 0.35 + 0.65 * rnd();
      const lt = t / life;
      if (lt >= 1) continue;
      const px = cx + Math.cos(ang) * sp * lt;
      const py = cy + Math.sin(ang) * sp * lt + p.gravity * H * lt * lt;
      const al = (1 - lt) * a;
      const r = Math.max(0.6, p.size * H * 0.035 * (0.4 + rnd()) * (1 - lt * 0.5));
      ctx.fillStyle = `rgba(255,${205 + Math.floor(40 * rnd())},${90 + Math.floor(90 * rnd())},${al})`;
      ctx.shadowColor = "rgba(255,190,60,1)"; ctx.shadowBlur = 8;
      ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function drawLogo(ctx, p, W, H, A) {
    if (p.opacity <= 0) return;
    const useVec = p.vector !== 0;
    const img = A.logo;
    if (!useVec && !(img && img.complete && img.naturalWidth)) return;

    const ar = useVec ? 1 : img.naturalWidth / img.naturalHeight;
    // baseSize = fraction of frame height the logo occupies at scale 1
    const h = p.baseSize * H * p.scale;
    const w = ar * h;
    const cx = p.x * W, cy = p.y * H;
    const g = p.glow;
    // shadowBlur is in device pixels and is NOT touched by the transform, so the
    // glow has to be sized off the on-screen height, not the path's own units.
    const r1 = Math.max(2, h * 0.05 * g), r2 = Math.max(4, h * 0.14 * g);

    ctx.save();
    ctx.globalAlpha = p.opacity;
    ctx.translate(cx, cy);
    ctx.rotate((p.rotation * Math.PI) / 180);

    if (useVec) {
      const P = vecPaths(), VB = LOGO_VEC.vb;
      ctx.scale(w / VB, h / VB);
      ctx.translate(-VB / 2, -VB / 2);

      if (g > 0.001) {
        ctx.save();
        ctx.shadowColor = `rgba(255,190,50,${Math.min(1, 0.85 * g)})`;
        ctx.shadowBlur = r2;
        ctx.fillStyle = LOGO_VEC.bronze;
        ctx.fill(P.sil);
        ctx.shadowColor = `rgba(255,240,190,${Math.min(1, 0.95 * g)})`;
        ctx.shadowBlur = r1;
        ctx.fill(P.sil);
        ctx.restore();
      }
      ctx.fillStyle = LOGO_VEC.bronze; ctx.fill(P.sil);
      ctx.fillStyle = LOGO_VEC.gold;   ctx.fill(P.gld);

      if (p.charge > 0.001) {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = p.opacity * Math.min(1, p.charge);
        ctx.fillStyle = "#fffdf2";
        ctx.fill(P.sil);
        ctx.restore();
      }
    } else {
      if (g > 0.001) {
        ctx.save();
        ctx.filter =
          `drop-shadow(0 0 ${r1}px rgba(255,240,190,${Math.min(1, 0.95 * g)})) ` +
          `drop-shadow(0 0 ${r2}px rgba(255,190,50,${Math.min(1, 0.8 * g)}))`;
        ctx.drawImage(img, -w / 2, -h / 2, w, h);
        ctx.restore();
      } else {
        ctx.drawImage(img, -w / 2, -h / 2, w, h);
      }
      if (p.charge > 0.001) {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = p.opacity * Math.min(1, p.charge);
        ctx.drawImage(silhouette(img, "#fffdf2"), -w / 2, -h / 2, w, h);
        ctx.restore();
      }
    }
    ctx.restore();
  }

  function drawText(ctx, p, W, H) {
    if (p.opacity <= 0 || !p.text) return;
    ctx.save();
    ctx.globalAlpha = p.opacity;
    ctx.translate(p.x * W, p.y * H);
    ctx.rotate((p.rotation * Math.PI) / 180);
    const size = p.size * H;
    ctx.font = `${p.italic ? "italic " : ""}${p.weight} ${size}px ${p.family}`;
    ctx.fillStyle = p.colour;
    ctx.textAlign = p.align;
    ctx.textBaseline = "middle";
    if (p.letterSpacing && "letterSpacing" in ctx) ctx.letterSpacing = `${p.letterSpacing}em`;
    ctx.fillText(p.text, 0, 0);
    ctx.restore();
  }

  /* ---------- frame composite ---------- */
  function drawFrame(ctx, st, frame, A) {
    const W = st.meta.width, H = st.meta.height;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, W, H);
    // meta.alpha keeps the ground transparent so the render carries a real alpha
    // channel for compositing. Otherwise lay down opaque black.
    if (!st.meta.alpha) {
      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, W, H);
    }
    ctx.restore();

    for (const L of st.layers) {
      if (!L.visible) continue;
      const p = resolve(L, frame);
      ctx.save();
      switch (L.type) {
        case "background": drawBackground(ctx, p, W, H, A); break;
        case "arc":        drawArc(ctx, p, W, H, A, p.__local, L.seed || 7); break;
        case "impact":     drawImpact(ctx, p, W, H, L.seed || 21); break;
        case "logo":       drawLogo(ctx, p, W, H, A); break;
        case "text":       drawText(ctx, p, W, H); break;
      }
      ctx.restore();
    }
  }

  /* ---------- default project: the reference, measured ----------
     Reference: 1280x720 @24fps, 51 frames (2.125s).
     Logo centre (0.8141, 0.4677); arc band y 0.4157; growth 1.0 -> 6.03 -> off frame.
     Rebuilt here at 1920x1080 @30fps, identical in seconds. */
  const FPS = 30, DUR = 104; // 3.467s — strike, charge, cover, then wipe off left

  const s = sec => Math.round(sec * FPS);

  function defaultState() {
    return {
      meta: { name: "bolt-strike", width: 1920, height: 1080, fps: FPS, durationFrames: DUR, alpha: false },
      layers: [
        {
          id: "bg", name: "Background", type: "background", visible: true, seed: 1,
          timeOffset: 0, speed: 1,
          props: { x: 0, y: 0, scale: 1, rotation: 0, opacity: 1, brightness: 1 },
          keys: { scale: [ { f: 0, v: 1.0, e: "easeOut" }, { f: DUR, v: 1.06, e: "linear" } ] },
        },
        {
          id: "arc", name: "Electric arc", type: "arc", visible: true, seed: 7,
          timeOffset: 0, speed: 1,
          props: {
            progress: 0, y: 0.416, xStart: -0.04, xEnd: 0.814,
            amplitude: 0.030, crackle: 0.004, segments: 54, thickness: 5.0,
            glow: 1, branches: 3, opacity: 1,
          },
          keys: {
            progress: [
              { f: s(0.10), v: 0.00, e: "easeIn" },
              { f: s(0.28), v: 0.16, e: "linear" },
              { f: s(0.60), v: 0.72, e: "easeOut" },
              { f: s(0.71), v: 1.00, e: "hold" },
            ],
            opacity: [
              { f: s(0.08), v: 0, e: "easeOut" },
              { f: s(0.16), v: 1, e: "hold" },
              { f: s(0.72), v: 1, e: "easeOut" },
              { f: s(0.94), v: 0, e: "hold" },
            ],
          },
        },
        {
          id: "impact", name: "Impact burst", type: "impact", visible: true, seed: 21,
          timeOffset: 0, speed: 1,
          props: { t: 0, x: 0.814, y: 0.4677, rays: 14, sparks: 34, size: 0.16, gravity: 0.9, opacity: 1 },
          keys: {
            t: [
              { f: s(0.70), v: 0.001, e: "easeOut" },
              { f: s(1.30), v: 0.999, e: "hold" },
            ],
          },
        },
        {
          id: "logo", name: "Thunderbolt logo", type: "logo", visible: true, seed: 3,
          timeOffset: 0, speed: 1,
          props: {
            x: 0.814, y: 0.4677, baseSize: 0.150, scale: 1, rotation: 0,
            glow: 0.15, charge: 0, opacity: 1, vector: 1,
          },
          keys: {
            // grows in place off the strike, reaches full-frame cover ~2.35s,
            // then holds size while it wipes off to the left.
            scale: [
              { f: s(0.00),  v: 1.00, e: "hold" },
              { f: s(1.125), v: 1.00, e: "easeIn" },
              { f: s(1.25),  v: 1.15, e: "easeIn" },
              { f: s(1.375), v: 1.44, e: "easeIn" },
              { f: s(1.50),  v: 1.98, e: "easeIn" },
              { f: s(1.625), v: 2.74, e: "easeIn" },
              { f: s(1.75),  v: 4.04, e: "expoIn" },
              { f: s(1.875), v: 6.03, e: "expoIn" },
              { f: s(2.00),  v: 10.0, e: "easeOut" },
              { f: s(2.20),  v: 30.0, e: "easeOut" },
              { f: s(2.50),  v: 74.0, e: "hold" },
              { f: DUR,      v: 74.0, e: "linear" },
            ],
            // grows in place on the right, drifts through frame centre as it
            // swells to a full-screen cover, then whips off the left edge
            x: [
              { f: s(0.00),  v: 0.814, e: "hold" },
              { f: s(1.90),  v: 0.814, e: "easeInOut" },
              { f: s(2.30),  v: 0.60,  e: "easeInOut" },
              { f: s(2.55),  v: 0.40,  e: "easeIn" },
              { f: s(2.80),  v: 0.10,  e: "easeIn" },
              { f: s(3.30),  v: -2.10, e: "linear" },
              { f: DUR,      v: -3.30, e: "linear" },
            ],
            glow: [
              { f: s(0.00),  v: 0.12, e: "hold" },
              { f: s(0.68),  v: 0.12, e: "easeOut" },
              { f: s(0.78),  v: 1.60, e: "easeOut" },
              { f: s(1.05),  v: 0.30, e: "easeIn" },
              { f: s(1.45),  v: 1.20, e: "easeOut" },
              { f: s(1.90),  v: 0.70, e: "easeOut" },
              { f: s(2.30),  v: 0.18, e: "linear" },
              { f: DUR,      v: 0.10, e: "linear" },
            ],
            charge: [
              { f: s(0.70),  v: 0.00, e: "easeOut" },
              { f: s(0.76),  v: 0.85, e: "easeIn" },
              { f: s(1.00),  v: 0.00, e: "hold" },
              { f: s(1.30),  v: 0.00, e: "easeOut" },
              { f: s(1.52),  v: 0.35, e: "easeIn" },
              { f: s(1.95),  v: 0.05, e: "linear" },
            ],
          },
        },
        {
          id: "text", name: "Text (off)", type: "text", visible: false, seed: 2,
          timeOffset: 0, speed: 1,
          props: {
            text: "GET IT FASTER", x: 0.075, y: 0.4677, size: 0.115,
            weight: 800, italic: 1, family: "Helvetica Neue, Helvetica, Arial, sans-serif",
            colour: "#F5B01E", align: "left", letterSpacing: 0, rotation: 0, opacity: 1,
          },
          keys: {},
        },
      ],
    };
  }

  /* Which props each layer type exposes, and how the UI should show them.
     [min, max, step, label] */
  const SCHEMA = {
    background: {
      x: [-0.5, 0.5, 0.001, "Position X"], y: [-0.5, 0.5, 0.001, "Position Y"],
      scale: [0.2, 4, 0.001, "Scale"], rotation: [-180, 180, 0.1, "Rotation"],
      opacity: [0, 1, 0.01, "Opacity"], brightness: [0, 3, 0.01, "Brightness"],
    },
    arc: {
      progress: [0, 1, 0.001, "Travel"], y: [0, 1, 0.001, "Band Y"],
      xStart: [-0.5, 1.5, 0.001, "Start X"], xEnd: [-0.5, 1.5, 0.001, "End X"],
      amplitude: [0, 0.2, 0.001, "Jaggedness"], crackle: [0, 0.05, 0.0005, "Crackle"],
      segments: [8, 160, 1, "Segments"], thickness: [0.2, 12, 0.1, "Thickness"],
      glow: [0, 3, 0.01, "Glow"], branches: [0, 12, 1, "Branches"],
      opacity: [0, 1, 0.01, "Opacity"],
    },
    impact: {
      t: [0, 1, 0.001, "Burst life"], x: [0, 1, 0.001, "Position X"], y: [0, 1, 0.001, "Position Y"],
      rays: [0, 40, 1, "Rays"], sparks: [0, 120, 1, "Sparks"], size: [0.01, 0.8, 0.005, "Size"],
      gravity: [-2, 3, 0.01, "Gravity"], opacity: [0, 1, 0.01, "Opacity"],
    },
    logo: {
      x: [-4, 4, 0.001, "Position X"], y: [-1, 2, 0.001, "Position Y"],
      baseSize: [0.01, 1, 0.001, "Base size"], scale: [0.05, 120, 0.01, "Scale (Z)"],
      vector: [0, 1, 1, "Vector (sharp)"],
      rotation: [-180, 180, 0.1, "Rotation"], glow: [0, 4, 0.01, "Glow"],
      charge: [0, 2, 0.01, "White-hot"], opacity: [0, 1, 0.01, "Opacity"],
    },
    text: {
      x: [0, 1, 0.001, "Position X"], y: [0, 1, 0.001, "Position Y"],
      size: [0.01, 0.5, 0.001, "Size"], weight: [100, 900, 100, "Weight"],
      italic: [0, 1, 1, "Italic"], letterSpacing: [-0.1, 0.5, 0.005, "Letter spacing"],
      rotation: [-180, 180, 0.1, "Rotation"], opacity: [0, 1, 0.01, "Opacity"],
    },
  };
  const TEXT_PROPS = new Set(["text", "family", "colour", "align"]);

  global.Bolt = { drawFrame, defaultState, SCHEMA, EASES, EASE_NAMES, TEXT_PROPS, resolve, sampleProp };
})(window);
