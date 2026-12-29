import { InventoryModal } from './Backpack';
import React from 'react';
import type { GameEngine } from '../core/engine';
import type {
  ChallengeId,
  GameState,
  HeroClass,
  Item,
} from '../core/types';
import type { CoopGameState, LobbyState, PlayerCommand } from '../core/coopTypes';
import type { CoopClient } from '../net/coopClient';
import { ABYSSAL_CACHE_DEFS } from '../core/bounty';
import { ITEM_TEMPLATES } from '../core/content';
import { EDGE_BY_ID } from '../core/loot';
import { relicSlots } from '../core/relics';
import { floorNumber } from '../core/runStats';
import { boardOmens, rankedBoardForSeed, weeklySeed } from '../core/rankedRun';
import { canShare, setupOf, type RunSetup } from '../core/runCode';
import type { RunRecord } from '../core/runRecord';
import {
  getDailySeed,
  savePrefs,
  shouldShowConventionalDepth,
  type SlotMark,
  type UserPreferences,
} from '../save/storage';
import { loadProfile } from '../save/profile';
import type { Settlement } from '../save/settle';
import { BUILD_ID } from '../buildInfo';
import { ARRIVAL_LINES } from './floorFeel';
import type { HudLayoutPrefs } from './hudLayout';
import { createReplayBundle, type ReplayFrame } from './replayViewer';
import { LookAround, ProblemReport } from './AccessPanels';
import { CoopLobbyModal, TradeModal } from './CoopModal';
import { ItemIcon } from './ItemIcon';
import { LastingChoice } from './LastingChoice';
import { MeetingModal } from './MeetingModal';
import {
  AlchemyModal,
  ChallengeModal,
  DebugModal,
  HeroSelectModal,
  HeroStatsModal,
  JournalModal,
  LevelUpChoiceModal,
  QuestNpcModal,
  ShopModal,
  ShortcutsModal,
  ShrineModal,
  StationModal,
  type CoopNetDiagnostics,
  type RunTrial,
} from './Modals';
import { PrepModal } from './PrepModal';
import { RelicDraft } from './RelicDraft';
import { RulesReference } from './RulesReference';
import { CrownChoice, DeathScene, EndingScene } from './RunEnd';
import { RunSummary } from './RunSummary';
import { Descent } from './Sanctuary';
import { HearthSandboxModal, ReplayViewerModal, SeedSharePanel } from './Section10Panels';
import { ReturnCard } from './SessionCards';
import { SettingsModal } from './SettingsModal';
import { TestMapPanel, type TestPlacement, type TestSpawnSpec } from './TestMapPanel';
import { UiIcon } from './UiIcon';
import { InscriptionReader } from './WorldUi';
import type { ActiveModal } from './blockingModal';
import type { TargetMode } from './targeting';

export interface AbandonAskState {
  className: string;
  depth: number;
  level: number;
  onOk: () => void;
}

export interface LateRunState {
  floor: number;
  turn: number;
  use: () => void;
  drop: () => void;
}

