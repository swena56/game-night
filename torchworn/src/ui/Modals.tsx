import { DIFFICULTY_TEXT } from '../core/difficulty';
import { AIDS, type AidId } from '../core/aids';
import type { StationOffer } from '../core/section4Features';
import { BOSS_PRACTICE,bossPractice,ONE_EMBER,practiceBossName,practiceUnlocked,runDepth } from '../core/runModes';
import { readRunCode,setupLine,type RunSetup } from '../core/runCode';
import { isoWeekKey } from '../core/rankedRun';
import { weeklyTheme } from '../core/weeklyThemes';
import { LEGENDARY_DEFS as LEGENDARIES } from '../core/legendaryData';
import { CHAMBER_DEFS,type ChamberKind } from '../core/secretChambers';
import { CODEX_BOSSES, runDiscoveries } from '../core/codexDiscoveries';
import { normalizeSeed } from './copySeed';
import { ABYSSAL_CHARTERS, buyCharter, buyUnlock, canBuy, canBuyCharter, CHARTER_COST, HEARTH_UNLOCKS, OMEN_EMBER_SHARE, UNLOCK_BY_ID, unlockedModes, type HearthSave } from '../core/hearth';
import { hasCompletedFullExpedition,journalFindings,loadExpeditionJournal,loadHearth,loadJournal,saveHearth } from '../save/storage';
import { QUEST_VOICES,npcRemark } from '../core/npcVoices';
import { INSCRIPTIONS,JOURNAL_ENTRIES } from '../core/worldLore';
import { RelicExhibit } from './RelicExhibit';
import { InscriptionText,Sigil,WorldJournal } from './WorldUi';
import { BARGAINS } from '../core/bargains';
import { RELIC_BY_ID,relicSlots } from '../core/relics';
import { greedPrice } from '../core/economy';
import { questGoalText,questKind } from '../core/quests';
import { searchBestiary } from './bestiaryCodex';
import { HearthHonours } from './HearthHonours';
import { ArchivePanel } from './ArchivePanel';
import { ConclusionLab } from './ConclusionLab';
import { CompendiumPanel, EndingsPanel, FieldcraftPanel } from './journalPanels';
import { ORIGIN_BY_ID,ORIGINS,originsOpen,type OriginId } from '../core/origins';
import type { RunRecord } from '../core/runRecord';
import { foeKnowledge,loadProfile } from '../save/profile';
import { hasFinishedRun,omenOpen,OMEN_OPENS,openedBy } from '../save/settle';
import { cloakTint } from '../save/storage';
import React,{ useEffect,useMemo,useRef,useState } from 'react';
import { SETTLE_MS } from './LastingChoice';
import { UiIcon } from './UiIcon';
import { ItemIcon } from './ItemIcon';
import type { GameEngine } from '../core/engine';
import type { ChallengeId,EnemyKind,HeroClass } from '../core/types';
import type { CoopGameState,PlayerCommand } from '../core/coopTypes';
import {
ALCHEMY_RECIPES,
ASCENSION_DEFS,
CHALLENGE_DEFS,
challengeConflict,
createItemFromTemplate,
ENEMY_TEMPLATES,HERO_CLASS_DEFS,
ITEM_TEMPLATES,REGION_META,
SHRINE_META
} from '../core/content';
import {
ACHIEVEMENTS,
getDailyDateKey,
loadCollectedLore,
loadDailyScores,
loadUnlockedAscension,
loadClassWins,
loadCodex,
loadLifetimeStats,
CLOAKS,
} from '../save/storage';
import {
helpRows,
type KeyBindings,
} from './keymap';
import { canPinTalent, canTake, DECOY_THROW, finishedPath, CLASS_PATHS, keystonesFor, maxRankOf, pathFollowUp, WALLBREAKER_VARIANTS } from '../core/talentPaths';
import { EXPEDITION_UPGRADES, type ExpeditionUpgrade } from '../core/actions/progression';


export { ShopModal } from './MerchantModal';

const CLASS_ICON = { warrior: 'clsWarrior', mage: 'clsMage', rogue: 'clsRogue', huntress: 'clsHuntress', duelist: 'clsDuelist', cleric: 'clsCleric' } as const;
const classIcon = (id: HeroClass) => CLASS_ICON[id];

