import {
  CLIMAX_SEC,
  TERMINAL_ARRIVAL_SEC,
  getTypingFocus,
  smoothRamp,
} from "./multoCodeTimeline";

// Time, zoom, pitch, yaw, roll, and horizontal framing offset in editor pixels.
const CAMERA_KEYS = [
  // The opening finds the cursor, then leans into the first phrase.
  [0, 0.96, 8, -7, -2.8, 260],
  [0.82, 1.56, 8, -9, -3.4, 105],
  [3.24, 1.94, 7, -6, -2.2, -65],
  [4.25, 1.83, 6, 5, 1.6, 44],
  [6.95, 2.03, 7, 9, 3.3, -65],
  [8.42, 1.35, 5, 5, 1.5, 92],
  [9.48, 1.24, 5, 2, 0.5, 10],

  // The chorus arrives decisively and then holds through the next phrase.
  [10.56, 2.26, 7, -10, -3.2, -30],
  [12.35, 2.18, 7, -8, -2.6, -72],
  [13.66, 1.48, 6, -4, -1.2, 94],
  [15.28, 1.91, 6, 3, 1.1, -18],
  [17.68, 2.02, 6, 6, 2.1, -56],
  [18.65, 1.76, 5, 4, 1.1, -15],
  [20.1, 2.14, 8, -6, -2.0, -46],
  [21.7, 2.1, 7, -7, -2.2, -64],
  [22.9, 1.43, 5, -3, -0.8, 104],

  // The middle opens up before tightening again on the repeated phrase.
  [24.66, 1.8, 6, 4, 1.8, -29],
  [27.16, 1.89, 5, 6, 2.3, -52],
  [28.2, 1.7, 5, 3, 0.8, -6],
  [29.72, 2.18, 7, -4, -1.5, -43],
  [31.22, 2.34, 7, -8, -2.8, -75],
  [32.62, 1.7, 5, -3, -0.9, -10],
  [34.08, 2.12, 6, 6, 2.1, -42],
  [35.8, 2.18, 6, 8, 2.7, -62],
  [36.92, 1.4, 5, 4, 1.2, 104],

  // Bank into the terminal and let the lens settle on the prompt.
  [38.58, 1.95, 6, -3, -1.2, -35],
  [40.28, 2.07, 5, 3, 0.9, -43],
  [41.55, 1.55, 5, 5, 1.5, 94],
  [43.05, 2.3, 7, -8, -2.7, -42],
  [44.85, 2.15, 6, -6, -2.0, -57],
  [45.46, 2.15, 6, -7.2, -2.6, -40],
  [46.12, 2.19, 10, 4, 2.4, -14],
  [TERMINAL_ARRIVAL_SEC, 2.225, 3, 1, 0.4, 0],
  [48.5, 2.235, 2, 0.4, 0.15, 0],
] as const;

type CameraChannel = 1 | 2 | 3 | 4 | 5;

const slope = (index: number, channel: CameraChannel) => {
  const from = CAMERA_KEYS[index];
  const to = CAMERA_KEYS[index + 1];
  return (to[channel] - from[channel]) / (to[0] - from[0]);
};

const tangent = (index: number, channel: CameraChannel) => {
  if (index === 0 || index === CAMERA_KEYS.length - 1) return 0;

  const before = slope(index - 1, channel);
  const after = slope(index, channel);
  // Carry velocity through a keyframe in the same direction, without overshoot.
  return before * after > 0 ? (2 * before * after) / (before + after) : 0;
};

const sampleCamera = (timeSec: number) => {
  const nextIndex = CAMERA_KEYS.findIndex(([time]) => time > timeSec);
  const index =
    nextIndex === -1 ? CAMERA_KEYS.length - 2 : Math.max(0, nextIndex - 1);
  const from = CAMERA_KEYS[index];
  const to = CAMERA_KEYS[index + 1];
  const span = to[0] - from[0];
  const u = Math.max(0, Math.min(1, (timeSec - from[0]) / span));
  const u2 = u * u;
  const u3 = u2 * u;

  const sample = (channel: CameraChannel) =>
    (2 * u3 - 3 * u2 + 1) * from[channel] +
    (u3 - 2 * u2 + u) * span * tangent(index, channel) +
    (-2 * u3 + 3 * u2) * to[channel] +
    (u3 - u2) * span * tangent(index + 1, channel);

  return {
    zoom: sample(1),
    rotX: sample(2),
    rotY: sample(3),
    rotZ: sample(4),
    slide: sample(5),
  };
};

const mix = (from: number, to: number, amount: number) =>
  from + (to - from) * amount;

const FINAL_PHRASE_FOCUS = getTypingFocus(CLIMAX_SEC + 3.38);
const TERMINAL_MOVE_START_SEC = CLIMAX_SEC + 3.12;

export const evaluateCameraPose = ({
  timeSec,
  charWidth,
  lineHeight,
  gutterWidth,
  codeTop,
  terminalCenter,
}: {
  readonly timeSec: number;
  readonly charWidth: number;
  readonly lineHeight: number;
  readonly gutterWidth: number;
  readonly codeTop: number;
  readonly terminalCenter: { readonly x: number; readonly y: number };
}) => {
  const shot = sampleCamera(timeSec);
  const focus = getTypingFocus(timeSec);
  const terminalFocus = smoothRamp(
    TERMINAL_MOVE_START_SEC,
    TERMINAL_ARRIVAL_SEC,
    timeSec,
  );
  // The camera drops toward the panel before swinging inward to the prompt.
  const arc = 4 * terminalFocus * (1 - terminalFocus);
  const drift = (1 - terminalFocus) * smoothRamp(1, 1.9, shot.zoom);
  const holdLyric = smoothRamp(
    TERMINAL_MOVE_START_SEC,
    CLIMAX_SEC + 3.4,
    timeSec,
  );
  const trackedColumn = mix(focus.column, FINAL_PHRASE_FOCUS.column, holdLyric);

  return {
    camX:
      mix(
        gutterWidth + trackedColumn * charWidth + shot.slide,
        terminalCenter.x,
        terminalFocus,
      ) +
      arc * 62 +
      Math.sin(timeSec * 1.17) * 2.4 * drift,
    camY:
      mix(
        codeTop +
          (mix(focus.line, FINAL_PHRASE_FOCUS.line, holdLyric) + 0.5) *
            lineHeight,
        terminalCenter.y,
        terminalFocus,
      ) +
      arc * 76 +
      Math.sin(timeSec * 0.79 + 0.4) * 2 * drift,
    zoom: shot.zoom,
    rotX: shot.rotX,
    rotY: shot.rotY,
    rotZ: shot.rotZ + Math.sin(timeSec * 0.82) * 0.16 * drift,
    focusLine: focus.line,
    focusDepth: smoothRamp(1, 2.2, shot.zoom),
    terminalFocus,
  };
};
