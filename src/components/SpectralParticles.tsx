import type React from "react";
import { AbsoluteFill, interpolate, useVideoConfig } from "remotion";
import {
  CHORUS_DROP_SEC,
  ILLUMINATE_SEC,
  getBeatPulse,
} from "../data/multoTimeline";

type Particle = {
  readonly id: number;
  readonly baseX: number;
  readonly baseY: number;
  readonly size: number;
  readonly speed: number;
  readonly driftFreq: number;
  readonly driftAmp: number;
  readonly phase: number;
  readonly depth: "far" | "mid" | "near";
};

const seeded = (seed: number): number => {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
};

const PARTICLES: readonly Particle[] = Array.from({ length: 44 }, (_, i) => {
  const r1 = seeded(i + 1);
  const r2 = seeded(i + 101);
  const r3 = seeded(i + 201);
  const r4 = seeded(i + 301);
  const depth: Particle["depth"] =
    i % 5 === 0 ? "near" : i % 2 === 0 ? "mid" : "far";

  return {
    id: i,
    baseX: r1 * 1080,
    baseY: r2 * 1920,
    size: depth === "near" ? 10 + r3 * 12 : depth === "mid" ? 4 + r3 * 5 : 2 + r3 * 2.5,
    speed: depth === "near" ? 58 + r4 * 35 : depth === "mid" ? 34 + r4 * 26 : 18 + r4 * 16,
    driftFreq: 0.4 + r2 * 0.9,
    driftAmp: 18 + r3 * 38,
    phase: r4 * Math.PI * 2,
    depth,
  };
});

type Props = {
  readonly frame: number;
  readonly highs: number;
  readonly intensity: number;
  readonly primaryAccent: string;
  readonly secondaryAccent: string;
};

export const SpectralParticles: React.FC<Props> = ({
  frame,
  highs,
  intensity,
  primaryAccent,
  secondaryAccent,
}) => {
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const beatPulse = getBeatPulse(t, 9.0);

  // Build-up: particles sink downward slowly; Chorus: particles rise as luminous embers
  const directionMix = interpolate(
    t,
    [CHORUS_DROP_SEC - 0.5, CHORUS_DROP_SEC + 0.9],
    [-1, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );

  const warmMix = interpolate(
    t,
    [ILLUMINATE_SEC - 0.2, ILLUMINATE_SEC + 0.6, ILLUMINATE_SEC + 4.5, ILLUMINATE_SEC + 5.2],
    [0, 1, 1, 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );

  const count = Math.max(12, Math.round(PARTICLES.length * intensity));

  return (
    <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
      {PARTICLES.slice(0, count).map((p) => {
        const travel = t * p.speed * (0.65 + (directionMix + 1) * 0.45);
        const rawY =
          directionMix >= 0
            ? p.baseY - travel
            : p.baseY + Math.abs(t * p.speed * 0.55);
        const y = ((rawY % 2040) + 2040) % 2040 - 60;
        const x =
          p.baseX +
          Math.sin(t * p.driftFreq + p.phase) * p.driftAmp +
          Math.cos(t * 0.35 + p.phase) * 14;

        const flicker = 0.45 + 0.55 * Math.sin(t * 2.4 + p.phase);
        const baseOpacity =
          p.depth === "near"
            ? 0.24
            : p.depth === "mid"
              ? 0.52
              : 0.38;
        const opacity = Math.min(
          0.95,
          baseOpacity * flicker * (0.75 + highs * 0.7 + beatPulse * 0.3),
        );

        const color =
          warmMix > 0.4
            ? "#fde68a"
            : p.id % 3 === 0
              ? secondaryAccent
              : p.id % 3 === 1
                ? primaryAccent
                : "#e2e8f0";

        const blurPx = p.depth === "near" ? 5 : p.depth === "mid" ? 1 : 0;
        const scaleVal = 1 + beatPulse * 0.25 + highs * 0.3;

        return (
          <div
            key={p.id}
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              width: p.size,
              height: p.size,
              borderRadius: "50%",
              backgroundColor: color,
              opacity,
              translate: `${x}px ${y}px`,
              scale: `${scaleVal}`,
              filter: blurPx > 0 ? `blur(${blurPx}px)` : undefined,
              boxShadow:
                p.depth === "mid"
                  ? `0 0 ${p.size * 2.4}px ${color}`
                  : undefined,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};
