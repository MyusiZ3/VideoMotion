import {
  type AudioData,
  createSmoothSvgPath,
  visualizeAudioWaveform,
} from "@remotion/media-utils";
import type React from "react";
import { AbsoluteFill, interpolate, useVideoConfig } from "remotion";
import { CLIMAX_SEC, ILLUMINATE_SEC } from "../data/multoTimeline";

type Props = {
  readonly audioData: AudioData | null;
  readonly dataOffsetInSeconds: number;
  readonly frame: number;
  readonly primaryAccent: string;
  readonly secondaryAccent: string;
};

const WIDTH = 880;
const HEIGHT = 120;

export const WaveformRibbon: React.FC<Props> = ({
  audioData,
  dataOffsetInSeconds,
  frame,
  primaryAccent,
  secondaryAccent,
}) => {
  const { fps } = useVideoConfig();
  const t = frame / fps;

  if (!audioData) {
    return null;
  }

  const waveform = visualizeAudioWaveform({
    fps,
    frame,
    audioData,
    numberOfSamples: 128,
    windowInSeconds: 0.14,
    dataOffsetInSeconds,
  });

  const points = waveform.map((y, i) => ({
    x: (i / (waveform.length - 1)) * WIDTH,
    y: HEIGHT / 2 + y * (HEIGHT * 0.44),
  }));

  const path = createSmoothSvgPath({ points });

  const warmMix = interpolate(
    t,
    [ILLUMINATE_SEC - 0.2, ILLUMINATE_SEC + 0.6, CLIMAX_SEC - 0.2, CLIMAX_SEC + 0.4],
    [0, 1, 1, 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );

  const climaxMix = interpolate(t, [CLIMAX_SEC - 0.2, CLIMAX_SEC + 0.5], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const outroFade = interpolate(t, [47.0, 48.5], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const strokeColor =
    warmMix > 0.45 ? "#fde68a" : climaxMix > 0.45 ? "#fb7185" : secondaryAccent;

  return (
    <AbsoluteFill
      style={{
        alignItems: "center",
        justifyContent: "flex-end",
        paddingBottom: 390,
        pointerEvents: "none",
        opacity: 0.82 * outroFade,
      }}
    >
      <svg width={WIDTH} height={HEIGHT} viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
        <defs>
          <linearGradient id="waveFade" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={primaryAccent} stopOpacity="0" />
            <stop offset="20%" stopColor={strokeColor} stopOpacity="0.9" />
            <stop offset="50%" stopColor="#f8fafc" stopOpacity="1" />
            <stop offset="80%" stopColor={strokeColor} stopOpacity="0.9" />
            <stop offset="100%" stopColor={primaryAccent} stopOpacity="0" />
          </linearGradient>
        </defs>
        {/* Soft glow echo path */}
        <path
          d={path}
          fill="none"
          stroke={strokeColor}
          strokeWidth={6}
          strokeLinecap="round"
          opacity={0.22}
        />
        {/* Crisp main waveform */}
        <path
          d={path}
          fill="none"
          stroke="url(#waveFade)"
          strokeWidth={2.2}
          strokeLinecap="round"
        />
      </svg>
    </AbsoluteFill>
  );
};
