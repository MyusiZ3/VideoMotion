import { type AudioData, visualizeAudio } from "@remotion/media-utils";

export type AudioBands = {
  readonly bass: number;
  readonly mids: number;
  readonly highs: number;
  readonly overall: number;
  readonly spectrum: readonly number[];
};

const EMPTY_SPECTRUM: readonly number[] = Array.from({ length: 64 }, () => 0);

const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));

const averageRange = (arr: readonly number[], start: number, end: number): number => {
  const s = Math.max(0, start);
  const e = Math.min(arr.length, end);
  if (e <= s) return 0;
  let sum = 0;
  for (let i = s; i < e; i++) {
    sum += arr[i];
  }
  return sum / (e - s);
};

/**
 * Extracts normalized frequency bands and 64-bin spectrum for the given frame.
 */
export const computeAudioBands = ({
  audioData,
  dataOffsetInSeconds,
  frame,
  fps,
}: {
  readonly audioData: AudioData | null;
  readonly dataOffsetInSeconds: number;
  readonly frame: number;
  readonly fps: number;
}): AudioBands => {
  if (!audioData) {
    return {
      bass: 0,
      mids: 0,
      highs: 0,
      overall: 0,
      spectrum: EMPTY_SPECTRUM,
    };
  }

  const raw = visualizeAudio({
    fps,
    frame,
    audioData,
    numberOfSamples: 64,
    optimizeFor: "speed",
    dataOffsetInSeconds,
  });

  // Boost perceptual response softly with sqrt compression
  const spectrum = raw.map((v) => clamp01(Math.pow(v, 0.72) * 1.45));
  const bass = clamp01(averageRange(spectrum, 0, 8) * 1.25);
  const mids = clamp01(averageRange(spectrum, 8, 28) * 1.35);
  const highs = clamp01(averageRange(spectrum, 28, 56) * 1.6);
  const overall = clamp01(bass * 0.45 + mids * 0.4 + highs * 0.15);

  return {
    bass,
    mids,
    highs,
    overall,
    spectrum,
  };
};
