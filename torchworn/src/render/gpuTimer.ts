/** Asynchronous WebGL2 draw timings. A missing extension is normal on many browsers and GPUs. */
interface TimerExtension { TIME_ELAPSED_EXT: number; GPU_DISJOINT_EXT: number }

export class GpuTimer {
  private readonly ext: TimerExtension | null;
  private active: WebGLQuery | null = null;
  private pending: WebGLQuery[] = [];
  private values: number[] = [];
  private lastStart = -Infinity;
  private lastPoll = -Infinity;

  constructor(private readonly gl: WebGL2RenderingContext, enabled = true) {
    this.ext = enabled ? (gl.getExtension('EXT_disjoint_timer_query_webgl2') as TimerExtension | null) : null;
  }

  private lost(): boolean {
    return Boolean((this.gl as { isContextLost?: () => boolean }).isContextLost?.());
  }

  get supported(): boolean { return this.ext !== null; }
  get averageMs(): number | null {
    return this.values.length ? this.values.reduce((a, b) => a + b, 0) / this.values.length : null;
  }

  /** Poll without waiting for the GPU, and start at most four bounded queries per second. */
  begin(now: number): void {
    if (!this.ext || this.lost()) return;
    if (now - this.lastPoll >= 250) {
      this.poll();
      this.lastPoll = now;
    }
    if (this.active || this.pending.length >= 4 || now - this.lastStart < 250) return;
    const query = this.gl.createQuery();
    if (!query) return;
    this.gl.beginQuery(this.ext.TIME_ELAPSED_EXT, query);
    this.active = query;
    this.lastStart = now;
  }

  end(): void {
    if (!this.ext || !this.active) return;
    if (!this.lost()) this.gl.endQuery(this.ext.TIME_ELAPSED_EXT);
    this.pending.push(this.active);
    this.active = null;
  }

  private poll(): void {
    if (!this.ext || this.lost()) return;
    if (this.gl.getParameter(this.ext.GPU_DISJOINT_EXT)) {
      for (const query of this.pending) this.gl.deleteQuery(query);
      this.pending = [];
      this.values = [];
      return;
    }
    const remaining: WebGLQuery[] = [];
    for (const query of this.pending) {
      if (!this.gl.getQueryParameter(query, this.gl.QUERY_RESULT_AVAILABLE)) {
        remaining.push(query);
        continue;
      }
      const nanos = Number(this.gl.getQueryParameter(query, this.gl.QUERY_RESULT));
      this.gl.deleteQuery(query);
      if (Number.isFinite(nanos) && nanos >= 0) this.values.push(nanos / 1e6);
    }
    this.pending = remaining;
    if (this.values.length > 30) this.values.splice(0, this.values.length - 30);
  }

  /** Discard old samples when the workload changes or a context is lost. */
  reset(): void {
    const contextLost = this.lost();
    if (this.active && this.ext) {
      if (!contextLost) {
        this.gl.endQuery(this.ext.TIME_ELAPSED_EXT);
        this.gl.deleteQuery(this.active);
      }
      this.active = null;
    }
    if (!contextLost) {
      for (const query of this.pending) this.gl.deleteQuery(query);
    }
    this.pending = [];
    this.values = [];
    this.lastStart = this.lastPoll = -Infinity;
  }

  dispose(): void { this.reset(); }
}
