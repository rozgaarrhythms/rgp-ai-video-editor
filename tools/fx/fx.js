/* ══════════════════════════════════════════════════════════════════
   RGP · Transition & Effect library
   window.RGP is injected by tools/fx/build.py
   ══════════════════════════════════════════════════════════════════ */
(function () {
"use strict";

var D = window.RGP;
var $  = function (s, r) { return (r || document).querySelector(s); };
var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

/* ── which engines need extra DOM ──────────────────────────────── */
var NEEDS_A2   = { splitpush: 1, centresplit: 1 };
var TEXT_WORDS = {
  kinetic: "RHYTHMS", typewriter: "ROZGAAR", karaoke: "EVERY WORD",
  textpop: "NOW", textshake: "LOUD", textglitch: "SIGNAL",
  lowerthird: "MANVENDRA<br><span style='font-weight:500;opacity:.7;font-size:.72em'>ROZGAAR RHYTHMS</span>",
  textfill: "RGP", textbehind: "BEHIND"
};

/* timeline diagram specs. v = video track blocks, a = audio track blocks,
   each block = [class, label, flexGrow]. note = the one line that explains it. */
var TL = {
  tl_hard:    { v: [["tlA","A",1],["tlB","B",1]], a: [["tlA","A",1],["tlB","B",1]], note:"one frame to the next" },
  tl_matchg:  { v: [["tlA","○ A",1],["tlB","○ B",1]], a: [["tlA","",1],["tlB","",1]], note:"same shape, both sides" },
  tl_matcha:  { v: [["tlA","A →",1],["tlB","→ B",1]], a: [["tlA","",1],["tlB","",1]], note:"cut inside the movement" },
  tl_matchau: { v: [["tlA","A",1],["tlB","B",1]], a: [["tlA","♪",1],["tlB","♪",1]], note:"one sound becomes another" },
  tl_invis:   { v: [["tlA","A",1],["tlC","≋",0.14],["tlB","B",1]], a: [["tlA","",1.07],["tlB","",1.07]], note:"join hidden inside a blur" },
  tl_jump:    { v: [["tlA","A",1],["gap","",0],["tlA","A",1]], a: [["tlA","",1],["gap","",0],["tlA","",1]], note:"time removed, framing kept" },
  tl_j:       { v: [["tlA","A",1.35],["tlB","B",0.65]], a: [["tlA","",0.65],["tlB","♪ B",1.35]], note:"audio arrives first" },
  tl_l:       { v: [["tlA","A",0.65],["tlB","B",1.35]], a: [["tlA","♪ A",1.35],["tlB","",0.65]], note:"audio stays behind" },
  tl_cut:     { v: [["tlA","A",0.8],["tlC","B-ROLL",0.7],["tlA","A",0.8]], a: [["tlA","♪ A",1]], note:"picture leaves, sound does not" },
  tl_smash:   { v: [["tlA","LOUD",1],["tlB","QUIET",1]], a: [["tlA","▮▮▮▮",1],["tlB","▁▁▁▁",1]], note:"no easing, all contrast" },
  tl_cross:   { v: [["tlA","A",1],["tlB","B",1],["tlA","A",1],["tlB","B",1]], a: [["tlA","",1],["tlB","",1],["tlA","",1],["tlB","",1]], note:"two threads, alternating" },
  tl_action:  { v: [["tlA","A →",1],["tlB","→ B",1]], a: [["tlA","",1],["tlB","",1]], note:"motion carries the eye over" },
  tl_freeze:  { v: [["tlA","A",0.8],["tlC","▮ HOLD",0.9],["tlB","B",0.8]], a: [["tlA","",1],["tlB","",1.5]], note:"one frame, held" },
  tl_beat:    { v: [["tlA","A",1],["tlB","B",1],["tlA","C",1],["tlB","D",1]], a: [["tlA","♪",1],["tlB","♪",1],["tlA","♪",1],["tlB","♪",1]], beats:1, note:"every cut on an accent" },
  tl_fade:    { v: [["tlA","A",1],["tlC","▓",0.35],["tlB","B",1]], a: [["tlA","",1],["tlC","",0.35],["tlB","",1]], note:"down, black, up" },
  tl_ramp:    { v: [["tlC","SLOW",1.5],["tlB","FAST",0.4],["tlC","SLOW",1.5]], a: [["tlA","♪",1]], ramp:1, note:"speed curve, not a cut" },
  tl_slow:    { v: [["tlA","A",0.55],["tlC","S  T  R  E  T  C  H  E  D",2.2]], a: [["tlA","♪",1]], note:"same frames, more time" },
  tl_rev:     { v: [["tlA","A",1],["tlC","◄ ◄ ◄",0.7],["tlB","B",1]], a: [["tlA","♪",1]], note:"the tail, backwards" },
  tl_optflow: { v: [["tlA","F1",1],["tlC","+",0.4],["tlA","F2",1],["tlC","+",0.4],["tlA","F3",1]], a: [["tlA","♪",1]], note:"invented frames between real ones" },
  tl_timedisp:{ v: [["tlA","t-2",1],["tlC","t-1",1],["tlB","t",1]], a: [["tlA","♪",1]], note:"each band a different moment" }
};

/* effects whose demo is a diagram, not a picture */
var TIME_MAP = {
  freeze:"tl_freeze", freezecut:"tl_freeze", speedrampfx:"tl_ramp", slowmo:"tl_slow",
  reverse:"tl_rev", optflow:"tl_optflow", timedisp:"tl_timedisp",
  /* transitions that are also purely a change in the rate of time */
  freeze2m:"tl_freeze", speedramp:"tl_ramp", revcut:"tl_rev", opticalflow:"tl_optflow"
};

/* ── stage construction ────────────────────────────────────────── */
function engineOf(e) { return TIME_MAP[e.engine] || e.engine; }

function tlHTML(spec) {
  function row(blocks, label, cls) {
    var h = '<div class="tlrow ' + (cls || "") + '"><span class="tllab">' + label + "</span>";
    blocks.forEach(function (b) {
      if (b[0] === "gap") { h += '<span class="tlgap"></span>'; return; }
      h += '<span class="tlblk ' + b[0] + '" style="flex-grow:' + b[2] + '">' + b[1] + "</span>";
    });
    if (label === "V") h += '<span class="tlhead"></span>';
    if (spec.beats) h += '<span class="tlbeat"></span>';
    return h + "</div>";
  }
  return row(spec.v, "V", "") + row(spec.a, "A", "tlau") +
         '<p class="tlnote">' + spec.note + "</p>";
}

function stageHTML(e, big) {
  var eng = engineOf(e), style = "", i;
  var p = e.params || {};
  for (i in p) style += i + ":" + p[i] + ";";
  if (big) style += "--dur:2s;";

  var attrs = ' data-e="' + eng + '" style="' + style + '"';
  if (p["--axis"]) attrs += ' data-axis="' + p["--axis"] + '"';
  if (p["--shape"]) attrs += ' data-shape="' + p["--shape"] + '"';
  if (p["--tint"]) attrs += ' data-tint="' + p["--tint"] + '"';

  if (TL[eng]) return '<div class="stg tl"' + attrs + ">" + tlHTML(TL[eng]) + "</div>";

  var inner = "";
  if (big && e.kind === "tr") {
    inner += '<video class="l a" src="' + D.media.clipA + '" muted loop playsinline autoplay></video>';
    inner += '<video class="l b" src="' + D.media.clipB + '" muted loop playsinline autoplay></video>';
  } else if (big) {
    inner += '<video class="l a" src="' + D.media.clipA + '" muted loop playsinline autoplay></video>';
    inner += '<i class="l b"></i>';
  } else {
    inner += '<i class="l a"></i><i class="l b"></i>';
  }
  if (NEEDS_A2[eng]) inner += '<i class="l a2"></i>';
  inner += '<i class="ov">' + (TEXT_WORDS[eng] || "") + "</i>";
  return '<div class="stg"' + attrs + ">" + inner + "</div>";
}

/* ── card ──────────────────────────────────────────────────────── */
function cardHTML(e) {
  return '<article class="card" data-id="' + e.id + '" tabindex="0">' +
    stageHTML(e, false) +
    '<div class="cmeta"><h4>' + e.name + "</h4>" +
    '<div class="crow"><span class="cid">' + e.id + "</span>" +
    '<span class="dots" title="How loud it is: ' + e.intensity + ' of 5">' + dots(e.intensity) + "</span></div></div></article>";
}
function dots(n) {
  var s = "", i;
  for (i = 1; i <= 5; i++) s += '<i class="' + (i <= n ? "on" : "") + '"></i>';
  return s;
}

/* ── build the two tabs ────────────────────────────────────────── */
var ALL = D.transitions.concat(D.effects);
var BY_ID = {};
ALL.forEach(function (e) { BY_ID[e.id] = e; });

function renderTab(kind) {
  var host = $("#pane-" + kind), out = "";
  var fams = kind === "tr" ? D.famTr : D.famFx;
  fams.forEach(function (f) {
    out += '<section class="fam" data-fam="' + f.slug + '" data-kind="' + kind + '">' +
      '<header class="famhead"><h3>' + f.name + '</h3><span class="famn">' + f.items.length + '</span>' +
      "<p>" + f.blurb + "</p></header><div class=\"grid\">";
    f.items.forEach(function (id) { out += cardHTML(BY_ID[id]); });
    out += "</div></section>";
  });
  host.innerHTML = out;
}
renderTab("tr");
renderTab("fx");

/* ── run animations only where they can be seen ────────────────── */
var io = new IntersectionObserver(function (rows) {
  rows.forEach(function (r) { r.target.classList.toggle("run", r.isIntersecting); });
}, { rootMargin: "220px 0px" });
$$(".stg").forEach(function (s) { io.observe(s); });

/* ── filtering ─────────────────────────────────────────────────── */
var q = "", famF = "", intF = 0, appF = "";

function matches(e, useFam) {
  if (q) {
    var hay = (e.name + " " + e.family + " " + e.id + " " + e.use + " " + e.aliasText).toLowerCase();
    if (hay.indexOf(q) < 0) return false;
  }
  if (useFam && famF && e.famSlug !== famF) return false;
  if (intF && e.intensity > intF) return false;
  if (appF && !(e.apps[appF] && e.apps[appF] !== "n/a")) return false;
  return true;
}

/* Both panes are counted every time, so a search that only hits the other tab
   still shows up on its label. Family chips belong to the visible tab only. */
function applyFilters() {
  var active = $(".pane.on").id.slice(5), shown = { tr: 0, fx: 0 };
  ["tr", "fx"].forEach(function (kind) {
    var pane = $("#pane-" + kind), live = kind === active;
    $$(".fam", pane).forEach(function (sec) {
      var n = 0;
      $$(".card", sec).forEach(function (c) {
        var ok = matches(BY_ID[c.dataset.id], live);
        c.hidden = !ok;
        if (ok) n++;
      });
      sec.hidden = n === 0;
      $(".famn", sec).textContent = n;
      shown[kind] += n;
    });
  });
  $$(".tab").forEach(function (t) { $("span", t).textContent = shown[t.dataset.t]; });
  $("#count").textContent = shown[active];
  var other = active === "tr" ? "fx" : "tr";
  $("#elsewhere").textContent = (q && shown[other]) ?
    ("· " + shown[other] + " more under " + (other === "tr" ? "transitions" : "video effects")) : "";
}

$("#q").addEventListener("input", function (ev) { q = ev.target.value.trim().toLowerCase(); applyFilters(); });
$$("[data-int]").forEach(function (b) {
  b.addEventListener("click", function () {
    $$("[data-int]").forEach(function (x) { x.classList.remove("on"); });
    if (intF === +b.dataset.int) { intF = 0; } else { intF = +b.dataset.int; b.classList.add("on"); }
    applyFilters();
  });
});
$("#app").addEventListener("change", function (ev) { appF = ev.target.value; applyFilters(); });

function buildFamChips() {
  var kind = $(".pane.on").id.slice(5);
  var fams = kind === "tr" ? D.famTr : D.famFx;
  $("#fams").innerHTML = '<button class="chip on" data-fam="">All ' + fams.length + " families</button>" +
    fams.map(function (f) { return '<button class="chip" data-fam="' + f.slug + '">' + f.name + "</button>"; }).join("");
  $$("#fams .chip").forEach(function (b) {
    b.addEventListener("click", function () {
      $$("#fams .chip").forEach(function (x) { x.classList.remove("on"); });
      b.classList.add("on");
      famF = b.dataset.fam;
      applyFilters();
      if (famF) { var s = $('.pane.on .fam[data-fam="' + famF + '"]'); if (s) s.scrollIntoView({ behavior: "smooth", block: "start" }); }
    });
  });
}

/* ── tabs ──────────────────────────────────────────────────────── */
$$(".tab").forEach(function (t) {
  t.addEventListener("click", function () {
    $$(".tab").forEach(function (x) { x.classList.remove("on"); x.setAttribute("aria-selected", "false"); });
    t.classList.add("on"); t.setAttribute("aria-selected", "true");
    $$(".pane").forEach(function (p) { p.classList.remove("on"); });
    $("#pane-" + t.dataset.t).classList.add("on");
    famF = "";
    buildFamChips();
    applyFilters();
    window.scrollTo({ top: $(".controls").offsetTop - 70, behavior: "smooth" });
  });
});
buildFamChips();
applyFilters();

/* ── detail drawer ─────────────────────────────────────────────── */
var dr = $("#drawer"), drBody = $("#drbody"), lastFocus = null;

var APPNAMES = { pr: "Premiere Pro", ae: "After Effects", dvr: "DaVinci Resolve", fcp: "Final Cut Pro", cc: "CapCut", ff: "ffmpeg / filtergraph" };

function openDrawer(id) {
  var e = BY_ID[id];
  lastFocus = document.activeElement;
  var apps = "";
  ["pr", "ae", "dvr", "fcp", "cc", "ff"].forEach(function (k) {
    var v = e.apps[k] || "n/a";
    apps += '<div class="ar' + (v === "n/a" ? " off" : "") + '"><dt>' + APPNAMES[k] + "</dt><dd>" + v + "</dd></div>";
  });
  var axes = "";
  for (var a in e.axes) axes += '<span class="ax">' + a + ' <b>' + e.axes[a] + "</b></span>";
  var aka = (e.aka && e.aka.length)
    ? '<p class="aka"><b>Also sold as</b> ' + e.aka.join(", ") +
      ' <span>&mdash; CapCut names, not industry terms</span></p>' : "";

  drBody.innerHTML =
    '<div class="drtop">' +
      '<div class="drstage">' + stageHTML(e, true) + '<span class="drhint">your own footage, real clips</span></div>' +
      '<div class="drhead">' +
        '<span class="cid big">' + e.id + "</span>" +
        "<h2>" + e.name + "</h2>" +
        '<p class="drfam">' + e.family + " · " + (e.kind === "tr" ? "Transition" : "Effect") + '</p>' +
        '<p class="druse">' + e.use + "</p>" +
        (e.avoid ? '<p class="dravoid"><b>Do not use it</b> ' + e.avoid + "</p>" : "") + aka +
        '<div class="drdots">Loudness <span class="dots">' + dots(e.intensity) + "</span></div>" +
        '<div class="drcall"><label>Call it like this</label>' +
          '<code id="callsyn">RGP: ' + e.call + "</code>" +
          '<button class="copy" data-copy="RGP: ' + e.call + '">copy</button></div>' +
      "</div>" +
    "</div>" +
    '<div class="drcols">' +
      '<section><h5>Where it lives, by software</h5><dl class="apps">' + apps + "</dl></section>" +
      '<section><h5>Parameters that actually change it</h5><div class="axes">' + axes + "</div>" +
        '<p class="axnote">' + e.variants.toLocaleString() + " distinct settings of this one mechanism.</p></section>" +
      '<section><h5>House rules</h5><p class="house">' + e.house + "</p></section>" +
    "</div>";

  dr.hidden = false;
  document.body.style.overflow = "hidden";
  $$(".stg", dr).forEach(function (s) { s.classList.add("run"); });
  $(".drclose").focus();
}

function closeDrawer() {
  dr.hidden = true;
  drBody.innerHTML = "";
  document.body.style.overflow = "";
  if (lastFocus) lastFocus.focus();
}

document.addEventListener("click", function (ev) {
  var c = ev.target.closest(".card");
  if (c) { openDrawer(c.dataset.id); return; }
  if (ev.target.closest(".drclose") || ev.target.classList.contains("drscrim")) { closeDrawer(); return; }
  var cp = ev.target.closest(".copy");
  if (cp) {
    navigator.clipboard.writeText(cp.dataset.copy);
    cp.textContent = "copied";
    setTimeout(function () { cp.textContent = "copy"; }, 1400);
  }
});
document.addEventListener("keydown", function (ev) {
  if (ev.key === "Escape" && !dr.hidden) closeDrawer();
  if (ev.key === "Enter" && document.activeElement.classList.contains("card")) openDrawer(document.activeElement.dataset.id);
  if (ev.key === "/" && document.activeElement !== $("#q")) { ev.preventDefault(); $("#q").focus(); }
});

/* ── global motion controls ────────────────────────────────────── */
$("#pause").addEventListener("click", function () {
  var p = document.body.classList.toggle("paused");
  this.textContent = p ? "▶  play motion" : "❚❚  pause motion";
  this.setAttribute("aria-pressed", p ? "true" : "false");
});
$("#speed").addEventListener("input", function (ev) {
  document.documentElement.style.setProperty("--gdur", ev.target.value + "s");
  $("#speedv").textContent = (+ev.target.value).toFixed(1) + "s";
});
if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  document.body.classList.add("paused");
  $("#pause").textContent = "▶  play motion";
}

/* ── theme ─────────────────────────────────────────────────────── */
$("#theme").addEventListener("click", function () {
  var r = document.documentElement;
  var now = r.getAttribute("data-theme");
  var next = now === "light" ? "dark" : now === "dark" ? "" : "light";
  if (next) r.setAttribute("data-theme", next); else r.removeAttribute("data-theme");
  this.textContent = next === "light" ? "◐ light" : next === "dark" ? "◑ dark" : "◒ system";
  try { localStorage.setItem("rgp-theme", next); } catch (x) {}
});
try {
  var t = localStorage.getItem("rgp-theme");
  if (t) { document.documentElement.setAttribute("data-theme", t); $("#theme").textContent = t === "light" ? "◐ light" : "◑ dark"; }
} catch (x) {}

})();
