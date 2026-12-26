import type { GameEngine } from '../core/engine';
/**
 * Inventory overhaul UI pieces shared by the backpack and the merchant: rarity and verdict tags (each readable
 * without colour: a shape glyph and a word), the comparison table, the auto-salvage rules panel, and the view memory
 * that keeps filters, sort, selection and scroll position while the bag is closed and reopened.
 */
import React from 'react';
import { INNATES } from '../core/expansionItems';
import { AFFIX_BY_ID, hasRarity, itemRarity, RARITY_DEFS, type Rarity } from '../core/itemRarity';
import { VERDICT_META, type ItemEvaluation, type Verdict } from '../core/itemEval';
import { DEFAULT_AUTO_PICKUP, DEFAULT_AUTO_SALVAGE, HOLD_KINDS, type AutoPickupConfig, type AutoSalvageRules } from '../core/inventoryRules';
import { RUNE_DEFS } from '../core/runes';
import { THEME_META, type AffixDef } from '../core/affixData';
import { affixState, itemThemes, wornThemes, type AffixState } from '../core/gearMods';
import { gearLinks, limitsOf, playChange } from '../core/gearLinks';
import { ENCHANT_TEXT } from '../core/merchantServices';
import { UiIcon } from './UiIcon';
import type { DungeonFloor, Hero, Item } from '../core/types';

export type InvCategory = 'all' | 'weapons' | 'armor' | 'trinkets' | 'potions' | 'scrolls' | 'supplies';
export type InvQuick = 'none' | 'new' | 'upgrades' | 'works' | 'junk' | 'enchanted' | 'usable';
export type InvSort = 'category' | 'rarity' | 'value' | 'useful' | 'strength' | 'newest' | 'name';
export type InvView = 'grid' | 'list';

export interface InvMemory {
  category: InvCategory;
  quick: InvQuick;
  rarity: Rarity | 'any';
  sort: InvSort;
  view: InvView;
  search: string;
  equipOpen: boolean;
  scrollTop: number;
  selectedId: string | null;
  /** Hero.acquireSeq when the bag was last closed: anything newer is marked New. */
  seenSeq: number | null;
}

const PREF_KEY = 'spd_inv_view_v1';

function loadPrefs(): Partial<InvMemory> {
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(PREF_KEY) : null;
    if (!raw) return {};
    const p = JSON.parse(raw) as Partial<InvMemory>;
    return {
      view: p.view === 'list' ? 'list' : 'grid',
      sort: (['category', 'rarity', 'value', 'useful', 'strength', 'newest', 'name'] as const).includes(p.sort as InvSort) ? p.sort : 'category',
      equipOpen: p.equipOpen === true,
    };
  } catch {
    return {};
  }
}

/** Lives for the page session: closing and reopening the bag (or selling) keeps the view where it was. */
export const invMemory: InvMemory = {
  category: 'all',
  quick: 'none',
  rarity: 'any',
  sort: 'category',
  view: 'grid',
  search: '',
  equipOpen: false,
  scrollTop: 0,
  selectedId: null,
  seenSeq: null,
  ...loadPrefs(),
};

export function rememberInv(patch: Partial<InvMemory>): void {
  Object.assign(invMemory, patch);
  if ('view' in patch || 'sort' in patch || 'equipOpen' in patch) {
    try {
      localStorage.setItem(PREF_KEY, JSON.stringify({ view: invMemory.view, sort: invMemory.sort, equipOpen: invMemory.equipOpen }));
    } catch {
      /* private mode */
    }
  }
}

export function rarityOf(item: Item): Rarity | null {
  return hasRarity(item) ? itemRarity(item) : null;
}

/** CSS custom property for an item's tier colour (border, name). */
export function rarityStyle(item: Item): React.CSSProperties {
  const r = rarityOf(item);
  return r ? ({ '--rar': RARITY_DEFS[r].color } as React.CSSProperties) : {};
}

