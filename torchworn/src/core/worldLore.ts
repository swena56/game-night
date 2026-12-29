/**
 * World building: the story under the descent, told in pieces.
 *
 * The canon, kept short so every line below agrees with it:
 * - A city was raised over a shaft where a flame burned in the rock, the First Flame. Its keepers, the Wick (sigil: a
 *   flame inside a ring), hung a chain of lamps all the way down, "so the deep would always see a light above it".
 *   Their vow is the Threshold's inscription: "What the dark takes, the light remembers."
 * - The Wardens kept the Iron Gaol and swore their oaths on the flame (sigil: key and chain).
 * - The Gilded Court of Sovereign Auric (sigil: a crown over an open hand) cut the Heart out of the First Flame and set
 *   it in gold so their king would never die: the Crown of the Shattered Heart. It cracked the night he first wore it.
 * - Something woke at the bottom when the Heart was taken and began to climb toward the light: Vaelor.
 * - The Guttering: the night every lamp in the descent went out. It was not a failure. The Wick put them out, from the
 *   bottom up, so the thing climbing would have nothing to climb toward. The Wardens jailed the lamplighters for it.
 * - The Ember Choir (sigil: a broken circle with a point inside) went down to sing it back to sleep, and did not return.
 * - Nine descents have gone down since; none came back. The player's is the tenth.
 *
 * Nothing here changes play. Entries are unlocked by `discovery` events (both engines emit them; co-op clients get them
 * in the state packet), and the journal itself lives on each player's device, across runs.
 */
import { DISCOVERY_JOURNAL } from './discoveryLore';
import { REGIONAL_JOURNAL } from './regionalJournal';
import type { EnemyKind, RegionId } from './types';

export type SigilId = 'wick' | 'gaol' | 'court' | 'choir' | 'nine' | 'deep';

export interface SigilDef {
  id: SigilId;
  name: string;
  /** The faction or idea it stands for, one line. */
  meaning: string;
}

export const SIGILS: Record<SigilId, SigilDef> = {
  wick: { id: 'wick', name: 'The Ringed Flame', meaning: 'The Wick, keepers of the lamps that ran down the shafts.' },
  gaol: { id: 'gaol', name: 'Key and Chain', meaning: 'The Wardens of the Iron Gaol, sworn on the flame.' },
  court: { id: 'court', name: 'The Open Hand', meaning: 'The Gilded Court of Sovereign Auric, who would not die.' },
  choir: { id: 'choir', name: 'The Broken Circle', meaning: 'The Ember Choir, who went down singing.' },
  nine: { id: 'nine', name: 'Nine Notches', meaning: 'The descents before yours. None came back.' },
  deep: { id: 'deep', name: 'The Coil', meaning: 'What waits where the warmth comes from.' },
};

export type JournalKind = 'place' | 'person' | 'record' | 'event';

/** How the journal is sorted for reading: what an entry is about, whatever form it was found in. */
export type JournalTopic = 'history' | 'expeditions' | 'entities' | 'factions' | 'rituals';
export const JOURNAL_TOPICS: readonly { id: JournalTopic; label: string; blurb: string }[] = [
  { id: 'history', label: 'History', blurb: 'What this place was, and the night it changed.' },
  { id: 'expeditions', label: 'Expeditions', blurb: 'Those who came down before you.' },
  { id: 'entities', label: 'Entities', blurb: 'What lives here, or does something like it.' },
  { id: 'factions', label: 'Factions', blurb: 'The Wick, the Wardens, the Court and the Choir.' },
  { id: 'rituals', label: 'Rituals and artifacts', blurb: 'Oaths, flames, crowns and circles.' },
];

export interface JournalEntry {
  id: string;
  kind: JournalKind;
  region: RegionId;
  title: string;
  /** Two or three sentences at most: read in a breath, between turns. */
  text: string;
  sigil: SigilId;
  /** Related journal entries, torn pages (`page:<id>`) and creatures (`foe:<kind>`). */
  links?: string[];
  /** Where the journal files it; by default its sigil and kind decide (journalTopic). */
  topic?: JournalTopic;
}

const RITUAL_ENTRIES = new Set(['event_vigil_lamp', 'wax_laboratory', 'gilded_oath', 'choir_marks', 'relief_court', 'plaque_court', 'chamber_reliquary', 'the_physician']);

export function journalTopic(e: JournalEntry): JournalTopic {
  if (e.topic) return e.topic;
  if (RITUAL_ENTRIES.has(e.id)) return 'rituals';
  if (e.sigil === 'nine') return 'expeditions';
  if (e.id.startsWith('boss_') || e.id.startsWith('mb_') || e.sigil === 'deep') return 'entities';
  if (e.kind === 'place' || e.kind === 'event') return 'history';
  return 'factions';
}

/** The inscription itself survives a run. Its directions belong to the particular wall where it was read. */
export type InscriptionDef = JournalEntry & { form: 'relief' | 'plaque' };

