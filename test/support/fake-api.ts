// A stand-in Safelight API for unit tests, over real React and zustand. It has
// only what this extension uses: reading any other member throws, naming it,
// so a test shows what to add here when the extension starts using more.
//
// The photo's edit is a param bag in a zustand store, so a panel re-renders
// when it changes. Reads fall back to the defaults of the registered stages'
// uniforms, as Safelight's do. Core's Slider is a stub that keeps the props it
// was last drawn with, so a test can drive a drag and its release; like core's,
// it shows its own drag value over `value` until the drag ends, and its value
// field sends every keystroke to onChange and commits on blur. The UI kit
// pieces the panel uses are plain DOM (a <select>, a checkbox, buttons), so
// Testing Library can drive them. `getParams` reads the bag as it is now, as
// the host's does, which a drag faster than React's renders relies on.
// `api.i18n` reads `messages`, keyed by the English, and records every key the
// extension asks for.

import { act, fireEvent } from "@testing-library/react";
import * as React from "react";
import { create } from "zustand";
import type {
  FieldProps,
  PanelContribution,
  ParamScope,
  ProcessingStageContribution,
  SafelightAPI,
  SectionProps,
  SegmentedControlProps,
  SelectProps,
  SliderProps,
  StackProps,
  ToggleProps,
} from "../../src/safelight";
import { EXT_ID as EXTENSION_ID } from "../../src/params";

/** The members of SafelightAPI this fake implements, typed against the real thing. */
type FakeMembers = Pick<
  SafelightAPI,
  "version" | "extensionId" | "react" | "registerPanel" | "registerProcessingStage" | "unregisterProcessingStage" | "i18n"
> & {
  components: Pick<SafelightAPI["components"], "Slider">;
  develop: Pick<SafelightAPI["develop"], "useParamScope">;
  ui: Pick<SafelightAPI["ui"], "Field" | "Select" | "SegmentedControl" | "Section" | "Stack" | "Toggle" | "tokens">;
  stores: Pick<SafelightAPI["stores"], "create">;
};

export interface Rig {
  api: SafelightAPI;
  panels: PanelContribution[];
  stages: ProcessingStageContribution[];
  /** The photo's param bag, by qualified key, without defaults. */
  params(): Readonly<Record<string, unknown>>;
  /** The labels of the undo steps the extension made, in order. */
  commits: string[];
  /** The detail of each commit that gave one, in order. */
  details: string[];
  /** The latest props of each slider drawn in `root`, in document order. */
  sliders(root: ParentNode): SliderProps[];
  /** Moves the slider drawn with `props` to `value` mid-drag, as core's does:
   *  the first move presses the pointer on its track, its thumb follows the
   *  pointer and onChange gets the value. */
  drag(props: SliderProps, value: number): void;
  /** Ends that slider's drag: the thumb shows `value` again, onCommit, then
   *  the pointer comes up. */
  release(props: SliderProps): void;
  /** Turns the wheel `notches` times with Shift held over that slider, as
   *  core's does: each notch steps 1 % of the track (at least one step) from
   *  the value the slider is drawn with, snapped to its step; then onCommit.
   *  Negative notches step down. */
  wheel(props: SliderProps, notches: number): void;
  /** Presses an arrow key `presses` times on that slider's track: each press
   *  steps once from the value it is drawn with, then onCommit. Negative
   *  presses step down. */
  arrow(props: SliderProps, presses: number): void;
  /** The value that slider's thumb and value box show now. */
  shown(props: SliderProps): number;
  /** Focuses that slider's value field and types `text` key by key, as
   *  core's field passes each keystroke to onChange. Keys typed once the field
   *  is gone (a remounted row) go nowhere. Returns the field. */
  type(props: SliderProps, text: string): HTMLInputElement;
  /** The stage ids unregistered, in order. */
  unregistered: string[];
  /** Replaces the photo's bag from outside the panel, as an undo would. */
  replace(params: Record<string, unknown>): void;
  /** Binds the panels under it to mask `maskId`, as the Masking panel does.
   *  The mask shares the photo's bag here: only the scope's identity differs. */
  MaskScope(props: { maskId: string; children: React.ReactNode }): React.ReactElement;
  /** Every key the extension asked api.i18n for, in any language. */
  asked: Set<string>;
}

/** Fills `{name}` placeholders the way core does; plural forms aren't needed here. */
const fill = (text: string, values?: Readonly<Record<string, string | number>>): string =>
  text.replace(/\{(\w+)\}/g, (token, name: string) => (values?.[name] === undefined ? token : String(values[name])));

const MaskContext = React.createContext<string | null>(null);

