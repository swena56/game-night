/**
 * World building, shown: the six sigils, the "new journal entry" note, the region title card and the Journal's
 * world pages (mysteries, places, people, records, events and the torn pages).
 */
import React, { useMemo, useState } from 'react';
import { ENEMY_TEMPLATES, LORE_PAGES, REGION_META } from '../core/content';
import type { DungeonFloor, EnemyKind, RegionId } from '../core/types';
import { inscriptionDef, inscriptionHint, type WallInscription } from '../core/inscriptions';
import { JOURNAL_ENTRIES, MYSTERIES, REGION_EPIGRAPHS, SIGILS, mysteryProgress, JOURNAL_TOPICS, journalTopic, type InscriptionDef, type JournalKind, type JournalTopic, type SigilId } from '../core/worldLore';
import { hasCompletedFullExpedition, journalFindings, loadExpeditionJournal } from '../save/storage';

const SIGIL_COLOR: Record<SigilId, string> = {
  wick: '#e7b45a',
  gaol: '#9aa7b8',
  court: '#d6ac4f',
  choir: '#e0866a',
  nine: '#c9bfa6',
  deep: '#ff8a4a',
};

/** The six sigils, drawn as plain line marks (carved or chalked, never shiny). */
export const Sigil: React.FC<{ id: SigilId; size?: number; dim?: boolean }> = ({ id, size = 22, dim }) => {
  const c = dim ? '#57534e' : SIGIL_COLOR[id];
  const common = { fill: 'none', stroke: c, strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} aria-hidden="true" className="spd-sigil">
      {id === 'wick' && (
        <>
          <circle cx="16" cy="17" r="11" {...common} />
          <path d="M16 8c-4 5-5 8-5 10a5 5 0 0 0 10 0c0-2-1-5-5-10Z" {...common} />
        </>
      )}
      {id === 'gaol' && (
        <>
          <circle cx="10" cy="11" r="4" {...common} />
          <path d="M13 14l11 11M20 21l3-3M22 23l3-3" {...common} />
          <path d="M6 22c2-2 4-2 6 0s4 2 6 0" {...common} />
        </>
      )}
      {id === 'court' && (
        <>
          <path d="M8 12l3-5 5 4 5-4 3 5Z" {...common} />
          <path d="M9 26v-7c0-1 2-1 2 0v-3c0-1 2-1 2 0v-1c0-1 2-1 2 0v1c0-1 2-1 2 0v4c1-2 4-2 3 1l-3 5H9Z" {...common} />
        </>
      )}
      {id === 'choir' && (
        <>
          <path d="M22 6.5A11 11 0 1 1 10 6.5" {...common} />
          <circle cx="16" cy="17" r="2" fill={c} stroke="none" />
        </>
      )}
      {id === 'nine' && <path d="M6 9v14M9.5 9v14M13 9v14M16.5 9v14M20 9v14M23.5 9v14M27 9v14M7 25l20-18M6 27h21" {...common} />}
      {id === 'deep' && <path d="M16 5c7 0 11 5 11 10s-4 9-9 9-8-3-8-7 3-6 6-6 4 2 4 4-1 3-3 3" {...common} />}
    </svg>
  );
};

const KIND_LABEL: Record<JournalKind, string> = { place: 'Place', person: 'Person', record: 'Record', event: 'Event' };

/** Keep the permanent text separate from the clue for the current floor. */
export const InscriptionText: React.FC<{ entry: InscriptionDef; floor: DungeonFloor }> = ({ entry, floor }) => {
  const m = floor.inscription;
  return (
    <article className="spd-inscription" data-entry={entry.id}>
      <header>
        <Sigil id={entry.sigil} size={36} />
        <div>
          <span>{REGION_META[entry.region].name} · {entry.form === 'relief' ? 'Stone relief' : 'Ruined plaque'}</span>
          <h3>{entry.title}</h3>
        </div>
      </header>
      <p>{entry.text}</p>
      {m?.read && m.entry === entry.id && (
        <div className="spd-inscription-clue">
          <strong>Floor {floor.depth}</strong>
          <span>{inscriptionHint(floor, m)}</span>
        </div>
      )}
    </article>
  );
};

export const InscriptionReader: React.FC<{
  floor: DungeonFloor;
  mark: WallInscription;
  onCodex: () => void;
  onClose: () => void;
}> = ({ floor, mark, onCodex, onClose }) => (
  <div className="spd-modal-backdrop" onClick={onClose}>
    <div className="spd-modal spd-inscription-reader" role="dialog" aria-modal="true" aria-label={inscriptionDef(mark).title}
      data-testid="inscription-reader" onClick={(e) => e.stopPropagation()}>
      <InscriptionText entry={inscriptionDef(mark)} floor={floor} />
      <footer>
        <button className="spd-btn" onClick={onCodex}>Open Codex</button>
        <button className="spd-btn spd-btn-accent" autoFocus onClick={onClose}>Continue</button>
      </footer>
    </div>
  </div>
);

