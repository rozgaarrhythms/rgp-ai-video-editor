import React from 'react';
import {
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  Video,
} from 'remotion';
import { Badge, Gear, ProbabilityBar } from './primitives';
import { C, FONT, FPS, SHADOW, TOP_BOX } from './theme';

export const TopBoxContainer: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => (
  <div
    style={{
      position: 'absolute',
      left: TOP_BOX.x,
      top: TOP_BOX.y,
      width: TOP_BOX.w,
      height: TOP_BOX.h,
      borderRadius: TOP_BOX.radius,
      background: C.card,
      border: `1.5px solid ${C.border}`,
      overflow: 'hidden',
      boxShadow: SHADOW.card,
      display: 'flex',
      flexDirection: 'column',
      zIndex: 20,
    }}
  >
    {children}
  </div>
);

/**
 * Scene 1: Frames 0 – 690 (0:00 – 23.0s)
 * Hook & The Comment Paradox
 */
export const Scene1Hook: React.FC = () => {
  const frame = useCurrentFrame();

  // 0s - 4.5s (0-135): Stop Using ChatGPT For Everything
  if (frame < 135) {
    const pop = spring({ frame, fps: FPS, config: { damping: 12 } });
    return (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '40px 48px',
          background: `radial-gradient(circle at 50% 30%, rgba(240,49,61,0.18) 0%, rgba(14,14,14,1) 80%)`,
          transform: `scale(${interpolate(pop, [0, 1], [0.94, 1])})`,
          opacity: pop,
          textAlign: 'center',
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 10,
            padding: '8px 20px',
            background: 'rgba(240,49,61,0.2)',
            border: `1.5px solid ${C.red}`,
            borderRadius: 30,
            marginBottom: 20,
          }}
        >
          <div
            style={{
              width: 10,
              height: 10,
              borderRadius: '50%',
              background: C.red,
              boxShadow: '0 0 10px #F0313D',
            }}
          />
          <span
            style={{
              fontFamily: FONT.mono,
              fontSize: 16,
              fontWeight: 800,
              color: C.ink,
              letterSpacing: '0.08em',
            }}
          >
            ARCHITECTURE ALERT
          </span>
        </div>

        <h1
          style={{
            fontFamily: FONT.black,
            fontSize: 48,
            fontWeight: 900,
            color: C.ink,
            lineHeight: 1.15,
            margin: '0 0 18px 0',
            letterSpacing: '-0.02em',
          }}
        >
          STOP USING <span style={{ color: C.red }}>CHATGPT</span> FOR
          EVERYTHING 🛑
        </h1>

        <p
          style={{
            fontFamily: FONT.black,
            fontSize: 24,
            color: C.dim,
            margin: '0 0 28px 0',
          }}
        >
          Meet Jev · Built by the Co-Inventor of ChatGPT
        </p>

        <div style={{ display: 'flex', gap: 14 }}>
          <Badge text="⚡ 50ms LATENCY" color={C.cream} bg={C.cardHi} />
          <Badge text="💰 40x CHEAPER" color={C.green} bg={C.cardHi} />
          <Badge text="ZERO ESSAYS" color={C.red} bg={C.cardHi} />
        </div>
      </div>
    );
  }

  // 4.5s - 12.0s (135 - 360): Diogo Almeida Launch Tweet
  if (frame < 360) {
    const pop = spring({ frame: frame - 135, fps: FPS, config: { damping: 14 } });
    return (
      <div
        style={{
          width: '100%',
          height: '100%',
          position: 'relative',
          background: '#0B0D11',
          overflow: 'hidden',
        }}
      >
        <Img
          src={staticFile('jev/social_diogo_launch.png')}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            transform: `scale(${interpolate(pop, [0, 1], [0.96, 1])})`,
            opacity: pop,
          }}
        />
        <div
          style={{
            position: 'absolute',
            bottom: 20,
            left: 24,
            right: 24,
            padding: '12px 20px',
            background: 'rgba(7,7,7,0.92)',
            border: `1.5px solid ${C.red}`,
            borderRadius: 12,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <span
            style={{
              fontFamily: FONT.black,
              fontSize: 20,
              fontWeight: 700,
              color: C.cream,
            }}
          >
            "Why haven't superhuman chat models led to AGI?"
          </span>
          <span
            style={{
              fontFamily: FONT.mono,
              fontSize: 16,
              color: C.red,
              fontWeight: 700,
            }}
          >
            @diogo
          </span>
        </div>
      </div>
    );
  }

  // 12.0s - 23.0s (360 - 690): The Paradox: Doesn't write code, doesn't reason
  const pop = spring({ frame: frame - 360, fps: FPS, config: { damping: 14 } });
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: '36px 44px',
        background: `radial-gradient(circle at 50% 50%, rgba(26,27,33,1) 0%, rgba(10,10,12,1) 100%)`,
        opacity: pop,
      }}
    >
      <div
        style={{
          fontFamily: FONT.mono,
          fontSize: 16,
          color: C.red,
          fontWeight: 800,
          marginBottom: 12,
          letterSpacing: '0.06em',
        }}
      >
        THE JEV PARADOX
      </div>
      <h2
        style={{
          fontFamily: FONT.black,
          fontSize: 34,
          color: C.ink,
          lineHeight: 1.2,
          margin: '0 0 24px 0',
        }}
      >
        Zero Reasoning. Zero Chat. <br />
        <span style={{ color: C.red }}>Pure Semantic Decision Reflex.</span>
      </h2>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            padding: '12px 20px',
            background: 'rgba(255,255,255,0.04)',
            border: `1px solid ${C.border}`,
            borderRadius: 12,
          }}
        >
          <span style={{ fontSize: 24 }}>❌</span>
          <span
            style={{
              fontFamily: FONT.black,
              fontSize: 20,
              color: C.cream,
            }}
          >
            Doesn't write software or code
          </span>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            padding: '12px 20px',
            background: 'rgba(255,255,255,0.04)',
            border: `1px solid ${C.border}`,
            borderRadius: 12,
          }}
        >
          <span style={{ fontSize: 24 }}>❌</span>
          <span
            style={{
              fontFamily: FONT.black,
              fontSize: 20,
              color: C.cream,
            }}
          >
            Doesn't generate 3-paragraph conversational text
          </span>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            padding: '12px 20px',
            background: 'rgba(240,49,61,0.12)',
            border: `1.5px solid ${C.red}`,
            borderRadius: 12,
          }}
        >
          <span style={{ fontSize: 24 }}>⚡</span>
          <span
            style={{
              fontFamily: FONT.black,
              fontSize: 20,
              color: C.ink,
              fontWeight: 800,
            }}
          >
            Evaluates structured choices in parallel in 50–70ms
          </span>
        </div>
      </div>
    </div>
  );
};