export function fakeApi(
  initial: Record<string, unknown> = {},
  { language = "en", messages = {} as Record<string, string> } = {},
): Rig {
  const asked = new Set<string>();
  const t = (key: string, values?: Readonly<Record<string, string | number>>): string => {
    asked.add(key);
    return fill(messages[key] ?? key, values);
  };
  const panels: PanelContribution[] = [];
  const stages: ProcessingStageContribution[] = [];
  const commits: string[] = [];
  const details: string[] = [];
  const defaults = new Map<string, unknown>();
  const photo = create<{ params: Record<string, unknown> }>()(() => ({ params: { ...initial } }));
  const sliderProps = new Map<number, SliderProps>();
  const sliderDrags = new Map<number, { shown: number; set(value: number | null): void }>();
  const unregistered: string[] = [];
  let nextSlider = 0;

  function useParamScope(): ParamScope {
    const params = photo((s) => s.params);
    const maskId = React.useContext(MaskContext);
    return {
      maskId,
      getParam: (key) => (key in params ? params[key] : defaults.get(key)),
      getParams: () => photo.getState().params,
      setParams: (patch) =>
        photo.setState((s) => {
          const next = { ...s.params, ...patch };
          for (const [key, value] of Object.entries(patch)) if (value === undefined) delete next[key];
          return { params: next };
        }),
      commit: (label, options) => {
        commits.push(label);
        if (options?.detail) details.push(options.detail);
      },
    };
  }

  function Slider(props: SliderProps) {
    const id = React.useRef(nextSlider++).current;
    const [dragValue, setDragValue] = React.useState<number | null>(null);
    const [editing, setEditing] = React.useState<string | null>(null);
    sliderProps.set(id, props);
    sliderDrags.set(id, { shown: dragValue ?? props.value, set: setDragValue });
    React.useEffect(
      () => () => {
        sliderProps.delete(id);
        sliderDrags.delete(id);
      },
      [id],
    );
    return React.createElement(
      "div",
      { "data-slider": id },
      `${props.label} ${dragValue ?? props.value}`,
      React.createElement("input", { type: "range", "aria-label": props.label, readOnly: true }),
      React.createElement("input", {
        type: "text",
        "aria-label": `${props.label} value`,
        value: editing ?? String(dragValue ?? props.value),
        onFocus: () => setEditing(String(props.value)),
        onChange: (ev: React.ChangeEvent<HTMLInputElement>) => {
          const raw = ev.target.value;
          setEditing(raw);
          const n = Number(raw);
          if (raw.trim() !== "" && Number.isFinite(n)) props.onChange(n);
        },
        onBlur: () => {
          setEditing(null);
          props.onCommit?.();
        },
      }),
    );
  }

  const sliderId = (props: SliderProps): number => {
    for (const [id, drawn] of sliderProps) if (drawn === props) return id;
    throw new Error(`the slider labelled ${props.label} is no longer drawn with these props`);
  };
  const dragOf = (props: SliderProps) => {
    const drag = sliderDrags.get(sliderId(props));
    if (!drag) throw new Error(`the slider labelled ${props.label} has no drag state`);
    return drag;
  };
  /** The sliders a drag has pressed the pointer on and not yet released. */
  const pressed = new Set<number>();
  const track = (id: number): HTMLInputElement => {
    const el = document.querySelector<HTMLInputElement>(`[data-slider="${id}"] input[type=range]`);
    if (!el) throw new Error(`slider ${id} has no track`);
    return el;
  };
  const drawn = (id: number): SliderProps => {
    const props = sliderProps.get(id);
    if (!props) throw new Error(`slider ${id} is no longer drawn`);
    return props;
  };

  const members: FakeMembers = {
    version: 1,
    extensionId: EXTENSION_ID,
    react: React,
    registerPanel: (c) => void panels.push(c),
    registerProcessingStage: (c) => {
      stages.push(c);
      for (const u of c.uniforms) defaults.set(`${c.id}.${u.key}`, u.default);
    },
    unregisterProcessingStage: (id) => void unregistered.push(id),
    i18n: {
      t,
      useT: () => t,
      language: () => language,
      useLanguage: () => language,
      onChange: () => () => {},
    },
    components: { Slider },
    develop: { useParamScope },
    ui: ui as unknown as FakeMembers["ui"],
    stores: { create },
  };

  return {
    api: strict(members, "api") as unknown as SafelightAPI,
    panels,
    stages,
    params: () => photo.getState().params,
    commits,
    details,
    unregistered,
    replace: (params) => photo.setState({ params: { ...params } }),
    drag: (props, value) => {
      const id = sliderId(props);
      if (!pressed.has(id)) {
        pressed.add(id);
        fireEvent.pointerDown(track(id));
      }
      dragOf(props).set(value);
      props.onChange(value);
    },
    release: (props) => {
      const id = sliderId(props);
      dragOf(props).set(null);
      props.onCommit?.();
      pressed.delete(id);
      fireEvent.pointerUp(track(id));
    },
    wheel: (props, notches) => {
      const id = sliderId(props);
      for (let i = 0; i < Math.abs(notches); i++) {
        const now = drawn(id);
        const notch = Math.max(now.step ?? 1, ((now.max ?? 100) - (now.min ?? -100)) * 0.01);
        act(() => now.onChange(coreSnap(now, now.value + Math.sign(notches) * notch)));
      }
      act(() => drawn(id).onCommit?.());
    },
    arrow: (props, presses) => {
      const id = sliderId(props);
      for (let i = 0; i < Math.abs(presses); i++) {
        const now = drawn(id);
        act(() => now.onChange(coreSnap(now, now.value + Math.sign(presses) * (now.step ?? 1))));
      }
      act(() => drawn(id).onCommit?.());
    },
    shown: (props) => dragOf(props).shown,
    type: (props, text) => {
      const field = document.querySelector<HTMLInputElement>(`[data-slider="${sliderId(props)}"] input[type=text]`);
      if (!field) throw new Error(`the slider labelled ${props.label} has no value field`);
      act(() => field.focus());
      for (let i = 1; i <= text.length; i++) act(() => void fireEvent.change(field, { target: { value: text.slice(0, i) } }));
      return field;
    },
    MaskScope: ({ maskId, children }) => React.createElement(MaskContext.Provider, { value: maskId }, children),
    asked,
    sliders: (root) =>
      [...root.querySelectorAll("[data-slider]")].map((el) => {
        const props = sliderProps.get(Number(el.getAttribute("data-slider")));
        if (!props) throw new Error("a slider without props");
        return props;
      }),
  };
}