export const INSCRIPTIONS: readonly InscriptionDef[] = [
  { id: 'relief_cisterns', region: 'sewers', kind: 'record', form: 'relief', sigil: 'wick', title: 'The Last Bucket',
    text: 'A line of keepers passes buckets up the stair. At the top, a child pours the water over a lamp. Someone has polished the little hands smooth.',
    links: ['lm_weeping_culvert', 'person_drowned_lamplighter'] },
  { id: 'plaque_cisterns', region: 'sewers', kind: 'record', form: 'plaque', sigil: 'gaol', title: 'Flood Marks',
    text: 'The Sluice Warden cut a line here for every flood. The last line runs up the wall, across the ceiling and down the other side. Beside it he wrote “Still warm.”',
    links: ['person_sluice_warden', 'lm_sunken_bell'] },
  { id: 'relief_gaol', region: 'prison', kind: 'record', form: 'relief', sigil: 'gaol', title: 'Changing the Guard',
    text: 'Two Wardens clasp hands over a flame. The one coming off watch has worn through his boots. Beneath his visor the mason has cut a row of bare teeth.',
    links: ['roll_call', 'lm_warden_gate'] },
  { id: 'plaque_gaol', region: 'prison', kind: 'record', form: 'plaque', sigil: 'wick', title: 'Prisoners’ Effects',
    text: 'The clerk lists forty lamp hooks, forty pairs of shears and a single box of matches. The seal on the box was intact when the Wick surrendered.',
    links: ['wick_cell', 'person_turnkeys_widow'] },
  { id: 'relief_caves', region: 'caves', kind: 'record', form: 'relief', sigil: 'deep', title: 'The Sounding Shaft',
    text: 'A miner lowers a plumb line into the rock. Far below him the line curls into a coil. A second hand has carved the same coil around his wrist.',
    links: ['lm_glimmer_garden', 'person_cartographer'] },
  { id: 'plaque_caves', region: 'caves', kind: 'record', form: 'plaque', sigil: 'nine', title: 'The Borrowed Pick',
    text: '“Sixth descent. Took a pick from the Fifth. Left two spare heads for the Seventh.” A smaller hand has added “Thank you.”',
    links: ['last_dig', 'nine_camp'] },
  { id: 'relief_court', region: 'metropolis', kind: 'record', form: 'relief', sigil: 'court', title: 'A Fitting for Auric',
    text: 'A goldsmith holds the Crown above Auric’s brow. Two apprentices brace the Heart with tongs. The sculptor cut three faint outlines around it, as if it moved.',
    links: ['person_ogre_smith', 'lm_sovereign_likeness'] },
  { id: 'plaque_court', region: 'metropolis', kind: 'record', form: 'plaque', sigil: 'court', title: 'The Coronation Bill',
    text: 'The Court paid for a crown, a feast and a hundred years of candles. The final charge, entered the next morning, was for a single gold staple to mend the crown.',
    links: ['unfinished_feast', 'gilded_oath'] },
  { id: 'relief_halls', region: 'halls', kind: 'record', form: 'relief', sigil: 'choir', title: 'A Rest in the Music',
    text: 'The Choir descends in pairs, a note above each head. Halfway down the stair the notes stop. The singers have turned to listen to the stone beneath their feet.',
    links: ['choir_marks', 'lm_ember_choir'] },
  { id: 'plaque_halls', region: 'halls', kind: 'record', form: 'plaque', sigil: 'nine', title: 'The Ninth Answer',
    text: 'Nine names run down the brass. Below them someone has scratched “We called the roll at the gate. Something in the dark answered for each of us.”',
    links: ['lm_heart_gate', 'place_threshold'] },
];

