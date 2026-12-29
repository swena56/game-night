/** The row above the buttons: whatever can be done here and now, each thing only while it can. */
import React from 'react';
import type { GameEngine } from '../../core/engine';
import { EXPEDITION_OIL_COST, EXPEDITION_UPGRADES } from '../../core/actions/progression';
import { torchFuel } from '../../core/light';
import { kegDamage, kegShot, missileFor } from '../../core/actions/barrels';
import { weaponArtTargets } from '../../core/actions/heroActions';
import { willSurpriseAttack } from '../../core/combat';
import { marksOnHero, pickWeaponArtMomentTarget, WEAPON_ART_MATCH_MULT } from '../../core/combatTactics';
import { FLOOR_MODIFIER_META, SHRINE_META } from '../../core/content';
import type { CoopGameState } from '../../core/coopTypes';
import { getTile } from '../../core/fov';
import { inscriptionDef } from '../../core/inscriptions';
import { meetingDef } from '../../core/meetings';
import { hasStatus } from '../../core/status';
import { TileType, type Hero } from '../../core/types';
import type { UserPreferences } from '../../save/storage';
import { getActionUnavailableReason } from '../accessibility';
import type { GameInput } from '../gameKeys';
import { keyLabel, keysFor } from '../keymap';
import { isMate } from '../mates';
import type { getKickChoices, TargetMode } from '../targeting';
import { UiIcon } from '../UiIcon';
import { ActButton } from './ActButton';

const LazyTeamworkActions = React.lazy(() => import('../CoopTeamwork').then((m) => ({ default: m.TeamworkActions })));

type Lent = 'setTargetMode' | 'startKick' | 'startWeaponArtRef' | 'setModal' | 'dispatchCoopOrLocal' | 'syncAndSave' | 'stopAutoWalk' | 'flashToast';

interface Props extends Pick<GameInput, Lent> {
  eng: GameEngine;
  hero: Hero;
  coopState: CoopGameState | null;
  /** The player's own seat in a party, and the hero they lead: another's while its player is away. '' alone. */
  mySeatId: string;
  myCoopId: string;
  spectating: boolean;
  targetMode: TargetMode;
  /** A relic or an edge offered and put off: which offer, and which was put off. */
  relicKey: string;
  putOff: string;
  setPutOff: (key: string) => void;
  edgeKey: string;
  putOffEdge: string;
  setPutOffEdge: (key: string) => void;
  kicks: ReturnType<typeof getKickChoices>;
  handleTileClickRef: React.RefObject<(x: number, y: number) => void>;
  warnAboutMates: (eng: GameEngine, mode: NonNullable<TargetMode>, x: number, y: number) => boolean;
  setChallengeId: (id: string | null) => void;
  setPartyInspectId: (id: string | null) => void;
  compactHud: boolean;
  prefs: UserPreferences;
}

