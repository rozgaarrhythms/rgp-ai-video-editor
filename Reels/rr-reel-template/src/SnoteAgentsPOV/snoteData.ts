// Exact SNOTE 60fps timeline & hero trajectory ported from SNOTE/showreel/src/hero.ts & timeline.json

export const SNOTE_TL = {
  fps: 60,
  bpm: 120,
  width: 1920,
  height: 1080,
  renderFrames: 2400,
  s1: {
    start: 0,
    end: 360,
    screenIn: 0,
    slap: 30,
    typeAt: 44,
    typeRate: 3,
    text: 'finish the thing.',
    slams: [120, 150, 180, 210],
    slamTitles: ['untitled (47)', 'todo-FINAL-v2', 'ideas??', 'DO NOT FORGET'],
    whips: [240, 255, 270],
    whipDur: 14,
    question: 280,
  },
  s2: {
    start: 360,
    blast: 360,
    land: 398,
    eyesOpen: 404,
    letters: [420, 435, 450, 465],
    lock: 480,
    tagline: 500,
    out: 588,
  },
  s3: {
    start: 600,
    morph: 604,
    screenIn: 616,
    copy: 630,
    tucks: [690, 705, 720, 735],
    whips: [780, 810, 840],
    whipDur: 20,
    fullscreen: 858,
  },
  s4: {
    start: 900,
    pullback: 900,
    copies: [915, 945, 975],
    tabs: 975,
    stillThere: 1035,
    stop: 1080,
    brow: 1098,
    judging: 1086,
    resume: 1140,
    exit: 1140,
  },
  s5: {
    start: 1200,
    button: 1200,
    copy: 1210,
    cursorIn: 1240,
    click: 1276,
    peel: 1284,
    rip: 1316,
    onPurpose: 1350,
    out: 1422,
  },
  s6: {
    start: 1440,
    copy1: 1446,
    write: 1452,
    tick: 1470,
    strike: 1482,
    copy2: 1500,
    tension: 1528,
    tear: 1560,
    curtains: 1604,
  },
  s7: {
    start: 1630,
    line1: 1640,
    line2: 1686,
    drop: 1760,
    land: 1800,
    lineY: 800,
  },
  s8: {
    start: 1920,
    textOut: 1924,
    hop: 1930,
    slot: 1968,
    letters: [1980, 1995, 2010, 2025],
    lock: 2040,
    pill: 2070,
    comment: 2130,
    riser: 2200,
    hit: 2280,
    blinks: [2046, 2296, 2352],
  },
};

export const clamp01 = (t: number) => (t < 0 ? 0 : t > 1 ? 1 : t);
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export const ease = {
  cubicIn: (t: number) => t * t * t,
  cubicOut: (t: number) => 1 - Math.pow(1 - t, 3),
  cubicInOut: (t: number) =>
    t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,
  quintOut: (t: number) => 1 - Math.pow(1 - t, 5),
  quintInOut: (t: number) =>
    t < 0.5 ? 16 * t * t * t * t * t : 1 - Math.pow(-2 * t + 2, 5) / 2,
  expoOut: (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t)),
  backOut: (t: number) => {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  },
};

export type Key = {
  at: number;
  dur: number;
  v: number;
  fn?: (t: number) => number;
};

export const prog = (
  f: number,
  at: number,
  dur: number,
  fn: (t: number) => number = ease.cubicOut,
) => fn(clamp01((f - at) / Math.max(1e-6, dur)));

export const track = (f: number, v0: number, keys: Key[]) => {
  let v = v0;
  for (const k of keys) {
    if (f <= k.at) break;
    const p = prog(f, k.at, k.dur, k.fn ?? ease.quintInOut);
    v = mix(v, k.v, p);
  }
  return v;
};

export const spring = (df: number, period = 6, damp = 0.5) => {
  if (df <= 0 || df > 90) return 0;
  return Math.sin((df / period) * Math.PI) * Math.exp((-df * damp) / 10);
};

// Camera & world helpers from SNOTE/showreel/src/cams.ts
export const S1_SCREEN = { w: 1220, h: 740 };
export const S1_NOTE = { x: 240, y: -40 };
export const MON = { w: 1120, h: 680, gap: 1260 };
export const NOTE_WORLD = { x: 290, y: -70 };