export const RarityTag: React.FC<{ item: Item; compact?: boolean }> = ({ item, compact }) => {
  const r = rarityOf(item);
  if (!r) return null;
  const def = RARITY_DEFS[r];
  return (
    <span className={`spd-rar-tag spd-rar-${r}`} style={{ '--rar': def.color } as React.CSSProperties} title={`${def.name}: ${def.blurb}`}>
      <span aria-hidden="true">{def.glyph}</span>
      {compact ? <span className="spd-sr-only">{def.name}</span> : ` ${def.name}`}
    </span>
  );
};

export const VerdictTag: React.FC<{ verdict: Verdict; compact?: boolean }> = ({ verdict, compact }) => {
  const meta = VERDICT_META[verdict];
  if (verdict === 'none') return null;
  return (
    <span className={`spd-verdict spd-verdict-${meta.tone}`} title={meta.label}>
      <span aria-hidden="true">{meta.glyph}</span>
      {compact ? <span className="spd-sr-only">{meta.label}</span> : ` ${meta.label}`}
    </span>
  );
};

/** Side-by-side numbers against what is worn, with ▲ / ▼ so the direction reads without colour. */
export const ComparisonTable: React.FC<{ ev: ItemEvaluation; wornName?: string }> = ({ ev, wornName }) => {
  // properties are told apart in words under the table (PlayChanges), not lined up as if they were numbers
  const rows = ev.deltas.filter((d) => d.key !== 'props');
  if (!rows.length) return null;
  const hasVs = rows.some((d) => d.vs !== undefined);
  return (
    <table className="spd-compare">
      <thead>
        <tr>
          <th scope="col"><span className="spd-sr-only">Stat</span></th>
          <th scope="col">This</th>
          {hasVs && <th scope="col">{wornName ? `Worn: ${wornName}` : 'Worn'}</th>}
        </tr>
      </thead>
      <tbody>
        {rows.map((d) => (
          <tr key={d.key}>
            <th scope="row">{d.label}</th>
            <td className={d.dir > 0 ? 'spd-cmp-up' : d.dir < 0 ? 'spd-cmp-down' : ''}>
              {d.value}
              {d.dir > 0 && <span aria-label=" better"> ▲</span>}
              {d.dir < 0 && <span aria-label=" worse"> ▼</span>}
            </td>
            {hasVs && <td className="spd-cmp-vs">{d.vs ?? '—'}</td>}
          </tr>
        ))}
      </tbody>
    </table>
  );
};

const STATE_META: Record<AffixState, { label: string; cls: string; title: string }> = {
  always: { label: 'Always on', cls: 'on', title: 'No condition' },
  on: { label: '● Active now', cls: 'on', title: 'Its condition holds where you stand' },
  off: { label: '○ Not now', cls: 'off', title: 'Its condition does not hold where you stand' },
  moment: { label: 'When it happens', cls: 'moment', title: 'Depends on the foe or the blow' },
};

/**
 * The item's rolled properties, or a hint of how many are hidden: what each does, whether it is working where the hero
 * stands (for gear not worn: whether it would be), what it costs and, once worn, what is left of its limits.
 */