export const JOURNAL_ENTRIES: readonly JournalEntry[] = [
  ...INSCRIPTIONS,
  ...REGIONAL_JOURNAL,
  ...DISCOVERY_JOURNAL,
  // ---- places: the Threshold and the landmarks -------------------------------------------------------------------
  { id: 'place_threshold', kind: 'place', region: 'sewers', sigil: 'nine', title: 'The Threshold',
    text: 'A last chapel above the shaft. Each descent leaves what it can spare on the altar for the next. The words over the door are a Wick vow.',
    links: ['nine_camp', 'page:sewers_1'] },
  { id: 'lm_weeping_culvert', kind: 'place', region: 'sewers', sigil: 'wick', title: 'The Weeping Culvert',
    text: 'Water pours from the dark overhead into a round pool. A soot line runs up beside it: the Wick hung their first lamp here, where the falls would carry its glow down.',
    links: ['page:sewers_2', 'person_drowned_lamplighter'] },
  { id: 'lm_sunken_bell', kind: 'place', region: 'sewers', sigil: 'wick', title: 'The Sunken Bell',
    text: 'A great bronze bell lies half-drowned, cast with a ringed flame and the words RING WHEN THE LAMPS FAIL. Its clapper is chained fast. Nobody rang it.',
    links: ['person_sluice_warden', 'boss_mire_sovereign'] },
  { id: 'lm_warden_gate', kind: 'place', region: 'prison', sigil: 'gaol', title: "The Wardens' Gate",
    text: 'A gatehouse stands alone in the hall, its doors stamped with key and chain. There is no wall on either side of it. Whatever it was built to shut, it was never a place.',
    links: ['page:prison_1', 'foe:prison_guard'] },
  { id: 'lm_gaol_beacon', kind: 'place', region: 'prison', sigil: 'wick', title: 'The Gaol Beacon',
    text: 'A lamp column as tall as the cell blocks, cold. The wick was not burnt down. It was cut, cleanly, by someone who knew how.',
    links: ['wick_cell', 'person_turnkeys_widow'] },
  { id: 'lm_broken_span', kind: 'place', region: 'caves', sigil: 'wick', title: 'The Broken Span',
    text: 'A dwarven bridge over a drop with no bottom, snapped in the middle. The break is old and clean, and the ringed flame is chiselled on the near side. It was dropped on purpose.',
    links: ['boss_ironclad_colossus', 'page:caves_1'] },
  { id: 'lm_glimmer_garden', kind: 'place', region: 'caves', sigil: 'deep', title: 'The Glimmer Garden',
    text: 'Pale stalks lean toward the crystals the way grass above leans toward the sun. Down here, life learned to do without fire. It does not like yours.',
    links: ['foe:bat', 'page:caves_3'] },
  { id: 'lm_sovereign_likeness', kind: 'place', region: 'metropolis', sigil: 'court', title: "The Sovereign's Likeness",
    text: 'Auric, carved twice life-size, one hand held out open. The crown on the statue has been chiselled away, carefully, by the people who carved it.',
    links: ['boss_sovereign_auric', 'page:metropolis_1'] },
  { id: 'lm_quiet_library', kind: 'place', region: 'metropolis', sigil: 'wick', title: 'The Quiet Library',
    text: 'Shelves to the vault, and every lamp-niche empty. The catalogue on the lectern ends with one line: ALL LIGHTS REMOVED BY ORDER OF THE WICK.',
    links: ['wick_vigil', 'person_rodwright'] },
  { id: 'lm_ember_choir', kind: 'place', region: 'halls', sigil: 'choir', title: 'The Ember Choir',
    text: 'Stone figures kneel in a ring around a cold brazier, mouths open on the same note. Ash has settled in their throats. They are not statues.',
    links: ['choir_marks', 'person_fencing_master'] },
  { id: 'lm_heart_gate', kind: 'place', region: 'halls', sigil: 'deep', title: 'The Heart Gate',
    text: 'An arch of black glass split by a glowing crack, standing in an empty hall. Warm air moves through it slowly, in and out, like sleep.',
    links: ['boss_vaelor', 'page:halls_3'] },

  // ---- records: the storytelling scenes ---------------------------------------------------------------------------
  { id: 'last_stand', kind: 'record', region: 'sewers', sigil: 'nine', title: 'Last Stand',
    text: 'They piled everything against the door and stood behind it. But the barricade faces into the room, not out. Whatever came for them was already inside.',
    links: ['nine_camp'] },
  { id: 'nine_camp', kind: 'record', region: 'sewers', sigil: 'nine', title: 'The Ninth Camp',
    text: 'Bedrolls for six around a fire nobody lit. A page in a careful hand: "Day three. The torch draws them. We sleep in the dark now, and keep our stash where they will not look."',
    links: ['place_threshold', 'person_broker'] },
  { id: 'wick_vigil', kind: 'record', region: 'sewers', sigil: 'wick', title: 'The Snuffed Vigil',
    text: 'A ring of candles round a broken shrine, every wick pinched out between finger and thumb. Not blown, not burnt down. Put out, one at a time, with care.',
    links: ['lm_gaol_beacon', 'fallen_lamplighter'] },
  { id: 'fallen_lamplighter', kind: 'record', region: 'sewers', sigil: 'wick', title: 'Fallen Lamplighter',
    text: 'A lamp-pole, a cracked lamp, a ringed-flame badge on a cloak gone to rags. The lamp had been put out before she fell. She was walking down, not up.',
    links: ['person_drowned_lamplighter', 'wick_vigil'] },
  { id: 'wick_cell', kind: 'record', region: 'prison', sigil: 'wick', title: "The Lamplighter's Cell",
    text: 'Above the empty shackles someone scratched a ringed flame, and under it: WE DID IT SO IT COULD NOT SEE YOU.',
    links: ['lm_gaol_beacon', 'person_turnkeys_widow'] },
  { id: 'roll_call', kind: 'record', region: 'prison', sigil: 'gaol', title: 'The Last Roll-Call',
    text: "A Warden's desk with the roll still open. Every name is struck through but the last, the Warden's own, and beside it: STILL ON DUTY.",
    links: ['boss_razor_phantom', 'foe:skeleton'] },
  { id: 'last_dig', kind: 'record', region: 'caves', sigil: 'nine', title: 'The Last Dig',
    text: 'Picks and a crushed lantern under fallen stone. The tunnel slopes down and gets warmer the further it goes. They were not digging out.',
    links: ['lm_broken_span'] },
  { id: 'wax_laboratory', kind: 'record', region: 'caves', sigil: 'court', title: 'The Wax Laboratory',
    text: 'Alembics crusted with tallow and something darker. Pages of notes on a flame that burns without oil, signed with an open hand. The last page is torn out.',
    links: ['person_rodwright', 'lm_sovereign_likeness'] },
  { id: 'broken_cache', kind: 'record', region: 'prison', sigil: 'nine', title: 'Broken Cache',
    text: 'Supply crates split open and the oil taken. Whoever looted this left the coin where it fell. Down here, only one thing is worth stealing.',
    links: ['nine_camp'] },
  { id: 'feeding_ground', kind: 'record', region: 'caves', sigil: 'deep', title: 'Feeding Ground',
    text: 'Bones heaped in a corner, some still pink. None of them died here. They were dragged, in the dark, from wherever the light failed them.',
    links: ['lm_glimmer_garden'] },
  { id: 'unfinished_feast', kind: 'record', region: 'metropolis', sigil: 'court', title: 'The Unfinished Feast',
    text: 'A long table laid for a court, goblets full of dust. The chair at its head has been turned around, to face away from the guests and toward the deep.',
    links: ['lm_sovereign_likeness', 'boss_sovereign_auric'] },
  { id: 'choir_marks', kind: 'record', region: 'halls', sigil: 'choir', title: 'Choir Marks',
    text: 'A broken circle chalked on the stone with a point at its centre. Bones kneel along its edge, every skull bowed toward the floor, toward the warmth.',
    links: ['lm_ember_choir', 'pilgrims_rest'] },
  { id: 'pilgrims_rest', kind: 'record', region: 'halls', sigil: 'choir', title: "Pilgrims' Rest",
    text: 'Shoes in a neat row, filled with ash. The Choir walked the last of the way barefoot, so as not to wake it with their steps.',
    links: ['choir_marks', 'person_fencing_master'] },
  { id: 'petition_line', kind: 'record', region: 'metropolis', sigil: 'court', title: 'The Petition Queue',
    text: 'A clerk\'s desk and shoes left in a neat queue. The ledger stops mid-entry on the night of the Guttering: "For oil—", written three times in a steadier hand each time.',
    links: ['unfinished_feast', 'lm_quiet_library'] },
  { id: 'gilded_oath', kind: 'record', region: 'metropolis', sigil: 'court', title: 'The Gilded Oath',
    text: 'A cracked plinth and a goblet overturned in ash. The court swore to keep the Crown\'s watch in shifts; when the Heart cracked, none of them were relieved.',
    links: ['unfinished_feast', 'lm_sovereign_likeness'] },

  // ---- people: the quest-givers, once helped, and strangers met along the way -------------------------------------
  { id: 'person_drowned_lamplighter', kind: 'person', region: 'sewers', sigil: 'wick', title: 'The Drowned Lamplighter',
    text: 'Kept lamp forty-one until the order came down the chain to put it out. She did. She has been sorry every day since, and would do it again.',
    links: ['fallen_lamplighter', 'lm_weeping_culvert'] },
  { id: 'person_sluice_warden', kind: 'person', region: 'sewers', sigil: 'gaol', title: 'The Sluice Warden',
    text: 'Opened every sluice on the night of the Guttering, to drown the lower stair. "It came up anyway," he says. "Through the water. Warm."',
    links: ['lm_sunken_bell', 'page:sewers_3'] },
  { id: 'person_rodwright', kind: 'person', region: 'prison', sigil: 'court', title: 'The Exiled Rodwright',
    text: 'Made wands for the court until Auric asked for one that would never run dry. The rodwright said no such thing should exist, and was sent to the Gaol to think it over.',
    links: ['wax_laboratory', 'page:prison_3'] },
  { id: 'person_turnkeys_widow', kind: 'person', region: 'prison', sigil: 'gaol', title: "The Turnkey's Widow",
    text: 'Her husband kept the keys to the lamplighters\' cells. "They came quietly," she says. "They said others would put it back."',
    links: ['wick_cell', 'lm_warden_gate'] },
  { id: 'person_ogre_smith', kind: 'person', region: 'caves', sigil: 'court', title: 'The Ogre Smith',
    text: 'Forged the setting for the Crown. The gold was never the hard part. Holding the stone still was. It beat, and it pulled downward.',
    links: ['lm_sovereign_likeness', 'page:halls_3'] },
  { id: 'person_cartographer', kind: 'person', region: 'caves', sigil: 'nine', title: 'The Lost Cartographer',
    text: 'Has mapped every shaft but one, the one the Wick sealed. "Every map I make ends at a door. Lately the doors have been open."',
    links: ['lm_broken_span', 'nine_camp'] },
  { id: 'person_broker', kind: 'person', region: 'metropolis', sigil: 'nine', title: 'The Grinning Broker',
    text: 'Deals in what the Nine left behind. Swears he once bought a torch off a dead man that had climbed back up the shaft by itself, still burning.',
    links: ['nine_camp', 'place_threshold'] },
  { id: 'person_fencing_master', kind: 'person', region: 'halls', sigil: 'choir', title: 'The Ashen Fencing Master',
    text: 'Taught the Choir\'s guards to fight. "They never meant to kill the thing below. They meant to sing it back to sleep. I taught them what to do when the song ran out."',
    links: ['lm_ember_choir', 'boss_vaelor'] },
  { id: 'rumor_sewers', kind: 'person', region: 'sewers', sigil: 'nine', title: "A Stranger's Account: the Cisterns",
    text: '"The night the lamps went out, the water came up the stairs. It was warm, like something was breathing on it from underneath."',
    links: ['person_sluice_warden'] },
  { id: 'rumor_prison', kind: 'person', region: 'prison', sigil: 'nine', title: "A Stranger's Account: the Gaol",
    text: '"The Wardens never locked a cell from the inside. Then one night they did, and kept walking their rounds behind the bars."',
    links: ['roll_call'] },
  { id: 'rumor_caves', kind: 'person', region: 'caves', sigil: 'nine', title: "A Stranger's Account: the Warren",
    text: '"Somebody cut that bridge to keep something below. Whatever it was, it is not below any more."',
    links: ['lm_broken_span'] },
  { id: 'rumor_metropolis', kind: 'person', region: 'metropolis', sigil: 'nine', title: "A Stranger's Account: the Underhold",
    text: '"The court still sets the table, every night. You can hear the cutlery if your torch is low enough."',
    links: ['unfinished_feast'] },
  { id: 'rumor_halls', kind: 'person', region: 'halls', sigil: 'nine', title: "A Stranger's Account: the Sanctum",
    text: '"I followed the singing down. Then it stopped, and I could hear what they had been singing over."',
    links: ['lm_ember_choir'] },

  // ---- events: bosses fallen, and the rare moments --------------------------------------------------------------
  { id: 'boss_mire_sovereign', kind: 'event', region: 'sewers', sigil: 'wick', title: 'The Mire Quiets',
    text: 'With the Mire Sovereign gone the cistern settles clear enough to see the bottom. There are lamps down there, hundreds of them, every one put out.',
    links: ['foe:mire_sovereign', 'wick_vigil'] },
  { id: 'boss_razor_phantom', kind: 'event', region: 'prison', sigil: 'gaol', title: 'The Phantom Unbound',
    text: 'Under the blades it wore a Warden\'s badge, polished. Its oath held it to the courtyard long after there was anyone left to guard.',
    links: ['foe:razor_phantom', 'roll_call'] },
  { id: 'boss_ironclad_colossus', kind: 'event', region: 'caves', sigil: 'wick', title: 'The Colossus Stilled',
    text: 'Its chest plate bears the ringed flame. The Wick built it to stand at the broken span, and it stood there until its crystals burnt its mind away.',
    links: ['foe:ironclad_colossus', 'lm_broken_span'] },
  { id: 'boss_sovereign_auric', kind: 'event', region: 'metropolis', sigil: 'court', title: "The Sovereign's Rest",
    text: 'Auric\'s hand falls open as he does. It is empty. Whatever he held, it was taken down below a long time before you came.',
    links: ['foe:sovereign_auric', 'lm_sovereign_likeness'] },
  { id: 'boss_vaelor', kind: 'event', region: 'halls', sigil: 'deep', title: 'The Rekindling',
    text: 'The coils loosen. In the Crown the cracked Heart beats once, warm and steady. It is yours to carry, up or back.',
    links: ['foe:vaelor', 'lm_heart_gate'] },
  { id: 'event_cold_breath', kind: 'event', region: 'halls', sigil: 'deep', title: 'A Cold Breath',
    text: 'Every flame in the chamber bowed the same way at once, toward the deep, and went out. Somewhere far below, something drew a breath.',
    links: ['lm_heart_gate', 'wick_vigil'] },
  { id: 'event_vigil_lamp', kind: 'event', region: 'prison', sigil: 'wick', title: 'The Vigil Lamp',
    text: 'A Wick lamp, cold. It took part of your own flame to light it, and when it caught, every hidden seam on the floor showed for a breath. The Wick built these to find their own way.',
    links: ['lm_gaol_beacon', 'wick_vigil'] },
  // ---- secret chambers (content expansion): found by reading the walls ------------------------------------------
  { id: 'chamber_reliquary', kind: 'place', region: 'caves', sigil: 'wick', title: 'A Reliquary',
    text: 'The Wick sealed their treasures where only a careful eye would look: behind a wall that breathes. Every reliquary holds one thing, and one only.',
    links: ['chamber_vault'] },
  { id: 'chamber_lair', kind: 'place', region: 'prison', sigil: 'deep', title: 'A Lair',
    text: 'Some of the things down here grew too large for the corridors and walled themselves in with what they had taken. They do not come out. You have to go in.',
    links: ['mb_drowned_bellkeeper', 'mb_the_redactor'] },
  { id: 'chamber_vault', kind: 'place', region: 'metropolis', sigil: 'court', title: 'A Forgotten Vault',
    text: "Auric's court hid its wealth in the walls when the gates sealed, meaning to come back. The dust on the coins says nobody did.",
    links: ['chamber_reliquary'] },
  { id: 'chamber_library', kind: 'place', region: 'metropolis', sigil: 'choir', title: 'A Hidden Library',
    text: 'Ledgers, prayers, a Choir hymnal with the last verse cut out. Someone wanted this knowledge kept, and not found.',
    links: ['page:metropolis_1'] },
  { id: 'chamber_camp', kind: 'place', region: 'sewers', sigil: 'nine', title: 'An Abandoned Sanctuary',
    text: 'One of the Nine slept here, walled in for safety, and left a ration and a flask for whoever read the wall next. The Nine still look after each other.',
    links: ['place_threshold'] },
  { id: 'chamber_garden', kind: 'place', region: 'caves', sigil: 'deep', title: 'An Underground Garden',
    text: 'Pale stalks and fat seed-heads in a room without a door. Someone tended them once. They grow toward where the lamp used to hang.',
    links: ['lm_glimmer_garden'] },
  { id: 'chamber_nest', kind: 'place', region: 'halls', sigil: 'deep', title: 'A Rare Nest',
    text: 'The biggest of its kind sleeps curled around a hoard of shiny things. It chose a room with one way in. So, now, did you.',
    links: ['chamber_lair'] },
  // ---- regional minibosses (regionalContent.ts), met in their lairs ----------------------------------------------
  { id: 'mb_drowned_bellkeeper', kind: 'person', region: 'sewers', sigil: 'wick', title: 'The Drowned Bellkeeper',
    text: 'Once rang the flood warning; still tolls for anyone who disturbs the cistern. It never rang the great bell. It has been singing for it ever since.',
    links: ['lm_sunken_bell', 'foe:bog_chanter'] },
  { id: 'mb_the_redactor', kind: 'person', region: 'prison', sigil: 'gaol', title: 'The Redactor',
    text: 'Strikes out names from the register with a heavy iron stamp. Every prisoner it struck out is free, in a way. Nobody remembers them.',
    links: ['lm_warden_gate', 'foe:prison_guard'] },
  { id: 'mb_geode_choir', kind: 'person', region: 'caves', sigil: 'choir', title: 'Choirmother of the Geodes',
    text: 'Its hum vibrates through the bedrock before you open the chamber. The Ember Choir learned their first song from it, and never thanked it.',
    links: ['lm_glimmer_garden', 'foe:shard_caller'] },
  { id: 'mb_tax_hound', kind: 'person', region: 'metropolis', sigil: 'court', title: 'The Tax Hound',
    text: 'Built to weigh tribute to the grain; forgives no shortfall. It is still collecting for a king who stopped counting.',
    links: ['boss_sovereign_auric', 'foe:golem'] },
  { id: 'mb_ash_cartographer', kind: 'person', region: 'halls', sigil: 'nine', title: 'The Ash Cartographer',
    text: 'One of the Nine, gone strange in the heat. Refuses to surrender the last accurate map of the descent, because it shows where the light went.',
    links: ['lm_heart_gate', 'foe:shade_duelist'] },
];

