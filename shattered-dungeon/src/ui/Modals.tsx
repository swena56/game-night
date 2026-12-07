import React, { useState } from 'react';
import type { GameEngine } from '../core/engine';
import type { ChallengeId, EnemyKind, HeroClass, Item } from '../core/types';
import type { PlayerCommand } from '../core/coopTypes';
import {
  ALCHEMY_RECIPES,
  CHALLENGE_DEFS,
  ENEMY_TEMPLATES,
  getArmorDrRange,
  getItemStrengthReq,
  getWeaponDamageRange,
  HERO_CLASS_DEFS,
  ITEM_TEMPLATES,
} from '../core/content';
import { ACHIEVEMENTS, type RunRecord, type UserPreferences } from '../save/storage';

interface ModalProps {
  engine: GameEngine;
  onClose: () => void;
  onStartThrow: (itemId: string) => void;
  onStartZap: (itemId: string) => void;
  onCoopCommand?: (cmd: PlayerCommand) => void;
  onRefresh: () => void;
}

export const InventoryModal: React.FC<ModalProps> = ({
  engine,
  onClose,
  onStartThrow,
  onStartZap,
  onCoopCommand,
  onRefresh,
}) => {
  const hero = engine.state.hero;
  const [selectedId, setSelectedId] = useState<string | null>(hero.inventory[0]?.id ?? null);
  const [upgradeMode, setUpgradeMode] = useState<string | null>(null); // scroll id awaiting target

  const selected: Item | undefined =
    hero.inventory.find((i) => i.id === selectedId) ??
    (hero.equipment.weapon?.id === selectedId ? hero.equipment.weapon : undefined) ??
    (hero.equipment.armor?.id === selectedId ? hero.equipment.armor : undefined) ??
    (hero.equipment.ring?.id === selectedId ? hero.equipment.ring : undefined);

  const isEquipped =
    selected &&
    (hero.equipment.weapon?.id === selected.id ||
      hero.equipment.armor?.id === selected.id ||
      hero.equipment.ring?.id === selected.id);

  const inShop = engine.isInShop();

  const handleUse = (item: Item) => {
    if (item.category === 'scroll' && (item.templateId === 'scroll_upgrade' || item.templateId === 'scroll_identify')) {
      setUpgradeMode(item.id);
      return;
    }
    if (onCoopCommand) {
      if (item.category === 'weapon' || item.category === 'armor' || item.category === 'ring') {
        onCoopCommand({ type: 'equip_item', itemId: item.id });
      } else {
        onCoopCommand({ type: 'use_item', itemId: item.id });
      }
      onClose();
      return;
    }
    engine.useItem(item.id);
    onRefresh();
    onClose();
  };

  const handleApplyScroll = (targetId: string) => {
    if (!upgradeMode) return;
    if (onCoopCommand) {
      onCoopCommand({ type: 'use_item', itemId: upgradeMode, targetItemId: targetId });
      setUpgradeMode(null);
      onClose();
      return;
    }
    engine.useItem(upgradeMode, targetId);
    setUpgradeMode(null);
    onRefresh();
    onClose();
  };

  return (
    <div className="spd-modal-backdrop" onClick={onClose}>
      <div className="spd-modal" onClick={(e) => e.stopPropagation()}>
        <div className="spd-modal-head">
          <h3>🎒 Backpack &amp; Equipment ({hero.inventory.length} items · 💰 {hero.gold}g)</h3>
          <button className="spd-btn" onClick={onClose}>✕ Close</button>
        </div>

        {upgradeMode && (
          <div className="spd-inspect-box" style={{ marginBottom: 10, borderColor: '#facc15' }}>
            <b>Select an item below to apply your scroll to:</b>{' '}
            <button className="spd-btn" onClick={() => setUpgradeMode(null)}>Cancel</button>
          </div>
        )}

        <div className="spd-equip-row">
          {(['weapon', 'armor', 'ring'] as const).map((slot) => {
            const it = hero.equipment[slot];
            return (
              <button
                key={slot}
                className={`spd-item-tile ${it && selectedId === it.id ? 'selected' : ''}`}
                onClick={() => {
                  if (!it) return;
                  if (upgradeMode) handleApplyScroll(it.id);
                  else setSelectedId(it.id);
                }}
              >
                <span className="spd-hint-line" style={{ textTransform: 'uppercase' }}>{slot}</span>
                {it ? (
                  <>
                    <strong>
                      <span className="spd-dot" style={{ background: engine.getItemDisplayColor(it) }} />
                      {engine.getDisplayName(it)}
                    </strong>
                    {it.hasSeal && <span className="spd-hint-line">🛡️ Broken Seal affixed</span>}
                  </>
                ) : (
                  <span className="spd-hint-line">— Empty —</span>
                )}
              </button>
            );
          })}
        </div>

        <div className="spd-inv-grid">
          {hero.inventory.map((it) => (
            <button
              key={it.id}
              className={`spd-item-tile ${selectedId === it.id ? 'selected' : ''}`}
              onClick={() => {
                if (upgradeMode) handleApplyScroll(it.id);
                else setSelectedId(it.id);
              }}
            >
              <strong>
                <span className="spd-dot" style={{ background: engine.getItemDisplayColor(it) }} />
                {engine.getDisplayName(it)}
                {it.quantity > 1 ? ` ×${it.quantity}` : ''}
              </strong>
              <span className="spd-hint-line">{it.category}</span>
            </button>
          ))}
        </div>

        {selected && !upgradeMode && (
          <div className="spd-inspect-box">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong>{engine.getDisplayName(selected)}</strong>
              <span className="spd-hint-line">Value: {selected.value}g</span>
            </div>
            <p style={{ margin: '6px 0', fontSize: 12.5, color: '#d6d3d1' }}>
              {engine.isItemIdentified(selected)
                ? selected.description
                : 'Unidentified item. Use it or read a Scroll of Identify to learn its true nature.'}
            </p>
            {selected.category === 'weapon' && (
              <div className="spd-hint-line">
                Damage: {getWeaponDamageRange(selected).min}–{getWeaponDamageRange(selected).max} · Str Req: {getItemStrengthReq(selected)} (You: {hero.strength})
              </div>
            )}
            {selected.category === 'armor' && (
              <div className="spd-hint-line">
                Blocks: {getArmorDrRange(selected).min}–{getArmorDrRange(selected).max} dmg · Str Req: {getItemStrengthReq(selected)} (You: {hero.strength})
              </div>
            )}
            <div className="spd-action-row" style={{ marginTop: 10, justifyContent: 'flex-start' }}>
              {isEquipped ? (
                <>
                  {selected.templateId === 'mages_staff' && (
                    <button
                      className="spd-btn spd-btn-accent"
                      onClick={() => {
                        onStartZap(selected.id);
                        onClose();
                      }}
                    >
                      ⚡ Zap Staff ({selected.charges ?? 0}/{selected.maxCharges ?? 4})
                    </button>
                  )}
                  <button
                    className="spd-btn"
                    onClick={() => {
                      const slot =
                        hero.equipment.weapon?.id === selected.id
                          ? 'weapon'
                          : hero.equipment.armor?.id === selected.id
                            ? 'armor'
                            : 'ring';
                      if (onCoopCommand) onCoopCommand({ type: 'unequip_slot', slot });
                      else {
                        engine.unequipSlot(slot);
                        onRefresh();
                      }
                    }}
                  >
                    Unequip
                  </button>
                </>
              ) : (
                <>
                  {(selected.category === 'weapon' || selected.category === 'armor' || selected.category === 'ring') && (
                    <button className="spd-btn spd-btn-accent" onClick={() => handleUse(selected)}>
                      Equip
                    </button>
                  )}
                  {selected.category === 'wand' && (
                    <>
                      <button
                        className="spd-btn spd-btn-accent"
                        onClick={() => {
                          onStartZap(selected.id);
                          onClose();
                        }}
                      >
                        ⚡ {selected.templateId === 'spirit_bow' ? 'Shoot' : selected.templateId === 'holy_tome' ? 'Cast' : 'Zap'}
                        {selected.templateId !== 'spirit_bow' ? ` (${selected.charges ?? 0}/${selected.maxCharges ?? 0})` : ''}
                      </button>
                      {hero.equipment.weapon?.templateId === 'mages_staff' && selected.templateId.startsWith('wand_') && (
                        <button
                          className="spd-btn"
                          onClick={() => {
                            engine.imbueStaff(selected.id);
                            setSelectedId(null);
                            onRefresh();
                          }}
                        >
                          🔮 Imbue Staff
                        </button>
                      )}
                    </>
                  )}
                  {selected.templateId === 'cloak_of_shadows' && (
                    <button
                      className="spd-btn spd-btn-accent"
                      onClick={() => {
                        if (onCoopCommand) onCoopCommand({ type: 'activate_cloak' });
                        else {
                          engine.activateCloak();
                          onRefresh();
                        }
                        onClose();
                      }}
                    >
                      🫥 Cloak ({selected.charges ?? 0}/{selected.maxCharges ?? 5})
                    </button>
                  )}
                  {(selected.templateId === 'artifact_hourglass' || selected.templateId === 'artifact_horn') && (
                    <button
                      className="spd-btn spd-btn-accent"
                      onClick={() => handleUse(selected)}
                    >
                      ✨ Activate ({selected.charges ?? 0}/{selected.maxCharges ?? 0})
                    </button>
                  )}
                  {(selected.category === 'potion' || selected.category === 'scroll' || selected.category === 'food' || selected.category === 'seed') && (
                    <button className="spd-btn spd-btn-accent" onClick={() => handleUse(selected)}>
                      {selected.category === 'potion' ? 'Drink' : selected.category === 'scroll' ? 'Read' : selected.category === 'food' ? 'Eat' : 'Use'}
                    </button>
                  )}
                  {(selected.category === 'thrown' || selected.category === 'potion' || selected.category === 'seed') && (
                    <button
                      className="spd-btn"
                      onClick={() => {
                        onStartThrow(selected.id);
                        onClose();
                      }}
                    >
                      🎯 Throw
                    </button>
                  )}
                  <button
                    className="spd-btn"
                    onClick={() => {
                      engine.setQuickslot(0, selected.id);
                      onRefresh();
                    }}
                  >
                    ⭐ Pin Slot 1
                  </button>
                  {inShop && (
                    <button
                      className="spd-btn spd-btn-accent"
                      onClick={() => {
                        if (onCoopCommand) onCoopCommand({ type: 'sell_item', itemId: selected.id });
                        else {
                          engine.sellItem(selected.id);
                          onRefresh();
                        }
                      }}
                    >
                      💰 Sell
                    </button>
                  )}
                  <button
                    className="spd-btn spd-btn-danger"
                    onClick={() => {
                      if (onCoopCommand) onCoopCommand({ type: 'drop_item', itemId: selected.id });
                      else {
                        engine.dropItem(selected.id);
                        onRefresh();
                      }
                      setSelectedId(null);
                    }}
                  >
                    Drop
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export const AlchemyModal: React.FC<{
  engine: GameEngine;
  onCoopCommand?: (cmd: PlayerCommand) => void;
  onClose: () => void;
  onRefresh: () => void;
}> = ({ engine, onCoopCommand, onClose, onRefresh }) => {
  const countOf = (tpl: string) =>
    engine.state.hero.inventory
      .filter((i) => i.templateId === tpl)
      .reduce((sum, i) => sum + i.quantity, 0);

  return (
    <div className="spd-modal-backdrop" onClick={onClose}>
      <div className="spd-modal" onClick={(e) => e.stopPropagation()}>
        <div className="spd-modal-head">
          <h3>⚗️ Alchemy Pot</h3>
          <button className="spd-btn" onClick={onClose}>✕ Close</button>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {ALCHEMY_RECIPES.map((r) => {
            const reqCounts: Record<string, number> = {};
            r.ingredients.forEach((id) => (reqCounts[id] = (reqCounts[id] ?? 0) + 1));
            const canBrew = Object.entries(reqCounts).every(([tpl, need]) => countOf(tpl) >= need);
            return (
              <div key={r.id} className="spd-inspect-box" style={{ marginTop: 0, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                <div>
                  <strong>{r.name}</strong>
                  <div className="spd-hint-line">{r.description}</div>
                  <div className="spd-hint-line">
                    Needs: {Object.entries(reqCounts).map(([tpl, need]) => `${ITEM_TEMPLATES[tpl]?.name ?? tpl} (${countOf(tpl)}/${need})`).join(', ')}
                  </div>
                </div>
                <button
                  className="spd-btn spd-btn-accent"
                  disabled={!canBrew}
                  onClick={() => {
                    if (onCoopCommand) onCoopCommand({ type: 'brew_recipe', recipeId: r.id });
                    else {
                      engine.brewRecipe(r.id);
                      onRefresh();
                    }
                  }}
                >
                  Brew
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export const ShopModal: React.FC<{
  engine: GameEngine;
  onCoopCommand?: (cmd: PlayerCommand) => void;
  onClose: () => void;
  onRefresh: () => void;
}> = ({ engine, onCoopCommand, onClose, onRefresh }) => {
  const floor = engine.getFloor();
  const gold = engine.state.hero.gold;

  return (
    <div className="spd-modal-backdrop" onClick={onClose}>
      <div className="spd-modal" onClick={(e) => e.stopPropagation()}>
        <div className="spd-modal-head">
          <h3>🏪 Sewer Merchant (Your Gold: 💰 {gold}g)</h3>
          <button className="spd-btn" onClick={onClose}>✕ Close</button>
        </div>
        {floor.shopItems.length === 0 ? (
          <p className="spd-hint-line">The shopkeeper is sold out!</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {floor.shopItems.map((si, idx) => (
              <div key={si.item.id} className="spd-inspect-box" style={{ marginTop: 0, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <strong>{engine.getDisplayName(si.item)}</strong>
                  <div className="spd-hint-line">{si.item.description}</div>
                </div>
                <button
                  className="spd-btn spd-btn-accent"
                  disabled={gold < si.price}
                  onClick={() => {
                    if (onCoopCommand) onCoopCommand({ type: 'buy_shop', index: idx });
                    else {
                      engine.buyShopItem(idx);
                      onRefresh();
                    }
                  }}
                >
                  Buy · {si.price}g
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export const HeroStatsModal: React.FC<{
  engine: GameEngine;
  onCoopCommand?: (cmd: PlayerCommand) => void;
  onClose: () => void;
  onRefresh: () => void;
}> = ({ engine, onCoopCommand, onClose, onRefresh }) => {
  const h = engine.state.hero;
  const def = HERO_CLASS_DEFS[h.heroClass];
  const activeSub = def.subclasses.find((s) => s.id === h.subclass);

  return (
    <div className="spd-modal-backdrop" onClick={onClose}>
      <div className="spd-modal" onClick={(e) => e.stopPropagation()}>
        <div className="spd-modal-head">
          <h3>{def.icon} {def.name}{activeSub ? ` (${activeSub.name})` : ''} — Level {h.level}</h3>
          <button className="spd-btn" onClick={onClose}>✕ Close</button>
        </div>
        <div className="spd-stats-row" style={{ fontSize: 13, marginBottom: 12 }}>
          <span>❤️ HP: {h.hp}/{h.maxHp}</span>
          <span>🛡️ Shield: {h.shield}/{h.maxShield}</span>
          <span>💪 Strength: {h.strength}</span>
          <span>🎯 Accuracy: {h.attackSkill}</span>
          <span>💨 Evasion: {h.defenseSkill}</span>
          <span>💀 Kills: {h.kills}</span>
        </div>

        {/* Subclass Selection (unlocked at Level 3+) */}
        <h4 style={{ margin: '8px 0', color: '#f6e4bc' }}>
          Subclass {h.subclass !== 'none' ? `— ${activeSub?.name}` : h.level >= 3 ? '(Ready to Choose!)' : '(Unlocks at Level 3)'}
        </h4>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 12 }}>
          {def.subclasses.map((sub) => (
            <div key={sub.id} className="spd-inspect-box" style={{ marginTop: 0, borderColor: h.subclass === sub.id ? '#facc15' : undefined }}>
              <strong>{sub.name}</strong>
              <div className="spd-hint-line" style={{ margin: '4px 0 8px' }}>{sub.desc}</div>
              {h.subclass === 'none' && (
                <button
                  className="spd-btn spd-btn-accent"
                  disabled={h.level < 3}
                  onClick={() => {
                    if (onCoopCommand) onCoopCommand({ type: 'choose_subclass', subclassId: sub.id });
                    else {
                      engine.chooseSubclass(sub.id);
                      onRefresh();
                    }
                  }}
                >
                  Choose {sub.name}
                </button>
              )}
            </div>
          ))}
        </div>

        <h4 style={{ margin: '8px 0', color: '#f6e4bc' }}>
          Tier 1 Talents ({h.talentPoints} point{h.talentPoints === 1 ? '' : 's'} available)
        </h4>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {def.talents.map((t) => {
            const rank = h.talents[t.id] ?? 0;
            return (
              <div key={t.id} className="spd-inspect-box" style={{ marginTop: 0, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <strong>{t.name} ({rank}/2)</strong>
                  <div className="spd-hint-line">{t.desc}</div>
                </div>
                <button
                  className="spd-btn spd-btn-accent"
                  disabled={h.talentPoints <= 0 || rank >= 2}
                  onClick={() => {
                    const tid = t.id as 'hearty_meal' | 'arms_mastery' | 'iron_will';
                    if (onCoopCommand) onCoopCommand({ type: 'spend_talent', talentId: tid });
                    else {
                      engine.spendTalentPoint(tid);
                      onRefresh();
                    }
                  }}
                >
                  Upgrade
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export const QuestNpcModal: React.FC<{
  engine: GameEngine;
  onCoopCommand?: (cmd: PlayerCommand) => void;
  onClose: () => void;
  onRefresh: () => void;
}> = ({ engine, onCoopCommand, onClose, onRefresh }) => {
  const npc = engine.getFloor().questNpc;
  if (!npc) return null;

  return (
    <div className="spd-modal-backdrop" onClick={onClose}>
      <div className="spd-modal" onClick={(e) => e.stopPropagation()}>
        <div className="spd-modal-head">
          <h3>👻 {npc.npcName}</h3>
          <button className="spd-btn" onClick={onClose}>✕ Close</button>
        </div>
        {!npc.accepted ? (
          <div>
            <p style={{ fontSize: 13, color: '#e2e8f0' }}>
              "{npc.prompt || 'A foul creature stalks this floor... please slay it and I will reward you.'}"
            </p>
            <button
              className="spd-btn spd-btn-accent"
              onClick={() => {
                if (onCoopCommand) onCoopCommand({ type: 'quest_npc' });
                else {
                  engine.interactQuestNpc();
                  onRefresh();
                }
              }}
            >
              Accept Quest
            </button>
          </div>
        ) : !npc.completed ? (
          <p style={{ fontSize: 13, color: '#cbd5e1' }}>
            "Have you defeated the <b>{npc.targetKind.replace('_', ' ')}</b> yet? Search this floor, then return to me."
          </p>
        ) : (
          <div>
            <p style={{ fontSize: 13, color: '#86efac' }}>
              "Thank you! The stench is gone. Please choose one of my treasures before I rest:"
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <button
                className="spd-item-tile"
                onClick={() => {
                  if (onCoopCommand) onCoopCommand({ type: 'quest_npc', rewardChoice: 'weapon' });
                  else {
                    engine.interactQuestNpc('weapon');
                    onRefresh();
                  }
                  onClose();
                }}
              >
                <strong>⚔️ {engine.getDisplayName(npc.rewardWeapon)}</strong>
                <span className="spd-hint-line">{npc.rewardWeapon.description}</span>
              </button>
              <button
                className="spd-item-tile"
                onClick={() => {
                  if (onCoopCommand) onCoopCommand({ type: 'quest_npc', rewardChoice: 'armor' });
                  else {
                    engine.interactQuestNpc('armor');
                    onRefresh();
                  }
                  onClose();
                }}
              >
                <strong>🛡️ {engine.getDisplayName(npc.rewardArmor)}</strong>
                <span className="spd-hint-line">{npc.rewardArmor.description}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export const HeroSelectModal: React.FC<{
  current: HeroClass;
  challenges?: ChallengeId[];
  onSelect: (cls: HeroClass, challenges: ChallengeId[]) => void;
  onClose: () => void;
}> = ({ current, challenges = [], onSelect, onClose }) => {
  const [selectedChallenges, setSelectedChallenges] = useState<ChallengeId[]>(challenges);

  const toggleChallenge = (id: ChallengeId) => {
    setSelectedChallenges((prev) => (prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]));
  };

  const bonusPct = Math.round(
    selectedChallenges.reduce((s, cid) => s + (CHALLENGE_DEFS.find((c) => c.id === cid)?.scoreBonus ?? 0), 0) * 100
  );

  return (
    <div className="spd-modal-backdrop" onClick={onClose}>
      <div className="spd-modal" onClick={(e) => e.stopPropagation()}>
        <div className="spd-modal-head">
          <h3>🧙 Choose Hero Class &amp; Challenges</h3>
          <button className="spd-btn" onClick={onClose}>✕ Close</button>
        </div>
        <div className="spd-inv-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(185px, 1fr))' }}>
          {(Object.keys(HERO_CLASS_DEFS) as HeroClass[]).map((id) => {
            const c = HERO_CLASS_DEFS[id];
            return (
              <button
                key={id}
                className={`spd-item-tile ${id === current ? 'selected' : ''}`}
                onClick={() => {
                  onSelect(id, selectedChallenges);
                  onClose();
                }}
              >
                <strong>{c.icon} {c.name}</strong>
                <span className="spd-hint-line">{c.tagline}</span>
              </button>
            );
          })}
        </div>

        <div className="spd-inspect-box" style={{ marginTop: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
            <strong style={{ fontSize: 13 }}>🔥 Optional Challenge Modifiers</strong>
            <span style={{ fontSize: 11, color: '#facc15', fontWeight: 700 }}>
              {bonusPct > 0 ? `+${bonusPct}% Score Bonus` : 'Standard Run'}
            </span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
            {CHALLENGE_DEFS.map((ch) => (
              <label key={ch.id} style={{ display: 'flex', gap: 6, alignItems: 'flex-start', fontSize: 11.5, cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={selectedChallenges.includes(ch.id)}
                  onChange={() => toggleChallenge(ch.id)}
                />
                <span>
                  <b>{ch.icon} {ch.name}</b>
                  <div className="spd-hint-line">{ch.desc}</div>
                </span>
              </label>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export const JournalModal: React.FC<{
  engine: GameEngine;
  history: RunRecord[];
  achievements: string[];
  onClose: () => void;
}> = ({ engine, history, achievements, onClose }) => {
  const [tab, setTab] = useState<'bestiary' | 'identified' | 'achievements' | 'history'>('bestiary');

  return (
    <div className="spd-modal-backdrop" onClick={onClose}>
      <div className="spd-modal" onClick={(e) => e.stopPropagation()}>
        <div className="spd-modal-head">
          <h3>📖 Dungeon Journal</h3>
          <button className="spd-btn" onClick={onClose}>✕ Close</button>
        </div>
        <div className="spd-action-row" style={{ justifyContent: 'flex-start', marginBottom: 10 }}>
          <button className={`spd-btn ${tab === 'bestiary' ? 'spd-btn-accent' : ''}`} onClick={() => setTab('bestiary')}>
            Bestiary ({engine.state.discoveredEnemies.length}/{Object.keys(ENEMY_TEMPLATES).length})
          </button>
          <button className={`spd-btn ${tab === 'identified' ? 'spd-btn-accent' : ''}`} onClick={() => setTab('identified')}>
            Identified ({engine.state.identifiedTemplates.length})
          </button>
          <button className={`spd-btn ${tab === 'achievements' ? 'spd-btn-accent' : ''}`} onClick={() => setTab('achievements')}>
            🏆 Badges ({achievements.length}/{ACHIEVEMENTS.length})
          </button>
          <button className={`spd-btn ${tab === 'history' ? 'spd-btn-accent' : ''}`} onClick={() => setTab('history')}>
            Runs ({history.length})
          </button>
        </div>

        {tab === 'bestiary' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {(Object.keys(ENEMY_TEMPLATES) as EnemyKind[]).map((k) => {
              const e = ENEMY_TEMPLATES[k];
              const seen = engine.state.discoveredEnemies.includes(k);
              return (
                <div key={k} className="spd-inspect-box" style={{ marginTop: 0 }}>
                  <strong>{seen ? e.name : '???'}</strong>{' '}
                  {seen && <span className="spd-hint-line">HP {e.maxHp} · Dmg {e.minDmg}–{e.maxDmg} · DR {e.dr} · XP {e.exp}</span>}
                  <div className="spd-hint-line">{seen ? e.description : 'Encounter this creature in the Sewers to log its entry.'}</div>
                </div>
              );
            })}
          </div>
        )}

        {tab === 'identified' && (
          <div className="spd-inv-grid">
            {engine.state.identifiedTemplates.map((id) => (
              <div key={id} className="spd-item-tile">
                <strong>{ITEM_TEMPLATES[id]?.name ?? id}</strong>
                <span className="spd-hint-line">{ITEM_TEMPLATES[id]?.description}</span>
              </div>
            ))}
          </div>
        )}

        {tab === 'achievements' && (
          <div className="spd-inv-grid">
            {ACHIEVEMENTS.map((a) => {
              const done = achievements.includes(a.id);
              return (
                <div
                  key={a.id}
                  className="spd-item-tile"
                  style={{ opacity: done ? 1 : 0.45, borderColor: done ? '#facc15' : undefined }}
                >
                  <strong>{a.icon} {a.name}</strong>
                  <span className="spd-hint-line">{a.desc}</span>
                </div>
              );
            })}
          </div>
        )}

        {tab === 'history' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {history.length === 0 ? (
              <p className="spd-hint-line">No completed runs yet.</p>
            ) : (
              history.map((r) => (
                <div key={r.id} className="spd-inspect-box" style={{ marginTop: 0 }}>
                  <strong>{r.outcome === 'victory' ? '🏆 Victory' : '💀 Defeat'} — Score {r.score}</strong>
                  <div className="spd-hint-line">
                    Seed {r.seed} · Floor {r.depth} · Lv {r.level} · {r.kills} kills · {r.cause || 'Conquered the Sewers'}
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export const SettingsModal: React.FC<{
  prefs: UserPreferences;
  onChange: (next: UserPreferences) => void;
  onClose: () => void;
}> = ({ prefs, onChange, onClose }) => {
  const set = <K extends keyof UserPreferences>(k: K, v: UserPreferences[K]) => {
    onChange({ ...prefs, [k]: v });
  };
  return (
    <div className="spd-modal-backdrop" onClick={onClose}>
      <div className="spd-modal" onClick={(e) => e.stopPropagation()}>
        <div className="spd-modal-head">
          <h3>⚙️ Graphics, Audio &amp; Controls</h3>
          <button className="spd-btn" onClick={onClose}>✕ Close</button>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div>
            <div className="spd-hint-line" style={{ marginBottom: 4 }}>Graphics Quality</div>
            <div className="spd-action-row" style={{ justifyContent: 'flex-start' }}>
              {(['low', 'medium', 'high'] as const).map((q) => (
                <button key={q} className={`spd-btn ${prefs.gfxQuality === q ? 'spd-btn-accent' : ''}`} onClick={() => set('gfxQuality', q)}>
                  {q[0].toUpperCase() + q.slice(1)}
                </button>
              ))}
            </div>
          </div>
          <div>
            <div className="spd-hint-line" style={{ marginBottom: 4 }}>Animation Speed</div>
            <div className="spd-action-row" style={{ justifyContent: 'flex-start' }}>
              {(['normal', 'fast', 'instant'] as const).map((m) => (
                <button key={m} className={`spd-btn ${prefs.animMode === m ? 'spd-btn-accent' : ''}`} onClick={() => set('animMode', m)}>
                  {m[0].toUpperCase() + m.slice(1)}
                </button>
              ))}
            </div>
          </div>
          <label style={{ fontSize: 12 }}>
            SFX Volume ({Math.round(prefs.sfxVolume * 100)}%)
            <input type="range" min={0} max={1} step={0.05} value={prefs.sfxVolume} onChange={(e) => set('sfxVolume', parseFloat(e.target.value))} style={{ width: '100%' }} />
          </label>
          <label style={{ fontSize: 12 }}>
            Music Volume ({Math.round(prefs.musicVolume * 100)}%)
            <input type="range" min={0} max={1} step={0.05} value={prefs.musicVolume} onChange={(e) => set('musicVolume', parseFloat(e.target.value))} style={{ width: '100%' }} />
          </label>
          <label style={{ fontSize: 12 }}>
            Ambience Volume ({Math.round(prefs.ambienceVolume * 100)}%)
            <input type="range" min={0} max={1} step={0.05} value={prefs.ambienceVolume} onChange={(e) => set('ambienceVolume', parseFloat(e.target.value))} style={{ width: '100%' }} />
          </label>
          <label style={{ fontSize: 12 }}>
            UI Volume ({Math.round(prefs.uiVolume * 100)}%)
            <input type="range" min={0} max={1} step={0.05} value={prefs.uiVolume} onChange={(e) => set('uiVolume', parseFloat(e.target.value))} style={{ width: '100%' }} />
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5, cursor: 'pointer' }}>
            <input type="checkbox" checked={prefs.showDpad} onChange={(e) => set('showDpad', e.target.checked)} />
            Show on-screen mobile D-pad
          </label>
          <div className="spd-hint-line">
            Controls: Click/Tap to move · Right-drag or Q/E rotate · Scroll/Pinch zoom · Shift-drag pan · Gamepad supported.
          </div>
        </div>
      </div>
    </div>
  );
};

export const DebugModal: React.FC<{ engine: GameEngine; onClose: () => void; onRefresh: () => void }> = ({
  engine,
  onClose,
  onRefresh,
}) => {
  const [spawnItem, setSpawnItem] = useState('potion_healing');
  const [spawnEnemy, setSpawnEnemy] = useState<EnemyKind>('rat');

  return (
    <div className="spd-modal-backdrop" onClick={onClose}>
      <div className="spd-modal" onClick={(e) => e.stopPropagation()}>
        <div className="spd-modal-head">
          <h3>🛠️ Developer Debug</h3>
          <button className="spd-btn" onClick={onClose}>✕ Close</button>
        </div>
        <div className="spd-hint-line" style={{ marginBottom: 10 }}>
          Seed: <b>{engine.state.config.seed}</b> · Floor {engine.state.currentDepth} · Turn {engine.state.turn} · Time {engine.state.time.toFixed(2)}
        </div>
        <div className="spd-action-row" style={{ justifyContent: 'flex-start', marginBottom: 10 }}>
          {[
            [1, 'F1 Sewers'],
            [5, 'F5 Goo'],
            [6, 'F6 Prison'],
            [10, 'F10 Tengu'],
            [11, 'F11 Caves'],
            [15, 'F15 DM-300'],
            [16, 'F16 Metro'],
            [20, 'F20 King'],
            [21, 'F21 Halls'],
            [25, 'F25 Yog'],
          ].map(([d, label]) => (
            <button
              key={d as number}
              className="spd-btn"
              onClick={() => {
                engine.debugJumpFloor(d as number);
                onRefresh();
              }}
            >
              {label}
            </button>
          ))}
          <button
            className="spd-btn spd-btn-accent"
            onClick={() => {
              engine.debugRevealFloor();
              onRefresh();
            }}
          >
            👁️ Reveal Map
          </button>
          <button
            className="spd-btn spd-btn-accent"
            onClick={() => {
              engine.debugFullHeal();
              onRefresh();
            }}
          >
            ❤️ Full Heal
          </button>
        </div>
        <div className="spd-action-row" style={{ justifyContent: 'flex-start', marginBottom: 10 }}>
          <select value={spawnItem} onChange={(e) => setSpawnItem(e.target.value)} className="spd-btn">
            {Object.values(ITEM_TEMPLATES).map((t) => (
              <option key={t.templateId} value={t.templateId}>{t.name}</option>
            ))}
          </select>
          <button
            className="spd-btn"
            onClick={() => {
              engine.debugSpawnItem(spawnItem, 1);
              onRefresh();
            }}
          >
            + Spawn Item (+1)
          </button>
        </div>
        <div className="spd-action-row" style={{ justifyContent: 'flex-start' }}>
          <select value={spawnEnemy} onChange={(e) => setSpawnEnemy(e.target.value as EnemyKind)} className="spd-btn">
            {(Object.keys(ENEMY_TEMPLATES) as EnemyKind[]).map((k) => (
              <option key={k} value={k}>{ENEMY_TEMPLATES[k].name}</option>
            ))}
          </select>
          <button
            className="spd-btn"
            onClick={() => {
              engine.debugSpawnEnemy(spawnEnemy);
              onRefresh();
            }}
          >
            + Spawn Enemy
          </button>
        </div>
      </div>
    </div>
  );
};
