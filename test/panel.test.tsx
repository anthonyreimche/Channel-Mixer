// The panel over the photo's mixer: drags write the bag live and commit on
// release; the mode menu refuses a mode that can't show the matrix, and the
// reduced modes rebuild the rows from their own values.

import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import {
  DEGENERATE_NOTICE,
  FAR_EDGE_NOTICE,
  NOTICES,
  PRIMARIES_BELOW_BLACK_NOTICE,
  PRIMARIES_ZERO_COLUMN_NOTICE,
  SIMPLE_ZERO_ROW_NOTICE,
} from "../src/controller";
import { activate } from "../src/index";
import { DEFAULT_PARAMS, effectiveMatrix, type Params } from "../src/model";
import { simpleToMatrix, IDENTITY_SIMPLE } from "../src/modes";
import { ChannelMixerPanel } from "../src/Panel";
import { bagPatch, readParams } from "../src/params";
import { PRESETS } from "../src/presets";
import { React } from "../src/rt";
import { fakeApi } from "./support/fake-api";

function setup(params: Partial<Params> = {}) {
  const rig = fakeApi(bagPatch({ ...DEFAULT_PARAMS, ...params }));
  activate(rig.api);
  const view = render(<ChannelMixerPanel />);
  const sliders = () => rig.sliders(view.container);
  const slider = (label: string, section?: string) => {
    const root = section ? screen.getByRole("region", { name: section }) : view.container;
    const found = rig.sliders(root).filter((s) => s.label === label);
    if (found.length !== 1) throw new Error(`${found.length} sliders labelled ${label}`);
    return found[0];
  };
  const mixer = () => readParams(rig.params());
  const chooseMode = (label: string) =>
    act(() => {
      fireEvent.change(screen.getByLabelText("Mixer mode"), { target: { value: label } });
    });
  return { rig, view, sliders, slider, mixer, chooseMode };
}

afterEach(cleanup);

describe("Complete mode", () => {
  it("shows each output row's inputs and its normalize switch", () => {
    const { slider } = setup({ red: [0.8, 0.3, -0.1] });
    expect(slider("Input R", "Output red")).toMatchObject({ value: 0.8, min: -2, max: 2, defaultValue: 1 });
    expect(slider("Input B", "Output red").value).toBe(-0.1);
    expect(slider("Input G", "Output green").defaultValue).toBe(1);
    expect((screen.getByLabelText("Normalize output red") as HTMLInputElement).checked).toBe(true);
  });

  it("writes a coefficient live and commits it on release", () => {
    const { rig, slider, mixer } = setup();
    act(() => slider("Input G", "Output red").onChange(0.25));
    expect(mixer().red).toEqual([1, 0.25, 0]);
    expect(rig.commits).toEqual([]);
    act(() => slider("Input G", "Output red").onCommit?.());
    expect(rig.commits).toEqual(["Channel Mixer output red input G"]);
  });

  it("toggles a row's normalization as one step", () => {
    const { rig, mixer } = setup();
    act(() => {
      fireEvent.click(screen.getByLabelText("Normalize output blue"));
    });
    expect(mixer().normalizeBlue).toBe(false);
    expect(rig.commits).toEqual(["Channel Mixer normalize output blue"]);
  });
});

