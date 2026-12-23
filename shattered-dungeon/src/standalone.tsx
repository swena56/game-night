import React from 'react';
import { createRoot } from 'react-dom/client';
import { ShatteredApp } from './ui/App';
import { CrashGuard } from './ui/CrashGuard';
import { isDebugHost } from './ui/debugHost';
import type { HeroClass } from './core/types';

/**
 * Dev only (debug hosts): join a match the way Game Night does, from the URL, for multi-browser tests.
 * `?room=ABCD&me=p1&roster=p1:warrior,p2:rogue,bot:b1:mage&mode=crucible&layout=teams&skill=skilled`
 */
function devAutoCoop() {
  const q = new URLSearchParams(location.search);
  const room = q.get('room');
  const me = q.get('me');
  if (!room || !me || !isDebugHost()) return undefined;
  const roster = (q.get('roster') ?? '').split(',').filter(Boolean).map((entry) => {
    const parts = entry.split(':');
    const isBot = parts[0] === 'bot';
    const [id, cls, team] = isBot ? parts.slice(1) : parts;
    return { playerId: id, name: isBot ? `${id} (Bot)` : id, heroClass: (cls || 'warrior') as HeroClass, isBot, team: team === undefined ? undefined : Number(team) };
  });
  const mode = q.get('mode') ?? undefined;
  return {
    roomCode: room,
    playerId: me,
    playerName: me,
    isHost: roster[0]?.playerId === me,
    spectator: !roster.some((r) => r.playerId === me),
    roster,
    mode,
    comp: mode ? { layout: q.get('layout') ?? 'teams', botSkill: q.get('skill') ?? 'skilled', teamCount: Number(q.get('teams') ?? 2) } : undefined,
  };
}

const rootEl = document.getElementById('root');
if (rootEl) {
  // dev: `?testmap=1` opens the test arena with the spawn panel (debug hosts only), in its own save slot
  const testMap = new URLSearchParams(location.search).get('testmap') === '1';
  const asked = new URLSearchParams(location.search).get('seed');
  createRoot(rootEl).render(
    <CrashGuard>
      <ShatteredApp
        seed={testMap ? 'TESTMAP' : asked ?? 'DEMO-1'}
        seedIsDefault={!asked}
        title={!asked || new URLSearchParams(location.search).get('title') === '1'}
        difficulty="normal"
        testMap={testMap}
        roomSlotKey={testMap ? 'devtest' : undefined}
        autoCoop={devAutoCoop()}
      />
    </CrashGuard>
  );
}
