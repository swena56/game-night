/**
 * Colour-vision support (polish plan phase 3): a daltonize filter for the 3D view. It simulates the chosen
 * colour-vision deficiency, then shifts the colour information that would be lost into channels the player
 * can still tell apart, so red danger vs green safe (and similar pairs) stay distinct.
 */
export type ColorVision = 'off' | 'deuteranopia' | 'protanopia' | 'tritanopia';

type M3 = [number, number, number, number, number, number, number, number, number];

/** Dichromat simulation matrices (sRGB approximation after Viénot et al.). */
const SIM: Record<Exclude<ColorVision, 'off'>, M3> = {
  protanopia: [0.567, 0.433, 0, 0.558, 0.442, 0, 0, 0.242, 0.758],
  deuteranopia: [0.625, 0.375, 0, 0.7, 0.3, 0, 0, 0.3, 0.7],
  tritanopia: [0.95, 0.05, 0, 0, 0.433, 0.567, 0, 0.475, 0.525],
};

/**
 * Where the lost information goes. Red/green deficiencies: the red-minus-green error is pushed into blue (and a
 * little into green), which both still see. Tritanopia: blue error is pushed into red and green. Chosen by
 * measuring how far apart confusable pairs end up after simulation (see tests/phase3_finish.test.ts); the
 * classic Fidaner shift actually pulled this game's red/green pairs closer together.
 */
const SHIFT: Record<Exclude<ColorVision, 'off'>, M3> = {
  protanopia: [0, 0, 0, 0.3, -0.3, 0, 1, -1, 0],
  deuteranopia: [0, 0, 0, 0.3, -0.3, 0, 1, -1, 0],
  tritanopia: [0, 0, 0.7, 0, 0, 0.7, 0, 0, 0],
};

function mul(a: M3, b: M3): M3 {
  const r = new Array(9).fill(0) as M3;
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) for (let k = 0; k < 3; k++) r[i * 3 + j] += a[i * 3 + k] * b[k * 3 + j];
  return r;
}

/** The 3×3 daltonize matrix: D = I + SHIFT · (I − SIM). Identity when off. */
export function daltonizeMatrix(mode: ColorVision): M3 {
  const I: M3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  if (mode === 'off') return I;
  const err = I.map((v, i) => v - SIM[mode][i]) as M3;
  const shifted = mul(SHIFT[mode], err);
  return I.map((v, i) => +(v + shifted[i]).toFixed(4)) as M3;
}

/** `values` for an SVG feColorMatrix (4×5, alpha untouched). */
export function feColorMatrixValues(mode: ColorVision): string {
  const m = daltonizeMatrix(mode);
  return [m[0], m[1], m[2], 0, 0, m[3], m[4], m[5], 0, 0, m[6], m[7], m[8], 0, 0, 0, 0, 0, 1, 0].join(' ');
}

export const COLOR_VISION_MODES: { id: ColorVision; label: string }[] = [
  { id: 'off', label: 'Off' },
  { id: 'deuteranopia', label: 'Deuteranopia' },
  { id: 'protanopia', label: 'Protanopia' },
  { id: 'tritanopia', label: 'Tritanopia' },
];

export const colorVisionFilterId = (mode: ColorVision) => `spd-cvd-${mode}`;
