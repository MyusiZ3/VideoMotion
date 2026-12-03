import type React from "react";
import { AbsoluteFill, interpolate, useVideoConfig } from "remotion";
import {
  CHORUS_DROP_SEC,
  CLIMAX_SEC,
  ILLUMINATE_SEC,
  getBeatPulse,
} from "../data/multoTimeline";

type Props = {
  readonly frame: number;
  readonly spectrum: readonly number[];
  readonly bass: number;
  readonly mids: number;
  readonly primaryAccent: string;
  readonly secondaryAccent: string;
};

const SIZE = 640;
const CX = SIZE / 2;
const CY = SIZE / 2;

export const PhantomOrbitalCore: React.FC<Props> = ({
  frame,
  spectrum,
  bass,
  mids,
  primaryAccent,
  secondaryAccent,
}) => {
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const beatPulse = getBeatPulse(t, 8.0);

  // Build-up tension: rings tighten inward from 1.04 -> 0.84, then burst open on chorus drop
  const buildupTension = interpolate(
    t,
    [0, CHORUS_DROP_SEC - 0.35, CHORUS_DROP_SEC + 0.35],
    [1.02, 0.82, 1.06],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );

  const outroShrink = interpolate(t, [47.0, 48.5], [1, 0.72], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const outroOpacity = interpolate(t, [47.2, 48.5], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const illuminateMix = interpolate(
    t,
    [ILLUMINATE_SEC - 0.15, ILLUMINATE_SEC + 0.5, CLIMAX_SEC - 0.2, CLIMAX_SEC + 0.5],
    [0, 1, 1, 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );

  const climaxMix = interpolate(t, [CLIMAX_SEC - 0.25, CLIMAX_SEC + 0.5], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const coreScale =
    buildupTension * outroShrink * (1 + bass * 0.08 + beatPulse * 0.045);

  // Smooth continuous rotations at 120fps
  const outerRot = t * 14;
  const midRot = -t * 22;
  const innerRot = t * 34;

  // Spectral ghost echo offset (drifts subtly like a phantom shadow)
  const ghostX = Math.sin(t * 1.9) * (6 + climaxMix * 12 + beatPulse * 6);
  const ghostY = Math.cos(t * 1.4) * (5 + climaxMix * 10);

  const activeAccent =
    illuminateMix > 0.45
      ? "#fbbf24"
      : climaxMix > 0.45
        ? "#fb7185"
        : secondaryAccent;

  const ringStroke =
    illuminateMix > 0.45
      ? "#fde68a"
      : climaxMix > 0.45
        ? "#f472b6"
        : primaryAccent;

  // Symmetric 64-bar radial spectrum
  const barCount = 64;
  const baseRadius = 152;

  return (
    <AbsoluteFill
      style={{
        alignItems: "center",
        justifyContent: "flex-start",
        paddingTop: 225,
        pointerEvents: "none",
        opacity: outroOpacity,
      }}
    >
      <div
        style={{
          width: SIZE,
          height: SIZE,
          position: "relative",
          scale: `${coreScale}`,
        }}
      >
        {/* Ghost echo aura behind core */}
        <div
          style={{
            position: "absolute",
            inset: 90,
            borderRadius: "50%",
            translate: `${ghostX * 1.6}px ${ghostY * 1.6}px`,
            background: `radial-gradient(circle, ${activeAccent}45 0%, ${ringStroke}18 55%, transparent 75%)`,
            filter: "blur(26px)",
            opacity: 0.65 + beatPulse * 0.35,
          }}
        />

        <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`}>
          <defs>
            <radialGradient id="eclipseCore" cx="44%" cy="38%" r="60%">
              <stop offset="0%" stopColor="#0f172a" />
              <stop offset="68%" stopColor="#050711" />
              <stop offset="100%" stopColor={activeAccent} stopOpacity="0.65" />
            </radialGradient>
            <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={activeAccent} stopOpacity="0.95" />
              <stop offset="50%" stopColor={ringStroke} stopOpacity="0.65" />
              <stop offset="100%" stopColor="#e2e8f0" stopOpacity="0.2" />
            </linearGradient>
          </defs>

          {/* Warm light rays when "Pasindi na ng ilaw" triggers */}
          {illuminateMix > 0.02 ? (
            <g
              opacity={illuminateMix * (0.42 + beatPulse * 0.25)}
              transform={`rotate(${t * 10} ${CX} ${CY})`}
            >
              {Array.from({ length: 12 }, (_, idx) => {
                const angle = (idx * 30 * Math.PI) / 180;
                const x1 = CX + Math.cos(angle) * 145;
                const y1 = CY + Math.sin(angle) * 145;
                const x2 = CX + Math.cos(angle) * (275 + mids * 35);
                const y2 = CY + Math.sin(angle) * (275 + mids * 35);
                return (
                  <line
                    key={idx}
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke="#fde68a"
                    strokeWidth={idx % 2 === 0 ? 2.2 : 1.1}
                    strokeLinecap="round"
                  />
                );
              })}
            </g>
          ) : null}

          {/* Outer fractured orbital arc */}
          <g transform={`rotate(${outerRot} ${CX} ${CY})`}>
            <circle
              cx={CX}
              cy={CY}
              r={246}
              fill="none"
              stroke="url(#ringGrad)"
              strokeWidth={1.6}
              strokeDasharray="110 48 24 48"
              opacity={0.55 + beatPulse * 0.25}
            />
            <circle
              cx={CX + 246}
              cy={CY}
              r={4.5}
              fill={activeAccent}
              opacity={0.9}
            />
            <circle
              cx={CX - 246}
              cy={CY}
              r={3}
              fill="#e2e8f0"
              opacity={0.7}
            />
          </g>

          {/* Mid counter-rotating orbital ring */}
          <g transform={`rotate(${midRot} ${CX} ${CY})`}>
            <circle
              cx={CX}
              cy={CY}
              r={212}
              fill="none"
              stroke={ringStroke}
              strokeWidth={1.4}
              strokeDasharray="65 30 10 30"
              opacity={0.48 + mids * 0.3}
            />
          </g>

          {/* Audio-reactive radial spectrum bars */}
          <g>
            {Array.from({ length: barCount }, (_, i) => {
              // 4-fold symmetric mapping across active musical bins (0..26) so all quadrants dance
              const quadrant = i % 16;
              const folded = quadrant < 8 ? quadrant : 15 - quadrant;
              const binIdx = Math.min(31, folded * 3 + (i % 2));
              const amp = spectrum[binIdx] ?? 0;
              const angle = (i / barCount) * Math.PI * 2 - Math.PI / 2;
              const barLen = 10 + amp * 74 + beatPulse * 10;
              const x1 = CX + Math.cos(angle) * baseRadius;
              const y1 = CY + Math.sin(angle) * baseRadius;
              const x2 = CX + Math.cos(angle) * (baseRadius + barLen);
              const y2 = CY + Math.sin(angle) * (baseRadius + barLen);

              return (
                <line
                  key={i}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={i % 2 === 0 ? activeAccent : "#e2e8f0"}
                  strokeWidth={2.6}
                  strokeLinecap="round"
                  opacity={0.35 + amp * 0.65}
                />
              );
            })}
          </g>

          {/* Trailing Ghost Eclipse Rings (Multo afterimage motif) */}
          <circle
            cx={CX + ghostX * 1.4}
            cy={CY + ghostY * 1.4}
            r={126}
            fill="none"
            stroke={activeAccent}
            strokeWidth={1.5}
            opacity={0.25 + climaxMix * 0.28}
          />
          <circle
            cx={CX - ghostX}
            cy={CY - ghostY}
            r={124}
            fill="none"
            stroke={ringStroke}
            strokeWidth={1.2}
            opacity={0.22 + beatPulse * 0.22}
          />

          {/* Central Eclipse Disc */}
          <circle
            cx={CX}
            cy={CY}
            r={122}
            fill="url(#eclipseCore)"
            stroke="rgba(226, 232, 240, 0.28)"
            strokeWidth={1.8}
          />

          {/* Inner crescent / silhouette halo */}
          <g transform={`rotate(${innerRot} ${CX} ${CY})`}>
            <path
              d={`M ${CX - 76} ${CY} A 76 76 0 0 1 ${CX + 76} ${CY}`}
              fill="none"
              stroke={activeAccent}
              strokeWidth={2.2}
              strokeLinecap="round"
              opacity={0.7}
            />
            <path
              d={`M ${CX - 54} ${CY} A 54 54 0 0 0 ${CX + 54} ${CY}`}
              fill="none"
              stroke="#f8fafc"
              strokeWidth={1.2}
              strokeDasharray="16 14"
              opacity={0.45}
            />
          </g>

          {/* Subtle center pulse dot */}
          <circle
            cx={CX}
            cy={CY}
            r={6 + beatPulse * 6 + bass * 5}
            fill={activeAccent}
            opacity={0.85}
          />
        </svg>
      </div>
    </AbsoluteFill>
  );
};