export function ContextRow(p: Props): React.ReactElement {
  const {
    hero, eng, coopState, spectating, mySeatId, myCoopId, targetMode, setTargetMode, relicKey, putOff, setPutOff, edgeKey,
    putOffEdge, setPutOffEdge, kicks, startKick, startWeaponArtRef, handleTileClickRef, setModal, setChallengeId,
    setPartyInspectId, dispatchCoopOrLocal, syncAndSave, stopAutoWalk, warnAboutMates, flashToast, compactHud, prefs,
  } = p;
  const state = eng.state;
  const floor = eng.getFloor();
  const inscription = floor.inscription;
  const heroTile = getTile(floor, hero.x, hero.y);
  const onStairs = heroTile?.type === TileType.StairsDown || heroTile?.type === TileType.StairsUp;
  const carried = (templateId: string) => hero.inventory.find((i) => i.templateId === templateId) ?? null;
  const staff = hero.equipment.weapon?.templateId === 'mages_staff' ? hero.equipment.weapon : null;
  const cloak = carried('cloak_of_shadows');
  const bow = carried('spirit_bow');
  const tome = carried('holy_tome');
  return (
    <div className="spd-action-row spd-ctx-row" data-testid="ctx-row">
      {!spectating && !targetMode && relicKey && putOff === relicKey && (
        <button className="spd-btn spd-act spd-act-env" data-testid="relic-later" onClick={() => setPutOff('')}><UiIcon name="spark" size={14} /> Choose a relic</button>
      )}
      {!spectating && !targetMode && edgeKey && putOffEdge === edgeKey && (
        <button className="spd-btn spd-act spd-act-env" data-testid="edge-later" onClick={() => setPutOffEdge('')}><UiIcon name="spark" size={14} /> Choose an edge</button>
      )}
      {inscription?.seen && !spectating && hero.x === inscription.fx && hero.y === inscription.fy && !targetMode && (
        <button className="spd-btn spd-btn-accent spd-act spd-act-env" data-interact data-testid="read-inscription"
          onClick={() => handleTileClickRef.current(inscription.x, inscription.y)}>
          <UiIcon name="journal" size={14} /> {inscription.read ? 'Reread' : 'Read'} {inscriptionDef(inscription).form}
        </button>
      )}
      {coopState &&
        hero &&
        coopState.heroOrder
          .filter((id) => id !== mySeatId && isMate(coopState, mySeatId, id))
          .map((id) => coopState.heroes[id])
          .filter((a) => a && a.downed && Math.max(Math.abs(a.x - hero.x), Math.abs(a.y - hero.y)) <= 1)
          .map((downedAlly) => (
            <button
              key={downedAlly.id}
              className="spd-btn spd-btn-accent spd-act spd-act-env"
              onClick={() => dispatchCoopOrLocal({ type: 'revive', targetHeroId: downedAlly.id }, () => {})}
            >
              <UiIcon name="heart" size={14} /> Revive {downedAlly.playerName}
            </button>
          ))}
      {coopState && !spectating && mySeatId && (
        <React.Suspense fallback={null}>
          <LazyTeamworkActions state={coopState} myId={myCoopId} send={(cmd) => void dispatchCoopOrLocal(cmd, () => {})} />
        </React.Suspense>
      )}
      {coopState &&
        hero &&
        coopState.heroOrder.some((id) => {
          const a = coopState.heroes[id];
          return (
            id !== mySeatId &&
            isMate(coopState, mySeatId, id) &&
            a &&
            !a.dead &&
            Math.max(Math.abs(a.x - hero.x), Math.abs(a.y - hero.y)) <= 2
          );
        }) && (
          <button className="spd-btn spd-btn-accent spd-act spd-act-env" onClick={() => { setPartyInspectId(null); setModal('trade'); }}>
            <UiIcon name="trade" size={14} /> Trade
          </button>
        )}
      {!coopState && eng.isHeroInHazard() && (
        <button
          className="spd-btn spd-btn-danger spd-act spd-act-danger"
          title="Escape hazard (Enter): step towards the nearest tile without gas, fire or lava"
          onClick={() => {
            eng.escapeHazard();
            syncAndSave();
          }}
        >
          <UiIcon name="warning" size={14} /> Escape hazard
          <kbd className="spd-keycap">Enter</kbd>
        </button>
      )}
      {onStairs &&
        !(heroTile?.type === TileType.StairsUp && state.currentDepth <= 1 && !state.ascending) &&
        !(heroTile?.type === TileType.StairsUp && coopState?.match?.mode === 'hollow_hunt') && (
        <button
          className="spd-btn spd-btn-accent spd-act spd-act-env spd-act-stairs"
          title={(() => {
            const t = eng.getFloorTally();
            return `Found on this floor: ${t.items} item${t.items === 1 ? '' : 's'}, ${t.gold} gold${t.notable.length ? ` (${t.notable.join(', ')})` : ''}${t.leftBehind ? `. ${t.leftBehind} item${t.leftBehind === 1 ? '' : 's'} still lying where you have been.` : ''}`;
          })()}
          onClick={() => {
            dispatchCoopOrLocal({ type: 'stairs' }, () => eng.useStairs());
          }}
        >
          <UiIcon name={heroTile?.type === TileType.StairsDown ? 'stairsDown' : 'stairsUp'} /> {heroTile?.type === TileType.StairsDown ? (eng.isOnPerilousStairs() ? 'Perilous Descent' : 'Descend Stairs') : 'Ascend Stairs'}
          {heroTile?.type === TileType.StairsDown && (() => {
            // gameplay depth phase 4: where this way down leads
            const d = eng.descentHere();
            if (!d) return null;
            const m = d.modifier ? FLOOR_MODIFIER_META[d.modifier] : null;
            return (
              <span className="spd-stairs-next" title={m ? `${m.name}: ${m.desc} ${m.rewardHint}` : d.boss ? 'A boss guards the floor below.' : 'No twist on the floor below.'}>
                {' '}→ {d.boss ? 'Guardian' : m ? m.name : 'Plain'}
              </span>
            );
          })()}
          {(() => {
            // found-this-floor tally, so nothing worth having gets left behind (#2585 item 11)
            const t = eng.getFloorTally();
            return (
              <span className="spd-stairs-tally">
                <UiIcon name="bag" size={14} />{t.items} <UiIcon name="gold" size={14} />{t.gold}
                {t.leftBehind > 0 && <span className="spd-stairs-left"> · {t.leftBehind} left</span>}
                {state.bounty && state.bounty.depth === state.currentDepth && (
                  <span className={`spd-stairs-bounty spd-bounty-${state.bounty.status}`}>
                    {' '}· {state.bounty.status === 'done' ? '✓' : state.bounty.status === 'failed' ? '✗' : '…'} bounty
                  </span>
                )}
              </span>
            );
          })()}
        </button>
      )}
      {eng.isNearQuestNpc() && (
        <button className="spd-btn spd-btn-accent spd-quest-talk spd-act spd-act-env" data-interact title={`Talk to ${floor?.questNpc?.npcName ?? 'NPC'}`} onClick={() => setModal('quest')}>
          <UiIcon name="chat" size={14} /> <span>Talk to {floor?.questNpc?.npcName ?? 'NPC'}</span>
        </button>
      )}
      {staff && (
        <ActButton kind="spell" icon="bolt" label="Staff" title="Cast from your staff" charges={{ n: staff.charges ?? 0, max: staff.maxCharges ?? 4 }}
          why={getActionUnavailableReason({ charges: staff.charges ?? 0, maxCharges: staff.maxCharges ?? 4 })} onWhy={flashToast}
          onClick={() => setTargetMode({ kind: 'zap', itemId: staff.id })} />
      )}
      {cloak && (
        <ActButton kind="spell" icon="sneak" label="Cloak" title="Vanish for a few turns" charges={{ n: cloak.charges ?? 0, max: cloak.maxCharges ?? 5 }}
          why={getActionUnavailableReason({ charges: cloak.charges ?? 0, maxCharges: cloak.maxCharges ?? 5 })} onWhy={flashToast}
          onClick={() => { dispatchCoopOrLocal({ type: 'activate_cloak' }, () => eng.activateCloak()); }} />
      )}
      {bow && (
        <button className="spd-btn spd-btn-accent spd-act spd-act-art" onClick={() => setTargetMode({ kind: 'zap', itemId: bow.id })}>
          <UiIcon name="target" size={14} /> Thornwood Bow
        </button>
      )}
      {hero.maxWeaponCharges > 0 && (() => {
        const art = eng.getWeaponArtInfo();
        const floorNow = eng.getFloor();
        const legalFoes = weaponArtTargets(floorNow, hero, art.range, eng.getVisibleEnemies());
        const coopAllies = coopState && !coopState.match
          ? Object.values(coopState.heroes).filter((h) => h.id !== hero.id && !h.dead && h.hp > 0)
          : undefined;
        // a match has no Moments: there an art is worth the same every time
        const momentFoe = coopState?.match ? null : pickWeaponArtMomentTarget(floorNow, hero, art.range, legalFoes, {
          isSurprise: (e) => willSurpriseAttack(floorNow, hero, e),
          allies: coopAllies,
        });
        const momentReady = hero.weaponCharges > 0 && Boolean(momentFoe);
        return (
          <ActButton kind="art" icon="sword" label={art.name}
            note={momentReady ? '×1.8' : undefined}
            title={`${art.name} (G): ${coopState?.match ? `in a match always ${Math.round(WEAPON_ART_MATCH_MULT[art.family] * 100)}% damage.` : art.summary}${momentFoe ? ` — Moment ready on ${momentFoe.name}!` : ''}`} keycap="G"
            charges={{ n: hero.weaponCharges, max: hero.maxWeaponCharges }}
            why={getActionUnavailableReason({ charges: hero.weaponCharges, maxCharges: hero.maxWeaponCharges })} onWhy={flashToast}
            onClick={() => startWeaponArtRef.current(eng)} />
        );
      })()}
      {kicks.length > 0 && (
        <button
          className="spd-btn spd-act spd-act-art"
          title="Kick (K): shove an adjacent foe into walls, foes, traps, lava or chasms"
          onClick={() => startKick(eng)}
        >
          <UiIcon name="kick" /> Kick
          <span className="spd-act-note">{kicks.length === 1 ? kicks[0].outcome.label : `${kicks.length} targets`}</span>
          <kbd className="spd-keycap">K</kbd>
        </button>
      )}
      {!spectating && (coopState
        ? !coopState.match && !coopState.settings.bossRush && !coopState.rush && !coopState.settings.endless && coopState.settings.maxDepth === 5
          && coopState.status === 'playing' && coopState.currentDepth === 5 && !hero.expeditionUpgrade
        : eng.expeditionUpgradeAvailable()) && (
        <button type="button" className="spd-btn spd-act" onClick={() => setModal('hero')}>Choose expedition upgrade</button>
      )}
      {!coopState?.match && !hasStatus(hero.statuses, 'braced') && (marksOnHero(eng.getFloor(), hero).length > 0 || eng.getVisibleEnemies().some((e) => !e.isAlly && e.aiState !== 'sleeping' && Math.max(Math.abs(e.x - hero.x), Math.abs(e.y - hero.y)) <= 3)) && (
        <button
          className="spd-btn spd-act spd-act-art"
          title={marksOnHero(eng.getFloor(), hero)[0]
            ? `Brace (Y): ${marksOnHero(eng.getFloor(), hero)[0].name}'s marked blow is coming. Braced, you take 45% less${marksOnHero(eng.getFloor(), hero)[0].isBoss ? '' : ' and it is left open to your next strike'}`
            : 'Brace (Y): spend a turn; the next blow from the front within 2 turns deals 45% less'}
          onClick={() => void dispatchCoopOrLocal({ type: 'brace' }, () => eng.brace())}
        >
          <UiIcon name="shield" /> Brace
          {hero.heroClass !== 'cleric' && eng.state.currentDepth === 5 && hero.expeditionUpgrade && !hero.expeditionUpgrade.used && (
            <span className="spd-act-note">{hero.expeditionUpgrade.choice === 'shield' && torchFuel(hero) < EXPEDITION_OIL_COST
              ? 'Burn Brighter needs 15 oil' : EXPEDITION_UPGRADES[hero.expeditionUpgrade.choice].detail}</span>
          )}
          {marksOnHero(eng.getFloor(), hero)[0] && <span className="spd-act-note">{marksOnHero(eng.getFloor(), hero)[0].isBoss ? '−45%' : '−45%, opens it'}</span>}
          <kbd className="spd-keycap">Y</kbd>
        </button>
      )}
      {eng.getAjarDoors().map((d) => {
        const open = Boolean(getTile(eng.getFloor(), d.x, d.y)?.ajar);
        return (
          <button
            key={`ajar-${d.x}-${d.y}`}
            className="spd-btn spd-act spd-act-env"
            title={open ? 'Push the door to (N)' : 'Ease the door ajar (N): shots pass the gap, sight only straight through'}
            onClick={() => void dispatchCoopOrLocal({ type: 'crack_door', x: d.x, y: d.y }, () => eng.toggleDoorAjar(d.x, d.y))}
          >
            <UiIcon name="door" /> {open ? 'Push To' : 'Open a Crack'} <kbd className="spd-keycap">N</kbd>
          </button>
        );
      })}
      {eng.getClosableDoors().length > 0 && (
        <button
          className="spd-btn spd-act spd-act-env"
          title="Close Door (V): blocks sight and gas"
          onClick={() => void dispatchCoopOrLocal({ type: 'close_door' }, () => eng.closeDoor())}
        >
          <UiIcon name="door" /> Close Door <kbd className="spd-keycap">V</kbd>
        </button>
      )}
      {!coopState && (() => {
        const seal = eng.getAdjacentChallengeSeal();
        if (!seal) return null;
        const b = eng.getChallengeBargain(seal.id);
        if (!b) return null;
        return (
          <button
            className="spd-btn spd-btn-accent spd-act spd-act-env"
            data-interact
            onClick={() => {
              setChallengeId(seal.id);
              setModal('challenge');
            }}
          >
            {b.icon} {b.name}
          </button>
        );
      })()}
      {(() => {
        const met = eng.getAdjacentMeeting();
        const def = met && meetingDef(met.id);
        return def && (
          <button className="spd-btn spd-btn-accent spd-act spd-act-env" data-interact data-testid="meeting-open" onClick={() => setModal('meeting')}>
            {def.icon} {def.name}
          </button>
        );
      })()}
      {(() => {
        const sh = eng.getAdjacentShrine();
        if (!sh) return null;
        const sm = SHRINE_META[sh.kind];
        return (
          <button className="spd-btn spd-btn-accent spd-act spd-act-env" data-interact onClick={() => setModal('shrine')}>
            {sm.icon} {sm.name}
            {!compactHud && <kbd className="spd-keycap">{keyLabel(keysFor('stairs', prefs.keyBindings)[0])}</kbd>}
          </button>
        );
      })()}
      {tome && (
        <ActButton kind="spell" icon="spark" label="Ember Psalter" title="Read a verse from the psalter" charges={{ n: tome.charges ?? 0, max: tome.maxCharges ?? 5 }}
          why={getActionUnavailableReason({ charges: tome.charges ?? 0, maxCharges: tome.maxCharges ?? 5 })} onWhy={flashToast}
          onClick={() => setTargetMode({ kind: 'zap', itemId: tome.id })} />
      )}
      {eng.isNearAlchemyPot() && (
        <button className="spd-btn spd-btn-accent spd-act spd-act-env" data-interact onClick={() => setModal('alchemy')}>
          <UiIcon name="potion" size={14} /> Alchemy pot
        </button>
      )}
      {eng.isInShop() && (
        <button data-spd-shop className="spd-btn spd-btn-accent spd-act spd-act-env" data-interact onClick={() => setModal('shop')}>
          <UiIcon name="gold" size={14} /> Shop
        </button>
      )}
      {hero.dewVial > 0 && (
        <button
          className="spd-btn spd-act spd-act-item"
          onClick={() => {
            dispatchCoopOrLocal({ type: 'drink_dew' }, () => eng.drinkDewVial());
          }}
        >
          <UiIcon name="potion" size={14} /> Aether ({hero.dewVial}/{hero.maxDewVial})
        </button>
      )}
      {(() => {
        const keg = kegShot(eng.getFloor(), hero);
        const missile = keg && missileFor(hero);
        if (!keg || !missile) return null;
        return (
          <button
            className="spd-btn spd-btn-accent spd-act spd-act-item"
            title={`Throw ${missile.name} at the powder keg: about ${kegDamage(eng.getFloor().depth)} damage and fire to everything beside it`}
            onClick={() => {
              stopAutoWalk();
              if (warnAboutMates(eng, { kind: 'throw', itemId: missile.id }, keg.x, keg.y)) return;
              setTargetMode(null);
              void dispatchCoopOrLocal({ type: 'throw_item', itemId: missile.id, tx: keg.x, ty: keg.y }, () => eng.throwItem(missile.id, keg.x, keg.y));
            }}
          >
            <UiIcon name="target" size={16} /> Hit keg <span className="spd-act-note">{keg.foes === 1 ? '1 foe' : `${keg.foes} foes`}</span>
          </button>
        );
      })()}
      {(() => {
        const qt = eng.getQuickThrowOption();
        if (!qt) return null;
        return (
          <button
            className="spd-btn spd-btn-accent spd-act spd-act-item"
            title={`Quick Throw ${qt.item.name} at ${qt.enemy.name} (${qt.hitChance}% hit)`}
            onClick={() => {
              dispatchCoopOrLocal(
                { type: 'throw_item', itemId: qt.item.id, tx: qt.enemy.x, ty: qt.enemy.y },
                () => eng.throwItem(qt.item.id, qt.enemy.x, qt.enemy.y)
              );
            }}
          >
            <UiIcon name="target" size={16} /> Throw {qt.item.name.split(' ').slice(-1)[0]} ({qt.hitChance}%)
            {!compactHud && <kbd className="spd-keycap">{keyLabel(keysFor('quickThrow', prefs.keyBindings)[0])}</kbd>}
          </button>
        );
      })()}
    </div>
  );
}
