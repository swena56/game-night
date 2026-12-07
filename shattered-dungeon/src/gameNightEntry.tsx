import React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { ShatteredApp } from './ui/App';

interface GameNightWindow extends Window {
  UI?: Record<string, unknown>;
}

interface GameNightState {
  code?: string;
  gameNo?: number;
  phase?: string;
  host?: string;
  me?: { id?: string; name?: string; spectator?: boolean };
  players?: { id: string; name: string; spectator?: boolean }[];
  shattered?: {
    seed?: string;
    difficulty?: 'normal' | 'hard';
    heroClass?: 'warrior' | 'mage' | 'rogue' | 'huntress' | 'duelist' | 'cleric';
    progress?: Record<string, { depth?: number; level?: number; hp?: number; maxHp?: number; status?: string }>;
  };
}

interface GameNightCtx {
  readOnly?: boolean;
  act?: (type: string, extra?: Record<string, unknown>) => Promise<unknown>;
  quiet?: (p: Promise<unknown>) => void;
}

const w = window as GameNightWindow;

let reactRoot: Root | null = null;
let mountKey = '';
let lastSyncAt = 0;

function registerGameNightUI() {
  w.UI = w.UI || {};
  w.UI.shattered = {
    keepTip: true,
    turnText(S: GameNightState) {
      const sh = S.shattered;
      const myProg = S.me?.id ? sh?.progress?.[S.me.id] : null;
      if (myProg?.status === 'victory') return '🏆 Dungeon Conquered!';
      if (myProg?.status === 'dead') return '💀 Fallen in the Dungeon';
      const depth = myProg?.depth ?? 1;
      const seed = sh?.seed ?? '';
      return `⚔️ Floor ${depth}/25${seed ? ` · ${seed}` : ''}`;
    },
    mount(main: HTMLElement) {
      main.innerHTML = '';
      const host = document.createElement('div');
      host.style.width = '100%';
      main.appendChild(host);
      reactRoot = createRoot(host);
      mountKey = '';
    },
    render(S: GameNightState, ctx?: GameNightCtx) {
      if (!reactRoot) return;
      const sh = S.shattered || {};
      const seed = sh.seed || 'SPD-SEWERS';
      const difficulty = sh.difficulty === 'hard' ? 'hard' : 'normal';
      const heroClass = sh.heroClass || 'warrior';
      const key = `${S.code || 'solo'}_${S.gameNo || 1}_${seed}_${heroClass}`;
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
              })),
            }
          : undefined;

      reactRoot.render(
        <ShatteredApp
          key={key}
          seed={seed}
          difficulty={difficulty}
          heroClass={heroClass}
          roomSlotKey={`room_${key}`}
          autoCoop={autoCoop}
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
        />
      );
    },
    unmount() {
      if (reactRoot) {
        reactRoot.unmount();
        reactRoot = null;
      }
      mountKey = '';
    },
  };
}

registerGameNightUI();
