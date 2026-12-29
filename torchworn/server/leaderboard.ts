/**
 * Verified daily / weekly leaderboards (content expansion §11). Submissions are replayed (src/core/rankedRun.ts) and
 * only the replay's result is stored; one JSON file per board under the data directory.
 */
import fs from 'node:fs';
import path from 'node:path';
import type http from 'node:http';
import { insertEntry, verifyRankedRun, type RankedEntry, type RankedSubmission } from '../src/core/rankedRun';

const MAX_BODY = 8 * 1024 * 1024;
const MIN_GAP_MS = 5000;

export class LeaderboardStore {
  private boards = new Map<string, RankedEntry[]>();
  private lastByIp = new Map<string, number>();
  constructor(private dir: string) {}

  private file(board: string): string {
    return path.join(this.dir, `${board.replace(/[^a-z0-9-]/gi, '_')}.json`);
  }

  get(board: string): RankedEntry[] {
    if (!/^(daily:\d{4}-\d{2}-\d{2}|weekly:\d{4}-W\d{2})(:[a-z_]+)?$/.test(board)) return [];
    let b = this.boards.get(board);
    if (!b) {
      try {
        b = JSON.parse(fs.readFileSync(this.file(board), 'utf8')) as RankedEntry[];
      } catch {
        b = [];
      }
      this.boards.set(board, b);
    }
    return b;
  }

  submit(sub: RankedSubmission, ip = '', now = new Date()): { ok: true; board: string; rank: number; entry: RankedEntry } | { ok: false; reason: string } {
    const last = this.lastByIp.get(ip) ?? 0;
    if (now.getTime() - last < MIN_GAP_MS) return { ok: false, reason: 'one submission every few seconds, please' };
    this.lastByIp.set(ip, now.getTime());
    const v = verifyRankedRun(sub, now);
    if (!v.ok) return v;
    const { board, rank } = insertEntry(this.get(v.board.id), v.entry);
    this.boards.set(v.board.id, board);
    try {
      fs.mkdirSync(this.dir, { recursive: true });
      fs.writeFileSync(this.file(v.board.id), JSON.stringify(board));
    } catch {
      // the board still holds in memory
    }
    return { ok: true, board: v.board.id, rank, entry: v.entry };
  }
}

/** Route /leaderboard requests; returns false when the request is not one. */
export function handleLeaderboard(store: LeaderboardStore, req: http.IncomingMessage, res: http.ServerResponse): boolean {
  const url = new URL(req.url ?? '/', 'http://x');
  if (url.pathname !== '/leaderboard') return false;
  if (req.method === 'OPTIONS') {
    res.writeHead(204, { 'Access-Control-Allow-Methods': 'GET, POST', 'Access-Control-Allow-Headers': 'Content-Type' });
    res.end();
    return true;
  }
  if (req.method === 'GET') {
    const board = url.searchParams.get('board') ?? '';
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ board, entries: store.get(board).slice(0, 20) }));
    return true;
  }
  if (req.method !== 'POST') {
    res.writeHead(405);
    res.end();
    return true;
  }
  let size = 0;
  const chunks: Buffer[] = [];
  req.on('data', (c: Buffer) => {
    size += c.length;
    if (size > MAX_BODY) {
      res.writeHead(413);
      res.end();
      req.destroy();
      return;
    }
    chunks.push(c);
  });
  req.on('end', () => {
    if (res.writableEnded) return;
    let out: ReturnType<LeaderboardStore['submit']>;
    try {
      out = store.submit(JSON.parse(Buffer.concat(chunks).toString('utf8')) as RankedSubmission, req.socket.remoteAddress ?? '');
    } catch {
      out = { ok: false, reason: 'malformed submission' };
    }
    res.writeHead(out.ok ? 200 : 422, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(out));
  });
  return true;
}
