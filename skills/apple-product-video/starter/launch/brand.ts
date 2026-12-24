/**
 * A product brief: everything the launch modules need to know about the product.
 * Swap this object to make a video for another app; no module hardcodes Kairo.
 */
export type Brand = {
  name: string;
  /** the one loud colour (accent), used on hero words, key UI and the brand moment */
  accent: string;
  /** lighter / deeper variants of the accent for gradients */
  accentHi: string;
  accentLo: string;
  /** quiet plate colour */
  plate: string;
  ink: string;
  dim: string;
  tagline: string;
};

export const KAIRO: Brand = {
  name: "Kairo",
  accent: "#FF5A1F",
  accentHi: "#FF8A4C",
  accentLo: "#C7340B",
  plate: "#050505",
  ink: "#F5F5F7",
  dim: "#86868B",
  tagline: "Money, in motion.",
};
