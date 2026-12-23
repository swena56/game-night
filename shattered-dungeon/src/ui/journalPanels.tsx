/** Two pages of the journal: how it has ended, and what has been learnt by doing (fieldcraft). Only what was found. */
import React, { useState } from 'react';
import { AFFIX_BY_ID } from '../core/affixData';
import type { Chronicle, DeedId } from '../core/chronicle';
import { HERO_CLASS_DEFS } from '../core/content';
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
  const gear = [...new Set([...profile.gear, ...(now?.gear ?? [])])].map((id) => AFFIX_BY_ID.get(id)).filter((a): a is NonNullable<typeof a> => Boolean(a)).filter((a) => hit(a.name, a.text));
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
