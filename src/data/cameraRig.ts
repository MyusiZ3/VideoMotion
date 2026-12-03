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
  // Orbit close to the caret while "buhay pa" is being typed, then open for the badge.
  [5.2, 2.24, 8, 20, 1.9, -22],
  [6.62, 2.91, 9, 56, 3.2, -49],
  [7.38, 2.68, 8, 48, 2.7, -37],
  [8.6, 1.77, 7, 25, 1.6, 91],
  [9.62, 1.24, 5, 7, 0.5, 10],

  // The chorus arrives decisively and then holds through the next phrase.
  [10.56, 2.26, 7, -10, -3.2, -30],
  [12.35, 2.18, 7, -8, -2.6, -72],
  [13.66, 1.48, 6, -4, -1.2, 94],
  // A low pass under the second chorus line.
  [15.18, 2.06, 23, 5, 1.1, -24],
  [16.5, 2.71, 42, 11, 1.8, -46],
  [17.58, 2.52, 34, 7, 1.4, -54],
  [18.85, 1.78, 13, 2, 0.6, -15],
  // Mirror the orbit during "nakikita", keeping the angle through the diagnostic.
  [20.04, 2.53, 8, -30, -2.0, -44],
  [21.12, 2.98, 10, -54, -2.6, -52],
  [22.17, 2.32, 9, -45, -2.1, 73],
  [23.46, 1.62, 7, -20, -0.8, 20],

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

  // Dip under the editor as the light turns warm.
  [38.58, 2.19, 24, -7, -1.6, -36],
  [39.66, 2.73, 42, -10, -1.8, -47],
  [40.61, 2.46, 34, -3, -0.7, 26],
  [41.79, 1.62, 13, 4, 0.7, 87],
  [43.05, 2.3, 7, -8, -2.7, -42],
  [44.85, 2.15, 6, -6, -2.0, -57],
  // Carry the low angle into the first command and unwind across the push.
  [45.46, 2.25, 23, -7.2, -2.6, -40],
  [46.25, 2.27, 44, 13, 4.5, -14],
  [TERMINAL_ARRIVAL_SEC, 2.28, 32, 5, 1.7, 0],
  [47.54, 2.29, 15, 1.6, 0.7, 0],
  [48.5, 2.3, 3, 0.4, 0.15, 0],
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
  const float =
    smoothRamp(0.95, 1.7, shot.zoom) *
    (1 - smoothRamp(CLIMAX_SEC + 2.56, TERMINAL_MOVE_START_SEC, timeSec));
  const holdLyric = smoothRamp(
    TERMINAL_MOVE_START_SEC,
    CLIMAX_SEC + 3.4,
    timeSec,
  );
  const trackedColumn = mix(
    focus.cameraColumn,
    FINAL_PHRASE_FOCUS.cameraColumn,
    holdLyric,
  );
  const trackedLine = mix(
    focus.cameraLine,
    FINAL_PHRASE_FOCUS.cameraLine,
    holdLyric,
  );

  return {
    camX:
      mix(
        gutterWidth + trackedColumn * charWidth + shot.slide,
        terminalCenter.x,
        terminalFocus,
      ) +
      arc * 62 +
      (Math.sin(timeSec * 0.96 + 0.4) * 6 + Math.sin(timeSec * 1.71) * 2.8) *
        float,
    camY:
      mix(
        codeTop + (trackedLine + 0.5) * lineHeight,
        terminalCenter.y,
        terminalFocus,
      ) +
      arc * 76 +
      (Math.sin(timeSec * 0.63 + 1.2) * 11 + Math.sin(timeSec * 1.3) * 3.5) *
        float,
    zoom: shot.zoom * (1 + Math.sin(timeSec * 1.28 + 0.7) * 0.009 * float),
    rotX: shot.rotX + Math.sin(timeSec * 0.81 + 1.1) * 0.9 * float,
    rotY: shot.rotY + Math.sin(timeSec * 0.73) * 1.15 * float,
    rotZ: shot.rotZ + Math.sin(timeSec * 1.13) * 0.38 * float,
    focusLine: focus.focusLine,
    focusDepth: smoothRamp(1, 2.2, shot.zoom),
    terminalFocus,
  };
};
