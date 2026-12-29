/**
 * Phase 7: the co-op server's own performance numbers (command processing time, heartbeat time, state traffic),
 * for /health and the client's 🔬 probe line. Game Night's /api/ping only knows its own real-time frame loop, which
 * a turn-based Torchworn match never uses, so it used to read "no game running" during play.
 */
import type { CoopRoomManager } from './roomManager';

const WINDOW = 512;

function pct(xs: number[], q: number): number | null {
  if (!xs.length) return null;
  const s = [...xs].sort((a, b) => a - b);
  return Math.round(s[Math.min(s.length - 1, Math.floor(q * s.length))] * 100) / 100;
}

export class ServerMetrics {
  readonly started = Date.now();
  private cmdMs: number[] = [];
  private tickMs: number[] = [];
  commands = 0;
  rejected = 0;
  packets = 0;
  /** Serialized bytes of sampled packets times their fan-out (every 8th packet is measured to keep this cheap). */
  private sampledBytes = 0;
  private sampledPackets = 0;
  private fanout = 0;

  private push(arr: number[], v: number): void {
    arr.push(v);
    if (arr.length > WINDOW) arr.shift();
  }

  command(ms: number, ok: boolean): void {
    this.commands++;
    if (!ok) this.rejected++;
    this.push(this.cmdMs, ms);
  }

  tick(ms: number): void {
    this.push(this.tickMs, ms);
  }

  packet(p: unknown, recipients: number): void {
    this.packets++;
    this.fanout += recipients;
    if (this.packets % 8 === 1) {
      try {
        this.sampledBytes += Buffer.byteLength(JSON.stringify(p), 'utf8');
        this.sampledPackets++;
      } catch {
        /* unserializable packet: socket.io would fail too; just skip the sample */
      }
    }
  }

  snapshot() {
    const avgBytes = this.sampledPackets ? Math.round(this.sampledBytes / this.sampledPackets) : null;
    const memory = process.memoryUsage();
    return {
      uptime: Math.round((Date.now() - this.started) / 1000),
      commands: this.commands,
      rejected: this.rejected,
      commandMs: { p50: pct(this.cmdMs, 0.5), p95: pct(this.cmdMs, 0.95), max: pct(this.cmdMs, 1), n: this.cmdMs.length },
      tickMs: { p50: pct(this.tickMs, 0.5), p95: pct(this.tickMs, 0.95), max: pct(this.tickMs, 1), n: this.tickMs.length },
      packets: this.packets,
      packetBytesAvg: avgBytes,
      bytesOutEst: avgBytes === null ? 0 : avgBytes * this.fanout,
      rssMB: Math.round(memory.rss / (1 << 20)),
      heapUsedMB: Math.round(memory.heapUsed / (1 << 20)),
      heapTotalMB: Math.round(memory.heapTotal / (1 << 20)),
      externalMB: Math.round(memory.external / (1 << 20)),
      arrayBuffersMB: Math.round(memory.arrayBuffers / (1 << 20)),
    };
  }
}

export function healthReport(manager: CoopRoomManager, metrics: ServerMetrics) {
  const rooms = manager.roomStats();
  return { ok: true, ...rooms, publicRooms: manager.listPublicRooms().length, activeGame: rooms.playing > 0, ...metrics.snapshot() };
}