describe("the mode menu", () => {
  it("refuses Simple while a row isn't normalized, and says why", () => {
    const { chooseMode, mixer } = setup({ normalizeGreen: false });
    chooseMode("simple");
    expect((screen.getByLabelText("Mixer mode") as HTMLSelectElement).value).toBe("complete");
    expect(screen.getByRole("status").textContent).toMatch(/Normalize/);
    expect(mixer().normalizeGreen).toBe(false);
  });

  it("shows Simple's controls for a normalized mixer, writing nothing", () => {
    const { rig, chooseMode, slider } = setup();
    chooseMode("simple");
    expect(slider("Hue rotation").value).toBeCloseTo(0, 6);
    expect(slider("u stretch").value).toBeCloseTo(1, 6);
    expect(rig.commits).toEqual([]);
  });

  it("rotates the hue from Simple, keeping the rows normalized", () => {
    const { rig, chooseMode, slider, mixer } = setup();
    chooseMode("simple");
    act(() => slider("Hue rotation").onChange(40));
    act(() => slider("Hue rotation").onCommit?.());
    const expected = simpleToMatrix({ ...IDENTITY_SIMPLE, theta: (40 * Math.PI) / 180 });
    effectiveMatrix(mixer()).forEach((v, i) => expect(v).toBeCloseTo(expected[i], 6));
    expect([mixer().normalizeRed, mixer().normalizeGreen, mixer().normalizeBlue]).toEqual([true, true, true]);
    expect(rig.commits).toEqual(["Channel Mixer hue rotation"]);
    expect(rig.details).toEqual(["Hue rotation 40"]);
  });

  it("keeps the stretch the user drags, even past the other one", () => {
    const { chooseMode, slider } = setup();
    chooseMode("simple");
    act(() => slider("u stretch").onChange(0.4));
    // Read back from the matrix the larger stretch would come first.
    expect(slider("u stretch").value).toBeCloseTo(0.4, 6);
    expect(slider("v stretch").value).toBeCloseTo(1, 6);
  });

  it("writes the applied matrix with normalization off on entering Primaries", () => {
    const { rig, chooseMode, mixer } = setup({ red: [2, 1, 1] });
    chooseMode("primaries");
    expect(mixer().red).toEqual([0.5, 0.25, 0.25]);
    expect([mixer().normalizeRed, mixer().normalizeGreen, mixer().normalizeBlue]).toEqual([false, false, false]);
    expect(rig.commits).toEqual(["Channel Mixer mode"]);
    expect(rig.details).toEqual(["Primaries"]);
  });

  it("tells a column summing to 0 from a mixer that can't be inverted, refusing Primaries", () => {
    const zeroColumn = setup({ blue: [-1, 0, 1], normalizeBlue: false });
    zeroColumn.chooseMode("primaries");
    expect(screen.getByRole("status").textContent).toBe(PRIMARIES_ZERO_COLUMN_NOTICE);
    cleanup();
    const singular = setup({ red: [1, 1, 0], green: [1, 1, 0], normalizeRed: false, normalizeGreen: false });
    singular.chooseMode("primaries");
    expect(screen.getByRole("status").textContent).toBe(NOTICES.primaries);
  });

  it("refuses White-preserving for a mixer that moves the white", () => {
    const { chooseMode } = setup({ red: [1.2, 0, 0], normalizeRed: false });
    chooseMode("white-preserving");
    expect((screen.getByLabelText("Mixer mode") as HTMLSelectElement).value).toBe("complete");
    expect(screen.getByRole("status").textContent).toMatch(/white/);
  });

  it("falls back to the coefficients when an undo leaves a mixer the mode can't show", () => {
    const { rig, chooseMode, slider } = setup();
    chooseMode("simple");
    act(() => slider("Hue rotation").onChange(30));
    act(() => rig.replace(bagPatch({ ...DEFAULT_PARAMS, green: [0, 2, 0], normalizeGreen: false })));
    expect((screen.getByLabelText("Mixer mode") as HTMLSelectElement).value).toBe("complete");
    expect(slider("Input G", "Output green").value).toBe(2);
  });

  it("reads the mode's values afresh when the matrix changes from outside", () => {
    const { rig, chooseMode, slider } = setup();
    chooseMode("simple");
    act(() => slider("Hue rotation").onChange(30));
    act(() => rig.replace(bagPatch(DEFAULT_PARAMS)));
    expect(slider("Hue rotation").value).toBeCloseTo(0, 6);
  });
});

describe("outputs and space", () => {
  it("edits the colourfulness row on the Outputs tab", () => {
    const { slider, mixer } = setup();
    act(() => {
      fireEvent.click(screen.getByRole("tab", { name: "Outputs" }));
    });
    act(() => slider("Input B", "Colourfulness").onChange(0.3));
    expect(mixer().colourfulness).toEqual([0, 0, 0.3]);
    expect(slider("Input R", "B&W")).toMatchObject({ min: -2, max: 2, defaultValue: 0 });
  });

  it("sets the mixing space, gamut compression and clipping on the Space tab", () => {
    const { rig, slider, mixer } = setup();
    act(() => {
      fireEvent.click(screen.getByRole("tab", { name: "Space" }));
    });
    act(() => {
      fireEvent.change(screen.getByLabelText("Mixing space"), { target: { value: "3" } });
    });
    expect(mixer().basis).toBe(3);
    act(() => slider("Compression", "Gamut").onChange(1.5));
    expect(mixer().gamut).toBe(1.5);
    act(() => {
      fireEvent.click(screen.getByLabelText("Clip negative RGB"));
    });
    expect(mixer().clip).toBe(true);
    expect(rig.commits).toEqual(["Channel Mixer mixing space", "Channel Mixer clip negative RGB"]);
  });
});

describe("presets", () => {
  it("sets every mixer value from the preset, as one step", () => {
    const { rig, mixer } = setup({ red: [0.7, 0.2, 0.1], colourfulness: [0.4, 0, 0] });
    act(() => {
      fireEvent.change(screen.getByLabelText("Channel Mixer preset"), { target: { value: "bw-hp5" } });
    });
    const hp5 = PRESETS.find((p) => p.id === "bw-hp5")!;
    expect(mixer()).toEqual(hp5.params);
    expect(rig.commits).toEqual(["Channel Mixer preset"]);
    expect(rig.details).toEqual(["B&W: ILFORD HP5+"]);
  });

  it("shows a preset's weights snapped to the slider step", () => {
    const { slider } = setup();
    act(() => {
      fireEvent.change(screen.getByLabelText("Channel Mixer preset"), { target: { value: "bw-hp5" } });
    });
    act(() => {
      fireEvent.click(screen.getByRole("tab", { name: "Outputs" }));
    });
    expect(slider("Input R", "B&W").value).toBe(0.253);
  });
});

