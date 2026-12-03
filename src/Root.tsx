import type React from "react";
import { Composition } from "remotion";
import { MultoReff, multoReffSchema } from "./MultoReff";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="MultoReff"
        component={MultoReff}
        durationInFrames={5820}
        fps={120}
        width={1080}
        height={1920}
        schema={multoReffSchema}
        defaultProps={{
          artist: "Cup of Joe",
          songTitle: "Multo",
          primaryAccent: "#7c3aed",
          secondaryAccent: "#38bdf8",
          particleIntensity: 1,
          showHud: true,
        }}
      />
    </>
  );
};
