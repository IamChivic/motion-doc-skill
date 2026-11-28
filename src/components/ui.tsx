import React from "react";
import { AbsoluteFill } from "remotion";
import { C, FONTS } from "../theme";

export const Vignette: React.FC<{ strength?: number }> = ({ strength = 0.55 }) => (
  <AbsoluteFill
    style={{
      pointerEvents: "none",
      background: `radial-gradient(120% 120% at 50% 45%, rgba(0,0,0,0) 45%, rgba(0,0,0,${strength}) 100%)`,
    }}
  />
);

export const AppIcon: React.FC<{
  label: string;
  short: string;
  color: string;
  size?: number;
  textColor?: string;
  selected?: boolean;
}> = ({ label, short, color, size = 62, textColor = "#ffffff", selected }) => (
  <div style={{ width: size + 34, display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
    <div
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.16,
        background: color,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: textColor,
        fontFamily: FONTS.display,
        fontWeight: 700,
        fontSize: size * 0.36,
        boxShadow: "0 8px 16px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.18)",
        outline: selected ? "2px solid rgba(255,255,255,0.55)" : "none",
        outlineOffset: 2,
      }}
    >
      {short.length > 3 ? short.slice(0, 3) : short}
    </div>
    <div
      style={{
        fontFamily: FONTS.ui,
        fontSize: 12.5,
        lineHeight: 1.15,
        textAlign: "center",
        color: "rgba(255,255,255,0.92)",
        textShadow: "0 1px 3px rgba(0,0,0,0.9)",
        maxWidth: size + 34,
      }}
    >
      {label}
    </div>
  </div>
);

export const Taskbar: React.FC = () => {
  const items = [
    { key: "win", node: <WindowsGlyph /> },
    { key: "files", node: <Glyph bg="#f7c948" fg="#7a5b00">▤</Glyph> },
    { key: "cal", node: <Glyph bg="#ffffff" fg="#1b1f24">17</Glyph> },
    { key: "ae", node: <Glyph bg="#1a0033" fg="#9a8cff">Ae</Glyph> },
    { key: "chrome", node: <ChromeGlyph /> },
  ];
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 0,
        height: 58,
        background: "rgba(16,20,27,0.9)",
        borderTop: "1px solid rgba(255,255,255,0.06)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 14,
        backdropFilter: "blur(18px)",
      }}
    >
      {items.map(({ key, node }) => (
        <div key={key} style={{ position: "relative", padding: "6px 8px", borderRadius: 8 }}>
          {node}
        </div>
      ))}
    </div>
  );
};

export const WindowsGlyph: React.FC<{ size?: number }> = ({ size = 24 }) => (
  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2.5, width: size, height: size }}>
    {[0, 1, 2, 3].map((i) => (
      <div key={i} style={{ background: "#62c6f5", borderRadius: 1.5 }} />
    ))}
  </div>
);

export const Glyph: React.FC<{ bg: string; fg: string; children: React.ReactNode }> = ({
  bg,
  fg,
  children,
}) => (
  <div
    style={{
      width: 26,
      height: 26,
      borderRadius: 5,
      background: bg,
      color: fg,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: FONTS.ui,
      fontWeight: 700,
      fontSize: children === "▤" ? 16 : 11,
    }}
  >
    {children}
  </div>
);

export const ChromeGlyph: React.FC<{ size?: number }> = ({ size = 26 }) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: "50%",
      background: "conic-gradient(from 0deg, #ea4335 0 33%, #fbbc05 33% 66%, #34a853 66% 100%)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      boxShadow: "inset 0 0 0 1px rgba(0,0,0,0.15)",
    }}
  >
    <div
      style={{
        width: size * 0.46,
        height: size * 0.46,
        borderRadius: "50%",
        background: "#4285f4",
        border: `${size * 0.11}px solid #ffffff`,
      }}
    />
  </div>
);

