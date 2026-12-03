import type React from "react";
import {
  type CodeLineSpec,
  TOKEN_COLORS,
  getLinePlainText,
  getSuggestionColumns,
  getTypingProgress,
  smoothRamp,
} from "../data/multoCodeTimeline";
import { MONO_FONT, UI_FONT } from "../fonts";

export const CODE_FONT_SIZE = 44;
export const CODE_CHAR_WIDTH = 26.4;
export const CODE_LINE_HEIGHT = 80;
export const GUTTER_WIDTH = 92;

type Props = {
  readonly line: CodeLineSpec;
  readonly visibleChars: number;
  readonly isActive: boolean;
  readonly isTyping: boolean;
  readonly focusDistance: number;
  readonly focusDepth: number;
  readonly timeSec: number;
};

const buildSquigglePath = (width: number): string => {
  const step = 7;
  const amp = 3.2;
  let d = `M 0 ${amp}`;
  let x = 0;
  let up = true;
  while (x < width) {
    const nextX = Math.min(width, x + step);
    const cy = up ? 0 : amp * 2;
    d += ` Q ${(x + nextX) / 2} ${cy}, ${nextX} ${amp}`;
    x = nextX;
    up = !up;
  }
  return d;
};

const renderSlicedTokens = (
  line: CodeLineSpec,
  visibleChars: number,
  typingColumn: number,
  trailingColumn: number,
  glowFade: number,
): React.ReactNode => {
  let column = 0;
  return line.tokens.flatMap((token) => {
    const color = TOKEN_COLORS[token.type];
    return token.text.split(/([\p{L}\p{N}_]+)/u).map((fragment, index) => {
      const start = column;
      column += fragment.length;
      if (!fragment || start >= visibleChars) return null;

      const glow =
        index % 2 === 1
          ? glowFade *
            smoothRamp(start, start + 0.65, typingColumn) *
            (1 - smoothRamp(column, column + 0.75, trailingColumn))
          : 0;
      const textShadow =
        glow > 0
          ? `0 0 3px color-mix(in srgb, ${color} ${54 * glow}%, transparent), 0 0 15px color-mix(in srgb, ${color} ${39 * glow}%, transparent)`
          : undefined;
      const textColor =
        glow > 0 ? `color-mix(in srgb, ${color}, #fff ${12 * glow}%)` : color;

      return (
        <span key={start} style={{ color: textColor, textShadow }}>
          {fragment.slice(0, visibleChars - start)}
        </span>
      );
    });
  });
};

