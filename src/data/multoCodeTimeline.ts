export type TokenType =
  | "keyword"
  | "function"
  | "method"
  | "string"
  | "variable"
  | "punct"
  | "comment"
  | "operator";

export type CodeToken = {
  readonly text: string;
  readonly type: TokenType;
};

export type InlineBadge = {
  readonly text: string;
  readonly icon: string;
  readonly tone: "error" | "warn" | "light" | "ghost";
  readonly delayAfterTypeSec: number;
};

export type SquiggleSpec = {
  readonly startCol: number;
  readonly endCol: number;
  readonly tone: "error" | "warn";
};

export type CodeLineSpec = {
  readonly id: string;
  readonly lineNumber: number;
  readonly tokens: readonly CodeToken[];
  readonly typeStartSec: number;
  readonly typeEndSec: number;
  readonly caretColor: string;
  readonly zoomTarget: number;
  readonly squiggle?: SquiggleSpec;
  readonly badge?: InlineBadge;
  readonly suggestion?: {
    readonly text: string;
    readonly acceptAfter: number;
  };
};

export const TOKEN_COLORS: Record<TokenType, string> = {
  keyword: "#dcb6ff",
  function: "#79ddff",
  method: "#97beff",
  string: "#ffa0ad",
  variable: "#86f0a5",
  punct: "#ffe98c",
  comment: "#9ba7bf",
  operator: "#cea7ff",
};

export const CLIP_DURATION_SEC = 48.5;
export const TERMINAL_ARRIVAL_SEC = 46.78;
export const CHORUS_DROP_SEC = 9.95;
export const ILLUMINATE_SEC = 37.6;
export const CLIMAX_SEC = 42.25;

// Beat onset timestamps (seconds relative to 01:45.0 of Cup of Joe - Multo)
export const BEAT_TIMES_SEC: readonly number[] = [
  0.313, 1.184, 1.753, 2.345, 2.914, 3.495, 4.063, 4.644, 5.224, 5.805, 6.374,
  6.954, 7.535, 8.115, 8.684, 9.265, 9.601, 10.124, 10.693, 11.401, 12.144,
  12.736, 13.305, 13.886, 14.454, 15.035, 15.604, 16.184, 16.765, 17.345,
  17.914, 18.506, 19.064, 19.667, 20.225, 20.805, 21.374, 21.966, 22.523,
  23.115, 23.684, 24.265, 24.834, 25.414, 25.995, 26.575, 27.144, 27.725,
  28.305, 28.886, 29.455, 30.035, 30.604, 31.184, 31.765, 32.345, 32.914,
  33.495, 34.064, 34.644, 35.225, 35.805, 36.374, 36.955, 37.523, 38.116,
  38.684, 39.277, 39.834, 40.414, 40.995, 41.575, 42.144, 42.725, 43.294,
  43.886, 44.455, 45.035, 45.604, 46.196, 46.765, 47.345, 47.914,
];

export const smoothRamp = (
  start: number,
  end: number,
  time: number,
): number => {
  const progress = Math.max(0, Math.min(1, (time - start) / (end - start)));
  return progress * progress * (3 - 2 * progress);
};

export const getBeatPulse = (timeSec: number): number =>
  Math.max(
    ...BEAT_TIMES_SEC.map(
      (beat) =>
        smoothRamp(beat - 0.025, beat + 0.075, timeSec) *
        (1 - smoothRamp(beat + 0.075, beat + 0.43, timeSec)),
    ),
  );

