/* Bolt Strike — editor. Owns state + interaction. All drawing goes through Bolt.drawFrame. */
(function () {
  "use strict";
  const $ = s => document.querySelector(s);
  const el = (t, c, txt) => { const n = document.createElement(t); if (c) n.className = c; if (txt != null) n.textContent = txt; return n; };
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  const A = { bg: null, logo: null };
  let st = Bolt.defaultState();
  let sel = "arc";          // selected layer id
  let frame = 0;
  let playing = false, rafId = 0, lastT = 0, acc = 0;

  const cv = $("#cv"), ctx = cv.getContext("2d");   // alpha kept: transparent renders need it
  const refVid = $("#ref");

  /* ---------- boot ---------- */
  function loadImg(src) {
    return new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });
  }
  Promise.all([loadImg("/assets/background.png"), loadImg("/assets/logo.png")]).then(([b, l]) => {
    A.bg = b; A.logo = l;
    syncMeta(); buildLayers(); buildProps(); buildTracks(); resize(); draw();
  });

  /* ---------- state helpers ---------- */
  const layer = id => st.layers.find(l => l.id === id);
  const curLayer = () => layer(sel);
  function localFrame(L, f) { return (f - (L.timeOffset || 0)) * (L.speed == null ? 1 : L.speed); }
  function globalFrame(L, lf) { return lf / (L.speed == null || L.speed === 0 ? 1 : L.speed) + (L.timeOffset || 0); }

  function hasKeys(L, p) { return !!(L.keys[p] && L.keys[p].length); }
  function keyAt(L, p, lf) { return (L.keys[p] || []).find(k => Math.abs(k.f - lf) < 0.5); }
  function sortKeys(L, p) { L.keys[p].sort((a, b) => a.f - b.f); }

  function setKey(L, p, lf, v, e) {
    if (!L.keys[p]) L.keys[p] = [];
    const k = keyAt(L, p, lf);
    if (k) { k.v = v; if (e) k.e = e; }
    else L.keys[p].push({ f: Math.round(lf), v, e: e || "easeInOut" });
    sortKeys(L, p);
  }
  function delKey(L, p, lf) {
    if (!L.keys[p]) return;
    L.keys[p] = L.keys[p].filter(k => Math.abs(k.f - lf) >= 0.5);
    if (!L.keys[p].length) delete L.keys[p];
  }

  /* ---------- canvas ---------- */
  function resize() {
    cv.width = st.meta.width; cv.height = st.meta.height;
    const vp = $("#viewport").getBoundingClientRect();
    const pad = 18;
    const s = Math.min((vp.width - pad) / st.meta.width, (vp.height - pad) / st.meta.height, 1.5);
    const w = Math.max(80, Math.floor(st.meta.width * s)), h = Math.max(45, Math.floor(st.meta.height * s));
    $("#canvasWrap").style.width = w + "px";
    $("#canvasWrap").style.height = h + "px";
    cv.style.width = w + "px"; cv.style.height = h + "px";
  }
  window.addEventListener("resize", () => { resize(); draw(); });

  function draw() {
    Bolt.drawFrame(ctx, st, frame, A);
    const t = frame / st.meta.fps;
    $("#tc").textContent = `${t.toFixed(2)}s · f${frame}`;
    $("#scrub").value = frame;
    const pct = frame / Math.max(1, st.meta.durationFrames - 1);
    const tl = $(".timeline").getBoundingClientRect();
    const lane = document.querySelector(".lane");
    if (lane) {
      const lr = lane.getBoundingClientRect();
      $("#playhead").style.left = (lr.left - tl.left + pct * lr.width) + "px";
      $("#playhead").style.display = "";
    } else $("#playhead").style.display = "none";
    if (refVid.readyState >= 1 && +$("#refMix").value > 0) {
      const want = clamp(t, 0, (refVid.duration || 2.125) - 0.001);
      if (Math.abs(refVid.currentTime - want) > 0.02) refVid.currentTime = want;
    }
    document.querySelectorAll(".key").forEach(k => k.classList.toggle("sel", +k.dataset.f === frame));
  }

  function setFrame(f) { frame = clamp(Math.round(f), 0, st.meta.durationFrames - 1); draw(); refreshPropValues(); }

  /* ---------- transport ---------- */
  function tick(ts) {
    if (!playing) return;
    if (!lastT) lastT = ts;
    acc += (ts - lastT) / 1000; lastT = ts;
    const spf = 1 / st.meta.fps;
    while (acc >= spf) {
      acc -= spf;
      frame++;
      if (frame >= st.meta.durationFrames) frame = 0;
    }
    draw(); refreshPropValues();
    rafId = requestAnimationFrame(tick);
  }
  function play(on) {
    playing = on === undefined ? !playing : on;
    $("#bPlay").textContent = playing ? "❚❚" : "▶";
    cancelAnimationFrame(rafId); lastT = 0; acc = 0;
    if (playing) rafId = requestAnimationFrame(tick);
  }
  $("#bPlay").onclick = () => play();
  $("#scrub").oninput = e => { play(false); setFrame(+e.target.value); };
  document.addEventListener("keydown", e => {
    if (/input|textarea|select/i.test(e.target.tagName)) return;
    if (e.code === "Space") { e.preventDefault(); play(); }
    else if (e.key === "ArrowRight") { play(false); setFrame(frame + (e.shiftKey ? 10 : 1)); }
    else if (e.key === "ArrowLeft") { play(false); setFrame(frame - (e.shiftKey ? 10 : 1)); }
    else if (e.key === "Home") { play(false); setFrame(0); }
    else if (e.key === "End") { play(false); setFrame(st.meta.durationFrames - 1); }
  });
  $("#refMix").oninput = e => {
    const v = +e.target.value;
    $("#refMixV").textContent = v + "%";
    refVid.style.opacity = v / 100;
    if (v > 0 && refVid.readyState === 0) refVid.load();
    draw();
  };

  /* ---------- meta ---------- */
  function syncMeta() {
    $("#mW").value = st.meta.width; $("#mH").value = st.meta.height;
    $("#mFPS").value = st.meta.fps; $("#mDUR").value = st.meta.durationFrames;
    $("#mNAME").value = st.meta.name;
    $("#mALPHA").checked = !!st.meta.alpha;
    $("#canvasWrap").classList.toggle("alpha", !!st.meta.alpha);
    $("#scrub").max = st.meta.durationFrames - 1;
  }

  /* Transparent output: no opaque ground, and the background plate comes off,
     because the point is to composite this over footage in Premiere. */
  $("#mALPHA").onchange = e => {
    st.meta.alpha = e.target.checked;
    const bg = st.layers.find(l => l.type === "background");
    if (bg) bg.visible = !st.meta.alpha;
    syncMeta(); buildLayers(); buildProps(); draw();
  };
  [["#mW", "width"], ["#mH", "height"], ["#mFPS", "fps"], ["#mDUR", "durationFrames"]].forEach(([q, k]) => {
    $(q).onchange = e => {
      const v = Math.max(k === "durationFrames" ? 2 : 1, Math.round(+e.target.value) || st.meta[k]);
      st.meta[k] = v; syncMeta(); frame = clamp(frame, 0, st.meta.durationFrames - 1);
      resize(); buildTracks(); draw();
    };
  });
  $("#mNAME").onchange = e => { st.meta.name = (e.target.value || "bolt-strike").trim().replace(/[^\w.-]+/g, "-"); syncMeta(); };

  /* ---------- layers ---------- */
  function buildLayers() {
    const ul = $("#layerList"); ul.innerHTML = "";
    st.layers.forEach(L => {
      const li = el("li"); li.className = (L.id === sel ? "sel " : "") + (L.visible ? "on" : "");
      const eye = el("span", "eye", L.visible ? "●" : "○");
      eye.onclick = ev => { ev.stopPropagation(); L.visible = !L.visible; buildLayers(); draw(); };
      li.append(eye, el("span", "nm", L.name), el("span", "ty", L.type));
      li.onclick = () => { sel = L.id; buildLayers(); buildProps(); buildTracks(); draw(); };
      ul.appendChild(li);
    });
  }

  /* ---------- properties ---------- */
  function buildProps() {
    const L = curLayer(); if (!L) return;
    $("#propLayer").textContent = L.name;
    $("#pVis").checked = L.visible;
    $("#pSeed").value = L.seed || 0;
    $("#pOff").value = L.timeOffset || 0;
    $("#pSpd").value = L.speed == null ? 1 : L.speed;

    const host = $("#propList"); host.innerHTML = "";
    const schema = Bolt.SCHEMA[L.type] || {};

    // free-text props first (text layer)
    Object.keys(L.props).filter(p => Bolt.TEXT_PROPS.has(p)).forEach(p => {
      const d = el("div", "prop");
      const lab = el("div", "lab"); lab.append(el("span", null, p[0].toUpperCase() + p.slice(1)));
      const ctl = el("div", "ctl");
      let inp;
      if (p === "colour") { inp = el("input"); inp.type = "color"; inp.value = L.props[p]; }
      else if (p === "align") {
        inp = el("select");
        ["left", "center", "right"].forEach(o => { const op = el("option", null, o); op.value = o; inp.appendChild(op); });
        inp.value = L.props[p];
      } else { inp = el("input"); inp.type = "text"; inp.value = L.props[p]; }
      inp.oninput = () => { L.props[p] = inp.value; draw(); };
      ctl.appendChild(inp); d.append(lab, ctl); host.appendChild(d);
    });

    Object.keys(schema).forEach(p => {
      const [min, max, step, label] = schema[p];
      const d = el("div", "prop"); d.dataset.prop = p;

      const lab = el("div", "lab");
      lab.append(el("span", null, label));
      const right = el("div", "right");
      const num = el("input"); num.type = "number"; num.step = step; num.className = "pnum";
      const kf = el("button", "kf" + (hasKeys(L, p) ? " on" : "")); kf.textContent = "◆";
      kf.title = "Toggle a keyframe at the playhead";
      kf.onclick = () => {
        const lf = Math.round(localFrame(L, frame));
        if (keyAt(L, p, lf)) delKey(L, p, lf);
        else setKey(L, p, lf, Bolt.sampleProp(L, p, lf));
        buildProps(); buildTracks(); draw();
      };
      right.append(num, kf); lab.appendChild(right);

      const ctl = el("div", "ctl");
      const rng = el("input"); rng.type = "range"; rng.min = min; rng.max = max; rng.step = step;
      ctl.append(rng, /* number lives in the label row */);

      const apply = v => {
        v = clamp(+v, min, max);
        if (hasKeys(L, p)) setKey(L, p, Math.round(localFrame(L, frame)), v);
        else L.props[p] = v;
        rng.value = v; num.value = +v.toFixed(4);
        buildTracks(); draw();
      };
      rng.oninput = () => apply(rng.value);
      num.onchange = () => apply(num.value);

      d.append(lab, ctl);

      // ease selector for the key under the playhead
      if (hasKeys(L, p)) {
        const k = keyAt(L, p, Math.round(localFrame(L, frame)));
        if (k) {
          const e = el("div", "ease"); e.append(el("span", null, "ease out of this key"));
          const sl = el("select");
          Bolt.EASE_NAMES.forEach(n => { const o = el("option", null, n); o.value = n; sl.appendChild(o); });
          sl.value = k.e || "easeInOut";
          sl.onchange = () => { k.e = sl.value; draw(); };
          e.appendChild(sl); d.appendChild(e);
        }
      }
      host.appendChild(d);
    });
    refreshPropValues();
  }

  function refreshPropValues() {
    const L = curLayer(); if (!L) return;
    const lf = localFrame(L, frame);
    document.querySelectorAll("#propList .prop[data-prop]").forEach(d => {
      const p = d.dataset.prop;
      const v = Bolt.sampleProp(L, p, lf);
      const rng = d.querySelector('input[type=range]'), num = d.querySelector(".pnum");
      if (rng && document.activeElement !== rng) rng.value = v;
      if (num && document.activeElement !== num) num.value = +Number(v).toFixed(4);
      const kf = d.querySelector(".kf");
      if (kf) kf.classList.toggle("on", hasKeys(L, p));
    });
  }

  $("#pVis").onchange = e => { curLayer().visible = e.target.checked; buildLayers(); draw(); };
  $("#pSeed").onchange = e => { curLayer().seed = Math.round(+e.target.value) || 0; draw(); };
  $("#pOff").onchange = e => { curLayer().timeOffset = Math.round(+e.target.value) || 0; buildTracks(); draw(); };
  $("#pSpd").onchange = e => { curLayer().speed = +e.target.value || 1; buildTracks(); draw(); };

  /* ---------- timeline ---------- */
  function buildTracks() {
    const L = curLayer(); if (!L) return;
    $("#tlLayerName").textContent = L.name;
    const host = $("#tracks"); host.innerHTML = "";
    const schema = Bolt.SCHEMA[L.type] || {};
    Object.keys(schema).forEach(p => {
      const tr = el("div", "track");
      const tn = el("div", "tn");
      const kb = el("button", "kbtn" + (hasKeys(L, p) ? " on" : "")); kb.textContent = "◆";
      kb.onclick = () => {
        const lf = Math.round(localFrame(L, frame));
        if (keyAt(L, p, lf)) delKey(L, p, lf); else setKey(L, p, lf, Bolt.sampleProp(L, p, lf));
        buildProps(); buildTracks(); draw();
      };
      tn.append(kb, el("span", null, schema[p][3]));

      const lane = el("div", "lane" + (hasKeys(L, p) ? " haskeys" : ""));
      lane.dataset.prop = p;
      const D = Math.max(1, st.meta.durationFrames - 1);

      (L.keys[p] || []).forEach(k => {
        const gf = globalFrame(L, k.f);
        const kd = el("div", "key");
        kd.style.left = (clamp(gf / D, 0, 1) * 100) + "%";
        kd.dataset.f = Math.round(gf); kd.dataset.lf = k.f;
        kd.title = `f${Math.round(gf)} = ${(+k.v).toFixed(3)} (${k.e})`;
        kd.onmousedown = ev => startDragKey(ev, L, p, k, lane);
        kd.ondblclick = ev => { ev.stopPropagation(); delKey(L, p, k.f); buildProps(); buildTracks(); draw(); };
        lane.appendChild(kd);
      });

      lane.onclick = ev => {
        if (ev.target !== lane) return;
        const r = lane.getBoundingClientRect();
        const gf = Math.round(((ev.clientX - r.left) / r.width) * D);
        const lf = Math.round(localFrame(L, gf));
        setKey(L, p, lf, Bolt.sampleProp(L, p, lf));
        buildProps(); buildTracks(); draw();
      };

      tr.append(tn, lane); host.appendChild(tr);
    });
    draw();
  }

  function startDragKey(ev, L, p, k, lane) {
    ev.preventDefault(); ev.stopPropagation();
    const r = lane.getBoundingClientRect();
    const D = Math.max(1, st.meta.durationFrames - 1);
    const move = e => {
      const gf = clamp(Math.round(((e.clientX - r.left) / r.width) * D), 0, D);
      k.f = Math.round(localFrame(L, gf));
      sortKeys(L, p); buildTracks(); draw();
    };
    const up = () => { document.removeEventListener("mousemove", move); document.removeEventListener("mouseup", up); buildProps(); };
    document.addEventListener("mousemove", move); document.addEventListener("mouseup", up);
  }

  /* ---------- presets ---------- */
  $("#bPreset").onclick = () => {
    if (!confirm("Reset every layer to the measured reference defaults?")) return;
    st = Bolt.defaultState(); sel = "arc"; frame = 0;
    syncMeta(); buildLayers(); buildProps(); buildTracks(); resize(); draw();
  };
  $("#bSave").onclick = () => {
    const blob = new Blob([JSON.stringify(st, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = st.meta.name + ".json"; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };
  $("#bLoad").onclick = () => $("#fileIn").click();
  $("#fileIn").onchange = e => {
    const f = e.target.files[0]; if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      try {
        const j = JSON.parse(r.result);
        if (!j.meta || !j.layers) throw new Error("not a Bolt Strike preset");
        st = j; sel = st.layers[0].id; frame = 0;
        syncMeta(); buildLayers(); buildProps(); buildTracks(); resize(); draw();
      } catch (err) { alert("Could not load preset: " + err.message); }
      e.target.value = "";
    };
    r.readAsText(f);
  };

  /* ---------- render ---------- */
  const modal = $("#modal"), mdBar = $("#mdBar"), mdMsg = $("#mdMsg"), mdTitle = $("#mdTitle"), mdClose = $("#mdClose");
  mdClose.onclick = () => { modal.hidden = true; mdClose.hidden = true; };

  function toBlob(canvas) {
    return new Promise(res => canvas.toBlob(res, "image/png"));
  }

  $("#bRender").onclick = async () => {
    play(false);
    const off = document.createElement("canvas");
    off.width = st.meta.width; off.height = st.meta.height;
    const octx = off.getContext("2d");

    modal.hidden = false; mdClose.hidden = true; mdTitle.textContent = "Rendering";
    mdBar.style.width = "0%"; mdMsg.textContent = "Starting…";

    try {
      const r0 = await fetch("/render/start", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: st.meta.name, width: st.meta.width, height: st.meta.height,
          fps: st.meta.fps, frames: st.meta.durationFrames, alpha: !!st.meta.alpha,
        }),
      });
      if (!r0.ok) throw new Error(await r0.text());
      const { sid } = await r0.json();

      const N = st.meta.durationFrames;
      for (let f = 0; f < N; f++) {
        Bolt.drawFrame(octx, st, f, A);
        const blob = await toBlob(off);
        const rf = await fetch(`/render/frame?sid=${encodeURIComponent(sid)}&n=${f}`, { method: "POST", body: blob });
        if (!rf.ok) throw new Error("frame " + f + ": " + (await rf.text()));
        const pct = Math.round(((f + 1) / N) * 88);
        mdBar.style.width = pct + "%";
        mdMsg.textContent = `frame ${f + 1} / ${N}`;
      }

      mdMsg.textContent = "Encoding with ffmpeg…"; mdBar.style.width = "94%";
      const rz = await fetch(`/render/finish?sid=${encodeURIComponent(sid)}`, { method: "POST" });
      const out = await rz.json();
      if (!rz.ok || out.error) throw new Error(out.error || "encode failed");

      mdBar.style.width = "100%";
      mdTitle.textContent = "Rendered";
      mdMsg.textContent = out.path;
      window.__boltRender = { done: true, ok: true, path: out.path };
      // also save the preset that produced it
      fetch("/preset/save", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: out.stem, state: st }),
      }).catch(() => {});
      mdClose.hidden = false;
    } catch (err) {
      mdTitle.textContent = "Render failed";
      mdMsg.textContent = String(err.message || err);
      mdClose.hidden = false;
      window.__boltRender = { done: true, ok: false, error: String(err.message || err) };
    }
  };

  /* Automation hook: lets a script drive the tuner (headless render, tests).
     Everything here goes through the same code paths as the UI. */
  window.__bolt = {
    ready: () => !!(A.bg && A.logo),
    setFrame: f => { play(false); setFrame(f); },
    getFrame: () => frame,
    state: () => st,
    setState: j => { st = j; sel = st.layers[0].id; frame = 0; syncMeta(); buildLayers(); buildProps(); buildTracks(); resize(); draw(); },
    select: id => { sel = id; buildLayers(); buildProps(); buildTracks(); draw(); },
    render: () => { window.__boltRender = { done: false }; $("#bRender").click(); },
    renderStatus: () => window.__boltRender || null,
  };
})();
