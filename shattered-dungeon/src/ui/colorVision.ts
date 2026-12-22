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

export type ElementStatusKey = 'fire' | 'frost' | 'lightning' | 'poison' | 'arcane' | 'bleed';
export type RarityTierKey = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';
export type TelegraphKindKey = 'melee' | 'ranged' | 'area' | 'hazard' | 'safe';

export interface StatusPaletteEntry {
  color: string;
  bg: string;
  shape: string;
  label: string;
}

const BASE_ELEMENTS: Record<ElementStatusKey, StatusPaletteEntry> = {
  fire: { color: '#ff7b3b', bg: '#261006', shape: '▲', label: 'Fire' },
  frost: { color: '#64d2ff', bg: '#081b26', shape: '◆', label: 'Frost' },
  lightning: { color: '#ffd60a', bg: '#241e03', shape: '⚡', label: 'Lightning' },
  poison: { color: '#6ee77a', bg: '#0a210f', shape: '●', label: 'Poison' },
  arcane: { color: '#c77dff', bg: '#1b0d26', shape: '◈', label: 'Arcane' },
  bleed: { color: '#ff5c7c', bg: '#260a12', shape: '▼', label: 'Bleed' },
};

const CVD_RG_ELEMENTS: Record<ElementStatusKey, StatusPaletteEntry> = {
  fire: { color: '#e69f00', bg: '#241800', shape: '▲', label: 'Fire' },
  frost: { color: '#56b4e9', bg: '#081b26', shape: '◆', label: 'Frost' },
  lightning: { color: '#f0e442', bg: '#242205', shape: '⚡', label: 'Lightning' },
  poison: { color: '#26b889', bg: '#051f17', shape: '●', label: 'Poison' },
  arcane: { color: '#cc79a7', bg: '#210c19', shape: '◈', label: 'Arcane' },
  bleed: { color: '#f06e14', bg: '#261000', shape: '▼', label: 'Bleed' },
};

const CVD_TRIT_ELEMENTS: Record<ElementStatusKey, StatusPaletteEntry> = {
  fire: { color: '#ff6b5b', bg: '#260c09', shape: '▲', label: 'Fire' },
  frost: { color: '#45d0c8', bg: '#071f1d', shape: '◆', label: 'Frost' },
  lightning: { color: '#ffd166', bg: '#241c07', shape: '⚡', label: 'Lightning' },
  poison: { color: '#70e0a8', bg: '#0a2116', shape: '●', label: 'Poison' },
  arcane: { color: '#f78fb3', bg: '#260c16', shape: '◈', label: 'Arcane' },
  bleed: { color: '#ff5c6c', bg: '#26080d', shape: '▼', label: 'Bleed' },
};

export const ELEMENT_PALETTES: Record<ColorVision, Record<ElementStatusKey, StatusPaletteEntry>> = {
  off: BASE_ELEMENTS,
  deuteranopia: CVD_RG_ELEMENTS,
  protanopia: CVD_RG_ELEMENTS,
  tritanopia: CVD_TRIT_ELEMENTS,
};

export const RARITY_PALETTES: Record<ColorVision, Record<RarityTierKey, StatusPaletteEntry>> = {
  off: {
    common: { color: '#c4c9d4', bg: '#1e2128', shape: '•', label: 'Common' },
    uncommon: { color: '#5ee88b', bg: '#0f2c1a', shape: '◆', label: 'Uncommon' },
    rare: { color: '#5eb5ff', bg: '#0e243a', shape: '★', label: 'Rare' },
    epic: { color: '#c77dff', bg: '#28143a', shape: '❖', label: 'Epic' },
    legendary: { color: '#ffb84d', bg: '#362208', shape: '♛', label: 'Legendary' },
  },
  deuteranopia: {
    common: { color: '#d0d5df', bg: '#1e2128', shape: '•', label: 'Common' },
    uncommon: { color: '#56b4e9', bg: '#0c2638', shape: '◆', label: 'Uncommon' },
    rare: { color: '#f0e442', bg: '#333008', shape: '★', label: 'Rare' },
    epic: { color: '#cc79a7', bg: '#210c19', shape: '❖', label: 'Epic' },
    legendary: { color: '#e69f00', bg: '#332200', shape: '♛', label: 'Legendary' },
  },
  protanopia: {
    common: { color: '#d0d5df', bg: '#1e2128', shape: '•', label: 'Common' },
    uncommon: { color: '#56b4e9', bg: '#0c2638', shape: '◆', label: 'Uncommon' },
    rare: { color: '#f0e442', bg: '#333008', shape: '★', label: 'Rare' },
    epic: { color: '#cc79a7', bg: '#210c19', shape: '❖', label: 'Epic' },
    legendary: { color: '#e69f00', bg: '#332200', shape: '♛', label: 'Legendary' },
  },
  tritanopia: {
    common: { color: '#d0d5df', bg: '#1e2128', shape: '•', label: 'Common' },
    uncommon: { color: '#45d0c8', bg: '#0a2b29', shape: '◆', label: 'Uncommon' },
    rare: { color: '#ff8da1', bg: '#38131d', shape: '★', label: 'Rare' },
    epic: { color: '#ffb570', bg: '#36200b', shape: '❖', label: 'Epic' },
    legendary: { color: '#ffd166', bg: '#362a0b', shape: '♛', label: 'Legendary' },
  },
};

