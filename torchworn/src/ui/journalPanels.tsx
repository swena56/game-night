/** Two pages of the journal: how it has ended, and what has been learnt by doing (fieldcraft). Only what was found. */
import React, { useMemo, useState } from 'react';
import { AFFIX_BY_ID } from '../core/affixData';
import type { Chronicle, DeedId } from '../core/chronicle';
import { compendium } from '../core/compendium';
import { HERO_CLASS_DEFS } from '../core/content';
import { INNATE_BY_AFFIX, INNATES } from '../core/expansionItems';
import type { ItemCategory } from '../core/types';
import { ENDING_IDS, ENDINGS } from '../core/endings';
import type { Profile } from '../save/profile';

/** What doing a thing once teaches. Written after the fact, never as a promise. */
export const FIELD_NOTES: Partial<Record<DeedId, { name: string; text: string }>> = {
  sconce: { name: 'Cold sconces', text: 'A wall lamp takes a flame and gives one back. Lit, it holds the dark off the room for good.' },
  vigil_lamp: { name: 'Vigil lamps', text: 'Somebody meant these to be kept. Lighting one steadies the mind as well as the room.' },
  ritual: { name: 'Interrupted rites', text: 'The chanters need all their voices. Break the circle and the rite falls in on itself.' },
  avenues_lit: { name: 'The lamplighter\'s round', text: 'Lamps asked for by name matter more to the one asking than the oil they cost.' },
  explorer: { name: 'The lost', text: 'Not everyone who went down is dead. A little help sends one home, and they remember.' },
  rescue: { name: 'Shackles', text: 'The chains down here will open for anyone who stops to try them.' },
  veiled_door: { name: 'Doors that are not there', text: 'A frayed mind can find a door in a wall. It opens. It does lead somewhere.' },
  veiled_shrine: { name: 'Shrines out of sight', text: 'Some things only stand still for a mind that is coming apart, and they deal fairly, after their fashion.' },
  veiled_peddler: { name: 'The peddler nobody sees', text: 'There is a trader who sells only to the badly frayed.' },
  singing_stone: { name: 'Singing stone', text: 'The stone remembers a tune. Standing near it a while, so do you.' },
  dark_reading: { name: 'Marks for the dark', text: 'Some writing shows only with the torch out, or when you are not yourself.' },
  gloam_mark: { name: 'Gloam marks', text: 'Pale marks on the wall point to things. Whoever left them could see without a light.' },
  hollow_met: { name: 'The one who follows', text: 'Stay long enough in the dark and something tall comes to look. Light sends it off. So does being in good spirits.' },
  walked_dark: { name: 'Walking blind', text: 'With the torch out you are much harder to see, and so is everything else.' },
  choir_circle: { name: 'The Choir\'s circle', text: 'Sit where they sat, and it is quiet for a time.' },
  lair_terror: { name: 'Lairs', text: 'Behind the walls that breathe there is sometimes a thing the whole region has been walking round.' },
  undone_guardian: { name: 'Guardians', text: 'Each guardian leans on something in its hall. Take that away first.' },
  secret_chamber: { name: 'Walls that breathe', text: 'Water, moss or ash where none should be: there is a room behind it.' },
  legacy: { name: 'Those before you', text: 'Now and then the bones are somebody you sent.' },
};

/** Questions raised by one discovery and answered by another: shown only between the two. */
export const MYSTERIES: { asks: DeedId; until: DeedId; text: string }[] = [
  { asks: 'gloam_mark', until: 'dark_reading', text: 'Whoever left the gloam marks wrote more than marks. How did they read it?' },
  { asks: 'walked_dark', until: 'hollow_met', text: 'With the torch out, it felt as though something else had stopped to listen.' },
  { asks: 'hollow_met', until: 'veiled_shrine', text: 'The tall one looked at an empty corner before it looked at you. What stands there?' },
  { asks: 'singing_stone', until: 'choir_circle', text: 'The stone knows half a tune. Somebody sat somewhere and sang the rest.' },
  { asks: 'veiled_door', until: 'veiled_peddler', text: 'Someone had swept the floor behind the door that was not there.' },
  { asks: 'secret_chamber', until: 'lair_terror', text: 'Some of the walls that breathe have claw marks on this side.' },
  { asks: 'vigil_lamp', until: 'avenues_lit', text: 'The vigil lamps were on somebody\'s round. Who is still waiting for them?' },
];

export const EndingsPanel: React.FC<{ profile: Profile }> = ({ profile }) => {
  const seen = ENDING_IDS.filter((id) => profile.endings[id]);
  return (
    <div className="spd-archive" data-testid="journal-endings">
      {seen.map((id) => {
        const e = ENDINGS[id];
        const l = profile.endings[id]!;
        return (
          <div key={id} className="spd-inspect-box" style={{ marginTop: 0, borderColor: e.color }}>
            <strong><span aria-hidden="true">{e.icon}</span> {e.title}</strong>
            <p style={{ margin: '4px 0' }}>{e.memory}</p>
            <div className="spd-hint-line">
              First by {l.name ? `${l.name}, ` : ''}{HERO_CLASS_DEFS[l.heroClass as keyof typeof HERO_CLASS_DEFS]?.name ?? 'a delver'}{l.first ? `, ${l.first}` : ''}{l.times > 1 ? ` · ${l.times} times since the first telling` : ''}
            </div>
          </div>
        );
      })}
      <p className="spd-hint-line">{seen.length === 0 ? 'No descent has come to its end yet.' : seen.length < ENDING_IDS.length ? 'It could have gone another way. What you do on the way down is most of it.' : 'You have seen it end every way it can.'}</p>
    </div>
  );
};

