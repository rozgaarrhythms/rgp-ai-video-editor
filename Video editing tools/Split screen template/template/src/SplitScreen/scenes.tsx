import React from 'react';
import {
  Img,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  Video,
} from 'remotion';
import { META, TopMediaItem, TOP_MEDIA } from './data';
import { Gear } from './primitives';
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

const MediaScene: React.FC<{ item: TopMediaItem }> = ({ item }) => {
  const frame = useCurrentFrame();
  const pop = spring({ frame, fps: FPS, config: { damping: 14 } });

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        position: 'relative',
        background: '#070707',
        overflow: 'hidden',
      }}
    >
      {item.type === 'video' ? (
        <Video
          src={staticFile('split-screen/' + item.file)}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
          }}
          muted
        />
      ) : (
        <Img
          src={staticFile('split-screen/' + item.file)}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transform: `scale(${interpolate(pop, [0, 1], [0.97, 1])})`,
            opacity: pop,
          }}
        />
      )}

      {/* Optional Title Badge */}
      {item.title && (
        <div
          style={{
            position: 'absolute',
            bottom: 20,
            left: 24,
            padding: '8px 18px',
            background: 'rgba(7,7,7,0.88)',
            backdropFilter: 'blur(8px)',
            border: `1.5px solid ${C.red}`,
            borderRadius: 10,
            zIndex: 10,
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
            {item.title}
          </span>
        </div>
      )}
    </div>
  );
};

export const TopMediaRenderer: React.FC = () => {
  if (!TOP_MEDIA.length) {
    // Default placeholder scene when no media uploaded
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
          <Gear size={20} color={C.red} />
          <span
            style={{
              fontFamily: FONT.mono,
              fontSize: 16,
              fontWeight: 800,
              color: C.ink,
              letterSpacing: '0.08em',
            }}
          >
            TOP OVERLAY WINDOW
          </span>
        </div>

        <h1
          style={{
            fontFamily: FONT.black,
            fontSize: 44,
            fontWeight: 900,
            color: C.ink,
            margin: '0 0 16px 0',
            letterSpacing: '-0.02em',
          }}
        >
          {META.title}
        </h1>

        <p
          style={{
            fontFamily: FONT.sans,
            fontSize: 22,
            color: C.dim,
            margin: 0,
          }}
        >
          Drop B-Roll video clips, images, or slides into the top box
        </p>
      </div>
    );
  }

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        position: 'relative',
        background: '#070707',
        overflow: 'hidden',
      }}
    >
      {TOP_MEDIA.map((item, idx) => {
        const durationInFrames = Math.max(1, item.endFrame - item.startFrame);
        return (
          <Sequence
            key={idx}
            from={item.startFrame}
            durationInFrames={durationInFrames}
          >
            <MediaScene item={item} />
          </Sequence>
        );
      })}
    </div>
  );
};

