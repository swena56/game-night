/** Phones and tablets share a constrained GPU with the browser and other tabs. */
export function isMobileGpu(nav: Pick<Navigator, 'userAgent' | 'maxTouchPoints'> | undefined = typeof navigator === 'undefined' ? undefined : navigator): boolean {
  if (!nav) return false;
  return /Android|iPhone|iPad|iPod|Mobile/i.test(nav.userAgent) || (/Macintosh/i.test(nav.userAgent) && nav.maxTouchPoints > 1);
}

/** Integrated Intel/mobile/software GPUs where 4x default-framebuffer MSAA and 9-tap soft shadows heavily bottleneck fillrate. */
export function isIntegratedOrSoftwareGpu(rendererStr: string): boolean {
  return /Intel.*(?:HD|UHD|Iris|Graphics|Haswell|Broadwell|Skylake|Kaby Lake|Coffee Lake|Comet Lake|Bay Trail|Gemini Lake|Apollo Lake)|SwiftShader|llvmpipe|Software|Mali|Adreno|PowerVR/i.test(rendererStr);
}

/** Mobile tile-based GPUs (especially ARM Mali) can stall or drop contexts under EXT_disjoint_timer_query_webgl2. */
export function shouldUseGpuTimer(mobile: boolean, rendererStr: string): boolean {
  return !mobile && !/Mali|Adreno|PowerVR/i.test(rendererStr);
}

let cachedProbedRenderer: string | null = null;

/** Lightweight one-shot probe for the unmasked GL renderer string before constructing the main WebGL context. */
export function probeGpuRenderer(): string {
  if (cachedProbedRenderer !== null) return cachedProbedRenderer;
  if (typeof document === 'undefined') return '';
  try {
    const c = document.createElement('canvas');
    c.width = c.height = 1;
    const gl = (c.getContext('webgl2', { antialias: false, depth: false, stencil: false }) ??
      c.getContext('webgl', { antialias: false, depth: false, stencil: false })) as WebGLRenderingContext | null;
    if (!gl) return '';
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    // Do not call WEBGL_lose_context.loseContext(): synthetic context losses count toward Chrome's origin blocklist.
    cachedProbedRenderer = String((dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)) || '');
    return cachedProbedRenderer;
  } catch {
    return '';
  }
}

/**
 * Self-contained DOM overlay shown while WebGL resources are rebuilt after context loss.
 * Safe in Node/SSR environments where `document` is unavailable.
 */
export class ContextRecoveryBanner {
  private el: HTMLDivElement | null = null;
  private visible = false;

  get isVisible(): boolean {
    return this.visible;
  }

  show(message = 'Restoring dungeon view…'): void {
    this.visible = true;
    if (typeof document === 'undefined') return;
    if (!this.el) {
      const div = document.createElement('div');
      div.setAttribute('data-torchworn-recovery', '1');
      div.setAttribute('role', 'status');
      div.style.cssText = [
        'position:fixed',
        'inset:0',
        'display:flex',
        'align-items:center',
        'justify-content:center',
        'background:rgba(10,12,18,0.72)',
        'color:#f5efe6',
        'font:600 15px/1.4 system-ui,sans-serif',
        'letter-spacing:0.03em',
        'pointer-events:none',
        'z-index:9999',
      ].join(';');
      this.el = div;
    }
    this.el.textContent = message;
    if (!this.el.parentNode && document.body) {
      document.body.appendChild(this.el);
    }
  }

  hide(): void {
    this.visible = false;
    if (this.el && this.el.parentNode) {
      this.el.parentNode.removeChild(this.el);
    }
  }

  dispose(): void {
    this.hide();
    this.el = null;
  }
}
