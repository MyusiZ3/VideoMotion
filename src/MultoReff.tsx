import { Audio } from "@remotion/media";
import type React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import { z } from "zod";
import { CodeEditorStage } from "./components/CodeEditorStage";

export const multoReffSchema = z.object({
  editorTitle: z.string(),
});

export type MultoReffProps = z.infer<typeof multoReffSchema>;

export const MultoReff: React.FC<MultoReffProps> = ({ editorTitle }) => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{ backgroundColor: "#020306", overflow: "hidden" }}>
      <Audio src={staticFile("audio/multo-reff.mp3")} />
      <CodeEditorStage frame={frame} editorTitle={editorTitle} />
    </AbsoluteFill>
  );
};
