/**
 * The one way an item is described, wherever it is: backpack, merchant's table, the floor when the pack is full.
 * Decision first (is it better, by how much, can I use it), then what it does, then what it is. Actions belong to the
 * screen that shows it.
 */
import { slotFor } from '../core/actions/wear';
import { attunedLimit, gathersCharge } from '../core/attunement';
import React from 'react';
import { ARMOR_TRAIT_INFO, getActiveSynergiesForItem, getArmorDrRange, getArmorTrait, getItemStrengthReq, getWeaponDamageRange, HERO_CLASS_DEFS } from '../core/content';
import { classReading } from '../core/regionalItems';
import type { GameEngine } from '../core/engine';
import { carried, POUCHES, pouchLimit, pouchOf, takesSlot } from '../core/inventoryRules';
import { EDGE_BY_ID, weaponTrait } from '../core/loot';
import { ENCHANT_TEXT } from '../core/merchantServices';
import { VERDICT_META, type ItemEvaluation } from '../core/itemEval';
import type { Item } from '../core/types';
import { Pips } from './hud/Gauge';
import { AffixList, ComparisonTable, GearLinks, PlayChanges, rarityStyle, RarityTag, VerdictTag } from './inventoryUi';
import { getCategoryDisplayLabel, ItemIcon } from './ItemIcon';
import { gearTrial, upgradePreview } from './upgradePreview';
import { weaponSpeedPreview } from './weaponSpeed';
import { UiIcon } from './UiIcon';

const canUpgrade = (it: Item) => ['weapon', 'armor', 'ring', 'wand'].includes(it.category) && it.templateId !== 'spirit_bow' && !it.templateId.startsWith('artifact_');

export interface ItemDetailsProps {
  engine: GameEngine;
  item: Item;
  /** Being worn: its own numbers, nothing to compare with. */
  worn?: boolean;
  /** How it measures against what is worn (engine.evaluateItem). */
  evaluation?: ItemEvaluation;
  /** What it costs or fetches here, with the word for it ("Sells for", "Costs"). */
  price?: { label: string; gold: number };
  /** Identical copies carried. */
  copies?: number;
  quickslot?: number | null;
  /** Solo only: a nearby foe's timing can be read ahead. */
  coop?: boolean;
  /** Show what one upgrade would do. */
  showUpgrade?: boolean;
  /** Where a key stands against this floor. */
  keyNote?: string;
  /** Leave out the parts that are not needed to decide (lists that sit beside their own buttons). */
  brief?: boolean;
  /** Leave out the icon and name: the row above already shows them. */
  headless?: boolean;
}