/**
 * Scene 2: Frames 690 – 1695 (23.0s – 56.5s)
 * Semantic Decision Maker vs Generative LLMs
 */
export const Scene2System1: React.FC = () => {
  const frame = useCurrentFrame();
  const rel = frame - 690;

  // 23s - 36s (rel: 0 - 390): TypeSafe Home "The First (Public) System One"
  if (rel < 390) {
    const pop = spring({ frame: rel, fps: FPS, config: { damping: 14 } });
    return (
      <div
        style={{
          width: '100%',
          height: '100%',
          position: 'relative',
          background: '#0E1015',
          overflow: 'hidden',
        }}
      >
        <Img
          src={staticFile('jev/typesafe_home.png')}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transform: `scale(${interpolate(pop, [0, 1], [0.97, 1])})`,
            opacity: pop,
          }}
        />
        <div
          style={{
            position: 'absolute',
            top: 20,
            left: 20,
            padding: '8px 18px',
            background: 'rgba(7,7,7,0.85)',
            backdropFilter: 'blur(8px)',
            border: `1.5px solid ${C.red}`,
            borderRadius: 10,
          }}
        >
          <span
            style={{
              fontFamily: FONT.black,
              fontSize: 18,
              fontWeight: 800,
              color: C.ink,
            }}
          >
            THE FIRST (PUBLIC) SYSTEM ONE MODEL
          </span>
        </div>
      </div>
    );
  }

  // 36s - 46s (rel: 390 - 690): System 1 Reflex vs System 2 Deliberation
  if (rel < 690) {
    const pop = spring({ frame: rel - 390, fps: FPS, config: { damping: 14 } });
    return (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: '40px 44px',
          background: `radial-gradient(circle at 50% 50%, rgba(22,23,28,1) 0%, rgba(10,10,12,1) 100%)`,
          opacity: pop,
        }}
      >
        <div
          style={{
            fontFamily: FONT.mono,
            fontSize: 16,
            color: C.red,
            fontWeight: 800,
            marginBottom: 8,
            letterSpacing: '0.08em',
          }}
        >
          COGNITIVE ARCHITECTURE CONTRAST
        </div>
        <h2
          style={{
            fontFamily: FONT.black,
            fontSize: 34,
            color: C.ink,
            margin: '0 0 24px 0',
          }}
        >
          Human Biology: <span style={{ color: C.cream }}>Two Fundamental Systems</span>
        </h2>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
          {/* System 2 */}
          <div
            style={{
              padding: '26px 26px',
              background: 'rgba(255,255,255,0.03)',
              border: `1.5px solid ${C.borderHi}`,
              borderRadius: 18,
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span
                style={{
                  fontFamily: FONT.mono,
                  fontSize: 14,
                  color: C.blue,
                  fontWeight: 800,
                  letterSpacing: '0.05em',
                }}
              >
                🧠 SYSTEM 2 (LLMs)
              </span>
              <span
                style={{
                  fontFamily: FONT.mono,
                  fontSize: 12,
                  color: C.amber,
                  background: 'rgba(255,184,0,0.15)',
                  padding: '2px 8px',
                  borderRadius: 6,
                }}
              >
                2,000ms+
              </span>
            </div>
            <div
              style={{
                fontFamily: FONT.black,
                fontSize: 26,
                fontWeight: 800,
                color: C.ink,
              }}
            >
              Claude · GPT · Gemini
            </div>
            <p style={{ fontFamily: FONT.serif, fontSize: 17, color: C.dim, margin: 0, lineHeight: 1.4 }}>
              Brilliant at complex synthesis, but slow, deliberate, and burns high token cost.
            </p>
            <div
              style={{
                paddingTop: 8,
                borderTop: `1px solid ${C.border}`,
                fontFamily: FONT.mono,
                fontSize: 14,
                color: C.dim,
              }}
            >
              Token-by-token sequential stream
            </div>
          </div>

          {/* System 1 */}
          <div
            style={{
              padding: '26px 26px',
              background: 'rgba(240,49,61,0.1)',
              border: `2px solid ${C.red}`,
              borderRadius: 18,
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
              boxShadow: SHADOW.glowRed,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span
                style={{
                  fontFamily: FONT.mono,
                  fontSize: 14,
                  color: C.red,
                  fontWeight: 800,
                  letterSpacing: '0.05em',
                }}
              >
                ⚡ SYSTEM 1 (JEV)
              </span>
              <span
                style={{
                  fontFamily: FONT.mono,
                  fontSize: 12,
                  color: C.green,
                  background: 'rgba(56,208,122,0.15)',
                  padding: '2px 8px',
                  borderRadius: 6,
                  fontWeight: 800,
                }}
              >
                50ms REFLEX
              </span>
            </div>
            <div
              style={{
                fontFamily: FONT.black,
                fontSize: 26,
                fontWeight: 800,
                color: C.ink,
              }}
            >
              Pure Reflex Action
            </div>
            <p style={{ fontFamily: FONT.serif, fontSize: 17, color: C.cream, margin: 0, lineHeight: 1.4 }}>
              Touch a hot pan → pull hand back in 50ms without writing an emotional essay.
            </p>
            <div
              style={{
                paddingTop: 8,
                borderTop: `1px solid rgba(240,49,61,0.3)`,
                fontFamily: FONT.mono,
                fontSize: 14,
                color: C.green,
                fontWeight: 700,
              }}
            >
              ⚡ Instant parallel decision distribution
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 46s - 56.5s (rel: 690 - 1005): Matija Sosic Wasp demo video playback
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        position: 'relative',
        background: '#000',
        overflow: 'hidden',
      }}
    >
      <Video
        src={staticFile('jev/b3_v2_matija_tldr.mp4')}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
        }}
        muted
      />
      <div
        style={{
          position: 'absolute',
          top: 16,
          right: 20,
          padding: '6px 14px',
          background: 'rgba(0,0,0,0.85)',
          border: `1px solid ${C.borderHi}`,
          borderRadius: 8,
          fontFamily: FONT.mono,
          fontSize: 14,
          color: C.cream,
        }}
      >
        Matija Sosic · CEO Wasp
      </div>
    </div>
  );
};

