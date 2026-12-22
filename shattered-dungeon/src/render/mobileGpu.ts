/** Phones and tablets share a constrained GPU with the browser and other tabs. */
export function isMobileGpu(nav: Pick<Navigator, 'userAgent' | 'maxTouchPoints'> | undefined = typeof navigator === 'undefined' ? undefined : navigator): boolean {
  if (!nav) return false;
  return /Android|iPhone|iPad|iPod|Mobile/i.test(nav.userAgent) || (/Macintosh/i.test(nav.userAgent) && nav.maxTouchPoints > 1);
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