export const CodeLineRow: React.FC<Props> = ({
  line,
  visibleChars,
  isActive,
  isTyping,
  focusDistance,
  focusDepth,
  timeSec,
}) => {
  const totalChars = getLinePlainText(line).length;

  // Caret blinks softly only when idle after typing finishes
  const caretOpacity = isActive
    ? isTyping
      ? 1
      : 0.7 +
        0.3 * Math.cos(Math.max(0, timeSec - line.typeEndSec) * Math.PI * 2.5)
    : 0;

  const squiggleProgress = smoothRamp(
    line.typeEndSec,
    line.typeEndSec + 0.24,
    timeSec,
  );
  const squiggleWidth = line.squiggle
    ? (Math.min(totalChars, line.squiggle.endCol) - line.squiggle.startCol) *
      CODE_CHAR_WIDTH
    : 0;
  const squiggleLeft = line.squiggle
    ? line.squiggle.startCol * CODE_CHAR_WIDTH
    : 0;

  const badgeStart = line.typeEndSec + (line.badge?.delayAfterTypeSec ?? 0);
  const badgeOpacity = smoothRamp(badgeStart, badgeStart + 0.36, timeSec);
  const badgeTranslateX = 12 * (1 - badgeOpacity);

  const badgeColors =
    line.badge?.tone === "light"
      ? {
          bg: "rgba(251, 191, 36, 0.16)",
          border: "rgba(251, 191, 36, 0.45)",
          text: "#fde68a",
        }
      : line.badge?.tone === "warn"
        ? {
            bg: "rgba(245, 158, 11, 0.15)",
            border: "rgba(245, 158, 11, 0.4)",
            text: "#fcd34d",
          }
        : {
            bg: "rgba(244, 63, 94, 0.18)",
            border: "rgba(244, 63, 94, 0.45)",
            text: "#fda4af",
          };

  const typingColumn = getTypingProgress(line, timeSec) * totalChars;
  const suggestion = isTyping ? getSuggestionColumns(line) : undefined;
  const suggestionOpacity = suggestion
    ? smoothRamp(suggestion.start + 2, suggestion.start + 3, typingColumn) *
      (1 - smoothRamp(suggestion.accept - 0.7, suggestion.accept, typingColumn))
    : 0;
  const caretLeftPx = visibleChars * CODE_CHAR_WIDTH;
  const glowFade =
    1 - smoothRamp(line.typeEndSec + 0.03, line.typeEndSec + 0.28, timeSec);
  const renderedText = renderSlicedTokens(
    line,
    visibleChars,
    typingColumn,
    getTypingProgress(line, timeSec - 0.085) * totalChars,
    glowFade,
  );

  const separation = smoothRamp(0.3, 3.6, focusDistance);
  const highlight = 1 - smoothRamp(0, 1, focusDistance);
  const dofOpacity = 1 - separation * (0.19 + 0.45 * focusDepth);
  const dofBlur = smoothRamp(0.85, 3.9, focusDistance) * focusDepth * 2.65;

  return (
    <div
      style={{
        position: "relative",
        zIndex: suggestionOpacity > 0 ? 2 : undefined,
        height: CODE_LINE_HEIGHT,
        boxSizing: "border-box",
        display: "flex",
        alignItems: "center",
        fontFamily: MONO_FONT,
        fontSize: CODE_FONT_SIZE,
        fontWeight: 600,
        fontVariantLigatures: "none",
        whiteSpace: "pre",
        opacity: dofOpacity,
        filter: dofBlur > 0.1 ? `blur(${dofBlur}px)` : undefined,
        backgroundColor: `rgba(64, 82, 126, ${highlight * 0.18})`,
        borderBlock: `1px solid rgba(144, 163, 229, ${highlight * 0.13})`,
      }}
    >
      {/* Line number gutter */}
      <div
        style={{
          width: GUTTER_WIDTH,
          boxSizing: "border-box",
          paddingRight: 28,
          textAlign: "right",
          fontSize: 24,
          fontWeight: 500,
          color: `rgba(148, 163, 184, ${0.28 + highlight * 0.38})`,
          userSelect: "none",
          flexShrink: 0,
        }}
      >
        {String(line.lineNumber).padStart(2, "0")}
      </div>

      {/* Code text & overlays */}
      <div
        style={{
          position: "relative",
          display: "flex",
          alignItems: "center",
          height: "100%",
        }}
      >
        <span style={{ position: "relative", zIndex: 2 }}>{renderedText}</span>

        {suggestion && suggestionOpacity > 0 ? (
          <>
            <span
              style={{
                position: "absolute",
                left: caretLeftPx,
                color: "#aebce1",
                opacity: suggestionOpacity * 0.42,
                pointerEvents: "none",
              }}
            >
              {suggestion.text.slice(visibleChars - suggestion.start)}
            </span>
            <div
              style={{
                position: "absolute",
                top: CODE_LINE_HEIGHT - 6,
                left: (suggestion.start - 1.6) * CODE_CHAR_WIDTH,
                width: 250,
                boxSizing: "border-box",
                zIndex: 6,
                display: "flex",
                alignItems: "center",
                gap: 9,
                padding: "10px 11px",
                backgroundColor: "#232a42",
                border: "1px solid #58678e",
                borderRadius: 6,
                boxShadow: "0 8px 20px #080b17aa",
                color: "#e3eaff",
                fontSize: 22,
                opacity: suggestionOpacity,
                translate: `0 ${(1 - suggestionOpacity) * 5}px`,
                pointerEvents: "none",
              }}
            >
              <span style={{ color: line.caretColor }}>ƒ</span>
              <span>{suggestion.text}</span>
              <kbd
                style={{
                  marginLeft: "auto",
                  padding: "2px 4px",
                  border: "1px solid #657198",
                  borderRadius: 4,
                  color: "#cad3ee",
                  fontSize: 13,
                }}
              >
                Tab
              </kbd>
            </div>
          </>
        ) : null}

        {/* Signature inverted reflection right below active line */}
        {highlight > 0 && visibleChars > 0 ? (
          <div
            style={{
              position: "absolute",
              left: 0,
              top: CODE_LINE_HEIGHT - 14,
              whiteSpace: "pre",
              pointerEvents: "none",
              scale: "1 -1",
              opacity: highlight * (0.065 + 0.09 * focusDepth),
              filter: "blur(1.2px)",
              WebkitMaskImage:
                "linear-gradient(to top, rgba(0,0,0,0.92) 0%, transparent 88%)",
              maskImage:
                "linear-gradient(to top, rgba(0,0,0,0.92) 0%, transparent 88%)",
              zIndex: 1,
            }}
          >
            {renderedText}
          </div>
        ) : null}

        {/* Squiggly error/warning underline */}
        {squiggleProgress > 0 && squiggleWidth > 0 && line.squiggle ? (
          <svg
            width={squiggleWidth}
            height={10}
            viewBox={`0 0 ${squiggleWidth} 10`}
            style={{
              position: "absolute",
              left: squiggleLeft,
              bottom: 11,
              zIndex: 3,
              overflow: "visible",
            }}
          >
            <path
              d={buildSquigglePath(squiggleWidth)}
              fill="none"
              stroke={line.squiggle.tone === "error" ? "#f43f5e" : "#fbbf24"}
              strokeWidth={2.4}
              strokeLinecap="round"
              pathLength={1}
              strokeDasharray={1}
              strokeDashoffset={1 - squiggleProgress}
            />
          </svg>
        ) : null}

        {/* Glowing Caret */}
        {isActive ? (
          <div
            style={{
              position: "absolute",
              left: caretLeftPx,
              top: 13,
              width: 5.2,
              height: 54,
              borderRadius: 3,
              backgroundColor: "#ffffff",
              opacity: caretOpacity,
              boxShadow: `0 0 7px ${line.caretColor}, 0 0 18px ${line.caretColor}8c`,
              zIndex: 5,
            }}
          />
        ) : null}

        {/* Inline diagnostic badge (like "call declined", "warn: same loop") */}
        {line.badge && badgeOpacity > 0.01 ? (
          <div
            style={{
              marginLeft: 26,
              padding: "6px 16px",
              borderRadius: 6,
              backgroundColor: badgeColors.bg,
              border: `1px solid ${badgeColors.border}`,
              color: badgeColors.text,
              fontFamily: MONO_FONT,
              fontSize: 22,
              fontWeight: 600,
              display: "inline-flex",
              alignItems: "center",
              gap: 10,
              opacity: badgeOpacity,
              translate: `${badgeTranslateX}px 0px`,
              boxShadow: `0 0 18px ${badgeColors.bg}`,
              fontStyle: "normal",
              letterSpacing: "0.01em",
              zIndex: 4,
            }}
          >
            <span
              style={{
                fontFamily: UI_FONT,
                fontSize: 18,
                fontWeight: 700,
              }}
            >
              [{line.badge.icon}]
            </span>
            <span>{line.badge.text}</span>
          </div>
        ) : null}
      </div>
    </div>
  );
};
