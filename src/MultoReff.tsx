import { Audio } from "@remotion/media";
import { useWindowedAudioData } from "@remotion/media-utils";
import type React from "react";
import {
  AbsoluteFill,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { z } from "zod";
import { AtmosphericBackground } from "./components/AtmosphericBackground";
import { LyricStage } from "./components/LyricStage";
import { MinimalHud } from "./components/MinimalHud";
import { PhantomOrbitalCore } from "./components/PhantomOrbitalCore";
import { SpectralParticles } from "./components/SpectralParticles";
import { WaveformRibbon } from "./components/WaveformRibbon";
import { CHORUS_DROP_SEC, getBeatPulse } from "./data/multoTimeline";
import { computeAudioBands } from "./utils/audioMetrics";

export const multoReffSchema = z.object({
  artist: z.string(),
  songTitle: z.string(),
  primaryAccent: z.string(),
  secondaryAccent: z.string(),
  particleIntensity: z.number().min(0.2).max(1.5),
  showHud: z.boolean(),
});

export type MultoReffProps = z.infer<typeof multoReffSchema>;

export const MultoReff: React.FC<MultoReffProps> = ({
  artist,
  songTitle,
  primaryAccent,
  secondaryAccent,
  particleIntensity,
  showHud,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const { audioData, dataOffsetInSeconds } = useWindowedAudioData({
    src: staticFile("audio/multo-reff.mp3"),
    frame,
    fps,
    windowInSeconds: 30,
  });

  const bands = computeAudioBands({
    audioData,
    dataOffsetInSeconds,
    frame,
    fps,
  });

  const beatPulse = getBeatPulse(t, 8.5);
  const cameraBreath =
    1 +
    (t >= CHORUS_DROP_SEC ? beatPulse * 0.012 : beatPulse * 0.004) +
    bands.bass * 0.008;

  return (
    <AbsoluteFill style={{ backgroundColor: "#04050b", overflow: "hidden" }}>
      <Audio src={staticFile("audio/multo-reff.mp3")} />

      {/* Camera-reactive stage container */}
      <AbsoluteFill style={{ scale: `${cameraBreath}` }}>
        <AtmosphericBackground
          frame={frame}
          bass={bands.bass}
          mids={bands.mids}
          primaryAccent={primaryAccent}
          secondaryAccent={secondaryAccent}
        />

        <SpectralParticles
          frame={frame}
          highs={bands.highs}
          intensity={particleIntensity}
          primaryAccent={primaryAccent}
          secondaryAccent={secondaryAccent}
        />

        <PhantomOrbitalCore
          frame={frame}
          spectrum={bands.spectrum}
          bass={bands.bass}
          mids={bands.mids}
          primaryAccent={primaryAccent}
          secondaryAccent={secondaryAccent}
        />

        <WaveformRibbon
          audioData={audioData}
          dataOffsetInSeconds={dataOffsetInSeconds}
          frame={frame}
          primaryAccent={primaryAccent}
          secondaryAccent={secondaryAccent}
        />
      </AbsoluteFill>

      {/* Crisp typography & HUD stay locked above subtle camera motion */}
      <LyricStage
        primaryAccent={primaryAccent}
        secondaryAccent={secondaryAccent}
      />

      {showHud ? (
        <MinimalHud
          artist={artist}
          songTitle={songTitle}
          primaryAccent={primaryAccent}
          secondaryAccent={secondaryAccent}
        />
      ) : null}
    </AbsoluteFill>
  );
};
