import type React from "react";
import { Composition } from "remotion";
import { MultoReff, multoReffSchema } from "./MultoReff";
import { SpotifyWrapped, wrappedDuration, wrappedFps } from "./SpotifyWrapped";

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
          editorTitle: "multo.ts",
        }}
      />
      <Composition
        id="SpotifyWrapped"
        component={SpotifyWrapped}
        durationInFrames={wrappedDuration * wrappedFps}
        fps={wrappedFps}
        width={1080}
        height={1920}
      />
    </>
  );
};