export const AlchemyModal: React.FC<{
  engine: GameEngine;
  onCoopCommand?: (cmd: PlayerCommand) => void;
  onClose: () => void;
  onRefresh: () => void;
}> = ({ engine, onCoopCommand, onClose, onRefresh }) => {
  // one of each thing the recipes name, only to draw it
  const drawn = useMemo(() => new Map([...new Set(ALCHEMY_RECIPES.flatMap((r) => [r.resultTemplateId, ...r.ingredients]))]
    .map((tpl) => [tpl, createItemFromTemplate(tpl, `pot:${tpl}`, { identified: true })])), []);
  const art = (tpl: string, size: number) => {
    const item = drawn.get(tpl);
    // its own colour, never the one this run disguises it in: beside its name, that would give an unknown potion away
    return item && <ItemIcon item={item} displayColor={item.color} size={size} />;
  };
  const countOf = (tpl: string) =>
    engine.state.hero.inventory
      .filter((i) => i.templateId === tpl)
      .reduce((sum, i) => sum + i.quantity, 0);

  return (
    <div className="spd-modal-backdrop" onClick={onClose}>
      <div className="spd-modal" onClick={(e) => e.stopPropagation()}>
        <div className="spd-modal-head">
          <h3><UiIcon name="potion" size={20} /> Alchemy Pot</h3>
          <button className="spd-btn" onClick={onClose}><UiIcon name="close" size={14} /> Close</button>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {ALCHEMY_RECIPES.map((r) => {
            const reqCounts: Record<string, number> = {};
            r.ingredients.forEach((id) => (reqCounts[id] = (reqCounts[id] ?? 0) + 1));
            const canBrew = Object.entries(reqCounts).every(([tpl, need]) => countOf(tpl) >= need);
            return (
              <div key={r.id} className="spd-inspect-box spd-recipe" data-testid="recipe">
                <span className="spd-recipe-art">{art(r.resultTemplateId, 44)}{r.resultQty > 1 && <small>×{r.resultQty}</small>}</span>
                <div className="spd-recipe-text">
                  <strong>{r.name}</strong>
                  <div className="spd-hint-line">{r.description}</div>
                  <ul className="spd-recipe-needs" aria-label="Needs">
                    {Object.entries(reqCounts).map(([tpl, need]) => (
                      <li key={tpl} className={countOf(tpl) >= need ? 'is-held' : ''}>
                        {art(tpl, 24)}<span>{ITEM_TEMPLATES[tpl]?.name ?? tpl} {countOf(tpl)}/{need}</span>
                      </li>
                    ))}
                  </ul>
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

export const ShrineModal: React.FC<{
  engine: GameEngine;
  shrine: import('../core/types').ShrineData;
  onClose: () => void;
  onRefresh: () => void;
  /** Co-op: send the trade to the host instead of applying it to the local mirror. */
  onCoopAccept?: (shrineId: string, grand: boolean) => void;
}> = ({ engine, shrine, onClose, onRefresh, onCoopAccept }) => {
  const meta = SHRINE_META[shrine.kind];
  const hero = engine.state.hero;
  const hpCost = Math.max(4, Math.round(hero.maxHp * 0.25));
  const canAfford =
    shrine.kind === 'blood'
      ? hero.hp > hpCost
      : shrine.kind === 'greed'
        ? hero.gold >= greedPrice(engine.getFloor().depth)
        : shrine.kind === 'omen'
          ? (hero.torchFuel ?? 0) >= 90
          : shrine.kind === 'mirror'
            ? !hero.mirrorUsed && Object.values(hero.talents).some((r) => r > 0)
            : true;
  // why the button is off, where the offering doesn't say it
  const refused = canAfford ? null
    : shrine.kind === 'omen' ? `Need ${90 - Math.floor(hero.torchFuel ?? 0)} more oil`
      : shrine.kind === 'mirror' ? (hero.mirrorUsed ? 'Already used' : 'No talents to undo')
        : 'Cannot Afford Offering';
  // a match keeps the old drink (actions/shrines.ts)
  const reward = shrine.kind === 'spring' && engine.getFloor().plainSenses ? 'Heals everyone within 3 tiles (40% HP) and washes off poison' : meta.rewardLabel;
  const small = greedPrice(engine.getFloor().depth);
  const grand = greedPrice(engine.getFloor().depth, true);
  const accept = (big: boolean) => {
    if (onCoopAccept) onCoopAccept(shrine.id, big);
    else engine.activateShrine(shrine.id, big);
    onRefresh();
    onClose();
  };

  return (
    <div className="spd-modal-backdrop" onClick={onClose}>
      <div className="spd-modal spd-overlay-end" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 420 }}>
        <div className="spd-modal-head" style={{ width: '100%' }}>
          <h3 style={{ margin: 0, color: meta.color }}>{meta.icon} {meta.name}</h3>
          <button className="spd-btn" onClick={onClose}><UiIcon name="close" size={14} /> Close</button>
        </div>
        <p style={{ margin: 0, fontSize: 'var(--spd-fs-lg)', color: 'var(--bone)' }}>{meta.desc}</p>
        <div className="spd-inspect-box" style={{ width: '100%', textAlign: 'left', borderColor: meta.color }}>
          <div style={{ fontSize: 'var(--spd-fs-lg)', marginBottom: 4 }}>
            <strong style={{ color: 'var(--blood-hi)' }}>Offering:</strong> {shrine.kind === 'blood' ? `${hpCost} HP (25% Max HP)` : shrine.kind === 'greed' ? `${small}g (you carry ${hero.gold}g)` : meta.costLabel}
          </div>
          <div style={{ fontSize: 'var(--spd-fs-lg)' }}>
            <strong style={{ color: 'var(--venom-hi)' }}>Blessing / Outcome:</strong> {reward}
          </div>
          {shrine.kind === 'greed' && <div className="spd-hint-line">A grand offering ({grand}g) buys a guardian's hoard instead: identified weapon or armor, Epic or better. The altar answers once.</div>}
        </div>
        <div className="spd-action-row" style={{ marginTop: 6 }}>
          <button
            className="spd-btn spd-btn-accent"
            disabled={!canAfford}
            onClick={() => accept(false)}
          >
            {canAfford ? `${meta.icon} ${shrine.kind === 'greed' ? `Offer ${small}g` : 'Accept Trade'}` : shrine.kind === 'greed' ? `Need ${small - hero.gold}g more` : refused}
          </button>
          {shrine.kind === 'greed' && (
            <button className="spd-btn" disabled={hero.gold < grand} title="Identified weapon or armor, Epic or better" onClick={() => accept(true)}>
              {hero.gold < grand ? `Grand offering: ${grand}g` : `Grand offering · ${grand}g`}
            </button>
          )}
          <button className="spd-btn" onClick={onClose}>Leave Shrine</button>
        </div>
      </div>
    </div>
  );
};

/** Asked before a forge station is worked or a campfire trader paid: what goes, what comes. */
export const StationModal: React.FC<{
  offer: StationOffer | null;
  onUse: () => void;
  onPast: () => void;
  onClose: () => void;
}> = ({ offer, onUse, onPast, onClose }) => {
  if (!offer) return null;
  return (
    <div className="spd-modal-backdrop" onClick={onClose} data-testid="station-prompt">
      <div className="spd-modal spd-overlay-end" role="alertdialog" aria-modal="true" aria-labelledby="spd-station-title" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 440 }}>
        <h3 id="spd-station-title" style={{ margin: 0 }}>{offer.title}</h3>
        <div className="spd-inspect-box" style={{ width: '100%', textAlign: 'left', fontSize: 'var(--spd-fs-lg)', color: 'var(--bone)' }}>
          <div><strong style={{ color: 'var(--blood-hi)' }}>Takes:</strong> {offer.takes}</div>
          <div style={{ marginTop: 4 }}><strong style={{ color: 'var(--venom-hi)' }}>Gives:</strong> {offer.gives}</div>
        </div>
        <div className="spd-action-row" style={{ marginTop: 6 }}>
          <button className="spd-btn" autoFocus onClick={onClose}>Leave it</button>
          <button className="spd-btn" onClick={() => { onPast(); onClose(); }}>Step past</button>
          <button className="spd-btn spd-btn-accent" disabled={!!offer.short} title={offer.short} onClick={() => { onUse(); onClose(); }}>
            {offer.short ?? offer.action}
          </button>
        </div>
      </div>
    </div>
  );
};

/** Bargain prompt for an optional risk-and-reward room: see the whole deal before breaking the seal. */
export const ChallengeModal: React.FC<{
  engine: GameEngine;
  challengeId: string;
  onClose: () => void;
  onRefresh: () => void;
}> = ({ engine, challengeId, onClose, onRefresh }) => {
  const bargain = engine.getChallengeBargain(challengeId);
  if (!bargain) return null;
  const hero = engine.state.hero;
  const { champion, rewardItem } = bargain;
  const worn = rewardItem ? (rewardItem.category === 'weapon' ? hero.equipment.weapon : hero.equipment.armor) : undefined;
  const statLine = (it: import('../core/types').Item) =>
    it.category === 'weapon'
      ? `${it.minDmg ?? 0}-${it.maxDmg ?? 0} dmg, tier ${it.tier ?? 1}, +${it.level}`
      : `${it.minDr ?? 0}-${it.maxDr ?? 0} armor, tier ${it.tier ?? 1}, +${it.level}`;

  return (
    <div className="spd-modal-backdrop" onClick={onClose}>
      <div className="spd-modal spd-overlay-end" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 440 }}>
        <div className="spd-modal-head" style={{ width: '100%' }}>
          <h3 style={{ margin: 0, color: bargain.color }}>
            {bargain.icon} {bargain.name} <span style={{ fontSize: 'var(--spd-fs-md)', color: 'var(--bone-2)' }}>(optional)</span>
          </h3>
          <button className="spd-btn" onClick={onClose}><UiIcon name="close" size={14} /> Close</button>
        </div>
        <p style={{ margin: 0, fontSize: 'var(--spd-fs-lg)', color: 'var(--bone)' }}>{bargain.desc}</p>
        <div className="spd-inspect-box" style={{ width: '100%', textAlign: 'left', borderColor: 'var(--blood-hi)' }}>
          <div style={{ fontSize: 'var(--spd-fs-lg)', marginBottom: 4 }}>
            <strong style={{ color: 'var(--blood-hi)' }}>Risk:</strong> {bargain.risk}
          </div>
          {champion && (
            <div style={{ fontSize: 'var(--spd-fs-lg)', color: 'var(--bone)' }}>
              <div>
                <UiIcon name="sword" size={14} /> <strong>{champion.name}</strong>: {champion.hp} HP, hits for {champion.minDmg}-{champion.maxDmg}
              </div>
              <div><UiIcon name="spark" size={14} /> {champion.tell}</div>
              <div style={{ color: hero.hp < champion.hp ? 'var(--blood-hi)' : 'var(--venom-hi)' }}>
                <UiIcon name="heart" size={14} /> You: {hero.hp}/{hero.maxHp} HP
              </div>
            </div>
          )}
        </div>
        <div className="spd-inspect-box" style={{ width: '100%', textAlign: 'left', borderColor: '#22c55e' }}>
          <div style={{ fontSize: 'var(--spd-fs-lg)', marginBottom: 4 }}>
            <strong style={{ color: 'var(--venom-hi)' }}>Reward:</strong> {bargain.reward}
          </div>
          {rewardItem && (
            <div style={{ fontSize: 'var(--spd-fs-lg)', color: 'var(--bone)' }}>
              <div>
                <UiIcon name="crown" size={14} /> <strong>{engine.getDisplayName(rewardItem)}</strong>: {statLine(rewardItem)}
              </div>
              <div style={{ color: 'var(--bone-2)' }}>
                Now wearing: {worn ? `${engine.getDisplayName(worn)} (${statLine(worn)})` : 'nothing'}
              </div>
            </div>
          )}
        </div>
        <div className="spd-action-row" style={{ marginTop: 6 }}>
          <button
            className="spd-btn spd-btn-accent"
            autoFocus
            onClick={() => {
              engine.acceptChallenge(challengeId);
              onRefresh();
              onClose();
            }}
          >
            {bargain.icon} Break the Seal
          </button>
          <button className="spd-btn" onClick={onClose}>Not now</button>
        </div>
      </div>
    </div>
  );
};

export const HeroStatsModal: React.FC<{
  engine: GameEngine;
  advancedProgression?: boolean;
  expeditionAvailable?: boolean;
  onCoopCommand?: (cmd: PlayerCommand) => void;
  onClose: () => void;
  onRefresh: () => void;
}> = ({ engine, advancedProgression, expeditionAvailable, onCoopCommand, onClose, onRefresh }) => {
  const h = engine.state.hero;
  const advanced = advancedProgression ?? engine.advancedProgression();
  const chooseUpgrade = (choice: ExpeditionUpgrade) => {
    if (onCoopCommand) onCoopCommand({ type: 'choose_expedition_upgrade', choice });
    else if (engine.chooseExpeditionUpgrade(choice)) onRefresh();
  };
  const pin = (id: string) => {
    const talentId = h.pinnedTalent === id ? undefined : id;
    if (onCoopCommand) onCoopCommand({ type: 'pin_talent', talentId });
    else if (engine.pinTalent(talentId)) onRefresh();
  };
  const action = h.heroClass === 'cleric' ? 'self-cast of Shield of Light' : 'Brace';
  const [askPath, setAskPath] = useState<string | null>(null);
  const askedAt = useRef(0);
  const def = HERO_CLASS_DEFS[h.heroClass];
  const activeSub = def.subclasses.find((s) => s.id === h.subclass);

  return (
    <div className="spd-modal-backdrop" onClick={onClose}>
      <div className="spd-modal tw-sheet" role="dialog" aria-label="Character sheet" onClick={(e) => e.stopPropagation()}>
        <div className="spd-modal-head">
          <h3><UiIcon name={classIcon(h.heroClass)} size={22} /> {activeSub ? activeSub.name : def.name}, level {h.level}</h3>
          <button className="spd-btn" onClick={onClose}><UiIcon name="close" size={14} /> Close</button>
        </div>
        <dl className="tw-statgrid">
          {([
            ['heart', 'Health', `${h.hp}/${h.maxHp}`],
            ['shield', 'Shield', `${h.shield}/${h.maxShield}`],
            ['strength', 'Strength', h.strength],
            ['target', 'Accuracy', h.attackSkill],
            ['move', 'Evasion', h.defenseSkill],
            ['skull', 'Kills', h.kills],
          ] as const).map(([icon, label, value]) => (
            <div key={label}><UiIcon name={icon} size={18} /><dt>{label}</dt><dd>{value}</dd></div>
          ))}
        </dl>

        {(expeditionAvailable || h.expeditionUpgrade) && (
          <section className="spd-path-card" aria-label="Expedition upgrade">
            <h4>Expedition upgrade</h4>
            {h.expeditionUpgrade
              ? <p>{EXPEDITION_UPGRADES[h.expeditionUpgrade.choice].name} · {h.expeditionUpgrade.used ? 'Used' : `Ready for your next ${action}`}</p>
              : <div className="tw-two">
                {(Object.keys(EXPEDITION_UPGRADES) as ExpeditionUpgrade[]).map((choice) => (
                  <button key={choice} type="button" className="spd-btn" onClick={() => chooseUpgrade(choice)}>
                    {EXPEDITION_UPGRADES[choice].name}
                    <small className="spd-hint-line">After your next {action}. {EXPEDITION_UPGRADES[choice].detail}</small>
                  </button>
                ))}
              </div>}
          </section>
        )}

        {/* Subclass Selection (unlocked at Level 3+) */}
        <h4>Subclass <small>{h.subclass !== 'none' ? activeSub?.name : h.level >= 3 ? 'Choose one; it is for the whole run' : 'You choose at level 3'}</small></h4>
        <div className="tw-two">
          {def.subclasses.map((sub) => (
            <div key={sub.id} className={`spd-inspect-box ${h.subclass === sub.id ? 'tw-chosen' : ''}`}>
              <strong>{sub.name}</strong>
              <div className="spd-hint-line">{sub.desc}</div>
              {h.subclass === 'none' && h.level >= 3 && (
                <button
                  className={`spd-btn ${askPath === sub.id ? 'spd-btn-accent' : ''}`}
                  data-path={sub.id}
                  onClick={() => {
                    if (askPath !== sub.id) {
                      setAskPath(sub.id);
                      askedAt.current = performance.now();
                      return;
                    }
                    if (performance.now() - askedAt.current < SETTLE_MS) return;
                    if (onCoopCommand) onCoopCommand({ type: 'choose_subclass', subclassId: sub.id });
                    else {
                      engine.chooseSubclass(sub.id);
                      onRefresh();
                    }
                  }}
                >
                  {askPath === sub.id ? `Yes, ${sub.name} for this run` : `Choose ${sub.name}`}
                </button>
              )}
            </div>
          ))}
        </div>

        <h4>Relics <small>{(h.runRelics ?? []).length} of {relicSlots(h)} carried</small></h4>
        {(h.runRelics ?? []).length === 0 ? (
          <p className="spd-hint-line" style={{ margin: '0 0 8px' }}>Each boss you defeat offers a choice of three relics. Each one helps and costs.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 8 }} data-testid="hero-relics">
            {(h.runRelics ?? []).map((rid) => {
              const r = RELIC_BY_ID.get(rid);
              return r ? (
                <div key={rid} className="spd-path-card">
                  <strong>{r.icon} {r.name}</strong>
                  <div className="spd-hint-line"><b className="spd-cmp-up">▲</b> {r.up}</div>
                  <div className="spd-hint-line"><b className="spd-cmp-down">▼</b> {r.down}</div>
                </div>
              ) : null;
            })}
          </div>
        )}

        {h.bargain && (
          <>
            <h4>Bargain <small>{h.bargain.deep ? 'for good' : 'until the Lender comes back'}</small></h4>
            <div className="spd-path-card" style={{ marginBottom: 8 }} data-testid="hero-bargain">
              <strong>{BARGAINS[h.bargain.id].icon} {BARGAINS[h.bargain.id].name}</strong>
              <div className="spd-hint-line"><b className="spd-cmp-up">▲</b> {h.bargain.deep ? BARGAINS[h.bargain.id].deepUp : BARGAINS[h.bargain.id].up}</div>
              <div className="spd-hint-line"><b className="spd-cmp-down">▼</b> {h.bargain.deep ? BARGAINS[h.bargain.id].deepDown : BARGAINS[h.bargain.id].down}</div>
            </div>
          </>
        )}

        <h4>Talent paths <small>{h.talentPoints > 0 ? `${h.talentPoints} point${h.talentPoints === 1 ? '' : 's'} to spend` : 'A point comes with each level'}</small></h4>
        <p className="spd-hint-line" style={{ margin: '0 0 8px' }}>
          Each path opens tier by tier: one rank in a tier unlocks the next. You can finish only one path: its last tier closes the last tier of the others. Keystones come at levels 6, 12, and 18: pick one of two.
        </p>
        {(() => {
          const learn = (tid: string) => {
            if (onCoopCommand) onCoopCommand({ type: 'spend_talent', talentId: tid });
            else {
              engine.spendTalentPoint(tid);
              onRefresh();
            }
          };
          const row = (tid: string, name: string, desc: string, tierLabel: string, lockNote: string) => {
            const rank = h.talents[tid] ?? 0;
            const max = maxRankOf(tid);
            const open = canTake(h, tid);
            const owned = rank > 0;
            return (
              <div
                key={tid}
                className={`spd-path-node${owned ? ' is-owned' : ''}${!open && !owned ? ' is-locked' : ''}`}
              >
                <div style={{ minWidth: 0 }}>
                  <strong>
                    <span className="spd-path-tier">{tierLabel}</span> {name} {max > 1 ? `${rank}/${max}` : owned ? '· learned' : ''}
                  </strong>
                  <div className="spd-hint-line">{desc}</div>
                  {advanced && tid === 'war_wallbreaker' && (
                    <div className="spd-hint-line">
                      {h.subclass === 'berserker' || h.subclass === 'gladiator'
                        ? WALLBREAKER_VARIANTS[h.subclass]
                        : Object.values(WALLBREAKER_VARIANTS).join(' ')}
                    </div>
                  )}
                  {!open && !owned && lockNote && <div className="spd-hint-line spd-path-lock"><UiIcon name="lock" size={12} /> {lockNote}</div>}
                </div>
                <div>
                  {rank < max && open && h.talentPoints > 0 && (
                    <button className="spd-btn spd-btn-accent" aria-label={`Learn ${name}`} onClick={() => learn(tid)}>
                      Learn
                    </button>
                  )}
                  {advanced && canPinTalent(h, tid) && (
                    <button type="button" className="spd-btn" aria-label={`${h.pinnedTalent === tid ? 'Unpin' : 'Pin'} ${name}`}
                      aria-pressed={h.pinnedTalent === tid} title="Show this talent in your next ordinary draft" onClick={() => pin(tid)}>
                      {h.pinnedTalent === tid ? 'Pinned' : 'Pin'}
                    </button>
                  )}
                </div>
              </div>
            );
          };
          const paths = CLASS_PATHS[h.heroClass] ?? [];
          const done = finishedPath(h);
          return (
            <div className="tw-paths">
              {paths.map((p) => {
                const t1 = def.talents.find((t) => t.id === p.tiers[0]);
                return (
                  <div key={p.id} className="spd-path-card">
                    <div className="spd-path-head">
                      <strong>{p.name}</strong> <span className="spd-hint-line">{p.blurb}</span>
                    </div>
                    {row(p.tiers[0], t1?.name ?? p.tiers[0], t1?.desc ?? '', 'I', '')}
                    {row(p.tiers[1].id, p.tiers[1].name, p.tiers[1].desc, 'II', `Needs a rank of ${t1?.name ?? 'tier I'}`)}
                    {row(p.tiers[2].id, p.tiers[2].name, p.tiers[2].desc, 'III', h.talents[DECOY_THROW.id] ? 'Closed: you learned Decoy Throw' : done && done.id !== p.id ? `Closed: you finished ${done.name}` : `Needs ${p.tiers[1].name}`)}
                  </div>
                );
              })}
              {advanced && h.heroClass === 'rogue' && (
                <div className="spd-path-card">
                  <div className="spd-path-head"><strong>Cross-path capstone</strong> <span className="spd-hint-line">Closes the other capstones.</span></div>
                  {row(DECOY_THROW.id, DECOY_THROW.name, DECOY_THROW.desc, '★', done ? `Closed: you finished ${done.name}` : 'Needs Gloomwalker II and Knifework II')}
                </div>
              )}
              {([6, 12, 18] as const).map((lvl) => (
                <div key={lvl} className="spd-path-card spd-path-keystones">
                  <div className="spd-path-head">
                    <strong>Keystone · level {lvl}</strong> <span className="spd-hint-line">Choose one; the other closes.</span>
                  </div>
                  {keystonesFor(h.heroClass, lvl).map((k) =>
                    row(k.id, k.name, k.desc, '★', h.level < lvl ? `Reach level ${lvl}` : 'You chose the other keystone')
                  )}
                </div>
              ))}
            </div>
          );
        })()}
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
  // who they are and what they make of you (npcVoices.ts); `knows` reads this player's own journal
  const voice = QUEST_VOICES[npc.npcName];
  const hero = engine.state.hero;
  const remarkCtx = {
    torchFuel: hero.torchFuel ?? 450,
    hpRatio: hero.hp / Math.max(1, hero.maxHp),
    bossDown: Object.values(engine.state.floors).some((f) => f && f.bossDefeated && f.region === engine.getFloor().region),
  };
  const found = journalFindings();
  const knows = voice?.knows.find((k) => found.has(k.entry));

  return (
    <div className="spd-modal-backdrop" onClick={onClose}>
      <div className="spd-modal" onClick={(e) => e.stopPropagation()}>
        <div className="spd-modal-head">
          <h3><UiIcon name="chat" size={20} /> {npc.npcName}</h3>
          <button className="spd-btn" onClick={onClose}><UiIcon name="close" size={14} /> Close</button>
        </div>
        {voice && (
          <div className="spd-npc-voice" data-testid="npc-voice">
            <Sigil id={voice.sigil} size={20} />
            <span className="spd-npc-epithet">{voice.epithet}</span>
            <p className="spd-npc-remark">"{npcRemark(voice, remarkCtx)}"</p>
            {knows && <p className="spd-npc-knows">"{knows.line}"</p>}
            {npc.rewardClaimed && <p className="spd-npc-secret">{voice.secret}</p>}
          </div>
        )}
        {!npc.accepted ? (
          <div>
            <p style={{ fontSize: 'var(--spd-fs-lg)', color: '#e2e8f0' }}>
              "{npc.prompt || 'A foul creature stalks this floor... please slay it and I will reward you.'}"
            </p>
            <p className="spd-hint-line" style={{ fontSize: 'var(--spd-fs-lg)' }}>Goal: {questGoalText(npc)}</p>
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
          <div style={{ fontSize: 'var(--spd-fs-lg)', color: '#cbd5e1' }}>
            <p>"Not yet? {questGoalText(npc)}"</p>
            {questKind(npc) === 'flawless' && (
              <p className="spd-hint-line">{npc.flawlessBroken ? 'The flawless prize is lost: slaying it still earns one reward.' : 'Untouched so far: both prizes are still on offer.'}</p>
            )}
          </div>
        ) : (
          <div>
            <p style={{ fontSize: 'var(--spd-fs-lg)', color: 'var(--venom-hi)' }}>
              {questKind(npc) === 'flawless' && !npc.flawlessBroken
                ? '"Not a scratch on you! Both treasures are yours:"'
                : '"Thank you! Please choose one of my treasures:"'}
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
                <strong><UiIcon name="sword" size={14} /> {engine.getDisplayName(npc.rewardWeapon)}</strong>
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
                <strong><UiIcon name="shield" size={14} /> {engine.getDisplayName(npc.rewardArmor)}</strong>
                <span className="spd-hint-line">{npc.rewardArmor.description}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

/**
 * Round 2 Hearth: spend embers on unlocks that only add options (boons, relics, set pieces, alternate kits), and
 * choose whether the picked class starts with its alternate kit. Daily and typed-in seeds keep the base pools.
 */
const HearthPanel: React.FC<{ picked: HeroClass }> = ({ picked }) => {
  const [save, setSave] = useState<HearthSave>(() => loadHearth());
  const [open, setOpen] = useState(false);
  const update = (next: HearthSave) => {
    saveHearth(next);
    setSave(next);
  };
  const kitOwned = save.unlocked.includes(`kit_${picked}`);
  const kitOn = Boolean(save.altKits?.includes(picked));
  return (
    <section className="tw-hearth" data-testid="hearth-panel">
      <div className="tw-hearth-head">
        <h4><UiIcon name="torch" size={18} /> The Hearth</h4>
        <b>{save.embers} embers</b>
        <button className="spd-btn" aria-expanded={open} onClick={() => setOpen((o) => !o)} data-testid="hearth-toggle">
          {open ? 'Close' : 'Unlocks and trophies'}
        </button>
      </div>
      <p className="spd-hint-line">Runs earn embers. Unlocks add new things to find; they never make the hero stronger. Daily runs and typed-in seeds don't use them.</p>
      {kitOwned && (
        <label className="tw-hearth-kit">
          <input
            type="checkbox"
            checked={kitOn}
            onChange={() =>
              update({ ...save, altKits: kitOn ? (save.altKits ?? []).filter((c) => c !== picked) : [...(save.altKits ?? []), picked] })
            }
          />
          <span>Alternate kit: {UNLOCK_BY_ID.get(`kit_${picked}`)?.desc.replace(/^Start with /, '')}</span>
        </label>
      )}
      {open && (
        <ul className="tw-unlocks">
          {HEARTH_UNLOCKS.map((u) => {
            const owned = save.unlocked.includes(u.id);
            const short = u.cost - save.embers;
            return (
              <li key={u.id} className={owned ? 'owned' : ''}>
                <span><strong>{u.name}</strong><small>{u.desc}</small></span>
                {owned ? <em><UiIcon name="check" size={14} /> Unlocked</em> : (
                  <button className="spd-btn" data-unlock={u.id} disabled={!canBuy(save, u.id)} onClick={() => update(buyUnlock(save, u.id))}>
                    {short > 0 ? `${short} embers short` : `Unlock, ${u.cost}`}
                  </button>
                )}
              </li>
              );
          })}
          {(() => {
            const nextCharter = ABYSSAL_CHARTERS[(save.charterCount ?? 0) % ABYSSAL_CHARTERS.length];
            const short = CHARTER_COST - save.embers;
            return (
              <li data-testid="hearth-charter-sink">
                <span>
                  <strong>{nextCharter.icon} Seal {nextCharter.name}</strong>
                  <small>{nextCharter.lore} ({save.charterCount ?? 0} sealed)</small>
                </span>
                <button className="spd-btn" data-unlock="buy_charter" disabled={!canBuyCharter(save)} onClick={() => update(buyCharter(save, nextCharter.id))}>
                  {short > 0 ? `${short} embers short` : `Seal, ${CHARTER_COST}`}
                </button>
              </li>
            );
          })()}
        </ul>
      )}
      {open && <HearthHonours save={save} />}
    </section>
  );
};

/** " · 2 scrap, 1 dust" for a salvage button; empty when the item gives neither. */
/** A practice fight or scenario; empty for a real run. */
export interface RunTrial {
  /** #57: potions and scrolls hide their names until used. */
  mysteryConsumables?: boolean;
  /** Set when a run code or a record is played again; otherwise the player's setting decides. */
  knowsGenre?: boolean;
  /** The same, for the rooms its floors held back. */
  recentRooms?: string[];
  practice?: number;
  scenario?: 'one_ember';
  /** Another way to set out (core/origins.ts). */
  origin?: OriginId;
  /** Aids for a gentler run (core/aids.ts). */
  aids?: AidId[];
  /** Start directly in Endless Abyssal Descent at Floor 26 with a Lv 20 draft. */
  abyssalStart?: boolean;
}

export const HeroSelectModal: React.FC<{
  current: HeroClass;
  challenges?: ChallengeId[];
  difficulty?: 'normal' | 'hard';
  ascensionLevel?: number;
  maxDepth?: number;
  achievements?: string[];
  origin?: OriginId;
  aids?: AidId[];
  /** The hero's cloak: looks only, changed at once. */
  cloak?: { id: string; onPick: (id: string) => void };
  onSelect: (
    cls: HeroClass,
    challenges: ChallengeId[],
    difficulty?: 'normal' | 'hard',
    ascensionLevel?: number,
    maxDepth?: number,
    heroic?: boolean,
    bossRush?: boolean,
    seed?: string,
    trial?: RunTrial
  ) => void;
  onStartDaily?: (cls: HeroClass) => void;
  /** Content expansion §11: this week's shared, verified expedition. */
  onStartWeekly?: (cls: HeroClass) => void;
  /** A run somebody else set up, from its code. */
  onStartCode?: (setup: RunSetup, cls: HeroClass) => void;
  /** Co-op: only switch class (the run's settings belong to the room). */
  classOnly?: boolean;
  onClose: () => void;
}> = ({
  current,
  challenges = [],
  difficulty = 'normal',
  ascensionLevel = 0,
  maxDepth = 25,
  achievements = [],
  origin,
  aids = [],
  cloak,
  onSelect,
  onStartDaily,
  onStartWeekly,
  onStartCode,
  classOnly = false,
  onClose,
}) => {
  const [picked, setPicked] = useState<HeroClass>(current);
  const [selectedChallenges, setSelectedChallenges] = useState<ChallengeId[]>(challenges);
  const [selectedDiff, setSelectedDiff] = useState<'normal' | 'hard'>(difficulty);
  const [selectedAsc, setSelectedAsc] = useState<number>(ascensionLevel);
  const [selectedDepth, setSelectedDepth] = useState<number>(runDepth(maxDepth));
  // Heroic variants (#2585 item 12): a class's win badge unlocks its harder version
  const classWins = loadClassWins();
  const [heroicOn, setHeroicOn] = useState(false);
  const [rushOn, setRushOn] = useState(false);
  const [abyssalStart, setAbyssalStart] = useState(false);
  const [mysteryOn, setMysteryOn] = useState(false);
  const [aidsOn, setAidsOn] = useState<AidId[]>(aids);
  const [trial, setTrial] = useState<RunTrial>({});
  const trialOn = trial.practice !== undefined || Boolean(trial.scenario);
  const deepestReached = loadExpeditionJournal().deepestReached;
  const practiceNow = bossPractice(trial.practice);
  const [seedText, setSeedText] = useState('');
  const [codeText, setCodeText] = useState('');
  const code = codeText.trim() ? readRunCode(codeText) : null;
  const coded = code?.ok ? code.setup : null;
  const week = weeklyTheme(isoWeekKey(new Date()));
  const maxUnlockedAsc = loadUnlockedAscension();
  const expeditionDone = hasCompletedFullExpedition();
  const abyssalOpen = expeditionDone || unlockedModes(loadHearth()).includes('abyssal_start');
  const dailyDate = getDailyDateKey();
  const dailyScores = loadDailyScores(dailyDate);
  const known = useMemo(() => openedBy(), []);
  // before a first run is over the window keeps to hero, length and difficulty
  const seasoned = hasFinishedRun(known);
  const openOrigins = originsOpen(known);
  const [originId, setOriginId] = useState<OriginId | undefined>(origin && openOrigins.includes(origin) ? origin : undefined);
  const seeded = Boolean(normalizeSeed(seedText));
  const originNow = seeded || trialOn || rushOn || selectedChallenges.includes('iron_expedition') ? undefined : originId;

  const toggleChallenge = (id: ChallengeId) => {
    setSelectedChallenges((prev) => (prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]));
  };

  const bonusPct = Math.round(
    selectedChallenges.reduce((s, cid) => s + (CHALLENGE_DEFS.find((c) => c.id === cid)?.scoreBonus ?? 0), 0) * 100
  );
  const ascDef = ASCENSION_DEFS[Math.max(0, Math.min(5, selectedAsc))];

  const pickedDef = HERO_CLASS_DEFS[picked];
  const pickedWon = classWins.includes(picked);
  const heroicNow = heroicOn && pickedWon;
  const start = () => {
    if (coded && onStartCode) {
      onStartCode(coded, picked);
      onClose();
      return;
    }
    if (trialOn) onSelect(trial.scenario ? ONE_EMBER.heroClass : picked, [], selectedDiff, 0, 25, false, false, normalizeSeed(seedText) || undefined, trial);
    else onSelect(picked, selectedChallenges, selectedDiff, selectedAsc, rushOn ? 25 : abyssalStart ? 999 : selectedDepth, heroicNow, rushOn, normalizeSeed(seedText) || undefined, { ...(mysteryOn ? { mysteryConsumables: true } : {}), ...(abyssalStart ? { abyssalStart: true } : {}), origin: originNow, ...(aidsOn.length ? { aids: aidsOn } : {}) });
    onClose();
  };
  const summary = coded ? `${setupLine({ ...coded, heroClass: undefined })} · seed ${coded.seed}` : trialOn ? (practiceNow ? `Practice · ${practiceBossName(practiceNow)}` : ONE_EMBER.title) : [
    rushOn ? 'Boss Rush' : abyssalStart ? 'Abyssal Descent (Floor 26+)' : selectedDepth === 5 ? 'Quick run' : selectedDepth === 10 ? 'Short run' : selectedDepth === 15 ? 'Medium run' : 'Full descent',
    `${selectedDiff === 'hard' ? 'Hard' : 'Normal'}${selectedAsc > 0 ? ` A${selectedAsc}` : ''}`,
    heroicNow ? 'Heroic' : '',
    originNow ? ORIGIN_BY_ID.get(originNow)!.name : '',
    mysteryOn ? 'Unlabelled' : '',
    ...AIDS.filter((a) => aidsOn.includes(a.id)).map((a) => a.name),
    bonusPct > 0 ? `+${bonusPct}% score` : '',
    normalizeSeed(seedText) ? `seed ${normalizeSeed(seedText)}` : '',
  ].filter(Boolean).join(' · ');

  return (
    <div className="spd-modal-backdrop" onClick={onClose}>
      <div className="spd-modal spd-hero-select" role="dialog" aria-label="Choose your hero" onClick={(e) => e.stopPropagation()}>
        <div className="spd-modal-head">
          <h3>{classOnly ? 'Switch hero' : 'New run'}</h3>
          <button className="spd-btn" onClick={onClose}><UiIcon name="close" size={14} /> Close</button>
        </div>

        <div className="spd-hs-body">
          {/* 1. Class: a tap selects (it used to start the run at once, before the options below could be set) */}
          <div className="spd-hs-step">Hero</div>
          <div className="spd-hs-classes" role="radiogroup" aria-label="Hero class">
            {(Object.keys(HERO_CLASS_DEFS) as HeroClass[]).map((id) => {
              const c = HERO_CLASS_DEFS[id];
              const won = classWins.includes(id);
              const heroicWon = classWins.includes(`${id}:heroic`);
              return (
                <button
                  key={id}
                  role="radio"
                  aria-checked={id === picked}
                  data-testid={`class-${id}`}
                  className={`spd-item-tile ${id === picked ? 'selected' : ''}`}
                  onClick={() => setPicked(id)}
                  onDoubleClick={() => (classOnly ? null : start())}
                >
                  <UiIcon name={classIcon(id)} size={28} />
                  <strong>
                    {heroicOn && won ? `Heroic ${c.name}` : c.name}
                    {won && <small>{heroicWon ? 'Won, and as Heroic' : 'Won'}</small>}
                  </strong>
                  <span className="spd-hint-line">{heroicOn && !won ? 'Win a run with this hero to open Heroic' : c.tagline}</span>
                </button>
              );
            })}
          </div>

          {!classOnly && seasoned && (
            <details className="spd-hs-origin" data-testid="origins">
              <summary>Origin{originNow ? ` · ${ORIGIN_BY_ID.get(originNow)!.name}` : ' · As you are'}</summary>
              <div className="spd-hs-challenges" role="radiogroup" aria-label="Origin">
                <label className="tw-option">
                  <input type="radio" name="origin" checked={!originNow} onChange={() => setOriginId(undefined)} />
                  <span><b>As you are</b><div className="spd-hint-line">Your class's own kit, and nothing owed.</div></span>
                </label>
                {ORIGINS.map((o) => {
                  const open = openOrigins.includes(o.id);
                  return (
                    <label key={o.id} className={`tw-option ${open ? '' : 'is-off'}`}>
                      <input type="radio" name="origin" checked={originNow === o.id} disabled={!open || seeded || trialOn || rushOn || selectedChallenges.includes('iron_expedition')} onChange={() => setOriginId(o.id)} />
                      <span><b>{open ? `${o.icon} ${o.name}` : 'Not yet known'}</b><div className="spd-hint-line">{open ? `${o.gives} ${o.takes}` : o.hint}</div></span>
                    </label>
                  );
                })}
              </div>
              {(seeded || selectedChallenges.includes('iron_expedition')) && <div className="spd-hint-line">{seeded ? 'A chosen seed starts everyone the same way.' : 'The Iron Expedition leaves origins behind.'}</div>}
            </details>
          )}

          {!classOnly && <HearthPanel picked={picked} />}

          {!classOnly && (
            <>
              {/* 2. Run: length (or Boss Rush) and difficulty side by side */}
              <div className="spd-hs-step">The descent</div>
              <div className="spd-hs-run">
                <div className="spd-inspect-box">
                  <strong>Length</strong>
                  <div className="spd-hs-seg">
                    <button className={`spd-btn ${!rushOn && !trialOn && !abyssalStart && selectedDepth === 5 ? 'spd-btn-accent' : ''}`} aria-pressed={!rushOn && !trialOn && !abyssalStart && selectedDepth === 5} onClick={() => { setTrial({}); setRushOn(false); setAbyssalStart(false); setSelectedDepth(5); }}>
                      Quick · 5 floors
                    </button>
                    <button className={`spd-btn ${!rushOn && !trialOn && !abyssalStart && selectedDepth === 10 ? 'spd-btn-accent' : ''}`} aria-pressed={!rushOn && !trialOn && !abyssalStart && selectedDepth === 10} onClick={() => { setTrial({}); setRushOn(false); setAbyssalStart(false); setSelectedDepth(10); }}>
                      Short · 10 floors
                    </button>
                    <button className={`spd-btn ${!rushOn && !trialOn && !abyssalStart && selectedDepth === 15 ? 'spd-btn-accent' : ''}`} aria-pressed={!rushOn && !trialOn && !abyssalStart && selectedDepth === 15} onClick={() => { setTrial({}); setRushOn(false); setAbyssalStart(false); setSelectedDepth(15); }}>
                      Medium · 15 floors
                    </button>
                    <button className={`spd-btn ${!rushOn && !trialOn && !abyssalStart && selectedDepth === 25 ? 'spd-btn-accent' : ''}`} aria-pressed={!rushOn && !trialOn && !abyssalStart && selectedDepth === 25} onClick={() => { setTrial({}); setRushOn(false); setAbyssalStart(false); setSelectedDepth(25); }}>
                      {expeditionDone ? 'Full · 25 floors' : 'Full descent'}
                    </button>
                    <button className={`spd-btn ${rushOn ? 'spd-btn-accent' : ''}`} aria-pressed={rushOn} onClick={() => { setTrial({}); setAbyssalStart(false); setRushOn(true); }}>
                      <UiIcon name="sword" size={14} /> Boss Rush
                    </button>
                    <button
                      className={`spd-btn ${abyssalStart ? 'spd-btn-accent' : ''}`}
                      aria-pressed={abyssalStart}
                      disabled={!abyssalOpen}
                      data-testid="abyssal-start-btn"
                      title={abyssalOpen ? 'Start directly at Floor 26 with a Level 20 draft' : 'Finish a 25-floor expedition or unlock Abyssal Gate Charter at the Hearth'}
                      onClick={() => { setTrial({}); setRushOn(false); setAbyssalStart(true); }}
                    >
                      🌀 Abyssal 26+
                    </button>
                  </div>
                  <div className="spd-hint-line">
                    {rushOn
                      ? (expeditionDone
                        ? 'The five bosses back to back, picking 1 of 3 items before each (~10–15 min).'
                        : 'Consecutive guardians, picking 1 of 3 items before each (~10–15 min).')
                      : abyssalStart
                        ? 'Begin immediately in Abyssal Descent at Floor 26 with a Level 20 kit and 3-choice Relic draft.'
                      : selectedDepth === 5
                        ? 'One region and one boss, ~10–15 min, +50% XP; the Crown waits on Floor 5.'
                      : selectedDepth === 10
                        ? '3 bosses, ~20–30 min, +35% XP; the Crown waits on Floor 10.'
                        : selectedDepth === 15
                          ? '3 regions, a boss every 5th floor, ~35–45 min, +15% XP; the Crown waits on Floor 15.'
                        : expeditionDone
                          ? '5 regions, a boss every 5th floor, ~55–75 min.'
                          : 'Descend into the unknown depths until the expedition reaches its end (~55–75 min).'}
                  </div>
                  {seasoned && <details className="spd-hs-trials" open={trialOn || undefined}>
                    <summary>Practice and scenarios</summary>
                    <div className="spd-hs-seg" role="group" aria-label="Boss practice">
                      {BOSS_PRACTICE.map((p) => {
                        const open = practiceUnlocked(deepestReached, p.stage);
                        const on = trial.practice === p.stage;
                        return (
                          <button key={p.stage} className={`spd-btn spd-btn-sm ${on ? 'spd-btn-accent' : ''}`} aria-pressed={on} disabled={!open} title={open ? undefined : 'Reach this guardian in a run to practise it'} onClick={() => { setRushOn(false); setTrial(on ? {} : { practice: p.stage }); }}>
                            {open ? practiceBossName(p) : 'Not yet met'}
                          </button>
                        );
                      })}
                      <button className={`spd-btn spd-btn-sm ${trial.scenario ? 'spd-btn-accent' : ''}`} aria-pressed={Boolean(trial.scenario)} onClick={() => { setRushOn(false); setTrial(trial.scenario ? {} : { scenario: 'one_ember' }); }}>
                        {ONE_EMBER.icon} {ONE_EMBER.title}
                      </button>
                    </div>
                    <div className="spd-hint-line">
                      {trial.scenario ? `${ONE_EMBER.goal} Sword and leather armor.` : practiceNow ? 'A fixed kit and level for this fight.' : 'Fight a guardian you have met, or play a one-idea challenge.'} Nothing here counts toward your record.
                    </div>
                  </details>}
                </div>
                <div className="spd-inspect-box">
                  <strong>Difficulty</strong>
                  <div className="spd-hs-seg">
                    <button className={`spd-btn ${selectedDiff === 'normal' ? 'spd-btn-accent' : ''}`} aria-pressed={selectedDiff === 'normal'} onClick={() => setSelectedDiff('normal')}>
                      Normal
                    </button>
                    <button className={`spd-btn ${selectedDiff === 'hard' ? 'spd-btn-accent' : ''}`} aria-pressed={selectedDiff === 'hard'} onClick={() => setSelectedDiff('hard')}>
                      Hard
                    </button>
                  </div>
                  <div className="spd-hint-line">{DIFFICULTY_TEXT[selectedDiff]}</div>
                  <div className="spd-hs-seg">
                    {ASCENSION_DEFS.map((a) => {
                      const locked = a.level > maxUnlockedAsc;
                      return (
                        <button
                          key={a.level}
                          disabled={locked}
                          className={`spd-btn spd-btn-sm ${selectedAsc === a.level ? 'spd-btn-accent' : ''}`}
                          onClick={() => setSelectedAsc(a.level)}
                          title={locked ? `Win Ascension ${a.level - 1} to unlock` : a.rule}
                        >
                          {locked && <UiIcon name="lock" size={12} />}{a.level === 0 ? 'Plain' : `A${a.level}`}
                        </button>
                      );
                    })}
                  </div>
                  <div className="spd-hint-line">
                    <strong>{ascDef.name}</strong>: {ascDef.rule} (score ×{ascDef.scoreMult.toFixed(2)})
                  </div>
                </div>
              </div>



              {/* Aids: open to everyone, from the first run on */}
              <details className="spd-hs-more" data-testid="run-aids" open={aidsOn.length > 0 || undefined}>
                <summary>Aids <span className="spd-hint-line">{aidsOn.length ? AIDS.filter((a) => aidsOn.includes(a.id)).map((a) => a.name).join(', ') : 'Make the dungeon gentler'}</span></summary>
                {AIDS.map((a) => (
                  <label key={a.id} className="tw-option">
                    <input type="checkbox" checked={aidsOn.includes(a.id)} onChange={(e) => setAidsOn((now) => (e.target.checked ? [...now, a.id] : now.filter((x) => x !== a.id)))} />
                    <span><b>{a.name}</b><div className="spd-hint-line">{a.desc}</div></span>
                  </label>
                ))}
                <div className="spd-hint-line">Fixed for the whole run. It counts like any other, but opens no Ascension level.</div>
              </details>

              {/* 3. Extras, folded away: heroic, seed, omens, cloak */}
              {seasoned && <details className="spd-hs-more">
                <summary>
                  Extras <span className="spd-hint-line">Heroic, seed, challenges{bonusPct > 0 ? ` · +${bonusPct}% score` : ''}</span>
                </summary>
                <label className="tw-option">
                  <input type="checkbox" checked={heroicOn} disabled={classWins.length === 0} onChange={(e) => setHeroicOn(e.target.checked)} />
                  <span><b>Heroic</b> 3/4 max HP and no starting potions, for ×1.5 score.{' '}
                  {classWins.length === 0 ? 'Win a run to open it, hero by hero.' : 'Only heroes you have won with can go Heroic.'}</span>
                </label>
                <label className="tw-option">
                  <input type="checkbox" checked={mysteryOn} onChange={(e) => setMysteryOn(e.target.checked)} />
                  <span><b>Unlabelled potions and scrolls</b> Learn what each one does by using it.</span>
                </label>
                <label className="tw-option" style={{ flexWrap: 'wrap', alignItems: 'center' }}>
                  <b>Seed</b>
                  <input
                    type="text"
                    value={seedText}
                    onChange={(e) => setSeedText(e.target.value)}
                    placeholder="Random"
                    maxLength={24}
                    autoCapitalize="characters"
                    spellCheck={false}
                    aria-label="Custom seed; leave blank for a random dungeon"
                  />
                  <span>Same seed, same dungeon. A chosen seed fills the journal and the archive but earns no embers or Ascension.</span>
                </label>
                <div className="spd-inspect-box" style={{ marginTop: 10 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                    <strong>Omens</strong>
                    <span style={{ fontSize: 'var(--spd-fs-sm)', color: 'var(--gold-hi)', fontWeight: 700 }}>
                      {bonusPct > 0 ? `+${bonusPct}% score · +${Math.round(selectedChallenges.length * OMEN_EMBER_SHARE * 100)}% embers` : 'Standard Run'}
                    </span>
                  </div>
                  <div className="spd-hs-challenges">
                    {CHALLENGE_DEFS.map((ch) => {
                      if (!omenOpen(ch.id, known)) {
                        return (
                          <div key={ch.id} className="tw-option is-off"><UiIcon name="lock" size={16} /><span><b>An omen not yet read</b><span className="spd-hint-line">{OMEN_OPENS[ch.id]!.hint}</span></span></div>
                        );
                      }
                      const clash = selectedChallenges.includes(ch.id) ? null : challengeConflict(selectedChallenges, ch.id);
                      return (
                        <label key={ch.id} title={clash?.why} className={`tw-option ${clash ? 'is-off' : ''}`}>
                          <input type="checkbox" checked={selectedChallenges.includes(ch.id)} disabled={Boolean(clash)} onChange={() => toggleChallenge(ch.id)} />
                          <span>
                            <b>{ch.icon} {ch.name}</b>
                            <div className="spd-hint-line">{clash ? `Can't combine with ${CHALLENGE_DEFS.find((c) => c.id === clash.other)?.name}: ${clash.why}` : ch.desc}</div>
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>
                {cloak && (
                  <div className="spd-inspect-box" style={{ marginTop: 10 }}>
                    <strong>Cloak</strong> <span className="spd-hint-line">Looks only.</span>
                    <div className="spd-cloaks" role="group" aria-label="Cloak colour" style={{ marginTop: 6 }}>
                      <button className={`spd-btn spd-btn-sm ${cloakTint(cloak.id, achievements) ? '' : 'spd-btn-accent'}`} aria-pressed={!cloakTint(cloak.id, achievements)} onClick={() => cloak.onPick('default')}>Plain</button>
                      {CLOAKS.filter((c) => achievements.includes(c.requiresAchievement)).map((c) => (
                        <button key={c.id} className={`spd-btn spd-btn-sm ${cloak.id === c.id ? 'spd-btn-accent' : ''}`} aria-pressed={cloak.id === c.id} onClick={() => cloak.onPick(c.id)}>
                          <span className="spd-cloak-dot" style={{ background: c.tintHex }} />{c.name}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </details>}
            </>
          )}

          {!classOnly && onStartCode && (
            <details className="spd-hs-more" data-testid="run-code">
              <summary>Run code <span className="spd-hint-line">Play a run somebody shared</span></summary>
              <input
                type="text"
                value={codeText}
                onChange={(e) => setCodeText(e.target.value)}
                placeholder="TW2|…"
                autoComplete="off"
                spellCheck={false}
                aria-label="Run code"
                style={{ width: '100%', minHeight: 44, marginTop: 6 }}
              />
              {code && !code.ok && <p className="spd-hint-line spd-warn" role="alert">{code.why}</p>}
              {coded && (
                <div className="spd-inspect-box" role="status" style={{ marginTop: 6 }}>
                  <strong>Seed {coded.seed}</strong>
                  <div className="spd-hint-line">{setupLine(coded)}</div>
                  {code?.ok && code.notes.map((n) => <div key={n} className="spd-hint-line">{n}</div>)}
                  <div className="spd-hint-line">Start run plays exactly this, whatever is chosen above. It fills the journal and the archive but earns no embers or Ascension.</div>
                </div>
              )}
            </details>
          )}

        </div>

        {/* Start bar: always in view at the bottom, says exactly what will start */}
        <div className="spd-hs-footer">
          <div className="spd-hs-summary">
            <b><UiIcon name={classIcon(coded?.heroClass ?? (trial.scenario ? ONE_EMBER.heroClass : picked))} size={16} /> {coded?.heroClass ? HERO_CLASS_DEFS[coded.heroClass].name : trial.scenario ? HERO_CLASS_DEFS[ONE_EMBER.heroClass].name : heroicNow && !trialOn ? `Heroic ${pickedDef.name}` : pickedDef.name}</b>
            {!classOnly && <span className="spd-hint-line"> {summary}</span>}
          </div>
          <div className="spd-hs-actions">
            {!classOnly && onStartDaily && (
              <button
                className="spd-btn"
                title={`Daily Dungeon ${dailyDate}: shared seed for everyone today. ${dailyScores.length > 0 ? `Best: Floor ${dailyScores[0].depth} in ${dailyScores[0].turns} turns` : 'No attempts yet today.'}`}
                onClick={() => {
                  onStartDaily(picked);
                  onClose();
                }}
              >
                Daily
              </button>
            )}
            {!classOnly && onStartWeekly && (
              <button
                className="spd-btn"
                title={`Weekly Expedition: one shared seed all week, normal difficulty, no Hearth unlocks; verified board. This week: ${week.name}. ${week.line}`}
                onClick={() => {
                  onStartWeekly(picked);
                  onClose();
                }}
              >
                {week.omens.length ? `Weekly ${week.icon}` : 'Weekly'}
              </button>
            )}
            <button className="spd-btn spd-btn-accent" data-testid="start-run" onClick={start}>
              {classOnly ? `Switch to ${pickedDef.name}` : 'Start run'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export const JournalModal: React.FC<{
  engine: GameEngine;
  openInscriptions?: boolean;
  openTab?: 'history';
  history: RunRecord[];
  /** Start a new run on a past run's seed (#2589 item 10). */
  onReplaySeed?: (setup: RunSetup) => void;
  achievements: string[];
  onClose: () => void;
}> = ({ engine, history, achievements, onClose, onReplaySeed, openInscriptions = false, openTab }) => {
  const [tab, setTab] = useState<'bestiary' | 'items' | 'endings' | 'fieldcraft' | 'relics' | 'identified' | 'lore' | 'daily' | 'achievements' | 'history' | 'stats'>(openTab ?? 'bestiary');
  const [profile] = useState(loadProfile);
  const [showInscriptions, setShowInscriptions] = useState(openInscriptions);
  const [bestiaryQuery, setBestiaryQuery] = useState('');
  const codex = loadCodex();
  // A single saved discovery feeds both the Codex and the World journal, including co-op discoveries.
  const journal = loadJournal();
  const floor = engine.getFloor();
  const current = floor.inscription?.read ? floor.inscription.entry : undefined;
  const inscriptions = INSCRIPTIONS.filter((e) => journal.includes(e.id))
    .sort((a, b) => Number(b.id === current) - Number(a.id === current));
  const seenFoes = new Set([...codex.enemies, ...engine.state.discoveredEnemies]).size;
  const foeCount = Object.keys(ENEMY_TEMPLATES).length;
  const lifetime = loadLifetimeStats();
  const collectedLore = loadCollectedLore();
  const dailyDate = getDailyDateKey();
  const dailyScores = loadDailyScores(dailyDate);
  const expeditionDone = hasCompletedFullExpedition();
  const expeditionJournal = loadExpeditionJournal();
  const found = journal.filter((id) => JOURNAL_ENTRIES.some((e) => e.id === id)).length + collectedLore.length;
  const heldItems = [...new Set([...codex.items, ...codex.legendaries, ...engine.state.identifiedTemplates, ...runDiscoveries(engine.state).items])];
  const sections: { id: typeof tab; label: string; count?: string | number; icon?: React.ReactNode }[] = [
    { id: 'bestiary', label: 'Codex', count: `${seenFoes + inscriptions.length}/${foeCount + INSCRIPTIONS.length}` },
    { id: 'items', label: 'Items', count: `${heldItems.filter((id) => ITEM_TEMPLATES[id]).length}/${Object.keys(ITEM_TEMPLATES).length}` },
    { id: 'relics', label: 'Relics', count: `${codex.legendaries.length}/${LEGENDARIES.length}` },
    { id: 'lore', label: 'World', count: `${found}`, icon: <UiIcon name="journal" size={14} /> },
    { id: 'fieldcraft', label: 'Fieldcraft' },
    { id: 'endings', label: 'Endings', count: Object.keys(profile.endings).length || undefined },
    { id: 'daily', label: 'Daily', count: dailyScores.length },
    { id: 'identified', label: 'Identified', count: engine.state.identifiedTemplates.length },
    { id: 'achievements', label: 'Badges', count: `${achievements.length}/${ACHIEVEMENTS.filter((a) => !a.hidden || achievements.includes(a.id)).length}`, icon: <UiIcon name="crown" size={14} /> },
    { id: 'history', label: 'Runs', count: history.length },
    { id: 'stats', label: 'Stats' },
  ];

  return (
    <div className="spd-modal-backdrop" onClick={onClose}>
      <div className="spd-modal" onClick={(e) => e.stopPropagation()}>
        <div className="spd-modal-head">
          <h3><UiIcon name="journal" size={20} /> Dungeon Journal</h3>
          <button className="spd-btn" onClick={onClose}><UiIcon name="close" size={14} /> Close</button>
        </div>
        <div className="tw-tabs spd-journal-tabs" role="group" aria-label="Journal section">
          {sections.map(({ id, label, count, icon }) => (
            <button key={id} className={`tw-tab ${tab === id ? 'active' : ''}`} aria-pressed={tab === id} onClick={() => setTab(id)}>
              {icon && <span aria-hidden="true">{icon}</span>}
              {label}
              {count !== undefined && <span className="tw-tab-n">{count}</span>}
            </button>
          ))}
        </div>

        {tab === 'bestiary' && (
          <div className="spd-codex-sections" role="group" aria-label="Codex section">
            <button aria-pressed={!showInscriptions} onClick={() => setShowInscriptions(false)}>Creatures {seenFoes}/{foeCount}</button>
            <button aria-pressed={showInscriptions} onClick={() => setShowInscriptions(true)}>Inscriptions {inscriptions.length}/{INSCRIPTIONS.length}</button>
          </div>
        )}
        {tab === 'bestiary' && showInscriptions && (
          <div className="spd-world-list" data-testid="codex-inscriptions">
            {!inscriptions.length && <div className="spd-hint-line">Look for a relief or plaque on a dungeon wall. Stand before it and read it to keep a copy here.</div>}
            {inscriptions.map((entry) => <InscriptionText key={entry.id} entry={entry} floor={floor} />)}
          </div>
        )}
        {tab === 'bestiary' && !showInscriptions && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div className="spd-hint-line">The Codex remembers every creature you have met, in every run.</div>
            <input
              type="search"
              aria-label="Search bestiary by creature, move, weakness, or resistance"
              placeholder="Search bestiary (name, move, weakness, resistance)..."
              value={bestiaryQuery}
              onChange={(e) => setBestiaryQuery(e.target.value)}
            />
            {seenFoes < foeCount && !bestiaryQuery && <div className="spd-hint-line">There are more down there. Meet one and it is written in here.</div>}
            {searchBestiary(bestiaryQuery, { discovered: codex.enemies as EnemyKind[], thisRun: engine.state.discoveredEnemies, knowledge: (k, seen) => foeKnowledge(k, seen, profile, engine.state.chronicle) }).filter((entry) => entry.discovered).map((entry) => (
              <div key={entry.kind} className="spd-inspect-box" style={{ marginTop: 0 }}>
                <strong>{entry.name}</strong>{entry.metThisRun ? <small className="tw-met"> met this run</small> : null}{' '}
                {entry.known >= 2 && <span className="spd-hint-line">HP {entry.hp} · Dmg {entry.minDmg}–{entry.maxDmg} · DR {entry.dr} · XP {entry.exp}</span>}
                <div className="spd-hint-line">{entry.description}</div>
                {(entry.known === 1 || entry.known === 2) && <div className="spd-hint-line">{entry.known === 1 ? 'Beat one to learn its measure.' : 'Fight more of them, or walk out of one of its marked attacks, to learn its ways.'}</div>}
                {entry.known >= 3 && (
                  <div className="spd-hint-line">
                    <strong>Weak:</strong> {entry.weaknesses.join(', ')} · <strong>Resists:</strong> {entry.resistances.join(', ')}
                  </div>
                )}
                {entry.known >= 2 && entry.temper && (
                  <div className="spd-hint-line"><strong>{entry.temper.icon} {entry.temper.label}:</strong> {entry.temper.reads} <em>{entry.temper.beat}</em></div>
                )}
                {entry.known >= 3 && entry.move?.counter ? (
                  <div className="spd-hint-line">
                    <strong>Move:</strong> {entry.move.icon} {entry.move.name}. {entry.move.text} <em>{entry.move.counter}</em>
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        )}

        {tab === 'items' && <CompendiumPanel found={heldItems} />}
        {tab === 'relics' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }} data-testid="codex-relics">
            <div className="spd-hint-line">Every legendary you have carried, every hidden chamber you have read in a wall, and how the guardians have fared against you.</div>
            <strong>Legendary artifacts</strong>
            {codex.legendaries.length < LEGENDARIES.length && <div className="spd-hint-line">{LEGENDARIES.length - codex.legendaries.length} still undiscovered. Carry one once to record it here.</div>}
            {LEGENDARIES.filter((l) => codex.legendaries.includes(l.id)).map((l) => {
              const where = 'boss' in l.source ? `Trophy of ${ENEMY_TEMPLATES[l.source.boss as EnemyKind]?.name ?? l.source.boss}` : `Hidden reliquary, ${REGION_META[l.source.chamber]?.name ?? l.source.chamber}`;
              return (
                <div key={l.id} className="spd-inspect-box" style={{ marginTop: 0, borderColor: l.color }}>
                  <strong>{l.name}</strong> <span className="spd-hint-line">{where}</span>
                  <div className="spd-hint-line">{l.power} <em>Cost: {l.cost}</em></div>
                  <div className="spd-hint-line"><i>{l.lore}</i></div>
                </div>
              );
            })}
            <RelicExhibit found={[...codex.items, ...engine.state.identifiedTemplates]} heroClass={engine.state.hero.heroClass} />
            <strong>Hidden chambers</strong>
            {codex.chambers.length < Object.keys(CHAMBER_DEFS).length && <div className="spd-hint-line">Look for a wall that breathes: water, moss or ash where none should be.</div>}
            {(Object.keys(CHAMBER_DEFS) as ChamberKind[]).filter((k) => codex.chambers.includes(k)).map((k) => (
              <div key={k} className="spd-inspect-box" style={{ marginTop: 0 }}>
                <strong>{CHAMBER_DEFS[k].name}</strong>
                <div className="spd-hint-line">{CHAMBER_DEFS[k].enter}</div>
              </div>
            ))}
            <strong>Guardian records</strong>
            {!CODEX_BOSSES.some((k) => codex.bosses[k] || codex.enemies.includes(k)) && <div className="spd-hint-line">No guardian met yet.</div>}
            {CODEX_BOSSES.filter((k) => codex.bosses[k] || codex.enemies.includes(k)).map((k) => {
              const r = codex.bosses[k];
              return (
                <div key={k} className="spd-inspect-box" style={{ marginTop: 0 }}>
                  <strong>{ENEMY_TEMPLATES[k]?.name ?? k}</strong>{' '}
                  <span className="spd-hint-line">{r ? `Felled ${r.slain}× · ended ${r.fell} run${r.fell === 1 ? '' : 's'}` : 'Met, never felled'}</span>
                </div>
              );
            })}
          </div>
        )}

        {tab === 'stats' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div className="spd-inspect-box" style={{ marginTop: 0 }} data-testid="expedition-journal-summary">
              <strong>Expedition Journal</strong>
              <div className="spd-hint-line">
                {expeditionJournal.completedExpedition && expeditionJournal.discoveredMaxDepth != null
                  ? `Expedition completed — charted depth: Floor ${expeditionJournal.discoveredMaxDepth}.`
                  : `Deepest reached: Floor ${expeditionJournal.deepestReached}. The dungeon's true bottom remains uncharted.`}
              </div>
            </div>
            <div className="spd-summary-grid">
              <div className="spd-summary-stat"><span>Runs</span><strong>{lifetime.runs}</strong></div>
              <div className="spd-summary-stat"><span>Wins</span><strong>{lifetime.wins}</strong></div>
              <div className="spd-summary-stat"><span>Win rate</span><strong>{lifetime.runs ? Math.round((lifetime.wins / lifetime.runs) * 100) : 0}%</strong></div>
              <div className="spd-summary-stat"><span>Monsters slain</span><strong>{lifetime.kills.toLocaleString()}</strong></div>
              <div className="spd-summary-stat"><span>Turns played</span><strong>{lifetime.turns.toLocaleString()}</strong></div>
              <div className="spd-summary-stat"><span>Codex</span><strong>{codex.enemies.length} foes · {codex.items.length} items</strong></div>
            </div>
            <div className="spd-summary-section">
              <h3>Best floor by class</h3>
              <table className="spd-floor-table">
                <thead><tr><th scope="col">Class</th><th scope="col">Best floor</th><th scope="col">Wins</th></tr></thead>
                <tbody>
                  {(Object.keys(HERO_CLASS_DEFS) as HeroClass[]).map((c) => (
                    <tr key={c}>
                      <td>{HERO_CLASS_DEFS[c].icon} {HERO_CLASS_DEFS[c].name}</td>
                      <td>{lifetime.bestDepthByClass[c] ?? '—'}</td>
                      <td>{lifetime.winsByClass[c] ?? 0}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="spd-summary-section">
              <h3>Deaths by cause</h3>
              {Object.keys(lifetime.deathsByCause).length === 0 ? (
                <div className="spd-hint-line">No deaths recorded yet. Long may it last.</div>
              ) : (
                <ul className="spd-dmg-list">
                  {Object.entries(lifetime.deathsByCause)
                    .sort((a, b) => b[1] - a[1])
                    .slice(0, 10)
                    .map(([cause, n]) => {
                      const top = Math.max(...Object.values(lifetime.deathsByCause));
                      return (
                        <li key={cause}>
                          <span className="spd-dmg-name">{cause}</span>
                          <span className="spd-dmg-bar" aria-hidden="true"><span style={{ width: `${Math.round((n / top) * 100)}%` }} /></span>
                          <span className="spd-dmg-val">{n}</span>
                        </li>
                      );
                    })}
                </ul>
              )}
            </div>
          </div>
        )}

        {tab === 'lore' && <WorldJournal collectedLore={collectedLore} visitedRegions={engine.state.visitedRegions} />}

        {tab === 'daily' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div className="spd-hint-line">
              Daily Dungeon Scoreboard for <b>{dailyDate}</b> (ranked by deepest floor, then fewest turns):
            </div>
            {dailyScores.length === 0 ? (
              <p className="spd-hint-line">No Daily Dungeon runs completed today. Launch a Daily Run from Switch Class!</p>
            ) : (
              dailyScores.map((ds, i) => (
                <div key={`${ds.dateKey}-${i}`} className="spd-inspect-box" style={{ marginTop: 0, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span>
                    <b>#{i + 1}</b> · {ds.outcome === 'victory' ? 'Won' : 'Fell'} {ds.heroClass} · <b>Floor {ds.depth}</b>
                  </span>
                  <span className="spd-hint-line">{ds.turns} turns · {ds.score} pts</span>
                </div>
              ))
            )}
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
            {ACHIEVEMENTS.filter((a) => !a.hidden || achievements.includes(a.id)).map((a) => {
              const done = achievements.includes(a.id);
              const hidden = Boolean(a.spoiler) && !done && !expeditionDone;
              return (
                <div
                  key={a.id}
                  className="spd-item-tile"
                  style={{ opacity: done ? 1 : 0.45, borderColor: done ? 'var(--gold-hi)' : undefined }}
                >
                  <strong>{hidden ? 'Undiscovered deed' : `${a.icon} ${a.name}`}</strong>
                  <span className="spd-hint-line">{hidden ? 'Continue descending to uncover this deed.' : a.desc}</span>
                </div>
              );
            })}
          </div>
        )}

        {tab === 'endings' && <EndingsPanel profile={profile} />}
        {tab === 'fieldcraft' && <FieldcraftPanel profile={profile} now={engine.state.chronicle} />}
        {tab === 'history' && <ArchivePanel engine={engine} history={history} onReplaySeed={onReplaySeed} />}
      </div>
    </div>
  );
};

export const ShortcutsModal: React.FC<{ bindings?: KeyBindings; onClose: () => void }> = ({ bindings, onClose }) => {
  const rows = helpRows(bindings);
  return (
    <div className="spd-modal-backdrop" onClick={onClose}>
      <div className="spd-modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 460 }}>
        <div className="spd-modal-head">
          <h3>⌨️ Keyboard &amp; Camera Shortcuts</h3>
          <button className="spd-btn" onClick={onClose}><UiIcon name="close" size={14} /> Close</button>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {rows.map(([k, desc]) => (
            <div key={k} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, fontSize: 'var(--spd-fs-lg)', padding: '4px 6px', background: 'rgba(28, 25, 23, 0.7)', borderRadius: 5 }}>
              <kbd style={{ background: '#292524', border: '1px solid #57534e', borderRadius: 4, padding: '2px 6px', fontSize: 'var(--spd-fs-sm)', color: '#fef08a', fontWeight: 700, whiteSpace: 'nowrap' }}>
                {k}
              </kbd>
              <span style={{ color: 'var(--bone)', textAlign: 'right' }}>{desc}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export interface CoopNetDiagnostics {
  connected: boolean;
  packetsReceived: number;
  lastRevision: number;
  lastPacketAt: number;
  lastCommandLabel: string;
  lastCommandOk: boolean | null;
  lastCommandError: string;
}

export const DebugModal: React.FC<{
  engine: GameEngine;
  coopState?: CoopGameState | null;
  coopDiag?: CoopNetDiagnostics;
  showCoopDiagOverlay?: boolean;
  onToggleCoopDiagOverlay?: () => void;
  onRequestCoopSync?: () => void;
  /** Dev test map (ui/TestMapPanel.tsx); not offered in co-op. */
  onOpenTestMap?: () => void;
  /** Close this and let the page settle a run that was just ended from here. */
  onConclude?: () => void;
  onClose: () => void;
  onRefresh: () => void;
}> = ({
  engine,
  onOpenTestMap,
  onConclude,
  coopState,
  coopDiag,
  showCoopDiagOverlay,
  onToggleCoopDiagOverlay,
  onRequestCoopSync,
  onClose,
  onRefresh,
}) => {
  const [spawnItem, setSpawnItem] = useState('potion_healing');
  const [spawnEnemy, setSpawnEnemy] = useState<EnemyKind>('rat');

  return (
    <div className="spd-modal-backdrop" onClick={onClose}>
      <div className="spd-modal" onClick={(e) => e.stopPropagation()}>
        <div className="spd-modal-head">
          <h3><UiIcon name="debug" size={20} /> Developer Debug</h3>
          <button className="spd-btn" onClick={onClose}><UiIcon name="close" size={14} /> Close</button>
        </div>
        <div className="spd-hint-line" style={{ marginBottom: 10 }}>
          Seed: <b>{engine.state.config.seed}</b> · Floor {engine.getFloor().depth} · Turn {engine.state.turn} · Time {engine.state.time.toFixed(2)}
        </div>
        {onConclude && <ConclusionLab engine={engine} onConclude={onConclude} onRefresh={onRefresh} />}
        {coopState && (
          <div className="spd-inspect-box" style={{ marginTop: 0, marginBottom: 10, fontSize: 'var(--spd-fs-md)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginBottom: 6 }}>
              <strong>Multiplayer Diagnostics (Room {coopState.roomCode})</strong>
              <div style={{ display: 'flex', gap: 6 }}>
                {onToggleCoopDiagOverlay && (
                  <button className={`spd-btn ${showCoopDiagOverlay ? 'spd-btn-accent' : ''}`} onClick={onToggleCoopDiagOverlay}>
                    {showCoopDiagOverlay ? 'Hide Live Overlay' : 'Show Live Overlay'}
                  </button>
                )}
                {onRequestCoopSync && (
                  <button className="spd-btn" onClick={onRequestCoopSync}>
                    ↻ Force Sync
                  </button>
                )}
              </div>
            </div>
            <div className="spd-hint-line">
              Mode: <b>{coopState.turnMode}</b> · Turn: <b>{coopState.turnId}</b> · Rev: <b>{coopState.stateRevision ?? 0}</b> ·
              Status: <b>{coopState.status}</b> · Eligible: <b>{(coopState.eligibleHeroIds ?? []).join(', ') || 'none'}</b>
            </div>
            {coopDiag && (
              <div className="spd-hint-line" style={{ marginTop: 3 }}>
                Socket: <b>{coopDiag.connected ? 'connected' : 'disconnected'}</b> · Packets: <b>{coopDiag.packetsReceived}</b> ·
                Last Cmd: <b>{coopDiag.lastCommandLabel || '—'}</b>
                {coopDiag.lastCommandOk === false && coopDiag.lastCommandError ? (
                  <span style={{ color: 'var(--blood-hi)' }}> ({coopDiag.lastCommandError})</span>
                ) : null}
              </div>
            )}
            <div style={{ marginTop: 6, display: 'flex', flexDirection: 'column', gap: 3 }}>
              {coopState.heroOrder.map((hid) => {
                const h = coopState.heroes[hid];
                if (!h) return null;
                const intent = coopState.intents[hid];
                const bs = h.botState;
                return (
                  <div key={hid} style={{ fontSize: 'var(--spd-fs-sm)', color: '#e2e8f0' }}>
                    <b>{h.playerName}</b> ({h.heroClass}{h.isBot ? ', bot' : ''}) @({h.x},{h.y}) HP {h.hp}/{h.maxHp}
                    {' · '}{h.dead ? 'DEAD' : h.downed ? `DOWNED(${h.bleedoutTurns})` : h.connected ? 'online' : 'offline'}
                    {h.readyForStairs ? ' · STAIRS' : ''}
                    {intent ? ` · intent=${intent.label}${intent.confirmed ? '✓' : '?'}` : ''}
                    {bs ? ` · AI[${bs.mode}] ${bs.objective?.label ?? 'idle'}${bs.destination ? ` ->(${bs.destination.x},${bs.destination.y})` : ''} stuck=${bs.stuckCount} (${bs.lastDecisionReason})` : ''}
                  </div>
                );
              })}
            </div>
            {(coopState.diagnostics?.length ?? 0) > 0 && (
              <div style={{ marginTop: 6, maxHeight: 110, overflowY: 'auto', fontFamily: 'monospace', fontSize: 'var(--spd-fs-sm)', background: 'rgba(0,0,0,0.35)', padding: 6, borderRadius: 4 }}>
                {coopState.diagnostics!.slice(-12).reverse().map((d) => (
                  <div key={d.seq} style={{ color: d.accepted === false ? 'var(--blood-hi)' : '#cbd5e1' }}>
                    [T{d.turnId}/r{d.revision}] [{d.category}] {d.message}{d.reason ? ` — ${d.reason}` : ''}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
        <div className="spd-action-row" style={{ justifyContent: 'flex-start', marginBottom: 10 }}>
          {[
            [1, 'F1 Cisterns'],
            [2, 'F2 Lamplighter'],
            [5, 'F5 Boss'],
            [6, 'F6 Gaol'],
            [10, 'F10 Boss'],
            [11, 'F11 Warren'],
            [15, 'F15 Boss'],
            [16, 'F16 Underhold'],
            [20, 'F20 Boss'],
            [21, 'F21 Sanctum'],
            [25, 'F25 Boss'],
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
            className="spd-btn"
            onClick={() => {
              engine.debugVisitQuestNpc();
              onRefresh();
            }}
          >
            Visit quest NPC
          </button>
          <button
            className="spd-btn"
            onClick={() => {
              engine.debugNextRoom();
              onRefresh();
            }}
          >
            Next room
          </button>
          <button
            className="spd-btn spd-btn-accent"
            onClick={() => {
              engine.debugRevealFloor();
              onRefresh();
            }}
          >
            <UiIcon name="eye" size={14} /> Reveal Map
          </button>
          <button
            className="spd-btn spd-btn-accent"
            onClick={() => {
              engine.debugFullHeal();
              onRefresh();
            }}
          >
            <UiIcon name="heart" size={14} /> Full Heal
          </button>
          {onOpenTestMap && (
            <button className="spd-btn spd-btn-accent" onClick={onOpenTestMap}>
              <UiIcon name="potion" size={14} /> Test Map
            </button>
          )}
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

export const LevelUpChoiceModal: React.FC<{
  engine: GameEngine;
  onChoose: (talentId: string) => void;
  onDismiss: () => void;
}> = ({ engine, onChoose, onDismiss }) => {
  const hero = engine.state.hero;
  const choices = hero.pendingLevelUpChoices ?? [];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // Escape is App's (blockingModal.ts)
      if (e.ctrlKey || e.metaKey || e.altKey) return; // the browser's own, such as Alt+1 for the first tab
      const pick = /^[123]$/.test(e.key) ? choices[Number(e.key) - 1] : undefined;
      if (!pick) return;
      e.preventDefault(); // the window is gone before the page's own listener hears it: the same key would use a quickslot
      onChoose(pick.talentId);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [choices, onChoose]);

  if (choices.length === 0) return null;

  return (
    <div className="spd-modal-backdrop" onClick={onDismiss}>
      <div className="spd-modal spd-levelup-modal" role="dialog" aria-label={`Level ${hero.level}: choose one`} onClick={(e) => e.stopPropagation()}>
        <div className="spd-modal-head">
          <h3>Level {hero.level}</h3>
          <button className="spd-btn" onClick={onDismiss}>Later</button>
        </div>
        <p className="tw-gains">
          <span><UiIcon name="heart" size={16} /> +5 max health</span>
          <span><UiIcon name="target" size={16} /> +1 accuracy</span>
          <span><UiIcon name="move" size={16} /> +1 evasion</span>
        </p>
        <p className="spd-hint-line">{choices[0]?.talentId.startsWith('ks_') ? 'Choose a keystone. The other closes for this run.' : 'Choose a talent.'}</p>
        <div className="spd-levelup-grid">
          {choices.map((ch, idx) => {
            const followUp = pathFollowUp(hero, ch.talentId);
            return (
              <button
                key={ch.talentId}
                className="spd-levelup-card"
                onClick={() => onChoose(ch.talentId)}
              >
                <div className="spd-levelup-card-head">
                  <span className="spd-keycap">{idx + 1}</span>
                  <strong>{ch.name}</strong>
                  <span className="spd-levelup-rank">{maxRankOf(ch.talentId) > 1 ? `Rank ${ch.currentRank} → ${ch.nextRank}` : 'New'}</span>
                </div>
                <div className="spd-levelup-stat">{ch.statPreview}</div>
                <div className="spd-hint-line">{ch.description}</div>
                {followUp && <div className="spd-hint-line">{followUp}</div>}
                {hero.pinnedTalent === ch.talentId && <div className="spd-hint-line">Pinned</div>}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