export interface MysteryDef {
  id: string;
  question: string;
  sigil: SigilId;
  /** Entries (or `page:<id>`) that bear on it. Any `need` of them answers it; there is always more than one way. */
  clues: string[];
  need: number;
  /** An entry that answers it outright when found (the end of the story does). */
  solvedBy?: string;
  answer: string;
  /** No entry settles it: enough threads bring up the readings people have given it, and it stays a question. */
  open?: boolean;
}

export const MYSTERIES: readonly MysteryDef[] = [
  {
    id: 'who_snuffed', question: 'Who let the lamps die?', sigil: 'wick', need: 4,
    clues: ['page:sewers_1', 'wick_vigil', 'fallen_lamplighter', 'lm_gaol_beacon', 'wick_cell', 'person_drowned_lamplighter', 'lm_quiet_library', 'boss_mire_sovereign', 'person_turnkeys_widow', 'petition_line', 'relief_cisterns', 'plaque_gaol', 'sign_soot_tally', 'echo_bucket_line', 'echo_surrender', 'sign_bridge_orders', 'room_vigil_lamps', 'sc_sluice_engine'],
    answer: 'The lamps did not fail. The Wick put them out themselves, from the bottom up, so that what woke when the Heart was taken would have no light to climb toward. The Wardens jailed them for it.',
  },
  {
    id: 'dead_posts', question: 'Why do the dead keep their posts?', sigil: 'gaol', need: 3,
    clues: ['page:prison_1', 'roll_call', 'boss_razor_phantom', 'lm_warden_gate', 'rumor_prison', 'person_turnkeys_widow', 'relief_gaol', 'sign_warden_oath', 'echo_round', 'sc_shield_wall', 'sc_opened_graves'],
    answer: 'The Wardens swore by the flame, and an oath sworn by the Heart holds until the Heart is whole again. The guards still walk because the Heart is still broken.',
  },
  {
    id: 'the_crown', question: 'What is the Crown of the Shattered Heart?', sigil: 'court', need: 4,
    clues: ['page:metropolis_1', 'page:halls_3', 'lm_sovereign_likeness', 'person_rodwright', 'person_ogre_smith', 'wax_laboratory', 'unfinished_feast', 'gilded_oath', 'boss_sovereign_auric', 'relief_court', 'plaque_court', 'sign_physician_plea', 'echo_coronation', 'room_glass_flame', 'sign_gilt_face'],
    answer: 'The Crown is the Heart of the First Flame, cut from the rock and set in gold so a king would never die. It cracked the first night he wore it, and that was the Guttering. Its place in the rock is still empty.',
  },
  {
    id: 'the_nine', question: 'Who came down before you?', sigil: 'nine', need: 3,
    clues: ['place_threshold', 'nine_camp', 'last_stand', 'broken_cache', 'last_dig', 'person_broker', 'person_cartographer', 'rumor_sewers', 'rumor_caves', 'rumor_metropolis', 'plaque_caves', 'plaque_halls', 'sc_drowned_watch', 'echo_sixth', 'sign_ash_names', 'sc_last_light', 'room_peddlers_rest'],
    answer: 'Nine descents before yours, each leaving its spare tools at the Threshold for the next. Theirs are the camps, the caches and the torn pages. Someone will find yours.',
  },
  {
    id: 'the_bottom', question: 'What waits at the bottom?', sigil: 'deep', need: 4, solvedBy: 'boss_vaelor',
    clues: ['page:halls_1', 'lm_ember_choir', 'lm_heart_gate', 'choir_marks', 'pilgrims_rest', 'person_fencing_master', 'event_cold_breath', 'rumor_halls', 'lm_glimmer_garden', 'plaque_cisterns', 'relief_caves', 'relief_halls', 'sign_choir_rest', 'echo_choir', 'sc_cold_ring', 'room_singing_stone'],
    answer: 'Vaelor is no demon. It is what the First Flame becomes without its Heart: a hunger that coils around the last warm thing and climbs toward any other.',
  },
  {
    id: 'the_dark', question: 'What does the dark take from you?', sigil: 'wick', need: 4,
    clues: ['sign_tide_dark', 'sign_drowned_name', 'sign_miners_chalk', 'sign_physician_plea', 'echo_last_climb', 'echo_sixth', 'room_glass_flame', 'room_unlit_library', 'deep_echo_caves', 'room_choir_circle', 'who_kept_it', 'sign_servants'],
    answer: 'The First Flame was where the deep kept its memory, and whatever its light fell on was remembered. Where no light falls the deep forgets, and it forgets you while you stand in it. What you feel slipping is not your nerve.',
  },
  {
    id: 'the_hollow', question: 'What is the thing that follows?', sigil: 'deep', need: 4,
    clues: ['the_hollow_name', 'sign_unsigned', 'sign_cell_count', 'sc_scraped_faces', 'deep_echo_sewers', 'deep_echo_prison', 'deep_echo_metropolis', 'deep_echo_halls', 'echo_ninth', 'sc_last_light', 'veiled_shrine', 'veiled_peddler', 'sc_wax_hoard'],
    answer: 'The Hollow is what stays when a person has been wholly forgotten: no name and no face, only the wish to stand near somebody who still has both. Fire reminds it of what it was. That is why it goes.',
  },
  {
    id: 'shut_from_within', question: 'Who shut the hidden doors?', sigil: 'deep', need: 4, open: true,
    clues: ['way_wax_seam', 'way_fevered_door', 'way_dead_contact', 'way_blind_glass', 'way_night_door', 'way_hollow_wall', 'meet_table', 'veiled_door'],
    answer: 'They were all shut from the inside. Each one asks for something: warmth, breath, a voice, the nerve to stand in the dark. Those are things the forgotten have not got. It was a good plan. The rooms are empty, and nobody has written down how they left.',
  },
  {
    id: 'the_tenth', question: 'Why does this place know you?', sigil: 'nine', need: 3, open: true,
    clues: ['sign_tenth', 'room_tenth_camp', 'room_singing_stone', 'plaque_halls', 'veiled_door', 'sign_ash_names', 'person_cartographer'],
    answer: 'Some say each descent is the same one, forgotten at the bottom and begun again at the top. Some say the deep only shows you what you bring. The camp was laid for you by someone. Nobody has written down who.',
  },
];

