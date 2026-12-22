import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, staticFile, useCurrentFrame } from "remotion";
import { ease, mix, prog } from "../lib/motion";
import { C, GOLD_GRAD, JAKARTA, f } from "./look";

// Scenes 3–8 of v2 (brag plan). Insert grammar from sample 1 (white vignetted ground, one idea per
// insert), Hyperframes motion rules: long-tailed arrivals, words blur in ~0.13 s apart, titles land
// dead still, exits shorter than entrances.

const dev = (fr: number, at: number, dur = 14) => prog(fr, at, dur, ease.expoOut);
const blurIn = (p: number, px = 10) => (p < 0.98 ? `blur(${(1 - p) * px}px)` : undefined);

// ---------- the white insert ground (sample 1), with brand blooms drifting at the edges ----------
export const WhiteGround: React.FC = () => {
  const fr = useCurrentFrame();
  const t = fr / 30;
  const blobs = [
    { x: 940 + Math.sin(t * 0.9) * 40, y: 1500 + Math.cos(t * 0.7) * 50, r: 170, c: C.accent, a: 0.22 },
    { x: 120 + Math.cos(t * 0.8) * 40, y: 360 + Math.sin(t * 0.6) * 40, r: 120, c: C.marker, a: 0.7 },
    { x: 980 + Math.cos(t * 0.5) * 30, y: 220 + Math.sin(t * 0.9) * 30, r: 70, c: C.accent, a: 0.18 },
  ];
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 55% at 50% 45%, #FFFFFF 0%, #F7F9F9 45%, #D5DFE1 100%)" }}>
      {blobs.map((b, i) => (
        <div key={i} style={{ position: "absolute", left: b.x - b.r, top: b.y - b.r, width: b.r * 2, height: b.r * 2, borderRadius: "50%", background: b.c, opacity: b.a, filter: "blur(2px)" }} />
      ))}
    </AbsoluteFill>
  );
};