export const FieldcraftPanel: React.FC<{ profile: Profile; now?: Chronicle }> = ({ profile, now }) => {
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();
  const hit = (...t: string[]) => !q || t.join(' ').toLowerCase().includes(q);
  const known = new Set<string>([...profile.craft, ...Object.keys(now?.deeds ?? {})]);
  const notes = (Object.entries(FIELD_NOTES) as [DeedId, { name: string; text: string }][]).filter(([id, n]) => known.has(id) && hit(n.name, n.text));
  const gear = [...new Set([...profile.gear, ...(now?.gear ?? [])])].map((id) => AFFIX_BY_ID.get(id) ?? INNATE_BY_AFFIX.get(id)).filter((a): a is NonNullable<typeof a> => Boolean(a)).filter((a) => hit(a.name, a.text));
  const open = MYSTERIES.filter((m) => known.has(m.asks) && !known.has(m.until) && hit(m.text));
  const any = known.size > 0 || profile.gear.length > 0 || Boolean(now?.gear.length);
  return (
    <div className="spd-archive" data-testid="journal-fieldcraft">
      <div className="spd-hint-line">Written down once you have seen it for yourself.</div>
      {any && <div className="spd-archive-bar"><input type="search" aria-label="Search fieldcraft" placeholder="Search…" value={query} onChange={(e) => setQuery(e.target.value)} /></div>}
      {notes.length > 0 && <strong>The dungeon</strong>}
      {notes.map(([id, n]) => <div key={id} className="spd-inspect-box" style={{ marginTop: 0 }}><strong>{n.name}</strong><div className="spd-hint-line">{n.text}</div></div>)}
      {open.length > 0 && <strong>Unresolved</strong>}
      {open.map((m) => <div key={m.asks} className="spd-inspect-box" style={{ marginTop: 0 }}><div className="spd-hint-line">{m.text}</div></div>)}
      {gear.length > 0 && <strong>Gear, at work</strong>}
      {gear.map((a) => <div key={a.id} className="spd-inspect-box" style={{ marginTop: 0 }}><strong>{a.name}</strong><div className="spd-hint-line">{a.text}{a.drawback ? ` ${a.drawback}` : ''}</div></div>)}
      {!notes.length && !gear.length && !open.length && <p className="spd-hint-line">{any && q ? 'Nothing matches.' : 'Nothing yet.'}</p>}
    </div>
  );
};

const KIND_NAMES: Record<ItemCategory, string> = {
  weapon: 'Weapons', armor: 'Armor', head: 'Helmets', hands: 'Gloves', feet: 'Boots', ring: 'Rings', wand: 'Wands', potion: 'Potions', scroll: 'Scrolls & stones', thrown: 'Thrown',
  fuel: 'Torch oils', seed: 'Seeds', food: 'Food', key: 'Keys', gold: 'Gold', misc: 'Artifacts & oddments',
};

/** Every item there is: what it does once you have held one, and where to look for it either way. */
export const CompendiumPanel: React.FC<{ found: readonly string[] }> = ({ found }) => {
  const [query, setQuery] = useState('');
  const [kind, setKind] = useState<ItemCategory | 'all'>('all');
  const all = useMemo(compendium, []);
  const have = new Set(found);
  const q = query.trim().toLowerCase();
  const rows = all.filter((e) => (kind === 'all' || e.category === kind)
    && (!q || `${e.name} ${e.where.join(' ')} ${have.has(e.id) ? `${e.text} ${INNATES.get(e.id)?.name ?? ''}` : ''}`.toLowerCase().includes(q)));
  const kinds = (Object.keys(KIND_NAMES) as ItemCategory[]).filter((k) => all.some((e) => e.category === k));
  return (
    <div className="spd-archive" data-testid="journal-compendium">
      <div className="spd-hint-line">{all.filter((e) => have.has(e.id)).length} of {all.length} held. What an item does is written in once you have had one; where to look is not a secret.</div>
      <div className="spd-archive-bar">
        <input type="search" aria-label="Search items" placeholder="Name, place, merchant…" value={query} onChange={(e) => setQuery(e.target.value)} />
        <select aria-label="Kind of item" value={kind} onChange={(e) => setKind(e.target.value as ItemCategory | 'all')}>
          <option value="all">Everything</option>
          {kinds.map((k) => <option key={k} value={k}>{KIND_NAMES[k]}</option>)}
        </select>
      </div>
      {rows.map((e) => {
        const known = have.has(e.id);
        const own = INNATES.get(e.id);
        return (
          <div key={e.id} className="spd-inspect-box" style={{ marginTop: 0, borderColor: known ? e.color : undefined }}>
            <strong>{e.name}</strong> <span className="spd-hint-line">{KIND_NAMES[e.category]}{e.tier ? `, tier ${e.tier}` : ''}{known ? '' : ', not yet held'}</span>
            {known && <div className="spd-hint-line">{e.text}</div>}
            {known && own && <div className="spd-hint-line"><b>{own.name}</b>: {own.text}{own.drawback ? ` ${own.drawback}` : ''}</div>}
            {e.where.map((w) => <div key={w} className="spd-hint-line"><i>{w}</i></div>)}
          </div>
        );
      })}
      {!rows.length && <p className="spd-hint-line">Nothing matches.</p>}
    </div>
  );
};