/** A restrained line under each region's title, the first time you enter it on a run. */
export const REGION_EPIGRAPHS: Record<RegionId, string> = {
  sewers: "Where the city's water goes to be forgotten.",
  prison: 'Every lock down here was turned from the outside.',
  caves: 'The lamp-chain ran out of hooks long before the rock ran out.',
  metropolis: 'A king who would not die, and a court that could not.',
  halls: 'The bottom of the world is warm.',
};

/** Which journal entry a boss's fall unlocks. */
export const BOSS_ENTRY: Partial<Record<EnemyKind, string>> = {
  mire_sovereign: 'boss_mire_sovereign',
  razor_phantom: 'boss_razor_phantom',
  ironclad_colossus: 'boss_ironclad_colossus',
  sovereign_auric: 'boss_sovereign_auric',
  vaelor: 'boss_vaelor',
};

/** One line under each guardian's name when it is first seen: who it was, in the story. */
export const BOSS_INTRO_LINE: Partial<Record<EnemyKind, string>> = {
  mire_sovereign: 'Grown in the dark cisterns from lamp oil and old blood.',
  razor_phantom: "It still wears a Warden's badge, and still keeps its post.",
  ironclad_colossus: 'Built by the Wick to hold the broken span. It forgot why.',
  sovereign_auric: 'He took the Heart so he would never die. He has not.',
  vaelor: 'Coiled around the Crown, where the warmth comes from.',
};