export const s1Cam = (f: number) => {
  const push = prog(f, 52, 62, ease.quintInOut);
  const pull = prog(f, 224, 34, ease.quintInOut);
  const z = Math.exp(mix(0, Math.log(1.55), push) + mix(0, Math.log(1 / 1.55), pull));
  const cx = mix(0, S1_NOTE.x * 0.72, push * (1 - pull));
  const cy = mix(55, S1_NOTE.y * 0.65 + 30, push * (1 - pull));
  return { cx, cy, z };
};

export const s34Cam = (f: number) => {
  const pull = prog(f, 900, 62, ease.quintInOut);
  const push = prog(f, 1048, 36, ease.quintInOut);
  const z = Math.exp(
    mix(0, Math.log(0.41), pull) + mix(0, Math.log(1.65 / 0.41), push),
  );
  const cx = mix(NOTE_WORLD.x - (1250 - 960), 0, pull * (1 - push)) + push * NOTE_WORLD.x * 0.12;
  const cy = mix(NOTE_WORLD.y - (470 - 540), -50, pull * (1 - push)) + push * (NOTE_WORLD.y - 20);
  return { cx, cy, z };
};

export const toFrame = (cam: { cx: number; cy: number; z: number }, wx: number, wy: number) => ({
  x: 960 + (wx - cam.cx) * cam.z,
  y: 540 + (wy - cam.cy) * cam.z,
});

const logoNote = (cx: number, cy: number, k: number) => ({
  x: cx - 32 * k,
  y: cy + 4 * k,
  size: 162 * k,
  rot: -4,
});

const HERO_FROM = 372;
const TAKEOVER = (() => {
  const cam = s1Cam(HERO_FROM);
  const p = toFrame(cam, S1_NOTE.x, S1_NOTE.y);
  return { x: p.x, y: p.y, sc: cam.z };
})();

const O2 = logoNote(960, 470, 1.75);
const O8 = logoNote(960, 440, 1.6);
const PIN = { x: 1250, y: 470 };
const S5POS = { x: 1400, y: 560, sc: 1.7, rot: 4 };
const S6POS = { x: 960, y: 590, sc: 1.5 };
const S7POS = { x: 960, y: 650 };

const camAt = (f: number) => {
  const cam = s34Cam(f);
  const p = toFrame(cam, NOTE_WORLD.x, NOTE_WORLD.y);
  return { x: p.x, y: p.y, sc: cam.z };
};
const HANDOFF = camAt(SNOTE_TL.s4.exit - 1);
const K = (at: number, dur: number, v: number, fn = ease.quintInOut): Key => ({ at, dur, v, fn });

const X_KEYS: Key[] = [
  K(HERO_FROM, 24, 960, ease.cubicInOut),
  K(418, 24, O2.x),
  K(600, 56, PIN.x),
  K(SNOTE_TL.s4.exit - 1, 1, HANDOFF.x, (t) => t),
  K(SNOTE_TL.s4.exit, 56, S5POS.x),
  K(1428, 32, S6POS.x),
  K(SNOTE_TL.s7.drop - 4, 1, S7POS.x, (t) => t),
  K(SNOTE_TL.s8.hop + 10, 28, O8.x, ease.cubicInOut),
];

const Y_KEYS: Key[] = [
  K(HERO_FROM, 24, 520, ease.cubicInOut),
  K(418, 24, O2.y),
  K(600, 56, PIN.y),
  K(SNOTE_TL.s4.exit - 1, 1, HANDOFF.y, (t) => t),
  K(SNOTE_TL.s4.exit, 56, S5POS.y),
  K(1428, 32, S6POS.y),
  K(SNOTE_TL.s7.drop - 4, 1, -260, (t) => t),
  K(SNOTE_TL.s7.drop, SNOTE_TL.s7.land - SNOTE_TL.s7.drop, S7POS.y, ease.cubicIn),
  K(SNOTE_TL.s8.hop + 10, 28, O8.y, ease.cubicInOut),
];

const SC_KEYS: Key[] = [
  K(HERO_FROM, 26, 1.35, ease.cubicIn),
  K(418, 24, O2.size / 300),
  K(600, 56, 1),
  K(SNOTE_TL.s4.exit - 1, 1, HANDOFF.sc, (t) => t),
  K(SNOTE_TL.s4.exit, 56, S5POS.sc),
  K(1428, 32, S6POS.sc),
  K(SNOTE_TL.s7.drop - 4, 1, 1, (t) => t),
  K(SNOTE_TL.s8.hop + 10, 28, O8.size / 300, ease.cubicInOut),
];