/** "New in the journal": a quiet note that slides in and goes again; tap opens the journal. */
export const JournalToast: React.FC<{ entry: string; onOpen: () => void }> = ({ entry, onOpen }) => {
  const e = JOURNAL_ENTRIES.find((j) => j.id === entry);
  if (!e) return null;
  return (
    <button className="spd-journal-toast" onClick={onOpen} data-testid="journal-toast" aria-label={`New journal entry: ${e.title}. Open the journal`}>
      <Sigil id={e.sigil} size={26} />
      <span className="spd-journal-toast-text">
        <span className="spd-journal-toast-kicker">Journal · {KIND_LABEL[e.kind]}</span>
        <strong>{e.title}</strong>
      </span>
    </button>
  );
};

const REGION_SIGIL: Record<RegionId, SigilId> = { sewers: 'wick', prison: 'gaol', caves: 'deep', metropolis: 'court', halls: 'choir' };

/** The title sequence for the first floor of a region: restrained, over the play, never blocking a tap. */
export const ChapterCard: React.FC<{ region: RegionId; depth: number; subtitle?: string }> = ({ region, depth, subtitle }) => (
  <div className="spd-chapter-card" role="status" aria-live="polite" data-testid="chapter-card">
    <span className="spd-chapter-rule" aria-hidden="true" />
    <Sigil id={REGION_SIGIL[region]} size={30} />
    <span className="spd-chapter-kicker">Floor {depth}{subtitle ? ` · ${subtitle}` : ''}</span>
    <strong className="spd-chapter-title">{REGION_META[region].name}</strong>
    <em className="spd-chapter-epigraph">{REGION_EPIGRAPHS[region]}</em>
    <span className="spd-chapter-rule" aria-hidden="true" />
  </div>
);

const REGIONS: RegionId[] = ['sewers', 'prison', 'caves', 'metropolis', 'halls'];

function linkLabel(link: string, found: Set<string>): string | null {
  if (link.startsWith('foe:')) {
    const t = ENEMY_TEMPLATES[link.slice(4) as EnemyKind];
    return t ? t.name : null;
  }
  if (link.startsWith('page:')) {
    const p = LORE_PAGES.find((q) => q.id === link.slice(5));
    return p && found.has(link) ? p.title : null;
  }
  const e = JOURNAL_ENTRIES.find((j) => j.id === link);
  return e && found.has(e.id) ? e.title : null;
}

/**
 * The world part of the journal: open mysteries first (with how many of their threads are in hand), then what has
 * been found, by what it is about and by region. What is still missing shows as one line a region, with the ways to
 * look for it, so the page invites without spoiling.
 */