/** A generic Windows 11 window: title bar, controls, content. */
export const WinWindow: React.FC<{
  title: string;
  icon?: React.ReactNode;
  width: number;
  height: number;
  left: number;
  top: number;
  dark?: boolean;
  rotate?: number;
  scale?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ title, icon, width, height, left, top, dark = true, rotate = 0, scale = 1, children, style }) => (
  <div
    style={{
      position: "absolute",
      left,
      top,
      width,
      height,
      borderRadius: 12,
      overflow: "hidden",
      transform: `rotate(${rotate}deg) scale(${scale})`,
      transformOrigin: "50% 50%",
      background: dark ? "#1c2027" : "#f6f6f7",
      border: `1px solid ${dark ? "rgba(255,255,255,0.09)" : "rgba(0,0,0,0.12)"}`,
      boxShadow: "0 40px 80px rgba(0,0,0,0.55)",
      display: "flex",
      flexDirection: "column",
      ...style,
    }}
  >
    <div
      style={{
        height: 38,
        flex: "0 0 38px",
        display: "flex",
        alignItems: "center",
        gap: 9,
        padding: "0 12px",
        background: dark ? "#22262e" : "#ecedef",
        borderBottom: `1px solid ${dark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.09)"}`,
      }}
    >
      {icon ?? <div style={{ width: 14, height: 14, borderRadius: 3, background: "#4f7fd4" }} />}
      <div
        style={{
          fontFamily: FONTS.ui,
          fontSize: 12.5,
          color: dark ? "rgba(255,255,255,0.78)" : "#2a2d31",
          flex: 1,
          whiteSpace: "nowrap",
          overflow: "hidden",
          textOverflow: "ellipsis",
        }}
      >
        {title}
      </div>
      <div style={{ display: "flex", gap: 14, fontSize: 12, color: dark ? "rgba(255,255,255,0.55)" : "#4a4d52" }}>
        <span>—</span>
        <span>▢</span>
        <span>✕</span>
      </div>
    </div>
    <div style={{ position: "relative", flex: 1, overflow: "hidden" }}>{children}</div>
  </div>
);