// ---------- Scene 3: the completion letter builds itself, the seal stamps on "letter" ----------
export const LetterScene: React.FC<{ at: number; out: number }> = ({ at, out }) => {
  const fr = useCurrentFrame();
  const enter = dev(fr, at, 18);
  const gone = prog(fr, out - 6, 6, ease.expoIn);
  const line = (k: number, child: React.ReactNode, style?: React.CSSProperties) => {
    const p = dev(fr, at + k, 10);
    return <div style={{ opacity: p, filter: blurIn(p, 8), ...style }}>{child}</div>;
  };
  const bar = (k: number, w: number) => {
    const p = dev(fr, at + k, 12);
    return <div style={{ height: 14, width: w * p, borderRadius: 7, background: "#E3E9EB", marginTop: 22 }} />;
  };
  const seal = prog(fr, f(6.5), 9, ease.backOut);
  const ring = prog(fr, f(6.5) + 2, 14, ease.expoOut);
  return (
    <AbsoluteFill style={{ opacity: 1 - gone, filter: gone > 0.01 ? `blur(${gone * 8}px)` : undefined }}>
      <div
        style={{
          position: "absolute", left: 190, top: 300, width: 700, height: 880, borderRadius: 22, background: "#FFFFFF",
          boxShadow: "0 50px 100px rgba(14,46,55,0.18), 0 8px 24px rgba(14,46,55,0.08)",
          transform: `translateY(${(1 - enter) * 90}px) scale(${0.94 + 0.06 * enter}) rotate(${-2 * enter}deg)`,
          opacity: Math.min(1, enter * 1.6), padding: "70px 64px", boxSizing: "border-box", fontFamily: JAKARTA, color: C.ink,
          borderTop: `14px solid ${C.teal}`,
        }}
      >
        {line(3, <Img src={staticFile("logo.png")} style={{ width: 300, height: 52.5 }} />)}
        {line(7, <div style={{ marginTop: 54, fontSize: 24, fontWeight: 700, letterSpacing: 6, color: C.accent }}>CERTIFICATE OF COMPLETION</div>)}
        {line(13, <div style={{ marginTop: 18, fontSize: 64, fontWeight: 800, letterSpacing: -2, lineHeight: 1.04 }}>Design Foundations<br />Course</div>)}
        {bar(18, 560)}
        {bar(20, 500)}
        {bar(22, 530)}
        {bar(24, 320)}
        {line(27, <div style={{ marginTop: 70, width: 260, borderTop: `3px solid ${C.ink}`, paddingTop: 12, fontSize: 22, fontWeight: 600, color: "#6B8288" }}>Program Director</div>)}
        {fr >= f(6.5) && (
          <div style={{ position: "absolute", right: 56, bottom: 64, width: 190, height: 190 }}>
            <div style={{ position: "absolute", inset: -40 * ring, borderRadius: "50%", border: `4px solid ${C.gold}`, opacity: 1 - ring }} />
            <div
              style={{
                position: "absolute", inset: 0, borderRadius: "50%", background: `radial-gradient(circle at 35% 30%, #F3D27A, ${C.gold} 60%, #A9811B)`,
                transform: `scale(${2.2 - 1.2 * seal}) rotate(${-14 + 14 * seal}deg)`, opacity: Math.min(1, seal * 2),
                boxShadow: "0 12px 30px rgba(169,129,27,0.45)", display: "flex", alignItems: "center", justifyContent: "center",
                fontFamily: JAKARTA, fontWeight: 800, color: "#FFF8E0", fontSize: 26, letterSpacing: 3, textAlign: "center", lineHeight: 1.1,
              }}
            >
              <div style={{ border: "3px dashed rgba(255,248,224,0.7)", borderRadius: "50%", width: 150, height: 150, display: "flex", alignItems: "center", justifyContent: "center" }}>
                Online<br />DESIGN
              </div>
            </div>
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

// ---------- Scene 4: the dial counts 0 → 3 YEARS (sample 1's 36-HOURS dial in brand colours) ----------
export const DialScene: React.FC<{ at: number }> = ({ at }) => {
  const fr = useCurrentFrame();
  const enter = dev(fr, at, 16);
  const count = prog(fr, f(8.06), f(8.76) - f(8.06) + 4, ease.cubicInOut);
  const n = Math.round(count * 3);
  const sweep = count * 360;
  const R = 250;
  const cx = 540, cy = 720;
  const pie = (deg: number) => {
    if (deg <= 0) return "";
    if (deg >= 359.9) return `M ${cx} ${cy - R} A ${R} ${R} 0 1 1 ${cx - 0.01} ${cy - R} Z`;
    const a = ((deg - 90) * Math.PI) / 180;
    return `M ${cx} ${cy} L ${cx} ${cy - R} A ${R} ${R} 0 ${deg > 180 ? 1 : 0} 1 ${cx + R * Math.cos(a)} ${cy + R * Math.sin(a)} Z`;
  };
  const ringR = R + 34;
  const circ = 2 * Math.PI * ringR;
  return (
    <AbsoluteFill style={{ transform: `scale(${0.7 + 0.3 * enter})`, transformOrigin: `${cx}px ${cy}px`, opacity: Math.min(1, enter * 1.8), filter: blurIn(enter, 14) }}>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <defs>
          <linearGradient id="dialg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={C.accent} />
            <stop offset="1" stopColor={C.teal} />
          </linearGradient>
        </defs>
        <circle cx={cx} cy={cy} r={ringR} fill="none" stroke={C.accent} strokeOpacity={0.18} strokeWidth={14} />
        <circle
          cx={cx} cy={cy} r={ringR} fill="none" stroke={C.gold} strokeWidth={14} strokeLinecap="round"
          strokeDasharray={`${circ * count} ${circ}`} transform={`rotate(-90 ${cx} ${cy})`}
        />
        <circle cx={cx} cy={cy} r={R} fill="url(#dialg)" />
        <path d={pie(sweep)} fill={C.marker} fillOpacity={0.28} />
        {Array.from({ length: 36 }).map((_, i) => {
          const a = (i * 10 * Math.PI) / 180;
          const long = i % 3 === 0;
          const r1 = R - 16, r2 = R - (long ? 44 : 30);
          return <line key={i} x1={cx + r1 * Math.sin(a)} y1={cy - r1 * Math.cos(a)} x2={cx + r2 * Math.sin(a)} y2={cy - r2 * Math.cos(a)} stroke="#FFFFFF" strokeOpacity={long ? 0.9 : 0.45} strokeWidth={long ? 5 : 3} strokeLinecap="round" />;
        })}
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: cy - 150, textAlign: "center", fontFamily: JAKARTA, color: C.white }}>
        <div style={{ fontSize: 230, fontWeight: 800, letterSpacing: -8, lineHeight: 1, fontVariantNumeric: "tabular-nums" }}>{n}</div>
        <div style={{ fontSize: 46, fontWeight: 700, letterSpacing: 10, marginTop: 4 }}>{n === 1 ? "YEAR" : "YEARS"}</div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- Scene 6: three support rows tick in one by one over the footage ----------
const ROWS = [
  { at: 14.68, text: "Right Online college", mark: -1 },
  { at: 15.9, text: "Affordable payment plans", mark: 0 },
  { at: 17.86, text: "Supporting mentor", mark: -1 },
];
export const Checklist: React.FC<{ at: number; out: number }> = ({ at, out }) => {
  const fr = useCurrentFrame();
  const enter = dev(fr, at, 16);
  return (
    <div
      style={{
        position: "absolute", left: 80, top: 1010, width: 920, height: 500, borderRadius: 34, background: "rgba(255,255,255,0.97)",
        boxShadow: "0 40px 90px rgba(6,26,32,0.35)", transform: `translateY(${(1 - enter) * 520}px)`, filter: blurIn(enter, 12),
        padding: "40px 56px", boxSizing: "border-box", fontFamily: JAKARTA, color: C.ink, opacity: fr < out ? 1 : 0,
      }}
    >
      <div style={{ fontSize: 26, fontWeight: 700, letterSpacing: 5, color: C.accent }}>EDU GLOBAL HELPS WITH</div>
      {ROWS.map((r, i) => {
        const a = f(r.at);
        const p = dev(fr, a, 10);
        const tick = prog(fr, a + 3, 10, ease.expoOut);
        const words = r.text.split(" ");
        const hl = prog(fr, a + 8, 10, ease.expoOut);
        return (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 30, marginTop: i === 0 ? 34 : 26, height: 104 }}>
            <svg width={72} height={72} style={{ flex: "none" }}>
              <circle cx={36} cy={36} r={32} fill={tick > 0 ? C.accent : "none"} fillOpacity={tick} stroke={C.accent} strokeOpacity={0.35 + 0.65 * tick} strokeWidth={4} />
              <path d="M21 37 L32 48 L52 26" fill="none" stroke="#fff" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={50} strokeDashoffset={50 * (1 - tick)} />
            </svg>
            <div style={{ fontSize: 52, fontWeight: 700, letterSpacing: -1.5, whiteSpace: "nowrap", position: "relative" }}>
              {words.map((w, j) => {
                const q = prog(fr, a + j * 2.5, 5, ease.expoOut);
                const marked = j === r.mark;
                return (
                  <span key={j} style={{ position: "relative", display: "inline-block", marginRight: "0.26em", opacity: fr < a ? 0 : q, filter: blurIn(q, 6) }}>
                    {marked && <span style={{ position: "absolute", left: -8, right: -8, top: "18%", bottom: "6%", background: C.marker, borderRadius: 8, transform: `scaleX(${hl})`, transformOrigin: "left", zIndex: -1 }} />}
                    {w}
                  </span>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
};

// ---------- Scene 7: footage card on the aurora + WhatsApp: DESIGN typed, sent, delivered ----------
export const WhatsAppScene: React.FC<{ at: number }> = ({ at }) => {
  const fr = useCurrentFrame();
  const enter = dev(fr, at, 16);
  const chat = dev(fr, at + 8, 16);
  const typedN = Math.max(0, Math.min(6, Math.floor((fr - f(19.7)) / (0.09 * 30)) + 1));
  const sent = fr >= f(20.54);
  const tap = sent ? 1 - 0.12 * Math.sin(Math.min(1, (fr - f(20.54)) / 6) * Math.PI) : 1;
  const bub = prog(fr, f(20.56), 9, ease.backOut);
  const ticks = fr >= f(21.0) ? 2 : fr >= f(20.8) ? 1 : 0;
  const blue = fr >= f(21.4);
  const caret = Math.floor(fr / 8) % 2 === 0;
  return (
    <>
      <div
        style={{
          position: "absolute", left: 170, top: 220, width: 740, height: 750, borderRadius: 40, overflow: "hidden",
          boxShadow: "0 50px 110px rgba(0,0,0,0.55)", transform: `scale(${1.08 - 0.08 * enter})`, opacity: Math.min(1, enter * 2), border: "3px solid rgba(255,255,255,0.12)",
        }}
      >
        <div style={{ position: "absolute", left: -89, top: -222, width: 918, height: 1632 }}>
          <OffthreadVideo src={staticFile("footage/base.mov")} muted style={{ width: "100%", height: "100%" }} />
        </div>
      </div>
      <div
        style={{
          position: "absolute", left: 110, top: 1262, width: 860, height: 250, borderRadius: 30, overflow: "hidden", background: "#EFEAE2",
          boxShadow: "0 30px 70px rgba(0,0,0,0.45)", transform: `translateY(${(1 - chat) * 300}px)`, filter: blurIn(chat, 10), fontFamily: JAKARTA,
        }}
      >
        <div style={{ height: 70, background: C.teal, display: "flex", alignItems: "center", gap: 18, padding: "0 26px" }}>
          <div style={{ width: 46, height: 46, borderRadius: 23, background: C.white, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, color: C.teal, fontSize: 24 }}>E</div>
          <div style={{ color: C.white, fontWeight: 700, fontSize: 28 }}>YourBrand</div>
          <div style={{ color: "rgba(255,255,255,0.7)", fontSize: 22, marginLeft: 4 }}>online</div>
        </div>
        <div style={{ position: "relative", height: 86 }}>
          {sent && (
            <div
              style={{
                position: "absolute", right: 24, top: 12, background: "#D9FDD3", borderRadius: 16, padding: "10px 20px", display: "flex", alignItems: "flex-end", gap: 14,
                transform: `scale(${0.7 + 0.3 * bub})`, transformOrigin: "right bottom", opacity: Math.min(1, bub * 2), boxShadow: "0 2px 4px rgba(0,0,0,0.12)",
              }}
            >
              <span style={{ fontSize: 34, fontWeight: 800, color: "#111B21", letterSpacing: 1 }}>DESIGN</span>
              <span style={{ fontSize: 18, color: "#667781" }}>
                9:41 <span style={{ color: blue ? "#53BDEB" : "#8696A0", fontWeight: 800 }}>{ticks === 2 ? "✓✓" : ticks === 1 ? "✓" : ""}</span>
              </span>
            </div>
          )}
        </div>
        <div style={{ position: "absolute", left: 18, right: 18, bottom: 14, height: 72, display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{ flex: 1, height: 64, borderRadius: 32, background: C.white, display: "flex", alignItems: "center", padding: "0 26px", fontSize: 30, fontWeight: 600, color: "#111B21" }}>
            {!sent && typedN > 0 ? "DESIGN".slice(0, typedN) : <span style={{ color: "#8696A0", fontWeight: 500 }}>Message</span>}
            {!sent && fr >= f(19.5) && caret && <span style={{ width: 3, height: 34, background: "#00A884", marginLeft: 3 }} />}
          </div>
          <div style={{ width: 64, height: 64, borderRadius: 32, background: "#00A884", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${tap})` }}>
            <svg width={30} height={30} viewBox="0 0 24 24"><path d="M3 20 L21 12 L3 4 L5 11 L14 12 L5 13 Z" fill="#fff" /></svg>
          </div>
        </div>
      </div>
    </>
  );
};

// ---------- Scene 8: end card (logo regular on light, key word on the yellow marker) ----------
export const EndCard: React.FC<{ at: number }> = ({ at }) => {
  const fr = useCurrentFrame();
  const logo = prog(fr, at + 3, 16, ease.expoOut);
  const el = (k: number, child: React.ReactNode, style?: React.CSSProperties) => {
    const p = dev(fr, at + k, 12);
    return <div style={{ opacity: p, filter: blurIn(p, 8), transform: `translateY(${(1 - p) * 18}px)`, ...style }}>{child}</div>;
  };
  const mk = prog(fr, at + 18, 12, ease.expoOut);
  const pulse = 1 + 0.025 * Math.max(0, Math.sin(((fr - at - 40) / 30) * Math.PI * 1.2)) * (fr > at + 40 ? 1 : 0);
  return (
    <AbsoluteFill style={{ fontFamily: JAKARTA, color: C.ink, alignItems: "center" }}>
      <div style={{ position: "absolute", top: 520, width: 640, height: 112, clipPath: `inset(0 ${(1 - logo) * 100}% 0 0)` }}>
        <Img src={staticFile("logo.png")} style={{ width: 640, height: 112 }} />
      </div>
      <div style={{ position: "absolute", top: 660, left: 220, height: 4, width: 640 * logo, background: C.gold, borderRadius: 2, opacity: 1 - prog(fr, at + 22, 12) }} />
      <div style={{ position: "absolute", top: 760, width: 1080, textAlign: "center" }}>
        {el(10, <div style={{ fontSize: 58, fontWeight: 600, letterSpacing: -1 }}>Message</div>)}
        {el(14,
          <div style={{ position: "relative", display: "inline-block", marginTop: 6 }}>
            <span style={{ position: "absolute", left: -24, right: -24, top: "14%", bottom: "4%", background: C.marker, borderRadius: 14, transform: `scaleX(${mk})`, transformOrigin: "left" }} />
            <span style={{ position: "relative", fontSize: 168, fontWeight: 800, letterSpacing: -6, lineHeight: 1 }}>DESIGN</span>
          </div>,
        )}
        {el(22, <div style={{ fontSize: 54, fontWeight: 600, letterSpacing: -1, marginTop: 18 }}>for your free level check</div>)}
        {el(30, <div style={{ fontSize: 32, fontWeight: 500, color: C.teal, marginTop: 60 }}>Live classes, small groups · yourbrand.com</div>)}
        {el(36,
          <div style={{ display: "inline-block", marginTop: 56, background: C.teal, color: C.white, borderRadius: 60, padding: "30px 64px", fontSize: 40, fontWeight: 700, transform: `scale(${pulse})`, boxShadow: "0 20px 50px rgba(14,74,92,0.35)" }}>
            Message <span style={{ color: C.marker }}>DESIGN</span> on WhatsApp
          </div>,
        )}
      </div>
    </AbsoluteFill>
  );
};

export const LightGround: React.FC = () => {
  const fr = useCurrentFrame();
  const t = fr / 30;
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 60% at 50% 45%, #FFFFFF 0%, #F6F8F8 55%, #D2DDE0 100%)" }}>
      <div style={{ position: "absolute", left: mix(260, 520, (Math.sin(t * 0.6) + 1) / 2), top: 700 + Math.cos(t * 0.5) * 120, width: 560, height: 560, borderRadius: "50%", background: C.marker, opacity: 0.45, filter: "blur(90px)" }} />
      <div style={{ position: "absolute", left: 700, top: 1450, width: 520, height: 520, borderRadius: "50%", background: C.accent, opacity: 0.16, filter: "blur(90px)" }} />
    </AbsoluteFill>
  );
};

export { GOLD_GRAD };
