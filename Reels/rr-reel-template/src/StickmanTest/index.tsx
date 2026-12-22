import React from 'react';
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { useFonts } from '../hooks/useFonts';
import { END_FRAMES, RREndScreenVertical } from '../RREndScreen';
import { EASE, FONT, FPS } from '../Type7/theme';

/*
 * Stickman test: 11.45 s of FFmpeg City (customs stop) drawn entirely in code.
 * Style 1B from directing-stickman-videos: black canvas, white stick figure,
 * three accents (red video, teal audio, amber subtitles). The figure is a
 * forward-kinematics rig: every limb is an angle, every pose a function of time.
 * Times are WORD time in the slice (voice 14.40-25.85 of the trimmed 024 read).
 */
const MAIN = 11.45;
const MAIN_FRAMES = Math.round(MAIN * FPS);
export const STICKMAN_FRAMES = MAIN_FRAMES + END_FRAMES;

const INK = '#FFFFFF';
const BG = '#0A0A0B';
const RED = '#F0313D';
const TEAL = '#2BD9C4';
const AMBER = '#FFB020';
const DIM = 'rgba(255,255,255,0.35)';
const FAINT = 'rgba(255,255,255,0.14)';
const SW = 13;
const GROUND = 1300;

const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const r = (t: number, at: number, d: number, e = EASE.out) => e(clamp((t - at) / d));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const rad = (d: number) => (d * Math.PI) / 180;

/* ───────────────────────────── the rig */
type Limb = [number, number]; // upper, lower: absolute degrees, 0 = straight down, + = toward facing
type Pose = { torso: number; head: number; armA: Limb; armB: Limb; legA: Limb; legB: Limb };
const L = { torso: 198, neck: 26, head: 48, upper: 110, fore: 106, thigh: 142, shin: 134 };

const mixPose = (a: Pose, b: Pose, k: number): Pose => ({
  torso: lerp(a.torso, b.torso, k), head: lerp(a.head, b.head, k),
  armA: [lerp(a.armA[0], b.armA[0], k), lerp(a.armA[1], b.armA[1], k)],
  armB: [lerp(a.armB[0], b.armB[0], k), lerp(a.armB[1], b.armB[1], k)],
  legA: [lerp(a.legA[0], b.legA[0], k), lerp(a.legA[1], b.legA[1], k)],
  legB: [lerp(a.legB[0], b.legB[0], k), lerp(a.legB[1], b.legB[1], k)],
});

const STAND: Pose = { torso: 0, head: 0, armA: [8, 4], armB: [-8, -4], legA: [6, 2], legB: [-6, -2] };
const walk = (ph: number): Pose => {
  const s = Math.sin(ph);
  const lift = (p: number) => -38 * clamp(Math.cos(p));
  return {
    torso: 4, head: 2,
    legA: [26 * s, 26 * s + lift(ph)], legB: [-26 * s, -26 * s + lift(ph + Math.PI)],
    armA: [-24 * s, -24 * s + 22], armB: [24 * s, 24 * s + 22],
  };
};
const seatedType = (t: number): Pose => ({
  torso: 10, head: 6,
  legA: [92, 0], legB: [86, -4],
  armA: [52 + 5 * Math.sin(t * 38), 98 + 9 * Math.sin(t * 38)],
  armB: [48 + 5 * Math.sin(t * 38 + 2), 94 + 9 * Math.sin(t * 38 + 2)],
});
const POINT_UP: Pose = { torso: -2, head: -14, armA: [150, 160], armB: [-6, -2], legA: [6, 2], legB: [-6, -2] };
const SHRUG: Pose = { torso: 0, head: -10, armA: [40, 150], armB: [-40, -150], legA: [8, 2], legB: [-8, -2] };
const STAMP_UP: Pose = { torso: 4, head: 8, armA: [120, 175], armB: [-10, -4], legA: [6, 2], legB: [-6, -2] };
const STAMP_DOWN: Pose = { torso: 14, head: 16, armA: [70, 40], armB: [-10, -4], legA: [6, 2], legB: [-6, -2] };

