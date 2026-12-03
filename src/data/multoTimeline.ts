export type LyricMotionStyle =
  | "sink"
  | "surge"
  | "ghost"
  | "shimmer"
  | "flare"
  | "climax";

export type LyricLine = {
  readonly id: string;
  readonly startSec: number;
  readonly endSec: number;
  readonly text: string;
  readonly emphasisWords: readonly string[];
  readonly cueLabel: string;
  readonly style: LyricMotionStyle;
};

export const CLIP_DURATION_SEC = 48.5;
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

/**
 * Returns an exponentially decaying 0..1 pulse peaking on each detected beat.
 */
export const getBeatPulse = (timeSec: number, decayRate = 8.5): number => {
  let maxPulse = 0;
  for (let i = 0; i < BEAT_TIMES_SEC.length; i++) {
    const dt = timeSec - BEAT_TIMES_SEC[i];
    if (dt >= 0 && dt < 0.65) {
      const pulse = Math.exp(-dt * decayRate);
      if (pulse > maxPulse) {
        maxPulse = pulse;
      }
    }
  }
  return maxPulse;
};

export const LYRIC_LINES: readonly LyricLine[] = [
  {
    id: "line-1",
    startSec: 0.75,
    endSec: 4.15,
    text: "Ako ay dahan-dahang",
    emphasisWords: ["dahan-dahang"],
    cueLabel: "01 · BUILD-UP",
    style: "sink",
  },
  {
    id: "line-2",
    startSec: 4.15,
    endSec: 9.75,
    text: "Nililibing nang buhay pa",
    emphasisWords: ["Nililibing", "buhay", "pa"],
    cueLabel: "01 · BUILD-UP",
    style: "sink",
  },
  {
    id: "line-3",
    startSec: 9.95,
    endSec: 14.55,
    text: "Hindi na makalaya",
    emphasisWords: ["makalaya"],
    cueLabel: "02 · CHORUS",
    style: "surge",
  },
  {
    id: "line-4",
    startSec: 14.55,
    endSec: 19.15,
    text: "Dinadalaw mo 'ko bawat gabi",
    emphasisWords: ["bawat", "gabi"],
    cueLabel: "02 · CHORUS",
    style: "ghost",
  },
  {
    id: "line-5",
    startSec: 19.15,
    endSec: 23.8,
    text: "Wala mang nakikita",
    emphasisWords: ["nakikita"],
    cueLabel: "02 · CHORUS",
    style: "shimmer",
  },
  {
    id: "line-6",
    startSec: 23.8,
    endSec: 28.4,
    text: "Haplos mo'y ramdam pa rin sa dilim",
    emphasisWords: ["ramdam", "dilim"],
    cueLabel: "02 · CHORUS",
    style: "ghost",
  },
  {
    id: "line-7",
    startSec: 28.4,
    endSec: 33.0,
    text: "Hindi na nananaginip",
    emphasisWords: ["nananaginip"],
    cueLabel: "02 · CHORUS",
    style: "surge",
  },
  {
    id: "line-8",
    startSec: 33.0,
    endSec: 37.6,
    text: "Hindi na ma-makagising",
    emphasisWords: ["ma-makagising"],
    cueLabel: "02 · CHORUS",
    style: "ghost",
  },
  {
    id: "line-9",
    startSec: 37.6,
    endSec: 42.25,
    text: "Pasindi na ng ilaw",
    emphasisWords: ["Pasindi", "ilaw"],
    cueLabel: "03 · IGNITION",
    style: "flare",
  },
  {
    id: "line-10",
    startSec: 42.25,
    endSec: 46.35,
    text: "Minumulto na 'ko ng damdamin ko",
    emphasisWords: ["Minumulto", "damdamin", "ko"],
    cueLabel: "04 · CLIMAX",
    style: "climax",
  },
  {
    id: "line-11",
    startSec: 46.35,
    endSec: 48.5,
    text: "Ng damdamin ko",
    emphasisWords: ["damdamin", "ko"],
    cueLabel: "04 · ECHO",
    style: "climax",
  },
];
