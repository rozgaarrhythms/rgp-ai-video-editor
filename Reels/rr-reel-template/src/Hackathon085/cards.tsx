// 085 Hackathon Winner Setup: top-canvas cards for the 082 split (white grid canvas, Manvendra's 16:9 band below,
// captions on the seam). Built on the Harness082 card system: same palette (ink, #CF2029 light-ground red,
// cream), same ZONE / RAIL geometry, same In / Box / Mark / Pill / ProofWindow primitives. Jakarta only.
// Every number, quote and skill name is from github.com/affaan-m/ECC (proofs/SOURCES.md in the 085 folder).
// Each card takes `t` (seconds since the card came on) and `k`, its beat times; the defaults pace the 3 s board.
import React from 'react';
import { BRAND } from '../brand';
import { Bar, Box, In, K, Lower, Mark, Pill, ProofWindow, RAIL, Rect, Tag, ZONE, Zone, eOut, pop, ramp, shadow } from '../Harness082/cards';

const MONO = BRAND.fonts.house;
const BASE = 'hackathon085';
const REPO = 'github.com/affaan-m/ECC';
type CardProps<T> = { t: number; k?: Partial<T> };

const Draw: React.FC<{ d: string; t: number; at: number; dur?: number; color?: string; w?: number; len?: number; fill?: string }> = ({ d, t, at, dur = 0.5, color = K.ink, w = 5, len = 600, fill = 'none' }) => {
  const p = at <= 0 ? 1 : eOut(ramp(t, at, dur));
  return <path d={d} fill={fill} fillOpacity={p} stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={len} strokeDashoffset={len * (1 - p)} />;
};

/* ── 0 · Part 1: headline, then a trophy that turns into an open box. Frame 0 is drawn. ───────────────── */
export const HookCard: React.FC<CardProps<{ mark: number; win: number; open: number; files: number }>> = ({ t, k = {} }) => {
  const { mark = 0.4, win = 0.0, open = 1.2, files = 1.6 } = k;
  const o = eOut(ramp(t, open, 0.5));
  const lid = -100 * o;
  return (
    <Zone>
      <div style={{ fontWeight: 800, fontSize: 58, lineHeight: 1.1, letterSpacing: '-0.03em', textAlign: 'center' }}>
        A hackathon winner gave away<br />his <Mark t={t} at={mark}>entire Claude Code setup</Mark>
      </div>
      <In t={t} at={0} style={{ position: 'absolute', left: 0, top: 170 }}>
        <Box style={{ width: ZONE.w, height: 400, position: 'relative', overflow: 'hidden' }}>
          <svg width={ZONE.w} height={400} style={{ position: 'absolute', inset: 0 }}>
            {/* trophy */}
            <g transform="translate(200 60)" opacity={1 - 0.55 * o}>
              <Draw t={t} at={win} d="M -70 0 L 70 0 L 62 90 Q 50 150 0 158 Q -50 150 -62 90 Z" fill="#F5F0E8" len={560} />
              <Draw t={t} at={win} d="M -70 22 Q -122 22 -112 70 Q -102 106 -58 112" len={200} />
              <Draw t={t} at={win} d="M 70 22 Q 122 22 112 70 Q 102 106 58 112" len={200} />
              <Draw t={t} at={win} d="M 0 158 L 0 200 M -50 200 L 50 200 L 56 228 L -56 228 Z" len={400} />
              <text x={0} y={92} textAnchor="middle" fontFamily={MONO} fontWeight={800} fontSize={44} fill={K.red}>1st</text>
            </g>
            {/* arrow */}
            <Draw t={t} at={open - 0.25} dur={0.35} d="M 330 150 L 560 150 M 530 124 L 562 150 L 530 176" color={K.red} w={7} len={360} />
            {/* open box */}
            <g transform="translate(720 120)">
              <Draw t={t} at={open - 0.1} d="M -110 40 L 110 40 L 110 170 L -110 170 Z" fill="#fff" len={720} w={6} />
              <g transform={`rotate(${lid} -110 40)`}>
                <Draw t={t} at={open - 0.1} d="M -110 40 L 110 40 L 110 18 L -110 18 Z" fill={K.red} color={K.red} len={500} w={6} />
              </g>
              {['agents', 'skills', 'hooks', 'rules'].map((f, i) => {
                const p = eOut(ramp(t, files + i * 0.12, 0.45));
                const x = -84 + i * 56;
                return (
                  <g key={f} transform={`translate(${x} ${40 - p * (70 + (i % 2) * 34)})`} opacity={p}>
                    <rect x={-26} y={-16} width={52} height={34} rx={6} fill={K.ink} />
                    <text x={0} y={7} textAnchor="middle" fontFamily={MONO} fontWeight={700} fontSize={13} fill="#fff">{f}</text>
                  </g>
                );
              })}
            </g>
          </svg>
          <div style={{ position: 'absolute', left: 60, top: 320, width: 280, textAlign: 'center', fontWeight: 800, fontSize: 32 }}>Win the hackathon</div>
          <div style={{ position: 'absolute', left: 560, top: 320, width: 320, textAlign: 'center', fontWeight: 800, fontSize: 32, color: K.red, opacity: ramp(t, open + 0.2, 0.3) }}>Open source it</div>
        </Box>
      </In>
      <Lower><Pill t={t} at={files + 0.5}>For the world to learn from</Pill></Lower>
    </Zone>
  );
};

