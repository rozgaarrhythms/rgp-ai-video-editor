import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { C, EASE, FONT, FPS, SHADOW } from './stage';

export type SceneProps = { frame: number; dur: number; zone: Zone; props: Record<string, unknown> };
export type Zone = { x: number; y: number; w: number; h: number };

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

export const ramp = (f: number, delay: number, dur: number, easing = EASE.out): number =>
  interpolate(f, [delay * FPS, (delay + dur) * FPS], [0, 1], { ...clamp, easing });

const Kicker: React.FC<{ children: React.ReactNode; t: number; color?: string }> = ({
  children, t, color = C.red,
}) => (
  <div style={{
    font: `700 22px/1 ${FONT.sans}`, letterSpacing: '.26em', textTransform: 'uppercase',
    color, opacity: t, transform: `translateY(${(1 - t) * 14}px)`, marginBottom: 20,
  }}>{children}</div>
);

const Head: React.FC<{ children: React.ReactNode; size?: number; t: number; color?: string }> = ({
  children, size = 76, t, color = C.ink,
}) => (
  <div style={{
    font: `900 ${size}px/0.98 ${FONT.sans}`, letterSpacing: '-.035em',
    textTransform: 'uppercase', color,
    opacity: t, transform: `translateY(${(1 - t) * 26}px)`,
  }}>{children}</div>
);

/** A panel that arrives, used by nearly every graphic here. */
const Panel: React.FC<{
  t: number; children: React.ReactNode; style?: React.CSSProperties; accent?: string;
}> = ({ t, children, style, accent = C.border }) => (
  <div style={{
    background: C.card, border: `1.5px solid ${accent}`, borderRadius: 18,
    boxShadow: SHADOW.panel, opacity: t,
    transform: `translateY(${(1 - t) * 22}px) scale(${0.97 + t * 0.03})`,
    ...style,
  }}>{children}</div>
);

const Wrap: React.FC<{ zone: Zone; children: React.ReactNode; center?: boolean }> = ({
  zone, children, center = false,
}) => (
  <div style={{
    position: 'absolute', left: zone.x, top: zone.y, width: zone.w, height: zone.h,
    display: 'flex', flexDirection: 'column',
    justifyContent: center ? 'center' : 'flex-start',
    alignItems: center ? 'center' : 'flex-start',
    textAlign: center ? 'center' : 'left',
  }}>{children}</div>
);

/* ── title ─────────────────────────────────────────────────────────── */

export const Title: React.FC<SceneProps> = ({ frame, zone, props }) => {
  const a = ramp(frame, 0.08, 0.5);
  const b = ramp(frame, 0.26, 0.5);
  const line = props.line as string | undefined;
  return (
    <Wrap zone={zone} center>
      <Kicker t={a}>{(props.kicker as string) ?? 'the question'}</Kicker>
      {line ? (
        <Head t={b} size={104}>{line}</Head>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: 44 }}>
          <Head t={a} size={158}>MCP</Head>
          <div style={{
            font: `italic 700 78px/1 ${FONT.serif}`, color: C.red,
            opacity: b, transform: `scale(${0.7 + b * 0.3})`,
          }}>vs</div>
          <Head t={b} size={158}>CLI</Head>
        </div>
      )}
    </Wrap>
  );
};

/* ── acronym expansions ────────────────────────────────────────────── */

const Expand: React.FC<{ frame: number; zone: Zone; short: string; words: string[]; tint: string }> =
  ({ frame, zone, short, words, tint }) => (
    <Wrap zone={zone}>
      <Kicker t={ramp(frame, 0.05, 0.4)} color={tint}>stands for</Kicker>
      <Head t={ramp(frame, 0.12, 0.45)} size={132} color={tint}>{short}</Head>
      <div style={{ marginTop: 26, display: 'flex', flexDirection: 'column', gap: 10 }}>
        {words.map((w, i) => {
          const t = ramp(frame, 0.5 + i * 0.16, 0.4);
          return (
            <div key={w} style={{
              font: `500 42px/1.1 ${FONT.sans}`, color: C.muted, letterSpacing: '-.01em',
              opacity: t, transform: `translateX(${(1 - t) * -22}px)`,
            }}>
              <span style={{ color: tint, fontWeight: 900 }}>{w[0]}</span>{w.slice(1)}
            </div>
          );
        })}
      </div>
    </Wrap>
  );