describe("shown values", () => {
  const decimals = (v: number) => (String(v).split(".")[1] ?? "").length;

  it("snaps the reduced modes' decoded values to their steps", () => {
    const { chooseMode, slider } = setup({ red: [0.8, 0.3, -0.1], green: [0.1, 0.7, 0.2], blue: [0.05, 0.15, 0.8] });
    chooseMode("primaries");
    for (const section of ["Achromatic axis", "Red primary", "Green primary", "Blue primary"]) {
      expect(decimals(slider("Hue", section).value)).toBeLessThanOrEqual(1);
    }
    expect(decimals(slider("Purity", "Red primary").value)).toBeLessThanOrEqual(3);
    expect(decimals(slider("Gain").value)).toBeLessThanOrEqual(3);
  });

  it("snaps gamut compression to its step", () => {
    const { slider } = setup({ gamut: 1.23456 });
    act(() => {
      fireEvent.click(screen.getByRole("tab", { name: "Space" }));
    });
    expect(slider("Compression", "Gamut").value).toBe(1.23);
  });
});

describe("the refusal notice", () => {
  it("is the kit's hint text under the mode menu, not inline-styled type", () => {
    const { view, chooseMode } = setup({ normalizeGreen: false });
    chooseMode("simple");
    expect(screen.getByRole("status").closest("[data-hint]")).not.toBeNull();
    expect(view.container.querySelectorAll("[style*='font-size']")).toHaveLength(0);
  });

  it("goes once the edit it was about changes, as on an undo", () => {
    const { rig, chooseMode } = setup({ normalizeGreen: false });
    chooseMode("simple");
    expect(screen.queryByRole("status")).not.toBeNull();
    act(() => rig.replace(bagPatch(DEFAULT_PARAMS)));
    expect(screen.queryByRole("status")).toBeNull();
  });
});

describe("layout", () => {
  it("insets the dock panel as the core panels beside it are", () => {
    const { view } = setup();
    expect((view.container.firstElementChild as HTMLElement).style.padding).toBe("12px");
  });

  it("leaves a mask's copy to the mask card, which insets its body already", () => {
    const rig = fakeApi(bagPatch(DEFAULT_PARAMS));
    activate(rig.api);
    const view = render(
      <rig.MaskScope maskId="m1">
        <ChannelMixerPanel />
      </rig.MaskScope>,
    );
    expect((view.container.firstElementChild as HTMLElement).style.padding).toBe("");
  });

  it("labels a mode's sliders by what they set, under a section naming what they belong to", () => {
    const { chooseMode, sliders } = setup();
    const labels = () => sliders().map((s) => s.label);
    chooseMode("simple");
    expect(labels()).toEqual(["Hue rotation", "Orientation", "u stretch", "v stretch", "Hue", "Amount"]);
    chooseMode("primaries");
    expect(labels()).toEqual(["Hue", "Purity", "Hue", "Purity", "Hue", "Purity", "Hue", "Purity", "Gain"]);
    chooseMode("white-preserving");
    expect(labels()).toEqual(["Rotation", "Saturation", "Rotation", "Saturation", "Rotation", "Saturation"]);
  });

  it("names each mode section as a group, so its sliders can be told apart", () => {
    const { chooseMode } = setup();
    chooseMode("primaries");
    for (const name of ["Achromatic axis", "Red primary", "Green primary", "Blue primary"]) {
      expect(screen.getByRole("group", { name }).querySelectorAll("[data-slider]")).toHaveLength(2);
    }
  });

  it("names a mode slider in full in its undo step", () => {
    const { rig, chooseMode, slider } = setup();
    chooseMode("white-preserving");
    act(() => slider("Saturation", "Green primary").onChange(20));
    act(() => slider("Saturation", "Green primary").onCommit?.());
    expect(rig.commits.at(-1)).toBe("Channel Mixer green saturation");
  });

  it("names each coefficient row as a group, so its Input sliders can be told apart", () => {
    setup();
    for (const name of ["Output red", "Output green", "Output blue"]) {
      expect(screen.getByRole("group", { name }).querySelectorAll("[data-slider]")).toHaveLength(3);
    }
  });

  it("puts gamut compression and clipping under one Gamut section, with a label that fits its column", () => {
    const { slider } = setup();
    act(() => {
      fireEvent.click(screen.getByRole("tab", { name: "Space" }));
    });
    expect(slider("Compression", "Gamut")).toMatchObject({ min: 0, max: 4 });
    expect(screen.getByRole("region", { name: "Gamut" }).textContent).toContain("Clip negative RGB");
  });
});

