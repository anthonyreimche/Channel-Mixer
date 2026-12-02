// What the panel's mode controls do to the edit, as Ansel's channelmixerrgb.c
// mode callbacks do it: entering a mode that can't represent the matrix is
// refused; entering Primaries or White-preserving writes the effective matrix
// into the rows and turns their normalization off, since those modes describe
// the matrix as applied; a reduced-mode slider rebuilds the matrix from all of
// the mode's values. Simple keeps the rows normalized: its matrices already
// sum to 1 per row.

import { asBasis, effectiveMatrix, type Basis, type Mat3, type Params, type Vec3 } from "./model";
import {
  MODE_EPS,
  primariesToMatrix,
  readMode,
  simpleToMatrix,
  whitePreservingToMatrix,
  type MixerMode,
  type MixerRows,
  type Primaries,
} from "./modes";
import type { Held, ModeValues } from "./store";

/** Two matrices the same to well within the modes' own round-trip tolerance. */
const MATCH_EPS = 1e-6;
const sameMatrix = (a: Mat3, b: Mat3) => a.every((v, i) => Math.abs(v - b[i]) <= MATCH_EPS);

// Each notice fits one line of the kit's hint in a mask's copy, the narrowest
// place it shows (the Masking card's 180px body), at Larger text too: 27
// characters. A slider's notice shows under its own section, so it can name the
// section's sliders by their labels.
export const NOTICES: Record<Exclude<MixerMode, "complete">, string> = {
  simple: "Turn every Normalize on.",
  primaries: "This mixer has no inverse.",
  "white-preserving": "This mixer moves the white.",
};

/** A normalized row summing to 0 is applied as it is, so it isn't normalized. */
export const SIMPLE_ZERO_ROW_NOTICE = "A row sums to 0.";

/** Primaries places each column by its chromaticity, which a column summing
 *  to 0 doesn't have. */
export const PRIMARIES_ZERO_COLUMN_NOTICE = "A column sums to 0.";

/** The rows' sums add up to the white, whose brightness is the gain: for
 *  entering Primaries, and for a Gain at or below 0. */
export const PRIMARIES_BELOW_BLACK_NOTICE = "White must be above black.";

export const DEGENERATE_NOTICE = "That collapses the mixer.";

/** At purity 1 a primary turned 120° or more sits on the far edge of the
 *  gamut, in line with the other two primaries, so the mixer has no inverse. */
export const FAR_EDGE_NOTICE = "Hue needs a Purity ≠ 1.";

/** For a mode slider that can't change the matrix as it stands, when what it
 *  waits on has no name of its own. */
export const INERT_NOTICE = "That has no effect now.";

const rowsOf = (p: Params): MixerRows => ({
  red: p.red,
  green: p.green,
  blue: p.blue,
  normalize: [p.normalizeRed, p.normalizeGreen, p.normalizeBlue],
});

const rowPatch = (m: Mat3): Pick<Params, "red" | "green" | "blue"> => ({
  red: [m[0], m[1], m[2]] as Vec3,
  green: [m[3], m[4], m[5]] as Vec3,
  blue: [m[6], m[7], m[8]] as Vec3,
});

const NORMALIZE_OFF = { normalizeRed: false, normalizeGreen: false, normalizeBlue: false } as const;

function holdFrom(p: Params, mode: Exclude<MixerMode, "complete">): { held: Held | null; ok: boolean } {
  const basis = asBasis(p.basis);
  const read = readMode(mode, rowsOf(p), basis);
  if (read.mode === "complete" || !read.ok) return { held: null, ok: false };
  const values = { mode: read.mode, values: read.values } as ModeValues;
  return { held: { values, matrix: read.matrix, basis }, ok: true };
}

/** Whether `h` holds values of `mode` that make `matrix` in `basis`. */
const makes = (h: Held, mode: MixerMode, basis: Basis, matrix: Mat3) =>
  h.values.mode === mode && h.basis === basis && sameMatrix(h.matrix, matrix);

/** The values the mode's sliders show for this edit: the held ones while they
 *  still make the edit's matrix in its basis, else the latest of `recent`
 *  that do (an undo or redo back to a step the panel set), else read from the
 *  matrix. Reading picks one of the values that make it, which needn't be the
 *  ones the step was set with. Null when the mode can't show the matrix. */
export function shownValues(p: Params, mode: MixerMode, held: Held | null, recent: readonly Held[] = []): Held | null {
  if (mode === "complete") return null;
  const basis = asBasis(p.basis);
  const matrix = effectiveMatrix(p);
  if (held && makes(held, mode, basis, matrix)) return held;
  return recent.find((h) => makes(h, mode, basis, matrix)) ?? holdFrom(p, mode).held;
}

/** As many undo steps as a session is likely to walk back. */
const RECENT_LIMIT = 64;

/** `held` first in `recent`, which keeps one entry per mode, basis and matrix. */
export function remember(recent: readonly Held[], held: Held): Held[] {
  const kept = recent.filter((h) => !makes(h, held.values.mode, held.basis, held.matrix));
  return [held, ...kept].slice(0, RECENT_LIMIT);
}

