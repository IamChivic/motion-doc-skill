import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { ASSETS } from "../assets";
import { MapCanvas, PALETTES } from "../components/MapCanvas";
import { PhotoBadge } from "../components/Photo";
import { RingType } from "../components/Type";
import { RingCopy } from "../plan";
import { pop } from "../lib/anim";
import { clamp } from "../theme";

/**
 * Scene 2: a place, held. Mint map, circular photo badge, and the line typed
 * around the ring. The ring is the style's signature "hook" device.
 */
export const RingScene: React.FC<{ copy: RingCopy }> = ({ copy }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const palette = PALETTES[copy.palette ?? "mint"];

  const scale = interpolate(frame, [0, durationInFrames], [1, 1.12], clamp);
  const y = interpolate(frame, [0, durationInFrames], [0, 26], clamp);
  const rotate = interpolate(frame, [0, durationInFrames], [-1, 1.5], clamp);

  const badge = pop(frame, fps, 0, { damping: 15, mass: 0.8 });
  const progress = interpolate(frame, [3, Math.max(12, durationInFrames * 0.8)], [0, 1], clamp);
  const ringRotate = interpolate(frame, [0, durationInFrames], [-8, 6], clamp);

  const place = copy.place ?? "";

  return (
    <AbsoluteFill style={{ backgroundColor: palette.base }}>
      <MapCanvas
        palette={palette}
        seed={21}
        scale={scale}
        y={y}
        rotate={rotate}
        labels={place ? [place] : []}
      />

      <RingType
        text={copy.text}
        cx={540}
        cy={510}
        radius={262}
        size={copy.text.length > 26 ? 44 : 58}
        color="#101619"
        weight={700}
        tracking={0.08}
        startAngle={copy.startAngle ?? -108}
        progress={progress}
        rotate={ringRotate}
      />

      <PhotoBadge
        src={ASSETS[copy.photo ?? "portrait"]}
        size={300}
        x={540}
        y={510}
        ring="#ffffff"
        ringWidth={9}
        scale={badge}
        rotate={-3}
      />

      <div
        style={{
          position: "absolute",
          left: 540 - 150,
          top: 510 + 128,
          width: 300,
          height: 40,
          borderRadius: "50%",
          background: "radial-gradient(50% 50% at 50% 50%, rgba(12,26,20,0.28), rgba(12,26,20,0))",
          opacity: badge,
        }}
      />
    </AbsoluteFill>
  );
};