/** Chrome: tab strip + omnibox toolbar, dark or light. */
export const ChromeFrame: React.FC<{
  width: number;
  height: number;
  left: number;
  top: number;
  tabTitle: string;
  url?: string;
  dark?: boolean;
  scale?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ width, height, left, top, tabTitle, url = "Search or type a URL", dark = true, scale = 1, children, style }) => (
  <div
    style={{
      position: "absolute",
      left,
      top,
      width,
      height,
      borderRadius: 12,
      overflow: "hidden",
      transform: `scale(${scale})`,
      transformOrigin: "50% 50%",
      background: dark ? "#202124" : "#ffffff",
      border: "1px solid rgba(0,0,0,0.35)",
      boxShadow: "0 44px 90px rgba(0,0,0,0.6)",
      display: "flex",
      flexDirection: "column",
      ...style,
    }}
  >
    <div
      style={{
        height: 40,
        flex: "0 0 40px",
        background: dark ? "#292a2d" : "#dee1e6",
        display: "flex",
        alignItems: "flex-end",
        padding: "0 10px",
        gap: 6,
      }}
    >
      <div
        style={{
          height: 32,
          background: dark ? "#35363a" : "#ffffff",
          borderRadius: "8px 8px 0 0",
          padding: "0 14px",
          display: "flex",
          alignItems: "center",
          gap: 8,
          minWidth: 200,
          maxWidth: 300,
        }}
      >
        <div
          style={{
            width: 9,
            height: 9,
            borderRadius: "50%",
            background: "#4285f4",
            boxShadow: "inset 0 0 0 2px #fff",
          }}
        />
        <span
          style={{
            fontFamily: FONTS.ui,
            fontSize: 11.5,
            color: dark ? "#d7d9de" : "#3c4043",
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {tabTitle}
        </span>
        <span style={{ fontSize: 10, color: dark ? "#9aa0a6" : "#5f6368" }}>✕</span>
      </div>
      <div style={{ paddingBottom: 6, fontSize: 15, color: dark ? "#9aa0a6" : "#5f6368" }}>+</div>
    </div>

    <div
      style={{
        height: 44,
        flex: "0 0 44px",
        display: "flex",
        alignItems: "center",
        gap: 10,
        padding: "0 12px",
        background: dark ? "#292a2d" : "#dee1e6",
        borderBottom: `1px solid ${dark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.08)"}`,
      }}
    >
      <div style={{ display: "flex", gap: 10, color: dark ? "#8b9099" : "#4a4d52", fontSize: 13 }}>
        <span>←</span>
        <span>→</span>
        <span>⟳</span>
      </div>
      <div
        style={{
          flex: 1,
          height: 28,
          borderRadius: 999,
          background: dark ? "#202124" : "#ffffff",
          border: `1px solid ${dark ? "rgba(255,255,255,0.09)" : "rgba(0,0,0,0.12)"}`,
          display: "flex",
          alignItems: "center",
          padding: "0 14px",
          gap: 8,
          fontFamily: FONTS.ui,
          fontSize: 12,
          color: dark ? "#9aa0a6" : "#5f6368",
        }}
      >
        <span style={{ fontSize: 10 }}>🔒</span>
        {url}
      </div>
      <div style={{ width: 22, height: 22, borderRadius: "50%", background: "#7b8b5a", border: "1px solid rgba(255,255,255,0.35)" }} />
    </div>

    <div style={{ position: "relative", flex: 1, overflow: "hidden" }}>{children}</div>
  </div>
);

/** macOS Control Center panel (shot 3). */
export const ControlCenter: React.FC<{
  width?: number;
  brightness: number;
  mode: string;
  modes: { label: string; on: boolean }[];
  brightnessLabel: string;
}> = ({ width = 330, brightness, mode, modes, brightnessLabel }) => (
  <div
    style={{
      width,
      borderRadius: 26,
      padding: 18,
      background: "rgba(24,26,30,0.86)",
      border: "1px solid rgba(255,255,255,0.14)",
      boxShadow: "0 30px 70px rgba(0,0,0,0.5)",
      fontFamily: FONTS.ui,
      color: "#f1f2f4",
      backdropFilter: "blur(24px)",
    }}
  >
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 12 }}>
      <div style={{ fontSize: 13, opacity: 0.65 }}>{mode}</div>
      <div style={{ fontSize: 13, opacity: 0.65 }}>Bluetooth</div>
    </div>

    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
      {modes.map((m) => (
        <div
          key={m.label}
          style={{
            background: m.on ? "#2f6df6" : "rgba(255,255,255,0.12)",
            borderRadius: 14,
            padding: "10px 12px",
            display: "flex",
            alignItems: "center",
            gap: 9,
            fontSize: 12.5,
          }}
        >
          <div
            style={{
              width: 24,
              height: 24,
              borderRadius: "50%",
              background: m.on ? "#ffffff" : "rgba(255,255,255,0.22)",
              color: m.on ? "#2f6df6" : "#fff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 12,
            }}
          >
            {m.label === "Wi-Fi" ? "◔" : m.label === "Bluetooth" ? "ᛒ" : "⇪"}
          </div>
          {m.label}
        </div>
      ))}
      <div
        style={{
          background: "rgba(255,255,255,0.12)",
          borderRadius: 14,
          padding: "10px 12px",
          fontSize: 12.5,
          display: "flex",
          alignItems: "center",
          gap: 8,
        }}
      >
        <span style={{ fontSize: 14 }}>⤢</span> Energy saver
      </div>
    </div>

    <div style={{ marginTop: 14 }}>
      <div style={{ fontSize: 12, opacity: 0.62, marginBottom: 8 }}>Display</div>
      <div
        style={{
          height: 30,
          borderRadius: 999,
          background: "rgba(255,255,255,0.16)",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            bottom: 0,
            width: `${Math.max(6, brightness * 100)}%`,
            background: "linear-gradient(90deg, #f6f6f6, #ffffff)",
            borderRadius: 999,
          }}
        />
        <div style={{ position: "absolute", left: 10, top: 0, bottom: 0, display: "flex", alignItems: "center", fontSize: 14 }}>
          ☀
        </div>
      </div>
      <div
        style={{
          marginTop: 10,
          fontFamily: FONTS.display,
          fontSize: 25,
          fontWeight: 500,
          letterSpacing: "-0.02em",
          color: "#ffffff",
        }}
      >
        {brightnessLabel}
      </div>
    </div>

    <div style={{ marginTop: 14 }}>
      <div style={{ fontSize: 12, opacity: 0.62, marginBottom: 8 }}>Sound</div>
      <div style={{ height: 8, borderRadius: 999, background: "rgba(255,255,255,0.16)", overflow: "hidden" }}>
        <div style={{ width: "62%", height: "100%", background: "#ffffff", borderRadius: 999 }} />
      </div>
    </div>
  </div>
);