export interface PromptHostProps {
  eng: GameEngine | null;
  state: GameState | undefined;
  hero: GameState['hero'] | undefined;
  floor: GameState['floors'][number] | undefined;
  classDefName: string;
  ready: boolean;
  modal: ActiveModal;
  setModal: React.Dispatch<React.SetStateAction<ActiveModal>>;
  setTargetMode: React.Dispatch<React.SetStateAction<TargetMode>>;
  coopState: CoopGameState | null;
  coopLobby: LobbyState | null;
  coopClient: CoopClient | null;
  coopServerUrl: string;
  setCoopServerUrl: (url: string) => void;
  coopConnected: boolean;
  autoCoopRoomCode?: string;
  roomSlotKey: string;
  maxDepth: number;
  testMap: boolean;
  isDevDebug: boolean;
  prefs: UserPreferences;
  setPrefs: React.Dispatch<React.SetStateAction<UserPreferences>>;
  hudLayout: HudLayoutPrefs;
  onHudLayoutChange: (next: HudLayoutPrefs) => void;
  achievements: string[];
  history: RunRecord[];
  journalTab: 'history' | undefined;
  setJournalTab: React.Dispatch<React.SetStateAction<'history' | undefined>>;
  abandonAsk: AbandonAskState | null;
  setAbandonAsk: React.Dispatch<React.SetStateAction<AbandonAskState | null>>;
  asideMark: SlotMark | null;
  markText: (m: { heroClass: string; floor: number; turn: number }) => string;
  onPutAside: (go: () => void) => Promise<void>;
  onBackToAside: () => Promise<void>;
  onConfirmAbandon: (onOk: () => void) => void;
  onRestart: (
    newClass?: HeroClass,
    challenges?: ChallengeId[],
    forcedSeed?: string,
    newDifficulty?: 'normal' | 'hard',
    newAscension?: number,
    newMaxDepth?: number,
    newHeroic?: boolean,
    newBossRush?: boolean,
    newTrial?: RunTrial
  ) => void;
  onStartSetup: (s: RunSetup, cls?: HeroClass) => void;
  titleOpen: boolean;
  setTitleOpen: React.Dispatch<React.SetStateAction<boolean>>;
  onPlayUiSound: () => void;
  descent: { region: string; depth: number } | null;
  onFinishDescent: () => void;
  arrival: { region: string; regionId: string } | null;
  lateRun: LateRunState | null;
  backAfter: SlotMark | null;
  setBackAfter: React.Dispatch<React.SetStateAction<SlotMark | null>>;
  relicKey: string;
  putOff: string;
  setPutOff: React.Dispatch<React.SetStateAction<string>>;
  edgeKey: string;
  putOffEdge: string;
  setPutOffEdge: React.Dispatch<React.SetStateAction<string>>;
  levelUpDismissed: boolean;
  setLevelUpDismissed: React.Dispatch<React.SetStateAction<boolean>>;
  stationId: string | null;
  onStepPastStation: (stationId: string) => void;
  challengeId: string | null;
  sandboxOpen: boolean;
  setSandboxOpen: React.Dispatch<React.SetStateAction<boolean>>;
  replayOpen: boolean;
  setReplayOpen: React.Dispatch<React.SetStateAction<boolean>>;
  replayFrames: ReplayFrame[];
  partyInspectId: string | null;
  isMate: (cs: CoopGameState, myId: string, id: string) => boolean;
  testPanel: boolean;
  setTestPanel: React.Dispatch<React.SetStateAction<boolean>>;
  testSpec: TestSpawnSpec;
  setTestSpec: React.Dispatch<React.SetStateAction<TestSpawnSpec>>;
  testPlacement: TestPlacement;
  setTestPlacement: React.Dispatch<React.SetStateAction<TestPlacement>>;
  coopDiag: CoopNetDiagnostics;
  showCoopDiagOverlay: boolean;
  setShowCoopDiagOverlay: React.Dispatch<React.SetStateAction<boolean>>;
  onRequestCoopSync: () => Promise<void>;
  chasmPrompt: boolean;
  setChasmPrompt: React.Dispatch<React.SetStateAction<boolean>>;
  showEndModal: boolean;
  setShowEndModal: React.Dispatch<React.SetStateAction<boolean>>;
  settlement: Settlement | null;
  bestItem: Item | null;
  onEndless: () => void;
  onEndlessRush?: () => void;
  onCoopEndless?: () => void;
  onOpenRoomResults?: () => void;
  onToast: React.Dispatch<React.SetStateAction<{ text: string; tone: 'warn' | 'danger'; kind?: 'torch' } | null>>;
  onConnectCoop: () => void;
  onDispatchCoopOrLocal: (cmd: PlayerCommand, localFn: () => void) => Promise<{ ok: boolean; error?: string }>;
  onSyncAndSave: () => void;
  onForceRefresh: () => void;
  onFlushSave: () => Promise<void>;
  onSetSavesOpen: (open: boolean) => void;
  onTileClick: (x: number, y: number) => void;
  /** Optional slot for Sanctuary rendered inline by App.tsx so existing source-wiring guards remain intact. */
  sanctuarySlot?: React.ReactNode;
}

/**
 * Centralized modal & prompt stack host extracted from `App.tsx` (TW-107).
 * Renders gameplay modals, choice drafts, confirmation prompts, pause menu,
 * sandbox/replay/co-op sheets, dev panels, and run-end scenes/summary.
 */