export const CODE_LINES: readonly CodeLineSpec[] = [
  {
    id: "fn-open",
    lineNumber: 1,
    tokens: [
      { text: "export ", type: "keyword" },
      { text: "function ", type: "keyword" },
      { text: "multo", type: "function" },
      { text: "() {", type: "punct" },
    ],
    typeStartSec: 0.05,
    typeEndSec: 0.65,
    caretColor: "#c792ea",
    zoomTarget: 1.15,
  },
  {
    id: "buildup-1",
    lineNumber: 2,
    tokens: [
      { text: "  akoAy", type: "variable" },
      { text: ".", type: "punct" },
      { text: "dahanDahang", type: "method" },
      { text: "(", type: "punct" },
    ],
    typeStartSec: 0.78,
    typeEndSec: 3.35,
    caretColor: "#38bdf8",
    zoomTarget: 1.38,
  },
  {
    id: "buildup-2",
    lineNumber: 3,
    tokens: [
      { text: "    nililibing", type: "method" },
      { text: ".", type: "punct" },
      { text: "nang", type: "function" },
      { text: "(", type: "punct" },
      { text: '"buhay pa"', type: "string" },
      { text: "));", type: "punct" },
    ],
    typeStartSec: 4.12,
    typeEndSec: 7.45,
    caretColor: "#fb7185",
    zoomTarget: 1.28,
    squiggle: { startCol: 20, endCol: 30, tone: "error" },
    badge: {
      text: "buried alive",
      icon: "!",
      tone: "error",
      delayAfterTypeSec: 0.25,
    },
  },
  {
    id: "blank-4",
    lineNumber: 4,
    tokens: [{ text: "", type: "comment" }],
    typeStartSec: 9.5,
    typeEndSec: 9.6,
    caretColor: "#64748b",
    zoomTarget: 1.14,
  },
  {
    id: "chorus-1",
    lineNumber: 5,
    tokens: [
      { text: "  hindiNa", type: "variable" },
      { text: ".", type: "punct" },
      { text: "makalaya", type: "function" },
      { text: "(", type: "punct" },
    ],
    typeStartSec: 9.95,
    typeEndSec: 12.6,
    caretColor: "#38bdf8",
    zoomTarget: 1.42,
    suggestion: { text: "makalaya", acceptAfter: 6 },
    badge: {
      text: "cannot escape",
      icon: "×",
      tone: "error",
      delayAfterTypeSec: 0.3,
    },
  },
  {
    id: "chorus-2",
    lineNumber: 6,
    tokens: [
      { text: "    dinadalaw", type: "method" },
      { text: ".", type: "punct" },
      { text: "mo", type: "function" },
      { text: "(", type: "punct" },
      { text: '"ko"', type: "string" },
      { text: ", ", type: "punct" },
      { text: "bawatGabi", type: "variable" },
      { text: "));", type: "punct" },
    ],
    typeStartSec: 14.55,
    typeEndSec: 17.7,
    caretColor: "#c084fc",
    zoomTarget: 1.32,
  },
  {
    id: "chorus-3",
    lineNumber: 7,
    tokens: [
      { text: "  wala", type: "keyword" },
      { text: ".", type: "punct" },
      { text: "mang", type: "method" },
      { text: "(", type: "punct" },
      { text: '"nakikita"', type: "string" },
      { text: ");", type: "punct" },
    ],
    typeStartSec: 19.15,
    typeEndSec: 21.8,
    caretColor: "#38bdf8",
    zoomTarget: 1.4,
    badge: {
      text: "phantom trace",
      icon: "!",
      tone: "warn",
      delayAfterTypeSec: 0.25,
    },
  },
  {
    id: "chorus-4",
    lineNumber: 8,
    tokens: [
      { text: "    haplosMoy", type: "variable" },
      { text: ".", type: "punct" },
      { text: "ramdam", type: "function" },
      { text: "(", type: "punct" },
      { text: '"pa rin"', type: "string" },
      { text: ", ", type: "punct" },
      { text: "saDilim", type: "keyword" },
      { text: ");", type: "punct" },
    ],
    typeStartSec: 23.8,
    typeEndSec: 27.1,
    caretColor: "#fb7185",
    zoomTarget: 1.28,
    squiggle: { startCol: 32, endCol: 39, tone: "warn" },
  },
  {
    id: "chorus-5",
    lineNumber: 9,
    tokens: [
      { text: "  hindiNa", type: "variable" },
      { text: ".", type: "punct" },
      { text: "nananaginip", type: "function" },
      { text: "(", type: "punct" },
    ],
    typeStartSec: 28.4,
    typeEndSec: 31.3,
    caretColor: "#c084fc",
    zoomTarget: 1.42,
    suggestion: { text: "nananaginip", acceptAfter: 7 },
  },
  {
    id: "chorus-6",
    lineNumber: 10,
    tokens: [
      { text: "    hindiNa", type: "variable" },
      { text: ".", type: "punct" },
      { text: "ma", type: "method" },
      { text: "(", type: "punct" },
      { text: '"makagising"', type: "string" },
      { text: "));", type: "punct" },
    ],
    typeStartSec: 33.0,
    typeEndSec: 36.1,
    caretColor: "#fb7185",
    zoomTarget: 1.32,
    squiggle: { startCol: 15, endCol: 27, tone: "error" },
    badge: {
      text: "warn: same loop",
      icon: "!",
      tone: "warn",
      delayAfterTypeSec: 0.22,
    },
  },
  {
    id: "chorus-7",
    lineNumber: 11,
    tokens: [
      { text: "  pasindi", type: "function" },
      { text: ".", type: "punct" },
      { text: "na", type: "method" },
      { text: "(", type: "punct" },
      { text: '"ng ilaw"', type: "string" },
      { text: ");", type: "punct" },
    ],
    typeStartSec: 37.6,
    typeEndSec: 40.4,
    caretColor: "#fbbf24",
    zoomTarget: 1.38,
    badge: {
      text: "ignite light",
      icon: "✦",
      tone: "light",
      delayAfterTypeSec: 0.2,
    },
  },
  {
    id: "chorus-8",
    lineNumber: 12,
    tokens: [
      { text: "  return ", type: "keyword" },
      { text: "minumulto", type: "function" },
      { text: ".", type: "punct" },
      { text: "na", type: "method" },
      { text: "(", type: "punct" },
      { text: '"ko"', type: "string" },
      { text: ", ", type: "punct" },
      { text: "() => ", type: "operator" },
      { text: "damdaminKo", type: "variable" },
      { text: ");", type: "punct" },
    ],
    typeStartSec: 42.25,
    typeEndSec: 45.65,
    caretColor: "#fb7185",
    zoomTarget: 1.05,
    squiggle: { startCol: 9, endCol: 18, tone: "error" },
    badge: {
      text: "haunted by feelings",
      icon: "x",
      tone: "error",
      delayAfterTypeSec: 0.2,
    },
  },
  {
    id: "chorus-9",
    lineNumber: 13,
    tokens: [{ text: "  // ng damdamin ko...", type: "comment" }],
    typeStartSec: 46.35,
    typeEndSec: 47.45,
    caretColor: "#94a3b8",
    zoomTarget: 1.06,
  },
  {
    id: "fn-close",
    lineNumber: 14,
    tokens: [{ text: "}", type: "punct" }],
    typeStartSec: 47.45,
    typeEndSec: 47.65,
    caretColor: "#c792ea",
    zoomTarget: 1.02,
  },
];

