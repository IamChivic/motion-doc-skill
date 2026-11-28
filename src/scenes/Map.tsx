import React from "react";
import { AbsoluteFill, Img, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { ASSETS } from "../assets";
import { MapCanvas, PALETTES } from "../components/MapCanvas";
import { PhotoCircle } from "../components/Photo";
import { BigType } from "../components/Type";
import { ControlCenter } from "../components/ui";
import { MapCopy, PinCopy } from "../plan";
import { pop } from "../lib/anim";
import { FONTS, clamp } from "../theme";

/** fallback pin positions, chosen to sit clear of the big word and each other */
const PIN_SPOTS = [
  { x: 236, y: 232 },
  { x: 726, y: 300 },
  { x: 300, y: 440 },
  { x: 820, y: 470 },
  { x: 620, y: 210 },
  { x: 170, y: 560 },
  { x: 860, y: 240 },
];

const Pin: React.FC<{ pin: PinCopy; x: number; y: number; delay: number; flip?: boolean; photo: string }> = ({
  pin,
  x,
  y,
  delay,
  flip,
  photo,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(frame, fps, delay, { damping: 12, mass: 0.6 });
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%,-50%) scale(${s})`,
        opacity: s,
        display: "flex",
        flexDirection: flip ? "row-reverse" : "row",
        alignItems: "center",
        gap: 10,
      }}
    >
      <div style={{ position: "relative" }}>
        <PhotoCircle src={photo} size={72} ringWidth={5} ring="#ffffff" />
        <div
          style={{
            position: "absolute",
            left: "50%",
            bottom: -14,
            width: 14,
            height: 14,
            marginLeft: -7,
            borderRadius: "50%",
            background: "#3b2bd6",
            boxShadow: "0 0 0 4px rgba(255,255,255,0.9)",
          }}
        />
      </div>
      <div
        style={{
          background: "rgba(16,10,20,0.86)",
          border: "1px solid rgba(255,255,255,0.16)",
          borderRadius: 999,
          padding: "7px 14px",
          fontFamily: FONTS.ui,
          fontSize: 15,
          fontWeight: 600,
          color: "#f0e6ef",
          whiteSpace: "nowrap",
          boxShadow: "0 10px 24px rgba(0,0,0,0.35)",
        }}
      >
        {pin.label}
      </div>
    </div>
  );
};

/**
 * Scene 3: the map pulls out and the place becomes evidence — pins, a recent
 * card, and one system panel. Plum palette keeps it distinct from scene 2.
 */
export const MapScene: React.FC<{ copy: MapCopy }> = ({ copy }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const palette = PALETTES[copy.palette ?? "plum"];
  const photo = ASSETS[copy.recent?.photo ?? "portrait"];

  const scale = interpolate(frame, [0, durationInFrames], [1.3, 1.02], clamp);
  const x = interpolate(frame, [0, durationInFrames], [-20, 40], clamp);
  const drift = interpolate(frame, [0, durationInFrames], [0, -40], clamp);

  const word = pop(frame, fps, 4, { damping: 16 });
  const recentAt = Math.max(10, durationInFrames * 0.7);
  const recent = pop(frame, fps, recentAt, { damping: 15 });
  const cc = pop(frame, fps, Math.min(durationInFrames - 18, Math.max(14, durationInFrames * 0.82)), {
    damping: 16,
    mass: 0.8,
  });

  const pins = (copy.pins ?? []).slice(0, 7);
  const wordSize = (copy.word?.length ?? 0) > 12 ? 128 : 170;

  return (
    <AbsoluteFill style={{ backgroundColor: palette.base }}>
      <MapCanvas palette={palette} seed={33} scale={scale} x={x} />

      {pins.map((p, i) => (
        <Pin
          key={`${p.label}-${i}`}
          pin={p}
          x={p.x ?? PIN_SPOTS[i % PIN_SPOTS.length].x}
          y={p.y ?? PIN_SPOTS[i % PIN_SPOTS.length].y}
          delay={10 + i * 6}
          flip={i % 2 === 0}
          photo={photo}
        />
      ))}

      {copy.word ? (
        <div
          style={{
            position: "absolute",
            left: 70 + drift,
            top: 636,
            opacity: word,
            transform: `scale(${1.06 - word * 0.06}) rotate(${-7 + word * 1.5}deg)`,
            transformOrigin: "left center",
          }}
        >
          <BigType
            text={copy.word}
            size={wordSize}
            color="#7be05a"
            letterSpacing={-0.035}
            style={{
              textShadow: "0 18px 40px rgba(0,0,0,0.45)",
              WebkitTextStroke: "1px rgba(12,40,10,0.35)",
            }}
          />
        </div>
      ) : null}

      {copy.recent ? (
        <div
          style={{
            position: "absolute",
            left: 54,
            top: 60 + (1 - recent) * -70,
            width: 340,
            opacity: recent,
            borderRadius: 18,
            background: "rgba(14,9,18,0.9)",
            border: "1px solid rgba(255,255,255,0.13)",
            boxShadow: "0 28px 60px rgba(0,0,0,0.45)",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              padding: "14px 16px 8px",
              fontFamily: FONTS.ui,
              fontSize: 12,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              color: "rgba(240,230,239,0.55)",
            }}
          >
            Recently viewed
          </div>
          <div style={{ display: "flex", gap: 12, padding: "0 16px 16px", alignItems: "center" }}>
            <div style={{ width: 62, height: 62, borderRadius: 10, overflow: "hidden", flex: "0 0 auto" }}>
              <Img src={ASSETS[copy.recent.photo ?? "monument"]} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </div>
            <div style={{ fontFamily: FONTS.ui, color: "#f2ecf1", minWidth: 0 }}>
              <div style={{ fontSize: 15, fontWeight: 600, lineHeight: 1.25 }}>{copy.recent.title}</div>
              {copy.recent.sub ? (
                <div style={{ fontSize: 12, color: "rgba(240,230,239,0.5)", marginTop: 4 }}>{copy.recent.sub}</div>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}

      {copy.panel ? (
        <div
          style={{
            position: "absolute",
            right: 54 - (1 - cc) * 300,
            top: 236,
            opacity: cc,
            transform: `scale(${0.94 + cc * 0.06})`,
            transformOrigin: "right top",
          }}
        >
          <ControlCenter
            brightness={0.14}
            mode={copy.panel.status ?? "Available"}
            modes={copy.panel.modes ?? [
              { label: "Wi-Fi", on: true },
              { label: "Bluetooth", on: true },
              { label: "AirDrop", on: true },
            ]}
            brightnessLabel={copy.panel.note ?? ""}
          />
        </div>
      ) : null}

      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(10,4,14,0.35), rgba(10,4,14,0) 45%, rgba(10,4,14,0.4))",
        }}
      />
    </AbsoluteFill>
  );
};