/** What each guardian says, or does, as it falls: the first beat of the defeat sequence, before the aftermath. */
export const BOSS_LAST_WORDS: Partial<Record<EnemyKind, string>> = {
  mire_sovereign: 'The Sovereign sags into its own pool and, for the first time in years, the cistern drains.',
  razor_phantom: 'Vex straightens, salutes an officer who is not there, and comes apart like smoke. "Relieved," it whispers.',
  ironclad_colossus: 'The Colossus locks mid-step. Something inside it ticks down, slower, slower, and stops.',
  sovereign_auric: '"Not yet," says Auric, as he has said ten thousand times. This time the Heart does not answer him.',
  vaelor: 'Vaelor uncoils. The Crown rolls free, and the warmth of the deep goes with it, up the shaft, toward the sky.',
};

/** What the floor does after its guardian falls (every sconce relights itself), and the line it reads. */
export const AFTERMATH_LINE: Record<RegionId, string> = {
  sewers: 'The water stills. One by one, the cold sconces on this floor catch light by themselves.',
  prison: 'Somewhere a lock turns. The sconces along the cell blocks flicker alight.',
  caves: 'The crystals dim, and the sconces on this floor take up the light they leave.',
  metropolis: 'A sigh passes through the halls. The sconces on this floor burn again, as if for a feast.',
  halls: 'The heat drops away. Every flame on the floor stands up straight.',
};