/* ── 1 · Part 2: the repo's own guide. "in NYC" ringed, "completely using Claude Code" highlighted. ────── */
export const ProofCard: React.FC<CardProps<{ nyc: number; nycHi: number; quote: number; quoteHi: number; team: number; mit: number }>> = ({ t, k = {} }) => {
  const { nyc = 0.2, nycHi = 0.6, quote = 0.9, quoteHi = 1.3, team = 1.9, mit = 2.3 } = k;
  return (
    <Zone>
      <In t={t} at={0.05} y={14}>
        <div style={{ fontWeight: 800, fontSize: 58, letterSpacing: '-0.03em', lineHeight: 1.08 }}>Won the Anthropic<br />hackathon <Mark t={t} at={nycHi}>in New York</Mark></div>
      </In>
      <div style={{ height: 22 }} />
      <ProofWindow t={t} at={nyc} base={BASE} src="guide-nyc.png" crop={[364, 588, 712, 38]} w={ZONE.w} hi={nycHi} ring
        rects={[[722, 598, 50, 18]]} url={`${REPO} · the-shortform-guide.md`} />
      <div style={{ height: 18 }} />
      <ProofWindow t={t} at={quote} base={BASE} src="guide-hackathon.png" crop={[364, 283, 690, 32]} w={ZONE.w} hi={quoteHi}
        rects={[[795, 290, 230, 18]]} url={`${REPO} · the-shortform-guide.md`} />
      <Tag t={t} at={quoteHi + 0.3}>"completely using Claude Code"</Tag>
      <Lower top={RAIL.y + 40}>
        <Pill t={t} at={team} size={28}>with @DRodriguezFX</Pill>
        <Pill t={t} at={mit} red size={28}>Then: open source, MIT</Pill>
      </Lower>
    </Zone>
  );
};

/* ── 2 · Part 3: the GitHub page, star button ringed, a counter rolling to 315K ───────────────────────── */
export const StarsCard: React.FC<CardProps<{ page: number; ring: number; roll: number; side: number }>> = ({ t, k = {} }) => {
  const { page = 0.05, ring = 0.5, roll = 0.4, side = 1.0 } = k;
  const v = Math.round(315 * eOut(ramp(t, roll, 1.6)));
  const done = v >= 315;
  return (
    <Zone>
      <ProofWindow t={t} at={page} base={BASE} src="gh-top.png" crop={[566, 176, 700, 52]} w={ZONE.w} hi={ring} ring
        rects={[[1140, 188, 109, 28]]} url={REPO} />
      <div style={{ position: 'absolute', left: 0, top: 160, width: 470 }}>
        <In t={t} at={roll - 0.2}>
          <Box style={{ padding: '30px 34px', height: 400 }}>
            <div style={{ fontWeight: 700, fontSize: 28, color: K.mid, letterSpacing: '0.06em' }}>THIS REPO HAS</div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginTop: 16 }}>
              <span style={{ fontSize: 86, color: K.red, lineHeight: 1 }}>★</span>
              <span style={{ fontWeight: 800, fontSize: 132, letterSpacing: '-0.04em', lineHeight: 1, color: done ? K.red : K.ink, fontVariantNumeric: 'tabular-nums' }}>{v}K</span>
            </div>
            <div style={{ fontWeight: 800, fontSize: 44, marginTop: 14 }}>GitHub stars</div>
            <div style={{ fontWeight: 600, fontSize: 25, color: K.mid, marginTop: 16, opacity: ramp(t, roll + 1.6, 0.3) }}>315.0k on the page, 2 Dec 2026</div>
          </Box>
        </In>
      </div>
      <div style={{ position: 'absolute', left: 496, top: 160 }}>
        <ProofWindow t={t} at={side} base={BASE} src="gh-top.png" crop={[968, 620, 300, 214]} w={416} hi={side + 0.35} ring
          rects={[[976, 763, 105, 17]]} url="About" />
      </div>
      <Lower><Pill t={t} at={roll + 1.4} red size={32}>Over 300,000 stars</Pill></Lower>
    </Zone>
  );
};