type Joints = { hip: P; neck: P; head: P; hand: P; handB: P; elbowA: P; elbowB: P; kneeA: P; kneeB: P; footA: P; footB: P };
type P = { x: number; y: number };
const seg = (p: P, a: number, len: number, face: number): P => ({ x: p.x + Math.sin(rad(a)) * len * face, y: p.y + Math.cos(rad(a)) * len });

const solve = (hip: P, pose: Pose, face: number): Joints => {
  const neck = { x: hip.x + Math.sin(rad(pose.torso)) * L.torso * face, y: hip.y - Math.cos(rad(pose.torso)) * L.torso };
  const head = { x: neck.x + Math.sin(rad(pose.head)) * (L.neck + L.head) * face, y: neck.y - Math.cos(rad(pose.head)) * (L.neck + L.head) };
  const sh = { x: neck.x, y: neck.y + 8 };
  const elbowA = seg(sh, pose.armA[0], L.upper, face), elbowB = seg(sh, pose.armB[0], L.upper, face);
  const kneeA = seg(hip, pose.legA[0], L.thigh, face), kneeB = seg(hip, pose.legB[0], L.thigh, face);
  return {
    hip, neck, head, elbowA, elbowB, kneeA, kneeB,
    hand: seg(elbowA, pose.armA[1], L.fore, face), handB: seg(elbowB, pose.armB[1], L.fore, face),
    footA: seg(kneeA, pose.legA[1], L.shin, face), footB: seg(kneeB, pose.legB[1], L.shin, face),
  };
};

const Figure: React.FC<{ j: Joints; cap?: boolean; face?: number; hideLegs?: boolean }> = ({ j, cap, face = 1, hideLegs }) => {
  const line = (a: P, b: P, c: P) => `M${a.x} ${a.y} L${b.x} ${b.y} L${c.x} ${c.y}`;
  const sh = { x: j.neck.x, y: j.neck.y + 8 };
  return (
    <g fill="none" stroke={INK} strokeWidth={SW} strokeLinecap="round" strokeLinejoin="round">
      {hideLegs ? null : <><path d={line(j.hip, j.kneeB, j.footB)} opacity={0.55} /><path d={line(j.hip, j.kneeA, j.footA)} /></>}
      <path d={line(sh, j.elbowB, j.handB)} opacity={0.55} />
      <path d={`M${j.hip.x} ${j.hip.y} L${j.neck.x} ${j.neck.y} L${j.head.x} ${j.head.y}`} />
      <path d={line(sh, j.elbowA, j.hand)} />
      <circle cx={j.head.x} cy={j.head.y - L.head + L.neck / 2 + 18} r={L.head} fill={BG} />
      {cap ? (
        <g stroke={INK} strokeWidth={9}>
          <path d={`M${j.head.x - 40} ${j.head.y - 52} Q${j.head.x} ${j.head.y - 96} ${j.head.x + 40} ${j.head.y - 52} Z`} fill={INK} />
          <path d={`M${j.head.x + 30 * face} ${j.head.y - 52} L${j.head.x + 66 * face} ${j.head.y - 48}`} />
        </g>
      ) : null}
    </g>
  );
};

/* ───────────────────────────── props */
const Suitcase: React.FC<{ x: number; y: number; w?: number; open?: number; label?: number; empty?: boolean; stamp?: number }> = ({
  x, y, w = 150, open = 0, label = 0, empty, stamp = 0,
}) => {
  const h = w * 0.7;
  const lid = -100 * open;
  return (
    <g>
      <path d={`M${x - w * 0.18} ${y - h / 2} L${x - w * 0.18} ${y - h / 2 - 26} L${x + w * 0.18} ${y - h / 2 - 26} L${x + w * 0.18} ${y - h / 2}`}
        fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" opacity={1 - open} />
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={14} fill={empty ? BG : RED} stroke={empty ? INK : RED} strokeWidth={empty ? 6 : 0} />
      {open > 0 ? (
        <rect x={x - w / 2} y={y - h / 2 - 10} width={w} height={20} rx={8} fill={RED}
          transform={`rotate(${lid} ${x - w / 2} ${y - h / 2})`} />
      ) : null}
      {label > 0 ? (
        <text x={x} y={y + w * 0.09} textAnchor="middle" fontFamily={FONT.sans} fontWeight={800} fontSize={w * 0.26}
          fill={empty ? INK : '#0A0A0A'} opacity={label}>.mp4</text>
      ) : null}
      {stamp > 0 ? (
        <g transform={`translate(${x} ${y}) rotate(-12) scale(${1.5 - 0.5 * stamp})`} opacity={stamp}>
          <rect x={-w * 0.62} y={-30} width={w * 1.24} height={60} rx={6} fill="none" stroke={RED} strokeWidth={6} />
          <text x={0} y={13} textAnchor="middle" fontFamily={FONT.sans} fontWeight={800} fontSize={36} fill={RED} letterSpacing="0.08em">UNPACKED</text>
        </g>
      ) : null}
    </g>
  );
};

