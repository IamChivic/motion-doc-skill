import React, { useMemo } from "react";
import { AbsoluteFill } from "remotion";
import { range, walk } from "../lib/anim";

export type MapPalette = {
  base: string;
  baseAlt: string;
  road: string;
  roadMinor: string;
  water: string;
  park: string;
  label: string;
  labelHalo: string;
};

export const MINT: MapPalette = {
  base: "#d7f7e2",
  baseAlt: "#c9eed7",
  road: "#ffffff",
  roadMinor: "rgba(255,255,255,0.78)",
  water: "#9fe3f2",
  park: "#c2efd3",
  label: "#2f3a3f",
  labelHalo: "rgba(215,247,226,0.9)",
};

export const PLUM: MapPalette = {
  base: "#2b0f2e",
  baseAlt: "#38143a",
  road: "#8a3f74",
  roadMinor: "rgba(178,96,148,0.55)",
  water: "#3d1639",
  park: "#34122f",
  label: "#e7c9dd",
  labelHalo: "rgba(43,15,46,0.85)",
};

export const CHARTREUSE: MapPalette = {
  base: "#dcedbc",
  baseAlt: "#cfe4a8",
  road: "#ffffff",
  roadMinor: "rgba(255,255,255,0.72)",
  water: "#a5d8cd",
  park: "#c4da9d",
  label: "#3c4430",
  labelHalo: "rgba(220,237,188,0.9)",
};

type Props = {
  palette: MapPalette;
  seed?: number;
  /** CSS transform of the map plane. */
  scale?: number;
  x?: number;
  y?: number;
  rotate?: number;
  labels?: string[];
  /** Extra SVG content drawn on the same plane (routes, pins). */
  children?: React.ReactNode;
  opacity?: number;
};

const W = 1080;

/** Jittered street mesh + water + parks, drawn as vectors. */
const buildMesh = (seed: number) => {
  const rnd = walk(seed);
  const cols = 9;
  const rows = 9;
  const step = W / (cols - 1);
  const nodes: { x: number; y: number }[][] = range(rows).map((r) =>
    range(cols).map((c) => ({
      x: c * step + (rnd() - 0.5) * step * 0.5,
      y: r * step + (rnd() - 0.5) * step * 0.5,
    })),
  );

  const minor: string[] = [];
  const major: string[] = [];

  const curve = (a: { x: number; y: number }, b: { x: number; y: number }) => {
    const mx = (a.x + b.x) / 2 + (rnd() - 0.5) * 40;
    const my = (a.y + b.y) / 2 + (rnd() - 0.5) * 40;
    return `M ${a.x.toFixed(1)} ${a.y.toFixed(1)} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
  };

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (c < cols - 1 && rnd() > 0.18) minor.push(curve(nodes[r][c], nodes[r][c + 1]));
      if (r < rows - 1 && rnd() > 0.22) minor.push(curve(nodes[r][c], nodes[r + 1][c]));
    }
  }

  // a few long arterials crossing the frame
  const arterials = [
    [0, 6, 8, 1],
    [1, 0, 7, 8],
    [0, 3, 8, 5],
    [2, 8, 6, 0],
  ];
  for (const [r1, c1, r2, c2] of arterials) {
    const a = { x: nodes[r1][c1].x - 90, y: nodes[r1][c1].y - 90 };
    const b = { x: nodes[r2][c2].x + 90, y: nodes[r2][c2].y + 90 };
    major.push(curve(a, b));
  }

  const blob = (cx: number, cy: number, rad: number, wobble = 0.16) => {
    const pts = range(9).map((i) => {
      const a = (i / 9) * Math.PI * 2;
      const r = rad * (1 - wobble / 2 + rnd() * wobble);
      return [cx + Math.cos(a) * r, cy + Math.sin(a) * r] as const;
    });
    return (
      `M ${pts[0][0].toFixed(0)} ${pts[0][1].toFixed(0)} ` +
      pts
        .slice(1)
        .map(([x, y], i) => {
          const [px, py] = pts[i];
          const mx = (px + x) / 2 + (rnd() - 0.5) * rad * 0.28;
          const my = (py + y) / 2 + (rnd() - 0.5) * rad * 0.28;
          return `Q ${mx.toFixed(0)} ${my.toFixed(0)} ${x.toFixed(0)} ${y.toFixed(0)}`;
        })
        .join(" ") +
      " Z"
    );
  };

  const water = [blob(-60, 250, 250), blob(1120, 780, 320), blob(420, 1150, 190)];
  const parks = [blob(880, 160, 190), blob(180, 860, 230), blob(640, 120, 120)];

  return { minor, major, water, parks };
};

export const MapCanvas: React.FC<Props> = ({
  palette,
  seed = 7,
  scale = 1,
  x = 0,
  y = 0,
  rotate = 0,
  labels = [],
  children,
  opacity = 1,
}) => {
  const mesh = useMemo(() => buildMesh(seed), [seed]);

  return (
    <AbsoluteFill style={{ backgroundColor: palette.base, overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          transform: `translate(${x}px, ${y}px) scale(${scale}) rotate(${rotate}deg)`,
          transformOrigin: "50% 50%",
          opacity,
        }}
      >
        <svg width={W} height={W} viewBox={`0 0 ${W} ${W}`}>
          <rect width={W} height={W} fill={palette.base} />
          <ellipse cx={540} cy={480} rx={760} ry={700} fill={palette.baseAlt} opacity={0.55} />

          {mesh.parks.map((d, i) => (
            <path key={`p${i}`} d={d} fill={palette.park} opacity={0.85} />
          ))}
          {mesh.water.map((d, i) => (
            <path key={`w${i}`} d={d} fill={palette.water} opacity={0.95} />
          ))}

          <g fill="none" strokeLinecap="round">
            {mesh.minor.map((d, i) => (
              <path
                key={`m${i}`}
                d={d}
                stroke={palette.roadMinor}
                strokeWidth={i % 7 === 0 ? 7 : 4}
              />
            ))}
            {mesh.major.map((d, i) => (
              <React.Fragment key={`M${i}`}>
                <path d={d} stroke={palette.road} strokeWidth={18} opacity={0.22} />
                <path d={d} stroke={palette.road} strokeWidth={11} />
                <path d={d} stroke={palette.base} strokeWidth={1.5} opacity={0.35} />
              </React.Fragment>
            ))}
          </g>

          {labels.map((label, i) => {
            const rnd = walk(seed + i * 31);
            const lx = 120 + rnd() * 840;
            const ly = 120 + rnd() * 840;
            return (
              <text
                key={label}
                x={lx}
                y={ly}
                fontFamily="Inter, sans-serif"
                fontSize={19}
                fontWeight={500}
                fill={palette.label}
                stroke={palette.labelHalo}
                strokeWidth={6}
                paintOrder="stroke"
                letterSpacing={0.4}
              >
                {label}
              </text>
            );
          })}

          {children}
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const PALETTES = { mint: MINT, plum: PLUM, chartreuse: CHARTREUSE } as const;
