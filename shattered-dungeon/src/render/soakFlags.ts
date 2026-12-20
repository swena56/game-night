/**
 * GPU soak test (crash hunting on phones): each variant switches one suspect off, so runs that last tell which part
 * of the view a device's GPU resets on. Hidden objects move to a layer the camera never draws, so nothing that later
 * toggles `.visible` brings them back, and their shaders are never compiled.
 */
import type { GraphicsOverrides } from './graphicsQuality';

export type SoakVariant = 'baseline' | 'no_water' | 'no_lava' | 'no_lights' | 'no_atmosphere' | 'half_res';

export const SOAK_VARIANTS: { id: SoakVariant; label: string; hint: string }[] = [
  { id: 'baseline', label: 'Normal (Low)', hint: 'Low graphics, nothing switched off: the control run' },
  { id: 'no_water', label: 'No water', hint: 'Water surfaces, ripples and mist hidden' },
  { id: 'no_lava', label: 'No lava / ground glow', hint: 'Magma shader, fissures and glowing ground detail hidden' },
  { id: 'no_lights', label: 'No torch lights', hint: 'Torch budget 0: no point lights besides the hero' },
  { id: 'no_atmosphere', label: 'No atmosphere / AO', hint: 'Atmosphere and ambient occlusion off' },
  { id: 'half_res', label: 'Half resolution', hint: 'Quarter the pixels: tests heat and fill rate' },
];

export const SOAK_HIDDEN_LAYER = 31;

/** Variant → which objects the scene hides. Set by the soak runner; empty when no soak is running. */
export const soakHide = { water: false, lava: false };

export function soakOverrides(v: SoakVariant): GraphicsOverrides {
  if (v === 'no_lights') return { torchBudget: 0 };
  if (v === 'no_atmosphere') return { atmosphere: false, ambientOcclusion: false };
  if (v === 'half_res') return { resolutionScale: 0.5 };
  return {};
}

export function setSoakVariant(v: SoakVariant | null): void {
  soakHide.water = v === 'no_water';
  soakHide.lava = v === 'no_lava';
}
