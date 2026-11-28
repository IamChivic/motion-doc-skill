import React from "react";
import { Img } from "remotion";
import { FONTS } from "../theme";

type BadgeProps = {
  src: string;
  size: number;
  x: number;
  y: number;
  ring?: string;
  ringWidth?: number;
  scale?: number;
  rotate?: number;
  opacity?: number;
  /** small map-pin tail under the circle */
  pin?: boolean;
  pinColor?: string;
  shadow?: boolean;
};

/** Circular photo crop with a white stroke - the reel's recurring motif. */
export const PhotoBadge: React.FC<BadgeProps> = ({
  src,
  size,
  x,
  y,
  ring = "#ffffff",
  ringWidth = 8,
  scale = 1,
  rotate = 0,
  opacity = 1,
  pin = false,
  pinColor = "#3b2bd6",
  shadow = true,
}) => (
  <div
    style={{
      position: "absolute",
      left: x - size / 2,
      top: y - size / 2,
      width: size,
      height: size,
      transform: `scale(${scale}) rotate(${rotate}deg)`,
      transformOrigin: "50% 50%",
      opacity,
    }}
  >
    {pin ? (
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: size - 6,
          width: 10,
          height: 10,
          marginLeft: -5,
          borderRadius: 999,
          background: pinColor,
          boxShadow: "0 0 0 3px rgba(255,255,255,0.65)",
        }}
      />
    ) : null}
    <div
      style={{
        width: "100%",
        height: "100%",
        borderRadius: "50%",
        overflow: "hidden",
        boxShadow: `${shadow ? "0 22px 50px rgba(10,16,14,0.35)," : ""} 0 0 0 ${ringWidth}px ${ring}`,
        background: "#0d1014",
      }}
    >
      <Img
        src={src}
        style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
      />
    </div>
  </div>
);

export const PhotoCircle: React.FC<{
  src: string;
  size: number;
  ringWidth?: number;
  ring?: string;
}> = ({ src, size, ringWidth = 6, ring = "#ffffff" }) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: "50%",
      overflow: "hidden",
      boxShadow: `0 0 0 ${ringWidth}px ${ring}`,
      flex: "0 0 auto",
    }}
  >
    <Img src={src} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
  </div>
);

/** Small caption under a pin, in the map's UI voice. */
export const MapCaption: React.FC<{
  children: React.ReactNode;
  width?: number;
  align?: "center" | "left";
  size?: number;
  color?: string;
}> = ({ children, width = 260, align = "center", size = 22, color = "#14181b" }) => (
  <div
    style={{
      width,
      textAlign: align,
      fontFamily: FONTS.ui,
      fontSize: size,
      fontWeight: 600,
      lineHeight: 1.3,
      color,
      textShadow: "0 1px 0 rgba(255,255,255,0.5)",
    }}
  >
    {children}
  </div>
);