/* ── 3 · Part 4: 72 / 328 / 99 counters, then a wall of real skill folder names ───────────────────────── */
const SKILLS = [
  'tdd-workflow', 'security-review', 'api-design', 'e2e-testing', 'deep-research', 'frontend-patterns', 'git-workflow',
  'verification-loop', 'docker-patterns', 'python-patterns', 'react-patterns', 'search-first',
  'prompt-optimizer', 'context-budget', 'browser-qa', 'codebase-onboarding', 'continuous-learning-v2', 'database-migrations',
  'agentic-engineering', 'security-scan', 'coding-standards', 'error-handling', 'repo-scan', 'strategic-compact',
  'dev-team', 'eval-harness',
];
const RED_SKILLS = new Set(['tdd-workflow', 'security-review', 'verification-loop', 'continuous-learning-v2', 'deep-research', 'dev-team']);
export const CountsCard: React.FC<CardProps<{ agents: number; skills: number; commands: number; wall: number; verbs: number }>> = ({ t, k = {} }) => {
  const { agents = 0.1, skills = 0.45, commands = 0.8, wall = 1.3, verbs = 2.2 } = k;
  const N: [number, number, string][] = [[72, agents, 'agents'], [328, skills, 'skills'], [99, commands, 'commands']];
  return (
    <Zone>
      <div style={{ display: 'flex', gap: 18 }}>
        {N.map(([n, at, label]) => (
          <In key={label} t={t} at={at} style={{ flex: 1 }}>
            <Box style={{ padding: '22px 0 20px', textAlign: 'center' }}>
              <div style={{ fontWeight: 800, fontSize: 104, letterSpacing: '-0.04em', lineHeight: 1, color: K.red, fontVariantNumeric: 'tabular-nums' }}>{Math.round(n * eOut(ramp(t, at, 0.7)))}</div>
              <div style={{ fontWeight: 800, fontSize: 38, marginTop: 8 }}>{label}</div>
            </Box>
          </In>
        ))}
      </div>
      <div style={{ position: 'absolute', left: 0, top: 210, width: ZONE.w }}>
        <In t={t} at={wall - 0.3}>
          <div style={{ fontWeight: 700, fontSize: 22, color: K.mid, letterSpacing: '0.06em', marginBottom: 10 }}>{REPO}/skills · {SKILLS.length} of 328</div>
        </In>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 9 }}>
          {SKILLS.map((s, i) => {
            const p = pop(t, wall + i * 0.022, 0.26);
            const red = RED_SKILLS.has(s);
            return (
              <div key={s} style={{ opacity: Math.min(1, p * 1.6), transform: `scale(${0.8 + 0.2 * Math.min(p, 1.05)})`, fontFamily: MONO, fontWeight: 600, fontSize: 22, padding: '7px 12px', borderRadius: 9, background: red ? K.red : '#fff', color: red ? '#fff' : K.ink, boxShadow: red ? 'none' : `0 0 0 1.5px ${K.line}` }}>{s}</div>
            );
          })}
        </div>
      </div>
      <Lower top={RAIL.y + 40}><Pill t={t} at={verbs} size={28}>Agents that plan, review, test and fix</Pill></Lower>
    </Zone>
  );
};