/**
 * Scene 3: Frames 1695 – 2355 (56.5s – 1:18.5)
 * How Jev Works: Probabilistic Choices
 */
export const Scene3Probabilistic: React.FC = () => {
  const frame = useCurrentFrame();
  const rel = frame - 1695;

  // 56.5s - 70.5s (rel: 0 - 420): Live Animated Probability Distribution
  if (rel < 420) {
    const pop = spring({ frame: rel, fps: FPS, config: { damping: 14 } });
    return (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: '30px 40px',
          background: C.cardPlate,
          opacity: pop,
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 16,
          }}
        >
          <div>
            <div
              style={{
                fontFamily: FONT.mono,
                fontSize: 14,
                color: C.red,
                fontWeight: 800,
                letterSpacing: '0.06em',
              }}
            >
              STRUCTURED PROBABILITY OUTPUT
            </div>
            <div
              style={{
                fontFamily: FONT.black,
                fontSize: 24,
                color: C.ink,
                marginTop: 4,
              }}
            >
              Context + Discrete Set of Choices
            </div>
          </div>
          <Badge text="⚡ 62ms" color={C.green} bg={C.cardHi} />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <ProbabilityBar label="Choice A: Standard Resolution" percent={72} delayFrames={0} />
          <ProbabilityBar label="Choice B: Defer / Ignore" percent={9} delayFrames={10} />
          <ProbabilityBar
            label="Choice C: Urgent Escalation"
            percent={90}
            isWinner
            delayFrames={20}
          />
        </div>
      </div>
    );
  }

  // 70.5s - 78.5s (rel: 420 - 660): Structured JSON Code Output
  const pop = spring({ frame: rel - 420, fps: FPS, config: { damping: 14 } });
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: '36px 44px',
        background: '#0D0E12',
        opacity: pop,
      }}
    >
      <div
        style={{
          fontFamily: FONT.mono,
          fontSize: 15,
          color: C.cyan,
          fontWeight: 800,
          marginBottom: 14,
          letterSpacing: '0.04em',
        }}
      >
        TYPE-SAFE DETERMINISTIC RESULT
      </div>

      <pre
        style={{
          fontFamily: FONT.mono,
          fontSize: 22,
          lineHeight: 1.5,
          background: 'rgba(0,0,0,0.6)',
          border: `1.5px solid ${C.borderHi}`,
          borderRadius: 16,
          padding: '24px 28px',
          color: C.cream,
          margin: 0,
          overflow: 'hidden',
        }}
      >
        <code>
          <span style={{ color: C.dim }}>// Jev response in 64ms:</span>
          {'\n'}
          {'{'}
          {'\n'}  <span style={{ color: C.cyan }}>"decision"</span>: <span style={{ color: C.green }}>"CHOICE_C"</span>,
          {'\n'}  <span style={{ color: C.cyan }}>"confidence"</span>: <span style={{ color: C.red }}>0.9024</span>,
          {'\n'}  <span style={{ color: C.cyan }}>"tokens_burned"</span>: <span style={{ color: C.ink }}>0</span>,
          {'\n'}  <span style={{ color: C.cyan }}>"status"</span>: <span style={{ color: C.green }}>"READY_TO_EXECUTE"</span>
          {'\n'}
          {'}'}
        </code>
      </pre>
    </div>
  );
};

