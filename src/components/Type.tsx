import React from "react";
import { AbsoluteFill } from "remotion";
import { FONTS } from "../theme";

type RingProps = {
  text: string;
  cx?: number;
  cy?: number;
  radius: number;
  size: number;
  color?: string;
  weight?: number;
  tracking?: number;
  /** 0 = nothing, 1 = the whole string */
  progress?: number;
  rotate?: number;
  startAngle?: number;
  /** per-character entrance length in "characters" */
  fade?: number;
  opacity?: number;
  family?: string;
  shadow?: string;
};

/**
 * Characters laid individually on a circle, so the string can be typed on
 * progressively and the whole ring can spin (shot 2 / 5 / 6).
 */
export const RingType: React.FC<RingProps> = ({
  text,
  cx = 540,
  cy = 540,
  radius,
  size,
  color = "#0e1114",
  weight = 700,
  tracking = 0.04,
  progress = 1,
  rotate = 0,
  startAngle = 0,
  fade = 1,
  opacity = 1,
  family = FONTS.display,
  shadow,
}) => {
  const chars = Array.from(text);
  const advance = size * (0.58 + tracking);
  const circumference = 2 * Math.PI * radius;
  const step = (advance / circumference) * 360;

  return (
    <AbsoluteFill style={{ opacity }}>
      <svg width={1080} height={1080} viewBox="0 0 1080 1080">
        <g transform={`rotate(${rotate} ${cx} ${cy})`}>
          {chars.map((ch, i) => {
            const local = progress * chars.length - i;
            const shown = Math.max(0, Math.min(1, local / fade));
            if (shown <= 0) return null;
            const a = ((startAngle + i * step) * Math.PI) / 180;
            const x = cx + radius * Math.sin(a);
            const y = cy - radius * Math.cos(a);
            const deg = startAngle + i * step;
            return (
              <text
                key={`${ch}-${i}`}
                x={x}
                y={y}
                fill={color}
                fontFamily={family}
                fontWeight={weight}
                fontSize={size}
                letterSpacing={0}
                textAnchor="middle"
                dominantBaseline="middle"
                transform={`rotate(${deg} ${x} ${y}) translate(0 ${(1 - shown) * size * 0.22})`}
                opacity={shown}
                style={shadow ? { filter: `drop-shadow(${shadow})` } : undefined}
              >
                {ch === " " ? "\u00A0" : ch}
              </text>
            );
          })}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

type WordProps = {
  text: string;
  size: number;
  color?: string;
  weight?: number;
  family?: string;
  letterSpacing?: number;
  italic?: boolean;
  style?: React.CSSProperties;
};

/** Plain display type with tight leading and the reel's tracking. */
export const BigType: React.FC<WordProps> = ({
  text,
  size,
  color = "#0e1114",
  weight = 700,
  family = FONTS.display,
  letterSpacing = -0.02,
  italic,
  style,
}) => (
  <div
    style={{
      fontFamily: family,
      fontWeight: weight,
      fontStyle: italic ? "italic" : "normal",
      fontSize: size,
      lineHeight: 0.92,
      letterSpacing: `${letterSpacing}em`,
      color,
      whiteSpace: "pre-line",
      ...style,
    }}
  >
    {text}
  </div>
);
