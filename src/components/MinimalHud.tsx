import type React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import {
  CHORUS_DROP_SEC,
  CLIP_DURATION_SEC,
  CLIMAX_SEC,
  ILLUMINATE_SEC,
  getBeatPulse,
} from "../data/multoTimeline";
import { SANS_FONT, SERIF_ITALIC_FONT } from "../fonts";

type Props = {
  readonly artist: string;
  readonly songTitle: string;
  readonly primaryAccent: string;
  readonly secondaryAccent: string;
};

const formatSongTime = (clipSec: number): string => {
  // Clip starts at 01:45 (105s) of Multo
  const totalSec = Math.floor(105 + clipSec);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
};

export const MinimalHud: React.FC<Props> = ({
  artist,
  songTitle,
  primaryAccent,
  secondaryAccent,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const beatPulse = getBeatPulse(t, 10.0);

  const progress = Math.max(0, Math.min(1, t / CLIP_DURATION_SEC));

  const introOpacity = interpolate(t, [0, 0.8], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const outroOpacity = interpolate(t, [47.2, 48.5], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const actLabel =
    t < CHORUS_DROP_SEC
      ? "BUILD-UP"
      : t < ILLUMINATE_SEC
        ? "CHORUS"
        : t < CLIMAX_SEC
          ? "IGNITION"
          : "CLIMAX";

  const activeColor =
    t >= CLIMAX_SEC
      ? "#fb7185"
      : t >= ILLUMINATE_SEC
        ? "#fbbf24"
        : t >= CHORUS_DROP_SEC
          ? secondaryAccent
          : "#94a3b8";

  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        opacity: introOpacity * outroOpacity,
        fontFamily: SANS_FONT,
      }}
    >
      {/* Top safe-area header */}
      <div
        style={{
          position: "absolute",
          top: 108,
          left: 84,
          right: 84,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
          }}
        >
          <div
            style={{
              width: 10,
              height: 10,
              borderRadius: "50%",
              backgroundColor: activeColor,
              scale: `${1 + beatPulse * 0.55}`,
              boxShadow: `0 0 14px ${activeColor}`,
            }}
          />
          <div
            style={{
              fontSize: 22,
              fontWeight: 600,
              letterSpacing: "0.22em",
              color: "rgba(241, 245, 249, 0.88)",
              textTransform: "uppercase",
            }}
          >
            {artist}
          </div>
        </div>

        <div
          style={{
            padding: "8px 18px",
            borderRadius: 999,
            border: "1px solid rgba(255, 255, 255, 0.16)",
            backgroundColor: "rgba(15, 23, 42, 0.45)",
            fontSize: 18,
            fontWeight: 600,
            letterSpacing: "0.18em",
            color: activeColor,
          }}
        >
          {actLabel}
        </div>
      </div>

      {/* Subtle Song Title watermark under top header */}
      <div
        style={{
          position: "absolute",
          top: 162,
          left: 84,
          right: 84,
          display: "flex",
          alignItems: "baseline",
          justifyContent: "space-between",
        }}
      >
        <div
          style={{
            fontFamily: SERIF_ITALIC_FONT,
            fontSize: 40,
            fontWeight: 600,
            color: "rgba(248, 250, 252, 0.72)",
            letterSpacing: "0.04em",
          }}
        >
          {songTitle}
        </div>
        <div
          style={{
            fontSize: 17,
            fontWeight: 500,
            letterSpacing: "0.18em",
            color: "rgba(148, 163, 184, 0.65)",
          }}
        >
          120 FPS · FHD
        </div>
      </div>

      {/* Bottom safe-area progress & timecode (kept well above TikTok UI bar) */}
      <div
        style={{
          position: "absolute",
          bottom: 220,
          left: 88,
          right: 88,
          display: "flex",
          flexDirection: "column",
          gap: 14,
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: 20,
            fontWeight: 500,
            letterSpacing: "0.14em",
            color: "rgba(203, 213, 225, 0.72)",
          }}
        >
          <span>{formatSongTime(t)}</span>
          <span style={{ opacity: 0.55 }}>02:33</span>
        </div>

        <div
          style={{
            width: "100%",
            height: 4,
            borderRadius: 999,
            backgroundColor: "rgba(255, 255, 255, 0.14)",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: `${progress * 100}%`,
              height: "100%",
              borderRadius: 999,
              background: `linear-gradient(90deg, ${primaryAccent}, ${activeColor})`,
              boxShadow: `0 0 12px ${activeColor}`,
            }}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};
