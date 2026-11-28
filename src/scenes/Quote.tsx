import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Vignette } from "../components/ui";
import { QuoteCopy } from "../plan";
import { pop } from "../lib/anim";
import { FONTS, clamp } from "../theme";

/**
 * The lyric/quote card. Used standalone for narration beats and inside the
 * closing montage — the one full-bleed type layout in the language.
 */
export const QuoteScene: React.FC<{ copy: QuoteCopy }> = ({ copy }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const d = Math.max(12, durationInFrames);
  const push = interpolate(frame, [0, d], [1.04, 1.0], clamp);

  const lines = copy.lines.slice(0, 5);
  const longest = lines.reduce((n, l) => Math.max(n, l.length), 0);
  const size = longest > 44 ? 50 : longest > 30 ? 62 : 74;
  const highlight = copy.highlight ?? lines.length - 1;

  return (
    <AbsoluteFill style={{ background: "#0a0b0e" }}>
      <AbsoluteFill
        style={{
          background: "radial-gradient(90% 80% at 50% 45%, #1b1c22, #07080a 72%)",
          transform: `scale(${push})`,
        }}
      >
        {copy.attribution || copy.meta ? (
          <div
            style={{
              position: "absolute",
              left: 84,
              top: 96,
              display: "flex",
              alignItems: "center",
              gap: 14,
              opacity: 0.7,
              maxWidth: 880,
            }}
          >
            <div style={{ width: 28, height: 28, borderRadius: "50%", border: "1px solid rgba(255,255,255,0.35)", flex: "0 0 auto" }} />
            <div
              style={{
                fontFamily: FONTS.ui,
                fontSize: 13,
                letterSpacing: "0.18em",
                textTransform: "uppercase",
                color: "rgba(255,255,255,0.72)",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {[copy.attribution, copy.meta].filter(Boolean).join(" · ")}
            </div>
          </div>
        ) : null}

        <div style={{ position: "absolute", left: 84, right: 84, top: 320 }}>
          {lines.map((line, i) => {
            const s = pop(frame, fps, 4 + i * 5, { damping: 18 });
            return (
              <div
                key={`${line}-${i}`}
                style={{
                  fontFamily: FONTS.serif,
                  fontWeight: 700,
                  fontSize: size,
                  lineHeight: 1.12,
                  letterSpacing: "-0.02em",
                  color: i === highlight ? "#f6e7bd" : "#f3f1ea",
                  opacity: s,
                  transform: `translateY(${(1 - s) * 34}px)`,
                }}
              >
                {line}
              </div>
            );
          })}
        </div>

        {copy.progress === false ? null : (
          <div style={{ position: "absolute", left: 84, right: 84, bottom: 110 }}>
            <div style={{ height: 3, borderRadius: 99, background: "rgba(255,255,255,0.16)" }}>
              <div
                style={{
                  width: `${interpolate(frame, [0, d], [10, 62], clamp)}%`,
                  height: "100%",
                  background: "#f3f1ea",
                  borderRadius: 99,
                }}
              />
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginTop: 12,
                fontFamily: FONTS.mono,
                fontSize: 11.5,
                color: "rgba(255,255,255,0.45)",
              }}
            >
              <span>{copy.attribution ?? "narration"}</span>
              <span>{copy.meta ?? ""}</span>
            </div>
          </div>
        )}
      </AbsoluteFill>
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};
