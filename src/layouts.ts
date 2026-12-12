// The reduced modes' sliders, in the panel's order and sections. A slider's
// label is short, to fit core's label column, and its section names what it
// belongs to: "Hue" under "Red primary". Its full name goes in undo steps,
// which are read away from the section; its notice shows under the section.

import {
  decodeCoupling,
  decodeStretch,
  encodeCoupling,
  encodeStretch,
  wrapPi,
  type Primaries,
  type Simple,
  type WhitePreserving,
} from "./modes";

const DEG = Math.PI / 180;

/** One reduced-mode slider: its label and range in display units, and the
 *  conversion between those and the mode's value. */
export interface ModeSlider<K extends string> {
  field: K;
  label: string;
  name: string;
  min: number;
  max: number;
  step: number;
  defaultValue: number;
  show(value: number): number;
  read(shown: number): number;
  /** The notice for a value refused because the slider can't change the
   *  matrix as it stands, when what it waits on can be named. */
  inert?: string;
}

export type Layout<V> = { title?: string; sliders: ModeSlider<Extract<keyof V, string>>[] }[];

// The modes read every hue and rotation as a turn within ±180°, so their
// sliders span all of it: a channel swap reads as a turn of 120°.
const degrees = <K extends string>(field: K, name: string, limit: number): ModeSlider<K> => ({
  field,
  label: name,
  name,
  min: -limit,
  max: limit,
  step: 0.1,
  defaultValue: 0,
  show: (v) => wrapPi(v) / DEG,
  read: (s) => s * DEG,
});

const plain = <K extends string>(field: K, name: string, min: number, max: number, defaultValue: number): ModeSlider<K> => ({
  field,
  label: name,
  name,
  min,
  max,
  step: 0.001,
  defaultValue,
  show: (v) => v,
  read: (s) => s,
});

const percent = <K extends string>(field: K, name: string): ModeSlider<K> => ({
  field,
  label: name,
  name,
  min: -100,
  max: 100,
  step: 0.1,
  defaultValue: 0,
  show: (v) => v * 100,
  read: (s) => s / 100,
});

export const SIMPLE: Layout<Simple> = [
  { sliders: [degrees("theta", "Hue rotation", 180)] },
  {
    title: "Chroma",
    sliders: [
      { ...degrees("psi", "Axes orientation", 90), label: "Orientation", inert: "Orientation needs u ≠ v." },
      { ...plain("stretch1", "u stretch", -1.5, 1.5, 1), show: encodeStretch, read: decodeStretch },
      { ...plain("stretch2", "v stretch", -1.5, 1.5, 1), show: encodeStretch, read: decodeStretch },
    ],
  },
  {
    title: "Achromatic coupling",
    sliders: [
      { ...degrees("couplingHue", "Coupling hue", 180), label: "Hue", inert: "Hue needs an Amount." },
      { ...plain("couplingAmount", "Coupling amount", 0, 1, 0), label: "Amount", show: encodeCoupling, read: decodeCoupling },
    ],
  },
];

const COLOURS = ["red", "green", "blue"] as const;
const PURITY_NEEDED = "Hue needs a Purity above 0.";
const capital = (c: string) => c[0].toUpperCase() + c.slice(1);
// Whole titles, so each reads as one message in another language.
const PRIMARY_TITLES: Record<(typeof COLOURS)[number], string> = {
  red: "Red primary",
  green: "Green primary",
  blue: "Blue primary",
};

export const PRIMARIES: Layout<Primaries> = [
  {
    title: "Achromatic axis",
    sliders: [
      { ...degrees("whiteHue", "White hue", 180), label: "Hue", inert: PURITY_NEEDED },
      { ...plain("whitePurity", "White purity", 0, 2, 0), label: "Purity" },
    ],
  },
  ...COLOURS.map((c) => ({
    title: PRIMARY_TITLES[c],
    sliders: [
      { ...degrees(`${c}Hue`, `${capital(c)} hue`, 180), label: "Hue", inert: PURITY_NEEDED },
      { ...plain(`${c}Purity`, `${capital(c)} purity`, 0, 2, 1), label: "Purity" },
    ],
  })),
  // At or below 0 the white, and every colour with it, sits at or below
  // black, so the gain starts one step above it.
  { title: "Gain correction", sliders: [plain("gain", "Gain", 0.001, 8, 1)] },
];

export const WHITE_PRESERVING: Layout<WhitePreserving> = COLOURS.map((c) => ({
  title: PRIMARY_TITLES[c],
  sliders: [
    { ...degrees(`${c}Rotation`, `${capital(c)} rotation`, 180), label: "Rotation" },
    { ...percent(`${c}Saturation`, `${capital(c)} saturation`), label: "Saturation" },
  ],
}));