/**
 * Scene 4: Frames 2355 – 3120 (1:18.5 – 1:44.0)
 * AI Agent Use Case: Instant Triage
 */
export const Scene4Triage: React.FC = () => {
  const frame = useCurrentFrame();
  const rel = frame - 2355;

  // 1:18.5 - 1:32 (rel: 0 - 405): Customer Complaint Ticket arrives
  if (rel < 405) {
    const pop = spring({ frame: rel, fps: FPS, config: { damping: 14 } });
    return (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: '30px 40px',
          background: C.cardPlate,
          opacity: pop,
        }}
      >
        <div
          style={{
            fontFamily: FONT.mono,
            fontSize: 15,
            color: C.red,
            fontWeight: 800,
            marginBottom: 12,
          }}
        >
          AI AGENT OPERATIONAL WORKFLOW
        </div>
        <div
          style={{
            fontFamily: FONT.black,
            fontSize: 28,
            color: C.ink,
            marginBottom: 20,
          }}
        >
          Incoming Customer Support Event
        </div>

        {/* The ticket */}
        <div
          style={{
            padding: '20px 24px',
            background: 'rgba(240,49,61,0.08)',
            border: `1.5px solid ${C.red}`,
            borderRadius: 14,
            marginBottom: 16,
          }}
        >
          <div
            style={{
              fontFamily: FONT.mono,
              fontSize: 13,
              color: C.red,
              marginBottom: 6,
            }}
          >
            TICKET #4891 · HIGH PRIORITY
          </div>
          <div
            style={{
              fontFamily: FONT.serif,
              fontSize: 22,
              color: C.ink,
              fontWeight: 600,
            }}
          >
            "App crashed during checkout and charged my credit card twice!"
          </div>
        </div>

        {/* Contrast */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            padding: '12px 18px',
            background: 'rgba(255,255,255,0.03)',
            border: `1px solid ${C.border}`,
            borderRadius: 10,
          }}
        >
          <span style={{ fontSize: 20 }}>🚫</span>
          <span
            style={{
              fontFamily: FONT.black,
              fontSize: 18,
              color: C.dim,
              textDecoration: 'line-through',
            }}
          >
            LLM: "I am truly sorry for your trouble and loss..." (5 seconds)
          </span>
        </div>
      </div>
    );
  }

  // 1:32 - 1:44 (rel: 405 - 765): Instant Parallel Classification Grid
  const pop = spring({ frame: rel - 405, fps: FPS, config: { damping: 14 } });
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: '30px 40px',
        background: C.cardPlate,
        opacity: pop,
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 18,
        }}
      >
        <div
          style={{
            fontFamily: FONT.black,
            fontSize: 26,
            color: C.ink,
          }}
        >
          Jev Instant Triaging Grid
        </div>
        <Badge text="⚡ 54ms PARALLEL" color={C.green} bg={C.cardHi} />
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '14px 20px',
            background: 'rgba(56,208,122,0.1)',
            border: `1.5px solid ${C.green}`,
            borderRadius: 12,
          }}
        >
          <span style={{ fontFamily: FONT.black, fontSize: 20, color: C.ink }}>
            💰 REFUND ELIGIBLE
          </span>
          <span style={{ fontFamily: FONT.mono, fontSize: 22, fontWeight: 800, color: C.green }}>
            94% → Stripe API
          </span>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '14px 20px',
            background: 'rgba(240,49,61,0.1)',
            border: `1.5px solid ${C.red}`,
            borderRadius: 12,
          }}
        >
          <span style={{ fontFamily: FONT.black, fontSize: 20, color: C.ink }}>
            🚨 SEV-1 ESCALATION
          </span>
          <span style={{ fontFamily: FONT.mono, fontSize: 22, fontWeight: 800, color: C.red }}>
            91% → Slack Alert
          </span>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '14px 20px',
            background: 'rgba(59,130,246,0.1)',
            border: `1.5px solid ${C.blue}`,
            borderRadius: 12,
          }}
        >
          <span style={{ fontFamily: FONT.black, fontSize: 20, color: C.ink }}>
            🐛 BUG / CRASH REPORT
          </span>
          <span style={{ fontFamily: FONT.mono, fontSize: 22, fontWeight: 800, color: C.blue }}>
            88% → Sentry Issue
          </span>
        </div>
      </div>
    </div>
  );
};