const ROT_KEYS: Key[] = [
  K(HERO_FROM, 10, -14, ease.quintOut),
  K(HERO_FROM + 10, 16, 0, ease.cubicInOut),
  K(418, 24, O2.rot),
  K(600, 56, 0),
  K(SNOTE_TL.s4.exit, 56, S5POS.rot),
  K(1428, 32, 0),
  K(SNOTE_TL.s7.drop - 4, 1, 7, (t) => t),
  K(SNOTE_TL.s7.drop, 40, 0, ease.cubicInOut),
  K(SNOTE_TL.s8.hop + 10, 28, O8.rot, ease.cubicInOut),
];

const SQUASH: [number, number][] = [
  [398, 0.2],
  [435, 0.05],
  [450, 0.05],
  [465, 0.05],
  [480, 0.09],
  [1276, 0.05],
  [1316, -0.1],
  [1800, 0.24],
  [1968, 0.16],
  [1995, 0.04],
  [2010, 0.04],
  [2025, 0.04],
  [2040, 0.09],
  [2280, -0.14],
];

export type HeroState = {
  vis: boolean;
  x: number;
  y: number;
  sc: number;
  rot: number;
  sx: number;
  sy: number;
  w: number;
  h: number;
  tear: number;
  halvesOpen: number;
};

export function heroAt60(f: number): HeroState {
  if (f < HERO_FROM) {
    // In S1 (f = 22..372), the note lives on Desktop 1 inside the floating Mac screen
    const cam = s1Cam(f);
    const whip = track(
      f,
      0,
      [
        ...SNOTE_TL.s1.whips.map((w, i) => ({
          at: w,
          dur: SNOTE_TL.s1.whipDur,
          v: -(i + 1) * S1_SCREEN.w,
          fn: ease.quintInOut,
        })),
        { at: 360, dur: 12, v: 0, fn: ease.expoOut },
      ],
    );
    const rise = (1 - prog(f, 0, 42, ease.expoOut)) * 320;
    const p = toFrame(cam, S1_NOTE.x + whip, S1_NOTE.y);
    const slapIn = prog(f, 22, 8, ease.cubicIn);
    const sq = spring(f - 30, 6, 0.5) * 0.16 * (f >= 30 ? 1 : 0);
    const sc = cam.z * mix(1.5, 1, slapIn);
    return {
      vis: f >= 22,
      x: p.x,
      y: p.y + rise,
      sc,
      rot: 0,
      sx: 1 + sq * 0.75,
      sy: 1 - sq,
      w: 320 * sc,
      h: 240 * sc,
      tear: 0,
      halvesOpen: 0,
    };
  }

  let x = track(f, TAKEOVER.x, X_KEYS);
  let y = track(f, TAKEOVER.y, Y_KEYS);
  let sc = track(f, TAKEOVER.sc, SC_KEYS);
  let rot = track(f, 0, ROT_KEYS);

  if (f >= SNOTE_TL.s4.pullback && f < SNOTE_TL.s4.exit) {
    const p = camAt(f);
    x = p.x;
    y = p.y;
    sc = p.sc;
  }

  for (const [i, t] of SNOTE_TL.s3.tucks.entries()) {
    rot += spring(f - t - 6, 6, 0.55) * (i % 2 ? 1.4 : -1.4);
  }
  for (const w of SNOTE_TL.s3.whips) {
    const hit = w + SNOTE_TL.s3.whipDur * 0.6;
    rot += spring(f - hit, 7, 0.5) * 1.8;
    x += spring(f - hit, 7, 0.5) * -9;
  }

  if (f >= 1200 && f < 1440) {
    y += Math.sin(((f - 1200) / 60) * Math.PI) * 6;
  }
  const tension =
    prog(f, SNOTE_TL.s6.tension, SNOTE_TL.s6.tear - SNOTE_TL.s6.tension, ease.cubicIn) *
    (f < SNOTE_TL.s6.tear ? 1 : 0);
  x += Math.sin(f * 1.9) * 6 * tension;
  rot += Math.cos(f * 2.3) * 2 * tension;

  const hopT = prog(f, SNOTE_TL.s8.hop + 10, 28, (t) => t);
  if (hopT > 0 && hopT < 1) y -= Math.sin(hopT * Math.PI) * 150;
  const jumpT = (f - SNOTE_TL.s8.hit) / 22;
  if (jumpT > 0 && jumpT < 1) y -= Math.sin(jumpT * Math.PI) * 26;

  let q = 0;
  for (const [at, amp] of SQUASH) q += amp * spring(f - at, 6, 0.5);
  const sx = 1 + q * 0.75;
  const sy = 1 - q;

  const morph = clamp01(
    track(f, 1, [
      K(HERO_FROM + 2, 22, 0, ease.cubicInOut),
      K(SNOTE_TL.s3.morph, 52, 1),
      K(SNOTE_TL.s4.exit, 52, 0),
    ]),
  );

  const w = mix(300, 320, morph) * sc;
  const h = mix(300, 240, morph) * sc;
  const tear = f >= SNOTE_TL.s6.tear && f < SNOTE_TL.s7.drop - 4 ? 1 : 0;
  const open = prog(f, SNOTE_TL.s6.tear, 18, ease.backOut);
  const curt = prog(f, SNOTE_TL.s6.curtains, 60, ease.cubicInOut);
  const halvesOpen = mix(80 * open, 1500, curt);

  const vis = !(f >= SNOTE_TL.s6.curtains + 60 && f < SNOTE_TL.s7.drop - 4);
  return { vis, x, y, sc, rot, sx, sy, w, h, tear, halvesOpen };
}