/* ── 4 · Part 5: the AI dev team around ECC (real agent files), then the README loop ─────────────────── */
const ROLES: [string, string, number, number][] = [
  ['Planner', 'planner', 150, 70], ['Architect', 'architect', 762, 70], ['Reviewer', 'code-reviewer', 110, 300],
  ['Tester', 'tdd-guide', 802, 300], ['Fixer', 'build-error-resolver', 456, 420],
];
export const LOOP = ['plan', 'test', 'implement', 'review', 'verify', 'remember', 'improve'];
const LoopStrip: React.FC<{ t: number; at: number; hot?: (i: number) => boolean; step?: number }> = ({ t, at, hot, step = 0.1 }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 6, justifyContent: 'center' }}>
    {LOOP.map((w, i) => {
      const h = hot ? hot(i) : false;
      return (
        <React.Fragment key={w}>
          {i ? <span style={{ fontWeight: 800, fontSize: 22, color: K.soft, opacity: ramp(t, at + i * step, 0.2) }}>→</span> : null}
          <In t={t} at={at + i * step} y={10}>
            <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 23, padding: '9px 12px', borderRadius: 10, background: h ? K.red : K.ink, color: '#fff' }}>{w}</div>
          </In>
        </React.Fragment>
      );
    })}
  </div>
);
export const TeamCard: React.FC<CardProps<{ hub: number; roles: number; loop: number; team: number }>> = ({ t, k = {} }) => {
  const { hub = 0.05, roles = 0.3, loop = 1.5, team = 2.2 } = k;
  const C = { x: 456, y: 230 };
  return (
    <Zone>
      <In t={t} at={hub} y={10}>
        <div style={{ fontWeight: 800, fontSize: 50, letterSpacing: '-0.03em', textAlign: 'center' }}>Not a few tools. <Mark t={t} at={hub + 0.3}>A dev team.</Mark></div>
      </In>
      <svg width={ZONE.w} height={500} style={{ position: 'absolute', left: 0, top: 0 }}>
        {ROLES.map(([r, , x, y], i) => {
          const at = roles + i * 0.15;
          const ty = y + 56;
          const p = eOut(ramp(t, at, 0.4));
          const loopT = ((t - at) * 0.7 + i * 0.21) % 1;
          return (
            <g key={r}>
              <line x1={C.x} y1={C.y + 60} x2={C.x + (x - C.x) * p} y2={C.y + 60 + (ty - C.y - 60) * p} stroke={K.soft} strokeWidth={3} strokeDasharray="7 7" />
              {t > at + 0.4 ? <circle cx={C.x + (x - C.x) * loopT} cy={C.y + 60 + (ty - C.y - 60) * loopT} r={7} fill={K.red} /> : null}
            </g>
          );
        })}
      </svg>
      <In t={t} at={hub} style={{ position: 'absolute', left: C.x - 70, top: C.y }}>
        <div style={{ width: 140, height: 120, borderRadius: 26, background: K.red, color: '#fff', display: 'grid', placeItems: 'center', fontWeight: 800, fontSize: 46, boxShadow: '0 18px 36px rgba(207,32,41,0.32)' }}>ECC</div>
      </In>
      {ROLES.map(([r, file, x, y], i) => (
        <In key={r} t={t} at={roles + i * 0.15} style={{ position: 'absolute', left: x - 105, top: y + 14 }}>
          <Box style={{ width: 210, padding: '14px 0 12px', textAlign: 'center' }}>
            <div style={{ fontWeight: 800, fontSize: 32 }}>{r}</div>
            <div style={{ fontFamily: MONO, fontWeight: 600, fontSize: 17, color: K.mid, marginTop: 2 }}>{file}.md</div>
          </Box>
        </In>
      ))}
      <div style={{ position: 'absolute', left: 0, top: 532, width: ZONE.w }}>
        <LoopStrip t={t} at={loop} />
      </div>
      <Lower top={RAIL.y + 40}><Pill t={t} at={team} size={28}>Plans before it builds. Checks its own work.</Pill></Lower>
    </Zone>
  );
};

