import { loadFont as loadCormorant } from "@remotion/google-fonts/CormorantGaramond";
import { loadFont as loadJakarta } from "@remotion/google-fonts/PlusJakartaSans";

const cormorantNormal = loadCormorant("normal", {
  weights: ["600", "700"],
  subsets: ["latin"],
});

const cormorantItalic = loadCormorant("italic", {
  weights: ["600", "700"],
  subsets: ["latin"],
});

const jakarta = loadJakarta("normal", {
  weights: ["400", "500", "600", "700", "800"],
  subsets: ["latin"],
});

export const SERIF_FONT = cormorantNormal.fontFamily;
export const SERIF_ITALIC_FONT = cormorantItalic.fontFamily;
export const SANS_FONT = jakarta.fontFamily;
