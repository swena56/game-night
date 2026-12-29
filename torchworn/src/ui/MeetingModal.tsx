import React, { useState } from 'react';
import { optionCosts, optionGives, whyNot } from '../core/actions/meetings';
import type { GameEngine } from '../core/engine';
import { meetingDef, type PlacedMeeting } from '../core/meetings';
import { UiIcon } from './UiIcon';

/** One window for every choice with more than one answer: what it costs, what it gives, what can't be known, what lasts. */
export const MeetingModal: React.FC<{
  engine: GameEngine;
  meeting: PlacedMeeting;
  onAnswer: (option: string) => void;
  onClose: () => void;
}> = ({ engine, meeting, onAnswer, onClose }) => {
  const def = meetingDef(meeting.id);
  const [picked, setPicked] = useState<string | null>(null);
  if (!def) return null;
  const hero = engine.state.hero;
  const depth = engine.getFloor().depth;
  return (
    <div className="spd-modal-backdrop" onClick={onClose} data-testid="meeting">
      <div className="spd-modal spd-overlay-end" role="dialog" aria-modal="true" aria-labelledby="spd-meeting-title" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 460 }}>
        <div className="spd-modal-head" style={{ width: '100%' }}>
          <h3 id="spd-meeting-title" style={{ margin: 0 }}>{def.icon} {def.name}</h3>
          <button className="spd-btn" autoFocus onClick={onClose}><UiIcon name="close" size={14} /> Leave</button>
        </div>
        <p style={{ margin: 0, fontSize: 'var(--spd-fs-lg)', color: 'var(--bone)' }}>{meeting.false && def.falseText ? def.falseText : def.text}</p>
        <div className="spd-meeting-options" role="group" aria-label="Your answers">
          {def.options.map((o) => {
            const no = whyNot(meeting.id, o.id, hero, hero.gold, depth);
            const open = picked === o.id;
            return (
              <div key={o.id} className="spd-inspect-box spd-meeting-option" data-open={open || undefined}>
                <button className="spd-btn" aria-expanded={open} data-testid={`meeting-${o.id}`} onClick={() => setPicked(open ? null : o.id)}>{o.label}</button>
                <div><strong style={{ color: 'var(--blood-hi)' }}>Costs:</strong> {optionCosts(o, meeting.id, depth, hero)}</div>
                <div><strong style={{ color: 'var(--venom-hi)' }}>Gives:</strong> {optionGives(o, meeting.id, depth, hero)}</div>
                {o.risk && <div><strong>Unsure:</strong> {o.risk}</div>}
                {o.later && <div className="spd-hint-line">This will be remembered.</div>}
                {open && (
                  <button className="spd-btn spd-btn-accent" disabled={!!no} data-testid={`meeting-do-${o.id}`} onClick={() => onAnswer(o.id)}>
                    {no ?? 'Do it. There is no taking it back'}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
