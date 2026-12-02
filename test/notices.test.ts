// The panel's refusal notices are the kit's hint text, under the mode menu or
// the refused slider's section. The narrowest place they show is a mask's copy:
// the Masking card's body is 180px wide. The default 269px dock holds about 46
// characters on a line at the default text size and 41 at Larger text, so
// 180px holds about 27 at Larger text. Each notice is kept to one line there.

import { describe, expect, it } from "vitest";
import {
  DEGENERATE_NOTICE,
  FAR_EDGE_NOTICE,
  NOTICES,
  PRIMARIES_BELOW_BLACK_NOTICE,
  PRIMARIES_ZERO_COLUMN_NOTICE,
  SIMPLE_ZERO_ROW_NOTICE,
  INERT_NOTICE,
} from "../src/controller";
import { PRIMARIES, SIMPLE, WHITE_PRESERVING, type Layout } from "../src/layouts";

const LINE = 27;

describe("refusal notices", () => {
  it("fit one line of a mask's copy, the narrowest place they show, at Larger text too", () => {
    const groups = <V,>(layout: Layout<V>) => layout.flatMap((g) => g.sliders.map((s) => ({ inert: s.inert })));
    const sliders = [...groups(SIMPLE), ...groups(PRIMARIES), ...groups(WHITE_PRESERVING)];
    const texts = [
      ...Object.values(NOTICES),
      PRIMARIES_ZERO_COLUMN_NOTICE,
      PRIMARIES_BELOW_BLACK_NOTICE,
      SIMPLE_ZERO_ROW_NOTICE,
      DEGENERATE_NOTICE,
      FAR_EDGE_NOTICE,
      INERT_NOTICE,
      ...sliders.flatMap((s) => (s.inert ? [s.inert] : [])),
    ];
    for (const text of texts) expect(text.length, text).toBeLessThanOrEqual(LINE);
  });
});
