// The Channel Mixer panel: a preset menu, then three tabs. Mixer edits the
// 3×3 matrix in one of four modes (Complete shows the nine coefficients and
// each row's normalization; Simple, Primaries and White-preserving are other
// coordinates for the same matrix). Outputs holds the colourfulness,
// brightness and B&W rows, Space the mixing space, gamut compression and
// clipping. The reduced modes' sliders are in layouts.ts.
//
// It edits whatever useParamScope hands it: the photo's bag in the dock, a
// mask's in the Masking panel. A drag writes the scope live and commits on
// release, so one gesture is one undo step (a drag the panel ends at a refused
// value commits as it ends); each change starts from the bag
// the scope holds now, as drags outrun renders. A refused value with values
// the mode takes beyond it doesn't end the gesture: a drag holds the last value
// taken until the pointer reaches one, and a wheel notch or arrow key steps on
// to it. The dock panel and each mask's copy keep their own tab, mode and
// notice (store.ts).

import {
  DEGENERATE_NOTICE,
  FAR_EDGE_NOTICE,
  INERT_NOTICE,
  PRIMARIES_BELOW_BLACK_NOTICE,
  editMode,
  shownValues,
  switchMode,
  type EditResult,
} from "./controller";
import { PRIMARIES, SIMPLE, WHITE_PRESERVING, type Layout, type ModeSlider } from "./layouts";
import { BASIS_LABELS, asBasis, type Params, type Vec3 } from "./model";
import { MIXER_MODES, type MixerMode } from "./modes";
import { bagPatch, readParams } from "./params";
import { PRESETS } from "./presets";
import { React, api } from "./rt";
import { INITIAL_PANEL, panelState, scopeKey, store, type Held, type Tab } from "./store";

const MODE_LABELS: Record<MixerMode, string> = {
  complete: "Complete",
  simple: "Simple",
  primaries: "Primaries",
  "white-preserving": "White-preserving",
};

const TABS: { value: Tab; label: string }[] = [
  { value: "mixer", label: "Mixer" },
  { value: "outputs", label: "Outputs" },
  { value: "space", label: "Space" },
];

const SPACES = BASIS_LABELS.map((label, basis) => ({ value: String(basis), label }));

/** Sentence case inside a history label: "Output red" reads "output red",
 *  while "B&W" and the "R" of "Input R" keep their capitals. */
const midSentence = (s: string): string => (/^[A-Z][a-z]/.test(s) ? s[0].toLowerCase() + s.slice(1) : s);

/** The edit a refusal was for, so the notice can go once the edit moves on. */
const editKey = (p: Params): string => JSON.stringify(p);

/** `v` on the slider's step grid, as core's Slider snaps a drag; core prints
 *  the value it is given as is. Every min here is a multiple of its step. */
const snap = (v: number, step: number): number =>
  Number((Math.round(v / step) * step).toFixed((String(step).split(".")[1] ?? "").length));

type RowKey = "red" | "green" | "blue" | "colourfulness" | "brightness" | "grey";
type FlagKey = "normalizeRed" | "normalizeGreen" | "normalizeBlue" | "normalizeColourfulness" | "normalizeBrightness" | "normalizeGrey";

const INPUTS = ["Input R", "Input G", "Input B"];

/** Each row's Normalize switch, named in full for a screen reader. */
const NORMALIZE_LABELS: Record<RowKey, string> = {
  red: "Normalize output red",
  green: "Normalize output green",
  blue: "Normalize output blue",
  colourfulness: "Normalize colourfulness",
  brightness: "Normalize brightness",
  grey: "Normalize B&W",
};

/** The notice for each refusal that isn't about the slider itself. */
const REFUSALS: Record<Exclude<Extract<EditResult, { ok: false }>["why"], "unchanged" | "inert">, string> = {
  "below-black": PRIMARIES_BELOW_BLACK_NOTICE,
  "far-edge": FAR_EDGE_NOTICE,
  degenerate: DEGENERATE_NOTICE,
};

type Taken = Extract<EditResult, { ok: true }>;

/** The mixer rows a mode edit writes, as they stand in `p`. */
const modeRows = (p: Params): Partial<Params> => ({
  red: p.red,
  green: p.green,
  blue: p.blue,
  normalizeRed: p.normalizeRed,
  normalizeGreen: p.normalizeGreen,
  normalizeBlue: p.normalizeBlue,
});