/* ── 5 · Part 6: the loop, "remember → improve" lights up, a repeated win becomes a new skill ───────── */
export const LearnCard: React.FC<CardProps<{ loop: number; light: number; win: number; skill: number; quote: number }>> = ({ t, k = {} }) => {
  const { loop = 0.05, light = 0.6, win = 1.1, skill = 1.6, quote = 2.1 } = k;
  const lit = t >= light;
  return (
    <Zone>
      <In t={t} at={0.05} y={14}>
        <div style={{ fontWeight: 800, fontSize: 54, letterSpacing: '-0.03em', lineHeight: 1.08 }}>It gets <Mark t={t} at={light}>better the more</Mark><br />you use it</div>
      </In>
      <div style={{ marginTop: 34 }}>
        <LoopStrip t={t} at={loop} step={0.04} hot={(i) => lit && i >= 5} />
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 22, marginTop: 40 }}>
        <In t={t} at={win} style={{ flex: 1 }}>
          <Box style={{ padding: '22px 26px', height: 150 }}>
            <div style={{ fontWeight: 700, fontSize: 22, color: K.mid, letterSpacing: '0.06em' }}>YOU, AGAIN AND AGAIN</div>
            <div style={{ fontWeight: 800, fontSize: 40, marginTop: 10 }}>Repeated win</div>
            <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>{[0, 1, 2].map((i) => <div key={i} style={{ width: 34, height: 34, borderRadius: 17, background: K.ink, color: '#fff', fontSize: 20, fontWeight: 800, display: 'grid', placeItems: 'center', opacity: ramp(t, win + 0.2 + i * 0.12, 0.2) }}>✓</div>)}</div>
          </Box>
        </In>
        <div style={{ fontWeight: 800, fontSize: 56, color: K.red, opacity: ramp(t, skill - 0.2, 0.2) }}>→</div>
        <In t={t} at={skill} style={{ flex: 1 }}>
          <Box style={{ padding: '22px 26px', height: 150, background: K.red, color: '#fff' }}>
            <div style={{ fontWeight: 700, fontSize: 22, opacity: 0.85, letterSpacing: '0.06em' }}>SAVED AS</div>
            <div style={{ fontWeight: 800, fontSize: 40, marginTop: 10 }}>New skill</div>
            <div style={{ fontFamily: MONO, fontWeight: 600, fontSize: 21, marginTop: 14, opacity: 0.9 }}>skills/&lt;name&gt;/SKILL.md</div>
          </Box>
        </In>
      </div>
      <div style={{ height: 26 }} />
      <ProofWindow t={t} at={quote - 0.4} base={BASE} src="gh-loop.png" crop={[72, 320, 576, 36]} w={ZONE.w} hi={quote - 0.1}
        rects={[[81, 330, 557, 16]]} url={`${REPO} · README`} />
      <Lower top={RAIL.y + 40}><Pill t={t} at={quote} size={26}>README: "turns repeated wins into reusable skills"</Pill></Lower>
    </Zone>
  );
};

/* ── 6 · Part 7a: free, open source, one command ──────────────────────────────────────────────────────── */
const CMD = 'npx ecc-universal@2.2.3 setup';
export const TerminalCard: React.FC<CardProps<{ type: number; proof: number; checks: number; mark: number }>> = ({ t, k = {} }) => {
  const { type = 0.5, proof = 1.4, checks = 1.9, mark = 0.3 } = k;
  const n = Math.floor(CMD.length * ramp(t, type, 0.7));
  return (
    <Zone>
      <In t={t} at={0.05} y={14}>
        <div style={{ fontWeight: 800, fontSize: 56, letterSpacing: '-0.03em', lineHeight: 1.08 }}>Free. Open source.<br /><Mark t={t} at={mark}>One command.</Mark></div>
      </In>
      <div style={{ height: 26 }} />
      <In t={t} at={type - 0.3}>
        <div style={{ borderRadius: 18, overflow: 'hidden', background: '#111', boxShadow: '0 22px 50px rgba(0,0,0,0.28)' }}>
          <Bar label="terminal" dark />
          <div style={{ padding: '30px 32px 32px', fontFamily: MONO, fontSize: 40, fontWeight: 600, color: '#F2F2F2', whiteSpace: 'pre' }}>
            <span style={{ color: K.red, fontWeight: 800 }}>$ </span>{CMD.slice(0, n)}
            {t >= type && n < CMD.length ? <span style={{ background: '#F2F2F2', color: '#111' }}> </span> : null}
          </div>
        </div>
      </In>
      <div style={{ height: 18 }} />
      <ProofWindow t={t} at={proof} base={BASE} src="gh-install.png" crop={[68, 300, 300, 44]} w={ZONE.w} hi={proof + 0.3}
        rects={[[81, 315, 237, 16]]} url={`${REPO} · README · Install ECC`} />
      <Lower top={RAIL.y + 40}>
        {['MIT license', 'No clone needed', 'ecc@ecc plugin'].map((c, i) => (
          <In key={c} t={t} at={checks + i * 0.15} y={12}>
            <div style={{ fontWeight: 700, fontSize: 25, padding: '12px 16px', borderRadius: 14, background: '#fff', boxShadow: shadow, whiteSpace: 'nowrap' }}><span style={{ color: K.red, fontWeight: 800 }}>✓ </span>{c}</div>
          </In>
        ))}
      </Lower>
    </Zone>
  );
};

