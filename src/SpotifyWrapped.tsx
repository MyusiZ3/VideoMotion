import { Audio, Video } from "@remotion/media";
import { AbsoluteFill, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";

export const wrappedFps = 120;
export const wrappedDuration = 57;
const frameAt = (seconds: number) => Math.round(seconds * wrappedFps);
const memoryIn = frameAt(30.05);
const memoryOut = frameAt(38.95);
const ink = "#131814";
const ice = "#f1f3e9";

const captions: ReadonlyArray<readonly [number, number, string]> = [
  [0, 2.53, "Pernah nggak, temen yang udah berbulan-bulan nggak ngechat,"],
  [2.78, 5.18, "tiba-tiba muncul tiap Desember cuma buat nanya…"],
  [5.68, 6.99, "“Eh, Wrapped lo mana?”"],
  [7.49, 10.84, "Desember 2015, namanya masih Year in Music."],
  [11.12, 13.68, "Waktu itu Spotify pengin nunjukin dua hal."],
  [13.87, 16.18, "Lagu apa yang paling sering diputar sedunia,"],
  [16.44, 19.21, "dan lagu apa yang paling sering lo putar sendiri."],
  [19.39, 21.76, "Setahun kemudian, namanya jadi Wrapped."],
  [21.94, 23.84, "Di tahun 2019, Wrapped masuk ke aplikasi."],
  [23.98, 25.52, "Hasilnya tinggal lo bagiin ke Story."],
  [25.77, 27.55, "Bayangin lo buka Story temen lama."],
  [27.86, 29.56, "Lagu nomor satunya kok familier."],
  [29.87, 31.83, "Baru dua nada…"],
  [32.16, 34.38, "Ya ampun, ini lagu yang dulu"],
  [34.67, 36.61, "kalian dengerin di angkot."],
  [37.06, 38.55, "Satu earphone dibagi dua."],
  [38.99, 41.37, "Jempol lo yang tadinya mau lanjut malah ngetik,"],
  [41.73, 43.40, "“Lo masih dengerin lagu ini juga?”"],
  [43.87, 46.37, "Tahun ini, lewat Audio Twin, Spotify bahkan bisa"],
  [46.37, 50.02, "nyocokin selera musik lo sama pendengar di negara lain."],
  [50.51, 52.44, "Sekarang coba lihat lagu nomor satu lo."],
  [53.07, 55.65, "Siapa orang pertama yang pengin lo kirimin lagu itu?"],
];

const Caption = ({ s }: { s: number }) => {
  const cue = captions.find(([start, end]) => s >= start && s < end);
  if (!cue) return null;
  return (
    <div style={{
      position: "absolute", bottom: 412, left: 94, right: 142, color: ice,
      fontSize: 39, fontWeight: 650, textAlign: "center", lineHeight: 1.19,
      letterSpacing: -0.65, textShadow: "0 2px 5px #151712",
      WebkitTextStroke: "4px #151712", paintOrder: "stroke fill",
    }}>
      {cue[2]}
    </div>
  );
};

const storyPlate = "media/spotify-wrapped-story.mp4";
const angkotPlate = "media/spotify-wrapped-angkot.mp4";

const Plate = ({ file, trimBefore = 0 }: { file: string; trimBefore?: number }) => (
  <Video
    src={staticFile(file)}
    muted
    trimBefore={trimBefore}
    objectFit="cover"
    style={{ width: "100%", height: "100%" }}
  />
);

export const SpotifyWrapped = () => {
  const frame = useCurrentFrame();
  const s = frame / wrappedFps;
  const brandOpacity = interpolate(s, [0, 0.65, 3.6, 4.35, 54.95, 55.5], [0, 1, 1, 0, 0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ overflow: "hidden", fontFamily: '"Segoe UI", sans-serif', backgroundColor: ink }}>
      <Audio src={staticFile("audio/spotify-wrapped-vo.mp3")} />
      <Audio src={staticFile("audio/spotify-wrapped-sound-design.wav")} />
      <Sequence durationInFrames={memoryIn} name="Desk and record archive">
        <Plate file={storyPlate} />
      </Sequence>
      <Sequence from={memoryIn} durationInFrames={memoryOut - memoryIn} name="Angkot">
        <Plate file={angkotPlate} />
      </Sequence>
      <Sequence from={memoryOut} name="Return, Audio Twin and ending">
        <Plate file={storyPlate} trimBefore={memoryIn} />
      </Sequence>
      <div style={{
        position: "absolute", top: 132, left: 89, fontSize: 25, fontWeight: 700,
        letterSpacing: 1.4, color: ice, opacity: brandOpacity, textShadow: "0 2px 6px #131814",
      }}>
        ArchMotion
      </div>
      <Caption s={s} />
    </AbsoluteFill>
  );
};