export const Toast: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div
    style={{
      position: "absolute",
      bottom: 26,
      right: 24,
      background: "rgba(40,44,52,0.94)",
      border: "1px solid rgba(255,255,255,0.12)",
      borderRadius: 10,
      padding: "13px 18px",
      fontFamily: FONTS.ui,
      fontSize: 14,
      color: "#f2f4f7",
      boxShadow: "0 18px 40px rgba(0,0,0,0.45)",
      display: "flex",
      alignItems: "center",
      gap: 10,
    }}
  >
    <div style={{ width: 22, height: 22, borderRadius: 6, background: "#3b82f6", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12 }}>
      ✓
    </div>
    {children}
  </div>
);

/** Windows Explorer with a Quick access grid. */
export const Explorer: React.FC<{ width: number; height: number }> = ({ width, height }) => {
  const folders = ["Desktop", "Downloads", "Documents", "Pictures", "Videos", "Music"];
  return (
    <div style={{ display: "flex", height: "100%", background: "#1f232b", fontFamily: FONTS.ui }}>
      <div style={{ width: width * 0.24, padding: "14px 10px", borderRight: "1px solid rgba(255,255,255,0.06)", display: "flex", flexDirection: "column", gap: 9 }}>
        {["Home", "Gallery", "Desktop", "Downloads", "Documents", "Pictures"].map((s, i) => (
          <div
            key={s}
            style={{
              fontSize: 12.5,
              padding: "6px 10px",
              borderRadius: 6,
              background: i === 1 ? "rgba(255,255,255,0.09)" : "transparent",
              color: i === 1 ? "#fff" : "rgba(255,255,255,0.62)",
            }}
          >
            {s}
          </div>
        ))}
      </div>
      <div style={{ flex: 1, padding: "14px 16px" }}>
        <div style={{ fontSize: 13, color: "rgba(255,255,255,0.65)", marginBottom: 12 }}>Quick access</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14 }}>
          {folders.map((f) => (
            <div key={f} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
              <div style={{ width: 54, height: 42, borderRadius: 4, background: "linear-gradient(180deg,#f6d365,#e0b13a)", boxShadow: "inset 0 -1px 0 rgba(0,0,0,0.15)" }} />
              <div style={{ fontSize: 11, color: "rgba(255,255,255,0.8)", textAlign: "center" }}>{f}</div>
            </div>
          ))}
        </div>
        <div style={{ marginTop: 22, fontSize: 12.5, color: "rgba(255,255,255,0.55)" }}>Recent</div>
        <div style={{ marginTop: 10, height: 30, borderRadius: 6, background: "rgba(255,255,255,0.05)" }} />
      </div>
    </div>
  );
};

const KEYWORDS = /\b(const|let|setTimeout|console\.log|lyrics)\b/;

