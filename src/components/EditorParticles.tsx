import type React from "react";
import { AbsoluteFill, interpolateColors, random } from "remotion";

const makeMotes = (layer: "around" | "front", count: number) =>
  Array.from({ length: count }, (_, index) => {
    const sample = (field: string) =>
      random(`multo/${layer}/${index}/${field}`);
    const edge = index % 2 === 0;
    return {
      id: index,
      x:
        layer === "front"
          ? (edge ? 0.04 : 0.78) + sample("x") * 0.18
          : sample("x"),
      y:
        layer === "front"
          ? 0.46 + sample("y") * 0.44
          : 0.12 + sample("y") * 0.76,
      phase: sample("phase") * Math.PI * 2,
      size: 0.9 + sample("size") * (layer === "front" ? 3.1 : 2.3),
      pace: 0.23 + sample("pace") * 0.29,
    };
  });

const MOTES = { around: makeMotes("around", 18), front: makeMotes("front", 6) };

export const EditorParticles: React.FC<{
  readonly layer: keyof typeof MOTES;
  readonly timeSec: number;
  readonly width: number;
  readonly height: number;
  readonly cameraYaw: number;
  readonly cameraPitch: number;
  readonly lamp: number;
  readonly beat: number;
}> = ({
  layer,
  timeSec,
  width,
  height,
  cameraYaw,
  cameraPitch,
  lamp,
  beat,
}) => {
  const isFront = layer === "front";
  const tint = interpolateColors(lamp, [0, 1], ["#aabaff", "#ffc695"]);

  return (
    <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
      {MOTES[layer].map(({ id, x, y, phase, size, pace }) => {
        const angle = phase + timeSec * pace;
        const dx =
          Math.sin(angle) * (isFront ? 38 : 23) +
          cameraYaw * (isFront ? -2 : -0.65);
        const dy =
          Math.cos(angle * 0.83) * (isFront ? 60 : 33) +
          (cameraPitch - 6) * (isFront ? -1.25 : -0.42);
        const glimmer = 0.55 + 0.3 * Math.sin(angle * 1.7);
        return (
          <span
            key={id}
            style={{
              position: "absolute",
              left: x * width,
              top: y * height,
              transform: `translate(${dx}px, ${dy}px)`,
              width: size,
              height: size,
              borderRadius: "50%",
              backgroundColor: tint,
              boxShadow: `0 0 ${size * 2.4}px ${tint}`,
              opacity:
                glimmer *
                (isFront ? 0.33 : 0.51) *
                (1 + lamp * 0.28 + beat * 0.16),
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};