export const AffixList: React.FC<{ item: Item; known: boolean; hero?: Hero; floor?: DungeonFloor; worn?: boolean }> = ({ item, known, hero, floor, worn }) => {
  const affixes = (item.affixes ?? []).map((a) => AFFIX_BY_ID.get(a)).filter((a): a is AffixDef => Boolean(a));
  const runeDef = item.socketedRune ? RUNE_DEFS[item.socketedRune] : null;
  // the pattern's own property: plain to see, identified or not
  const own = INNATES.get(item.templateId);
  if (!affixes.length && !runeDef && !own) return null;
  const ownState = own && hero ? STATE_META[affixState(own, hero, floor)] : null;
  const ownLine = own && (
    <li className="spd-affix spd-affix-notable" style={{ color: THEME_META[own.theme].color }}>
      <span aria-hidden="true">{own.icon}</span> <b>{own.name}</b>
      {ownState && <span className={`spd-affix-state spd-affix-${ownState.cls}`} title={ownState.title}>{ownState.label}</span>}
      <span className="spd-affix-text">{own.text}</span>
      {own.drawback && <span className="spd-affix-cost">Price: {own.drawback}</span>}
    </li>
  );
  if (!known) {
    if (!affixes.length) return own ? <ul className="spd-affix-list">{ownLine}</ul> : null;
    return (
      <>
      {own && <ul className="spd-affix-list">{ownLine}</ul>}
      <div className="spd-affix-list spd-affix-hidden">
        <span aria-hidden="true">?</span> {affixes.length} hidden propert{affixes.length === 1 ? 'y' : 'ies'}: identify it to read {affixes.length === 1 ? 'it' : 'them'}.
      </div>
      </>
    );
  }
  return (
    <ul className="spd-affix-list">
      {ownLine}
      {runeDef && (
        <li className="spd-affix spd-affix-notable" style={{ color: runeDef.color }}>
          <span aria-hidden="true">🔮</span> <b>{runeDef.name}</b>:{' '}
          {item.category === 'armor' ? runeDef.armorDesc : runeDef.weaponDesc}
        </li>
      )}
      {affixes.map((a) => {
        const st = hero && a.tier !== 'minor' && a.tier !== 'mythic' ? STATE_META[affixState(a, hero, floor)] : null;
        return (
          <li key={a.id} className={`spd-affix spd-affix-${a.tier}`}>
            <span aria-hidden="true">{a.icon}</span> <b>{a.name}</b>
            {a.id === 'awakening' && item.awakened ? ` (${item.awakened}/3)` : ''}
            {st && <span className={`spd-affix-state spd-affix-${st.cls}`} title={st.title}>{st.label}</span>}
            <span className="spd-affix-text">{a.text}</span>
            {a.drawback && <span className="spd-affix-cost">Price: {a.drawback}</span>}
            {worn && limitsOf(a, hero) && <span className="spd-affix-text spd-affix-off">{cap(limitsOf(a, hero))}.</span>}
          </li>
        );
      })}
    </ul>
  );
};

const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

/** What the swap does to how you fight: what you would gain, and what you would give up. */
export const PlayChanges: React.FC<{ item: Item; rival: Item | null; known: boolean; rivalKnown: boolean }> = ({ item, rival, known, rivalKnown }) => {
  if (!known || !rival) return null;
  const { gains, loses } = playChange(item, rivalKnown ? rival : null, (id) => ENCHANT_TEXT[id] ?? '');
  if (!loses.length) return null; // what it gains is listed right below, in full
  return (
    <div className="spd-play" data-testid="play-change">
      {gains.length > 0 && <p><b className="spd-cmp-up">You gain</b> {gains.map((g) => g.name).join(', ')}</p>}
      <p><b className="spd-cmp-down">You give up</b> {loses.map((l) => `${l.name}: ${l.text.replace(/\.$/, '')}`).join('; ')}.</p>
    </div>
  );
};

/** How a piece fits with the rest: a few lines, the rest folded away. */
export const GearLinks: React.FC<{ item: Item; known: boolean; hero: Hero; isKnown: (i: Item) => boolean }> = ({ item, known, hero, isKnown }) => {
  if (!known) return null;
  const { links, lacks } = gearLinks(hero, item, isKnown);
  if (!links.length && !lacks.length) return null;
  const lines = [
    ...links.filter((l) => l.kind === 'clash').map((l) => ({ cls: 'is-clash', icon: 'warning' as const, word: 'Watch out', text: l.text })),
    ...links.filter((l) => l.kind === 'works').map((l) => ({ cls: 'is-works', icon: 'spark' as const, word: 'Works together', text: l.text })),
    ...lacks.map((text) => ({ cls: 'is-lack', icon: 'search' as const, word: 'Missing', text })),
  ];
  const row = (l: (typeof lines)[number]) => <li key={l.text} className={l.cls}><UiIcon name={l.icon} size={14} /> <span><b>{l.word}</b> {l.text}</span></li>;
  return (
    <div className="spd-links" data-testid="gear-links">
      <ul>{lines.slice(0, 3).map(row)}</ul>
      {lines.length > 3 && <details><summary>{lines.length - 3} more</summary><ul>{lines.slice(3).map(row)}</ul></details>}
    </div>
  );
};