/**
 * Scene 5: Frames 3120 – 4185 (1:44.0 – 2:19.5)
 * Latency & Hybrid Stack Architecture
 */
export const Scene5Hybrid: React.FC = () => {
  const frame = useCurrentFrame();
  const rel = frame - 3120;

  // 1:44 - 1:56 (rel: 0 - 360): TypeSafe Evals Benchmark Screenshot
  if (rel < 360) {
    const pop = spring({ frame: rel, fps: FPS, config: { damping: 14 } });
    return (
      <div
        style={{
          width: '100%',
          height: '100%',
          position: 'relative',
          background: '#0B0D11',
          overflow: 'hidden',
        }}
      >
        <Img
          src={staticFile('jev/typesafe_evals.png')}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transform: `scale(${interpolate(pop, [0, 1], [0.97, 1])})`,
            opacity: pop,
          }}
        />
        <div
          style={{
            position: 'absolute',
            bottom: 20,
            left: 24,
            padding: '10px 20px',
            background: 'rgba(7,7,7,0.92)',
            border: `1.5px solid ${C.green}`,
            borderRadius: 10,
            fontFamily: FONT.mono,
            fontSize: 16,
            color: C.ink,
          }}
        >
          50–500ms Parallel Output · $0.042 / 1M Tokens
        </div>
      </div>
    );
  }

  // 1:56 - 2:09 (rel: 360 - 750): Matt Berman Live Demo Video (724 ads in 40s)
  if (rel < 750) {
    return (
      <div
        style={{
          width: '100%',
          height: '100%',
          position: 'relative',
          background: '#000',
          overflow: 'hidden',
        }}
      >
        <Video
          src={staticFile('jev/b4_v1_matt_berman_724ads.mp4')}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
          }}
          muted
        />
        <div
          style={{
            position: 'absolute',
            bottom: 18,
            left: 20,
            padding: '8px 18px',
            background: 'rgba(7,7,7,0.9)',
            border: `1.5px solid ${C.red}`,
            borderRadius: 10,
          }}
        >
          <span
            style={{
              fontFamily: FONT.black,
              fontSize: 18,
              color: C.ink,
            }}
          >
            Matt Berman: 724 Live Ads Evaluated in 40s ($0.09)
          </span>
        </div>
      </div>
    );
  }

  // 2:09 - 2:19.5 (rel: 750 - 1065): The Hybrid Architecture Diagram
  const pop = spring({ frame: rel - 750, fps: FPS, config: { damping: 14 } });
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: '40px 44px',
        background: `radial-gradient(circle at 50% 50%, rgba(20,22,28,1) 0%, rgba(10,10,12,1) 100%)`,
        opacity: pop,
      }}
    >
      <div
        style={{
          fontFamily: FONT.mono,
          fontSize: 15,
          color: C.red,
          fontWeight: 800,
          marginBottom: 8,
          letterSpacing: '0.08em',
        }}
      >
        THE MODERN HYBRID AI STACK
      </div>
      <h2
        style={{
          fontFamily: FONT.black,
          fontSize: 32,
          color: C.ink,
          margin: '0 0 24px 0',
        }}
      >
        Jev as the Fast Filter Gate · <span style={{ color: C.cream }}>LLMs for Heavy Reasoning</span>
      </h2>

      <div style={{ display: 'flex', alignItems: 'center', gap: 16, justifyContent: 'center' }}>
        {/* Step 1 */}
        <div
          style={{
            flex: 1,
            padding: '24px 20px',
            background: 'rgba(255,255,255,0.04)',
            border: `1.5px solid ${C.borderHi}`,
            borderRadius: 16,
            textAlign: 'center',
          }}
        >
          <div style={{ fontFamily: FONT.mono, fontSize: 13, color: C.dim, fontWeight: 700 }}>
            01 · TRIGGER
          </div>
          <div style={{ fontFamily: FONT.black, fontSize: 22, color: C.ink, marginTop: 8 }}>
            User Request
          </div>
          <div style={{ fontFamily: FONT.serif, fontSize: 15, color: C.dim, marginTop: 4 }}>
            Customer ticket, chat, event
          </div>
        </div>

        <span style={{ fontSize: 32, color: C.red, fontWeight: 900 }}>➔</span>

        {/* Step 2: JEV */}
        <div
          style={{
            flex: 1.2,
            padding: '26px 22px',
            background: 'rgba(240,49,61,0.14)',
            border: `2px solid ${C.red}`,
            borderRadius: 18,
            textAlign: 'center',
            boxShadow: SHADOW.glowRed,
          }}
        >
          <div style={{ fontFamily: FONT.mono, fontSize: 13, color: C.red, fontWeight: 800 }}>
            02 · REFLEX GATE
          </div>
          <div style={{ fontFamily: FONT.black, fontSize: 26, color: C.ink, marginTop: 6 }}>
            ⚡ JEV (50ms)
          </div>
          <div style={{ fontFamily: FONT.mono, fontSize: 14, color: C.green, marginTop: 6, fontWeight: 700 }}>
            Parallel Probability Filter
          </div>
        </div>

        <span style={{ fontSize: 32, color: C.cream, fontWeight: 900 }}>➔</span>

        {/* Step 3: Branch */}
        <div style={{ flex: 1.3, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div
            style={{
              padding: '14px 18px',
              background: 'rgba(56,208,122,0.12)',
              border: `1.5px solid ${C.green}`,
              borderRadius: 14,
            }}
          >
            <div style={{ fontFamily: FONT.mono, fontSize: 12, color: C.green, fontWeight: 800 }}>
              90% ROUTINE (50ms)
            </div>
            <div style={{ fontFamily: FONT.black, fontSize: 17, color: C.ink, marginTop: 2 }}>
              Direct API Tool Dispatch
            </div>
          </div>
          <div
            style={{
              padding: '14px 18px',
              background: 'rgba(59,130,246,0.12)',
              border: `1.5px solid ${C.blue}`,
              borderRadius: 14,
            }}
          >
            <div style={{ fontFamily: FONT.mono, fontSize: 12, color: C.blue, fontWeight: 800 }}>
              10% COMPLEX (2000ms)
            </div>
            <div style={{ fontFamily: FONT.black, fontSize: 17, color: C.ink, marginTop: 2 }}>
              Claude / GPT / Gemini
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * Scene 6: Frames 4185 – 4963 (2:19.5 – 2:45.43)
 * The Big Picture & High-Converting CTA
 */
export const Scene6CTA: React.FC = () => {
  const frame = useCurrentFrame();
  const rel = frame - 4185;

  // 2:19.5 - 2:34 (rel: 0 - 435): Romàn Leads Demo & Ronin setup
  if (rel < 435) {
    return (
      <div
        style={{
          width: '100%',
          height: '100%',
          position: 'relative',
          background: '#000',
          overflow: 'hidden',
        }}
      >
        <Video
          src={staticFile('jev/b4_v2_roman_700leads.mp4')}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
          }}
          muted
        />
        <div
          style={{
            position: 'absolute',
            bottom: 20,
            left: 20,
            padding: '10px 20px',
            background: 'rgba(7,7,7,0.92)',
            border: `1.5px solid ${C.cyan}`,
            borderRadius: 10,
          }}
        >
          <span
            style={{
              fontFamily: FONT.black,
              fontSize: 18,
              color: C.ink,
            }}
          >
            Romàn: 700 High-Intent Leads Matched in 40s ($0.09)
          </span>
        </div>
      </div>
    );
  }

  // 2:34 - 2:45.43 (rel: 435 - 778): High-Converting CTA Card "Comment PDF"
  const pop = spring({ frame: rel - 435, fps: FPS, config: { damping: 12 } });
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '36px 48px',
        background: `radial-gradient(circle at 50% 45%, rgba(240,49,61,0.22) 0%, rgba(12,12,14,1) 85%)`,
        textAlign: 'center',
        transform: `scale(${interpolate(pop, [0, 1], [0.93, 1])})`,
        opacity: pop,
      }}
    >
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 10,
          padding: '8px 22px',
          background: 'rgba(240,49,61,0.2)',
          border: `1.5px solid ${C.red}`,
          borderRadius: 30,
          marginBottom: 16,
        }}
      >
        <Gear size={20} color={C.red} />
        <span
          style={{
            fontFamily: FONT.mono,
            fontSize: 15,
            fontWeight: 800,
            color: C.ink,
            letterSpacing: '0.08em',
          }}
        >
          FREE RESEARCH DOSSIER
        </span>
      </div>

      <h1
        style={{
          fontFamily: FONT.black,
          fontSize: 48,
          fontWeight: 900,
          color: C.ink,
          lineHeight: 1.15,
          margin: '0 0 14px 0',
          letterSpacing: '-0.02em',
        }}
      >
        COMMENT <span style={{ color: C.red }}>"PDF"</span> 📥
      </h1>

      {/* PDF Dossier Card Mockup */}
      <div
        style={{
          width: '80%',
          padding: '16px 24px',
          background: 'rgba(0,0,0,0.6)',
          border: `1.5px solid ${C.red}`,
          borderRadius: 14,
          boxShadow: SHADOW.glowRed,
          marginBottom: 18,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ textAlign: 'left' }}>
          <div style={{ fontFamily: FONT.mono, fontSize: 12, color: C.red, fontWeight: 700 }}>
            DOSSIER · RR-ARCH-010
          </div>
          <div style={{ fontFamily: FONT.black, fontSize: 18, color: C.ink, marginTop: 2 }}>
            Jev Model: Full Architecture & Benchmark Report
          </div>
        </div>
        <span
          style={{
            fontFamily: FONT.mono,
            fontSize: 13,
            color: C.green,
            background: 'rgba(56,208,122,0.15)',
            padding: '4px 10px',
            borderRadius: 6,
            fontWeight: 700,
          }}
        >
          INSTANT PDF
        </span>
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          padding: '8px 20px',
          background: 'rgba(255,255,255,0.04)',
          border: `1px solid ${C.border}`,
          borderRadius: 12,
        }}
      >
        <span style={{ fontFamily: FONT.mono, fontSize: 15, color: C.dim }}>
          Automated DM Fulfillment Active
        </span>
        <span style={{ color: C.green, fontSize: 16 }}>●</span>
      </div>
    </div>
  );
};
