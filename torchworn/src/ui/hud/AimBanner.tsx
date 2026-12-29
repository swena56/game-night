/** What is being aimed, what it costs, and what is under the pointer, while the dungeon waits for a target. */
import React from 'react';
import { canDecoyThrow } from '../../core/actions/throws';
import { EXPEDITION_OIL_COST, EXPEDITION_UPGRADES } from '../../core/actions/progression';
import { torchFuel } from '../../core/light';
import type { GameEngine } from '../../core/engine';
import type { Item } from '../../core/types';
import { ItemIcon } from '../ItemIcon';
import { relativeDirection } from '../accessibility';
import { worksOnSelf, type KickChoice } from '../targeting';
import { UiIcon } from '../UiIcon';

export type AimKind = 'throw' | 'zap' | 'duelist' | 'kick' | 'flare' | 'spirit_spark';

export interface AimUnder { title: string; enemyHp?: number; enemyMaxHp?: number }

export function aimText(kind: AimKind, o: { item?: string; charges?: string; art?: string; self?: boolean }): { what: string; how: string } {
  switch (kind) {
    case 'throw': return { what: `Throw ${o.item ?? 'it'}`, how: 'Pick any tile you can see' };
    case 'zap': return { what: `${o.item ?? 'Cast'}${o.charges ? `, ${o.charges}` : ''}`, how: o.self ? 'Pick a target, or yourself for a shield' : 'Pick a target' };
    case 'duelist': return { what: o.art ?? 'Weapon art', how: 'Pick a ringed foe, or press again for the nearest' };
    case 'kick': return { what: 'Kick', how: 'Pick a foe beside you' };
    case 'flare': return { what: 'Flare, 30 oil', how: 'Pick a tile you can see' };
    case 'spirit_spark': return { what: 'Spirit Spark', how: 'Pick a tile within 6 tiles (shields adjacent ally or lights area)' };
  }
}

export const AimBanner: React.FC<{
  engine: GameEngine;
  kind: AimKind;
  itemId?: string;
  under: AimUnder | null;
  kicks: KickChoice[];
  onKick: (x: number, y: number) => void;
  onCancel: () => void;
}> = ({ engine, kind, itemId, under, kicks, onKick, onCancel }) => {
  const h = engine.state.hero;
  const item: Item | undefined = itemId ? h.inventory.find((i) => i.id === itemId) ?? (Object.values(h.equipment) as (Item | null)[]).find((i) => i?.id === itemId) ?? undefined : undefined;
  const text = aimText(kind, {
    item: item ? engine.getDisplayName(item) : undefined,
    charges: item?.maxCharges && item.identified ? `${item.charges ?? 0} of ${item.maxCharges} charges` : undefined,
    self: worksOnSelf(item),
    art: kind === 'duelist' ? engine.getWeaponArtInfo().name : undefined,
  });
  const decoy = kind === 'throw' && item && canDecoyThrow(h, item);
  const upgrade = h.expeditionUpgrade;
  const upgradePreview = kind === 'zap' && item?.templateId === 'holy_tome' && h.heroClass === 'cleric'
    && engine.state.currentDepth === 5 && upgrade && !upgrade.used
    ? `Self-cast · ${upgrade.choice === 'shield' && torchFuel(h) < EXPEDITION_OIL_COST
      ? 'Burn Brighter needs 15 oil' : EXPEDITION_UPGRADES[upgrade.choice].detail}` : undefined;
  return (
    <div className="spd-target-banner" role="status">
      {item ? <ItemIcon item={item} displayColor={engine.getItemDisplayColor(item)} size={26} /> : <UiIcon name={kind === 'kick' ? 'kick' : kind === 'flare' ? 'torch' : 'target'} size={20} />}
      <span className="tw-aim">
        <b>{text.what}</b>
        {kind === 'kick' ? (
          <span className="tw-kick-choices">
            {!kicks.length && <small>No foe beside you</small>}
            {kicks.map(({ x, y, name, outcome }) => (
              <button key={`${x},${y}`} className="spd-btn" onClick={() => onKick(x, y)}>
                {relativeDirection(h.x, h.y, x, y)} · {name}
                <small>{outcome.label}</small>
              </button>
            ))}
          </span>
        ) : <small>{under ? <>On {under.title}{under.enemyHp !== undefined ? `, ${under.enemyHp}/${under.enemyMaxHp} health` : ''}</> : text.how}</small>}
        {decoy && <small>Decoy Throw · An empty landing tile draws one foe toward the sound.</small>}
        {upgradePreview && <small>{upgradePreview}</small>}
      </span>
      <button className="spd-btn" onClick={onCancel}>Cancel</button>
    </div>
  );
};
