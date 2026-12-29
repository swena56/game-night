import React from 'react';
import { BOSS_ATTACKS, bossBreakLeft, bossConditions, reliefProgress } from '../core/bossScripts';
import { floorTies } from '../core/encounterTies';
import { BREAK_SHARE } from '../core/encounter';
import { isStagedBoss, STAGE_NUMERAL, stageLines, wardStatus } from '../core/bossStages';
import { TileType, type DungeonFloor, type Enemy } from '../core/types';
import { UiIcon } from './UiIcon';

/**
 * The guardian's bar: health and stages, then only what a player can act on right now. While it winds up: what is
 * coming, how many turns are left, how to answer it and how close it is to breaking. Otherwise: what makes it strong or
 * weak where it stands. Every state is written out, so nothing rests on colour.
 */
export const BossHud: React.FC<{ boss: Enemy; floor: DungeonFloor; ascension: number; match: boolean }> = ({ boss, floor, ascension, match }) => {
  const ward = wardStatus(floor, boss);
  const staged = isStagedBoss(boss.kind) && !match;
  const stage = boss.bossPhase ?? 1;
  const lines = stageLines(ascension >= 4 ? 0.6 : 0.5);
  const pylon = match && boss.kind === 'ironclad_colossus' && floor.tiles.some((t) => t.type === TileType.PylonActive);
  const shielded = Boolean(ward) || pylon;
  const wind = staged ? boss.windup : undefined;
  const left = wind ? bossBreakLeft(boss) : null;
  const share = wind ? BOSS_ATTACKS[wind.moveId]?.breakAt ?? BREAK_SHARE : 0;
  const need = Math.max(1, Math.ceil(boss.maxHp * share));
  const turns = wind?.turns ?? 1;
  const open = boss.recoveryTurns ?? 0;
  const conditions = staged && !ward ? bossConditions(floor, boss) : [];
  const ties = staged ? floorTies(floor) : [];
  const relief = staged && !ward ? reliefProgress(floor, boss) : null;
  return (
    <div className="spd-boss-bar-wrap" data-testid="boss-hud">
      <div className="spd-boss-bar-head">
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
          <UiIcon name="crown" size={14} /> {boss.name}{staged ? ` · Stage ${STAGE_NUMERAL[stage]}` : stage >= 2 ? ' · Phase II' : ''}
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
          {ward ? <><UiIcon name="shield" size={13} /> Warded</>
            : pylon ? <><UiIcon name="shield" size={13} /> Shielded by a pylon</>
            : open > 0 ? <><UiIcon name="spark" size={13} /> Open, +25% damage</>
            : boss.pumpedUp > 0 ? <><UiIcon name="warning" size={13} /> Charging a slam</>
            : `${boss.hp} / ${boss.maxHp}`}
        </span>
      </div>
      <div className="spd-boss-bar-track" role="progressbar" aria-label={`${boss.name} health`} aria-valuenow={Math.max(0, boss.hp)} aria-valuemin={0} aria-valuemax={boss.maxHp}>
        <div className={`spd-boss-bar-fill ${shielded ? 'shielded' : boss.pumpedUp > 0 || wind ? 'pumped' : ''}`} style={{ width: `${Math.max(0, Math.min(100, (boss.hp / Math.max(1, boss.maxHp)) * 100))}%` }} />
        {staged && lines.map((f) => <span key={f} className="spd-boss-bar-mark" style={{ left: `${f * 100}%` }} />)}
      </div>
      {ward && <div className="spd-boss-bar-goal">Destroy {ward.label} · {ward.turns} turn{ward.turns === 1 ? '' : 's'} left</div>}
      {relief && <div className="spd-boss-bar-goal" data-testid="boss-relief">Light every sconce and he stands down · {relief.lit} of {relief.of} lit</div>}
      {wind && (
        <div className={`spd-boss-move ${turns <= 1 ? 'now' : ''}`} data-testid="boss-move">
          <div className="spd-boss-move-head">
            <span>{wind.icon} {wind.name}</span>
            <span>{turns <= 1 ? 'Next turn' : `in ${turns} turns`}</span>
          </div>
          <div className="spd-boss-move-text">{wind.counter}</div>
          {left !== null && !ward && (
            <div className="spd-boss-break" title="Deal this much before it lands and the attack fails">
              <span className="spd-boss-break-track"><span style={{ width: `${Math.min(100, ((need - left) / need) * 100)}%` }} /></span>
              <span>{left} to break</span>
            </div>
          )}
        </div>
      )}
      {!wind && conditions.length + ties.length > 0 && (
        <div className="spd-boss-chips">
          {ties.map((t) => <span key={t.id} className={`spd-boss-chip tie ${t.side}`} title={t.text} data-testid={`boss-tie-${t.id}`}>{t.icon} {t.label}</span>)}
          {conditions.map((k) => (
            <span key={k.id} className={`spd-boss-chip ${k.mult > 1 ? 'weak' : 'strong'}`} title={k.text}>
              {k.icon} {k.label} {k.mult > 1 ? '▲' : '▼'}{Math.round(Math.abs(k.mult - 1) * 100)}%
            </span>
          ))}
        </div>
      )}
    </div>
  );
};