export const ItemDetails: React.FC<ItemDetailsProps> = ({ engine, item, worn = false, evaluation, price, copies = 1, quickslot = null, coop = false, showUpgrade = false, keyNote = '', brief = false, headless = false }) => {
  const hero = engine.state.hero;
  const known = engine.isItemIdentified(item);
  const verdict = evaluation && evaluation.verdict !== 'none' ? (item.junk ? 'junk' : evaluation.verdict) : null;
  const eq = hero.equipment;
  const slot = slotFor(hero, item);
  const rival = slot ? eq[slot] ?? null : null;
  const gear = item.category === 'weapon' || item.category === 'armor';
  const req = gear ? getItemStrengthReq(item) : null;
  const asKnown = known ? item : { ...item, level: 0 };
  const speed = item.category === 'weapon' ? weaponSpeedPreview(hero, item, engine.getVisibleEnemies()) : null;
  const trait = weaponTrait(item);
  const armorTrait = getArmorTrait(item);
  const trial = !worn && !brief ? gearTrial(hero, asKnown) : [];
  const reading = brief ? null : classReading(item.templateId, hero.heroClass);
  const synergies = brief ? [] : getActiveSynergiesForItem(hero, item);
  const power = item.category === 'weapon' ? getWeaponDamageRange(asKnown) : item.category === 'armor' ? getArmorDrRange(asKnown) : null;

  return (
    <div className="tw-item" style={rarityStyle(item)}>
      {!headless && <div className="tw-item-head">
        <span className="tw-item-icon"><ItemIcon item={item} displayColor={engine.getItemDisplayColor(item)} size={44} /></span>
        <div className="tw-item-title">
          <h4 className="spd-rar-name">{engine.getDisplayName(item)}{item.quantity > 1 ? ` ×${item.quantity}` : ''}</h4>
          {item.title && known && <span className="tw-item-base">{item.name}</span>}
          <div className="tw-item-meta">
            <RarityTag item={item} />
            <span>{getCategoryDisplayLabel(item)}</span>
            {worn && <span className="tw-item-worn">Equipped</span>}
            {copies > 1 && <span>{copies} identical</span>}
            {quickslot !== null && <span>Slot {quickslot}</span>}
            {price && <span className="tw-item-price">{price.label} <UiIcon name="gold" size={13} /> {price.gold}</span>}
          </div>
        </div>
      </div>}

      {(item.cursed && item.cursedKnown || !known) && (
        <p className={`tw-item-alert ${item.cursed && item.cursedKnown ? 'is-curse' : ''}`}>
          <UiIcon name={item.cursed && item.cursedKnown ? 'skull' : 'help'} size={15} />
          <span>{item.cursed && item.cursedKnown ? 'Cursed: once worn it stays on until the curse is lifted.' : gear || item.category === 'ring' ? 'Unidentified: its level and properties are hidden. Compared here as +0.' : 'Unidentified: use it, or read a Scroll of Identify, to learn what it does.'}</span>
        </p>
      )}

      {verdict && (
        <div className={`tw-item-verdict spd-verdict-${VERDICT_META[verdict].tone}`}>
          <VerdictTag verdict={verdict} />
          {item.junk && evaluation!.verdict !== 'junk' && <span> You marked it.</span>}
          {evaluation!.reasons.length > 0 && <span> {evaluation!.reasons.join(' ')}</span>}
        </div>
      )}

      {!worn && evaluation && evaluation.deltas.length > 0 ? (
        <ComparisonTable ev={evaluation} wornName={rival ? engine.getDisplayName(rival) : undefined} />
      ) : power ? (
        <dl className="tw-item-stats">
          <div><dt>{item.category === 'weapon' ? 'Damage' : 'Armor'}</dt><dd>{power.min}–{power.max}</dd></div>
          {req !== null && <div className={hero.strength < req ? 'is-short' : ''}><dt>Strength</dt><dd>{req}{hero.strength < req ? ` (you have ${hero.strength})` : ''}</dd></div>}
          {speed && <div><dt>Attack time</dt><dd>{speed.candidate.toFixed(2)}</dd></div>}
        </dl>
      ) : null}
      {!worn && gear && <PlayChanges item={item} rival={rival} known={known} rivalKnown={Boolean(rival && engine.isItemIdentified(rival))} />}
      {(item.maxCharges ?? 0) > 0 && item.templateId !== 'spirit_bow' && (<>
        <p className="tw-item-charges">Charges <Pips n={item.charges ?? 0} max={item.maxCharges!} /> <b>{item.charges ?? 0}/{item.maxCharges}</b></p>
        {item.category === 'wand' && !engine.getFloor().plainSenses && (
          <p className="spd-hint-line">{gathersCharge(hero, item)
            ? 'Attuned: gathers charge as you go.'
            : `Not attuned: keeps what it holds. Only ${attunedLimit(hero) === 1 ? 'one wand gathers' : `${attunedLimit(hero)} wands gather`} charge: your best, unless you attune another.`}</p>
        )}
      </>)}

      {(trait || armorTrait || item.edges?.length || (known && (item.enchant || item.glyph)) || item.hasSeal) && (
        <ul className="tw-item-props">
          {known && item.enchant && <li className="is-magic"><b>{item.enchant}</b> {ENCHANT_TEXT[item.enchant] ?? ''}</li>}
          {known && item.glyph && <li className="is-magic"><b>{item.glyph}</b> {ENCHANT_TEXT[item.glyph] ?? ''}</li>}
          {(item.edges ?? []).map((id) => { const e = EDGE_BY_ID.get(id); return e ? <li key={id} className="is-magic"><b>{e.name}</b> {e.text}</li> : null; })}
          {trait && <li><b>{trait.name}</b> {trait.text}</li>}
          {armorTrait && <li><b>{ARMOR_TRAIT_INFO[armorTrait].label}</b> {ARMOR_TRAIT_INFO[armorTrait].text}</li>}
          {item.hasSeal && <li><b>Aegis Sigil</b> Set into this armor.</li>}
        </ul>
      )}
      <AffixList item={item} known={known} hero={hero} floor={engine.getFloor()} worn={worn} />
      {!brief && <GearLinks item={item} known={known} hero={hero} isKnown={(i) => engine.isItemIdentified(i)} />}

      {!worn && !coop && speed?.hasAdjacentEnemy && !brief && (
        <p className="spd-hint-line">{speed.mayActTwice ? 'At this speed a nearby foe may act twice between your attacks.' : 'No nearby foe is fast enough to act twice between these attacks.'}</p>
      )}
      {showUpgrade && known && canUpgrade(item) && <p className="spd-hint-line" data-testid="upgrade-preview">One upgrade: {upgradePreview(hero, item).join(' · ')}</p>}

      {(known || !gear) && <p className="tw-item-desc">{known ? item.description : engine.getPartialClue(item.templateId) ? `Clue: ${engine.getPartialClue(item.templateId)}` : ''}</p>}
      {synergies.map((s) => <p key={s.id} className="tw-item-synergy"><b>{s.name}</b> {s.desc}</p>)}
      {reading && <p className="spd-hint-line" data-testid="class-reading"><em>As a {HERO_CLASS_DEFS[hero.heroClass].name}, you notice: {reading}</em></p>}
      {!brief && !takesSlot(item) && !worn && <p className="spd-hint-line spd-pouch-note">{keyNote ? `${keyNote} ` : ''}{pouchOf(item) ? `${POUCHES.find((p) => p.id === pouchOf(item))!.label} pouch: you carry ${carried(hero.inventory, item.templateId)} of ${pouchLimit(hero, item)}.` : 'Takes no room.'}</p>}

      {trial.length > 0 && (
        <details className="spd-trial" data-testid="gear-trial">
          <summary>Try it out (takes no time)</summary>
          <table>
            <thead><tr><th scope="col">In your hands</th><th scope="col">Now</th><th scope="col">With this</th></tr></thead>
            <tbody>{trial.map((r) => <tr key={r.label}><th scope="row">{r.label}</th><td>{r.now}</td><td className={r.better ? 'is-better' : 'is-worse'}>{r.better ? '▲' : '▼'} {r.then}</td></tr>)}</tbody>
          </table>
        </details>
      )}
    </div>
  );
};