export const CliDef: React.FC<SceneProps> = ({ frame, zone }) => (
  <Expand frame={frame} zone={zone} short="CLI" tint={C.blue}
    words={['Command', 'Line', 'Interface']} />
);

export const McpDef: React.FC<SceneProps> = ({ frame, zone }) => (
  <Wrap zone={zone} center>
    <Kicker t={ramp(frame, 0.05, 0.4)}>model context protocol</Kicker>
    <Head t={ramp(frame, 0.14, 0.5)} size={150}>MCP</Head>
    <div style={{
      marginTop: 22, font: `italic 700 46px/1.2 ${FONT.serif}`, color: C.cream,
      opacity: ramp(frame, 0.45, 0.5),
    }}>a toolbox, not a button</div>
  </Wrap>
);

/* ── the remote controller ─────────────────────────────────────────── */

const BUTTONS = ['press this button', 'run this command', 'go back to this page'];

export const Remote: React.FC<SceneProps> = ({ frame, zone }) => {
  const body = ramp(frame, 0.05, 0.5, EASE.snap);
  return (
    <Wrap zone={zone}>
      <Kicker t={ramp(frame, 0, 0.35)} color={C.blue}>cli is a</Kicker>
      <Head t={ramp(frame, 0.08, 0.45)} size={82}>Remote<br />controller</Head>
      <div style={{ display: 'flex', flexDirection: 'row', gap: 34, marginTop: 34, alignItems: 'flex-start' }}>
        {/* the handset */}
        <div style={{
          width: 148, height: 300, borderRadius: 24, background: C.cardHi,
          border: `1.5px solid ${C.borderHi}`, boxShadow: SHADOW.panel,
          opacity: body, transform: `translateY(${(1 - body) * 20}px)`,
          padding: 18, display: 'flex', flexDirection: 'column', gap: 12,
        }}>
          {Array.from({ length: 6 }).map((_, i) => {
            const on = ramp(frame, 1.0 + i * 0.22, 0.18);
            const off = 1 - ramp(frame, 1.24 + i * 0.22, 0.3);
            const lit = Math.min(on, off);
            return (
              <div key={i} style={{
                height: 34, borderRadius: 9,
                background: lit > 0.3 ? C.blue : '#242424',
                border: `1px solid ${lit > 0.3 ? C.blue : C.border}`,
                boxShadow: lit > 0.3 ? `0 0 22px ${C.blue}88` : 'none',
              }} />
            );
          })}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14, paddingTop: 6 }}>
          {BUTTONS.map((b, i) => {
            const t = ramp(frame, 1.05 + i * 0.45, 0.4);
            return (
              <div key={b} style={{
                font: `500 34px/1.2 ${FONT.sans}`, color: C.cream,
                opacity: t, transform: `translateX(${(1 - t) * 26}px)`,
                display: 'flex', flexDirection: 'row', alignItems: 'center', gap: 14,
              }}>
                <span style={{ color: C.blue, fontWeight: 900 }}>&rsaquo;</span>{b}
              </div>
            );
          })}
          <div style={{
            marginTop: 16, font: `italic 700 32px/1.25 ${FONT.serif}`, color: C.dim,
            opacity: ramp(frame, 2.5, 0.5), maxWidth: 420,
          }}>you say exactly what to do, and how</div>
        </div>
      </div>
    </Wrap>
  );
};

/* ── the toolbox ───────────────────────────────────────────────────── */

const TOOLS = ['read', 'write', 'search', 'create', 'update', 'upload'];

