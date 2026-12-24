/** Kairo launch film v2 — config only. Everything visual comes from the scene library (./scenes). */
import React from "react";
import { KAIRO } from "./brand";
import { FilmSpec, Film } from "./Film";
import { KairoHome } from "./screens/KairoScreens";
import { tween } from "./motion";

export const KAIRO_FILM: FilmSpec = {
  brand: KAIRO,
  fps: 60,
  bpm: 118.5,
  downbeat: 19,
  frames: 1680,
  overlap: 8,
  music: { src: "kairo-film-bed.wav", volume: 0.85 },
  scenes: [
    {
      scene: "OpeningTitle",
      bars: 3,
      props: {
        words: [
          { text: "Your", at: 11 },
          { text: "money,", at: 41 },
          { text: "moving.", at: 133, accent: true },
        ],
        floodAt: 254,
      },
    },
    {
      scene: "PhoneHero",
      bars: 2,
      props: {
        width: 470,
        y: 540,
        screen: (f: number) => (
          <KairoHome balance={Math.round(tween(f, 78, 175, 11239.86, 12480.36, "settle") * 100) / 100} chart={tween(f, 84, 190, 0, 1, "settle")} />
        ),
      },
    },
    {
      scene: "BigNumber",
      bars: 1,
      props: {
        label: "Total balance",
        from: 11239.86,
        to: 12480.36,
        change: "€1,240.50 this month",
        series: [12, 18, 15, 22, 20, 28, 26, 33, 30, 38, 36, 44, 41, 52, 49, 58, 63, 60, 70, 76],
      },
    },
    {
      scene: "InputPill",
      bars: 2,
      props: {
        title: "Marco Rossi",
        subtitle: "IT60 •••• 4821",
        initials: "MR",
        steps: ["4", "42", "425", "4,250", "42,500"],
        typeAt: [30, 61, 91, 122, 152],
        pressAt: 213,
        footnote: "Arrives instantly · No fees",
      },
    },
    { scene: "ConfirmGlyph", bars: 1, props: { doneAt: 58, line: "Only you." } },
    {
      scene: "DonutBreakdown",
      bars: 2,
      props: {
        headline: ["Every euro,", "explained."],
        caption: "spent in September",
        slices: [
          { name: "Housing", value: 1250, color: KAIRO.accent },
          { name: "Food & drink", value: 684, color: KAIRO.accentHi },
          { name: "Transport", value: 412, color: "#FFB38A" },
          { name: "Subscriptions", value: 298, color: KAIRO.accentLo },
          { name: "Other", value: 570, color: "#5A5A5E" },
        ],
      },
    },
    { scene: "LogoEnd", bars: 3, props: { taglineAt: 113, fadeOutAt: 284 } },
  ],
};

export const KairoFilmV2: React.FC = () => <Film spec={KAIRO_FILM} />;
