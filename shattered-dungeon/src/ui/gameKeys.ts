/** What the keyboard and the gamepad do: one table of keys (keymap.ts), read here; App.tsx says what each action means. */
import { useEffect, type Dispatch, type RefObject, type SetStateAction } from 'react';
import type { GameEngine } from '../core/engine';
import { findWaitAttackStep } from '../core/combatTactics';
import type { CoopGameState, PlayerCommand } from '../core/coopTypes';
import { isWearable, ownItem, slotOf } from '../core/equipment';
import type { DungeonRenderer } from '../render/scene';
import type { UserPreferences } from '../save/storage';
import { isGameplayKeyBlocked, resolveEscapeAction, type ActiveModal } from './blockingModal';
import { isTip, moveFocus, moveFocusGrid, topDialog, windowInWay } from './focusNav';
import { healPotionFor } from './healPotion';
import { nextHeldWalkDeadline } from './heldWalk';
import { actionForKey, moveForKey } from './keymap';
import type { TargetMode } from './targeting';

type Now<T> = RefObject<T>;

/** What App.tsx lends the handlers. Refs, because a key can arrive between two drawings of the page. */
export interface GameInput {
  engineRef: Now<GameEngine | null>;
  rendererRef: Now<DungeonRenderer | null>;
  coopStateRef: Now<CoopGameState | null>;
  prefsRef: Now<UserPreferences>;
  rootRef: Now<HTMLDivElement | null>;
  readyRef: Now<boolean>;

  // what is open
  titleOpen: boolean;
  modal: ActiveModal;
  setModal: (m: ActiveModal) => void;
  targetModeRef: Now<TargetMode>;
  setTargetMode: (m: TargetMode) => void;
  /** Only told apart from null: a new one makes the handlers afresh. */
  pingMode: unknown;
  orderMode: unknown;
  photoModeRef: Now<boolean>;
  setPhotoModeOn: (on: boolean) => void;
  sandboxOpenRef: Now<boolean>;
  setSandboxOpen: (on: boolean) => void;
  replayOpenRef: Now<boolean>;
  setReplayOpen: (on: boolean) => void;
  abandonAskRef: Now<unknown>;
  setAbandonAsk: (ask: null) => void;
  levelUpOpenRef: Now<boolean>;
  setLevelUpDismissed: (later: boolean) => void;
  chasmPromptRef: Now<boolean>;
  setChasmPrompt: (on: boolean) => void;
  menuOpenRef: Now<boolean>;
  setMenuOpen: (on: boolean) => void;
  mapOpenRef: Now<boolean>;
  setMapOpen: (on: boolean) => void;
  tipOpenRef: Now<boolean>;
  setTipIndex: Dispatch<SetStateAction<number>>;
  ctxTipRef: Now<unknown>;
  setCtxTip: (tip: null) => void;

  // walking
  arrowHeldRef: Now<boolean>;
  exploringRef: Now<boolean>;
  autoWalkTimerRef: Now<number | null>;
  /** True if there was a walk to stop. */
  stopAutoWalk: (exploring?: boolean) => boolean;
  stepRef: Now<(eng: GameEngine, dx: number, dy: number) => void>;
  exploreRef: Now<(eng: GameEngine) => void>;

  // acting
  dispatchCoopOrLocal: (cmd: PlayerCommand, localFn: () => void) => Promise<{ ok: boolean; error?: string }>;
  syncAndSave: () => void;
  flashToast: (text: string, tone?: 'warn' | 'danger', ms?: number) => void;
  /** Move the aiming marker; false when nothing is being aimed. */
  aimStepRef: Now<(dx: number, dy: number) => boolean>;
  aimConfirmRef: Now<() => boolean>;
  aimQuickslotRef: Now<(eng: GameEngine, kind: 'throw' | 'zap', itemId: string) => void>;
  startWeaponArtRef: Now<(eng: GameEngine) => void>;
  /** Use what is underfoot or beside the hero; false when there is nothing. */
  useHereRef: Now<(eng: GameEngine) => boolean>;
  startKick: (eng: GameEngine) => void;
  cycleTorch: () => void;
  coopRest: () => Promise<void>;
}

