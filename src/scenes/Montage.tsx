import React from "react";
import { AbsoluteFill, Sequence, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { ASSETS } from "../assets";
import { MapCanvas, PALETTES } from "../components/MapCanvas";
import { PhotoBadge } from "../components/Photo";
import { RingType } from "../components/Type";
import { Vignette } from "../components/ui";
import { MontageCopy, MontagePartKind } from "../plan";
import { pop } from "../lib/anim";
import { C, clamp } from "../theme";
import { Newspaper, TikTokProfile, ZinePage } from "./print";
import { QuoteScene } from "./Quote";

/* ring → zine → social → paper, the same order as the reference montage */
const PART_WEIGHTS: Record<MontagePartKind, number> = {
  ring: 0.16,
  quote: 0.19,
  social: 0.2,
  paper: 0.45,
};

const RingPart: React.FC<{ copy: MontageCopy; frames: number }> = ({ copy, frames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const d = Math.max(12, frames);
  const scale = interpolate(frame, [0, d], [1.06, 1.18], clamp);
  const badge = pop(frame, fps, 0, { damping: 16 });
  const progress = interpolate(frame, [2, d * 0.85], [0.28, 1], clamp);
  const rotate = interpolate(frame, [0, d], [12, -6], clamp);
  return (
    <AbsoluteFill style={{ backgroundColor: PALETTES.mint.base }}>
      <MapCanvas palette={PALETTES.mint} seed={77} scale={scale} />
      <RingType
        text={copy.ring}
        cx={540}
        cy={510}
        radius={238}
        size={copy.ring.length > 22 ? 52 : 64}
        color="#0f1712"
        weight={700}
        tracking={0.07}
        startAngle={-56}
        progress={progress}
        rotate={rotate}
      />
      <PhotoBadge
        src={ASSETS[copy.photo ?? "monument"]}
        size={268}
        x={540}
        y={510}
        ring="#ffffff"
        ringWidth={9}
        scale={badge}
        rotate={-4}
        pin
        pinColor="#3b2bd6"
      />
    </AbsoluteFill>
  );
};

const ZinePart: React.FC<{ copy: MontageCopy; frames: number }> = ({ copy, frames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(frame, fps, 0, { damping: 16 });
  const scale = interpolate(frame, [0, Math.max(12, frames)], [0.96, 1.04], clamp);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(80% 80% at 50% 40%, #24321f, #0d130c 75%)" }}>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <div style={{ transform: `translateY(${(1 - s) * 60}px)`, opacity: s }}>
          <ZinePage paper={copy.paper} width={920} rotate={-2} scale={scale} />
        </div>
      </AbsoluteFill>
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

const SocialPart: React.FC<{ copy: MontageCopy; frames: number }> = ({ copy, frames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(frame, fps, 0, { damping: 16, mass: 0.8 });
  const scroll = interpolate(frame, [10, Math.max(20, frames)], [0, -34], clamp);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(70% 70% at 50% 30%, #1b1b20, #08080a 70%)" }}>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <div style={{ transform: `translateY(${(1 - s) * 120 + scroll}px)`, opacity: s }}>
          <TikTokProfile width={640} handle={copy.handle} />
        </div>
      </AbsoluteFill>
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

const PaperPart: React.FC<{ copy: MontageCopy; frames: number }> = ({ copy, frames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const d = Math.max(12, frames);
  const s = pop(frame, fps, 0, { damping: 18 });
  const drift = interpolate(frame, [0, d], [0, -26], clamp);
  const zoom = interpolate(frame, [0, d], [1, 0.96], clamp);
  const exposure = interpolate(frame, [d - Math.min(22, d * 0.2), d], [1, 0], clamp);

  return (
    <AbsoluteFill
      style={{ background: "radial-gradient(70% 60% at 42% 20%, #6a4a2c 0%, #3a2617 35%, #1c120b 70%, #0a0705 100%)" }}
    >
      <AbsoluteFill
        style={{
          backgroundImage:
            "repeating-linear-gradient(93deg, rgba(0,0,0,0.30) 0 2px, rgba(255,255,255,0.035) 2px 5px, rgba(0,0,0,0) 5px 17px)",
          opacity: 0.55,
        }}
      />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <div style={{ transform: `translateX(${drift}px)`, opacity: s }}>
          <Newspaper paper={copy.paper!} width={860} rotate={-4} scale={zoom * (0.94 + s * 0.06)} />
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "#000", opacity: 1 - exposure }} />
    </AbsoluteFill>
  );
};

/**
 * Scene 6: the closing run. `parts` picks which sections play and `split`
 * gives their seconds; otherwise the fixed weights above are used.
 */
export const MontageScene: React.FC<{ copy: MontageCopy }> = ({ copy }) => {
  const { durationInFrames } = useVideoConfig();

  const available: Record<MontagePartKind, boolean> = {
    ring: true,
    quote: !!copy.quote?.length,
    social: !!copy.handle,
    paper: !!copy.paper,
  };
  const parts = (copy.parts ?? (["ring", "quote", "social", "paper"] as MontagePartKind[])).filter(
    (p) => available[p],
  );
  if (parts.length === 0) parts.push("ring");

  const weightSum = parts.reduce((n, p) => n + PART_WEIGHTS[p], 0);
  let from = 0;
  const placed = parts.map((p, i) => {
    const last = i === parts.length - 1;
    const raw = copy.split?.[i] ? Math.round(copy.split[i] * 24) : Math.round((durationInFrames * PART_WEIGHTS[p]) / weightSum);
    const frames = last ? durationInFrames - from : Math.max(18, raw);
    const at = from;
    from += frames;
    return { part: p, from: at, frames };
  });

  return (
    <AbsoluteFill style={{ backgroundColor: C.darkGround }}>
      {placed.map(({ part, from: at, frames }) => (
        <Sequence key={part} from={at} durationInFrames={frames} name={part}>
          {part === "ring" ? <RingPart copy={copy} frames={frames} /> : null}
          {part === "quote" ? (
            <QuoteScene copy={{ lines: copy.quote!, attribution: copy.attribution, progress: true }} />
          ) : null}
          {part === "social" ? <SocialPart copy={copy} frames={frames} /> : null}
          {part === "paper" ? <PaperPart copy={copy} frames={frames} /> : null}
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
