/** Preset budgets affect presentation only, never simulation or gameplay indicators. */
export type GraphicsQuality = 'low' | 'medium' | 'high' | 'ultra';

export const GRAPHICS_PRESETS: Record<GraphicsQuality, { pixelRatio: number; shadowSize: number; torches: number; postProcessing: boolean }> = {
  low: { pixelRatio: 1, shadowSize: 0, torches: 2, postProcessing: false },
  medium: { pixelRatio: 1.5, shadowSize: 1024, torches: 4, postProcessing: false },
  high: { pixelRatio: 2, shadowSize: 1024, torches: 6, postProcessing: true },
  ultra: { pixelRatio: 2, shadowSize: 2048, torches: 8, postProcessing: true },
};

/** Pixels a point on a phone with room to spare: a good half of its real sharpness, at just over twice the work. */
export const PHONE_SHARP = 1.5;

/** One conservative step down, used by the initial hardware check. */
export function lowerGraphicsQuality(quality: GraphicsQuality): GraphicsQuality {
  return quality === 'ultra' ? 'high' : quality === 'high' ? 'medium' : 'low';
}

/** Optional overrides; omitted values follow the selected preset. */
export interface GraphicsOverrides {
  resolutionScale?: 0.5 | 0.75 | 1;
  pixelRatio?: 1 | 1.5 | 2;
  shadowSize?: 0 | 512 | 1024 | 2048;
  particleQuality?: GraphicsQuality;
  textureDetail?: 'shared' | 'detailed';
  torchBudget?: 0 | 2 | 4 | 6 | 8;
  postProcessing?: boolean;
  postSamples?: 0 | 2 | 4;
  atmosphere?: boolean;
  ambientOcclusion?: boolean;
  /** Water Fresnel sheen and the dim environment on forged metal; off by default on Low. */
  reflections?: boolean;
  /** 'full' keeps every model part; 'adaptive' drops sub-pixel detail (see modelLod.ts). */
  modelDetail?: 'full' | 'adaptive';
}

/** Preferences come from local storage, so ignore malformed or obsolete values. */
export function sanitizeGraphicsOverrides(value: unknown): GraphicsOverrides {
  if (!value || typeof value !== 'object') return {};
  const source = value as Record<string, unknown>, out: GraphicsOverrides = {};
  if (source.resolutionScale === 0.5 || source.resolutionScale === 0.75 || source.resolutionScale === 1) out.resolutionScale = source.resolutionScale;
  if (source.pixelRatio === 1 || source.pixelRatio === 1.5 || source.pixelRatio === 2) out.pixelRatio = source.pixelRatio;
  if (source.shadowSize === 0 || source.shadowSize === 512 || source.shadowSize === 1024 || source.shadowSize === 2048) out.shadowSize = source.shadowSize;
  if (source.particleQuality === 'low' || source.particleQuality === 'medium' || source.particleQuality === 'high' || source.particleQuality === 'ultra') out.particleQuality = source.particleQuality;
  if (source.textureDetail === 'shared' || source.textureDetail === 'detailed') out.textureDetail = source.textureDetail;
  if (source.torchBudget === 0 || source.torchBudget === 2 || source.torchBudget === 4 || source.torchBudget === 6 || source.torchBudget === 8) out.torchBudget = source.torchBudget;
  if (typeof source.postProcessing === 'boolean') out.postProcessing = source.postProcessing;
  if (source.postSamples === 0 || source.postSamples === 2 || source.postSamples === 4) out.postSamples = source.postSamples;
  if (typeof source.atmosphere === 'boolean') out.atmosphere = source.atmosphere;
  if (typeof source.ambientOcclusion === 'boolean') out.ambientOcclusion = source.ambientOcclusion;
  if (typeof source.reflections === 'boolean') out.reflections = source.reflections;
  if (source.modelDetail === 'full' || source.modelDetail === 'adaptive') out.modelDetail = source.modelDetail;
  return out;
}

export function resolveGraphicsSettings(quality: GraphicsQuality, input: unknown, device: {
  pixelRatio: number; mobile: boolean; software: boolean; maxSamples: number;
  /** Automatic found room for a sharper picture on this phone. */
  sharp?: boolean;
}) {
  const overrides = sanitizeGraphicsOverrides(input);
  const preset = GRAPHICS_PRESETS[quality];
  // a phone draws one pixel a point unless there is known to be room for more, or the player asks for it by hand
  const sharp = device.mobile && Boolean(device.sharp || (overrides.pixelRatio ?? 1) > 1);
  const deviceCap = device.software ? 1 : device.mobile ? (sharp ? PHONE_SHARP : 1) : 2;
  const wanted = overrides.pixelRatio ?? (sharp ? PHONE_SHARP : preset.pixelRatio);
  const pixelRatio = Math.min(Math.max(0.1, device.pixelRatio || 1), wanted, deviceCap) * (overrides.resolutionScale ?? 1);
  const postProcessing = !device.software && (overrides.postProcessing ?? preset.postProcessing);
  const requestedSamples = overrides.postSamples ?? (quality === 'low' ? 0 : 4);
  return {
    pixelRatio,
    shadowSize: device.software ? 0 : overrides.shadowSize ?? preset.shadowSize,
    particleQuality: overrides.particleQuality ?? quality,
    textureDetail: overrides.textureDetail ?? (quality === 'low' ? 'shared' : 'detailed'),
    torchBudget: overrides.torchBudget ?? preset.torches,
    postProcessing,
    // The default framebuffer's antialiasing is fixed when WebGL is created; this controls the composer target.
    postSamples: postProcessing && !device.mobile ? Math.min(requestedSamples, device.maxSamples) : 0,
    atmosphere: overrides.atmosphere ?? true,
    ambientOcclusion: overrides.ambientOcclusion ?? true,
    // Off by default on phones: the environment needs PMREM half-float render passes and extra shader variants,
    // the newest GPU work in the renderer, and Android reports of WebGL context loss followed it (2026-12-19).
    reflections: overrides.reflections ?? (quality !== 'low' && !device.mobile),
    modelDetail: overrides.modelDetail ?? (quality === 'ultra' ? 'full' : 'adaptive'),
  };
}