const FilmStrip: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-60} y={-38} width={120} height={76} rx={6} fill={RED} />
    {[-44, -16, 12, 40].map((dx) => <rect key={dx} x={dx - 6} y={-30} width={12} height={10} rx={2} fill={BG} />)}
    {[-44, -16, 12, 40].map((dx) => <rect key={dx} x={dx - 6} y={20} width={12} height={10} rx={2} fill={BG} />)}
    <path d="M-10 -12 L14 0 L-10 12 Z" fill={BG} />
  </g>
);
const Wave: React.FC<{ x: number; y: number; s?: number; t: number }> = ({ x, y, s = 1, t }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {Array.from({ length: 9 }, (_, i) => {
      const h = 18 + 34 * Math.abs(Math.sin(t * 9 + i * 0.9));
      return <rect key={i} x={-58 + i * 13} y={-h / 2} width={8} height={h} rx={4} fill={TEAL} />;
    })}
  </g>
);
const Subs: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-62} y={-38} width={124} height={76} rx={10} fill={AMBER} />
    <rect x={-44} y={-16} width={88} height={10} rx={5} fill={BG} />
    <rect x={-44} y={6} width={60} height={10} rx={5} fill={BG} />
  </g>
);

const SKY = [180, 260, 210, 330, 240, 380, 280, 220, 350, 250, 300, 200];
const Skyline: React.FC<{ t: number; lit: number; x0?: number; y: number; scale?: number }> = ({ t, lit, x0 = 0, y, scale = 1 }) => (
  <g transform={`translate(${x0} ${y}) scale(${scale})`}>
    {SKY.map((h, i) => {
      const x = i * 92;
      const on = lit > i / SKY.length;
      return (
        <g key={i}>
          <rect x={x} y={-h} width={78} height={h} fill={BG} stroke={on ? INK : FAINT} strokeWidth={4} />
          {Array.from({ length: Math.floor(h / 56) }, (_, k) => {
            const blink = on && (i * 3 + k * 5 + Math.floor(t * 6)) % 7 !== 0;
            return <rect key={k} x={x + 20} y={-h + 24 + k * 56} width={38} height={20} fill={blink ? (k % 4 === 0 ? AMBER : INK) : 'rgba(255,255,255,0.06)'} />;
          })}
        </g>
      );
    })}
  </g>
);

/* ───────────────────────────── scenes */
const TYPE_LINE = '$ ffmpeg -i trip.mp4 out.mov';

