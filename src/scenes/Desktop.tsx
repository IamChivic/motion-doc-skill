import React from "react";
import { AbsoluteFill, Img, Sequence, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { ASSETS } from "../assets";
import { AppIcon, ChromeFrame, CodeEditor, Explorer, MediaPlayer, Taskbar, Toast, WinWindow } from "../components/ui";
import { DesktopCopy, Icon } from "../plan";
import { pop } from "../lib/anim";
import { MOTION, C, FONTS, clamp } from "../theme";

const DEFAULT_ICONS: Icon[] = [
  { label: "Mendeley", short: "M", color: "#9e1b32" },
  { label: "Recycle Bin", short: "R", color: "#dfe7ee" },
  { label: "VLC media player", short: "V", color: "#f28a1d" },
  { label: "HandBrake", short: "H", color: "#8bc34a" },
  { label: "Google Chrome", short: "C", color: "#2b8fd8" },
  { label: "Adobe Media Encoder", short: "Me", color: "#0d0f4a", textColor: "#9ab4ff" },
  { label: "Adobe Photoshop", short: "Ps", color: "#001e36", textColor: "#9ab4ff" },
  { label: "Adobe After Effects", short: "Ae", color: "#1a0033", textColor: "#9ab4ff" },
  { label: "Visual Studio Code", short: "VS", color: "#1d7fc4" },
  { label: "OBS Studio", short: "OBS", color: "#17181c" },
];

const Wallpaper: React.FC<{ asset?: keyof typeof ASSETS; dim?: number; scale?: number; x?: number; y?: number }> = ({
  asset = "portrait",
  dim = 0,
  scale = 1,
  x = 0,
  y = 0,
}) => (
  <AbsoluteFill style={{ background: "#04070d" }}>
    <Img
      src={ASSETS[asset]}
      style={{
        width: "100%",
        height: "100%",
        objectFit: "cover",
        transform: `translate(${x}px, ${y}px) scale(${scale})`,
      }}
    />
    <AbsoluteFill style={{ background: `rgba(2,8,20,${0.18 + dim})` }} />
  </AbsoluteFill>
);

/* 1. the desktop itself */
const DesktopBeat: React.FC<{ copy: DesktopCopy }> = ({ copy }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const icons = copy.icons?.length ? copy.icons : DEFAULT_ICONS;
  return (
    <AbsoluteFill>
      <Wallpaper asset={copy.wallpaper} scale={1 + frame * 0.0006} />
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 604,
          display: "flex",
          flexDirection: "column",
          gap: 22,
          alignItems: "center",
        }}
      >
        {[icons.slice(0, 5), icons.slice(5)].map((row, r) => (
          <div key={r} style={{ display: "flex", gap: 6 }}>
            {row.map((icon, i) => {
              const s = Math.max(0, Math.min(1, (frame - (r * 2 + i * 0.6) + 10) / 10));
              return (
                <div key={icon.label} style={{ opacity: s, transform: `translateY(${(1 - s) * 12}px)` }}>
                  <AppIcon
                    label={icon.label}
                    short={icon.short}
                    color={icon.color}
                    selected={i === row.length - 1 && r === 1}
                    textColor={icon.textColor ?? "#ffffff"}
                  />
                </div>
              );
            })}
          </div>
        ))}
      </div>
      <Taskbar />
    </AbsoluteFill>
  );
};

