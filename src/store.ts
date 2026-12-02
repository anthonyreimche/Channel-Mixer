// Session state of the panel, not part of the edit: the open tab, the editing
// mode, and the values the mode's sliders hold. A reduced mode reads its
// values from the matrix, but a slider drag keeps them as the user set them:
// rebuilding them from the matrix on every change would reorder the stretches
// (the larger is always read back first) and lose a rotation's sign. They are
// kept with the matrix and basis they make, and read afresh once the edit's
// matrix is something else (a preset, another photo). Each step the panel sets
// is remembered too, so an undo or redo back to it shows the values it was set
// with, not another reading of the same matrix.
//
// Each scope keeps its own: the dock panel edits the photo and each mask's
// copy edits that mask, so one's tab or mode must not move another's.

import { remember } from "./controller";
import type { Basis, Mat3 } from "./model";
import type { MixerMode, Primaries, Simple, WhitePreserving } from "./modes";
import { api } from "./rt";
import type { AppStore } from "./safelight";

export type Tab = "mixer" | "outputs" | "space";

export type ModeValues =
  | { mode: "simple"; values: Simple }
  | { mode: "primaries"; values: Primaries }
  | { mode: "white-preserving"; values: WhitePreserving };

export interface Held {
  values: ModeValues;
  matrix: Mat3;
  basis: Basis;
}

/** Why the last mode switch or mode edit was refused, and the edit it was
 *  refused for (`edit`, a key of the params): it no longer applies once the
 *  edit is something else. `field` is the mode slider refused, if it was one. */
export interface Notice {
  text: string;
  edit: string;
  field?: string;
}

export interface PanelState {
  tab: Tab;
  mode: MixerMode;
  notice: Notice | null;
  held: Held | null;
  /** The values of the steps the panel set, newest first (controller.remember). */
  recent: readonly Held[];
}

export const INITIAL_PANEL: PanelState = { tab: "mixer", mode: "complete", notice: null, held: null, recent: [] };

/** The key of the scope a panel edits: the photo, or one mask. */
export const scopeKey = (maskId: string | null): string => (maskId === null ? "photo" : `mask:${maskId}`);

export interface MixerUiState {
  panels: Readonly<Record<string, PanelState>>;
  setTab(scope: string, tab: Tab): void;
  setMode(scope: string, mode: MixerMode, held: Held | null): void;
  setNotice(scope: string, notice: Notice): void;
  hold(scope: string, held: Held): void;
  /** Keeps the held values as those of the step just committed. */
  commitHeld(scope: string): void;
}

let current: AppStore<MixerUiState> | null = null;

export function initStore(): void {
  current = api.stores.create<MixerUiState>((set) => {
    const panel = (s: MixerUiState, scope: string) => s.panels[scope] ?? INITIAL_PANEL;
    const update = (scope: string, patch: (p: PanelState) => Partial<PanelState>) =>
      set((s) => ({ panels: { ...s.panels, [scope]: { ...panel(s, scope), ...patch(panel(s, scope)) } } }));
    return {
      panels: {},
      setTab: (scope, tab) => update(scope, () => ({ tab })),
      setMode: (scope, mode, held) =>
        update(scope, (p) => ({ mode, held, notice: null, recent: held ? remember(p.recent, held) : p.recent })),
      setNotice: (scope, notice) => update(scope, () => ({ notice })),
      hold: (scope, held) => update(scope, () => ({ held, notice: null })),
      commitHeld: (scope) => update(scope, (p) => (p.held ? { recent: remember(p.recent, p.held) } : {})),
    };
  });
}

export function store(): AppStore<MixerUiState> {
  if (!current) throw new Error("[channel-mixer] store() called before activate()");
  return current;
}

export const panelState = (scope: string): PanelState => store().getState().panels[scope] ?? INITIAL_PANEL;