/** Core Slider's snap: clamped to the track, on the step grid from `min`. */
function coreSnap(props: SliderProps, v: number): number {
  const min = props.min ?? -100;
  const max = props.max ?? 100;
  const step = props.step ?? 1;
  const snapped = Math.round((Math.min(max, Math.max(min, v)) - min) / step) * step + min;
  return Number(snapped.toFixed((String(step).split(".")[1] ?? "").length));
}

const e = React.createElement;

const ui = {
  Field: (props: FieldProps) =>
    e("div", null, props.label ?? null, props.children, props.hint != null ? e("p", { "data-hint": "" }, props.hint) : null),
  Select: (props: SelectProps) =>
    e(
      "select",
      { "aria-label": props.ariaLabel, value: props.value, onChange: (ev: React.ChangeEvent<HTMLSelectElement>) => props.onChange(ev.target.value) },
      props.placeholder !== undefined ? e("option", { value: "" }, props.placeholder) : null,
      ...(props.options ?? []).map((o) => e("option", { key: o.value, value: o.value }, o.label)),
    ),
  SegmentedControl: (props: SegmentedControlProps) =>
    e(
      "div",
      { role: "tablist" },
      ...props.options.map((o) =>
        e("button", { key: o.value, role: "tab", "aria-selected": o.value === props.value, onClick: () => props.onChange(o.value) }, o.label),
      ),
    ),
  Section: (props: SectionProps) => e("section", { "aria-label": String(props.title) }, e("h3", null, props.title), props.children),
  Stack: (props: StackProps) => e("div", { style: props.style }, props.children),
  Toggle: (props: ToggleProps) =>
    e(
      "label",
      null,
      props.label,
      e("input", {
        type: "checkbox",
        "aria-label": props.ariaLabel ?? (typeof props.label === "string" ? props.label : undefined),
        checked: props.checked,
        onChange: (ev: React.ChangeEvent<HTMLInputElement>) => props.onChange(ev.target.checked),
      }),
    ),
  tokens: { textSecondary: "var(--color-text-secondary)" },
};

/** Wraps a plain object so reading a member it lacks throws, naming the member. */
function strict<T extends object>(target: T, path: string): T {
  return new Proxy(target, {
    get(obj, key, receiver) {
      if (typeof key === "symbol" || key === "then" || key === "toJSON") return Reflect.get(obj, key, receiver);
      if (!(key in obj)) throw new Error(`The fake API has no ${path}.${key}. Add it to test/support/fake-api.ts.`);
      const value: unknown = Reflect.get(obj, key, receiver);
      const isPlainObject = typeof value === "object" && value !== null && Object.getPrototypeOf(value) === Object.prototype;
      return isPlainObject && key !== "react" ? strict(value, `${path}.${key}`) : value;
    },
  });
}