export const PromptHost: React.FC<PromptHostProps> = ({
  eng,
  state,
  hero,
  floor,
  classDefName,
  ready,
  modal,
  setModal,
  setTargetMode,
  coopState,
  coopLobby,
  coopClient,
  coopServerUrl,
  setCoopServerUrl,
  coopConnected,
  autoCoopRoomCode,
  roomSlotKey,
  maxDepth,
  testMap,
  isDevDebug,
  prefs,
  setPrefs,
  hudLayout,
  onHudLayoutChange,
  achievements,
  history,
  journalTab,
  setJournalTab,
  abandonAsk,
  setAbandonAsk,
  asideMark,
  markText,
  onPutAside,
  onBackToAside,
  onConfirmAbandon,
  onRestart,
  onStartSetup,
  titleOpen,
  setTitleOpen,
  onPlayUiSound,
  descent,
  onFinishDescent,
  arrival,
  lateRun,
  backAfter,
  setBackAfter,
  relicKey,
  putOff,
  setPutOff,
  edgeKey,
  putOffEdge,
  setPutOffEdge,
  levelUpDismissed,
  setLevelUpDismissed,
  stationId,
  onStepPastStation,
  challengeId,
  sandboxOpen,
  setSandboxOpen,
  replayOpen,
  setReplayOpen,
  replayFrames,
  partyInspectId,
  isMate,
  testPanel,
  setTestPanel,
  testSpec,
  setTestSpec,
  testPlacement,
  setTestPlacement,
  coopDiag,
  showCoopDiagOverlay,
  setShowCoopDiagOverlay,
  onRequestCoopSync,
  chasmPrompt,
  setChasmPrompt,
  showEndModal,
  setShowEndModal,
  settlement,
  bestItem,
  onEndless,
  onEndlessRush,
  onCoopEndless,
  onOpenRoomResults,
  onToast,
  onConnectCoop,
  onDispatchCoopOrLocal,
  onSyncAndSave,
  onForceRefresh,
  onFlushSave,
  onSetSavesOpen,
  onTileClick,
  sanctuarySlot,
}) => {
  const inscription = floor?.inscription;
  const advanced = coopState ? !coopState.match && !coopState.settings.bossRush && !coopState.rush : Boolean(eng?.advancedProgression());
  const expeditionAvailable = Boolean(hero && (coopState
    ? advanced && coopState.status === 'playing' && coopState.currentDepth === 5 && coopState.settings.maxDepth === 5 && !coopState.settings.endless && !hero.expeditionUpgrade
    : eng?.expeditionUpgradeAvailable()));

  return (
    <>
      {eng && modal === 'inventory' && (
        <InventoryModal
          engine={eng}
          onOpenSwap={() => setModal('swap')}
          onClose={() => setModal('none')}
          onStartThrow={(id) => setTargetMode({ kind: 'throw', itemId: id })}
          onStartZap={(id) => setTargetMode({ kind: 'zap', itemId: id })}
          onCoopCommand={coopState ? (cmd) => onDispatchCoopOrLocal(cmd, () => {}) : undefined}
          onRefresh={() => {
            onSyncAndSave();
            onForceRefresh();
          }}
        />
      )}
      {eng && modal === 'quest' && (
        <QuestNpcModal
          engine={eng}
          onCoopCommand={coopState ? (cmd) => onDispatchCoopOrLocal(cmd, () => {}) : undefined}
          onClose={() => setModal('none')}
          onRefresh={() => {
            onSyncAndSave();
            onForceRefresh();
          }}
        />
      )}
      {hero && modal === 'classSelect' && (
        <HeroSelectModal
          current={hero.heroClass}
          challenges={state && rankedBoardForSeed(state.config.seed) ? [] : state?.config.challenges}
          difficulty={state?.config.difficulty}
          ascensionLevel={state?.config.ascensionLevel ?? 0}
          maxDepth={state?.config.maxDepth ?? maxDepth}
          origin={state?.config.origin}
          aids={state?.config.aids ?? prefs.aids}
          cloak={{
            id: prefs.heroTint,
            onPick: (id) =>
              setPrefs((p) => {
                const next = { ...p, heroTint: id };
                savePrefs(next);
                return next;
              }),
          }}
          achievements={achievements}
          onStartDaily={
            !coopState
              ? (cls) => onConfirmAbandon(() => onRestart(cls, [], getDailySeed(), 'normal', 0, 25, false, false, {}))
              : undefined
          }
          onStartCode={!coopState ? (s, cls) => onConfirmAbandon(() => onStartSetup(s, cls)) : undefined}
          onStartWeekly={
            !coopState
              ? (cls) =>
                  onConfirmAbandon(() =>
                    onRestart(cls, boardOmens(weeklySeed()), weeklySeed(), 'normal', 0, 25, false, false, {})
                  )
              : undefined
          }
          classOnly={Boolean(coopState)}
          onSelect={(cls, challenges, diff, ascLvl, nextDepth, heroic, bossRush, customSeed, trial) => {
            if (coopState) {
              void onDispatchCoopOrLocal({ type: 'switch_class', heroClass: cls }, () => {});
            } else {
              if (!trial?.practice && !trial?.scenario) setPrefs((p) => ({ ...p, aids: trial?.aids ?? [] }));
              onConfirmAbandon(() =>
                onRestart(cls, challenges, customSeed, diff, ascLvl, nextDepth, heroic, bossRush, trial)
              );
            }
          }}
          onClose={() => setModal('none')}
        />
      )}
      {abandonAsk && (
        <div className="spd-modal-backdrop spd-confirm-backdrop" data-testid="abandon-confirm">
          <div className="spd-modal spd-confirm" role="alertdialog" aria-modal="true" aria-labelledby="spd-abandon-title">
            <div className="spd-modal-head">
              <h3 id="spd-abandon-title">Abandon this run?</h3>
            </div>
            <p className="spd-hint-line">
              Your {abandonAsk.className} on floor {abandonAsk.depth} (level {abandonAsk.level}) will be lost if you
              abandon it.{' '}
              {asideMark ? (
                <>Another run is already set aside ({markText(asideMark)}), and there is room for one.</>
              ) : (
                'Or set it aside, and come back to it from the main menu.'
              )}
            </p>
            <div className="spd-confirm-actions">
              <button className="spd-btn" autoFocus onClick={() => setAbandonAsk(null)}>
                Keep playing
              </button>
              {!asideMark && !coopState && !testMap && (
                <button
                  className="spd-btn spd-btn-accent"
                  data-testid="set-aside"
                  onClick={() => {
                    const go = abandonAsk.onOk;
                    setAbandonAsk(null);
                    void onPutAside(go);
                  }}
                >
                  Set it aside
                </button>
              )}
              <button
                className="spd-btn spd-btn-danger"
                onClick={() => {
                  const go = abandonAsk.onOk;
                  setAbandonAsk(null);
                  go();
                }}
              >
                Abandon run
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Party Boss Rush draft (#2589 item 6): each hero picks 1 of 3; the party moves on when everyone has */}
      {coopState && coopState.status === 'playing' && (() => {
        const myId = coopClient?.playerId ?? '';
        const mine = coopState.rush?.drafts[myId] ?? [];
        const waiting = coopState.rush
          ? coopState.heroOrder.filter((id) => (coopState.rush!.drafts[id]?.length ?? 0) > 0 && !coopState.heroes[id]?.dead)
          : [];
        if (!coopState.rush || (mine.length === 0 && waiting.length === 0)) return null;
        return (
          <div className="spd-modal-backdrop">
            <div className="spd-modal spd-rush-draft" data-testid="coop-rush-draft">
              <div className="spd-modal-head">
                <h3>
                  <UiIcon name="sword" size={20} /> Party Boss Rush: pick your reward ({coopState.rush.stage + 1} of 5)
                </h3>
              </div>
              {mine.length > 0 ? (
                <div className="spd-inv-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))' }}>
                  {mine.map((tid) => {
                    const t = ITEM_TEMPLATES[tid];
                    const preview = {
                      id: `draft-${tid}`,
                      templateId: tid,
                      name: t.name,
                      category: t.category,
                      quantity: 1,
                      level: 0,
                      identified: true,
                      stackable: t.stackable,
                      tier: t.tier,
                    } as unknown as Item;
                    return (
                      <button
                        key={tid}
                        className="spd-item-tile"
                        onClick={() => void onDispatchCoopOrLocal({ type: 'rush_pick', templateId: tid }, () => {})}
                      >
                        <ItemIcon item={preview} displayColor={t.color} size={30} />
                        <strong>
                          {t.name}
                          {tid === 'potion_healing' ? ' ×3' : tid === 'scroll_upgrade' ? ' ×2' : ''}
                        </strong>
                        <span className="spd-hint-line">{t.description}</span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <p className="spd-hint-line">
                  Waiting for {waiting.map((id) => coopState.heroes[id]?.playerName ?? 'a teammate').join(', ')} to pick…
                </p>
              )}
            </div>
          </div>
        );
      })()}
      {sanctuarySlot}
      {descent && <Descent region={descent.region} depth={descent.depth} onDone={onFinishDescent} />}
      {arrival && !descent && state?.status === 'playing' && (
        <div className="spd-arrival" role="status" data-testid="arrival-card">
          <span className="spd-arrival-kicker">Floor 1 · {arrival.region}</span>
          <strong className="spd-arrival-line">
            {ARRIVAL_LINES[arrival.regionId] ?? 'The dark goes on further than your light.'}
          </strong>
          <span className="spd-arrival-rule" aria-hidden="true">
            <UiIcon name="torch" size={14} />
          </span>
          <span className="spd-arrival-goal">
            Find the stairs down. Keep the flame fed: oil flasks, and the cold sconces on the walls.
          </span>
        </div>
      )}
      {ready && lateRun && (
        <div className="spd-modal-backdrop">
          <div className="spd-modal spd-confirm" role="alertdialog" aria-modal="true" aria-label="Your earlier run has loaded" data-testid="late-run">
            <div className="spd-modal-head">
              <h3>Your earlier run has loaded</h3>
            </div>
            <p className="spd-hint-line">
              It is on floor {lateRun.floor}, turn {lateRun.turn}. Only one of the two can go on. Nothing has been
              written over it.
            </p>
            <div className="spd-confirm-actions">
              <button className="spd-btn" onClick={lateRun.drop}>
                Keep the new run
              </button>
              <button className="spd-btn spd-btn-accent" autoFocus onClick={lateRun.use}>
                Go back to it
              </button>
            </div>
          </div>
        </div>
      )}
      {ready && backAfter && eng && state?.status === 'playing' && !titleOpen && modal === 'none' && (
        <ReturnCard engine={eng} mark={backAfter} onClose={() => setBackAfter(null)} />
      )}
      {/* Round 2 relics: after a boss, pick 1 of 3 (each helps and costs); a full slot asks which to give up */}
      {eng && state?.status === 'playing' && modal === 'none' && relicKey && putOff !== relicKey && (
        <RelicDraft
          offer={state.hero.relicOffer!}
          held={state.hero.runRelics ?? []}
          slots={relicSlots(state.hero)}
          onPick={(rid, replace) =>
            void onDispatchCoopOrLocal({ type: 'choose_relic', relicId: rid, replaceId: replace }, () =>
              eng.chooseRelic(rid, replace)
            )
          }
          onLater={() => setPutOff(relicKey)}
        />
      )}
      {eng &&
        state?.status === 'playing' &&
        modal === 'none' &&
        (!relicKey || putOff === relicKey) &&
        !state.boonOffer?.length &&
        !descent &&
        state.hero.prepOffer && (
          <PrepModal
            offer={state.hero.prepOffer}
            onPick={(choice) => void onDispatchCoopOrLocal({ type: 'choose_prep', choice }, () => eng.choosePrep(choice))}
          />
        )}
      {/* Round 2 upgrade edges: at +2 and +4 a weapon or armor takes one of two edges */}
      {eng &&
        state?.status === 'playing' &&
        modal === 'none' &&
        (!relicKey || putOff === relicKey) &&
        edgeKey &&
        putOffEdge !== edgeKey &&
        (() => {
          const { itemId, options } = state.hero.edgeOffer!;
          const it = [state.hero.equipment.weapon, state.hero.equipment.armor, ...state.hero.inventory].find(
            (i) => i?.id === itemId
          );
          return (
            <LastingChoice
              title="Choose an edge"
              icon="spark"
              testId="edge-draft"
              intro={
                it
                  ? `${eng.getDisplayName(it)} can take an edge. It keeps the one you choose for good.`
                  : 'Your gear keeps the edge you choose.'
              }
              options={options.flatMap((eid) => {
                const ed = EDGE_BY_ID.get(eid);
                return ed ? [{ id: eid, name: ed.name, icon: ed.icon, lines: [ed.text] }] : [];
              })}
              verb={(n) => `Take ${n}`}
              onChoose={(eid) =>
                void onDispatchCoopOrLocal({ type: 'choose_edge', itemId, edge: eid }, () => eng.chooseEdge(itemId, eid))
              }
              onLater={() => setPutOffEdge(edgeKey)}
            />
          );
        })()}
      {/* Abyssal Cache: 3-choice reward on completing a live Endless Floor Contract */}
      {eng && state?.status === 'playing' && modal === 'none' && (state.hero.abyssalCacheOffer?.length ?? 0) > 0 && (
        <div className="spd-modal-backdrop">
          <div className="spd-modal spd-rush-draft" role="dialog" aria-label="Abyssal Cache" data-testid="abyssal-cache-modal">
            <div className="spd-modal-head">
              <h3>🌀 Abyssal Cache — Contract Fulfilled</h3>
            </div>
            <p className="spd-hint-line">Choose one Abyssal reward from the Vault below:</p>
            <div className="spd-inv-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(175px, 1fr))' }}>
              {state.hero.abyssalCacheOffer!.map((optId) => {
                const opt = ABYSSAL_CACHE_DEFS[optId];
                return (
                  <button
                    key={opt.id}
                    className="spd-item-tile"
                    data-cache-id={opt.id}
                    onClick={() => {
                      void onDispatchCoopOrLocal({ type: 'choose_cache', cacheId: opt.id }, () => eng.chooseAbyssalCache(opt.id));
                    }}
                  >
                    <strong>{opt.icon} {opt.name}</strong>
                    <span className="spd-hint-line">{opt.desc}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
      {/* Boss Rush draft (#2585 item 8): pick 1 of 3 before each boss */}
      {eng && !coopState && state?.status === 'playing' && (state.rush?.draft.length ?? 0) > 0 && (
        <div className="spd-modal-backdrop">
          <div className="spd-modal spd-rush-draft">
            <div className="spd-modal-head">
              <h3>
                <UiIcon name="sword" size={20} /> Boss Rush: pick your reward ({(state.rush?.stage ?? 0) + 1}{state.config.endlessRush ? '' : ' of 5'})
              </h3>
            </div>
            <div className="spd-inv-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))' }}>
              {state.rush!.draft.map((tid) => {
                const t = ITEM_TEMPLATES[tid];
                const preview = {
                  id: `draft-${tid}`,
                  templateId: tid,
                  name: t.name,
                  category: t.category,
                  quantity: 1,
                  level: 0,
                  identified: true,
                  stackable: t.stackable,
                  tier: t.tier,
                } as unknown as Item;
                return (
                  <button
                    key={tid}
                    className="spd-item-tile"
                    onClick={() => {
                      eng.pickRushDraft(tid);
                      onSyncAndSave();
                    }}
                  >
                    <ItemIcon item={preview} displayColor={t.color} size={30} />
                    <strong>
                      {t.name}
                      {tid === 'potion_healing' ? ' ×3' : tid === 'scroll_upgrade' ? ' ×2' : ''}
                    </strong>
                    <span className="spd-hint-line">{t.description}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
      {eng && modal === 'none' && !levelUpDismissed && (hero?.pendingLevelUpChoices?.length ?? 0) > 0 && state?.status === 'playing' && (
        <LevelUpChoiceModal
          engine={eng}
          onChoose={(tid) => {
            if (coopState) void onDispatchCoopOrLocal({ type: 'spend_talent', talentId: tid }, () => {});
            else {
              eng.chooseLevelUpTalent(tid);
              onSyncAndSave();
            }
          }}
          onDismiss={() => setLevelUpDismissed(true)}
        />
      )}
      {eng && modal === 'alchemy' && (
        <AlchemyModal
          engine={eng}
          onCoopCommand={coopState ? (cmd) => onDispatchCoopOrLocal(cmd, () => {}) : undefined}
          onClose={() => setModal('none')}
          onRefresh={() => {
            onSyncAndSave();
            onForceRefresh();
          }}
        />
      )}
      {eng && modal === 'shop' && (
        <ShopModal
          engine={eng}
          onCoopCommand={coopState ? (cmd) => onDispatchCoopOrLocal(cmd, () => {}) : undefined}
          onClose={() => setModal('none')}
          onRefresh={() => {
            onSyncAndSave();
            onForceRefresh();
          }}
        />
      )}
      {eng && modal === 'station' && stationId && (
        <StationModal
          offer={eng.getStationOffer(stationId)}
          onUse={() =>
            void onDispatchCoopOrLocal({ type: 'use_station', stationId }, () =>
              eng.getFloor().campfires?.some((c) => c.id === stationId)
                ? eng.tradeAtCampfire(stationId)
                : eng.activateStation(stationId)
            )
          }
          onPast={() => onStepPastStation(stationId)}
          onClose={() => setModal('none')}
        />
      )}
      {eng && modal === 'challenge' && challengeId && (
        <ChallengeModal
          engine={eng}
          challengeId={challengeId}
          onClose={() => setModal('none')}
          onRefresh={() => {
            onSyncAndSave();
            onForceRefresh();
          }}
        />
      )}
      {eng && modal === 'meeting' && (() => {
        const met = eng.getAdjacentMeeting();
        if (!met) return null;
        return (
          <MeetingModal
            engine={eng}
            meeting={met}
            onClose={() => setModal('none')}
            onAnswer={(choice) => {
              void onDispatchCoopOrLocal({ type: 'meeting', choice }, () => eng.answerMeeting(choice));
              setModal('none');
              if (!coopState) {
                onSyncAndSave();
                onForceRefresh();
              }
            }}
          />
        );
      })()}
      {eng && modal === 'shrine' && (() => {
        const sh = eng.getAdjacentShrine();
        if (!sh) return null;
        return (
          <ShrineModal
            engine={eng}
            shrine={sh}
            onCoopAccept={
              coopState
                ? (id, grand) => void onDispatchCoopOrLocal({ type: 'use_shrine', shrineId: id, grand }, () => {})
                : undefined
            }
            onClose={() => setModal('none')}
            onRefresh={() => {
              onSyncAndSave();
              onForceRefresh();
            }}
          />
        );
      })()}
      {eng && modal === 'hero' && (
        <HeroStatsModal
          engine={eng}
          advancedProgression={advanced}
          expeditionAvailable={expeditionAvailable}
          onCoopCommand={coopState ? (cmd) => onDispatchCoopOrLocal(cmd, () => {}) : undefined}
          onClose={() => setModal('none')}
          onRefresh={() => {
            onSyncAndSave();
            onForceRefresh();
          }}
        />
      )}
      {floor && inscription?.read && modal === 'inscription' && (
        <InscriptionReader
          floor={floor}
          mark={inscription}
          onClose={() => setModal('none')}
          onCodex={() => setModal('inscriptionCodex')}
        />
      )}
      {eng && (modal === 'journal' || modal === 'inscriptionCodex') && (
        <JournalModal
          engine={eng}
          openInscriptions={modal === 'inscriptionCodex'}
          openTab={journalTab}
          history={history}
          achievements={achievements}
          onClose={() => {
            setJournalTab(undefined);
            setModal('none');
          }}
          onReplaySeed={
            coopState
              ? undefined
              : (s) =>
                  onConfirmAbandon(() => {
                    setModal('none');
                    onStartSetup(s, hero?.heroClass);
                  })
          }
        />
      )}
      {modal === 'settings' && (
        <SettingsModal
          prefs={prefs}
          onChange={setPrefs}
          onClose={() => setModal('none')}
          hudLayout={hudLayout}
          onHudLayoutChange={onHudLayoutChange}
          aidsNote={!coopState || coopState.match ? undefined : coopState.currentDepth === 1 ? 'For your own hero, in this party too until it leaves the first floor. Nobody is told.' : 'Your aids are fixed for this run. A change counts from the next one.'}
          progress={
            coopState || testMap
              ? undefined
              : {
                  slotKey: roomSlotKey,
                  beforeExport: onFlushSave,
                  beforeImport: () => {
                    onSetSavesOpen(false);
                  },
                  onImported: () => window.location.reload(),
                  onRefused: () => {
                    onSetSavesOpen(true);
                  },
                }
          }
        />
      )}
      {modal === 'shortcuts' && <ShortcutsModal bindings={prefs.keyBindings} onClose={() => setModal('none')} />}
      {modal === 'look' && state && eng && (
        <LookAround
          state={state}
          look={eng}
          onClose={() => setModal('none')}
          onWalk={(x, y) => {
            setModal('none');
            onTileClick(x, y);
          }}
        />
      )}
      {modal === 'report' && state && (
        <ProblemReport state={state} build={BUILD_ID} onClose={() => setModal('pause')} />
      )}
      {modal === 'rules' && (
        <RulesReference
          discoveredEnemies={state?.discoveredEnemies ?? []}
          chronicle={state?.chronicle}
          onClose={() => setModal('pause')}
        />
      )}
      {modal === 'pause' && (
        <div className="spd-modal-backdrop" onClick={() => setModal('none')} data-testid="pause-menu">
          <div className="spd-modal spd-pause" onClick={(e) => e.stopPropagation()}>
            <div className="spd-modal-head">
              <h3>Paused</h3>
            </div>
            {state && (
              <p className="spd-hint-line spd-pause-sub">
                {classDefName} · Level {state.hero.level} · Floor {floorNumber(state)}
                {shouldShowConventionalDepth(prefs) ? `/${state.config.maxDepth}` : ''} · Turn {state.turn}
                {coopState ? ' · Co-op keeps going while you are here' : ''}
              </p>
            )}
            <div className="spd-pause-list">
              <button className="spd-btn spd-btn-accent" autoFocus onClick={() => setModal('none')}>
                Resume
              </button>
              <button className="spd-btn" onClick={() => setModal('settings')}>
                <UiIcon name="settings" /> Settings
              </button>
              <button className="spd-btn" onClick={() => setModal('shortcuts')}>
                Controls &amp; shortcuts
              </button>
              <button className="spd-btn" onClick={() => setModal('rules')}>
                Rules &amp; bestiary codex
              </button>
              <button className="spd-btn" onClick={() => setModal('look')}>
                Look around
              </button>
              <button className="spd-btn" onClick={() => setModal('report')}>
                Report a problem
              </button>
              <button className="spd-btn" onClick={() => setModal('journal')}>
                <UiIcon name="journal" /> Journal &amp; bestiary
              </button>
              <button
                className="spd-btn"
                onClick={() => {
                  setModal('none');
                  setSandboxOpen(true);
                }}
              >
                Training courtyard
              </button>
              <button
                className="spd-btn"
                onClick={() => {
                  setModal('none');
                  setReplayOpen(true);
                }}
              >
                Watch or export replay
              </button>
              <button className="spd-btn" onClick={() => setModal('classSelect')}>
                {coopState ? 'Switch class' : 'New run…'}
              </button>
              {!coopState && !testMap && (
                <button
                  className="spd-btn"
                  data-testid="to-title"
                  onClick={() => {
                    void onFlushSave();
                    setTitleOpen(true);
                    setModal('none');
                  }}
                >
                  Main menu
                </button>
              )}
              {!coopState && state?.status === 'playing' && (
                <button
                  className="spd-btn spd-btn-danger"
                  onClick={() =>
                    onConfirmAbandon(() => {
                      setModal('none');
                      onRestart();
                    })
                  }
                >
                  Abandon run
                </button>
              )}
            </div>
            {state && !coopState && canShare(state.config) && <SeedSharePanel setup={setupOf(state.config)} />}
            <p className="spd-hint-line">Your run is saved as you play. Esc resumes.</p>
          </div>
        </div>
      )}
      {sandboxOpen && (
        <HearthSandboxModal heroClass={state?.hero.heroClass ?? 'warrior'} onClose={() => setSandboxOpen(false)} />
      )}
      {replayOpen && state && (
        <ReplayViewerModal bundle={createReplayBundle(state, replayFrames)} onClose={() => setReplayOpen(false)} />
      )}
      {modal === 'coop' && coopClient && (
        <CoopLobbyModal
          client={coopClient}
          serverUrl={coopServerUrl}
          onServerUrlChange={setCoopServerUrl}
          connected={coopConnected}
          lobby={coopLobby}
          defaultRoomCode={autoCoopRoomCode ?? (roomSlotKey.startsWith('room_') ? roomSlotKey.split('_')[1] : undefined)}
          onConnect={onConnectCoop}
          onClose={() => setModal('none')}
        />
      )}
      {modal === 'trade' && coopState && coopClient && hero && eng && (
        <TradeModal
          initialTargetId={partyInspectId ?? undefined}
          allies={coopState.heroOrder
            .filter((id) => id !== coopClient.playerId && isMate(coopState, coopClient.playerId, id))
            .map((id) => coopState.heroes[id])
            .filter((a) => a && !a.dead && Math.max(Math.abs(a.x - hero.x), Math.abs(a.y - hero.y)) <= 2)}
          items={hero.inventory}
          getDisplayName={(item) => eng.getDisplayName(item)}
          getDisplayColor={(item) => eng.getItemDisplayColor(item)}
          me={hero}
          onHand={(ally, itemId) => {
            const full =
              !ally.isBot &&
              [0, 1, 2, 3].every((i) => ally.quickslots[i] && ally.inventory.some((it) => it.id === ally.quickslots[i]));
            return onDispatchCoopOrLocal(
              full
                ? { type: 'party_ask', kind: 'hand', targetHeroId: ally.id, itemId }
                : { type: 'give_item', targetHeroId: ally.id, itemId, quick: true },
              () => {}
            );
          }}
          onGive={(targetHeroId, itemId, quantity) =>
            onDispatchCoopOrLocal({ type: 'give_item', targetHeroId, itemId, quantity }, () => {})
          }
          onClose={() => setModal('none')}
        />
      )}
      {eng && isDevDebug && testPanel && !coopState && (
        <TestMapPanel
          engine={eng}
          spec={testSpec}
          onSpec={setTestSpec}
          placement={testPlacement}
          onPlacement={setTestPlacement}
          onRefresh={() => {
            onSyncAndSave();
            onForceRefresh();
          }}
          onClose={() => {
            setTestPanel(false);
            setTestPlacement(null);
          }}
        />
      )}
      {eng && modal === 'debug' && isDevDebug && (
        <DebugModal
          engine={eng}
          onConclude={
            coopState
              ? undefined
              : () => {
                  setModal('none');
                  onSyncAndSave();
                  onForceRefresh();
                }
          }
          onOpenTestMap={
            coopState
              ? undefined
              : () => {
                  eng.debugLoadTestMap(eng.state.currentDepth);
                  setTestPanel(true);
                  setModal('none');
                  onSyncAndSave();
                  onForceRefresh();
                }
          }
          coopState={coopState}
          coopDiag={coopDiag}
          showCoopDiagOverlay={showCoopDiagOverlay}
          onToggleCoopDiagOverlay={() => setShowCoopDiagOverlay((v) => !v)}
          onRequestCoopSync={() => {
            void onRequestCoopSync();
          }}
          onClose={() => setModal('none')}
          onRefresh={() => {
            onSyncAndSave();
            onForceRefresh();
          }}
        />
      )}

      {/* Optional developer-only live multiplayer diagnostics overlay (hidden during normal play) */}
      {isDevDebug && showCoopDiagOverlay && coopState && (
        <div
          className="spd-card"
          data-testid="coop-dev-diagnostics"
          style={{
            position: 'absolute',
            left: 10,
            top: 10,
            zIndex: 45,
            pointerEvents: 'none',
            maxWidth: 360,
            padding: '8px 10px',
            fontSize: 'var(--spd-fs-sm)',
            fontFamily: 'monospace',
            background: 'rgba(10, 12, 16, 0.9)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
            <strong>DEV CO-OP DIAG · {coopState.roomCode}</strong>
            <button
              className="spd-btn"
              aria-label="Close diagnostics"
              style={{ padding: '1px 5px', pointerEvents: 'auto' }}
              onClick={() => setShowCoopDiagOverlay(false)}
            >
              <UiIcon name="close" size={12} />
            </button>
          </div>
          <div>
            mode={coopState.turnMode} T{coopState.turnId} rev={coopState.stateRevision ?? 0} F{coopState.currentDepth} t=
            {coopState.time.toFixed(1)}
          </div>
          <div>
            pkts={coopDiag.packetsReceived} eligible=[{(coopState.eligibleHeroIds ?? []).join(',')}]
          </div>
          {coopState.heroOrder.map((hid) => {
            const h = coopState.heroes[hid];
            if (!h) return null;
            return (
              <div key={hid} style={{ color: h.isBot ? 'var(--frost-hi)' : '#f8fafc', marginTop: 2 }}>
                {h.playerName.slice(0, 12)} @({h.x},{h.y}) {h.hp}/{h.maxHp}
                {h.botState
                  ? ` [${h.botState.mode}:${h.botState.objective?.kind ?? 'none'} s=${h.botState.stuckCount} rej=${h.botState.rejects ?? 0} pf=${h.botState.pathFails ?? 0}${h.personality ? ` ${h.personality}` : ''}${h.botState.orderId ? ' ord' : ''}]`
                  : ''}
                {h.botState?.lastDecisionReason ? (
                  <div style={{ opacity: 0.7, paddingLeft: 8 }}>{h.botState.lastDecisionReason.slice(0, 70)}</div>
                ) : null}
                {coopState.intents[hid] ? ` ->${coopState.intents[hid].label}` : ''}
              </div>
            );
          })}
        </div>
      )}

      {/* CHASM JUMP CONFIRMATION */}
      {eng && chasmPrompt && (
        <div className="spd-modal-backdrop" onClick={() => setChasmPrompt(false)}>
          <div className="spd-modal spd-overlay-end" onClick={(e) => e.stopPropagation()}>
            <h3 style={{ margin: 0, color: 'var(--blood-hi)' }}>
              <UiIcon name="warning" size={20} /> Jump into the Chasm?
            </h3>
            <p style={{ margin: 0, fontSize: 'var(--spd-fs-lg)', color: 'var(--bone)' }}>
              You are not levitating! Jumping drops you to Floor {floorNumber(eng.state) + 1} for ~35% max HP fall damage
              and bleeding.
            </p>
            <p style={{ margin: 0, fontSize: 'var(--spd-fs-lg)', color: 'var(--bone)' }}>{eng.previewFall()}</p>
            <div className="spd-action-row">
              <button
                className="spd-btn spd-btn-danger"
                onClick={() => {
                  setChasmPrompt(false);
                  eng.fallIntoChasm();
                  onSyncAndSave();
                }}
              >
                Jump Down
              </button>
              <button className="spd-btn" onClick={() => setChasmPrompt(false)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* THE CROWN: go, climb, or give it back where the run has earned that (endings.ts) */}
      {eng && state && !coopState && state.status === 'playing' && state.hasAmulet && !state.ascending && modal === 'none' && (
        <CrownChoice
          offer={eng.crownOffer()}
          onChoose={(c) => {
            if (c === 'climb') eng.beginAmuletAscent();
            else eng.claimAmuletVictory(c);
            onSyncAndSave();
          }}
        />
      )}

      {state && eng && state.status === 'dead' && !showEndModal && !coopState?.match && !prefs.reduceMotion && prefs.animMode !== 'instant' && (
        <DeathScene state={state} onDone={() => setShowEndModal(true)} />
      )}
      {state && eng && state.status === 'victory' && state.ending && !showEndModal && !coopState?.match && (
        <EndingScene
          state={state}
          still={prefs.reduceMotion || prefs.animMode === 'instant'}
          onDone={() => setShowEndModal(true)}
        />
      )}

      {/* VICTORY / DEFEAT RUN SUMMARY OVERLAY */}
      {state && eng && state.status !== 'playing' && showEndModal && modal === 'none' && !coopState?.match && (
        <RunSummary
          state={state}
          eng={eng}
          settlement={settlement}
          bestItem={bestItem}
          prefs={prefs}
          coopState={coopState}
          coopServerUrl={coopServerUrl}
          aside={asideMark ? { what: markText(asideMark), onBack: () => void onBackToAside() } : undefined}
          onEndless={onEndless}
          onEndlessRush={onEndlessRush}
          onCoopEndless={onCoopEndless}
          onAgain={() => onRestart(state.hero.heroClass)}
          onReplay={() =>
            canShare(state.config)
              ? onStartSetup(setupOf(state.config))
              : onRestart(state.hero.heroClass, state.config.challenges, state.config.seed)
          }
          onPractice={(stage) =>
            onRestart(state.hero.heroClass, [], undefined, state.config.difficulty, 0, 25, false, false, {
              practice: stage,
            })
          }
          onNewRun={() => setModal('classSelect')}
          onJournal={() => setModal('journal')}
          onOpenRoomResults={
            onOpenRoomResults
              ? () => {
                  setShowEndModal(false);
                  onOpenRoomResults();
                }
              : undefined
          }
          onToast={onToast}
        />
      )}
    </>
  );
};