export const TELEGRAPH_PALETTES: Record<ColorVision, Record<TelegraphKindKey, StatusPaletteEntry>> = {
  off: {
    melee: { color: '#ff6b6b', bg: '#260a0a', shape: '✕', label: 'Melee threat' },
    ranged: { color: '#ffad42', bg: '#261705', shape: '○', label: 'Ranged threat' },
    area: { color: '#e07bff', bg: '#1f0b26', shape: '◇', label: 'Area telegraph' },
    hazard: { color: '#ffd60a', bg: '#241e03', shape: '⚠', label: 'Hazard' },
    safe: { color: '#5ee88b', bg: '#0a1f12', shape: '✓', label: 'Safe' },
  },
  deuteranopia: {
    melee: { color: '#f06e14', bg: '#261000', shape: '✕', label: 'Melee threat' },
    ranged: { color: '#e69f00', bg: '#261900', shape: '○', label: 'Ranged threat' },
    area: { color: '#cc79a7', bg: '#210c19', shape: '◇', label: 'Area telegraph' },
    hazard: { color: '#f0e442', bg: '#333008', shape: '⚠', label: 'Hazard' },
    safe: { color: '#56b4e9', bg: '#0c2638', shape: '✓', label: 'Safe' },
  },
  protanopia: {
    melee: { color: '#f06e14', bg: '#261000', shape: '✕', label: 'Melee threat' },
    ranged: { color: '#e69f00', bg: '#261900', shape: '○', label: 'Ranged threat' },
    area: { color: '#cc79a7', bg: '#210c19', shape: '◇', label: 'Area telegraph' },
    hazard: { color: '#f0e442', bg: '#333008', shape: '⚠', label: 'Hazard' },
    safe: { color: '#56b4e9', bg: '#0c2638', shape: '✓', label: 'Safe' },
  },
  tritanopia: {
    melee: { color: '#ff6377', bg: '#26090e', shape: '✕', label: 'Melee threat' },
    ranged: { color: '#ff9f68', bg: '#261308', shape: '○', label: 'Ranged threat' },
    area: { color: '#f78fb3', bg: '#260c16', shape: '◇', label: 'Area telegraph' },
    hazard: { color: '#ffd166', bg: '#241c07', shape: '⚠', label: 'Hazard' },
    safe: { color: '#45d0c8', bg: '#071f1d', shape: '✓', label: 'Safe' },
  },
};

export function getAccessibleStatusStyle(
  mode: ColorVision,
  category: 'element' | 'rarity' | 'telegraph',
  key: string,
): StatusPaletteEntry {
  if (category === 'element') return ELEMENT_PALETTES[mode][key as ElementStatusKey] ?? ELEMENT_PALETTES[mode].fire;
  if (category === 'rarity') return RARITY_PALETTES[mode][key as RarityTierKey] ?? RARITY_PALETTES[mode].common;
  return TELEGRAPH_PALETTES[mode][key as TelegraphKindKey] ?? TELEGRAPH_PALETTES[mode].hazard;
}

function relativeLuminance(hex: string): number {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const lin = (c: number) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

/** WCAG 2.1 contrast ratio between two hex colors (1..21). */
export function contrastRatio(hexA: string, hexB: string): number {
  const l1 = relativeLuminance(hexA);
  const l2 = relativeLuminance(hexB);
  const hi = Math.max(l1, l2);
  const lo = Math.min(l1, l2);
  return (hi + 0.05) / (lo + 0.05);
}

export function colorVisionCssVars(mode: ColorVision): Record<string, string> {
  const el = ELEMENT_PALETTES[mode];
  const tg = TELEGRAPH_PALETTES[mode];
  return {
    '--spd-elem-fire': el.fire.color,
    '--spd-elem-frost': el.frost.color,
    '--spd-elem-lightning': el.lightning.color,
    '--spd-elem-poison': el.poison.color,
    '--spd-elem-arcane': el.arcane.color,
    '--spd-elem-bleed': el.bleed.color,
    '--spd-tele-melee': tg.melee.color,
    '--spd-tele-ranged': tg.ranged.color,
    '--spd-tele-area': tg.area.color,
    '--spd-tele-hazard': tg.hazard.color,
    '--spd-tele-safe': tg.safe.color,
  };
}