export const getLinePlainText = (line: CodeLineSpec): string =>
  line.tokens.map((t) => t.text).join("");

export const getSuggestionColumns = (line: CodeLineSpec) => {
  if (!line.suggestion) return undefined;

  const { text, acceptAfter } = line.suggestion;
  const start = getLinePlainText(line).indexOf(text);
  if (start < 0) return undefined;

  return { text, start, accept: start + acceptAfter, end: start + text.length };
};

const LINE_LENGTHS = CODE_LINES.map((line) => getLinePlainText(line).length);

export const getTypingProgress = (
  line: CodeLineSpec,
  timeSec: number,
): number => {
  const progress = Math.max(
    0,
    Math.min(
      1,
      (timeSec - line.typeStartSec) / (line.typeEndSec - line.typeStartSec),
    ),
  );
  // Keep a steady run through the middle with a short ease into and out of typing.
  const ease = 0.12;
  if (progress < ease) return progress ** 2 / (2 * ease * (1 - ease));
  if (progress > 1 - ease)
    return 1 - (1 - progress) ** 2 / (2 * ease * (1 - ease));
  return (progress - ease / 2) / (1 - ease);
};

export type TypingSnapshot = {
  readonly visibleCharsPerLine: readonly number[];
  readonly activeIndex: number;
  readonly caretLineIndex: number;
  readonly caretCol: number;
  readonly caretColor: string;
  readonly zoomTarget: number;
  readonly isTyping: boolean;
};