/* ── 7 · Part 7b: the tip. Pick ONE install method, never stack them (README: "Do not stack install methods") */
export const OneMethodCard: React.FC<CardProps<{ a: number; b: number; stack: number; proof: number; rule: number }>> = ({ t, k = {} }) => {
  const { a = 0.3, b = 0.55, stack = 1.1, proof = 1.6, rule = 2.2 } = k;
  const s = eOut(ramp(t, stack + 0.3, 0.3));
  const Opt: React.FC<{ at: number; tag: string; name: string; cmd: string }> = ({ at, tag, name, cmd }) => (
    <In t={t} at={at} style={{ flex: 1 }}>
      <Box style={{ padding: '18px 22px', height: 158 }}>
        <div style={{ fontWeight: 800, fontSize: 20, color: K.red, letterSpacing: '0.08em' }}>{tag}</div>
        <div style={{ fontWeight: 800, fontSize: 36, marginTop: 4 }}>{name}</div>
        <div style={{ fontFamily: MONO, fontWeight: 600, fontSize: 19, marginTop: 12, background: K.cream, padding: '8px 10px', borderRadius: 8, whiteSpace: 'nowrap' }}>{cmd}</div>
      </Box>
    </In>
  );
  return (
    <Zone>
      <In t={t} at={0.05} y={14}>
        <div style={{ fontWeight: 800, fontSize: 54, letterSpacing: '-0.03em', lineHeight: 1.08 }}>One tip: pick <Mark t={t} at={0.3}>ONE</Mark> install method</div>
      </In>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 26 }}>
        <Opt at={a} tag="PATH A" name="Guided" cmd="npx ecc-universal@2.2.3 setup" />
        <div style={{ fontWeight: 800, fontSize: 32, color: K.mid, opacity: ramp(t, b - 0.1, 0.2) }}>OR</div>
        <Opt at={b} tag="PATH B" name="Native" cmd="/plugin install ecc@ecc" />
      </div>
      <In t={t} at={stack} style={{ marginTop: 20 }}>
        <Box style={{ padding: '16px 22px', display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ fontWeight: 800, fontSize: 28, marginRight: 6, whiteSpace: 'nowrap' }}>Both =</div>
          {['tdd-workflow', 'tdd-workflow', 'security-review', 'security-review'].map((c, i) => (
            <div key={i} style={{ position: 'relative', fontFamily: MONO, fontWeight: 600, fontSize: 20, padding: '6px 10px', borderRadius: 8, boxShadow: `0 0 0 1.5px ${i % 2 ? K.red : K.line}`, color: i % 2 ? K.red : K.ink, whiteSpace: 'nowrap' }}>
              {c}
              {i % 2 ? <div style={{ position: 'absolute', left: -4, top: '50%', height: 4, width: `calc(${s * 100}% + 8px)`, background: K.red, borderRadius: 2 }} /> : null}
            </div>
          ))}
        </Box>
      </In>
      <div style={{ height: 18 }} />
      <ProofWindow t={t} at={proof} base={BASE} src="gh-stack.png" crop={[58, 272, 470, 32]} w={ZONE.w} hi={proof + 0.3}
        rects={[[65, 280, 220, 18]]} url={`${REPO} · README`} />
      <Lower top={RAIL.y + 40}><Pill t={t} at={rule} red size={28}>Stack them and you get every skill twice</Pill></Lower>
    </Zone>
  );
};