/* 2. a player window for the track */
const MusicBeat: React.FC<{ copy: NonNullable<DesktopCopy["music"]> }> = ({ copy }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(frame, fps, 0);
  const tracks = copy.tracks ?? ["One", "Two", "Three", "Four"];
  return (
    <AbsoluteFill>
      <Wallpaper dim={0.35} scale={1.03} />
      <WinWindow
        title={copy.title}
        width={660}
        height={430}
        left={210}
        top={250}
        scale={0.94 + s * 0.06}
        style={{ opacity: s }}
      >
        <div style={{ display: "flex", height: "100%", background: "#15181f" }}>
          <div style={{ flex: 1.1, padding: 26, display: "flex", flexDirection: "column", gap: 14 }}>
            <div
              style={{
                flex: 1,
                borderRadius: 10,
                background: "linear-gradient(150deg,#8a6a1f,#c9a227 45%,#4b3a10)",
                position: "relative",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  left: 22,
                  top: 20,
                  fontFamily: FONTS.display,
                  fontSize: 26,
                  color: "rgba(20,14,0,0.75)",
                  fontWeight: 700,
                  maxWidth: 220,
                  lineHeight: 1.05,
                }}
              >
                {copy.title}
              </div>
              <div
                style={{
                  position: "absolute",
                  left: 22,
                  bottom: 20,
                  width: 44,
                  height: 44,
                  borderRadius: "50%",
                  background: "rgba(10,10,10,0.6)",
                  color: "#fff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 16,
                }}
              >
                ▶
              </div>
              <div
                style={{
                  position: "absolute",
                  right: -40,
                  bottom: -30,
                  width: 220,
                  height: 220,
                  borderRadius: "50%",
                  border: "22px solid rgba(255,255,255,0.14)",
                }}
              />
            </div>
            <div style={{ height: 5, borderRadius: 99, background: "rgba(255,255,255,0.15)" }}>
              <div style={{ width: "34%", height: "100%", borderRadius: 99, background: "#e6c249" }} />
            </div>
          </div>
          <div
            style={{
              flex: 1,
              padding: "24px 22px",
              borderLeft: "1px solid rgba(255,255,255,0.07)",
              display: "flex",
              flexDirection: "column",
              gap: 13,
            }}
          >
            <div style={{ fontFamily: FONTS.ui, fontSize: 15, color: "#fff", fontWeight: 600 }}>{copy.title}</div>
            <div style={{ fontFamily: FONTS.ui, fontSize: 12.5, color: "rgba(255,255,255,0.5)" }}>
              {copy.subtitle ?? ""}
            </div>
            {tracks.slice(0, 4).map((t, i) => (
              <div
                key={t}
                style={{
                  display: "flex",
                  gap: 12,
                  alignItems: "center",
                  fontFamily: FONTS.ui,
                  fontSize: 12.5,
                  color: i === 0 ? "#e6c249" : "rgba(255,255,255,0.66)",
                }}
              >
                <span style={{ width: 14, opacity: 0.6 }}>{i === 0 ? "▮" : i + 1}</span>
                <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{t}</span>
                <span style={{ marginLeft: "auto", opacity: 0.45 }}>3:{20 + i * 7}</span>
              </div>
            ))}
          </div>
        </div>
      </WinWindow>
      <Taskbar />
    </AbsoluteFill>
  );
};

/* 3. a browser start page */
const SearchBeat: React.FC<{ copy: NonNullable<DesktopCopy["search"]> }> = ({ copy }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(frame, fps, 0, { damping: 18 });
  const word = copy.wordmark ?? "Google";
  const palette = ["#4285f4", "#ea4335", "#fbbc05", "#4285f4", "#34a853", "#ea4335"];
  return (
    <AbsoluteFill style={{ background: "#090c12" }}>
      <Wallpaper dim={0.55} />
      <ChromeFrame
        width={880}
        height={640}
        left={100}
        top={180}
        tabTitle={word}
        url={`${word.toLowerCase()}.com`}
        scale={0.97 + s * 0.03}
        style={{ opacity: s }}
      >
        <div
          style={{
            height: "100%",
            background: "#0b0e14",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 34,
          }}
        >
          <div
            style={{
              display: "flex",
              fontFamily: FONTS.ui,
              fontWeight: 500,
              fontSize: 92,
              letterSpacing: "-0.04em",
            }}
          >
            {word.split("").map((ch, i) => (
              <span key={i} style={{ color: palette[i % palette.length] }}>
                {ch}
              </span>
            ))}
          </div>
          <div
            style={{
              width: 560,
              height: 60,
              borderRadius: 999,
              border: "1px solid rgba(255,255,255,0.16)",
              background: "rgba(255,255,255,0.04)",
              display: "flex",
              alignItems: "center",
              padding: "0 22px",
              gap: 14,
              fontFamily: FONTS.ui,
              fontSize: 17,
              color: "rgba(255,255,255,0.92)",
            }}
          >
            <span style={{ fontSize: 18, opacity: 0.7 }}>⌕</span>
            <span style={{ flex: 1 }}>
              {copy.placeholder ?? ""}
              <span
                style={{
                  display: "inline-block",
                  width: 1.5,
                  height: 20,
                  background: "#fff",
                  marginLeft: 2,
                  verticalAlign: "-4px",
                }}
              />
            </span>
            <span style={{ fontSize: 18, opacity: 0.55 }}>🎙</span>
          </div>
          <div style={{ fontFamily: FONTS.ui, fontSize: 13, color: "rgba(255,255,255,0.5)" }}>
            {copy.note ?? "Search the archive"}
          </div>
        </div>
      </ChromeFrame>
    </AbsoluteFill>
  );
};