/**
 * Computes exact typed character count and active caret coordinates at time `t`.
 */
export const getTypingSnapshot = (timeSec: number): TypingSnapshot => {
  const visibleCharsPerLine: number[] = [];
  let activeIndex = 0;
  let caretLineIndex = 0;
  let caretCol = 0;
  let isTyping = false;

  for (let i = 0; i < CODE_LINES.length; i++) {
    const line = CODE_LINES[i];
    const totalChars = LINE_LENGTHS[i];

    if (timeSec < line.typeStartSec) {
      visibleCharsPerLine.push(0);
      continue;
    }

    if (timeSec >= line.typeEndSec) {
      visibleCharsPerLine.push(totalChars);
      activeIndex = i;
      caretLineIndex = i;
      caretCol = totalChars;
      continue;
    }

    const column = getTypingProgress(line, timeSec) * totalChars;
    const suggestion = getSuggestionColumns(line);
    const chars =
      suggestion && column >= suggestion.accept
        ? Math.max(suggestion.end, Math.ceil(column))
        : Math.ceil(column);
    visibleCharsPerLine.push(chars);
    activeIndex = i;
    caretLineIndex = i;
    caretCol = chars;
    isTyping = true;
  }

  const activeLine = CODE_LINES[activeIndex];
  return {
    visibleCharsPerLine,
    activeIndex,
    caretLineIndex,
    caretCol,
    caretColor: activeLine.caretColor,
    zoomTarget: activeLine.zoomTarget,
    isTyping,
  };
};

const FOCUS_LINES = CODE_LINES.flatMap((line, index) =>
  LINE_LENGTHS[index] > 0 ? [{ line, index, length: LINE_LENGTHS[index] }] : [],
);

export const getTypingFocus = (timeSec: number) => {
  let focusLine = 0;
  let cameraLine = 0;
  let cameraColumn = 0;

  for (let i = 0; i < FOCUS_LINES.length; i++) {
    const { line, index, length } = FOCUS_LINES[i];
    const previous = FOCUS_LINES[i - 1]?.line;
    const column = getTypingProgress(line, timeSec + 0.15) * length;
    const shortLead = previous?.badge !== undefined || i === 1;
    const lead = shortLead ? 0.72 : 1.04;
    const focusBlend = previous
      ? smoothRamp(line.typeStartSec - lead, line.typeStartSec + 0.24, timeSec)
      : 1;
    const travel = previous
      ? smoothRamp(
          line.typeStartSec - lead - (shortLead ? 0.08 : 0.19),
          line.typeStartSec + 0.24,
          timeSec,
        )
      : 1;
    // Begin the tilt before the last word lands. Save the lateral move for
    // the gap so the trailing text and its diagnostic stay readable.
    const lean = previous
      ? (1 - travel) *
        0.23 *
        smoothRamp(
          previous.typeEndSec - 0.64,
          previous.typeEndSec + 0.18,
          timeSec,
        )
      : 0;

    focusLine += (index - focusLine) * focusBlend;
    cameraLine += (index - cameraLine) * (travel + lean);
    cameraColumn += (column - cameraColumn) * (travel + lean * 0.14);
  }

  return { focusLine, cameraLine, cameraColumn };
};
