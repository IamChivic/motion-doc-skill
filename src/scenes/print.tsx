import React from "react";
import { Img } from "remotion";
import { ASSETS } from "../assets";
import { HandleCopy, PaperCopy } from "../plan";
import { FONTS } from "../theme";

const PAPER = "#efeee4";
const INK = "#14130f";

const ColumnText: React.FC<{ text: string; size?: number; lines?: number }> = ({ text, size = 11.5, lines }) => (
  <div
    style={{
      fontFamily: FONTS.serif,
      fontSize: size,
      lineHeight: 1.5,
      color: INK,
      textAlign: "justify",
      hyphens: "auto",
      overflow: "hidden",
      maxHeight: lines ? lines * size * 1.5 : undefined,
    }}
  >
    {text}
  </div>
);

/** Broadsheet front page — the closing beat of the montage. */
export const Newspaper: React.FC<{
  paper: PaperCopy;
  width: number;
  rotate?: number;
  scale?: number;
  flat?: boolean;
}> = ({ paper, width, rotate = 0, scale = 1, flat }) => {
  const pad = width * 0.055;
  const col = paper.columns;
  const headlineSize = paper.headline.length > 26 ? width * 0.072 : width * 0.088;
  return (
    <div
      style={{
        width,
        background: PAPER,
        padding: `${pad * 0.7}px ${pad}px ${pad}px`,
        transform: `rotate(${rotate}deg) scale(${scale})`,
        boxShadow: flat ? "none" : "0 60px 120px rgba(0,0,0,0.65), 0 2px 0 rgba(255,255,255,0.4) inset",
        position: "relative",
        color: INK,
        backgroundImage:
          "repeating-linear-gradient(0deg, rgba(20,19,15,0.028) 0 1px, rgba(0,0,0,0) 1px 3px), repeating-linear-gradient(90deg, rgba(20,19,15,0.02) 0 1px, rgba(0,0,0,0) 1px 4px)",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          fontSize: width * 0.0145,
          fontFamily: FONTS.ui,
          letterSpacing: "0.1em",
          textTransform: "uppercase",
          color: "#4a4740",
        }}
      >
        <span>{paper.volume ?? ""}</span>
        <span>{paper.date ?? ""}</span>
        <span>{paper.issue ?? ""}</span>
      </div>

      <div style={{ borderTop: `2px solid ${INK}`, borderBottom: `1px solid ${INK}`, marginTop: 8, padding: "6px 0" }}>
        <div
          style={{
            fontFamily: FONTS.serif,
            fontWeight: 900,
            fontSize: width * 0.082,
            lineHeight: 1,
            textAlign: "center",
            letterSpacing: "-0.02em",
          }}
        >
          {paper.masthead}
        </div>
      </div>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          fontSize: width * 0.0135,
          fontFamily: FONTS.ui,
          letterSpacing: "0.14em",
          marginTop: 6,
          textTransform: "uppercase",
          color: "#3d3a34",
        }}
      >
        <span>{paper.kicker ?? ""}</span>
        <span>{paper.credit ?? "THE WEEKEND EDITION"}</span>
      </div>

      <div style={{ borderTop: `1px solid ${INK}`, margin: "10px 0 14px" }} />

      <div
        style={{
          fontFamily: FONTS.serif,
          fontWeight: 900,
          fontSize: headlineSize,
          lineHeight: 0.94,
          letterSpacing: "-0.025em",
        }}
      >
        {paper.headline}
      </div>

      {paper.deck ? (
        <div style={{ fontFamily: FONTS.serif, fontStyle: "italic", fontSize: width * 0.0225, marginTop: 10, color: "#3a372f" }}>
          {paper.deck}
        </div>
      ) : null}

      <div style={{ borderTop: `1px solid ${INK}`, margin: "12px 0 6px" }} />
      <div
        style={{
          fontFamily: FONTS.ui,
          fontSize: width * 0.0125,
          letterSpacing: "0.1em",
          textTransform: "uppercase",
          color: "#4a4740",
        }}
      >
        {paper.byline ?? ""}
      </div>

      <div style={{ display: "flex", gap: width * 0.028, marginTop: 12 }}>
        <div style={{ flex: 1 }}>
          <ColumnText text={col[0] ?? ""} size={width * 0.0135} />
          {col[2] ? (
            <>
              <div style={{ height: width * 0.02 }} />
              <ColumnText text={col[2]} size={width * 0.0135} lines={11} />
            </>
          ) : null}
        </div>

        <div style={{ flex: 1.15 }}>
          <div style={{ border: `1px solid ${INK}`, padding: 5 }}>
            <Img
              src={ASSETS.waterfall}
              style={{ width: "100%", height: width * 0.3, objectFit: "cover", display: "block" }}
            />
          </div>
          {paper.caption ? (
            <div
              style={{
                fontFamily: FONTS.serif,
                fontStyle: "italic",
                fontSize: width * 0.013,
                marginTop: 6,
                lineHeight: 1.3,
              }}
            >
              {paper.caption}
            </div>
          ) : null}
          <div style={{ height: width * 0.024 }} />
          <ColumnText text={col[1] ?? ""} size={width * 0.0135} lines={13} />
        </div>
      </div>

      <div
        style={{
          borderTop: `1px solid ${INK}`,
          marginTop: 14,
          paddingTop: 6,
          fontFamily: FONTS.ui,
          fontSize: width * 0.0115,
          letterSpacing: "0.12em",
          textTransform: "uppercase",
          color: "#55524a",
          display: "flex",
          justifyContent: "space-between",
        }}
      >
        <span>{paper.kicker ?? ""}</span>
        <span>PAGE 07</span>
      </div>
    </div>
  );
};