/* 4. typing in the omnibox */
const TypingBeat: React.FC<{ copy: NonNullable<DesktopCopy["typed"]>; dur: number }> = ({ copy, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const total = copy.query.length;
  const typed = Math.min(total, Math.floor(interpolate(frame, [4, Math.max(10, dur * 0.62)], [0, total], clamp)));
  const s = pop(frame, fps, 0, { damping: 18 });
  const rows = copy.suggestions?.length
    ? copy.suggestions
    : [`${copy.query} — search`, `${copy.query} archive`, `${copy.query} explained`, `${copy.query} transcript`];
  return (
    <AbsoluteFill style={{ background: "#090b10" }}>
      <Wallpaper dim={0.62} />
      <ChromeFrame
        width={900}
        height={620}
        left={90}
        top={210}
        tabTitle="New Tab"
        url="search"
        scale={0.97 + s * 0.03}
        style={{ opacity: s }}
      >
        <div
          style={{
            height: "100%",
            background: "#0a0d13",
            padding: "70px 54px",
            display: "flex",
            flexDirection: "column",
            gap: 26,
          }}
        >
          <div
            style={{
              height: 74,
              borderRadius: 18,
              border: "1px solid rgba(255,255,255,0.14)",
              background: "rgba(255,255,255,0.045)",
              display: "flex",
              alignItems: "center",
              gap: 18,
              padding: "0 26px",
              fontFamily: FONTS.ui,
              fontSize: 25,
              color: "#e9edf5",
            }}
          >
            <span style={{ fontSize: 26, color: "rgba(255,255,255,0.5)" }}>+</span>
            <span style={{ flex: 1, letterSpacing: "-0.01em" }}>
              {copy.query.slice(0, typed)}
              <span
                style={{
                  display: "inline-block",
                  width: 2,
                  height: 28,
                  background: "#7aa7ff",
                  marginLeft: 2,
                  verticalAlign: "-5px",
                }}
              />
            </span>
            <span style={{ fontSize: 20, opacity: 0.5 }}>✦</span>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
            {rows.slice(0, 4).map((row, i) => (
              <div
                key={row}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 16,
                  padding: "15px 22px",
                  borderRadius: 12,
                  background: i === 0 ? "rgba(255,255,255,0.07)" : "transparent",
                  fontFamily: FONTS.ui,
                  fontSize: 17,
                  color: i === 0 ? "#eef2fa" : "rgba(255,255,255,0.55)",
                  opacity: Math.min(1, Math.max(0, (frame - 12 - i * 3) / 8)),
                }}
              >
                <span style={{ opacity: 0.45, fontSize: 15 }}>{i === 0 ? "⌕" : "↗"}</span>
                {row}
              </div>
            ))}
          </div>
        </div>
      </ChromeFrame>
    </AbsoluteFill>
  );
};

