import { describe, expect, it } from 'vitest';
import { GameEngine } from '../src/core/engine';
import { TileType } from '../src/core/types';
import { actionForKey, helpRows, isReservedKey, KEY_ACTIONS, keysFor, moveForKey } from '../src/ui/keymap';
import { CONTEXT_TIPS, nextContextTip, paceAfter, TIP_PAUSE, TIPS_A_FLOOR, type TipPace } from '../src/ui/contextTips';
import { createItemFromTemplate } from '../src/core/content';

describe('Phase 2: one key table drives keys and help', () => {
  it('maps the default keys, either case', () => {
    expect(actionForKey('F')).toBe('search');
    expect(actionForKey('f')).toBe('search');
    expect(actionForKey(' ')).toBe('wait');
    expect(actionForKey('.')).toBe('wait');
    expect(actionForKey('z')).toBe('sneak');
    expect(actionForKey('h')).toBe('heroStats');
    expect(actionForKey('c')).toBe('recenter');
    expect(actionForKey('Enter')).toBe('stairs');
    expect(moveForKey('W')).toEqual([0, -1]);
    expect(moveForKey('7')).toEqual([-1, -1]);
  });

  it('honours rebinds and keeps help in step', () => {
    const binds = { search: ['g'] };
    expect(actionForKey('g', binds)).toBe('search');
    expect(actionForKey('f', binds)).toBe(null);
    const searchRow = helpRows(binds).find(([, d]) => d.startsWith('Search'));
    expect(searchRow?.[0]).toBe('G');
    // help can't be rebound away
    expect(keysFor('help', { help: ['p'] } as never)).toEqual(['?']);
  });

  it('lists every action once in help, with no key on two actions by default', () => {
    const rows = helpRows();
    for (const a of KEY_ACTIONS) expect(rows.some(([, d]) => d === a.help)).toBe(true);
    const all = KEY_ACTIONS.flatMap((a) => keysFor(a.id));
    expect(new Set(all).size).toBe(all.length);
    for (const k of all) expect(moveForKey(k)).toBe(null);
  });

  it('reserves movement keys', () => {
    expect(isReservedKey('w')).toBe(true);
    expect(isReservedKey('ArrowLeft')).toBe(true);
    expect(isReservedKey('Escape')).toBe(true);
    expect(isReservedKey('g')).toBe(false);
  });
});

describe('Phase 2: contextual tips', () => {
  const run = () => new GameEngine({ seed: 'TIPS-1', difficulty: 'normal', heroClass: 'rogue', maxDepth: 10 });

  it('keeps a first run to one thing at a time (roadmap TW-105)', () => {
    const eng = run();
    const st = eng.state;
    eng.getFloor().enemies.length = 0;
    st.hero.inventory.push(createItemFromTemplate('potion_frost', 'tip-p'));
    st.identifiedTemplates = [];
    st.turn = 9;
    expect(nextContextTip(st, [], null), 'potions can wait for floor 2').toBe(null);
    st.turn = 10;
    expect(nextContextTip(st, [], null)?.id, 'light comes first').toBe('light');
    let pace: TipPace | null = paceAfter('light', st, null);
    st.currentDepth = 2;
    st.floors[2] = { ...st.floors[1], depth: 2 };
    const rest = CONTEXT_TIPS.map((t) => t.id).filter((id) => id !== 'unknown_potion');
    st.turn = 10 + TIP_PAUSE - 1;
    expect(nextContextTip(st, rest, pace), 'too soon after the last').toBe(null);
    st.turn++;
    expect(nextContextTip(st, rest, pace)?.id).toBe('unknown_potion');
    for (let i = 0; i < TIPS_A_FLOOR; i++) pace = paceAfter('unknown_potion', st, pace);
    st.turn += 500;
    expect(nextContextTip(st, rest, pace), 'enough for one floor').toBe(null);
    st.hero.sanity = 70;
    expect(nextContextTip(st, rest.filter((id) => id !== 'mind'), pace)?.id, 'what matters now is never held back').toBe('mind');
  });

  it('shows the unknown-potion tip once an unidentified potion is carried', () => {
    const eng = run();
    const ids = CONTEXT_TIPS.map((t) => t.id).filter((id) => id !== 'unknown_potion');
    eng.state.hero.inventory = eng.state.hero.inventory.filter((i) => i.category !== 'potion' && i.category !== 'scroll');
    expect(nextContextTip(eng.state, ids)).toBe(null);
    const potion = createItemFromTemplate('potion_frost', 'tip-p');
    eng.state.identifiedTemplates = eng.state.identifiedTemplates.filter((t) => t !== 'potion_frost');
    eng.state.hero.inventory.push(potion);
    expect(nextContextTip(eng.state, ids)?.id).toBe('unknown_potion');
    expect(nextContextTip(eng.state, [...ids, 'unknown_potion'])).toBe(null);
  });

  it('fires the trap tip for a visible revealed trap, and never after the run ends', () => {
    const eng = run();
    const seen = CONTEXT_TIPS.map((t) => t.id).filter((id) => id !== 'trap_seen');
    const f = eng.getFloor();
    const cell = f.tiles.find((c) => c.visible && c.type === TileType.Floor)!;
    cell.type = TileType.TrapRevealed;
    expect(nextContextTip(eng.state, seen)?.id).toBe('trap_seen');
    eng.state.status = 'dead';
    expect(nextContextTip(eng.state, seen)).toBe(null);
  });

  it('introduces combat only when a living awake hostile is visible', () => {
    const eng = run();
    const seen = CONTEXT_TIPS.map((t) => t.id).filter((id) => id !== 'first_threat');
    const f = eng.getFloor();
    const enemy = f.enemies[0];
    expect(enemy).toBeDefined();
    f.enemies = [enemy];
    enemy.hp = Math.max(1, enemy.hp);
    enemy.isAlly = false;
    enemy.aiState = 'hunting';
    const tile = f.tiles[enemy.y * f.width + enemy.x];
    tile.visible = false;
    expect(nextContextTip(eng.state, seen)).toBeNull();
    tile.visible = true;
    expect(nextContextTip(eng.state, seen)?.id).toBe('first_threat');
    enemy.aiState = 'sleeping';
    expect(nextContextTip(eng.state, seen)).toBeNull();
  });

  it('explains the lines on rest, light and wands when a hero reaches them, and not before', () => {
    const only = (id: string) => CONTEXT_TIPS.map((t) => t.id).filter((x) => x !== id);
    const eng = run();
    const f = eng.getFloor();
    const h = eng.state.hero;
    f.enemies = [];
    h.hp = Math.ceil(h.maxHp * 0.75);
    expect(nextContextTip(eng.state, only('rest_line')), 'rest mends everything on floor 1').toBe(null);
    f.depth = 4;
    expect(nextContextTip(eng.state, only('rest_line'))?.id).toBe('rest_line');
    h.hp -= 1;
    expect(nextContextTip(eng.state, only('rest_line'))).toBe(null);

    h.sanity = 90;
    expect(nextContextTip(eng.state, only('torch_line'))).toBe(null);
    f.region = 'caves';
    expect(nextContextTip(eng.state, only('torch_line'))?.id).toBe('torch_line');

    const wands = ['wand_frost', 'wand_fireblast'].map((t, i) => createItemFromTemplate(t, `w${i}`));
    h.inventory.push(...wands);
    expect(nextContextTip(eng.state, only('spare_wand'))).toBe(null);
    for (const w of wands) w.charges = 0;
    expect(nextContextTip(eng.state, only('spare_wand'))?.id).toBe('spare_wand');
  });
});