export const Toolbox: React.FC<SceneProps> = ({ frame, zone }) => (
  <Wrap zone={zone}>
    <Kicker t={ramp(frame, 0, 0.35)}>mcp gives your ai a</Kicker>
    <Head t={ramp(frame, 0.08, 0.45)} size={96}>Toolbox</Head>
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 30, maxWidth: 620 }}>
      {TOOLS.map((t, i) => {
        const a = ramp(frame, 0.45 + i * 0.1, 0.34, EASE.snap);
        return (
          <div key={t} style={{
            padding: '14px 24px', borderRadius: 12, background: C.cardHi,
            border: `1px solid ${C.borderHi}`,
            font: `700 30px/1 ${FONT.sans}`, letterSpacing: '.04em',
            textTransform: 'uppercase', color: C.cream,
            opacity: a, transform: `translateY(${(1 - a) * 18}px) scale(${0.9 + a * 0.1})`,
          }}>{t}</div>
        );
      })}
    </div>
    <div style={{
      marginTop: 30, font: `italic 700 34px/1.3 ${FONT.serif}`, color: C.cream,
      opacity: ramp(frame, 1.5, 0.5), maxWidth: 620,
    }}>and it decides which one the job needs</div>
  </Wrap>
);

/* ── an MCP server ─────────────────────────────────────────────────── */

export const Server: React.FC<SceneProps> = ({ frame, zone, props }) => {
  const name = (props.name as string) ?? 'Notion';
  const tint = (props.tint as string) ?? C.ink;
  const task = (props.task as string) ?? '';
  const bullets = (props.bullets as string[]) ?? [];
  const head = ramp(frame, 0.05, 0.45);

  return (
    <Wrap zone={zone}>
      <div style={{
        display: 'flex', flexDirection: 'row', alignItems: 'center', gap: 18,
        opacity: head, transform: `translateY(${(1 - head) * 18}px)`,
      }}>
        <div style={{
          width: 20, height: 20, borderRadius: 6, background: tint,
          boxShadow: `0 0 26px ${tint}77`,
        }} />
        <div style={{
          font: `900 70px/1 ${FONT.sans}`, letterSpacing: '-.035em', color: C.ink,
        }}>{name}</div>
        <div style={{
          font: `700 22px/1 ${FONT.sans}`, letterSpacing: '.2em', color: C.dim,
          textTransform: 'uppercase', paddingTop: 12,
        }}>mcp</div>
      </div>

      <Panel t={ramp(frame, 0.3, 0.5)} accent={C.borderHi}
        style={{ marginTop: 26, padding: '22px 26px', width: '100%', maxWidth: 680 }}>
        <div style={{ font: `700 18px/1 ${FONT.sans}`, letterSpacing: '.2em', color: C.dim, textTransform: 'uppercase' }}>
          you say
        </div>
        <div style={{ marginTop: 12, font: `500 36px/1.25 ${FONT.sans}`, color: C.cream }}>
          &ldquo;{task}&rdquo;
        </div>
      </Panel>

      <div style={{ marginTop: 26, display: 'flex', flexDirection: 'column', gap: 13 }}>
        <div style={{
          font: `700 18px/1 ${FONT.sans}`, letterSpacing: '.2em', color: tint,
          textTransform: 'uppercase', opacity: ramp(frame, 0.85, 0.4),
        }}>it works out</div>
        {bullets.map((b, i) => {
          const t = ramp(frame, 1.0 + i * 0.28, 0.38);
          return (
            <div key={b} style={{
              font: `500 34px/1.15 ${FONT.sans}`, color: C.muted,
              opacity: t, transform: `translateX(${(1 - t) * -20}px)`,
              display: 'flex', flexDirection: 'row', alignItems: 'center', gap: 14,
            }}>
              <span style={{ width: 9, height: 9, borderRadius: 9, background: tint, display: 'inline-block' }} />
              {b}
            </div>
          );
        })}
      </div>
    </Wrap>
  );
};