/* 5. file explorer + the toast */
const ExplorerBeat: React.FC<{ copy: NonNullable<DesktopCopy["explorer"]> }> = ({ copy }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(frame, fps, 0);
  const toast = pop(frame, fps, 20, { damping: 16 });
  return (
    <AbsoluteFill>
      <Wallpaper dim={0.3} scale={1.05} />
      <WinWindow
        title={copy.title ?? "Quick access"}
        width={820}
        height={560}
        left={130}
        top={220}
        scale={0.96 + s * 0.04}
        style={{ opacity: s }}
      >
        <Explorer width={820} height={520} />
        {copy.toast ? (
          <div
            style={{
              position: "absolute",
              inset: 0,
              opacity: toast,
              transform: `translateY(${(1 - toast) * 18}px)`,
              zIndex: 5,
            }}
          >
            <Toast>{copy.toast}</Toast>
          </div>
        ) : null}
      </WinWindow>
      <Taskbar />
    </AbsoluteFill>
  );
};

/* 6. media player */
const PlayerBeat: React.FC<{ copy: NonNullable<DesktopCopy["player"]> }> = ({ copy }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(frame, fps, 0);
  return (
    <AbsoluteFill>
      <Wallpaper dim={0.45} scale={1.02} />
      <WinWindow
        title={`${copy.title} — media player`}
        width={760}
        height={500}
        left={160}
        top={250}
        scale={0.96 + s * 0.04}
        style={{ opacity: s }}
      >
        <MediaPlayer title={copy.title} />
      </WinWindow>
      <Taskbar />
    </AbsoluteFill>
  );
};

/* 7. code editor, typing the narration's keywords as syntax */
const CodeBeat: React.FC<{ copy: NonNullable<DesktopCopy["code"]>; dur: number }> = ({ copy, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(frame, fps, 0);
  const chars = copy.lines.join("").length;
  const typed = Math.floor(interpolate(frame, [2, Math.max(16, dur * 0.8)], [0, chars], clamp));
  return (
    <AbsoluteFill>
      <Wallpaper dim={0.6} />
      <WinWindow
        title={`${copy.file ?? "notes.ts"} — editor`}
        width={900}
        height={600}
        left={90}
        top={200}
        scale={0.96 + s * 0.04}
        style={{ opacity: s }}
      >
        <CodeEditor width={900} height={560} lines={copy.lines} typed={typed} />
      </WinWindow>
    </AbsoluteFill>
  );
};

/* 8. a floating result card + the big label */
const CardBeat: React.FC<{ copy: NonNullable<DesktopCopy["card"]> }> = ({ copy }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const card = pop(frame, fps, 0, { damping: 15 });
  const label = pop(frame, fps, 7, { damping: 16 });
  return (
    <AbsoluteFill>
      <Wallpaper dim={0.45} scale={1.04} x={-10} />
      <div
        style={{
          position: "absolute",
          left: 120,
          top: 300,
          width: 430,
          padding: 24,
          borderRadius: 16,
          background: "rgba(18,22,30,0.9)",
          border: "1px solid rgba(255,255,255,0.1)",
          boxShadow: "0 40px 80px rgba(0,0,0,0.55)",
          transform: `translateX(${(1 - card) * 140}px)`,
          opacity: card,
          display: "flex",
          gap: 20,
          alignItems: "center",
        }}
      >
        <div
          style={{
            width: 108,
            height: 108,
            borderRadius: 8,
            background: "linear-gradient(150deg,#8a6a1f,#c9a227 45%,#4b3a10)",
            position: "relative",
            flex: "0 0 auto",
          }}
        >
          <div style={{ position: "absolute", inset: 12, border: "1px solid rgba(255,255,255,0.35)" }} />
        </div>
        <div style={{ fontFamily: FONTS.ui, color: "#fff", minWidth: 0 }}>
          <div style={{ fontSize: 17, fontWeight: 600 }}>{copy.title}</div>
          {copy.subtitle ? (
            <div style={{ fontSize: 12.5, color: "rgba(255,255,255,0.5)", marginTop: 6 }}>{copy.subtitle}</div>
          ) : null}
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          right: 84,
          top: 120,
          maxWidth: 520,
          textAlign: "right",
          fontFamily: FONTS.display,
          fontWeight: 700,
          fontSize: copy.label.length > 12 ? 76 : 104,
          letterSpacing: "-0.04em",
          color: "#eef3e6",
          opacity: label,
          transform: `translateX(${(1 - label) * 90}px)`,
        }}
      >
        {copy.label}
      </div>
      <Taskbar />
    </AbsoluteFill>
  );
};