/** What a mode slider's value field was focused over. */
interface TypedFrom {
  held: Held;
  rows: Partial<Params>;
  unsaved: boolean;
}

export function ChannelMixerPanel() {
  const { Slider } = api.components;
  const { Field, Select, SegmentedControl, Section, Stack, Toggle } = api.ui;
  const scope = api.develop.useParamScope();
  const t = api.i18n.useT();
  const key = scopeKey(scope.maskId);
  const { tab, mode, notice, held, recent } = store()((s) => s.panels[key] ?? INITIAL_PANEL);
  const ui = store().getState();

  const p = readParams(scope.getParams());
  const live = (): Params => readParams(scope.getParams());
  const apply = (patch: Partial<Params>) => scope.setParams(bagPatch({ ...live(), ...patch }));
  const commit = (what: string, detail?: string) => scope.commit(`Channel Mixer ${what}`, detail ? { detail } : undefined);

  const refuse = (text: string, field?: string) => ui.setNotice(key, { text, edit: editKey(live()), field });

  // Core's Slider shows its own drag value over `value` until release, so a
  // refused value with nothing taken beyond it would stay on the thumb for the
  // rest of the drag. A new key drops that state and so ends the drag, before
  // the release that would have committed it; the row's keyboard focus moves to
  // the new slider. Typing is left alone: core's value field passes every
  // keystroke on, so "0.5" is refused at "0", and it commits on blur.
  const [restarts, setRestarts] = React.useState<Readonly<Record<string, number>>>({});
  const rows = React.useRef(new Map<string, HTMLDivElement>());
  const refocus = React.useRef<string | null>(null);
  // The mode slider under a pointer drag: its values follow the pointer, where
  // a wheel notch or an arrow key steps from the value the slider is drawn with.
  const dragging = React.useRef<string | null>(null);
  const restart = (field: string) => {
    const row = rows.current.get(field);
    refocus.current = row?.contains(row.ownerDocument.activeElement) ? field : null;
    if (dragging.current === field) dragging.current = null;
    setRestarts((r) => ({ ...r, [field]: (r[field] ?? 0) + 1 }));
  };
  // A refused keystroke puts back what the field was focused over, so a value
  // typed part of the way, -10 of -100, is never what the edit keeps.
  const typedFrom = React.useRef(new Map<string, TypedFrom>());
  const typing = (field: string): boolean => {
    const row = rows.current.get(field);
    const active = row?.ownerDocument.activeElement;
    return !!row && !!active && row.contains(active) && active.matches("input[type=text]");
  };
  // The mode sliders that wrote the edit since their last commit.
  const unsaved = React.useRef(new Set<string>());
  const commitSlider = (field: string, name: string, detail?: string) => {
    unsaved.current.delete(field);
    typedFrom.current.delete(field);
    ui.commitHeld(key);
    commit(name.toLowerCase(), detail);
  };
  const take = (field: string, taken: Taken) => {
    ui.hold(key, taken.held);
    apply(taken.patch);
    unsaved.current.add(field);
  };
  const putBack = (field: string) => {
    const from = typedFrom.current.get(field);
    if (!from) return;
    ui.hold(key, from.held);
    apply(from.rows);
    if (!from.unsaved) unsaved.current.delete(field);
  };
  // Escape puts the focused value back and blurs without a commit.
  const leaveField = (field: string) => {
    const from = typedFrom.current.get(field);
    if (!from) return;
    typedFrom.current.delete(field);
    if (!from.unsaved) unsaved.current.delete(field);
  };
  /** The first value past `value`, away from `from`, that the mode takes. */
  const takenBeyond = (current: Held, s: ModeSlider<string>, value: number, from: number): Taken | null => {
    const start = snap(value, s.step);
    const dir = Math.sign(start - from);
    if (dir === 0) return null;
    const p0 = live();
    for (let k = 1; ; k++) {
      const next = snap(start + dir * k * s.step, s.step);
      if (next > s.max || next < s.min) return null;
      const result = editMode(p0, current, s.field, s.read(next));
      if (result.ok) return result;
    }
  };
  const rowRef = (field: string) => (el: HTMLDivElement | null) => {
    if (!el) return;
    rows.current.set(field, el);
    if (refocus.current !== field) return;
    refocus.current = null;
    el.querySelector("input")?.focus();
  };

  // The group names the row for a screen reader: every row's sliders are
  // Input R, G and B.
  const rowSection = (title: string, row: RowKey, flag: FlagKey, min: number, max: number, identity: Vec3) => (
    <Section key={row} title={t(title)}>
      <div role="group" aria-label={t(title)}>
        <Stack gap={2}>
          {INPUTS.map((label, i) => (
            <Slider
              key={label}
              label={t(label)}
              value={snap(p[row][i], 0.001)}
              min={min}
              max={max}
              step={0.001}
              defaultValue={identity[i]}
              onChange={(v) => {
                const next = [...live()[row]] as [number, number, number];
                next[i] = v;
                apply({ [row]: next });
              }}
              onCommit={() => commit(`${midSentence(title)} ${midSentence(label)}`)}
            />
          ))}
          <Toggle
            label={t("Normalize")}
            ariaLabel={t(NORMALIZE_LABELS[row])}
            checked={p[flag]}
            onChange={(checked) => {
              apply({ [flag]: checked });
              commit(`normalize ${midSentence(title)}`);
            }}
          />
        </Stack>
      </div>
    </Section>
  );

  const shown: Held | null = shownValues(p, mode, held, recent);
  const showMode: MixerMode = shown ? mode : "complete";

  const shownNotice = notice && notice.edit === editKey(p) ? notice : null;
  const hint = (text: string) => <span role="status">{text}</span>;

  const groups = <V extends Record<keyof V, number>>(h: Held, layout: Layout<V>, values: V) =>
    layout.map((group, gi) => {
      const sliders = group.sliders.map((s) => (
        <div
          key={`${s.field}:${restarts[s.field] ?? 0}`}
          ref={rowRef(s.field)}
          onPointerDown={(e) => {
            if (e.target === e.currentTarget.querySelector("input[type=range]")) dragging.current = s.field;
          }}
          onPointerUp={() => {
            if (dragging.current === s.field) dragging.current = null;
          }}
          onPointerCancel={() => {
            if (dragging.current === s.field) dragging.current = null;
          }}
          onBlur={(e) => {
            if (e.target === e.currentTarget.querySelector("input[type=text]")) leaveField(s.field);
          }}
        >
          <Slider
            label={t(s.label)}
            value={snap(s.show(values[s.field]), s.step)}
            min={s.min}
            max={s.max}
            step={s.step}
            defaultValue={s.defaultValue}
            onChange={(v) => {
              const state = panelState(key);
              const current = shownValues(live(), h.values.mode, state.held, state.recent) ?? h;
              // A value the slider would show as it shows the held one, such as
              // -180° for +180°, is the same turn.
              const held: Readonly<Record<string, number>> = current.values.values;
              const heldShown = snap(s.show(held[s.field]), s.step);
              if (snap(s.show(s.read(v)), s.step) === heldShown) return;
              const typed = typing(s.field);
              if (typed && !typedFrom.current.has(s.field)) {
                typedFrom.current.set(s.field, { held: current, rows: modeRows(live()), unsaved: unsaved.current.has(s.field) });
              }
              const result = editMode(live(), current, s.field, s.read(v));
              if (result.ok) {
                take(s.field, result);
                return;
              }
              if (result.why === "unchanged") return;
              const text = result.why === "inert" ? (s.inert ?? INERT_NOTICE) : REFUSALS[result.why];
              if (typed) {
                putBack(s.field);
                refuse(text, s.field);
                return;
              }
              // An inert slider takes no value anywhere on its track.
              const beyond = result.why === "inert" ? null : takenBeyond(current, s, v, heldShown);
              if (beyond && dragging.current === s.field) {
                refuse(text, s.field);
                return;
              }
              if (beyond) {
                take(s.field, beyond);
                return;
              }
              refuse(text, s.field);
              if (unsaved.current.has(s.field)) commitSlider(s.field, s.name);
              restart(s.field);
            }}
            onCommit={() => {
              const state = panelState(key);
              const current = shownValues(live(), h.values.mode, state.held, state.recent) ?? h;
              const held: Readonly<Record<string, number>> = current.values.values;
              commitSlider(s.field, s.name, `${s.label} ${snap(s.show(held[s.field]), s.step)}`);
            }}
          />
        </div>
      ));
      // A refused slider's notice goes under its own section, so the rows
      // above it, the one under the pointer among them, stay where they are.
      const refused = shownNotice?.field !== undefined && group.sliders.some((s) => s.field === shownNotice.field);
      const body = (
        <Field hint={refused ? hint(t(shownNotice.text)) : undefined}>
          <Stack gap={2}>{sliders}</Stack>
        </Field>
      );
      // The group names the section for a screen reader, as the sliders'
      // labels repeat from one section to the next.
      return group.title ? (
        <Section key={gi} title={t(group.title)}>
          <div role="group" aria-label={t(group.title)}>
            {body}
          </div>
        </Section>
      ) : (
        <React.Fragment key={gi}>{body}</React.Fragment>
      );
    });

  const modeSliders = (h: Held) => {
    switch (h.values.mode) {
      case "simple":
        return groups(h, SIMPLE, h.values.values);
      case "primaries":
        return groups(h, PRIMARIES, h.values.values);
      case "white-preserving":
        return groups(h, WHITE_PRESERVING, h.values.values);
    }
  };

  const onMode = (value: string) => {
    const next = value as MixerMode;
    const state = panelState(key);
    const result = switchMode(live(), next, state.held, state.recent);
    if (!result.ok) {
      ui.setMode(key, "complete", null);
      refuse(result.notice);
      return;
    }
    ui.setMode(key, next, result.held);
    if (result.patch) {
      apply(result.patch);
      commit("mode", MODE_LABELS[next]);
    }
  };

  const modeNotice = shownNotice && shownNotice.field === undefined ? shownNotice.text : null;

  const mixer = (
    <Stack gap={4}>
      <Field hint={modeNotice === null ? undefined : hint(t(modeNotice))}>
        <Select
          ariaLabel={t("Mixer mode")}
          value={showMode}
          options={MIXER_MODES.map((m) => ({ value: m, label: t(MODE_LABELS[m]) }))}
          onChange={onMode}
        />
      </Field>
      {shown
        ? modeSliders(shown)
        : [
            rowSection("Output red", "red", "normalizeRed", -2, 2, [1, 0, 0]),
            rowSection("Output green", "green", "normalizeGreen", -2, 2, [0, 1, 0]),
            rowSection("Output blue", "blue", "normalizeBlue", -2, 2, [0, 0, 1]),
          ]}
    </Stack>
  );

  const outputs = (
    <Stack gap={4}>
      {rowSection("Colourfulness", "colourfulness", "normalizeColourfulness", -1, 1, [0, 0, 0])}
      {rowSection("Brightness", "brightness", "normalizeBrightness", -1, 1, [0, 0, 0])}
      {rowSection("B&W", "grey", "normalizeGrey", -2, 2, [0, 0, 0])}
    </Stack>
  );

  const space = (
    <Stack gap={4}>
      <Select
        ariaLabel={t("Mixing space")}
        value={String(asBasis(p.basis))}
        options={SPACES.map((o) => ({ ...o, label: t(o.label) }))}
        onChange={(v) => {
          apply({ basis: Number(v) });
          commit("mixing space");
        }}
      />
      <Section title={t("Gamut")}>
        <Stack gap={2}>
          <Slider
            label={t("Compression")}
            value={snap(p.gamut, 0.01)}
            min={0}
            max={4}
            step={0.01}
            defaultValue={0}
            onChange={(v) => apply({ gamut: v })}
            onCommit={() => commit("gamut compression")}
          />
          <Toggle
            label={t("Clip negative RGB")}
            checked={p.clip}
            onChange={(checked) => {
              apply({ clip: checked });
              commit("clip negative RGB");
            }}
          />
        </Stack>
      </Section>
    </Stack>
  );

  // A mask's copy sits in the mask card, which insets its body already.
  return (
    <Stack gap={6} style={scope.maskId === null ? { padding: 12 } : undefined}>
      <Select
        ariaLabel={t("Channel Mixer preset")}
        value=""
        placeholder={t("Presets")}
        options={PRESETS.map((pr) => ({ value: pr.id, label: t(pr.label) }))}
        onChange={(id) => {
          const preset = PRESETS.find((pr) => pr.id === id);
          if (!preset) return;
          scope.setParams(bagPatch(preset.params));
          commit("preset", preset.label);
        }}
      />
      <SegmentedControl size="sm" value={tab} options={TABS.map((o) => ({ ...o, label: t(o.label) }))} onChange={(v) => ui.setTab(key, v as Tab)} />
      {tab === "mixer" ? mixer : tab === "outputs" ? outputs : space}
    </Stack>
  );
}