describe("the channel swaps in the primaries modes", () => {
  for (const id of ["swap-gb", "swap-gr", "swap-rb"]) {
    it(`shows ${id} inside every slider's range`, () => {
      const { chooseMode, sliders } = setup();
      act(() => {
        fireEvent.change(screen.getByLabelText("Channel Mixer preset"), { target: { value: id } });
      });
      for (const mode of ["primaries", "white-preserving"]) {
        chooseMode(mode);
        expect((screen.getByLabelText("Mixer mode") as HTMLSelectElement).value).toBe(mode);
        for (const s of sliders()) {
          expect(s.value, `${mode} ${s.label}`).toBeGreaterThanOrEqual(s.min ?? -Infinity);
          expect(s.value, `${mode} ${s.label}`).toBeLessThanOrEqual(s.max ?? Infinity);
        }
      }
    });
  }
});

describe("history labels", () => {
  it("keep the channel letter and B&W in capitals", () => {
    const { rig, slider } = setup();
    act(() => {
      fireEvent.click(screen.getByRole("tab", { name: "Outputs" }));
    });
    act(() => slider("Input G", "B&W").onChange(0.5));
    act(() => slider("Input G", "B&W").onCommit?.());
    act(() => {
      fireEvent.click(screen.getByLabelText("Normalize B&W"));
    });
    expect(rig.commits).toEqual(["Channel Mixer B&W input G", "Channel Mixer normalize B&W"]);
  });
});