/** What is said after a guardian falls (#2685): one thing that changed, and someone who lives with it. */
export const EPILOGUE: Record<RegionId, string> = {
  sewers: 'Far off, the great sluice drains clear. Diver Kell\'s voice comes down a pipe: "Hear that? They have stopped groaning. I might go below the third grate now. Might."',
  prison: 'The courtyard portcullis goes up by itself, for the first time in years. An old turnkey is standing under it. "Well," he says, to nobody. "Go on, then. Everyone. Go on."',
  caves: 'The arc lamps die along the workshop roof, and the rock stops shaking. "It was holding that door for us," someone says in the dark. "It thought it was helping."',
  metropolis: 'High above, a conservatory mirror tilts and catches a sliver of real daylight. Gardener Lin has her hand in it, and is not saying anything at all.',
  halls: 'In the pilgrims\' shelter the brazier burns white. Soren puts his boots on. "She will be wanting to come back up," he says. "Someone should be on the stair."',
};

/** Quest-giver → the entry they tell once their task is done. */
export const NPC_ENTRY: Record<string, string> = {
  'Drowned Lamplighter': 'person_drowned_lamplighter',
  'Sluice Warden': 'person_sluice_warden',
  'Exiled Rodwright': 'person_rodwright',
  "Turnkey's Widow": 'person_turnkeys_widow',
  'Ogre Smith': 'person_ogre_smith',
  'Lost Cartographer': 'person_cartographer',
  'Grinning Broker': 'person_broker',
  'Ashen Fencing Master': 'person_fencing_master',
};