/**
 * The opener is one beat made of hard-cut steps. Which steps exist is decided
 * by which copy fields the plan supplies; their share of the beat follows
 * `WEIGHTS` so pacing stays consistent between scripts.
 */
const WEIGHTS = {
  desktop: 0.12,
  music: 0.14,
  search: 0.14,
  typed: 0.28,
  explorer: 0.34,
  player: 0.19,
  code: 0.3,
  card: 0.1,
} as const;

export const DesktopScene: React.FC<{ copy: DesktopCopy }> = ({ copy }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const drift = interpolate(frame, [0, durationInFrames], [0, -MOTION.driftPx], clamp);

  const steps: { key: keyof typeof WEIGHTS; node: React.ReactNode }[] = [
    { key: "desktop", node: <DesktopBeat copy={copy} /> },
  ];
  if (copy.music) steps.push({ key: "music", node: <MusicBeat copy={copy.music} /> });
  if (copy.search) steps.push({ key: "search", node: <SearchBeat copy={copy.search} /> });
  if (copy.typed) steps.push({ key: "typed", node: <TypingBeat copy={copy.typed} dur={0} /> });
  if (copy.explorer) steps.push({ key: "explorer", node: <ExplorerBeat copy={copy.explorer} /> });
  if (copy.player) steps.push({ key: "player", node: <PlayerBeat copy={copy.player} /> });
  if (copy.code) steps.push({ key: "code", node: <CodeBeat copy={copy.code} dur={0} /> });
  if (copy.card) steps.push({ key: "card", node: <CardBeat copy={copy.card} /> });

  // a step shorter than its spring is a step you never see: shed the least
  // important ones until every remaining step has room to land
  const MIN_STEP = 30;
  const DROPPABLE: (keyof typeof WEIGHTS)[] = ["search", "player", "code", "explorer", "music"];
  let kept = steps;
  while (kept.length > 1 && durationInFrames < kept.length * MIN_STEP) {
    const victim = DROPPABLE.find((k) => kept.some((s) => s.key === k));
    if (!victim) break;
    kept = kept.filter((s) => s.key !== victim);
  }

  const weightSum = kept.reduce((n, s) => n + WEIGHTS[s.key], 0);
  let from = 0;
  const placed = kept.map((s, i) => {
    const last = i === kept.length - 1;
    const raw = Math.round((durationInFrames * WEIGHTS[s.key]) / weightSum);
    const frames = last ? durationInFrames - from : Math.max(MOTION.minStepFrames, raw);
    const at = from;
    from += frames;
    return { ...s, from: at, frames };
  });

  return (
    <AbsoluteFill style={{ backgroundColor: C.desktopDeep }}>
      <AbsoluteFill style={{ transform: `translateX(${drift}px) scale(1.02)` }}>
        {placed.map((s) => (
          <Sequence key={s.key} from={s.from} durationInFrames={s.frames} name={s.key}>
            {s.key === "typed" ? <TypingBeat copy={copy.typed!} dur={s.frames} /> : null}
            {s.key === "code" ? <CodeBeat copy={copy.code!} dur={s.frames} /> : null}
            {s.key !== "typed" && s.key !== "code" ? s.node : null}
          </Sequence>
        ))}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
