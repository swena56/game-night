import React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { ShatteredApp } from './ui/App';
import { CrashGuard } from './ui/CrashGuard';
import { installDevDiagnostics } from './devDiagnostics';
import { loadPrefs, shouldShowConventionalDepth } from './save/storage';
const diagnosticHost = window.location.hostname;
const localDiagnostics = /^(localhost|127\.0\.0\.1|\[?::1\]?|10\..*|192\.168\..*|172\.(1[6-9]|2\d|3[01])\..*)$/.test(diagnosticHost) || /\.(local|lan)$/.test(diagnosticHost);
if (window.location.port === '8000' && localDiagnostics) {
  installDevDiagnostics('/api/torchworn-diagnostics');
}

interface KitFit {
  refit(): void;
  stop(): void;
}

declare const Kit: { fit?: (stage: HTMLElement, o?: Record<string, unknown>) => KitFit } | undefined;

interface GameNightWindow extends Window {
  UI?: Record<string, unknown>;
  Kit?: { fit?: (stage: HTMLElement, o?: Record<string, unknown>) => KitFit };
}

interface GameNightState {
  code?: string;
  gameNo?: number;
  phase?: string;
  host?: string;
  me?: { id?: string; name?: string; spectator?: boolean };
  players?: { id: string; name: string; spectator?: boolean; bot?: boolean }[];
  shattered?: {
    seed?: string;
    difficulty?: 'normal' | 'hard';
    heroClass?: 'warrior' | 'mage' | 'rogue' | 'huntress' | 'duelist' | 'cleric';
    maxDepth?: number;
    bossRush?: boolean;
    comp?: { mode: string; comp: Record<string, unknown>; humansVsBots?: boolean } | null;
    progress?: Record<string, { depth?: number; level?: number; hp?: number; maxHp?: number; status?: string }>;
  };
}

interface GameNightCtx {
  readOnly?: boolean;
  act?: (type: string, extra?: Record<string, unknown>) => Promise<unknown>;
  quiet?: (p: Promise<unknown>) => void;
  showOver?: () => void;
}

const w = window as GameNightWindow;

let reactRoot: Root | null = null;
let fitter: KitFit | null = null;
let mountKey = '';
let lastSyncAt = 0;

/** The Game Night room's live phase and host (render() only remounts the app on a new match, so the app reads these). */
type RoomStatus = { phase?: string; isHost: boolean; hostName?: string };
let roomStatus: RoomStatus = { isHost: false };
const roomListeners = new Set<() => void>();
const roomStore = {
  get: () => roomStatus,
  subscribe: (fn: () => void) => {
    roomListeners.add(fn);
    return () => roomListeners.delete(fn);
  },
};
function setRoomStatus(next: RoomStatus) {
  if (next.phase === roomStatus.phase && next.isHost === roomStatus.isHost && next.hostName === roomStatus.hostName) return;
  roomStatus = next;
  roomListeners.forEach((fn) => fn());
}

