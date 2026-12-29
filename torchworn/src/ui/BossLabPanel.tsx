import React from 'react';
import { wayOut } from '../core/bossMarks';
import { BOSS_ATTACKS, BOSS_SCRIPTS, bossConditions, isScriptedBoss, type BossKind } from '../core/bossScripts';
import { bossRoom, arenaSconces, placeLit } from '../core/encounterShapes';
import { hasTie, TIES } from '../core/encounterTies';
import { findPath } from '../core/pathfinding';
import { isPassable, isSolid } from '../core/fov';
import { TileType } from '../core/types';
import type { GameEngine } from '../core/engine';

/**
 * Dev-only encounter laboratory (debug hosts only). Load a guardian, put it in any stage, make it use any attack, and
 * see what the rules see: marked tiles, the hero's way off them, the boss's path, which ground counts as lit, and why
 * each attack in the rotation is or isn't available. `scripts/bossLab.ts` runs the same fights by the hundred.
 */
const BOSSES = Object.keys(BOSS_SCRIPTS) as BossKind[];
const btn: React.CSSProperties = { padding: '1px 5px', margin: 1, fontSize: 'var(--spd-fs-xs)' };

interface Tally { turn: number; dealt: number; taken: number; by: Record<string, number>; log: string[] }
const fresh = (turn: number): Tally => ({ turn, dealt: 0, taken: 0, by: {}, log: [] });

const ArenaMap: React.FC<{ engine: GameEngine }> = ({ engine }) => {
  const floor = engine.getFloor();
  const room = bossRoom(floor);
  const boss = floor.enemies.find((e) => e.isBoss && e.hp > 0);
  const hero = engine.state.hero;
  if (!room) return null;
  const S = 11;
  const marks = boss?.windup?.tiles ?? [];
  const out = marks.length ? wayOut(floor, hero, marks) ?? [] : [];
  const path = boss ? findPath(floor, boss.x, boss.y, hero.x, hero.y, { avoidHazards: false, allowGoalOccupied: true }) : [];
  const dot = (p: { x: number; y: number }) => `${(p.x - room.x + 0.5) * S},${(p.y - room.y + 0.5) * S}`;
  const cells: React.ReactNode[] = [];
  for (let y = room.y; y < room.y + room.h; y++) {
    for (let x = room.x; x < room.x + room.w; x++) {
      const t = floor.tiles[y * floor.width + x];
      const fill = t.type === TileType.Lava ? '#b45309' : t.type === TileType.Water ? '#155e75' : isSolid(t.type) ? '#78716c' : !isPassable(t.type, false) ? '#111' : placeLit(floor, x, y) ? '#57461f' : '#1c1a26';
      cells.push(<rect key={`${x},${y}`} x={(x - room.x) * S} y={(y - room.y) * S} width={S - 1} height={S - 1} fill={t.fire > 0 ? '#ea580c' : fill} />);
    }
  }
  return (
    <svg width={room.w * S} height={room.h * S} role="img" aria-label="Arena: lit ground, marked tiles, paths" data-testid="boss-lab-map" style={{ display: 'block', margin: '4px 0' }}>
      {cells}
      {marks.map((p) => <rect key={`m${p.x},${p.y}`} x={(p.x - room.x) * S + 1} y={(p.y - room.y) * S + 1} width={S - 3} height={S - 3} fill="none" stroke="#f87171" strokeWidth={1.5} />)}
      {boss && path.length > 0 && <polyline points={[boss, ...path].map(dot).join(' ')} fill="none" stroke="#c084fc" strokeDasharray="2 2" />}
      {out.length > 0 && <polyline points={[hero, ...out].map(dot).join(' ')} fill="none" stroke="#4ade80" strokeWidth={2} />}
      {floor.enemies.filter((e) => e.hp > 0).map((e) => <circle key={e.id} cx={(e.x - room.x + 0.5) * S} cy={(e.y - room.y + 0.5) * S} r={e.isBoss ? 4.5 : 3} fill={e.isBoss ? '#ef4444' : '#fb923c'} />)}
      <circle cx={(hero.x - room.x + 0.5) * S} cy={(hero.y - room.y + 0.5) * S} r={4} fill="#60a5fa" />
    </svg>
  );
};

