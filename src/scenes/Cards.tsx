import React from "react";
import { AbsoluteFill, Img, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { ASSETS } from "../assets";
import { CHARTREUSE, MapCanvas } from "../components/MapCanvas";
import { CardsCopy } from "../plan";
import { pop } from "../lib/anim";
import { C, FONTS, clamp } from "../theme";

const Card: React.FC<{
  children: React.ReactNode;
  width: number;
  left: number;
  top: number;
  rotate: number;
  delay: number;
  z: number;
  height?: number;
}> = ({ children, width, left, top, rotate, delay, z, height }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(frame, fps, delay, { damping: 15, mass: 0.75 });
  return (
    <div
      style={{
        position: "absolute",
        left,
        top,
        width,
        height,
        zIndex: z,
        background: C.paper,
        borderRadius: 16,
        overflow: "hidden",
        boxShadow: "0 40px 80px rgba(24,32,12,0.35), 0 2px 0 rgba(255,255,255,0.6) inset",
        transform: `translateY(${(1 - s) * 120}px) rotate(${rotate + (1 - s) * -4}deg) rotateY(${(1 - s) * 14}deg) scale(${0.94 + s * 0.06})`,
        opacity: s,
        transformOrigin: "50% 80%",
        fontFamily: FONTS.ui,
        color: C.ink,
      }}
    >
      {children}
    </div>
  );
};

/**
 * Scene 4: the sourced page. Two printed cards cascade in with a slight 3D
 * tilt — the "we checked, here it is" beat of the grammar.
 */
export const CardsScene: React.FC<{ copy: CardsCopy }> = ({ copy }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const scale = interpolate(frame, [0, Math.max(12, durationInFrames)], [1, 1.14], clamp);
  const x = interpolate(frame, [0, Math.max(12, durationInFrames)], [0, -18], clamp);
  const pill = pop(frame, fps, Math.min(11, durationInFrames * 0.4), { damping: 12, mass: 0.6 });

  const [a, b = "monument"] = (copy.images ?? ["waterfall", "monument"]) as [keyof typeof ASSETS, keyof typeof ASSETS];
  const titleSize = copy.title.length > 54 ? 26 : copy.title.length > 38 ? 30 : 33;

  return (
    <AbsoluteFill style={{ backgroundColor: C.cardsGround }}>
      <MapCanvas palette={CHARTREUSE} seed={51} scale={1.75 * scale} x={-140 + x} y={-100} opacity={0.6} />

      <div style={{ position: "absolute", inset: 0, perspective: 1400 }}>
        <Card width={430} left={104} top={104} rotate={-6} delay={0} z={1}>
          <div style={{ padding: "18px 22px 0" }}>
            <div style={{ fontSize: 10.5, letterSpacing: "0.16em", color: "#6a6a60", fontWeight: 600 }}>
              {copy.kicker ?? "THE RECORD"}
            </div>
            <div
              style={{
                fontFamily: FONTS.serif,
                fontWeight: 900,
                fontSize: titleSize,
                lineHeight: 1.05,
                marginTop: 8,
                letterSpacing: "-0.01em",
              }}
            >
              {copy.title}
            </div>
            {copy.native ? (
              <div style={{ fontFamily: FONTS.serif, fontStyle: "italic", fontSize: 15, color: "#5a5a52", marginTop: 8 }}>
                {copy.native}
              </div>
            ) : null}
          </div>
          <div style={{ display: "flex", gap: 6, padding: "14px 18px 0" }}>
            <div style={{ flex: 1, height: 120, overflow: "hidden", borderRadius: 3 }}>
              <Img src={ASSETS[a]} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </div>
            <div style={{ flex: 1, height: 120, overflow: "hidden", borderRadius: 3 }}>
              <Img src={ASSETS[b]} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </div>
          </div>
          {copy.sub ? <div style={{ padding: "12px 18px 0", fontSize: 10.5, color: "#6a6a60" }}>{copy.sub}</div> : null}
          <div
            style={{
              padding: "10px 18px 22px",
              fontFamily: FONTS.serif,
              fontSize: 12.5,
              lineHeight: 1.42,
              display: "-webkit-box",
              WebkitLineClamp: 7,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
            }}
          >
            {copy.body}
          </div>
        </Card>

        <Card width={468} left={420} top={318} rotate={2.5} delay={5} z={3}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "16px 18px", background: "#e9edf2" }}>
            <div
              style={{
                width: 26,
                height: 26,
                borderRadius: "50%",
                background: "#1a73e8",
                color: "#fff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 12,
                flex: "0 0 auto",
              }}
            >
              ⌖
            </div>
            <div style={{ minWidth: 0 }}>
              <div
                style={{
                  fontSize: 14,
                  fontWeight: 600,
                  color: "#202124",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {copy.sub ?? copy.title}
              </div>
              <div style={{ fontSize: 11, color: "#5f6368", marginTop: 2 }}>{copy.kicker ?? "Source · archived"}</div>
            </div>
          </div>
          <div style={{ display: "flex", gap: 3 }}>
            <div style={{ flex: 1, height: 150, overflow: "hidden" }}>
              <Img src={ASSETS[a]} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </div>
            <div style={{ flex: 1, height: 150, overflow: "hidden" }}>
              <Img src={ASSETS[b]} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </div>
          </div>
          <div
            style={{
              padding: "14px 18px 0",
              fontSize: 11.5,
              letterSpacing: "0.06em",
              color: "#6b6b63",
              textTransform: "uppercase",
            }}
          >
            {copy.issue ?? "About"}
          </div>
          <div
            style={{
              padding: "8px 18px 62px",
              fontFamily: FONTS.serif,
              fontSize: 14,
              lineHeight: 1.4,
              display: "-webkit-box",
              WebkitLineClamp: 5,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
            }}
          >
            {copy.body}
          </div>
          {copy.cta ? (
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                bottom: 14,
                display: "flex",
                justifyContent: "center",
                opacity: pill,
                transform: `translateY(${(1 - pill) * 26}px) scale(${0.9 + pill * 0.1})`,
              }}
            >
              <div
                style={{
                  background: "#1a73e8",
                  color: "#fff",
                  borderRadius: 999,
                  padding: "11px 30px",
                  fontSize: 19,
                  fontWeight: 500,
                  boxShadow: "0 12px 26px rgba(26,115,232,0.45)",
                }}
              >
                {copy.cta}
              </div>
            </div>
          ) : null}
        </Card>
      </div>
    </AbsoluteFill>
  );
};
