import { useState } from 'react';
import { HERO_CLASS_DEFS, sanitizeChallenges } from '../core/content';
import { canShare, readRunCode, setupOf, writeRunCode, type RunSetup } from '../core/runCode';
import type { GameEngine } from '../core/engine';
import type { ChallengeId, HeroClass } from '../core/types';
import { loadBookmarks, removeBookmark, runLengthLabel, saveBookmark, type SeedBookmark } from '../save/storage';

/** What a bookmark plays: all it was saved with, or what an older one kept. */
export function setupOfBookmark(b: SeedBookmark): RunSetup {
  const read = b.code ? readRunCode(b.code) : null;
  if (read?.ok) return read.setup;
  return { seed: b.seed, heroClass: b.heroClass as HeroClass, difficulty: b.difficulty, maxDepth: b.maxDepth, challenges: sanitizeChallenges(b.challenges as ChallengeId[]), ascension: 0, heroic: false, bossRush: false, mystery: false };
}

/** #2640: seeds worth another visit, each with a note and the setup it was played with. */
export function SeedBookmarks({ engine, onPlay }: { engine: GameEngine; onPlay?: (s: RunSetup) => void }) {
  const [list, setList] = useState(loadBookmarks);
  const [note, setNote] = useState('');
  const cfg = engine.state.config;
  const here = list.find((b) => b.seed === cfg.seed && b.heroClass === cfg.heroClass);
  return (
    <div className="spd-inspect-box" data-testid="seed-bookmarks">
      <strong>Saved seeds</strong>
      <form
        className="spd-bookmark-form"
        onSubmit={(e) => {
          e.preventDefault();
          setList(saveBookmark({ seed: cfg.seed, heroClass: cfg.heroClass, note, savedAt: new Date().toISOString(), difficulty: cfg.difficulty, maxDepth: cfg.maxDepth, challenges: cfg.challenges ?? [], code: canShare(cfg) ? writeRunCode(setupOf(cfg)) : undefined }));
          setNote('');
        }}
      >
        <input
          type="text"
          value={note}
          maxLength={120}
          onChange={(e) => setNote(e.target.value)}
          placeholder={here?.note || 'Why is this one worth coming back to?'}
          aria-label="Note for this run's seed"
        />
        <button className="spd-btn" type="submit">{here ? 'Update note' : "Save this run's seed"}</button>
      </form>
      {list.map((b) => (
        <div key={`${b.seed}|${b.heroClass}`} className="spd-bookmark">
          <div>
            <strong>{b.note || b.seed}</strong>
            <div className="spd-hint-line">
              {HERO_CLASS_DEFS[b.heroClass as HeroClass]?.name ?? b.heroClass} · {runLengthLabel(b.maxDepth)}{b.difficulty === 'hard' ? ' · Hard' : ''}
              {b.challenges.length ? ` · ${b.challenges.length} ${b.challenges.length === 1 ? 'omen' : 'omens'}` : ''}{b.note ? ` · ${b.seed}` : ''}
            </div>
          </div>
          <div className="spd-action-row">
            {onPlay && <button className="spd-btn" onClick={() => onPlay(setupOfBookmark(b))}>Play</button>}
            <button className="spd-btn" aria-label={`Remove ${b.note || b.seed}`} onClick={() => setList(removeBookmark(b.seed, b.heroClass))}>Remove</button>
          </div>
        </div>
      ))}
    </div>
  );
}