describe("a slider that does nothing at these settings", () => {
  it("doesn't take a coupling hue while the coupling amount is 0, and says so", () => {
    const { chooseMode, slider, mixer } = setup();
    chooseMode("simple");
    act(() => slider("v stretch").onChange(0.5));
    act(() => slider("v stretch").onCommit?.());
    const before = mixer();
    act(() => slider("Hue", "Achromatic coupling").onChange(90));
    expect(slider("Hue", "Achromatic coupling").value).toBe(0);
    expect(mixer()).toEqual(before);
    expect(screen.getByRole("status").textContent).toBe("Hue needs an Amount.");
  });

  it("keeps its thumb where it is during the drag, not only once it is released", () => {
    const { rig, chooseMode, slider, mixer } = setup();
    chooseMode("simple");
    const before = mixer();
    act(() => rig.drag(slider("Hue", "Achromatic coupling"), 71.2));
    expect(rig.shown(slider("Hue", "Achromatic coupling"))).toBe(0);
    expect(mixer()).toEqual(before);
    expect(rig.commits).toEqual([]);
  });

  it("keeps keyboard focus on the slider it turned away", () => {
    const { rig, chooseMode, slider } = setup();
    chooseMode("simple");
    const coupling = () => screen.getByRole("region", { name: "Achromatic coupling" });
    act(() => coupling().querySelector("input")!.focus());
    act(() => rig.drag(slider("Hue", "Achromatic coupling"), 20));
    expect(coupling().querySelector("input")).toBe(document.activeElement);
  });

  it("still follows a drag on a slider that does change the mixer", () => {
    const { rig, chooseMode, slider } = setup();
    chooseMode("simple");
    act(() => rig.drag(slider("Hue rotation"), 40));
    expect(rig.shown(slider("Hue rotation"))).toBe(40);
    act(() => rig.release(slider("Hue rotation")));
    expect(rig.commits).toEqual(["Channel Mixer hue rotation"]);
  });

  it("reads an axes orientation of 0, its reset value, while the stretches are equal", () => {
    const { chooseMode, slider } = setup();
    chooseMode("simple");
    expect(slider("Orientation", "Chroma")).toMatchObject({ value: 0, defaultValue: 0 });
    act(() => slider("Orientation", "Chroma").onChange(0));
    expect(screen.queryByRole("status")).toBeNull();
    act(() => slider("Orientation", "Chroma").onChange(30));
    expect(screen.getByRole("status").textContent).toBe("Orientation needs u ≠ v.");
  });

  it("names the purity a primary's hue waits on", () => {
    const { chooseMode, slider } = setup();
    chooseMode("primaries");
    act(() => slider("Hue", "Achromatic axis").onChange(20));
    expect(screen.getByRole("status").textContent).toBe("Hue needs a Purity above 0.");
  });

  it("says nothing when a slider is set to the value it already holds", () => {
    const { chooseMode, slider } = setup();
    chooseMode("simple");
    act(() => slider("Hue rotation").onChange(0));
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("takes the coupling hue once there is an amount for it to steer", () => {
    const { chooseMode, slider } = setup();
    chooseMode("simple");
    act(() => slider("Amount", "Achromatic coupling").onChange(0.3));
    act(() => slider("Hue", "Achromatic coupling").onChange(90));
    expect(slider("Hue", "Achromatic coupling").value).toBeCloseTo(90, 6);
    expect(screen.queryByRole("status")).toBeNull();
  });
});

describe("the dock panel and a mask's copy", () => {
  function both() {
    const rig = fakeApi(bagPatch(DEFAULT_PARAMS));
    activate(rig.api);
    const dock = render(<ChannelMixerPanel />);
    const mask = render(
      <rig.MaskScope maskId="m1">
        <ChannelMixerPanel />
      </rig.MaskScope>,
    );
    const tabIn = (view: ReturnType<typeof render>, name: string) =>
      [...view.container.querySelectorAll<HTMLElement>("[role=tab]")].find((t) => t.textContent === name)!;
    const selected = (view: ReturnType<typeof render>) =>
      view.container.querySelector("[role=tab][aria-selected=true]")?.textContent;
    return { dock, mask, tabIn, selected };
  }

  it("keep their own tabs", () => {
    const { dock, mask, tabIn, selected } = both();
    act(() => {
      fireEvent.click(tabIn(dock, "Space"));
    });
    expect(selected(dock)).toBe("Space");
    expect(selected(mask)).toBe("Mixer");
    act(() => {
      fireEvent.click(tabIn(mask, "Outputs"));
    });
    expect(selected(dock)).toBe("Space");
    expect(selected(mask)).toBe("Outputs");
  });

  it("opens a mask's copy on Mixer whatever the dock panel shows", () => {
    const rig = fakeApi(bagPatch(DEFAULT_PARAMS));
    activate(rig.api);
    render(<ChannelMixerPanel />);
    act(() => {
      fireEvent.click(screen.getByRole("tab", { name: "Space" }));
    });
    const mask = render(
      <rig.MaskScope maskId="m2">
        <ChannelMixerPanel />
      </rig.MaskScope>,
    );
    expect(mask.container.querySelector("[role=tab][aria-selected=true]")?.textContent).toBe("Mixer");
  });
});

describe("undo and redo in a reduced mode", () => {
  it("show the values each step was set with, not another reading of the same matrix", () => {
    const { rig, chooseMode, slider } = setup();
    chooseMode("simple");
    const step = (label: string, value: number, section?: string) => {
      act(() => slider(label, section).onChange(value));
      act(() => slider(label, section).onCommit?.());
      return { ...rig.params() };
    };
    step("Hue rotation", 45);
    step("u stretch", 0.5);
    const turned = step("Orientation", 60, "Chroma");
    const coupled = step("Amount", 0.3, "Achromatic coupling");
    act(() => rig.replace(turned));
    expect(slider("Hue rotation").value).toBe(45);
    expect(slider("Orientation", "Chroma").value).toBe(60);
    expect(slider("u stretch").value).toBe(0.5);
    expect(slider("v stretch").value).toBe(1);
    expect(slider("Hue", "Achromatic coupling").value).toBe(0);
    expect(slider("Amount", "Achromatic coupling").value).toBe(0);
    act(() => rig.replace(coupled));
    expect(slider("Orientation", "Chroma").value).toBe(60);
    expect(slider("Amount", "Achromatic coupling").value).toBe(0.3);
  });

  it("keep the values set when the mode is left for Complete and entered again", () => {
    const { rig, chooseMode, slider } = setup();
    chooseMode("simple");
    const step = (label: string, value: number, section?: string) => {
      act(() => slider(label, section).onChange(value));
      act(() => slider(label, section).onCommit?.());
      return { ...rig.params() };
    };
    step("Hue rotation", 30);
    const stretched = step("u stretch", 0.5);
    step("Orientation", 45, "Chroma");
    const coupled = step("Amount", 0.3, "Achromatic coupling");
    const expectSet = () => {
      expect(slider("Hue rotation").value).toBe(30);
      expect(slider("u stretch").value).toBe(0.5);
      expect(slider("v stretch").value).toBe(1);
      expect(slider("Orientation", "Chroma").value).toBe(45);
      expect(slider("Amount", "Achromatic coupling").value).toBe(0.3);
    };
    chooseMode("complete");
    chooseMode("simple");
    expectSet();
    act(() => rig.replace(stretched));
    act(() => rig.replace(coupled));
    expectSet();
  });

  it("keep White-preserving's values across a trip to Complete", () => {
    const { chooseMode, slider } = setup();
    chooseMode("white-preserving");
    act(() => slider("Saturation", "Red primary").onChange(-90));
    act(() => slider("Saturation", "Red primary").onCommit?.());
    act(() => slider("Rotation", "Red primary").onChange(170));
    act(() => slider("Rotation", "Red primary").onCommit?.());
    const shown = () => ({
      rotation: slider("Rotation", "Red primary").value,
      saturation: slider("Saturation", "Red primary").value,
    });
    const before = shown();
    expect(before).toEqual({ rotation: 170, saturation: -90 });
    chooseMode("complete");
    chooseMode("white-preserving");
    expect(shown()).toEqual(before);
  });

  it("reads a coupling hue of 0 for a matrix it holds no values for", () => {
    const { rig, chooseMode, slider } = setup();
    chooseMode("simple");
    const m = simpleToMatrix({ ...IDENTITY_SIMPLE, theta: Math.PI / 4, stretch1: 0.5 });
    act(() => rig.replace(bagPatch({ ...DEFAULT_PARAMS, red: [m[0], m[1], m[2]], green: [m[3], m[4], m[5]], blue: [m[6], m[7], m[8]] })));
    expect(slider("Hue", "Achromatic coupling").value).toBe(0);
    expect(slider("Orientation", "Chroma").value).toBe(0);
    expect(slider("u stretch").value).toBe(0.5);
  });
});

describe("the Simple refusal", () => {
  it("points at the Normalize switches when they are off, even for rows that sum to 1", () => {
    const { chooseMode } = setup({ normalizeRed: false, normalizeGreen: false, normalizeBlue: false });
    chooseMode("simple");
    expect(screen.getByRole("status").textContent).toBe(NOTICES.simple);
  });

  it("names a normalized row summing to 0", () => {
    const { chooseMode } = setup({ red: [1, -1, 0] });
    chooseMode("simple");
    expect(screen.getByRole("status").textContent).toBe(SIMPLE_ZERO_ROW_NOTICE);
  });
});

describe("a slider value the mode can't build a mixer from", () => {
  it("ends the drag at the value the edit holds, with the notice", () => {
    const { rig, chooseMode, slider, mixer } = setup();
    chooseMode("white-preserving");
    const before = mixer();
    act(() => rig.drag(slider("Saturation", "Red primary"), -100));
    expect(rig.shown(slider("Saturation", "Red primary"))).toBe(0);
    expect(mixer()).toEqual(before);
    expect(screen.getByRole("status").textContent).toBe(DEGENERATE_NOTICE);
  });

  it("is never a Gain at or below 0, which the slider doesn't reach", () => {
    const { chooseMode, slider } = setup();
    chooseMode("primaries");
    expect(slider("Gain").min).toBeGreaterThan(0);
  });

  it("refuses Primaries for a mixer whose white is below black, and says so", () => {
    const { chooseMode } = setup({ red: [-1, 0, 0], green: [0, -1, 0], blue: [0, 0, -1], normalizeRed: false, normalizeGreen: false, normalizeBlue: false });
    chooseMode("primaries");
    expect(screen.getByRole("status").textContent).toBe(PRIMARIES_BELOW_BLACK_NOTICE);
  });
});

describe("where a slider's refusal shows", () => {
  it("is under that slider's section, so no row above it moves", () => {
    const { rig, chooseMode, slider } = setup();
    chooseMode("simple");
    act(() => rig.drag(slider("Hue", "Achromatic coupling"), 40));
    const status = screen.getByRole("status");
    expect(screen.getByRole("region", { name: "Achromatic coupling" }).contains(status)).toBe(true);
    expect(screen.getByLabelText("Mixer mode").parentElement?.querySelector("[data-hint]")).toBeNull();
  });

  it("is under the mode menu for a refused mode", () => {
    const { chooseMode } = setup({ normalizeGreen: false });
    chooseMode("simple");
    expect(screen.getByLabelText("Mixer mode").parentElement?.contains(screen.getByRole("status"))).toBe(true);
  });
});

describe("a drag stopped at a value the mode refuses", () => {
  it("is still one undo step, holding the last value it took", () => {
    const { rig, chooseMode, slider, mixer } = setup();
    chooseMode("white-preserving");
    rig.commits.length = 0;
    act(() => rig.drag(slider("Saturation", "Red primary"), -50));
    const taken = mixer();
    act(() => rig.drag(slider("Saturation", "Red primary"), -100));
    expect(rig.commits).toEqual(["Channel Mixer red saturation"]);
    expect(mixer()).toEqual(taken);
    expect(slider("Saturation", "Red primary").value).toBe(-50);
    expect(screen.getByRole("status").textContent).toBe(DEGENERATE_NOTICE);
  });

  it("is one undo step for a primary's purity dragged to 0 too", () => {
    const { rig, chooseMode, slider } = setup();
    chooseMode("primaries");
    rig.commits.length = 0;
    act(() => rig.drag(slider("Purity", "Green primary"), 0.01));
    act(() => rig.drag(slider("Purity", "Green primary"), 0));
    expect(rig.commits).toEqual(["Channel Mixer green purity"]);
    expect(slider("Purity", "Green primary").value).toBe(0.01);
  });

  it("is one undo step in a mask's copy", () => {
    const rig = fakeApi(bagPatch(DEFAULT_PARAMS));
    activate(rig.api);
    const view = render(
      <rig.MaskScope maskId="m1">
        <ChannelMixerPanel />
      </rig.MaskScope>,
    );
    act(() => {
      fireEvent.change(screen.getByLabelText("Mixer mode"), { target: { value: "white-preserving" } });
    });
    rig.commits.length = 0;
    const saturation = () => rig.sliders(screen.getByRole("region", { name: "Red primary" })).find((s) => s.label === "Saturation")!;
    act(() => rig.drag(saturation(), -60));
    act(() => rig.drag(saturation(), -100));
    expect(rig.commits).toEqual(["Channel Mixer red saturation"]);
    expect(view.container.contains(screen.getByRole("status"))).toBe(true);
  });

  it("commits nothing when it took no value before the refusal", () => {
    const { rig, chooseMode, slider } = setup();
    chooseMode("white-preserving");
    rig.commits.length = 0;
    act(() => rig.drag(slider("Saturation", "Red primary"), -100));
    expect(rig.commits).toEqual([]);
  });
});

describe("typing a mode slider's value", () => {
  it("takes a Gain that starts with 0, key by key", () => {
    const { rig, chooseMode, slider } = setup();
    chooseMode("primaries");
    rig.commits.length = 0;
    const field = rig.type(slider("Gain"), "0.5");
    expect(document.activeElement).toBe(field);
    act(() => field.blur());
    expect(slider("Gain").value).toBe(0.5);
    expect(rig.commits).toEqual(["Channel Mixer gain"]);
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("takes a primary's purity that starts with 0", () => {
    const { rig, chooseMode, slider } = setup();
    chooseMode("primaries");
    const field = rig.type(slider("Purity", "Red primary"), "0.5");
    act(() => field.blur());
    expect(slider("Purity", "Red primary").value).toBe(0.5);
  });

  it("keeps the value from before the typing when the typed one is refused, and says why", () => {
    const { rig, chooseMode, slider, mixer } = setup();
    chooseMode("white-preserving");
    const before = mixer();
    const field = rig.type(slider("Saturation", "Red primary"), "-100");
    expect(document.activeElement).toBe(field);
    expect(field.value).toBe("-100");
    expect(mixer()).toEqual(before);
    act(() => field.blur());
    expect(slider("Saturation", "Red primary").value).toBe(0);
    expect(mixer()).toEqual(before);
    expect(screen.getByRole("status").textContent).toBe(DEGENERATE_NOTICE);
  });

  it("takes a value typed past a refused prefix", () => {
    const { rig, chooseMode, slider } = setup();
    chooseMode("white-preserving");
    const field = rig.type(slider("Saturation", "Red primary"), "-100");
    act(() => void fireEvent.change(field, { target: { value: "-10" } }));
    act(() => field.blur());
    expect(slider("Saturation", "Red primary").value).toBe(-10);
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("puts back the value it was focused with, not one taken in an earlier typing", () => {
    const { rig, chooseMode, slider, mixer } = setup();
    chooseMode("white-preserving");
    const first = rig.type(slider("Saturation", "Red primary"), "-50");
    act(() => first.blur());
    const taken = mixer();
    const field = rig.type(slider("Saturation", "Red primary"), "-100");
    act(() => field.blur());
    expect(slider("Saturation", "Red primary").value).toBe(-50);
    expect(mixer()).toEqual(taken);
  });
});

describe("a gesture across values the mode refuses", () => {
  // White-preserving refuses a red rotation of 118.1° to 122° at these
  // settings: the turned red sits too close to green.
  it("carries a drag on past them, holding the last value taken meanwhile", () => {
    const { rig, chooseMode, slider, mixer } = setup();
    chooseMode("white-preserving");
    rig.commits.length = 0;
    const rotation = () => slider("Rotation", "Red primary");
    act(() => rig.drag(rotation(), 110));
    act(() => rig.drag(rotation(), 116));
    const taken = mixer();
    act(() => rig.drag(rotation(), 120));
    expect(rig.shown(rotation())).toBe(120);
    expect(rotation().value).toBe(116);
    expect(mixer()).toEqual(taken);
    expect(screen.getByRole("status").textContent).toBe(DEGENERATE_NOTICE);
    expect(rig.commits).toEqual([]);
    act(() => rig.drag(rotation(), 121));
    act(() => rig.drag(rotation(), 125));
    expect(rotation().value).toBe(125);
    expect(screen.queryByRole("status")).toBeNull();
    act(() => rig.drag(rotation(), 170));
    act(() => rig.release(rotation()));
    expect(rotation().value).toBe(170);
    expect(rig.commits).toEqual(["Channel Mixer red rotation"]);
  });

  it("keeps the last value taken when a drag is released among them", () => {
    const { rig, chooseMode, slider } = setup();
    chooseMode("white-preserving");
    rig.commits.length = 0;
    const rotation = () => slider("Rotation", "Red primary");
    act(() => rig.drag(rotation(), 116));
    act(() => rig.drag(rotation(), 120));
    act(() => rig.release(rotation()));
    expect(rig.shown(rotation())).toBe(116);
    expect(rig.commits).toEqual(["Channel Mixer red rotation"]);
  });

  it("carries Shift+wheel past them", () => {
    const { rig, chooseMode, slider } = setup();
    chooseMode("white-preserving");
    const rotation = () => slider("Rotation", "Red primary");
    rig.wheel(rotation(), 32);
    expect(rotation().value).toBe(115.2);
    rig.wheel(rotation(), 1);
    expect(rotation().value).toBe(122.1);
    rig.wheel(rotation(), 1);
    expect(rotation().value).toBe(125.7);
    rig.wheel(rotation(), -1);
    expect(rotation().value).toBe(122.1);
    rig.wheel(rotation(), -1);
    expect(rotation().value).toBe(118);
  });

  it("carries the arrow keys past them", () => {
    const { rig, chooseMode, slider } = setup();
    chooseMode("white-preserving");
    const rotation = () => slider("Rotation", "Red primary");
    act(() => rotation().onChange(118));
    rig.arrow(rotation(), 1);
    expect(rotation().value).toBe(122.1);
    rig.arrow(rotation(), -1);
    expect(rotation().value).toBe(118);
  });

  it("lets a drag through where only one value is refused", () => {
    const { rig, chooseMode, slider } = setup();
    chooseMode("primaries");
    act(() => slider("Purity", "Red primary").onChange(0.8));
    rig.commits.length = 0;
    const hue = () => slider("Hue", "Red primary");
    act(() => rig.drag(hue(), 118.5));
    act(() => rig.drag(hue(), 120));
    expect(rig.shown(hue())).toBe(120);
    expect(rig.commits).toEqual([]);
    act(() => rig.drag(hue(), 121));
    act(() => rig.release(hue()));
    expect(hue().value).toBe(121);
    expect(rig.commits).toEqual(["Channel Mixer red hue"]);
  });

  it("still ends a drag that reaches a value with none taken beyond it", () => {
    const { rig, chooseMode, slider } = setup();
    chooseMode("primaries");
    rig.commits.length = 0;
    act(() => rig.drag(slider("Hue", "Red primary"), 100));
    act(() => rig.drag(slider("Hue", "Red primary"), 130));
    expect(rig.shown(slider("Hue", "Red primary"))).toBe(100);
    expect(rig.commits).toEqual(["Channel Mixer red hue"]);
    expect(screen.getByRole("status").textContent).toBe(FAR_EDGE_NOTICE);
  });
});

describe("a primary's hue turned onto the far edge", () => {
  it("names the purity it waits on while the purity is 1", () => {
    const { chooseMode, slider } = setup();
    chooseMode("primaries");
    act(() => slider("Hue", "Red primary").onChange(150));
    expect(screen.getByRole("status").textContent).toBe(FAR_EDGE_NOTICE);
    act(() => slider("Hue", "Green primary").onChange(-130));
    expect(screen.getByRole("status").textContent).toBe(FAR_EDGE_NOTICE);
  });

  it("is taken once the purity is off 1", () => {
    const { chooseMode, slider } = setup();
    chooseMode("primaries");
    act(() => slider("Purity", "Red primary").onChange(1.2));
    act(() => slider("Hue", "Red primary").onChange(150));
    expect(slider("Hue", "Red primary").value).toBe(150);
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("is the plain refusal at a hue no purity opens", () => {
    const { rig, chooseMode, slider } = setup();
    chooseMode("primaries");
    act(() => slider("Purity", "Red primary").onChange(0.8));
    act(() => rig.drag(slider("Hue", "Red primary"), 120));
    expect(screen.getByRole("status").textContent).toBe(DEGENERATE_NOTICE);
  });
});

describe("the reason a refusal gives", () => {
  it("is the white sitting below black for a Gain at or below 0", () => {
    const { rig, chooseMode, slider } = setup();
    chooseMode("primaries");
    const field = rig.type(slider("Gain"), "0");
    expect(screen.getByRole("status").textContent).toBe(PRIMARIES_BELOW_BLACK_NOTICE);
    act(() => field.blur());
    expect(slider("Gain").value).toBe(1);
  });

  it("is nothing for an angle that is the same turn as the one held", () => {
    const { chooseMode, slider } = setup();
    chooseMode("simple");
    act(() => slider("Hue rotation").onChange(180));
    act(() => slider("Hue rotation").onChange(-180));
    expect(screen.queryByRole("status")).toBeNull();
    expect(slider("Hue rotation").value).toBe(180);
  });
});