/** The printed zine spread that opens the montage. */
export const ZinePage: React.FC<{
  paper?: PaperCopy;
  width: number;
  rotate?: number;
  scale?: number;
}> = ({ paper, width, rotate = 0, scale = 1 }) => {
  const body = paper?.columns ?? [];
  return (
    <div
      style={{
        width,
        background: PAPER,
        padding: width * 0.06,
        transform: `rotate(${rotate}deg) scale(${scale})`,
        boxShadow: "0 50px 100px rgba(10,16,10,0.45)",
        color: INK,
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          fontFamily: FONTS.ui,
          fontSize: width * 0.014,
          letterSpacing: "0.14em",
          textTransform: "uppercase",
          color: "#4a4740",
        }}
      >
        <span>{paper?.volume ?? ""}</span>
        <span>{paper?.issue ?? ""}</span>
      </div>
      <div style={{ display: "flex", gap: width * 0.05, marginTop: width * 0.04 }}>
        <div style={{ flex: 1.2 }}>
          <div
            style={{
              background: "#1f5c3a",
              color: "#eaf7d8",
              borderRadius: 10,
              padding: `${width * 0.035}px ${width * 0.03}px`,
              fontFamily: FONTS.serif,
              fontWeight: 900,
              fontSize: paper && paper.headline.length > 22 ? width * 0.05 : width * 0.058,
              lineHeight: 0.98,
              letterSpacing: "-0.02em",
            }}
          >
            {paper?.headline ?? ""}
          </div>
          <div style={{ display: "flex", gap: width * 0.02, marginTop: width * 0.035, alignItems: "center" }}>
            <div
              style={{
                width: width * 0.17,
                height: width * 0.17,
                borderRadius: "50%",
                overflow: "hidden",
                border: `5px solid ${INK}`,
                flex: "0 0 auto",
              }}
            >
              <Img src={ASSETS.monument} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </div>
            <div style={{ fontFamily: FONTS.serif, fontSize: width * 0.019, lineHeight: 1.3 }}>
              {paper?.deck ?? ""}
            </div>
          </div>
        </div>
        <div style={{ flex: 0.85 }}>
          <ColumnText text={body[2] ?? ""} size={width * 0.016} />
          <div style={{ height: width * 0.02 }} />
          <ColumnText text={body[0] ?? ""} size={width * 0.016} lines={9} />
        </div>
      </div>
    </div>
  );
};