export type MediaPoolItem = {
  id: string;
  name: string;
  tc: string;
  color: string;
  activeRanges: [number, number][]; // in seconds (0..40)
  barColor: string;
};

export const MEDIA_POOL_ITEMS: MediaPoolItem[] = [
  {
    id: 'master',
    name: 'SNOTE_Showreel_Master_60fps.mp4',
    tc: '00:00:00:00',
    color: '#A8B2C8',
    barColor: '#6EA8FF',
    activeRanges: [[0, 40]],
  },
  {
    id: 's1',
    name: '001_SCENE_Lost_4Desktops_Whip.tsx',
    tc: '00:00:00:00',
    color: '#A56EFF',
    barColor: '#64E8B8',
    activeRanges: [[0, 6.0]],
  },
  {
    id: 's2',
    name: '002_DROP_SNOTE_Wordmark_Lock.tsx',
    tc: '00:00:06:00',
    color: '#FF5C93',
    barColor: '#FF70A6',
    activeRanges: [[5.8, 10.2]],
  },
  {
    id: 's3',
    name: '003_HERO_Always_On_Top_Pin.tsx',
    tc: '00:00:10:00',
    color: '#FF5C93',
    barColor: '#FF9770',
    activeRanges: [[10.0, 15.2]],
  },
  {
    id: 's4',
    name: '004_CAM_3Monitors_Still_Judging.tsx',
    tc: '00:00:15:00',
    color: '#5CE1E6',
    barColor: '#FFD670',
    activeRanges: [[15.0, 20.0]],
  },
  {
    id: 's5',
    name: '005_PEEL_No_Save_Button_Curl.tsx',
    tc: '00:00:20:00',
    color: '#B8F256',
    barColor: '#B8F256',
    activeRanges: [[20.0, 24.0]],
  },
  {
    id: 's6',
    name: '006_TEAR_Marker_Strike_Confetti.tsx',
    tc: '00:00:24:00',
    color: '#B8F256',
    barColor: '#FF5C93',
    activeRanges: [[24.0, 28.2]],
  },
  {
    id: 's7',
    name: '007_CTA_LightLine_Sticky_Drop.tsx',
    tc: '00:00:28:00',
    color: '#B8F256',
    barColor: '#FFD23F',
    activeRanges: [[27.2, 32.5]],
  },
  {
    id: 's8',
    name: '008_FINALE_SNOTE_Logo_A69_Hit.tsx',
    tc: '00:00:32:00',
    color: '#7A88FF',
    barColor: '#7A88FF',
    activeRanges: [[32.0, 40.0]],
  },
  {
    id: 'score',
    name: '010_SCORE_120BPM_Adorian_Funk.wav',
    tc: '00:00:00:00',
    color: '#64A8FF',
    barColor: '#64E8B8',
    activeRanges: [[0, 18.1], [19.0, 40.0]],
  },
  {
    id: 'slap',
    name: '011_SFX_Sticky_Slap_Squash.wav',
    tc: '00:00:00:30',
    color: '#64A8FF',
    barColor: '#FFD23F',
    activeRanges: [[0.3, 1.2], [6.4, 7.3], [29.8, 30.8]],
  },
  {
    id: 'thud',
    name: '012_SFX_DeadTab_Window_Thuds.wav',
    tc: '00:00:02:00',
    color: '#64A8FF',
    barColor: '#B8F256',
    activeRanges: [[1.9, 3.8], [11.3, 12.6]],
  },
  {
    id: 'whip',
    name: '013_SFX_Desktop_Whip_Whoosh.wav',
    tc: '00:00:04:00',
    color: '#B8F256',
    barColor: '#5CE1E6',
    activeRanges: [[3.9, 4.9], [6.0, 6.7], [12.9, 14.5], [15.0, 16.0]],
  },
  {
    id: 'acea',
    name: '014_SFX_Sonic_Logo_ACEA_Pops.wav',
    tc: '00:00:07:00',
    color: '#B8F256',
    barColor: '#FF70A6',
    activeRanges: [[6.9, 8.4], [32.9, 34.4]],
  },
  {
    id: 'peel',
    name: '015_SFX_Sticker_Peel_Crackle.wav',
    tc: '00:00:21:12',
    color: '#B8F256',
    barColor: '#FF9770',
    activeRanges: [[20.5, 22.8], [25.3, 27.5]],
  },
];

