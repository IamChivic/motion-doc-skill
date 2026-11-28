import React from "react";
import { AbsoluteFill, Composition } from "remotion";
import { Doc, BeatView } from "./Doc";
import { Beat, loadPlan, totalFrames } from "./plan";
import { FPS, HEIGHT, WIDTH } from "./theme";

const plan = loadPlan();
const fps = plan.meta.fps ?? FPS;
const width = plan.meta.width ?? WIDTH;
const height = plan.meta.height ?? HEIGHT;

/** One beat alone, for art direction: npx remotion still src/index.ts Beat-b03 */
const BeatStage: React.FC<{ beat: Beat }> = ({ beat }) => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <BeatView beat={beat} />
  </AbsoluteFill>
);

export const Root: React.FC = () => (
  <>
    <Composition
      id="Doc"
      component={Doc}
      durationInFrames={totalFrames(plan)}
      fps={fps}
      width={width}
      height={height}
      defaultProps={{ plan }}
    />
    {plan.beats.map((beat) => (
      <Composition
        key={beat.id}
        id={`Beat-${beat.id}`}
        component={BeatStage}
        durationInFrames={beat.frames}
        fps={fps}
        width={width}
        height={height}
        defaultProps={{ beat }}
      />
    ))}
  </>
);