/** The short mark in lists: which worn pieces this would work with. */
export const WorksWith: React.FC<{ mates: Item[] }> = ({ mates }) =>
  mates.length ? <span className="spd-works"><UiIcon name="spark" size={12} /> Works with your {mates.map((m) => m.category).join(' and ')}</span> : null;

/** Words the backpack search finds an item by: its properties, their themes and what they say. */
export function propertyWords(item: Item): string {
  return (item.affixes ?? [])
    .map((a) => AFFIX_BY_ID.get(a))
    .concat(INNATES.get(item.templateId))
    .map((d) => (d ? `${d.name} ${THEME_META[d.theme].name} ${d.text}` : ''))
    .concat(item.enchant ?? '', item.glyph ?? '')
    .join(' ');
}

/** What the worn gear is good at, when two or more pieces pull the same way. */
export const BuildLine: React.FC<{ hero: Hero }> = ({ hero }) => {
  const themes = wornThemes(hero);
  if (!themes.length) return null;
  const main = themes.filter((t) => t.pieces >= 2);
  return (
    <p className="spd-build-line">
      {main.length > 0 ? 'Your gear pulls together: ' : 'Your gear leans: '}
      {(main.length ? main : themes).map(({ theme, pieces }) => (
        <span key={theme} className="spd-build-chip" style={{ color: THEME_META[theme].color }}>
          <span aria-hidden="true">{THEME_META[theme].icon}</span> {THEME_META[theme].name}{pieces > 1 ? ` ×${pieces}` : ''}
        </span>
      ))}
    </p>
  );
};

