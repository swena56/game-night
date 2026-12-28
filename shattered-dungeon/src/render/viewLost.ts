/**
 * A device that loses its 3D view under one graphics level will likely lose it there again. The step is remembered across
 * visits, and Automatic stays below it for as long as this version runs: the next one may have mended the cause.
 */
import { BUILD_ID } from '../buildInfo';
import { autoStart, autoStepIndex, autoSteps, PHONE_STEPS, type AutoStep } from './autoQuality';
import type { GraphicsQuality } from './graphicsQuality';
import { isMobileGpu } from './mobileGpu';

export interface ViewLost { version: string; step: number }

const VERSION = BUILD_ID.split('+')[0];
/** A view lost this soon says nothing about the level: the browser was still handing the last one back. */
const TOO_SOON_SEC = 20;

/** A phone takes the view from a page that is put away, whatever its level. Only a loss in plain sight counts. */
const IN_SIGHT_MS = 5000;
let shownAt = -Infinity;
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { shownAt = performance.now(); });
const inSight = (): boolean => typeof document === 'undefined' || (!document.hidden && performance.now() - shownAt > IN_SIGHT_MS);

/** What to remember after a loss. The lowest step counts, and a desktop's are not kept: there a driver restart is the usual cause. */
export function lostAt(before: ViewLost | undefined, at: { quality: GraphicsQuality; sharp: boolean; elapsed: number }, phone = isMobileGpu(), seen = inSight()): ViewLost | undefined {
  if (!phone || !seen || at.elapsed < TOO_SOON_SEC) return before;
  const step = autoStepIndex(PHONE_STEPS, at.quality, at.sharp);
  return { version: VERSION, step: before?.version === VERSION ? Math.min(before.step, step) : step };
}

/** The highest of a phone's steps Automatic may use, or undefined for all of them. */
export function viewCeiling(lost: ViewLost | undefined): number | undefined {
  return lost?.version === VERSION ? Math.max(0, lost.step - 1) : undefined;
}

/** The level the view is built at under Automatic, from what this device kept. */
export function startStep(p: { gfxQuality: GraphicsQuality; gfxSharp?: boolean; sharperPhone?: boolean; viewLost?: ViewLost }): AutoStep {
  const steps = autoSteps(isMobileGpu(), p.sharperPhone !== false, typeof window === 'undefined' ? 1 : window.devicePixelRatio);
  return autoStart(steps, p.gfxQuality, Boolean(p.gfxSharp), viewCeiling(p.viewLost));
}
