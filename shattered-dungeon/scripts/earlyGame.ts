/**
 * Early-game pacing report (presentation pass 2026-12-20, brief §8): plays seeded careful-bot runs through floors 1–5
 * and records, floor by floor, what a player actually lives through: damage taken and healed, healing items drunk,
 * turns spent, XP and level, kills, gold and pickups, torch oil burnt and refilled, weapon-art charges spent, foes that
 * fled (and got away). Writes early-game-report.json and prints a table.
 *   npx tsx scripts/earlyGame.ts --runs 12 --classes warrior,mage
 *
 * What fights cost, by floor and by kind of foe (1.10):
 *   npx tsx scripts/earlyGame.ts --cost 120 [--agent balanced] [--prefix TUNE] [--floors 8] [--jobs 3] [--json out.json]
 * Plays that many runs, each in a dungeon of its own, and stops each one below the last floor asked for. See src/sim/earlyCost.ts.
 */
import { writeFileSync } from 'node:fs';
import { runBotGame } from '../src/sim/balanceBot';
import type { GameEngine } from '../src/core/engine';
import type { HeroClass } from '../src/core/types';
import { torchFuel } from '../src/core/light';
import { costTables, playEarly, type EarlyRun } from '../src/sim/earlyCost';
import { fork } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { ALL_CLASSES } from '../src/sim/balanceBot';

const arg = (name: string, def: string) => {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] : def;
};

const cost = Number(arg('cost', '0'));
if (cost > 0) {
  const [agent, prefix, deep] = [arg('agent', 'balanced'), arg('prefix', 'TUNE'), Number(arg('floors', '8'))];
  const from = process.env.EARLY_PART;
  if (from !== undefined) {
    const jobs = Number(arg('jobs', '3'));
    for (let i = Number(from); i < cost; i += jobs) process.send!(playEarly(`${prefix}-${i}`, ALL_CLASSES[i % ALL_CLASSES.length], agent, deep));
    process.disconnect?.();
    process.exit(0);
  }
  const jobs = Number(arg('jobs', '3'));
  const rows: EarlyRun[] = [];
  const began = Date.now();
  await Promise.all(Array.from({ length: jobs }, (_, k) => new Promise<void>((done) => {
    const child = fork(fileURLToPath(import.meta.url), process.argv.slice(2), { env: { ...process.env, EARLY_PART: String(k) }, execArgv: [...process.execArgv, '--max-old-space-size=260'] });
    child.on('message', (r) => rows.push(r as EarlyRun));
    child.on('exit', () => done());
  })));
  console.log(costTables(rows, deep));
  // a process that was killed leaves runs out: that is a failed measurement, not a smaller one
  if (rows.length !== cost) console.log(`ONLY ${rows.length} OF ${cost} RUNS CAME BACK`);
  console.log(`${agent}, seeds ${prefix}, ${rows.length} runs, ${Math.round((Date.now() - began) / 1000)} s`);
  if (process.argv.includes('--json')) writeFileSync(arg('json', 'early-cost.json'), JSON.stringify(rows));
  process.exit(rows.length === cost ? 0 : 1);
}

const runs = Number(arg('runs', '10'));
const floors = Number(arg('floors', '5'));
const classes = arg('classes', 'warrior,mage,rogue,huntress,duelist,cleric').split(',') as HeroClass[];
const policy = arg('policy', 'careful') as 'careful' | 'strong';

interface FloorRow {
  turns: number;
  dmgTaken: number;
  healed: number;
  healItems: number;
  hpEndPct: number;
  lowestHpPct: number;
  level: number;
  xpGained: number;
  kills: number;
  gold: number;
  pickups: number;
  oilBurnt: number;
  oilRefill: number;
  artUsed: number;
  fled: number;
  fights: number;
  lowFuel: number;
  sconceOil: number;
  flaskOil: number;
  restTurns: number;
  escaped: number;
}

const blank = (): FloorRow => ({ turns: 0, dmgTaken: 0, healed: 0, healItems: 0, hpEndPct: 0, lowestHpPct: 1, level: 0, xpGained: 0, kills: 0, gold: 0, pickups: 0, oilBurnt: 0, oilRefill: 0, artUsed: 0, fled: 0, fights: 0, lowFuel: 450, sconceOil: 0, flaskOil: 0, restTurns: 0, escaped: 0 });

