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
  readonly bass: number;
  readonly mids: number;
  readonly primaryAccent: string;
  readonly secondaryAccent: string;
};

export const AtmosphericBackground: React.FC<Props> = ({
  frame,
  bass,
  mids,
  primaryAccent,
  secondaryAccent,
}) => {
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const beatPulse = getBeatPulse(t, 7.5);

  // Act transitions: Build-up -> Chorus Drop -> Ignition ("Pasindi na ng ilaw") -> Climax ("Minumulto")
  const chorusMix = interpolate(t, [CHORUS_DROP_SEC - 0.35, CHORUS_DROP_SEC + 0.55], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const illuminateMix = interpolate(
    t,
    [ILLUMINATE_SEC - 0.2, ILLUMINATE_SEC + 0.8, CLIMAX_SEC - 0.3, CLIMAX_SEC + 0.5],
    [0, 1, 1, 0.25],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );

  const climaxMix = interpolate(t, [CLIMAX_SEC - 0.3, CLIMAX_SEC + 0.6], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Dramatic drop flash right at 9.95s ("Hindi na makalaya")
  const dropFlash = interpolate(
    t,
    [CHORUS_DROP_SEC - 0.15, CHORUS_DROP_SEC + 0.04, CHORUS_DROP_SEC + 0.9],
    [0, 0.55, 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );

  // Ignition warm flash at 37.6s ("Pasindi na ng ilaw")
  const lampFlash = interpolate(
    t,
    [ILLUMINATE_SEC - 0.1, ILLUMINATE_SEC + 0.25, ILLUMINATE_SEC + 1.4],
    [0, 0.42, 0.14],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );

  // Ending fade-to-black tail
  const outroFade = interpolate(t, [47.0, 48.5], [1, 0.08], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const orb1X = Math.sin(t * 0.28) * 90;
  const orb1Y = Math.cos(t * 0.22) * 110;
  const orb2X = Math.cos(t * 0.31) * 130;
  const orb2Y = Math.sin(t * 0.25) * 120;

  const orbScale = 1 + bass * 0.24 + beatPulse * 0.12;
  const subtleDrift = Math.sin(t * 0.45) * 2.5;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#04050b",
        opacity: outroFade,
        overflow: "hidden",
      }}
    >
      {/* Base abyssal gradient */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(120% 80% at 50% 34%, #0d162e 0%, #060914 55%, #030408 100%)",
        }}
      />

      {/* Chorus spectral violet-cyan layer */}
      <AbsoluteFill
        style={{
          opacity: chorusMix * (0.68 + bass * 0.25),
          background: `radial-gradient(110% 75% at 50% 38%, ${primaryAccent}44 0%, #10142e 48%, #04050b 100%)`,
        }}
      />

      {/* Climax deep crimson-violet ghost layer */}
      <AbsoluteFill
        style={{
          opacity: climaxMix * (0.75 + beatPulse * 0.2),
          background:
            "radial-gradient(100% 75% at 50% 42%, rgba(190, 24, 93, 0.34) 0%, rgba(76, 29, 149, 0.28) 45%, rgba(4, 5, 11, 0.95) 100%)",
        }}
      />

      {/* Primary drifting nebula glow */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "36%",
          width: 980,
          height: 980,
          marginLeft: -490,
          marginTop: -490,
          borderRadius: "50%",
          translate: `${orb1X}px ${orb1Y}px`,
          scale: `${orbScale}`,
          rotate: `${subtleDrift}deg`,
          background: `radial-gradient(circle, ${secondaryAccent}40 0%, ${primaryAccent}22 42%, transparent 72%)`,
          filter: "blur(70px)",
          opacity: 0.42 + chorusMix * 0.35 + mids * 0.2,
        }}
      />

      {/* Secondary lower depth glow */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "68%",
          width: 820,
          height: 820,
          marginLeft: -410,
          marginTop: -410,
          borderRadius: "50%",
          translate: `${orb2X}px ${orb2Y}px`,
          scale: `${1 + beatPulse * 0.16 + bass * 0.18}`,
          background: `radial-gradient(circle, ${primaryAccent}38 0%, rgba(15, 23, 42, 0.18) 55%, transparent 75%)`,
          filter: "blur(80px)",
          opacity: 0.35 + chorusMix * 0.35,
        }}
      />

      {/* Warm amber light ignition for "Pasindi na ng ilaw" */}
      <AbsoluteFill
        style={{
          opacity: illuminateMix * (0.7 + beatPulse * 0.25) + lampFlash,
          background:
            "radial-gradient(95% 65% at 50% 36%, rgba(251, 191, 36, 0.44) 0%, rgba(245, 158, 11, 0.16) 42%, transparent 74%)",
        }}
      />

      {/* Subtle architectural perspective grid lines */}
      <svg
        width={1080}
        height={1920}
        viewBox="0 0 1080 1920"
        style={{
          position: "absolute",
          inset: 0,
          opacity: 0.08 + chorusMix * 0.07 + beatPulse * 0.04,
        }}
      >
        <defs>
          <radialGradient id="gridMask" cx="50%" cy="42%" r="55%">
            <stop offset="0%" stopColor="white" stopOpacity="1" />
            <stop offset="100%" stopColor="white" stopOpacity="0" />
          </radialGradient>
          <mask id="fadeGrid">
            <rect width="1080" height="1920" fill="url(#gridMask)" />
          </mask>
        </defs>
        <g mask="url(#fadeGrid)" stroke="#94a3b8" strokeWidth="1">
          {[240, 420, 600, 780, 960, 1140, 1320, 1500, 1680].map((y) => (
            <line key={y} x1={0} y1={y} x2={1080} y2={y} />
          ))}
          {[180, 360, 540, 720, 900].map((x) => (
            <line key={x} x1={x} y1={0} x2={x} y2={1920} />
          ))}
        </g>
      </svg>

      {/* Drop impact flash */}
      {dropFlash > 0.005 ? (
        <AbsoluteFill
          style={{
            backgroundColor: "#e0f2fe",
            opacity: dropFlash,
            mixBlendMode: "screen",
          }}
        />
      ) : null}

      {/* Cinematic edge vignette */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(90% 82% at 50% 48%, transparent 45%, rgba(2, 3, 8, 0.78) 100%)",
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};
