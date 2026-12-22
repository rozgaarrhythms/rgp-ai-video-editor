import React from "react";
import { AbsoluteFill, Audio, Img, OffthreadVideo, staticFile, useCurrentFrame } from "remotion";
import { ease, prog, track } from "../lib/motion";
import { Aurora, Finish } from "./Aurora";
import { Captions, PAGES, SmallWord } from "./Captions";
import { BASE, C, GOLD_GLOW, GOLD_GRAD, JAKARTA, MATTE, f } from "./look";
import { Checklist, DialScene, EndCard, LetterScene, LightGround, WhatsAppScene, WhiteGround } from "./Scenes";

// v2, scenes 1–2 on Manvendra's trimmed.mp4 (base layer, 30 fps proxy).
//  1  "Only five months left on your work plan?"  footage, soft push-in, captions.
//  ↳  transition: the room starts to iris closed around her, then a camera flash (Manvendra's SFX)
//     whites out the frame and the Offer screen develops out of it.
//  2  "We have a huge offer on Online Design Course."  the Offer screen, rebuilt in the Gold Family
//     look: aurora instead of the grid, type behind her, eased kicks, no SFX.
const FLASH = 64; // peak frame; the SFX onset is placed 1 frame earlier in audio/mix_v2.py
const IRIS = { at: 52, dur: FLASH - 52 };
const SETTLE = { at: FLASH + 2, dur: 24 };

// Camera flash: 2-frame rise to full white, a 1-frame hold, then an exponential decay with a
// warm overexposed bloom, so the new scene "develops" out of the white.
export const Flash: React.FC<{ at: number }> = ({ at }) => {
  const fr = useCurrentFrame();
  const d = fr - at;
  if (d < -2 || d > 18) return null;
  const a = d < 0 ? (d + 2) / 2 : d <= 1 ? 1 : Math.exp(-(d - 1) / 4.2);
  return (
    <>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 60% at 50% 42%, #FFFFFF 0%, #FFF7E2 60%, #FCE8A8 100%)", opacity: a }} />
      <AbsoluteFill style={{ background: "#FFFFFF", mixBlendMode: "screen", opacity: a * 0.5 }} />
    </>
  );
};

// v3 (Manvendra): the moment the first word lands, push in close, +32 %, then keep creeping to +38 %.
const pushIn = (fr: number) => 1 + 0.32 * prog(fr, 1, 16, ease.expoOut) + 0.06 * prog(fr, 17, 45, ease.cubicInOut);

const Cutout: React.FC<{ style?: React.CSSProperties }> = ({ style }) => {
  const fr = useCurrentFrame();
  const i = Math.max(0, Math.min(MATTE.o1.frames - 1, fr - MATTE.o1.zero));
  return (
    <Img
      src={staticFile(`matte/o1/${String(i).padStart(4, "0")}.png`)}
      style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, ...style }}
    />
  );
};

// Giant type behind her, entering like the caption big word (scale + blur), leaving sideways.
const Giant: React.FC<{ text: string; at: number; out: number; dir: number; top: number; size: number; gold?: boolean }> = ({ text, at, out, dir, top, size, gold }) => {
  const fr = useCurrentFrame();
  if (fr < at) return null;
  const p = prog(fr, at, 9, ease.expoOut);
  const o = prog(fr, out, 10, ease.expoIn);
  return (
    <div
      style={{
        position: "absolute",
        top,
        left: 0,
        right: 0,
        textAlign: "center",
        fontFamily: JAKARTA,
        fontWeight: 800,
        fontSize: size,
        letterSpacing: -size * 0.045,
        lineHeight: 1,
        opacity: Math.min(1, p * 1.5) * (1 - o * 0.6),
        transform: `translateX(${o * dir * 1200}px) scale(${1.25 - 0.25 * p})`,
        filter: `${gold ? GOLD_GLOW + " " : ""}blur(${(1 - p) * 18 + o * 20}px)`,
      }}
    >
      <span
        style={
          gold
            ? { backgroundImage: GOLD_GRAD, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }
            : { color: "transparent", WebkitTextStroke: `4px ${C.white}` }
        }
      >
        {text}
      </span>
    </div>
  );
};

const Marquee: React.FC<{ at: number }> = ({ at }) => {
  const fr = useCurrentFrame();
  if (fr < at) return null;
  return (
    <>
      {[0, 1, 2, 3].map((r) => {
        const p = prog(fr, at + r * 2, 12, ease.expoOut);
        const dir = r % 2 ? 1 : -1;
        const x = dir * (fr - at) * 6 + (r % 2 ? -820 : -60);
        return (
          <div
            key={r}
            style={{
              position: "absolute",
              top: 360 + r * 196,
              left: 0,
              whiteSpace: "nowrap",
              fontFamily: JAKARTA,
              fontWeight: 800,
              fontSize: 188,
              letterSpacing: -7,
              lineHeight: 1,
              transform: `translateX(${x + (1 - p) * dir * -500}px)`,
              color: r === 1 ? C.accent : "transparent",
              WebkitTextStroke: r === 1 ? undefined : "3px rgba(255,255,255,0.4)",
              opacity: p * (r === 1 ? 0.95 : 1),
              filter: p < 0.98 ? `blur(${(1 - p) * 10}px)` : undefined,
            }}
          >
            DESIGN DESIGN DESIGN DESIGN
          </div>
        );
      })}
    </>
  );
};

