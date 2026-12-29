import { describe, expect, it } from 'vitest';
import { GpuTimer } from '../src/render/gpuTimer';

function fakeGl(supported = true) {
  let next = 0;
  const deleted: number[] = [];
  const ready = new Set<number>();
  let disjoint = false, active = -1;
  const gl = {
    QUERY_RESULT_AVAILABLE: 1, QUERY_RESULT: 2,
    getExtension: () => supported ? { TIME_ELAPSED_EXT: 3, GPU_DISJOINT_EXT: 4 } : null,
    getParameter: () => disjoint,
    createQuery: () => ({ id: next++ }),
    beginQuery: (_: number, q: { id: number }) => { active = q.id; },
    endQuery: () => { active = -1; },
    deleteQuery: (q: { id: number }) => deleted.push(q.id),
    getQueryParameter: (q: { id: number }, what: number) => what === 1 ? ready.has(q.id) : 3_500_000,
  };
  return { gl: gl as unknown as WebGL2RenderingContext, deleted, ready, setDisjoint: (value: boolean) => { disjoint = value; }, get active() { return active; } };
}

describe('asynchronous GPU timer', () => {
  it('reports unsupported without issuing queries', () => {
    const f = fakeGl(false), timer = new GpuTimer(f.gl);
    timer.begin(0); timer.end();
    expect(timer.supported).toBe(false);
    expect(timer.averageMs).toBeNull();
    expect(f.active).toBe(-1);
  });

  it('reads completed timings without waiting and converts nanoseconds to milliseconds', () => {
    const f = fakeGl(), timer = new GpuTimer(f.gl);
    timer.begin(0); timer.end();
    timer.begin(250); timer.end();
    expect(timer.averageMs).toBeNull();
    f.ready.add(0);
    timer.begin(500); timer.end();
    expect(timer.averageMs).toBe(3.5);
    expect(f.deleted).toEqual([0]);
    timer.dispose();
    expect(f.deleted).toEqual([0, 1, 2]);
  });

  it('drops old queries and samples when the quality changes', () => {
    const f = fakeGl(), timer = new GpuTimer(f.gl);
    timer.begin(0); timer.end();
    f.ready.add(0);
    timer.begin(250); timer.end();
    expect(timer.averageMs).toBe(3.5);
    timer.reset();
    expect(timer.averageMs).toBeNull();
    expect(f.deleted).toEqual([0, 1]);
    timer.begin(251); timer.end();
    expect(f.active).toBe(-1);
    timer.dispose();
    expect(f.deleted).toEqual([0, 1, 2]);
  });

  it('discards disjoint samples and bounds the number of outstanding queries', () => {
    const f = fakeGl(), timer = new GpuTimer(f.gl);
    for (let i = 0; i < 8; i++) { timer.begin(i * 250); timer.end(); }
    expect(f.active).toBe(-1);
    f.setDisjoint(true);
    timer.begin(2000); timer.end();
    expect(f.deleted).toEqual([0, 1, 2, 3]);
    expect(timer.averageMs).toBeNull();
    timer.dispose();
    expect(f.deleted).toEqual([0, 1, 2, 3, 4]);
  });

  it('skips extension acquisition when disabled and skips GL calls when context is lost', () => {
    const f = fakeGl(true);
    const disabled = new GpuTimer(f.gl, false);
    expect(disabled.supported).toBe(false);
    disabled.begin(0);
    disabled.end();
    expect(f.active).toBe(-1);

    let lost = false;
    const glWithLoss = Object.assign({}, f.gl, { isContextLost: () => lost }) as unknown as WebGL2RenderingContext;
    const active = new GpuTimer(glWithLoss, true);
    active.begin(0);
    expect(f.active).toBeGreaterThanOrEqual(0);
    lost = true;
    expect(() => active.reset()).not.toThrow();
    expect(active.averageMs).toBeNull();
  });
});