function registerGameNightUI() {
  w.UI = w.UI || {};
  w.UI.shattered = {
    keepTip: true,
    focus: true,
    deferOver: true,
    turnText(S: GameNightState) {
      const sh = S.shattered;
      const myProg = S.me?.id ? sh?.progress?.[S.me.id] : null;
      const compMode = sh?.comp?.mode;
      if (compMode) {
        const names: Record<string, string> = {
          crucible: '⚔️ The Crucible',
          race: '🏁 Race to the Depths',
          relic_rush: '💎 Relic Rush',
          hollow_hunt: '👑 The Hollow Hunt',
          last_flame: '🕯️ The Last Flame',
        };
        if (myProg?.status === 'victory') return '🏆 Victory!';
        if (myProg?.status === 'dead') return `${names[compMode] ?? 'Match'} · over`;
        return names[compMode] ?? 'Competitive match';
      }
      if (myProg?.status === 'victory') return '🏆 Dungeon Conquered!';
      if (myProg?.status === 'dead') return '💀 Fallen in the Dungeon';
      const depth = myProg?.depth ?? 1;
      const maxD = sh?.maxDepth === 10 || sh?.maxDepth === 15 ? sh.maxDepth : 25;
      const seed = sh?.seed ?? '';
      const showMax = shouldShowConventionalDepth(loadPrefs());
      return `⚔️ Floor ${depth}${showMax ? `/${maxD}` : ''}${seed ? ` · ${seed}` : ''}`;
    },
    mount(main: HTMLElement) {
      main.innerHTML = '';
      document.body.classList.add('shattered-active');
      const host = document.createElement('div');
      host.style.width = '100%';
      // Fill the arena (#2586, #2587): the shell's Kit.fit sizes the box down to the window's bottom (or the phone
      // dock); without the shell (tests, a full-window page) the box takes its parent's height.
      host.style.height = '100%';
      main.appendChild(host);
      fitter?.stop();
      const kit = typeof Kit !== 'undefined' ? Kit : w.Kit;
      fitter = kit?.fit ? kit.fit(host, { fill: true, min: 0, maxAspect: Infinity, root: host, gap: 0, below: 0 }) : null;
      requestAnimationFrame(() => fitter?.refit());
      reactRoot = createRoot(host);
      mountKey = '';
    },
    render(S: GameNightState, ctx?: GameNightCtx) {
      if (!reactRoot) return;
      const sh = S.shattered || {};
      const seed = sh.seed || 'CISTERNS-1';
      const difficulty = sh.difficulty === 'hard' ? 'hard' : 'normal';
      const heroClass = sh.heroClass || 'warrior';
      const maxDepth = sh.maxDepth === 10 || sh.maxDepth === 15 ? sh.maxDepth : 25;
      const bossRush = Boolean(sh.bossRush);
      const comp = sh.comp && typeof sh.comp.mode === 'string' ? sh.comp : null;
      const key = `${S.code || 'solo'}_${S.gameNo || 1}_${seed}_${heroClass}_${maxDepth}${bossRush ? '_rush' : ''}${comp ? `_${comp.mode}` : ''}`;
      setRoomStatus({
        phase: S.phase,
        isHost: Boolean(S.me?.id && S.host === S.me.id && !ctx?.readOnly),
        hostName: (S.players || []).find((p) => p.id === S.host)?.name,
      });
      if (key === mountKey) return;
      mountKey = key;

      const sendAct = (type: string, payload: Record<string, unknown>) => {
        if (ctx?.readOnly || typeof ctx?.act !== 'function') return;
        const p = ctx.act(type, payload);
        if (typeof ctx.quiet === 'function') ctx.quiet(p);
        else p.catch(() => {});
      };

      const seatedPlayers = (S.players || []).filter((p) => !p.spectator);
      const classCycle: ('warrior' | 'mage' | 'rogue' | 'huntress' | 'duelist' | 'cleric')[] = [
        heroClass,
        'mage',
        'rogue',
        'huntress',
        'duelist',
        'cleric',
      ];
      const autoCoop =
        S.code && seatedPlayers.length >= 2 && S.me?.id
          ? {
              roomCode: S.code,
              playerId: S.me.id,
              playerName: S.me.name || 'Adventurer',
              isHost: S.host === S.me.id,
              spectator: Boolean(S.me.spectator),
              roster: seatedPlayers.slice(0, 4).map((p, idx) => ({
                playerId: p.id,
                name: p.name || `Player ${idx + 1}`,
                heroClass: idx === 0 ? heroClass : classCycle[idx % classCycle.length],
                isBot: Boolean(p.bot),
                // People vs bots: every person on one side, the bots on the other
                team: comp?.humansVsBots ? (p.bot ? 1 : 0) : undefined,
              })),
              mode: comp?.mode,
              comp: comp?.comp,
              matchNo: S.gameNo,
            }
          : undefined;

      reactRoot.render(
        <CrashGuard key={key}>
          <ShatteredApp
            key={key}
            seed={seed}
            difficulty={difficulty}
            heroClass={heroClass}
            maxDepth={maxDepth}
            bossRush={bossRush}
            roomSlotKey={`room_${key}`}
            autoCoop={autoCoop}
            title={!autoCoop && !bossRush}
            onSyncProgress={(summary) => {
              const now = Date.now();
              if (now - lastSyncAt > 4000) {
                lastSyncAt = now;
                sendAct('sync', summary);
              }
            }}
            onFinishRun={(summary) => {
              sendAct('finish', summary);
            }}
            gameNightRoom={roomStore}
            onRematch={() => sendAct('rematch', {})}
            onOpenRoomResults={
              typeof ctx?.showOver === 'function'
                ? () => {
                    ctx.showOver?.();
                  }
                : undefined
            }
          />
        </CrashGuard>
      );
    },
    unmount() {
      document.body.classList.remove('shattered-active');
      if (reactRoot) {
        reactRoot.unmount();
        reactRoot = null;
      }
      fitter?.stop();
      fitter = null;
      mountKey = '';
    },
  };
}

registerGameNightUI();