/** 0.00-2.42 "You type one line and the whole city starts moving." */
const Desk: React.FC<{ t: number }> = ({ t }) => {
  const enter = r(t, 0.56, 0.12);
  const pulse = r(t, 0.6, 0.75, EASE.inOut);
  const lit = r(t, 1.3, 0.7);
  const cam = 1 + 0.12 * r(t, 0, 2.4, EASE.inOut);
  const shake = t > 1.8 && t < 2.2 ? Math.sin(t * 90) * 3 : 0;
  const j = solve({ x: 280, y: 1156 }, seatedType(t), 1);
  const cable = `M630 1040 C720 1040 780 990 780 900`;
  return (
    <g transform={`translate(540 960) scale(${cam}) translate(-540 ${-960 + shake})`}>
      <Skyline t={t} lit={lit} x0={-12} y={900} />
      <line x1={0} x2={1080} y1={GROUND} y2={GROUND} stroke={FAINT} strokeWidth={4} />
      <path d={cable} fill="none" stroke={pulse > 0 ? RED : FAINT} strokeWidth={5} strokeDasharray="8 10" />
      {pulse > 0 && pulse < 1 ? <circle cx={lerp(630, 780, pulse)} cy={lerp(1040, 900, pulse * pulse)} r={14} fill={RED} /> : null}
      {/* stool + desk + laptop */}
      <path d="M235 1166 L325 1166 M280 1166 L280 1300 M235 1300 L325 1300" stroke={DIM} strokeWidth={8} strokeLinecap="round" />
      <path d="M440 1050 L720 1050 M470 1050 L470 1300 M690 1050 L690 1300" stroke={DIM} strokeWidth={8} strokeLinecap="round" />
      <path d="M490 1046 L620 1046 L660 940" stroke={INK} strokeWidth={9} strokeLinecap="round" fill="none" />
      <rect x={606} y={968} width={6} height={80} fill={enter > 0.5 ? RED : TEAL} transform="rotate(22 660 940) translate(20 -20)" opacity={0.8} />
      <Figure j={j} />
    </g>
  );
};

/** 2.42-5.30 "First stop, Customs. Your MP4 is a suitcase." */
const Street: React.FC<{ t: number }> = ({ t }) => {
  const lt = t - 2.42;
  const arrive = 3.5 - 2.42;
  const moving = lt < arrive;
  const scroll = Math.min(lt, arrive) * 320;
  const stopK = r(lt, arrive - 0.15, 0.3);
  const ph = Math.min(lt, arrive) * 9;
  const pose = mixPose(walk(ph), STAND, stopK);
  const hipX = 380;
  const j = solve({ x: hipX, y: GROUND - L.thigh - L.shin + 10 + (moving ? -6 * Math.abs(Math.cos(ph)) : 0) }, pose, 1);
  const zoom = r(t, 3.98, 0.45, EASE.inOut);
  const caseX = j.hand.x + 10, caseY = j.hand.y + 46;
  const bounce = t > 4.68 ? Math.sin(clamp((t - 4.68) / 0.3) * Math.PI) * -26 : 0;
  const sign = r(t, 3.16, 0.3, EASE.back);
  const bx = 1500 - scroll;
  const cx = lerp(540, caseX + 40, zoom), cy = lerp(960, caseY - 20, zoom);
  const sc = lerp(1, 1.6, zoom);
  return (
    <g transform={`translate(540 960) scale(${sc}) translate(${-cx} ${-cy})`}>
      <g transform={`translate(${-scroll * 0.35} 0)`} opacity={0.6}>
        <Skyline t={t} lit={1} x0={-100} y={900} scale={0.8} />
        <Skyline t={t + 3} lit={1} x0={880} y={900} scale={0.8} />
      </g>
      <line x1={-600} x2={1700} y1={GROUND} y2={GROUND} stroke={FAINT} strokeWidth={4} />
      {Array.from({ length: 12 }, (_, i) => {
        const x = ((i * 160 - scroll) % 1920 + 1920) % 1920 - 300;
        return <line key={i} x1={x} x2={x + 70} y1={GROUND + 60} y2={GROUND + 60} stroke={FAINT} strokeWidth={6} strokeLinecap="round" />;
      })}
      {/* customs building */}
      <g transform={`translate(${bx} 0)`}>
        <rect x={0} y={GROUND - 620} width={460} height={620} fill={BG} stroke={INK} strokeWidth={6} />
        <rect x={150} y={GROUND - 300} width={160} height={300} fill="none" stroke={INK} strokeWidth={6} />
        <g transform={`translate(230 ${GROUND - 690}) scale(${0.6 + 0.4 * sign})`} opacity={sign}>
          <rect x={-210} y={-50} width={420} height={100} rx={8} fill={RED} />
          <text x={0} y={22} textAnchor="middle" fontFamily={FONT.sans} fontWeight={800} fontSize={64} fill="#0A0A0A" letterSpacing="0.06em">CUSTOMS</text>
        </g>
      </g>
      <Figure j={j} />
      <g transform={`translate(0 ${bounce})`}>
        <Suitcase x={caseX} y={caseY} w={120} label={r(t, 3.98, 0.25)} />
      </g>
    </g>
  );
};

