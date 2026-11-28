import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile } from "remotion";
import { Plan, Beat, beatStart, totalFrames } from "./plan";
import { DesktopScene } from "./scenes/Desktop";
import { RingScene } from "./scenes/Ring";
import { MapScene } from "./scenes/Map";
import { CardsScene } from "./scenes/Cards";
import { ZoomScene } from "./scenes/Zoom";
import { MontageScene } from "./scenes/Montage";
import { QuoteScene } from "./scenes/Quote";

/** Maps one plan beat onto the one scene component that renders its grammar. */
export const BeatView: React.FC<{ beat: Beat }> = ({ beat }) => {
  switch (beat.kind) {
    case "desktop":
      return <DesktopScene copy={beat.copy} />;
    case "ring":
      return <RingScene copy={beat.copy} />;
    case "map":
      return <MapScene copy={beat.copy} />;
    case "cards":
      return <CardsScene copy={beat.copy} />;
    case "zoom":
      return <ZoomScene copy={beat.copy} />;
    case "montage":
      return <MontageScene copy={beat.copy} />;
    case "quote":
      return <QuoteScene copy={beat.copy} />;
  }
};

/**
 * The film: a flat sequence of beats on hard cuts. Timing lives entirely in
 * `plan.beats[].frames`, so re-timing the voiceover never touches the art.
 */
export const Doc: React.FC<{ plan: Plan }> = ({ plan }) => {
  const planFrames = totalFrames(plan);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      {plan.beats.map((beat, i) => (
        <Sequence
          key={beat.id}
          from={beatStart(plan, i)}
          durationInFrames={beat.frames}
          name={`${String(i + 1).padStart(2, "0")} · ${beat.kind}`}
        >
          <BeatView beat={beat} />
        </Sequence>
      ))}

      {plan.audio?.map((cue, i) => (
        <Sequence
          key={`${cue.src}-${i}`}
          from={cue.startFrame}
          durationInFrames={cue.frames ?? Math.max(1, planFrames - cue.startFrame)}
          name={`vo · ${cue.beat ?? i + 1}`}
        >
          <Audio src={staticFile(cue.src)} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
