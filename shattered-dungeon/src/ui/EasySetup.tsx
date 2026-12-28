/**
 * Easier to read, easier to play: text size, colours and the three aids in one place. Offered once, on the title screen
 * of somebody who has not played yet or on a card in their first party, and always there under Settings, Accessibility.
 * Nothing waits for an answer: beginning the run, or closing the card, is the way to skip it.
 */
import React, { useState } from 'react';
import { AIDS, type AidId } from '../core/aids';
import type { UserPreferences } from '../save/storage';
import { COLOR_VISION_MODES } from './colorVision';
import { Choice, Section, Toggle } from './settingsControls';

type Change = (next: UserPreferences) => void;

/** Interface size, larger text and colours. */
export const SeeChoices: React.FC<{ prefs: UserPreferences; onChange: Change }> = ({ prefs, onChange }) => (
  <>
    <Choice label="Interface size" testId="easy-size" value={prefs.uiScale} options={[[90, '90%'], [100, '100%'], [115, '115%'], [130, '130%']]} onChange={(uiScale) => onChange({ ...prefs, uiScale })} />
    <Toggle label="Larger text" checked={prefs.largeText} onChange={(largeText) => onChange({ ...prefs, largeText })} testId="easy-large-text" />
    <Choice
      label="Colour vision"
      testId="easy-colour"
      value={prefs.colorVision ?? 'off'}
      options={COLOR_VISION_MODES.map(({ id, label }) => [id, label] as const)}
      onChange={(id) => onChange({ ...prefs, colorVision: id, shapeCues: id !== 'off' ? true : prefs.shapeCues })}
    />
    <Toggle label="Speak every turn" hint="For a screen reader" checked={Boolean(prefs.speakTurns)} onChange={(speakTurns) => onChange({ ...prefs, speakTurns, ...(speakTurns ? { announceLog: true } : {}) })} testId="easy-speak" />
  </>
);

export const AidChoices: React.FC<{ value: readonly AidId[]; onChange: (next: AidId[]) => void; disabled?: boolean }> = ({ value, onChange, disabled }) => (
  <>
    {AIDS.map((a) => (
      <Toggle key={a.id} label={a.name} hint={a.desc} checked={value.includes(a.id)} disabled={disabled} testId={`aid-${a.id}`}
        onChange={(on) => onChange(AIDS.filter((x) => (x.id === a.id ? on : value.includes(x.id))).map((x) => x.id))} />
    ))}
  </>
);

/** Folded to one line, so that the way in stays a button and a sentence. */
export const EasySetup: React.FC<{ prefs: UserPreferences; onChange: Change; startOpen?: boolean }> = ({ prefs, onChange, startOpen }) => {
  const [open, setOpen] = useState(Boolean(startOpen));
  return (
    <div className={`spd-easy ${open ? 'is-open' : ''}`} data-testid="easy-setup">
      {!startOpen && (
        <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} data-testid="easy-toggle">
          <span>Easier to read, easier to play<small>Text size, colours, and aids for a gentler dungeon</small></span>
        </button>
      )}
      {open && (
        <div className="spd-easy-body">
          <Section title="Text and colours"><SeeChoices prefs={prefs} onChange={onChange} /></Section>
          <Section title="Aids">
            <AidChoices value={prefs.aids ?? []} onChange={(aids) => onChange({ ...prefs, aids })} />
            <p className="spd-hint-line">A run with aids counts like any other, but opens no Ascension level. All of this stays under Settings, Accessibility.</p>
          </Section>
        </div>
      )}
    </div>
  );
};

/** The same offer for somebody whose first run is with friends: a card that never holds up the party. */
export const EasyCard: React.FC<{ prefs: UserPreferences; onChange: Change; onDone: () => void }> = ({ prefs, onChange, onDone }) => {
  const [open, setOpen] = useState(false);
  return (
    <section className={`spd-tip-card spd-easy-card ${open ? 'is-open' : ''}`} aria-label="Easier to read, easier to play" data-testid="easy-card">
      {open ? <EasySetup prefs={prefs} onChange={onChange} startOpen /> : <p>First time down? Set the text size, colours and aids for a gentler dungeon.</p>}
      <div className="spd-set-options">
        {!open && <button type="button" className="spd-btn spd-btn-accent" onClick={() => setOpen(true)} data-testid="easy-open">Set it up</button>}
        <button type="button" className="spd-btn" onClick={onDone} data-testid="easy-skip">{open ? 'Done' : 'Skip'}</button>
      </div>
    </section>
  );
};
