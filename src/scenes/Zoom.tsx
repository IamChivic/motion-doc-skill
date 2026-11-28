import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { ASSETS } from "../assets";
import { CHARTREUSE, MapCanvas } from "../components/MapCanvas";
import { MapCaption, PhotoBadge } from "../components/Photo";
import { RingType } from "../components/Type";
import { ZoomCopy } from "../plan";
import { pop } from "../lib/anim";
import { C, clamp } from "../theme";

/**
 * Scene 5: the connector. A fast pull-back onto the subject with the ring
 * starting to type — used between a map section and the closing montage.
 */
export const ZoomScene: React.FC<{ copy: ZoomCopy }> = ({ copy }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const d = Math.max(12, durationInFrames);

  const scale = interpolate(frame, [0, d], [1.55, 1.02], clamp);
  const x = interpolate(frame, [0, d], [70, -20], clamp);
  const badge = pop(frame, fps, 2, { damping: 14, mass: 0.6 });
  const ring = interpolate(frame, [Math.round(d * 0.35), d], [0, 0.42], clamp);
  const caption = pop(frame, fps, Math.round(d * 0.3), { damping: 15 });

  return (
    <AbsoluteFill style={{ backgroundColor: C.cardsGround }}>
      <MapCanvas palette={CHARTREUSE} seed={63} scale={scale} x={x} />

      <RingType
        text={copy.text}
        cx={540}
        cy={470}
        radius={190}
        size={46}
        color="#141a12"
        weight={700}
        tracking={0.06}
        startAngle={-58}
        progress={ring}
      />

      <PhotoBadge
        src={ASSETS[copy.photo ?? "monument"]}
        size={214}
        x={540}
        y={470}
        ring="#ffffff"
        ringWidth={8}
        scale={badge}
        pin
        pinColor="#3b2bd6"
      />

      {copy.caption ? (
        <div
          style={{
            position: "absolute",
            left: 540 - 175,
            top: 636,
            opacity: caption,
            transform: `translateY(${(1 - caption) * 16}px)`,
          }}
        >
          <MapCaption width={350} size={24}>
            {copy.caption}
          </MapCaption>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