export function useGameKeys(g: GameInput): void {
  const {
    stopAutoWalk, setModal, rendererRef, dispatchCoopOrLocal, prefsRef, targetModeRef, engineRef, coopStateRef, stepRef,
    setTargetMode, sandboxOpenRef, rootRef, replayOpenRef, photoModeRef, flashToast, aimQuickslotRef, abandonAskRef,
    useHereRef, titleOpen, syncAndSave, setSandboxOpen, setReplayOpen, setAbandonAsk, readyRef, modal, exploringRef,
    exploreRef, arrowHeldRef, aimStepRef, aimConfirmRef, tipOpenRef, startWeaponArtRef, startKick, setTipIndex,
    setPhotoModeOn, setMenuOpen, setMapOpen, setCtxTip, setChasmPrompt, pingMode, orderMode, menuOpenRef, mapOpenRef,
    cycleTorch, ctxTipRef, coopRest, levelUpOpenRef, setLevelUpDismissed, chasmPromptRef, autoWalkTimerRef,
  } = g;
  // Keyboard controls (WASD / Arrows / Numpad / Q&E rotate / Space wait / S search / I inventory / Escape)
  useEffect(() => {
    const heldArrows: string[] = [];
    let arrowTimer: number | undefined;
    const clearArrowTimer = () => {
      window.clearTimeout(arrowTimer);
      arrowTimer = undefined;
    };
    const releaseArrow = () => {
      heldArrows.length = 0;
      arrowHeldRef.current = false;
      rendererRef.current?.setHeroContinuousWalk(false);
      clearArrowTimer();
    };
    const gameplayBlocked = (eng: GameEngine) => isGameplayKeyBlocked({
      modal,
      titleOpen,
      windowInWay: Boolean(windowInWay(rootRef.current)),
      abandonAsk: Boolean(abandonAskRef.current),
      sandboxOpen: sandboxOpenRef.current,
      replayOpen: replayOpenRef.current,
      ready: readyRef.current,
      hasCrownOffer: Boolean(eng.state.hasAmulet && !eng.state.ascending),
      hasBoonOffer: (eng.state.boonOffer?.length ?? 0) > 0,
    });
    const arrowCadenceMs = () => (prefsRef.current.animMode === 'instant' ? 55 : prefsRef.current.animMode === 'fast' ? 65 : 110);
    const startHeldWalk = (key: string, eng: GameEngine, [dx, dy]: [number, number], immediate = true) => {
      clearArrowTimer();
      const depth = eng.state.currentDepth;
      const idx = heldArrows.indexOf(key);
      if (idx >= 0) heldArrows.splice(idx, 1);
      heldArrows.push(key);
      arrowHeldRef.current = true;
      let stepsTaken = 0;
      let nextStepDeadline = performance.now() + arrowCadenceMs();
      const scheduleNext = () => {
        const scheduled = nextHeldWalkDeadline(nextStepDeadline, performance.now(), arrowCadenceMs());
        nextStepDeadline = scheduled.nextDeadlineMs;
        arrowTimer = window.setTimeout(() => {
          arrowTimer = undefined;
          const activeKey = heldArrows[heldArrows.length - 1];
          if (activeKey !== key || document.hidden || engineRef.current !== eng || coopStateRef.current ||
              eng.state.status !== 'playing' || eng.state.currentDepth !== depth || gameplayBlocked(eng) ||
              photoModeRef.current || targetModeRef.current || autoWalkTimerRef.current !== null || exploringRef.current ||
              document.activeElement?.closest('input, textarea, select, [contenteditable="true"]')) {
            releaseArrow();
            return;
          }
          rendererRef.current?.setHeroContinuousWalk(true);
          tick();
        }, scheduled.delayMs);
      };
      const tick = () => {
        rendererRef.current?.poke();
        const cadence = arrowCadenceMs();
        nextStepDeadline = performance.now() + cadence;
        const turn = eng.state.turn;
        const { x, y } = eng.state.hero;
        stepRef.current(eng, dx, dy);
        stepsTaken++;
        if (eng.state.turn === turn && eng.state.hero.x === x && eng.state.hero.y === y) {
          releaseArrow();
          return;
        }
        if (stepsTaken >= 2) rendererRef.current?.setHeroContinuousWalk(true);
        scheduleNext();
      };
      if (immediate) tick();
      else {
        nextStepDeadline = performance.now() + arrowCadenceMs();
        rendererRef.current?.setHeroContinuousWalk(true);
        scheduleNext();
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      const idx = heldArrows.indexOf(e.key);
      if (idx < 0) return;
      const wasActive = idx === heldArrows.length - 1;
      heldArrows.splice(idx, 1);
      if (heldArrows.length === 0) {
        releaseArrow();
        return;
      }
      if (wasActive) {
        clearArrowTimer();
        const eng = engineRef.current;
        const nextKey = heldArrows[heldArrows.length - 1];
        const nextStep = eng ? moveForKey(nextKey, prefsRef.current.keyBindings) : null;
        if (eng && nextStep && !coopStateRef.current && eng.state.status === 'playing' && !gameplayBlocked(eng)) {
          startHeldWalk(nextKey, eng, nextStep, false);
        } else {
          releaseArrow();
        }
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (!e.repeat && !e.key.startsWith('Arrow')) releaseArrow();
      if (e.defaultPrevented || (e.target instanceof Element && e.target.closest('.tw-map-full'))) return;
      // typing goes to the field, but Escape still closes the window around it
      if (e.key !== 'Escape' && (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement)) {
        return;
      }
      // Ctrl+R is the browser's, not Rest. AltGr is how some keyboards write < and >.
      if (e.key !== 'Escape' && (e.ctrlKey || e.metaKey || e.altKey) && !e.getModifierState('AltGraph')) return;
      // Let focused controls handle their own keyboard activation without also taking a game turn.
      if ((e.key === ' ' || e.key === 'Enter') && e.target instanceof Element && e.target.closest('button, a[href], [role="button"], [contenteditable="true"]')) return;
      if (e.key === 'Escape' && titleOpen) { // over the title there is no game to pause, only a window to close
        const esc = resolveEscapeAction({
          titleOpen: true, photoMode: false, abandonAsk: Boolean(abandonAskRef.current),
          sandboxOpen: sandboxOpenRef.current, replayOpen: replayOpenRef.current,
          modal, levelUpOpen: false, chasmPrompt: false, tipOpen: false, ctxTip: false, targetMode: null, mapOpen: false, menuOpen: false,
        });
        if (esc === 'closeAbandonAsk') setAbandonAsk(null);
        else if (esc === 'closeSandbox') setSandboxOpen(false);
        else if (esc === 'closeReplay') setReplayOpen(false);
        else setModal('none');
        return;
      }
      const eng = engineRef.current;
      // still restoring the saved run: a key now would take a turn on the placeholder run (and block the restore)
      if (!eng || !readyRef.current) return;

      if (photoModeRef.current && e.key !== 'Escape') return;
      // while Explore walks, a key only stops it: nobody meant the step it would also have taken
      if (exploringRef.current && !['Shift', 'Control', 'Alt', 'Meta', 'Tab'].includes(e.key)) {
        e.preventDefault();
        stopAutoWalk();
        return;
      }
      if (e.key === 'Escape') {
        // Close the top window before any HUD hints or controls that it hides.
        stopAutoWalk();
        const esc = resolveEscapeAction({
          titleOpen: false,
          photoMode: photoModeRef.current,
          abandonAsk: Boolean(abandonAskRef.current),
          sandboxOpen: sandboxOpenRef.current,
          replayOpen: replayOpenRef.current,
          modal,
          levelUpOpen: levelUpOpenRef.current,
          chasmPrompt: chasmPromptRef.current,
          tipOpen: tipOpenRef.current,
          ctxTip: Boolean(ctxTipRef.current),
          targetMode: targetModeRef.current,
          mapOpen: mapOpenRef.current,
          menuOpen: menuOpenRef.current,
        });
        if (esc === 'exitPhotoMode') setPhotoModeOn(false);
        else if (esc === 'closeAbandonAsk') setAbandonAsk(null);
        else if (esc === 'closeSandbox') setSandboxOpen(false);
        else if (esc === 'closeReplay') setReplayOpen(false);
        else if (esc === 'closeModal') setModal('none');
        else if (esc === 'laterLevelUp') setLevelUpDismissed(true);
        else if (esc === 'closeChasmPrompt') setChasmPrompt(false);
        else if (esc === 'dismissTips') {
          setTipIndex(-1);
          try { localStorage.setItem('spd_tips_seen', '1'); } catch {}
        } else if (esc === 'closeCtxTip') setCtxTip(null);
        else if (esc === 'cancelTargetMode') setTargetMode(null);
        else if (esc === 'closeMap') setMapOpen(false);
        else if (esc === 'closeMenu') setMenuOpen(false);
        else setModal('pause');
        return;
      }
      // the key that opened the bag closes it
      if (modal === 'inventory' && !e.repeat && actionForKey(e.key, prefsRef.current.keyBindings) === 'inventory') {
        e.preventDefault();
        setModal('none');
        return;
      }
      if (gameplayBlocked(eng)) return;

      const binds = prefsRef.current.keyBindings;
      const action = actionForKey(e.key, binds);
      if (action === 'rotateLeft') {
        rendererRef.current?.rig.rotateBy(-Math.PI / 2);
        return;
      }
      if (action === 'rotateRight') {
        rendererRef.current?.rig.rotateBy(Math.PI / 2);
        return;
      }
      if (action === 'zoomIn' || action === 'zoomOut') {
        e.preventDefault();
        rendererRef.current?.rig.zoomTimes(action === 'zoomIn' ? 0.88 : 1 / 0.88);
        return;
      }
      if (action === 'inventory') {
        setModal('inventory');
        return;
      }
      if (action === 'journal') {
        setModal('journal');
        return;
      }
      if (action === 'look') {
        setModal('look');
        return;
      }
      if (action === 'heroStats') {
        setModal('hero');
        return;
      }
      if (action === 'recenter' || action === 'wholeRoom') {
        if (action === 'recenter') rendererRef.current?.rig.recenter();
        else rendererRef.current?.rig.toggleRoomView();
        return;
      }
      if (action === 'help') {
        e.preventDefault();
        setModal('shortcuts');
        return;
      }

      if (eng.state.status !== 'playing') return;

      // #56: Quick-swap 2-slot loadout preset (Shift+X so X stays bound to Auto-explore)
      if (e.shiftKey && (e.key === 'x' || e.key === 'X')) {
        e.preventDefault();
        if (e.repeat) return;
        stopAutoWalk();
        if (coopStateRef.current) flashToast('Gear sets are only for a run on your own.');
        else {
          eng.quickSwapLoadout();
          syncAndSave();
        }
        return;
      }

      // Top-row Digit1..Digit4 trigger Quickslots 1..4 (preserving Numpad 1..9 for diagonal movement)
      if (e.code === 'Digit1' || e.code === 'Digit2' || e.code === 'Digit3' || e.code === 'Digit4') {
        if (e.repeat) return;
        const slotIdx = Number(e.code.slice(5)) - 1;
        const qid = eng.state.hero.quickslots[slotIdx];
        const qItem =
          qid
            ? ownItem(eng.state.hero, qid)
            : null;
        if (qItem) {
          e.preventDefault();
          stopAutoWalk();
          if (qItem.category === 'thrown') {
            aimQuickslotRef.current(eng, 'throw', qItem.id);
          } else if (qItem.category === 'wand' || qItem.templateId === 'mages_staff') {
            aimQuickslotRef.current(eng, 'zap', qItem.id);
          } else if (qItem.templateId === 'scroll_upgrade' || qItem.templateId === 'scroll_identify') {
            setModal('inventory');
          } else {
            dispatchCoopOrLocal(
              qItem.templateId === 'cloak_of_shadows'
                ? { type: 'activate_cloak' }
                : isWearable(qItem) && !slotOf(eng.state.hero, qItem.id)
                  ? { type: 'equip_item', itemId: qItem.id }
                  : { type: 'use_item', itemId: qItem.id },
              () => eng.useItem(qItem.id)
            );
          }
          return;
        }
      }

      const step = moveForKey(e.key, binds);

      if (e.key === 'Enter' && !(e.target instanceof HTMLButtonElement) && aimConfirmRef.current()) {
        e.preventDefault();
        return;
      }
      if (step) {
        e.preventDefault();
        const repeatInGame = e.key.startsWith('Arrow') && !coopStateRef.current && !targetModeRef.current && !e.shiftKey;
        // Browser auto-repeat has an OS-dependent pause followed by bursts faster than the walk animation.
        if (repeatInGame && e.repeat) return;
        if (stopAutoWalk()) return;
        if (aimStepRef.current(step[0], step[1])) return;
        rendererRef.current?.poke();
        if (repeatInGame) startHeldWalk(e.key, eng, step, true);
        else stepRef.current(eng, step[0], step[1]);
      } else if (action === 'wait') {
        e.preventDefault();
        stopAutoWalk();
        const atk = findWaitAttackStep(eng.state.hero, eng.getFloor());
        if (atk) dispatchCoopOrLocal({ type: 'move', dx: atk.dx, dy: atk.dy }, () => eng.moveOrAct(atk.dx, atk.dy));
        else dispatchCoopOrLocal({ type: 'wait' }, () => eng.waitTurn());
      } else if (action === 'weaponArt') {
        // #2776: the HUD button's own path (one target fires, several open aiming)
        e.preventDefault();
        if (e.repeat) return;
        stopAutoWalk();
        const h = eng.state.hero;
        if (h.maxWeaponCharges > 0 && h.weaponCharges > 0) startWeaponArtRef.current(eng);
      } else if (action === 'throw') {
        e.preventDefault();
        if (e.repeat) return;
        stopAutoWalk();
        const h = eng.state.hero;
        const thrown = h.inventory.filter((i) => i.category === 'thrown');
        const pick = thrown.find((i) => h.quickslots.includes(i.id)) ?? thrown[0];
        if (pick) aimQuickslotRef.current(eng, 'throw', pick.id);
      } else if (action === 'quickThrow') {
        e.preventDefault();
        if (e.repeat) return;
        stopAutoWalk();
        const qt = eng.getQuickThrowOption();
        if (qt) {
          setTargetMode(null);
          dispatchCoopOrLocal({ type: 'throw_item', itemId: qt.item.id, tx: qt.enemy.x, ty: qt.enemy.y }, () => eng.throwItem(qt.item.id, qt.enemy.x, qt.enemy.y));
        } else {
          flashToast(eng.state.hero.inventory.some((i) => i.category === 'thrown') ? 'No foe in throwing range.' : 'You carry nothing to throw.');
        }
      } else if (action === 'healPotion') {
        e.preventDefault();
        if (e.repeat) return;
        stopAutoWalk();
        const heal = healPotionFor(eng.state.hero, (it) => eng.isItemIdentified(it));
        if ('item' in heal) dispatchCoopOrLocal({ type: 'use_item', itemId: heal.item.id }, () => eng.useItem(heal.item.id));
        else flashToast(heal.why);
      } else if (action === 'search') {
        e.preventDefault();
        stopAutoWalk();
        dispatchCoopOrLocal({ type: 'search' }, () => eng.searchArea());
      } else if (action === 'rest') {
        e.preventDefault();
        stopAutoWalk();
        if (!coopStateRef.current) {
          eng.restUntilHealed();
          syncAndSave();
        } else void coopRest();
      } else if (action === 'autoExplore') {
        e.preventDefault();
        exploreRef.current(eng);
      } else if (action === 'kick') {
        e.preventDefault();
        startKick(eng);
      } else if (action === 'brace') {
        e.preventDefault();
        stopAutoWalk();
        dispatchCoopOrLocal({ type: 'brace' }, () => eng.brace());
      } else if (action === 'crackDoor') {
        e.preventDefault();
        stopAutoWalk();
        const d = eng.getAjarDoors()[0];
        if (d) dispatchCoopOrLocal({ type: 'crack_door', x: d.x, y: d.y }, () => eng.toggleDoorAjar(d.x, d.y));
      } else if (action === 'closeDoor') {
        e.preventDefault();
        stopAutoWalk();
        dispatchCoopOrLocal({ type: 'close_door' }, () => eng.closeDoor());
      } else if (action === 'sneak') {
        e.preventDefault();
        stopAutoWalk();
        dispatchCoopOrLocal({ type: 'sneak' }, () => eng.toggleSneak());
      } else if (action === 'torch') {
        e.preventDefault();
        cycleTorch();
      } else if (action === 'stairs') {
        e.preventDefault();
        if (e.repeat) return;
        stopAutoWalk();
        if (!useHereRef.current(eng)) flashToast('Nothing to use here.');
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', releaseArrow);
    document.addEventListener('visibilitychange', releaseArrow);
    return () => {
      releaseArrow();
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', releaseArrow);
      document.removeEventListener('visibilitychange', releaseArrow);
    };
  }, [titleOpen, modal, pingMode, orderMode, stopAutoWalk, syncAndSave]);
}

export function useGamepad(g: GameInput, padActiveRef: { current: boolean }, setPadActive: (on: boolean) => void): void {
  const {
    stopAutoWalk, setModal, rendererRef, dispatchCoopOrLocal, targetModeRef, engineRef, stepRef, setTargetMode, rootRef,
    useHereRef, modal, exploreRef, aimStepRef, aimConfirmRef,
  } = g;
  // Gamepad: in play, stick/D-pad move, A stairs-or-wait, B search, X bag, Y auto-explore, LB/RB rotate,
  // Start pause, Back journal. In a window, D-pad/stick move focus, A presses, B/Start go back.
  // While aiming, D-pad/stick move the marker, A confirms, B cancels.
  useEffect(() => {
    if (typeof navigator === 'undefined' || !navigator.getGamepads) return;
    let raf = 0;
    let lastMove = 0;
    let prev: boolean[] = [];
    const sendEscape = () => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    const markPad = (on: boolean) => {
      if (padActiveRef.current === on) return;
      padActiveRef.current = on;
      document.body.classList.toggle('spd-pad-active', on);
      setPadActive(on);
    };
    const offPad = () => markPad(false);
    window.addEventListener('mousemove', offPad);
    window.addEventListener('touchstart', offPad);
    const loop = () => {
      raf = requestAnimationFrame(loop);
      const pad = [...(navigator.getGamepads() ?? [])].find((p) => p && p.connected);
      if (!pad) return;
      const pressed = pad.buttons.map((b) => b.pressed);
      const before = prev;
      const tapped = (i: number) => pressed[i] && !before[i];
      const ax = pad.axes[0] ?? 0;
      const ay = pad.axes[1] ?? 0;
      let dx = ax < -0.5 ? -1 : ax > 0.5 ? 1 : 0;
      let dy = ay < -0.5 ? -1 : ay > 0.5 ? 1 : 0;
      if (pressed[12]) dy = -1;
      if (pressed[13]) dy = 1;
      if (pressed[14]) dx = -1;
      if (pressed[15]) dx = 1;
      const anyInput = pressed.some(Boolean) || dx !== 0 || dy !== 0;
      prev = pressed;
      if (!anyInput) {
        lastMove = 0;
        return;
      }
      markPad(true);
      const now = performance.now();
      const top = topDialog(rootRef.current);
      // the title and the scenes that close a run are screens of their own, with nothing of the game under them
      const screen = top ? null : rootRef.current?.querySelector<HTMLElement>('.spd-ending, .spd-death-scene, .spd-title');
      if (screen) {
        if ((dx !== 0 || dy !== 0) && now - lastMove > 180) {
          lastMove = now;
          moveFocusGrid(screen, dy < 0 ? 'up' : dy > 0 ? 'down' : dx < 0 ? 'left' : 'right');
        }
        if (tapped(0)) {
          const a = document.activeElement as HTMLElement | null;
          (a && screen.contains(a) ? a : screen).click();
        }
        return;
      }
      const inWindow = !!top && (top.classList.contains('spd-modal') || top.classList.contains('spd-confirm') || isTip(top));

      if (inWindow && top) {
        if ((dx !== 0 || dy !== 0) && now - lastMove > 180) {
          lastMove = now;
          moveFocusGrid(top, dy < 0 ? 'up' : dy > 0 ? 'down' : dx < 0 ? 'left' : 'right');
        }
        if (tapped(0)) {
          const a = document.activeElement as HTMLElement | null;
          if (a && top.contains(a)) a.click();
          else moveFocus(top, 1);
        }
        if (tapped(1) || tapped(9)) sendEscape();
        return;
      }

      const eng = engineRef.current;
      if (tapped(9)) {
        setModal('pause');
        return;
      }
      if (!eng || eng.state.status !== 'playing') return;
      if ((dx !== 0 || dy !== 0) && now - lastMove > 190) {
        lastMove = now;
        if (stopAutoWalk()) return;
        if (aimStepRef.current(dx, dy)) return;
        stepRef.current(eng, dx, dy);
      } else if (tapped(0)) {
        if (aimConfirmRef.current()) return;
        stopAutoWalk();
        if (!useHereRef.current(eng)) dispatchCoopOrLocal({ type: 'wait' }, () => eng.waitTurn());
      } else if (tapped(1)) {
        if (targetModeRef.current) {
          setTargetMode(null);
          return;
        }
        stopAutoWalk();
        dispatchCoopOrLocal({ type: 'search' }, () => eng.searchArea());
      } else if (tapped(2)) {
        setModal('inventory');
      } else if (tapped(3)) {
        exploreRef.current(eng);
      } else if (tapped(4)) {
        rendererRef.current?.rig.rotateBy(-Math.PI / 2);
      } else if (tapped(5)) {
        rendererRef.current?.rig.rotateBy(Math.PI / 2);
      } else if (tapped(8)) {
        setModal('journal');
      }
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('mousemove', offPad);
      window.removeEventListener('touchstart', offPad);
      document.body.classList.remove('spd-pad-active');
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