export type SwitchResult =
  | { ok: true; held: Held | null; patch: Partial<Params> | null }
  | { ok: false; notice: string };

function refusal(p: Params, mode: Exclude<MixerMode, "complete">): string {
  if (mode === "simple") {
    const normalized = p.normalizeRed && p.normalizeGreen && p.normalizeBlue;
    return normalized ? SIMPLE_ZERO_ROW_NOTICE : NOTICES.simple;
  }
  if (mode !== "primaries") return NOTICES[mode];
  const m = effectiveMatrix(p);
  const zeroColumn = [0, 1, 2].some((c) => Math.abs(m[c] + m[3 + c] + m[6 + c]) < MODE_EPS);
  if (zeroColumn) return PRIMARIES_ZERO_COLUMN_NOTICE;
  return m.reduce((sum, v) => sum + v, 0) > 0 ? NOTICES.primaries : PRIMARIES_BELOW_BLACK_NOTICE;
}

/** Entering `mode` takes the values shownValues picks, so a trip to Complete
 *  and back keeps the ones the panel set. A mode that can't read the matrix
 *  is refused even when a remembered step makes it. */
export function switchMode(p: Params, mode: MixerMode, kept: Held | null = null, recent: readonly Held[] = []): SwitchResult {
  if (mode === "complete") return { ok: true, held: null, patch: null };
  const held = holdFrom(p, mode).ok ? shownValues(p, mode, kept, recent) : null;
  if (!held) return { ok: false, notice: refusal(p, mode) };
  if (mode === "simple") return { ok: true, held, patch: null };
  const changed =
    p.normalizeRed || p.normalizeGreen || p.normalizeBlue || !sameRows(p, held.matrix);
  return { ok: true, held, patch: changed ? { ...NORMALIZE_OFF, ...rowPatch(held.matrix) } : null };
}

const sameRows = (p: Params, m: Mat3) => [...p.red, ...p.green, ...p.blue].every((v, i) => v === m[i]);

/** A refused edit: `unchanged` for the value the slider already holds, `inert`
 *  for one that leaves the matrix as it is (held, it would show a value the
 *  edit doesn't carry, which no undo step restores), `below-black` for a
 *  Primaries gain at or below 0, `far-edge` for a Primaries hue that a purity
 *  other than 1 would take, `degenerate` for another value the mode can't
 *  build a matrix from. */
export type EditResult =
  | { ok: true; held: Held; patch: Partial<Params> }
  | { ok: false; why: "unchanged" | "inert" | "below-black" | "far-edge" | "degenerate" };

const PRIMARY_PURITY: Readonly<Record<string, keyof Primaries>> = {
  redHue: "redPurity",
  greenHue: "greenPurity",
  blueHue: "bluePurity",
};

/** Half the Purity slider's step: a purity within it of 1 shows as 1. */
const PURITY_HALF_STEP = 0.0005;

/** Whether `field`, a primary's hue refused at `values`, sits on the far edge:
 *  its purity shows as 1, and a purity either side of it takes the hue. */
function onFarEdge(basis: Basis, values: Primaries, field: string): boolean {
  const purity = PRIMARY_PURITY[field];
  if (!purity || Math.abs(values[purity] - 1) > PURITY_HALF_STEP) return false;
  return [0.99, 1.01].some((v) => primariesToMatrix(basis, { ...values, [purity]: v }) !== null);
}

/** One mode slider moved to `value`, the mode's other values as held. */
export function editMode(p: Params, held: Held, field: string, value: number): EditResult {
  const basis = asBasis(p.basis);
  const v = held.values;
  const before: Readonly<Record<string, number>> = v.values;
  if (before[field] === value) return { ok: false, why: "unchanged" };
  let matrix: Mat3 | null;
  let values: ModeValues;
  if (v.mode === "simple") {
    values = { mode: "simple", values: { ...v.values, [field]: value } };
    matrix = simpleToMatrix(values.values);
  } else if (v.mode === "primaries") {
    values = { mode: "primaries", values: { ...v.values, [field]: value } };
    if (!(values.values.gain > 0)) return { ok: false, why: "below-black" };
    matrix = primariesToMatrix(basis, values.values);
    if (!matrix && onFarEdge(basis, values.values, field)) return { ok: false, why: "far-edge" };
  } else {
    values = { mode: "white-preserving", values: { ...v.values, [field]: value } };
    matrix = whitePreservingToMatrix(basis, values.values);
  }
  if (!matrix) return { ok: false, why: "degenerate" };
  const patch = v.mode === "simple" ? rowPatch(matrix) : { ...NORMALIZE_OFF, ...rowPatch(matrix) };
  // The held matrix is what the edit will apply: Simple's rows stay
  // normalized, which leaves them unchanged to within a rounding.
  const applied = effectiveMatrix({ ...p, ...patch });
  if (sameMatrix(applied, held.matrix)) return { ok: false, why: "inert" };
  return { ok: true, held: { values, matrix: applied, basis }, patch };
}