/** Mobile profile screen for the closing social beat. */
export const TikTokProfile: React.FC<{ width: number; handle?: HandleCopy }> = ({ width, handle }) => {
  const h = handle ?? { name: "", handle: "" };
  const thumbs = [ASSETS.portrait, ASSETS.monument, ASSETS.waterfall];
  const stats = [
    { n: h.stats?.following ?? "—", l: "Following" },
    { n: h.stats?.followers ?? "—", l: "Followers" },
    { n: h.stats?.likes ?? "—", l: "Likes" },
  ];
  return (
    <div
      style={{
        width,
        borderRadius: 26,
        overflow: "hidden",
        background: "#121214",
        border: "1px solid rgba(255,255,255,0.1)",
        boxShadow: "0 40px 90px rgba(0,0,0,0.6)",
        fontFamily: FONTS.ui,
        color: "#fff",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "16px 18px",
          borderBottom: "1px solid rgba(255,255,255,0.07)",
        }}
      >
        <span style={{ fontSize: 18, opacity: 0.8 }}>←</span>
        <span style={{ fontSize: 14.5, fontWeight: 600 }}>{h.name}</span>
        <span style={{ fontSize: 16, opacity: 0.8 }}>⋯</span>
      </div>

      <div style={{ padding: "22px 24px 14px", display: "flex", justifyContent: "center" }}>
        <div
          style={{
            width: 116,
            height: 116,
            borderRadius: "50%",
            overflow: "hidden",
            border: "1px solid rgba(255,255,255,0.18)",
          }}
        >
          <Img src={ASSETS.portrait} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </div>
      </div>

      <div style={{ textAlign: "center", fontSize: 20, fontWeight: 700 }}>{h.name}</div>
      <div style={{ textAlign: "center", fontSize: 13, color: "rgba(255,255,255,0.6)", marginTop: 4 }}>
        @{h.handle}
        {h.post ? ` · ${h.post}` : ""}
      </div>

      <div style={{ display: "flex", justifyContent: "center", gap: 34, marginTop: 18 }}>
        {stats.map((s) => (
          <div key={s.l} style={{ textAlign: "center" }}>
            <div style={{ fontSize: 18, fontWeight: 700 }}>{s.n}</div>
            <div style={{ fontSize: 11.5, color: "rgba(255,255,255,0.55)" }}>{s.l}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "flex", gap: 10, padding: "18px 24px 0" }}>
        <div
          style={{
            flex: 1,
            height: 40,
            borderRadius: 6,
            background: "#fe2c55",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 14,
            fontWeight: 600,
          }}
        >
          Follow
        </div>
        <div
          style={{
            width: 120,
            height: 40,
            borderRadius: 6,
            background: "rgba(255,255,255,0.12)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 14,
          }}
        >
          Message
        </div>
      </div>

      {h.bio ? (
        <div style={{ padding: "16px 24px 0", fontSize: 13.5, lineHeight: 1.4, color: "rgba(255,255,255,0.86)" }}>
          {h.bio}
        </div>
      ) : null}

      {h.sound ? (
        <div
          style={{
            padding: "12px 24px 0",
            display: "flex",
            alignItems: "center",
            gap: 8,
            fontSize: 12.5,
            color: "rgba(255,255,255,0.7)",
          }}
        >
          <span>♫</span>
          {h.sound}
        </div>
      ) : null}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 2, marginTop: 16 }}>
        {thumbs.map((src, i) => (
          <div key={i} style={{ position: "relative", aspectRatio: "9 / 12", overflow: "hidden" }}>
            <Img src={src} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            <div
              style={{
                position: "absolute",
                left: 6,
                bottom: 5,
                fontSize: 11,
                color: "#fff",
                textShadow: "0 1px 3px rgba(0,0,0,0.8)",
              }}
            >
              ▶ {(128.4 + i * 41.2).toFixed(1)}K
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: "flex", justifyContent: "center", gap: 6, padding: "12px 0 18px", fontSize: 12, color: "rgba(255,255,255,0.5)" }}>
        ♡ 2 reposted
      </div>
    </div>
  );
};