export const WorldJournal: React.FC<{ collectedLore: string[]; visitedRegions?: readonly RegionId[] }> = ({ collectedLore, visitedRegions = [] }) => {
  const found = useMemo(() => journalFindings(), []);
  const discoveredSet = useMemo(() => {
    const j = loadExpeditionJournal();
    // whatever has been found is shown, wherever it came from: a tab must not count an entry it then hides
    const from = JOURNAL_ENTRIES.filter((e) => found.has(e.id)).map((e) => e.region);
    return new Set<RegionId>([...j.discoveredRegions, ...visitedRegions, ...from, 'sewers']);
  }, [visitedRegions, found]);
  const allRevealed = hasCompletedFullExpedition();
  const visibleRegions = useMemo(
    () => (allRevealed ? REGIONS : REGIONS.filter((r) => discoveredSet.has(r))),
    [allRevealed, discoveredSet]
  );
  const hasUncharted = visibleRegions.length < REGIONS.length;
  const [section, setSection] = useState<'mysteries' | JournalTopic | 'pages'>('mysteries');
  // counted, never totalled: how much is left to find is one of the things there is to find out
  const count = (k: JournalTopic) => JOURNAL_ENTRIES.filter((e) => journalTopic(e) === k && found.has(e.id)).length;
  const tabs: { id: typeof section; label: string }[] = [
    { id: 'mysteries', label: `Mysteries (${MYSTERIES.filter((m) => mysteryProgress(m, found).solved).length}/${MYSTERIES.length})` },
    ...JOURNAL_TOPICS.map((t) => ({ id: t.id, label: `${t.label} ${count(t.id)}` })),
    { id: 'pages', label: `Torn pages ${collectedLore.length}/${LORE_PAGES.length}` },
  ];
  return (
    <div className="spd-world-journal" data-testid="world-journal">
      <div className="spd-world-tabs" role="tablist">
        {tabs.map((t) => (
          <button key={t.id} role="tab" aria-selected={section === t.id} className={`spd-btn spd-btn-sm ${section === t.id ? 'spd-btn-accent' : ''}`} onClick={() => setSection(t.id)}>
            {t.label}
          </button>
        ))}
      </div>
      {section === 'mysteries' && (
        <div className="spd-world-list">
          <div className="spd-hint-line">Questions the dungeon keeps asking. Every place, person and record you find bears on one; you never need them all.</div>
          {MYSTERIES.map((m) => {
            const p = mysteryProgress(m, found);
            const threads = m.clues.map((c) => linkLabel(c, found)).filter((x): x is string => !!x);
            return (
              <div key={m.id} className={`spd-world-entry ${p.solved ? 'is-solved' : ''}`} data-mystery={m.id}>
                <div className="spd-world-entry-head">
                  <Sigil id={m.sigil} />
                  <strong>{m.question}</strong>
                  <span className="spd-world-progress" aria-label={`${Math.min(p.have, m.need)} of ${m.need} threads`}>
                    {Array.from({ length: m.need }, (_, i) => (
                      <i key={i} className={i < p.have || p.solved ? 'on' : ''} />
                    ))}
                  </span>
                </div>
                {p.solved ? <p className="spd-world-answer">{m.answer}{m.open && <em> Still open.</em>}</p> : <p className="spd-hint-line">{p.have === 0 ? 'Nothing yet. Keep your eyes open below.' : 'Threads so far:'}</p>}
                {threads.length > 0 && <p className="spd-world-links">{threads.join(' · ')}</p>}
              </div>
            );
          })}
        </div>
      )}
      {section !== 'mysteries' && section !== 'pages' && (
        <div className="spd-world-list">
          <div className="spd-hint-line">{JOURNAL_TOPICS.find((t) => t.id === section)?.blurb}</div>
          {visibleRegions.map((reg) => {
            const entries = JOURNAL_ENTRIES.filter((e) => journalTopic(e) === section && e.region === reg);
            if (entries.length === 0) return null;
            return (
              <div key={reg} className="spd-world-region">
                <h4>{REGION_META[reg].name}</h4>
                {entries.filter((e) => found.has(e.id)).map((e) => {
                  const links = (e.links ?? []).map((l) => linkLabel(l, found)).filter((x): x is string => !!x);
                  return (
                    <div key={e.id} className="spd-world-entry" data-entry={e.id}>
                      <div className="spd-world-entry-head">
                        <Sigil id={e.sigil} />
                        <strong>{e.title}</strong>
                        <span className="spd-world-sigil-name">{KIND_LABEL[e.kind]} · {SIGILS[e.sigil].name}</span>
                      </div>
                      <p className="spd-world-text">{e.text}</p>
                      {links.length > 0 && <p className="spd-world-links">See also: {links.join(' · ')}</p>}
                    </div>
                  );
                })}
                {entries.some((e) => !found.has(e.id)) && <p className="spd-hint-line">There is more to find here. {lookFor(entries.filter((e) => !found.has(e.id)))}</p>}
              </div>
            );
          })}
          {hasUncharted && (
            <div className="spd-world-region">
              <h4>Uncharted Depths</h4>
              <p className="spd-hint-line">Deeper regions lie ahead. Descend further to chart them.</p>
            </div>
          )}
        </div>
      )}
      {section === 'pages' && <TornPages collectedLore={collectedLore} visibleRegions={visibleRegions} hasUncharted={hasUncharted} />}
    </div>
  );
};

const HINT: Record<JournalKind, string> = {
  place: 'rooms unlike the others',
  person: 'someone with something to tell',
  record: 'remains, and writing that shows by some lights and not by others',
  event: 'things that happen when it is quiet',
};
const lookFor = (missing: { kind: JournalKind }[]): string => {
  const ways = [...new Set(missing.map((e) => HINT[e.kind]))];
  return `Look for ${ways.length > 1 ? `${ways.slice(0, -1).join('; ')}; and ${ways[ways.length - 1]}` : ways[0]}.`;
};

const TornPages: React.FC<{ collectedLore: string[]; visibleRegions: RegionId[]; hasUncharted: boolean }> = ({ collectedLore, visibleRegions, hasUncharted }) => (
  <div className="spd-world-list">
    {visibleRegions.map((reg) => {
      const pages = LORE_PAGES.filter((p) => p.region === reg);
      const foundCount = pages.filter((p) => collectedLore.includes(p.id)).length;
      const complete = foundCount === pages.length;
      return (
        <div key={reg} className="spd-world-region">
          <h4>
            {REGION_META[reg].name} ({foundCount}/{pages.length}) <span className="spd-hint-line">{complete ? '✨ +2 Max HP bonus unlocked' : 'All three: +2 Max HP'}</span>
          </h4>
          {pages.map((p) => {
            const has = collectedLore.includes(p.id);
            return (
              <div key={p.id} className={`spd-world-entry ${has ? '' : 'is-hidden'}`}>
                <strong>{has ? p.title : 'Undiscovered page'}</strong>
                <p className={has ? 'spd-world-text' : 'spd-hint-line'}>{has ? p.text : 'Lying somewhere on the first floors of this region.'}</p>
              </div>
            );
          })}
        </div>
      );
    })}
    {hasUncharted && (
      <div className="spd-world-region">
        <h4>Uncharted Depths</h4>
        <p className="spd-hint-line">More pages await in regions not yet reached.</p>
      </div>
    )}
  </div>
);