/* ── 8 · Part 8: COMMENT WINNER. The keyword is on screen and in the caption, never spoken. ─────────── */
export const CommentCard: React.FC<CardProps<{ guide: number; type: number }>> = ({ t, k = {} }) => {
  const { guide = 0.7, type = 1.0 } = k;
  const p = t <= 0 ? 1 : pop(t, 0.05, 0.4);
  const word = 'WINNER';
  const n = Math.floor(word.length * ramp(t, type, 0.6));
  return (
    <Zone>
      <div style={{ position: 'absolute', left: 0, top: 10, width: 620, height: 560, background: K.red, borderRadius: 30, boxShadow: '0 24px 50px rgba(207,32,41,0.28)', transform: `scale(${0.9 + 0.1 * Math.min(p, 1.05)})`, opacity: Math.min(1, p * 1.5), color: '#fff', padding: '48px 46px' }}>
        <div style={{ fontWeight: 700, fontSize: 46, letterSpacing: '0.08em', opacity: 0.92 }}>COMMENT</div>
        <div style={{ fontWeight: 800, fontSize: 124, letterSpacing: '-0.03em', lineHeight: 1.02, marginTop: 8 }}>WINNER</div>
        <div style={{ height: 5, width: 130, background: '#fff', borderRadius: 3, margin: '36px 0 30px', opacity: 0.8 }} />
        <div style={{ fontWeight: 600, fontSize: 38, lineHeight: 1.25 }}>and I'll send you the repo + my step by step setup guide</div>
      </div>
      <In t={t} at={guide} style={{ position: 'absolute', left: 628, top: 70 }}>
        <div style={{ width: 268, height: 400, background: '#fff', borderRadius: 14, boxShadow: shadow, transform: 'rotate(5deg)', padding: '26px 24px', position: 'relative' }}>
          <div style={{ fontSize: 15, fontWeight: 800, color: K.red, letterSpacing: '0.1em' }}>FREE PDF</div>
          <div style={{ fontSize: 35, fontWeight: 800, lineHeight: 1.08, marginTop: 10, letterSpacing: '-0.02em' }}>ECC Setup Guide</div>
          {[0.9, 0.75, 0.85, 0.6, 0.8, 0.7, 0.55].map((w, i) => <div key={i} style={{ height: 10, width: `${w * 100}%`, background: i === 2 ? 'rgba(207,32,41,0.35)' : K.line, borderRadius: 5, marginTop: i ? 16 : 26 }} />)}
          <div style={{ position: 'absolute', bottom: 22, left: 24, fontSize: 15, fontWeight: 600, color: K.mid }}>Rozgaar Rhythms</div>
        </div>
      </In>
      <Lower top={RAIL.y + 2}>
        <In t={t} at={type - 0.3} y={14}>
          <div style={{ width: 700, height: 92, background: '#fff', borderRadius: 46, boxShadow: shadow, display: 'flex', alignItems: 'center', padding: '0 14px 0 34px', gap: 16 }}>
            <div style={{ flex: 1, fontSize: 36, fontWeight: 800, color: n ? K.ink : K.soft }}>
              {n ? word.slice(0, n) : 'Add a comment…'}
              {n && n < word.length ? <span style={{ display: 'inline-block', width: 3, height: 36, background: K.ink, marginLeft: 3, verticalAlign: -4 }} /> : null}
            </div>
            <div style={{ background: n === word.length ? K.red : K.soft, color: '#fff', fontSize: 28, fontWeight: 800, padding: '16px 28px', borderRadius: 32 }}>Post</div>
          </div>
        </In>
      </Lower>
    </Zone>
  );
};

export type { Rect };
export const CARDS: React.FC<{ t: number }>[] = [HookCard, ProofCard, StarsCard, CountsCard, TeamCard, LearnCard, TerminalCard, OneMethodCard, CommentCard];