export type TimelineClip = {
  track: number; // 0 = V1, 1..15 = A1..A15
  start: number; // 0..40s
  end: number;
  color: string;
  label?: string;
  fadeL?: number;
  fadeR?: number;
};

export const TIMELINE_CLIPS: TimelineClip[] = [
  // V1 (Track 0): Main SNOTE video across 0..40s with scene cuts
  { track: 0, start: 0.0, end: 6.0, color: '#5899D6', label: 'SNOTE_S1_Lost.mp4' },
  { track: 0, start: 6.0, end: 10.0, color: '#5899D6', label: 'S2_Drop_SNOTE.mp4' },
  { track: 0, start: 10.0, end: 15.0, color: '#5899D6', label: 'S3_AlwaysOnTop.mp4' },
  { track: 0, start: 15.0, end: 20.0, color: '#5899D6', label: 'S4_StillJudging.mp4' },
  { track: 0, start: 20.0, end: 24.0, color: '#5899D6', label: 'S5_NoSavePeel.mp4' },
  { track: 0, start: 24.0, end: 28.0, color: '#5899D6', label: 'S6_TearConfetti.mp4' },
  { track: 0, start: 28.0, end: 32.0, color: '#5899D6', label: 'S7_CTALightLine.mp4' },
  { track: 0, start: 32.0, end: 40.0, color: '#5899D6', label: 'S8_FinaleHit.mp4' },

  // A1 (Track 1): Electro-funk Drum Bus (with true silence gaps at 5.87, 18.14, 25.87, 37.87)
  { track: 1, start: 0.0, end: 5.86, color: '#D49B35', fadeL: 0.4 },
  { track: 1, start: 6.0, end: 18.14, color: '#D49B35' },
  { track: 1, start: 20.0, end: 25.86, color: '#D49B35' },
  { track: 1, start: 26.0, end: 37.86, color: '#D49B35' },
  { track: 1, start: 38.0, end: 39.8, color: '#D49B35', fadeR: 0.8 },

  // A2 (Track 2): SVF Slap Bass
  { track: 2, start: 2.0, end: 5.86, color: '#4FA886' },
  { track: 2, start: 6.0, end: 18.0, color: '#4FA886' },
  { track: 2, start: 20.0, end: 25.86, color: '#4FA886' },
  { track: 2, start: 26.0, end: 37.86, color: '#4FA886' },
  { track: 2, start: 38.0, end: 39.6, color: '#4FA886' },

  // A3 (Track 3): Karplus-Strong Auto-Wah Guitar + Keys
  { track: 3, start: 0.0, end: 5.86, color: '#78B842', fadeL: 0.6 },
  { track: 3, start: 6.0, end: 18.0, color: '#78B842' },
  { track: 3, start: 20.0, end: 25.86, color: '#78B842' },
  { track: 3, start: 26.0, end: 37.86, color: '#78B842' },

  // A4 (Track 4): Coral / Pink SFX & Whistle Hook
  { track: 4, start: 0.4, end: 5.7, color: '#D86C7A', fadeL: 0.3 },
  { track: 4, start: 10.0, end: 17.8, color: '#D86C7A', fadeL: 0.5, fadeR: 0.4 },
  { track: 4, start: 18.15, end: 18.95, color: '#D86C7A' }, // whistled "hm?"
  { track: 4, start: 26.0, end: 33.8, color: '#D86C7A', fadeL: 0.4 },
  { track: 4, start: 38.0, end: 39.6, color: '#D86C7A' },

  // A5..A13: Staggered SFX cascade matching IMG_0024.jpg's iconic multi-track stair-step!
  { track: 5, start: 1.8, end: 11.2, color: '#48A89A', fadeL: 0.8 },
  { track: 5, start: 13.0, end: 26.5, color: '#86C440', fadeL: 0.6 },
  { track: 5, start: 28.0, end: 38.5, color: '#48A89A', fadeR: 0.7 },

  { track: 6, start: 2.4, end: 13.8, color: '#8EC63F', fadeL: 0.5 },
  { track: 6, start: 15.2, end: 28.4, color: '#8EC63F' },
  { track: 6, start: 29.8, end: 39.0, color: '#8EC63F' },

  { track: 7, start: 3.2, end: 15.6, color: '#D4AC36' },
  { track: 7, start: 16.8, end: 29.5, color: '#8EC63F' },
  { track: 7, start: 31.0, end: 38.8, color: '#D4AC36' },

  { track: 8, start: 4.0, end: 9.8, color: '#D9A679' },
  { track: 8, start: 11.2, end: 23.4, color: '#E07A38' },
  { track: 8, start: 24.8, end: 36.2, color: '#E07A38' },

  { track: 9, start: 4.3, end: 10.5, color: '#E09098' },
  { track: 9, start: 12.0, end: 24.8, color: '#E07A38' },
  { track: 9, start: 25.6, end: 37.5, color: '#E09098' },

  { track: 10, start: 4.6, end: 11.4, color: '#D4AC36' },
  { track: 10, start: 12.8, end: 30.8, color: '#7CC4B8' },
  { track: 10, start: 32.0, end: 39.4, color: '#7CC4B8' },

  { track: 11, start: 5.0, end: 12.2, color: '#D9B88F' },
  { track: 11, start: 13.4, end: 29.2, color: '#D9CDB8' },
  { track: 11, start: 30.2, end: 39.2, color: '#D9B88F' },

  { track: 12, start: 6.0, end: 14.5, color: '#68B89E' },
  { track: 12, start: 16.0, end: 25.0, color: '#68B89E' },
  { track: 12, start: 26.0, end: 38.4, color: '#68B89E' },

  { track: 13, start: 7.0, end: 16.2, color: '#6EA8D6' },
  { track: 13, start: 18.0, end: 27.6, color: '#6EA8D6' },
  { track: 13, start: 32.5, end: 39.5, color: '#6EA8D6' },

  { track: 14, start: 12.2, end: 24.2, color: '#D8B4B8' },
  { track: 14, start: 25.8, end: 37.8, color: '#D8B4B8' },
];

export type SnoteSceneInfo = {
  id: string;
  name: string;
  startF: number;
  endF: number;
  color: string;
};

export const SNOTE_SCENES: SnoteSceneInfo[] = [
  { id: 'S1', name: 'Lost Note', startF: 0, endF: 360, color: '#A56EFF' },
  { id: 'S2', name: 'Meet SNOTE', startF: 360, endF: 600, color: '#FFD23F' },
  { id: 'S3', name: 'Always On Top', startF: 600, endF: 900, color: '#FF70A6' },
  { id: 'S4', name: 'Still Judging', startF: 900, endF: 1200, color: '#5CE1E6' },
  { id: 'S5', name: 'No Save Button', startF: 1200, endF: 1440, color: '#FF9770' },
  { id: 'S6', name: 'Tear It Off', startF: 1440, endF: 1680, color: '#B8F256' },
  { id: 'S7', name: 'Comment Sticky', startF: 1680, endF: 1920, color: '#FFD23F' },
  { id: 'S8', name: 'Finale Lock', startF: 1920, endF: 2401, color: '#7A88FF' },
];