/** Light syntax colouring so the editor reads like an editor, not a green block. */
const highlight = (code: string) =>
  code.split(/("[^"]*")/g).map((part, i) =>
    part.startsWith('"') ? (
      <span key={i} style={{ color: "#9ece6a" }}>
        {part}
      </span>
    ) : (
      <span key={i}>
        {part.split(KEYWORDS).map((bit, j) =>
          KEYWORDS.test(bit) ? (
            <span key={j} style={{ color: "#bb9af7" }}>
              {bit}
            </span>
          ) : (
            <span key={j}>{bit}</span>
          ),
        )}
      </span>
    ),
  );

/** Small code editor beat (shot 1, ~9.5 s). */
export const CodeEditor: React.FC<{
  width: number;
  height: number;
  lines: string[];
  typed: number;
}> = ({ width, height, lines, typed }) => (
  <div style={{ height: "100%", display: "flex", flexDirection: "column", background: "#0f1117", fontFamily: FONTS.mono }}>
    <div style={{ height: 34, display: "flex", alignItems: "center", padding: "0 14px", gap: 12, background: "#151821", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
      {["index.ts", "lyrics.ts", "system.ts"].map((t, i) => (
        <div key={t} style={{ fontSize: 11.5, color: i === 0 ? "#e6edf3" : "rgba(255,255,255,0.4)", borderBottom: i === 0 ? "1px solid #4b8bf5" : "none", paddingBottom: 8, paddingTop: 8 }}>
          {t}
        </div>
      ))}
    </div>
    <div style={{ padding: "18px 16px", fontSize: width > 700 ? 17 : 14, lineHeight: 1.9, color: "#c9d1d9", flex: 1, display: "flex", flexDirection: "column" }}>
      {lines.map((line, i) => {
        const visible = Math.max(0, Math.min(line.length, typed - i * 26));
        return (
          <div key={i} style={{ display: "flex", gap: 18 }}>
            <span style={{ width: 22, color: "rgba(255,255,255,0.22)", textAlign: "right" }}>{i + 1}</span>
            <span style={{ whiteSpace: "pre-wrap" }}>
              {highlight(line.slice(0, Math.max(0, visible)))}
              {visible < line.length ? <span style={{ background: "#c9d1d9", color: "#0f1117" }}> </span> : null}
            </span>
          </div>
        );
      })}
      <div style={{ marginTop: "auto", paddingTop: 18, fontFamily: FONTS.display, fontSize: 60, fontWeight: 700, color: "#6fe36f", letterSpacing: "-0.02em" }}>
        EM: Reality
      </div>
    </div>
  </div>
);

/** Dark media player card (shot 1, ~8 s). */
export const MediaPlayer: React.FC<{ title: string }> = ({ title }) => (
  <div style={{ height: "100%", background: "#101318", display: "flex", flexDirection: "column" }}>
    <div style={{ flex: 1, position: "relative", background: "radial-gradient(80% 80% at 50% 30%, #24303f, #0b0e13)" }}>
      <div style={{ position: "absolute", left: 26, top: 26, display: "flex", alignItems: "center", gap: 12 }}>
        <div style={{ width: 30, height: 30, borderRadius: "50%", background: "#f28a1d", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, color: "#241200", fontWeight: 700 }}>
          ▶
        </div>
        <div style={{ fontFamily: FONTS.ui, fontSize: 13, color: "rgba(255,255,255,0.75)" }}>{title}</div>
      </div>
      <div style={{ position: "absolute", left: "50%", top: "48%", transform: "translate(-50%,-50%)", fontFamily: FONTS.display, fontSize: 40, color: "rgba(255,255,255,0.14)", letterSpacing: "0.08em" }}>
        VLC
      </div>
    </div>
    <div style={{ height: 54, display: "flex", alignItems: "center", gap: 14, padding: "0 22px", fontFamily: FONTS.ui, fontSize: 12, color: "rgba(255,255,255,0.6)" }}>
      <span>▶</span>
      <div style={{ flex: 1, height: 5, borderRadius: 99, background: "rgba(255,255,255,0.16)" }}>
        <div style={{ width: "38%", height: "100%", background: "#f28a1d", borderRadius: 99 }} />
      </div>
      <span>00:14</span>
    </div>
  </div>
);