/** 5.30-11.45 "Customs opens it up, video goes here, audio goes there, subtitles over there. Nothing leaves this building still packed." */
const DOORS = [
  { x: 210, color: RED, name: 'VIDEO', at: 6.5 },
  { x: 540, color: TEAL, name: 'AUDIO', at: 7.44 },
  { x: 870, color: AMBER, name: 'SUBTITLES', at: 8.4 },
];
const Hall: React.FC<{ t: number }> = ({ t }) => {
  const lt = t - 5.3;
  const enter = r(lt, 0, 0.35, EASE.out);
  const open = r(t, 5.8, 0.35, EASE.back);
  const counterY = 1150;
  const caseX = 540, caseY = counterY - 58;
  const pointAt = DOORS.reduce((k, d, i) => (t >= d.at - 0.1 ? i : k), -1);
  const pointK = pointAt >= 0 && t < 9.4 ? r(t, DOORS[pointAt].at - 0.1, 0.2) : 0;
  const stampUp = r(t, 10.4, 0.3), stampDown = r(t, 10.82, 0.1, EASE.inOut);
  const aim = [128, 148, 192][Math.max(0, pointAt)];
  const point: Pose = { ...POINT_UP, armA: [aim, aim], head: pointAt === 2 ? 10 : -14 };
  let officerPose = mixPose(STAND, point, pointK);
  if (t >= 10.4) officerPose = mixPose(mixPose(STAND, STAMP_UP, stampUp), STAMP_DOWN, stampDown);
  const officer = solve({ x: 800, y: counterY - 10 }, officerPose, -1);
  const shrug = r(t, 9.6, 0.3) * (1 - r(t, 11.0, 0.3));
  const traveler = solve({ x: 170, y: GROUND - L.thigh - L.shin + 10 }, mixPose(STAND, SHRUG, shrug), 1);
  const slam = r(t, 9.56, 0.3, EASE.back);
  return (
    <g opacity={enter} transform={`translate(0 ${(1 - enter) * 40})`}>
      {DOORS.map((d, i) => {
        const got = r(t, d.at + 0.35, 0.25);
        return (
          <g key={d.name}>
            <rect x={d.x - 130} y={420} width={260} height={360} rx={8} fill={got > 0 ? `color-mix(in srgb, ${d.color} ${Math.round(14 * got)}%, ${BG})` : BG}
              stroke={got > 0.5 ? d.color : FAINT} strokeWidth={6} />
            <circle cx={d.x + 90} cy={610} r={9} fill={got > 0.5 ? d.color : FAINT} />
            <text x={d.x} y={396} textAnchor="middle" fontFamily={FONT.sans} fontWeight={800} fontSize={44} fill={got > 0.5 ? d.color : DIM}
              letterSpacing="0.04em">{d.name}</text>
          </g>
        );
      })}
      <line x1={0} x2={1080} y1={GROUND} y2={GROUND} stroke={FAINT} strokeWidth={4} />
      <Figure j={officer} cap face={-1} hideLegs />
      <rect x={300} y={counterY} width={640} height={GROUND - counterY} fill={BG} stroke={INK} strokeWidth={6} />
      <Figure j={traveler} />
      <Suitcase x={caseX} y={caseY} w={170} open={open} label={1 - open} empty={t > 8.6} stamp={r(t, 10.9, 0.18, EASE.back)} />
      {DOORS.map((d, i) => {
        const fly = r(t, d.at, 0.5, EASE.inOut);
        if (t < 5.95 + i * 0.05) return null;
        const pre = r(t, 6.0 + i * 0.08, 0.3, EASE.back);
        const sx = caseX + (i - 1) * 46, sy = caseY - 90;
        const x = lerp(sx, d.x, fly);
        const y = lerp(sy, 600, fly) - Math.sin(fly * Math.PI) * 180;
        const s = (0.6 + 0.4 * pre) * (1 - 0.25 * fly);
        if (fly >= 1 && t > d.at + 0.6) return null;
        return (
          <g key={d.name} opacity={pre}>
            {i === 0 ? <FilmStrip x={x} y={y} s={s} /> : i === 1 ? <Wave x={x} y={y} s={s} t={t} /> : <Subs x={x} y={y} s={s} />}
          </g>
        );
      })}
      <g transform={`translate(540 262) rotate(-3) scale(${1.4 - 0.4 * slam})`} opacity={slam}>
        <rect x={-430} y={-52} width={860} height={104} rx={8} fill={RED} />
        <text x={0} y={22} textAnchor="middle" fontFamily={FONT.sans} fontWeight={800} fontSize={58} fill="#0A0A0A" letterSpacing="0.02em">NOTHING LEAVES PACKED</text>
      </g>
    </g>
  );
};