/* ── the pipeline you already built ────────────────────────────────── */

const STEPS: Array<[string, string]> = [
  ['Notion', 'the database'],
  ['Nano Banana Pro', 'certain image tasks'],
  ['Seedance 2.5', 'the video generations'],
];

export const Pipeline: React.FC<SceneProps> = ({ frame, zone, props }) => {
  const lit = props.lit === true;
  return (
    <Wrap zone={zone}>
      <Kicker t={ramp(frame, 0, 0.35)}>you already built this</Kicker>
      <Head t={ramp(frame, 0.08, 0.45)} size={74}>Your pipeline</Head>
      <div style={{ marginTop: 28, display: 'flex', flexDirection: 'column', gap: 12, width: '100%', maxWidth: 700 }}>
        {STEPS.map(([n, role], i) => {
          const t = ramp(frame, 0.45 + i * 0.3, 0.42);
          return (
            <React.Fragment key={n}>
              {i > 0 ? (
                <div style={{
                  width: 2, height: 22, marginLeft: 28, background: C.borderHi,
                  opacity: ramp(frame, 0.6 + i * 0.3, 0.3),
                }} />
              ) : null}
              <div style={{
                display: 'flex', flexDirection: 'row', alignItems: 'center', gap: 20,
                padding: '18px 22px', borderRadius: 14, background: C.card,
                border: `1.5px solid ${lit ? C.red : C.border}`,
                boxShadow: lit ? `0 0 30px ${C.red}22` : 'none',
                opacity: t, transform: `translateY(${(1 - t) * 18}px)`,
              }}>
                <div style={{
                  width: 14, height: 14, borderRadius: 14,
                  background: lit ? C.red : C.borderHi,
                }} />
                <div style={{ font: `700 36px/1 ${FONT.sans}`, color: C.ink, letterSpacing: '-.02em' }}>{n}</div>
                <div style={{ font: `500 26px/1 ${FONT.sans}`, color: C.dim, marginLeft: 'auto' }}>{role}</div>
              </div>
            </React.Fragment>
          );
        })}
      </div>
      <div style={{
        marginTop: 26, font: `italic 700 36px/1.25 ${FONT.serif}`,
        color: lit ? C.red : C.cream, opacity: ramp(frame, 1.7, 0.5),
      }}>{lit ? 'just say: run the workflow' : 'the architecture already exists'}</div>
    </Wrap>
  );
};

/* ── the comparison ────────────────────────────────────────────────── */

export const Compare: React.FC<SceneProps> = ({ frame, zone }) => {
  const cols: Array<[string, string, string, string]> = [
    ['MCP', C.cream, 'figure out these tools', 'and use them'],
    ['CLI', C.blue, "i've already built this", 'run it'],
  ];
  return (
    <Wrap zone={zone} center>
      <div style={{ display: 'flex', flexDirection: 'row', gap: 60, alignItems: 'stretch', width: '100%' }}>
        {cols.map(([name, tint, a, b], i) => {
          const t = ramp(frame, 0.1 + i * 0.35, 0.5);
          return (
            <div key={name} style={{
              flex: 1, padding: '40px 44px', borderRadius: 20,
              background: C.card, border: `1.5px solid ${C.border}`,
              boxShadow: SHADOW.panel,
              opacity: t, transform: `translateY(${(1 - t) * 30}px)`,
              textAlign: 'left',
            }}>
              <div style={{ font: `900 86px/1 ${FONT.sans}`, letterSpacing: '-.04em', color: tint }}>{name}</div>
              <div style={{ width: 62, height: 5, background: tint, margin: '22px 0 24px' }} />
              <div style={{ font: `500 40px/1.25 ${FONT.sans}`, color: C.ink }}>{a}</div>
              <div style={{ font: `italic 700 40px/1.3 ${FONT.serif}`, color: C.dim, marginTop: 8 }}>{b}</div>
            </div>
          );
        })}
      </div>
    </Wrap>
  );
};