export const AutoSalvagePanel: React.FC<{ rules: AutoSalvageRules | undefined; onChange: (next: AutoSalvageRules) => void }> = ({ rules, onChange }) => {
  const r = rules ?? DEFAULT_AUTO_SALVAGE;
  const set = (patch: Partial<AutoSalvageRules>) => onChange({ ...r, ...patch });
  return (
    <fieldset className="spd-autosalvage">
      <legend>Auto-salvage and kept slot</legend>
      <label className="spd-check">
        <input type="checkbox" checked={r.enabled} onChange={(e) => set({ enabled: e.target.checked })} /> On
      </label>
      <label className="spd-inline-field">
        Up to
        <select value={r.maxRarity} disabled={!r.enabled} onChange={(e) => set({ maxRarity: e.target.value as AutoSalvageRules['maxRarity'] })}>
          <option value="common">Common</option>
          <option value="uncommon">Uncommon</option>
          <option value="rare">Rare</option>
        </select>
      </label>
      <label className="spd-check">
        <input type="checkbox" checked={r.duplicates} disabled={!r.enabled} onChange={(e) => set({ duplicates: e.target.checked })} /> Spare copies
      </label>
      <label className="spd-check">
        <input type="checkbox" checked={r.inferior} disabled={!r.enabled} onChange={(e) => set({ inferior: e.target.checked })} /> Weaker gear
      </label>
      <label className="spd-inline-field">
        Keep a slot free for
        <select value={r.hold ?? ''} onChange={(e) => set({ hold: (e.target.value || undefined) as AutoSalvageRules['hold'] })}>
          <option value="">Nothing</option>
          {Object.entries(HOLD_KINDS).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
        </select>
      </label>
      <p className="spd-hint-line">
        Only suggested junk is broken down, for 40% of its sale price. Locked, favourite, unidentified-but-promising and possible-upgrade items are never touched.
      </p>
    </fieldset>
  );
};

export const AutoPickupPanel: React.FC<{ rules: AutoPickupConfig | undefined; onChange: (next: AutoPickupConfig) => void }> = ({ rules, onChange }) => {
  const r = rules ?? DEFAULT_AUTO_PICKUP;
  const set = (patch: Partial<AutoPickupConfig>) => onChange({ ...r, ...patch });
  return (
    <fieldset className="spd-autosalvage">
      <legend>Smart auto-pickup filters</legend>
      <label className="spd-check">
        <input type="checkbox" checked={r.gold} onChange={(e) => set({ gold: e.target.checked })} /> Gold
      </label>
      <label className="spd-check">
        <input type="checkbox" checked={r.arrows} onChange={(e) => set({ arrows: e.target.checked })} /> Arrows &amp; thrown
      </label>
      <label className="spd-check">
        <input type="checkbox" checked={r.oilFlasks} onChange={(e) => set({ oilFlasks: e.target.checked })} /> Oil flasks
      </label>
      <label className="spd-check">
        <input type="checkbox" checked={r.promptGearUpgrades} onChange={(e) => set({ promptGearUpgrades: e.target.checked })} /> Prompt on gear upgrades
      </label>
      <label className="spd-check">
        <input type="checkbox" checked={r.promptUnreadScrolls} onChange={(e) => set({ promptUnreadScrolls: e.target.checked })} /> Prompt on unread scrolls
      </label>
    </fieldset>
  );
};

export const SalvageMaterialsBar: React.FC<{ materials?: { scrap: number; arcaneDust: number } }> = ({ materials }) => {
  const scrap = materials?.scrap ?? 0;
  const dust = materials?.arcaneDust ?? 0;
  return (
    <div className="spd-stat-chip-row" style={{ display: 'flex', gap: 8, fontSize: 12 }}>
      <span className="spd-stat-chip" title="Used at merchant anvils to reinforce gear (+1 up to +3)">🔩 Scrap: {scrap}</span>
      <span className="spd-stat-chip" title="Used at merchant anvils to re-roll affixes on Uncommon+ gear">✨ Arcane Dust: {dust}</span>
    </div>
  );
};

/** #56: two weapon + ring sets, saved from what is worn now and put on with a tap (Shift+X swaps them too). */
export const LoadoutBar: React.FC<{ engine: GameEngine; onChange: () => void }> = ({ engine, onChange }) => {
  const h = engine.state.hero;
  const nameOf = (id: string | null | undefined) => {
    const item = id ? [h.equipment.weapon, h.equipment.ring, ...h.inventory].find((i) => i?.id === id) : undefined;
    return item ? engine.getDisplayName(item) : '';
  };
  return (
    <div className="spd-loadouts" role="group" aria-label="Weapon and ring sets">
      {([0, 1] as const).map((slot) => {
        const set = h.loadouts?.[slot];
        const worn = Boolean(set) && set!.weaponId === (h.equipment.weapon?.id ?? null) && set!.offhandId === (h.equipment.ring?.id ?? null);
        const names = set ? [nameOf(set.weaponId), nameOf(set.offhandId)].filter(Boolean).join(' + ') || 'Bare hands' : 'Empty';
        return (
          <div key={slot} className="spd-loadout">
            <span className="spd-loadout-name"><b>Set {slot + 1}</b> {names}</span>
            <button className="spd-btn" onClick={() => { engine.saveLoadout(slot); onChange(); }} aria-label={`Save what you wear as set ${slot + 1}`}>Save</button>
            <button className="spd-btn" disabled={!set || worn} onClick={() => { engine.quickSwapLoadout(slot); onChange(); }} aria-label={`Wear set ${slot + 1}`}>{worn ? 'Worn' : 'Wear'}</button>
          </div>
        );
      })}
    </div>
  );
};
