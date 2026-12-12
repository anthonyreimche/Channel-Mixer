# Channel Mixer for Safelight

A [Safelight](https://github.com/anthonyreimche/SafeLight) extension: a channel
mixer that rebuilds each output channel from the input red, green and blue
with a 3×3 matrix, worked in the space of your choice, then colourfulness,
brightness and B&W rows on top. The panel edits that one matrix four ways: the
nine coefficients, or a hue rotation with chroma stretches, or the matrix's
primaries and white, or primaries turned around a white that stays put. It is
a port of an open source *colour calibration* channel mixer (see Credits).

## What it does

### The Mixer tab

Choose a **mode**. Every mode edits the same matrix, and the edit stores only
the matrix, so you can switch freely; a mode that can't show the current
matrix says why and stays on Complete.

- **Complete**: the nine coefficients, as *Output red / green / blue* rows of
  *Input R, G, B* (−2 to 2). Each row's **Normalize** divides it by its sum,
  so the row keeps a neutral grey neutral and only moves colour. All three are
  on by default.
- **Simple** (needs all three rows' **Normalize** on): *Hue rotation* turns
  the whole chroma plane; under *Chroma*, *Orientation*, *u stretch* and
  *v stretch* scale chroma along two perpendicular axes (1 keeps it, 0 removes
  it, −1 reverses it, beyond ±1 adds contrast); under *Achromatic coupling*,
  *Hue* and *Amount* let one chroma direction brighten or darken the image. A
  slider that can't change the matrix as it stands doesn't move: a drag on it
  stops at once, and a notice under its section says what it waits on. The
  axes' orientation needs unequal stretches, the coupling hue a coupling
  amount; until then each reads 0, its reset value.
- **Primaries**: where each output primary sits, by *Hue* (a turn around the
  white) and *Purity* (1 is the space's own primary, 0 the white). Under
  *Achromatic axis* are the hue and purity of the white the three columns add
  up to, and under *Gain correction* its *Gain* (above 0: at 0 or below,
  every colour would sit at or below black). A hue needs a purity above 0
  to act. Entering this mode writes the matrix as applied and turns the rows'
  normalization off, since the mode describes the matrix as it is applied.
- **White-preserving**: each primary's *Rotation* around the white and
  *Saturation* (its distance to the white, −100 to +100); the column
  strengths are solved so the white maps to itself. A uniform saturation is
  the classic saturation matrix. The lower a primary's saturation, the more
  the solve leans on that input channel alone, and the more the whole image
  loses colour.

The reduced modes keep each slider where you set it, and an undo or redo
back to a step you set, or a trip to Complete and back, shows that step's
values again. A matrix the panel
didn't set, such as a preset's, is read in one of the ways the mode can show
it.

Some values would collapse the mixer and are refused with a notice:

- a primary placed on the white (Saturation −100 in White-preserving;
  Purity 0 in Primaries while the white's purity is 0 too) leaves the white
  solve no use for the other two primaries, so every output channel would be
  made of one input and the whole photo would turn grey;
- a primary turned onto another one, or in line with the other two: in
  White-preserving a Rotation of about 118° to 122° either way at the default
  saturations; in Primaries, with the other two primaries untouched, a Hue of
  exactly ±120°, and, while that primary's Purity is 1, every Hue from ±120°
  to ±180°, since a primary turned that far at full purity sits on the far
  edge of the gamut, in line with the other two. A Purity above or below 1
  opens those hues, and the notice says so.

A drag carries on past refused values when the mode takes values beyond
them: until the pointer reaches one, the mixer holds the last value it took,
and a release there keeps that value. A drag that reaches a refused value with
none taken beyond it stops at the last value the mode took. Either way the
drag is one undo step. Shift+wheel and the arrow keys step over refused values
to the next one the mode takes. A typed value that is refused leaves the mixer
as it was before you started typing, and the field keeps what you type so a
value such as 0.5 can still be typed past its leading 0.

Hues, rotations and orientations are in degrees, shown without the ° sign.
In Primaries and White-preserving the hues and rotations span ±180°, so the
channel swaps, which turn the primaries by 120°, sit within the sliders'
range.

### The Outputs tab

- **Colourfulness**: per input channel, pushes colours away from grey (or,
  negative, toward it) without changing greys.
- **Brightness**: per input channel, brightens or darkens the pixel by how
  much of that channel it holds.
- **B&W**: any weight other than 0 turns the output monochrome, the grey being
  the weighted sum of the channels (normalized to a sum of 1 by default).

Each row has its own **Normalize**: colourfulness and brightness subtract the
row's mean, so only the differences between channels act.

### The Space tab

- **Mixing space**: *Working RGB (Rec. 2020)*, *XYZ*, *Bradford LMS* or
  *CAT16 LMS*. The matrix, the outputs and the primaries modes all work in it.
- **Gamut**: *Compression* (0 to 4) pulls the most saturated, brightest
  colours toward the white so they don't clip; 0 is off. *Clip negative RGB*
  clamps negative values at each step.

### Presets

The menu at the top sets every mixer value at once: film B&W
conversions (ILFORD HP5+, DELTA 100, DELTA 400 – 3200, FP4+, Fuji Acros 100,
weights from the makers' spectral sensitivities), a luminance B&W, a basic
channel mixer, and the three channel swaps.

**In masks:** add Channel Mixer to a mask from the Masking panel's Adjust tab
to mix inside that mask only. Each mask's copy keeps its own tab and mode.

**Defaults:** an untouched mixer renders the photo bit for bit unchanged, and
the dock header's *Reset to defaults* gives that back. Unlike the original
module, gamut compression and clipping start off: the original applies them as
soon as the module is switched on, and a Safelight stage has no switch, so the
first nudge of any slider would also compress the gamut. The original's own
*basic channel mixer* preset has them off too; turn them on in the Space tab.

### How it maps onto Safelight

The original module runs early in its scene-referred pipe, in its working
space, linear Rec.2020. The extension's stage runs early in Safelight's
scene-linear phase (priority 20), after the core's linear edits and before the
tone and colour tools. It takes Safelight's linear Rec.709 and converts to
Rec.2020 and back inside its own branch, so an idle mixer changes no bit. At
its defaults the stage is left out of the photo's program altogether (from
Safelight 3.2.1); the first edit that needs it brings it in, which takes a
moment once a session. White balance is the core's, so the original's CAT tab isn't here;
its "adaptation" choice survives as the mixing space.

Differences from the original module to be aware of:

- No non-linear Bradford: with the illuminant fixed at D50 it is the linear
  Bradford basis.
- Saturation algorithm versions 1 and 2 (legacy edits in the original) aren't
  ported.
- A normalized row that sums to exactly 0 is applied un-normalized; the
  original divides by zero there.
- A pixel the mixer takes to a brightness (or channel sum) at or below 0 has
  no chromaticity for the gamut mapping to work from, and comes out black.
  Rows that sum to 0 or below, or a strong achromatic coupling against a
  saturated colour, do that to the pixels they reach.
- The mode and the open tab are kept for the session, not across restarts.
  The dock panel keeps one of each whichever photo is open; each mask's copy
  in the Masking panel keeps its own.

### Tests

```bash
npm install
npm run check    # typecheck, build, then test
```

The unit tests pin the CPU model (`src/model.ts`, the pixel path) and the
modes (`src/modes.ts`) against the original module's formulas, and the
panel's behaviour. The shader was checked on Safelight's real renderer against
reference renders of a synthetic chart (22 cases: every basis, every output
row, gamut compression, clipping and all three reduced modes): largest
difference 3.2·10⁻⁶ in linear values, ΔE2000 0.000.

## Languages

From 1.1.0, on Safelight 3.2.11 or newer, the panel follows Safelight's
language: English, French, German, Simplified Chinese and Traditional Chinese.
The translations are in `locales/`, keyed by the English text. Undo's step
names stay in English, because they are saved with the edit.

## Credits

This ports the channel mixer of the *colour calibration* module in
[Ansel](https://ansel.photos/).

The math is faithful to `src/iop/channelmixerrgb.c` (params version 3,
saturation algorithm version 3) and `channelmixerrgb_shared.c` in Ansel:
commit_params' row normalization and output offsets, `loop_switch` for the
four bases with the illuminant at *same as pipeline (D50)*, `gamut_mapping` in
CIE 1976 u'v' around D50, `luma_chroma`, and the shared file's simple,
primaries and white-preserving parametrizations with their round-trip gates.
The LMS matrices are `chromatic_adaptation.h`'s, including the four-digit
Bradford pair; the Rec.709 and Rec.2020 matrices are the Bradford-adapted D50
ones lcms builds for Ansel's profiles. The reference renders of the shader
check came from `ansel-cli`.

## Licence

GPL-3.0-or-later, as the upstream code it ports (see Credits).