/* ───────────────────────────── captions (house font) */
const CAPS: [number, number, string][] = [
  [0.08, 1.06, 'You type one line'], [1.06, 2.3, 'and the whole city starts moving.'],
  [2.42, 3.72, 'First stop, Customs.'], [3.86, 5.2, 'Your MP4 is a suitcase.'],
  [5.36, 6.4, 'Customs opens it up,'], [6.5, 7.3, 'video goes here,'], [7.44, 8.2, 'audio goes there,'],
  [8.4, 9.4, 'subtitles over there.'], [9.56, 10.56, 'Nothing leaves this'], [10.56, 11.45, 'building still packed.'],
];
const Caption: React.FC<{ t: number }> = ({ t }) => {
  const c = CAPS.find(([a, b]) => t >= a && t < b);
  if (!c) return null;
  const k = r(t, c[0], 0.12);
  return (
    <div style={{ position: 'absolute', left: 60, right: 60, top: 1420, textAlign: 'center', opacity: k, transform: `translateY(${(1 - k) * 8}px)` }}>
      <span style={{ fontFamily: FONT.sans, fontWeight: 700, fontSize: 52, color: INK, letterSpacing: '-0.02em' }}>{c[2]}</span>
    </div>
  );
};

const Typed: React.FC<{ t: number }> = ({ t }) => {
  const n = Math.round(TYPE_LINE.length * clamp(t / 0.56));
  const out = 1 - r(t, 2.2, 0.2);
  return (
    <div style={{ position: 'absolute', left: 60, right: 60, top: 300, opacity: out }}>
      <div style={{
        padding: '26px 32px', borderRadius: 14, border: `2px solid ${t > 0.56 ? RED : FAINT}`, background: 'rgba(255,255,255,0.04)',
        fontFamily: FONT.mono, fontSize: 44, fontWeight: 700, color: INK, letterSpacing: '-0.01em',
      }}>
        {TYPE_LINE.slice(0, n)}
        {t < 0.56 ? <span style={{ color: RED }}>&#9612;</span> : <span style={{ color: RED, marginLeft: 18, fontSize: 30 }}>⏎ RUN</span>}
      </div>
    </div>
  );
};

export const StickmanTest: React.FC = () => {
  useFonts();
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const main = frame < MAIN_FRAMES;
  return (
    <AbsoluteFill style={{ background: BG }}>
      <Audio src={staticFile('stickman/mix.wav')} />
      {main ? (
        <>
          <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
            {t < 2.42 ? <Desk t={t} /> : t < 5.3 ? <Street t={t} /> : <Hall t={t} />}
          </svg>
          {t < 2.42 ? <Typed t={t} /> : null}
          <Caption t={t} />
          <div style={{ position: 'absolute', left: 60, right: 60, top: 1396, height: 3, background: 'rgba(255,255,255,0.12)' }}>
            <div style={{ width: `${(interpolate(frame, [0, MAIN_FRAMES], [0, 100]))}%`, height: '100%', background: RED }} />
          </div>
        </>
      ) : null}
      <Sequence from={MAIN_FRAMES} durationInFrames={END_FRAMES}>
        <RREndScreenVertical />
      </Sequence>
    </AbsoluteFill>
  );
};