export const BossLabPanel: React.FC<{ engine: GameEngine; onRefresh: () => void }> = ({ engine, onRefresh }) => {
  const [note, setNote] = React.useState('');
  const tally = React.useRef<Tally>(fresh(engine.state.turn));
  React.useEffect(() => engine.events.subscribe((ev) => {
    const t = tally.current;
    const add = (text: string) => { t.log = [...t.log.slice(-39), `${engine.state.turn} ${text}`]; };
    if (ev.type === 'damage') {
      if (ev.targetId === engine.state.hero.id) {
        t.taken += ev.amount;
        t.by[ev.source] = (t.by[ev.source] ?? 0) + ev.amount;
        add(`-${ev.amount} from ${ev.source}`);
      } else t.dealt += ev.amount;
    } else if (ev.type === 'boss_telegraph') add(`${ev.stage === 1 ? 'announces' : 'holds'} ${ev.label ?? ''} (${ev.turns ?? 1})`);
    else if (ev.type === 'boss_attack') add(`${ev.move}: ${ev.result}`);
    else if (ev.type === 'boss_phase') add(`stage ${ev.phase}`);
  }), [engine]);

  const boss = engine.getFloor().enemies.find((e) => e.isBoss && e.hp > 0);
  const kind = boss && isScriptedBoss(boss.kind) ? boss.kind : undefined;
  const act = (f: () => string | null | void) => () => { setNote(f() ?? ''); onRefresh(); };
  const why = boss ? engine.debugBossChoices() : [];
  const t = tally.current;
  const turns = Math.max(1, engine.state.turn - t.turn);
  return (
    <details style={{ marginTop: 8 }} data-testid="dev-boss-lab">
      <summary><b>Encounter laboratory</b></summary>
      <div>{BOSSES.map((k, i) => <button key={k} className="spd-btn" style={btn} data-testid={`boss-lab-${k}`} onClick={act(() => { engine.debugVisitBoss((i + 1) * 5); tally.current = fresh(engine.state.turn); })}>{k.replace(/_/g, ' ')}</button>)}</div>
      {boss && kind && (
        <>
          <div>
            {([2, 3] as const).map((n) => <button key={n} className="spd-btn" style={btn} onClick={act(() => engine.debugBossStage(n))}>Stage {n}</button>)}
            <button className="spd-btn" style={btn} onClick={act(() => { for (const s of arenaSconces(engine.getFloor())) s.lit = !s.lit; engine.debugResync(); })}>Flip sconces</button>
            <button className="spd-btn" style={btn} onClick={act(() => { engine.waitTurn(); })}>Wait</button>
          </div>
          <div>{BOSS_SCRIPTS[kind].attacks.map((id) => <button key={id} className="spd-btn" style={btn} title={BOSS_ATTACKS[id].counter} data-testid={`boss-lab-do-${id}`} onClick={act(() => engine.debugBossAttack(id))}>{BOSS_ATTACKS[id].icon} {BOSS_ATTACKS[id].name}</button>)}</div>
          <div>{TIES.filter((x) => x.boss === kind).map((x) => {
            const on = hasTie(engine.getFloor(), x.id);
            const ids = (engine.getFloor().ties?.ids ?? []).filter((i) => i !== x.id);
            return <button key={x.id} className="spd-btn" style={btn} aria-pressed={on} title={x.text} data-testid={`boss-lab-tie-${x.id}`} onClick={act(() => engine.debugBossTies(on ? ids : [...ids, x.id]))}>{on ? '✓ ' : ''}{x.icon} {x.label}</button>;
          })}</div>
          {note && <div role="status">Can't: {note}</div>}
          <ArenaMap engine={engine} />
          <pre style={{ margin: 0, whiteSpace: 'pre-wrap', fontSize: 'var(--spd-fs-xs)' }} data-testid="boss-lab-read">
            {`stage ${boss.bossPhase ?? 1}, hp ${boss.hp}/${boss.maxHp}, next attack in ${boss.moveCooldown ?? 0}, open ${boss.recoveryTurns ?? 0}\n`}
            {`ward ${boss.stageWard ? boss.stageWard.turns : 'none'}; ${bossConditions(engine.getFloor(), boss).map((c) => `${c.label} x${c.mult}`).join(', ') || 'no conditions'}\n`}
            {`counters ${JSON.stringify(boss.tally ?? {})}\n`}
            {why.map((c) => `${c.why === null ? 'ok ' : '-  '}${c.name}${c.why === null ? ` ${c.tiles.length} tiles, ${c.turns} turns` : `: ${c.why}`}`).join('\n')}
            {`\n\n${turns} turns: dealt ${t.dealt} (${(t.dealt / turns).toFixed(1)}/turn), took ${t.taken}\n`}
            {Object.entries(t.by).sort((a, b) => b[1] - a[1]).map(([k, v]) => `  ${v} ${k}`).join('\n')}
            {`\n${t.log.slice(-12).join('\n')}`}
          </pre>
        </>
      )}
    </details>
  );
};