/* ── the future ────────────────────────────────────────────────────── */

export const Equation: React.FC<SceneProps> = ({ frame, zone }) => {
  const a = ramp(frame, 0.08, 0.45);
  const plus = ramp(frame, 0.4, 0.4, EASE.snap);
  const b = ramp(frame, 0.6, 0.45);
  return (
    <Wrap zone={zone}>
      <Kicker t={ramp(frame, 0, 0.35)}>the future is not either</Kicker>
      <div style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: 28, marginTop: 14 }}>
        <Head t={a} size={116}>MCP</Head>
        <div style={{
          font: `900 96px/1 ${FONT.sans}`, color: C.red,
          opacity: plus, transform: `rotate(${(1 - plus) * -90}deg) scale(${0.5 + plus * 0.5})`,
        }}>+</div>
        <Head t={b} size={116} color={C.blue}>CLI</Head>
      </div>
      <div style={{
        marginTop: 30, font: `italic 700 40px/1.3 ${FONT.serif}`, color: C.cream,
        opacity: ramp(frame, 1.0, 0.5), maxWidth: 640,
      }}>decide with one, execute with the other</div>
    </Wrap>
  );
};

export const Tokens: React.FC<SceneProps> = ({ frame, zone }) => {
  const bar = ramp(frame, 0.5, 1.1, EASE.inOut);
  return (
    <Wrap zone={zone}>
      <Kicker t={ramp(frame, 0, 0.35)}>and it costs less</Kicker>
      <Head t={ramp(frame, 0.08, 0.45)} size={78}>Optimise<br />your tokens</Head>
      <div style={{ width: '100%', maxWidth: 640, marginTop: 34 }}>
        {[['re-engineer every time', 1.0, C.borderHi], ['run what exists', 0.34, C.red]].map(([label, frac, col], i) => {
          const t = ramp(frame, 0.55 + i * 0.3, 0.4);
          return (
            <div key={label as string} style={{ marginBottom: 22, opacity: t }}>
              <div style={{
                font: `700 20px/1 ${FONT.sans}`, letterSpacing: '.16em',
                textTransform: 'uppercase', color: C.dim, marginBottom: 10,
              }}>{label}</div>
              <div style={{ height: 26, borderRadius: 13, background: '#1C1C1C', overflow: 'hidden' }}>
                <div style={{
                  width: `${(frac as number) * 100 * bar}%`, height: '100%',
                  background: col as string, borderRadius: 13,
                }} />
              </div>
            </div>
          );
        })}
      </div>
    </Wrap>
  );
};

export const EndCard: React.FC<SceneProps> = ({ frame, zone }) => (
  <Wrap zone={zone} center>
    <Kicker t={ramp(frame, 0.05, 0.4)}>the full breakdown</Kicker>
    <Head t={ramp(frame, 0.12, 0.5)} size={92}>I made a PDF</Head>
    <div style={{
      marginTop: 26, font: `500 34px/1.3 ${FONT.sans}`, color: C.muted,
      opacity: ramp(frame, 0.5, 0.5),
    }}>how the architectures actually differ</div>
    <div style={{
      marginTop: 42, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12,
      opacity: ramp(frame, 0.9, 0.5),
    }}>
      <div style={{ width: 80, height: 5, background: C.red }} />
      <div style={{
        font: `900 38px/1 ${FONT.sans}`, letterSpacing: '.09em',
        textTransform: 'uppercase', color: C.ink, marginTop: 8,
      }}>Follow + subscribe</div>
    </div>
  </Wrap>
);

export const SCENES: Record<string, React.FC<SceneProps>> = {
  title: Title,
  cliDef: CliDef,
  remote: Remote,
  mcpDef: McpDef,
  toolbox: Toolbox,
  server: Server,
  pipeline: Pipeline,
  compare: Compare,
  equation: Equation,
  tokens: Tokens,
  endcard: EndCard,
};