export function journalEntry(id: string): JournalEntry | undefined {
  return JOURNAL_ENTRIES.find((e) => e.id === id);
}

/** How far a mystery has come, given everything found so far (journal entries and `page:` ids). */
export function mysteryProgress(m: MysteryDef, found: ReadonlySet<string>): { have: number; solved: boolean } {
  const have = m.clues.filter((c) => found.has(c)).length;
  return { have, solved: have >= m.need || (!!m.solvedBy && found.has(m.solvedBy)) };
}

/** Atmospheric subtitles for entering a region (replaces conventional "Region X of 5" numbering). */
export const REGION_ARRIVAL_SUBTITLE: Record<RegionId, string> = {
  sewers: 'Where the lamps first failed',
  prison: 'The wardens’ silent watch',
  caves: 'Living stone and deep crystal',
  metropolis: 'A gilded court in ash',
  halls: 'Where the warmth begins',
};

const APPROACH_CUES: Record<number, string> = {
  18: 'The air carries a dry, mineral warmth from below, as if a great furnace sleeps beneath the flagstones.',
  19: 'Fine grey ash settles in the mortar between the gilded tiles. The stairs ahead are worn smooth by feet that never climbed back up.',
  21: 'The stone here is no longer quarried—it is fused and blackened, pulsing with a faint, rhythmic heat.',
  22: 'A low tremor passes through the floor at long, steady intervals, like the slow breathing of something immense.',
  23: 'The Choir’s chalk marks grow frantic here, broken mid-stroke. Ahead, the dark itself feels thin and taut.',
  24: 'Every draft rises from directly beneath your boots, hot with ash and old ember-light. The descent is nearly spent.',
};

/**
 * Narrative cues as an expedition approaches and enters the final region, suggesting the end is near
 * without ever revealing the exact final floor number.
 */
export function approachCue(depth: number, maxDepth: number): string | null {
  if (maxDepth < 20) return null;
  return APPROACH_CUES[depth] ?? null;
}