const OfferScene: React.FC = () => {
  const fr = useCurrentFrame();
  const settle = prog(fr, SETTLE.at, SETTLE.dur, ease.quintInOut);
  const z = pushIn(fr) + (1 - pushIn(fr)) * settle;
  const kick = track(fr, 1, [
    { at: f(2.88), dur: 5, v: 1.035, fn: ease.expoOut },
    { at: f(2.88) + 6, dur: 30, v: 1.0 },
    { at: 128, dur: 5, v: 1.04, fn: ease.expoOut },
    { at: 134, dur: 34, v: 1.015 },
  ]);
  const pulse = Math.max(0, 1 - prog(fr, f(2.88), 18)) * (fr >= f(2.88) ? 1 : 0) + (fr >= 128 ? 1 - prog(fr, 128, 18) : 0);
  const p3 = PAGES.find((p) => p.graphic === "offer")!;
  const gone3 = prog(fr, f(p3.t1) - 5, 6, ease.expoIn);
  return (
    <AbsoluteFill>
      <Aurora pulse={pulse} />
      <AbsoluteFill style={{ transform: `scale(${kick})`, transformOrigin: "540px 900px" }}>
        {/* page 3's small words ride on the giant type */}
        {fr < f(p3.t1) && (
          <div
            style={{
              position: "absolute",
              left: 178,
              top: 292,
              whiteSpace: "nowrap",
              fontFamily: JAKARTA,
              fontWeight: 600,
              fontSize: 46,
              letterSpacing: -0.5,
              textShadow: "0 2px 14px rgba(0,0,0,0.55)",
              opacity: 1 - gone3,
              filter: gone3 > 0.01 ? `blur(${gone3 * 14}px)` : undefined,
            }}
          >
            {p3.tl.map((w, i) => <SmallWord key={i} w={w} last={i === p3.tl.length - 1} />)}
          </div>
        )}
        <Giant text="HUGE" at={f(2.88)} out={f(p3.t1) - 4} dir={-1} top={352} size={262} />
        <Giant text="OFFER" at={f(3.14)} out={f(p3.t1) - 2} dir={1} top={590} size={232} gold />
        <Marquee at={128} />
        <Cutout
          style={{
            transform: `translateY(${320 * settle}px) scale(${z})`,
            transformOrigin: "540px 640px",
            filter: "drop-shadow(0 40px 70px rgba(0,0,0,0.5))",
          }}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// Scene starts (frames). Every change of world goes through the camera flash.
export const CUT = { offer: FLASH, letter: 163, dial: 240, talk: 303, checklist: 431, whatsapp: 570, end: 659 };
export const FLASHES = [CUT.offer, CUT.letter, CUT.talk, CUT.whatsapp, CUT.end];

const captionY = (p: { t0: number; theme?: string }) => {
  const fr = f(p.t0);
  if (p.theme === "light") return 1290;
  if (fr >= CUT.whatsapp) return 1075;
  return 1190;
};

export const ReelV2: React.FC = () => {
  const fr = useCurrentFrame();
  const iris = prog(fr, IRIS.at, IRIS.dur, ease.expoIn);
  const z = pushIn(fr);
  const inOffer = fr >= MATTE.o1.zero && fr < CUT.letter;
  const inInsert = fr >= CUT.letter && fr < CUT.talk;
  const inTalk = fr >= CUT.talk && fr < CUT.whatsapp;
  const inWA = fr >= CUT.whatsapp && fr < CUT.end;
  const inEnd = fr >= CUT.end;
  // talk: hard punch-in under the flash, then a slow ease back out as the card arrives
  const talkZ = 1.16 - 0.1 * prog(fr, CUT.checklist - 10, 30, ease.cubicInOut);
  return (
    <AbsoluteFill style={{ background: C.deep }}>
      {inOffer && <OfferScene />}
      {fr < IRIS.at + IRIS.dur && (
        <AbsoluteFill style={{ clipPath: `circle(${1400 * (1 - iris)}px at 540px 820px)` }}>
          <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "540px 640px", filter: iris > 0.01 ? `blur(${iris * 10}px)` : undefined }}>
            <OffthreadVideo src={staticFile(BASE.src)} muted />
          </AbsoluteFill>
        </AbsoluteFill>
      )}
      {fr >= MATTE.o1.zero && fr < IRIS.at + IRIS.dur && (
        // she stays sharp while the room closes behind her
        <Cutout style={{ transform: `scale(${z})`, transformOrigin: "540px 640px" }} />
      )}
      {inInsert && (
        <>
          <WhiteGround />
          {fr < CUT.dial && <LetterScene at={CUT.letter} out={CUT.dial} />}
          {fr >= CUT.dial - 2 && <DialScene at={CUT.dial - 2} />}
        </>
      )}
      {inTalk && (
        <>
          <AbsoluteFill style={{ transform: `scale(${talkZ})`, transformOrigin: "540px 640px" }}>
            <OffthreadVideo src={staticFile(BASE.src)} muted />
          </AbsoluteFill>
          <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(6,26,32,0) 45%, rgba(6,26,32,0.55) 100%)", opacity: prog(fr, CUT.checklist - 6, 14) }} />
          {fr >= CUT.checklist && <Checklist at={CUT.checklist} out={CUT.whatsapp} />}
        </>
      )}
      {inWA && (
        <>
          <Aurora />
          <WhatsAppScene at={CUT.whatsapp} />
        </>
      )}
      {inEnd && (
        <>
          <LightGround />
          <EndCard at={CUT.end} />
        </>
      )}
      {!inEnd && <Captions y={captionY} />}
      {FLASHES.map((a) => <Flash key={a} at={a} />)}
      <Finish vignette={inInsert || inEnd ? 0.12 : inTalk ? 0.3 : 0.3 + 0.25 * iris} grain={0.06} />
      <Audio src={staticFile("audio/v3.wav")} />
    </AbsoluteFill>
  );
};
