import { useState } from 'react';
import { RELIC_BY_ID } from '../core/relics';
import { LastingChoice } from './LastingChoice';

/**
 * Round 2 relic pick: one of three after a boss. When every relic slot is full, the player also says which held relic to
 * give up; none is chosen for them.
 */
export function RelicDraft(props: {
  offer: string[];
  held: string[];
  slots: number;
  onPick: (relicId: string, replace?: string) => void;
  onLater: () => void;
}) {
  const { offer, held, slots, onPick, onLater } = props;
  const full = held.length >= slots;
  const [giveUp, setGiveUp] = useState<string | undefined>();
  const name = (rid: string) => RELIC_BY_ID.get(rid)?.name ?? rid;
  return (
    <LastingChoice
      title="Choose a relic"
      icon="spark"
      testId="relic-draft"
      intro={<>You carry a relic for the rest of the run. Each one helps and costs.{full ? ' Your relic slots are full, so a new one means giving one up.' : ''}</>}
      options={offer.flatMap((rid) => {
        const r = RELIC_BY_ID.get(rid);
        return r ? [{ id: rid, name: r.name, icon: r.icon, lines: [<><b className="spd-cmp-up">▲</b> {r.up}</>, <><b className="spd-cmp-down">▼</b> {r.down}</>] }] : [];
      })}
      none="Take none"
      verb={(n) => (full && giveUp ? `Take ${n}, give up ${name(giveUp)}` : `Take ${n}`)}
      also={full ? {
        answered: Boolean(giveUp),
        needs: 'Choose what to give up',
        ask: (
          <div className="tw-lasting-give" role="radiogroup" aria-label="Relic to give up">
            <span className="spd-hint-line">Give up:</span>
            {held.map((rid) => (
              <button key={rid} type="button" role="radio" aria-checked={giveUp === rid} className={`spd-btn ${giveUp === rid ? 'spd-btn-accent' : ''}`} onClick={() => setGiveUp(rid)}>
                {RELIC_BY_ID.get(rid)?.icon} {name(rid)}
              </button>
            ))}
          </div>
        ),
      } : undefined}
      onChoose={(id) => onPick(id, id && full ? giveUp : undefined)}
      onLater={onLater}
    />
  );
}
