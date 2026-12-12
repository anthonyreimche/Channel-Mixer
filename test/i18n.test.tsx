// Channel Mixer in the interface's language (Safelight 3.2.11, #326). Its text
// is keyed by the English: the panel reads it through api.i18n, and the panel's
// registered title Safelight translates under the same key. Notices are kept
// in English in the panel's store and translated as they show. Every locale
// file translates every key the extension shows.

import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import {
  DEGENERATE_NOTICE,
  FAR_EDGE_NOTICE,
  INERT_NOTICE,
  NOTICES,
  PRIMARIES_BELOW_BLACK_NOTICE,
  PRIMARIES_ZERO_COLUMN_NOTICE,
  SIMPLE_ZERO_ROW_NOTICE,
} from "../src/controller";
import { activate, deactivate } from "../src/index";
import { PRIMARIES, SIMPLE, WHITE_PRESERVING } from "../src/layouts";
import { DEFAULT_PARAMS, type Params } from "../src/model";
import { ChannelMixerPanel } from "../src/Panel";
import { bagPatch } from "../src/params";
import { React } from "../src/rt";
import manifest from "../safelight.json";
import { fakeApi } from "./support/fake-api";

const LOCALES = join(dirname(fileURLToPath(import.meta.url)), "..", "locales");
const locale = (code: string): Record<string, string> =>
  JSON.parse(readFileSync(join(LOCALES, `${code}.json`), "utf8"));
const placeholders = (text: string) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

afterEach(() => {
  cleanup();
  deactivate();
});

const tab = (name: string) =>
  act(() => {
    fireEvent.click(screen.getByRole("tab", { name }));
  });

const chooseMode = (label: string, mode: string) =>
  act(() => {
    fireEvent.change(screen.getByLabelText(label), { target: { value: mode } });
  });

/** Every key Channel Mixer shows: what it registers, what its panel asks for
 *  on each tab and in each mode, and every notice it can show. */
function shownKeys(): Set<string> {
  const keys = new Set<string>([manifest.name]);
  const visit = (params: Partial<Params>, steps: () => void) => {
    const rig = fakeApi(bagPatch({ ...DEFAULT_PARAMS, ...params }));
    activate(rig.api);
    for (const p of rig.panels) keys.add(p.title);
    render(<ChannelMixerPanel />);
    steps();
    for (const k of rig.asked) keys.add(k);
    cleanup();
    deactivate();
  };
  visit({}, () => {
    tab("Outputs");
    tab("Space");
  });
  for (const mode of ["simple", "primaries", "white-preserving"]) visit({}, () => chooseMode("Mixer mode", mode));
  visit({ normalizeGreen: false }, () => chooseMode("Mixer mode", "simple"));

  const notices = [
    ...Object.values(NOTICES),
    SIMPLE_ZERO_ROW_NOTICE,
    PRIMARIES_ZERO_COLUMN_NOTICE,
    PRIMARIES_BELOW_BLACK_NOTICE,
    DEGENERATE_NOTICE,
    FAR_EDGE_NOTICE,
    INERT_NOTICE,
    ...[...SIMPLE, ...PRIMARIES, ...WHITE_PRESERVING].flatMap((g) => g.sliders.flatMap((s) => (s.inert ? [s.inert] : []))),
  ];
  for (const n of notices) keys.add(n);
  return keys;
}

describe("Channel Mixer in other languages", () => {
  it("declares the languages it ships, and needs the Safelight that reads them", () => {
    const files = readdirSync(LOCALES).map((f) => f.replace(/\.json$/, "")).sort();
    expect([...manifest.languages.available].sort()).toEqual(files);
    expect(manifest.minAppVersion).toBe("3.2.11");
  });

  it("translates every key it shows, in every language, with the same placeholders", () => {
    const keys = [...shownKeys()].sort();
    for (const code of manifest.languages.available) {
      const table = locale(code);
      expect(keys.filter((k) => !(k in table)), `${code} is missing`).toEqual([]);
      expect(Object.keys(table).filter((k) => !keys.includes(k)), `${code} has unused`).toEqual([]);
      for (const k of keys) expect(placeholders(table[k]), `${code} ${k}`).toEqual(placeholders(k));
    }
  });

  it("shows its tabs, rows, switches and notices in the language in use, keeping Undo's step names in English", () => {
    const fr = locale("fr");
    const rig = fakeApi(bagPatch({ ...DEFAULT_PARAMS, normalizeGreen: false }), { language: "fr", messages: fr });
    activate(rig.api);
    const { container } = render(<ChannelMixerPanel />);
    expect(screen.getAllByRole("tab").map((t) => t.textContent)).toEqual([fr.Mixer, fr.Outputs, fr.Space]);
    expect(screen.getByRole("region", { name: fr["Output red"] })).toBeTruthy();
    expect(rig.sliders(container)[0].label).toBe(fr["Input R"]);
    chooseMode(fr["Mixer mode"], "simple");
    expect(screen.getByRole("status").textContent).toBe(fr[NOTICES.simple]);
    act(() => {
      fireEvent.click(screen.getByLabelText(fr["Normalize output green"]));
    });
    expect(rig.commits).toEqual(["Channel Mixer normalize output green"]);
  });
});