const all: Record<string, { rows: FloorRow[][]; deaths: Record<number, number>; runs: number }> = {};
const t0 = Date.now();
for (const cls of classes) {
  all[cls] = { rows: [], deaths: {}, runs };
  for (let i = 0; i < runs; i++) {
    const perFloor: FloorRow[] = [];
    let hooked: GameEngine | null = null;
    let depth = 0;
    let row = blank();
    let last = { turn: 0, hp: 0, xp: 0, lvl: 1, kills: 0, gold: 0, fuel: 0, charges: 0, inv: 0, taken: 0 };
    const fleeing = new Set<string>();
    let lastPos = { x: -1, y: -1 };
    let lastAlive = new Set<string>();
    const snap = (e: GameEngine) => {
      const h = e.state.hero;
      return { turn: e.state.turn, hp: h.hp, xp: h.exp, lvl: h.level, kills: h.kills, gold: h.gold, fuel: torchFuel(h), charges: h.weaponCharges, inv: h.inventory.length, taken: h.damageTaken ?? 0 };
    };
    const close = (e: GameEngine) => {
      const h = e.state.hero;
      row.hpEndPct = h.hp / h.maxHp;
      row.level = h.level;
      perFloor[depth - 1] = row;
    };
    const res = runBotGame(`EARLY-${cls}-${i}`, cls, 'normal', {
      maxDepth: floors + 1,
      policy,
      onStep: (e) => {
        if (hooked !== e) {
          hooked = e;
          e.events.subscribe((ev) => {
            const hid = e.state.hero.id;
            if (ev.type === 'attack' && (ev.defenderId === hid || ev.defenderId === 'hero')) row.fights++;
            if (ev.type === 'heal' && (ev.targetId === hid || ev.targetId === 'hero')) row.healed += ev.amount;
          });
        }
        const d = e.state.currentDepth;
        const now = snap(e);
        if (d !== depth) {
          if (depth > 0 && depth <= floors) {
            // foes that turned tail on the floor just left and were still alive when the hero took the stairs
            row.escaped = [...fleeing].filter((id) => lastAlive.has(id)).length;
            close(e);
          }
          depth = d;
          row = blank();
          last = now;
          fleeing.clear();
        }
        if (depth > floors) return;
        const h = e.state.hero;
        row.turns += Math.max(0, now.turn - last.turn);
        row.lowestHpPct = Math.min(row.lowestHpPct, h.hp / h.maxHp);
        if (now.lvl > last.lvl) row.xpGained += now.xp + 1; else row.xpGained += Math.max(0, now.xp - last.xp);
        row.kills += Math.max(0, now.kills - last.kills);
        row.dmgTaken += Math.max(0, now.taken - last.taken);
        row.gold += Math.max(0, now.gold - last.gold);
        row.pickups += Math.max(0, now.inv - last.inv);
        if (now.fuel < last.fuel) row.oilBurnt += last.fuel - now.fuel;
        else {
          row.oilRefill += now.fuel - last.fuel;
          const line = e.state.log[e.state.log.length - 1]?.text ?? '';
          if (/sconce/i.test(line)) row.sconceOil += now.fuel - last.fuel;
          else if (/oil|flask/i.test(line)) row.flaskOil += now.fuel - last.fuel;
        }
        row.lowFuel = Math.min(row.lowFuel, now.fuel);
        if (now.turn > last.turn && now.hp > last.hp && h.x === lastPos.x && h.y === lastPos.y) row.restTurns += now.turn - last.turn;
        lastPos = { x: h.x, y: h.y };
        if (now.charges < last.charges) row.artUsed += last.charges - now.charges;
        lastAlive = new Set(e.getFloor().enemies.filter((en) => en.hp > 0).map((en) => en.id));
        for (const en of e.getFloor().enemies) {
          if (en.aiState === 'fleeing' && !fleeing.has(en.id)) { fleeing.add(en.id); row.fled++; }
        }
        last = now;
      },
    });
    if (res.diedOn && res.diedOn <= floors) all[cls].deaths[res.diedOn] = (all[cls].deaths[res.diedOn] ?? 0) + 1;
    all[cls].rows.push(perFloor);
  }
}

const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
const report: Record<string, unknown> = { generatedAt: new Date().toISOString(), runs, floors, policy, seconds: Math.round((Date.now() - t0) / 1000), classes: {} };
const keys: (keyof FloorRow)[] = ['turns', 'dmgTaken', 'healed', 'lowestHpPct', 'hpEndPct', 'level', 'xpGained', 'kills', 'gold', 'pickups', 'oilBurnt', 'oilRefill', 'artUsed', 'fled', 'fights', 'lowFuel', 'sconceOil', 'flaskOil', 'restTurns', 'escaped'];
for (const [cls, data] of Object.entries(all)) {
  const perFloor: Record<number, Record<string, number>> = {};
  for (let f = 1; f <= floors; f++) {
    const rs = data.rows.map((r) => r[f - 1]).filter(Boolean) as FloorRow[];
    const o: Record<string, number> = { reached: rs.length };
    for (const k of keys) o[k] = Math.round(avg(rs.map((r) => r[k] as number)) * 100) / 100;
    perFloor[f] = o;
  }
  (report.classes as Record<string, unknown>)[cls] = { deaths: data.deaths, perFloor };
  console.log(`\n${cls}  deaths by floor ${JSON.stringify(data.deaths)}`);
  console.log('floor reached turns dmgIn healed lowHP% endHP% lvl kills gold picks oil-/+ art fled lowFuel sconce/flask rest escaped');
  for (let f = 1; f <= floors; f++) {
    const o = perFloor[f];
    console.log(`${String(f).padStart(5)} ${String(o.reached).padStart(7)} ${String(Math.round(o.turns)).padStart(5)} ${String(Math.round(o.dmgTaken)).padStart(5)} ${String(Math.round(o.healed)).padStart(6)} ${String(Math.round(o.lowestHpPct * 100)).padStart(6)} ${String(Math.round(o.hpEndPct * 100)).padStart(6)} ${o.level.toFixed(1).padStart(4)} ${o.kills.toFixed(1).padStart(5)} ${String(Math.round(o.gold)).padStart(4)} ${o.pickups.toFixed(1).padStart(5)} ${Math.round(o.oilBurnt)}/${Math.round(o.oilRefill)} ${o.artUsed.toFixed(1).padStart(3)} ${o.fled.toFixed(1)} ${Math.round(o.lowFuel)} ${Math.round(o.sconceOil)}/${Math.round(o.flaskOil)} ${Math.round(o.restTurns)} ${o.escaped.toFixed(1)}`);
  }
}
writeFileSync(arg('out', 'early-game-report.json'), JSON.stringify(report, null, 2));
console.log(`\n${report.seconds}s`);
