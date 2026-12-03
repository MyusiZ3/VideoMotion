import type React from "react";
import {
  AbsoluteFill,
  Easing,
  Sequence,
  Track,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  LYRIC_LINES,
  type LyricLine,
  getBeatPulse,
} from "../data/multoTimeline";
import { SANS_FONT, SERIF_ITALIC_FONT } from "../fonts";

const cleanWord = (w: string): string =>
  w.toLowerCase().replace(/[^a-z0-9'-]/gi, "");

const isEmphasisWord = (word: string, emphasisWords: readonly string[]): boolean => {
  const target = cleanWord(word);
  return emphasisWords.some((e) => cleanWord(e) === target);
};

type LineCardProps = {
  readonly line: LyricLine;
  readonly primaryAccent: string;
  readonly secondaryAccent: string;
};

const LyricLineCard: React.FC<LineCardProps> = ({
  line,
  primaryAccent,
  secondaryAccent,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const localSec = frame / fps;
  const globalBeat = getBeatPulse(line.startSec + localSec, 9.0);

  const words = line.text.split(" ");
  const exitStart = Math.max(0, durationInFrames - Math.round(0.45 * fps));

  const exitOpacity = interpolate(
    frame,
    [exitStart, durationInFrames],
    [1, 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.quad),
    },
  );

  const exitBlur = interpolate(frame, [exitStart, durationInFrames], [0, 12], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Subtle line-level atmospheric drift
  const sinkOffset =
    line.style === "sink"
      ? interpolate(frame, [0, durationInFrames], [-10, 22], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : interpolate(frame, [0, durationInFrames], [8, -10], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });

  const accentColor =
    line.style === "flare"
      ? "#fde68a"
      : line.style === "climax"
        ? "#fb7185"
        : line.style === "surge"
          ? secondaryAccent
          : "#c4b5fd";

  const ghostIntensity =
    line.style === "climax"
      ? 0.42
      : line.style === "ghost"
        ? 0.28
        : line.style === "sink"
          ? 0.18
          : 0.2;

  const ghostDriftX = Math.sin(localSec * 2.2) * (line.style === "climax" ? 18 : 10);
  const ghostDriftY = Math.cos(localSec * 1.7) * (line.style === "climax" ? 12 : 6);

  // Cue micro-pill above the line
  const cueOpacity = interpolate(frame, [0, Math.round(0.25 * fps)], [0, 0.72], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const renderWords = (isGhost: boolean) =>
    words.map((word, idx) => {
      const wordDelayFrames = Math.round(idx * 0.085 * fps);
      const entry = spring({
        frame: Math.max(0, frame - wordDelayFrames),
        fps,
        config: {
          damping: line.style === "surge" || line.style === "climax" ? 18 : 24,
          mass: 0.9,
          stiffness: line.style === "sink" ? 95 : 150,
        },
      });

      const wordOpacity = interpolate(entry, [0, 0.35, 1], [0, 0.85, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      const wordY = interpolate(
        entry,
        [0, 1],
        [line.style === "sink" ? -26 : 36, 0],
        {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        },
      );
      const wordBlur = interpolate(entry, [0, 1], [14, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      const wordScale = interpolate(
        entry,
        [0, 1],
        [line.style === "surge" ? 1.14 : 0.92, 1],
        {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        },
      );

      const emphasized = isEmphasisWord(word, line.emphasisWords);
      const beatLift = emphasized ? globalBeat * 0.035 : 0;

      return (
        <span
          key={`${idx}-${word}`}
          style={{
            display: "inline-block",
            marginRight: "0.24em",
            marginBottom: "0.08em",
            fontFamily: emphasized ? SERIF_ITALIC_FONT : SANS_FONT,
            fontStyle: emphasized ? "italic" : "normal",
            fontWeight: emphasized ? 700 : 600,
            fontSize: emphasized ? 86 : 68,
            lineHeight: 1.16,
            letterSpacing: emphasized ? "0.01em" : "-0.015em",
            color: isGhost
              ? accentColor
              : emphasized
                ? accentColor
                : "#f8fafc",
            opacity: wordOpacity,
            translate: `0px ${wordY}px`,
            scale: `${wordScale + beatLift}`,
            filter: wordBlur > 0.4 ? `blur(${wordBlur}px)` : undefined,
            textShadow: isGhost
              ? "none"
              : emphasized
                ? `0 0 28px ${accentColor}88, 0 8px 32px rgba(0, 0, 0, 0.75)`
                : "0 6px 26px rgba(0, 0, 0, 0.8)",
          }}
        >
          {word}
        </span>
      );
    });

  return (
    <AbsoluteFill
      style={{
        alignItems: "center",
        justifyContent: "flex-start",
        paddingTop: 930,
        paddingLeft: 86,
        paddingRight: 86,
        pointerEvents: "none",
        opacity: exitOpacity,
        filter: exitBlur > 0.3 ? `blur(${exitBlur}px)` : undefined,
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 908,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          translate: `0px ${sinkOffset}px`,
          position: "relative",
        }}
      >
        {/* Minimalist act cue above lyric */}
        <div
          style={{
            fontFamily: SANS_FONT,
            fontSize: 18,
            fontWeight: 600,
            letterSpacing: "0.28em",
            color: accentColor,
            opacity: cueOpacity,
            marginBottom: 22,
            textTransform: "uppercase",
          }}
        >
          {line.cueLabel}
        </div>

        {/* Lyric container with trailing spectral ghost layer */}
        <div style={{ position: "relative", width: "100%" }}>
          {/* Ghost afterimage layer 1 */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "center",
              alignItems: "baseline",
              translate: `${ghostDriftX}px ${ghostDriftY}px`,
              opacity: ghostIntensity,
              filter: "blur(6px)",
              pointerEvents: "none",
            }}
          >
            {renderWords(true)}
          </div>

          {/* Ghost afterimage layer 2 (climax extra spectral echo) */}
          {line.style === "climax" ? (
            <div
              style={{
                position: "absolute",
                inset: 0,
                display: "flex",
                flexWrap: "wrap",
                justifyContent: "center",
                alignItems: "baseline",
                translate: `${-ghostDriftX * 1.3}px ${-ghostDriftY * 1.1}px`,
                opacity: 0.28,
                filter: "blur(10px)",
                pointerEvents: "none",
              }}
            >
              {renderWords(true)}
            </div>
          ) : null}

          {/* Main crisp lyric text */}
          <div
            style={{
              position: "relative",
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "center",
              alignItems: "baseline",
            }}
          >
            {renderWords(false)}
          </div>
        </div>

        {/* Subtle underline accent bar */}
        <div
          style={{
            marginTop: 26,
            width: interpolate(frame, [0, Math.round(0.45 * fps)], [0, 140], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.out(Easing.cubic),
            }),
            height: 2.5,
            borderRadius: 999,
            background: `linear-gradient(90deg, transparent, ${accentColor}, ${primaryAccent}, transparent)`,
            opacity: 0.85,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

type StageProps = {
  readonly primaryAccent: string;
  readonly secondaryAccent: string;
};

export const LyricStage: React.FC<StageProps> = ({
  primaryAccent,
  secondaryAccent,
}) => {
  const { fps } = useVideoConfig();

  return (
    <Track name="Lyrics">
      {LYRIC_LINES.map((line) => {
        const from = Math.round(line.startSec * fps);
        const durationInFrames = Math.max(
          1,
          Math.round((line.endSec - line.startSec) * fps),
        );
        return (
          <Sequence
            key={line.id}
            name={line.text}
            from={from}
            durationInFrames={durationInFrames}
            layout="none"
          >
            <LyricLineCard
              line={line}
              primaryAccent={primaryAccent}
              secondaryAccent={secondaryAccent}
            />
          </Sequence>
        );
      })}
    </Track>
  );
};
