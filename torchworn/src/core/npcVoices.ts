/**
 * The people of the descent: who each one is, what they want, and what they say when. Every line is chosen from game
 * state alone (deterministic), so both co-op seats read the same words; the one exception is `knows`, which the
 * dialogue shows only to a player whose own journal (kept on their device) holds the entry it refers to.
 */
import type { RegionId } from './types';
import type { SigilId } from './worldLore';

export interface NpcVoice {
  name: string;
  region: RegionId;
  sigil: SigilId;
  /** Who they are, in a few words (shown under the name). */
  epithet: string;
  /** A line before anything else is said, by situation. The first that applies is used. */
  remarks: { torchLow: string; hurt: string; bossDown: string; plain: string };
  /** Said when they hand over the reward: the secret they have been keeping. */
  secret: string;
  /** Lines for a player who has already found something they care about. */
  knows: { entry: string; line: string }[];
}

export const QUEST_VOICES: Record<string, NpcVoice> = {
  'Drowned Lamplighter': {
    name: 'Drowned Lamplighter', region: 'sewers', sigil: 'wick', epithet: 'Kept lamp forty-one, once',
    remarks: {
      torchLow: 'Your flame is low. Trim the wick, feed it, keep it off the water. Old habits.',
      hurt: 'Sit a moment. The dark is patient, and so am I.',
      bossDown: 'The water is still tonight. Something has stopped stirring it.',
      plain: 'You carry a torch down here as if it were nothing. It was everything, once.',
    },
    secret: '"When the order came down the chain, I put my lamp out. We all did. I would do it again."',
    knows: [
      { entry: 'fallen_lamplighter', line: 'You found Mara, then, by the wall. She went down to put out the lamps below hers. Nobody asked her to.' },
      { entry: 'lm_weeping_culvert', line: 'You have seen the culvert. That soot is mine, and my mother\'s before me.' },
    ],
  },
  'Sluice Warden': {
    name: 'Sluice Warden', region: 'sewers', sigil: 'gaol', epithet: 'Keeper of the floodgates',
    remarks: {
      torchLow: 'Mind that light. The water down here remembers warm things.',
      hurt: 'You are bleeding into my cistern. Try not to.',
      bossDown: 'The Mire is quiet. First time in years I can hear the sluices.',
      plain: 'Every gate on this level, I can open. Not one of them I can close again.',
    },
    secret: '"I opened every sluice on the night of the Guttering, to drown the lower stair. It came up anyway. Through the water."',
    knows: [{ entry: 'lm_sunken_bell', line: 'The bell. Aye. I had the chain on it before I had the sluices. Ring it, and they would all have come up at once.' }],
  },
  'Exiled Rodwright': {
    name: 'Exiled Rodwright', region: 'prison', sigil: 'court', epithet: 'Rodmaker to a dead court',
    remarks: {
      torchLow: 'A torch is a wand that burns its own charge. Mind yours.',
      hurt: 'You look like a cracked rod. Still works, until it doesn\'t.',
      bossDown: 'The courtyard has gone quiet. Good. I was tired of the clicking.',
      plain: 'They sent me here to reconsider. I have reconsidered. I was right.',
    },
    secret: '"Auric wanted a wand that never runs dry. I told him nothing should burn forever. He found someone who disagreed."',
    knows: [{ entry: 'wax_laboratory', line: 'You found the wax notes? Then you know they tried without me. That open hand on every page is his.' }],
  },
  "Turnkey's Widow": {
    name: "Turnkey's Widow", region: 'prison', sigil: 'gaol', epithet: 'Married to the Gaol\'s keys',
    remarks: {
      torchLow: 'He always carried two lamps. Said one was for coming back.',
      hurt: 'Wrap that. The dead guards smell blood through iron.',
      bossDown: 'Something in the courtyard let go of its post. I felt the keys go cold.',
      plain: 'My husband kept every key on this level. He kept them too well.',
    },
    secret: '"The lamplighters came quietly. My husband said they looked relieved, like the hard part was over."',
    knows: [{ entry: 'wick_cell', line: 'You read the wall in the lamplighters\' cell. He scrubbed it every morning. It was back every night.' }],
  },
  'Court Lamplighter': {
    name: 'Court Lamplighter', region: 'metropolis', sigil: 'court', epithet: 'Lit the avenues for the Gilded Court',
    remarks: {
      torchLow: 'That flame is about to go. A lamplighter can hear it.',
      hurt: 'Out of the dark first. Then the bandages.',
      bossDown: 'The king is quiet. Perhaps now the avenues can be lit again.',
      plain: 'Every lamp on this floor was mine. The Court had them put out, one by one.',
    },
    secret: '"The order to douse the lamps came sealed in gold. It was not the king\'s hand. It was the Choir\'s."',
    knows: [{ entry: 'event_vigil_lamp', line: 'You lit one of the Wick vigil lamps. We copied their brass for the avenues. Never their wicks.' }],
  },
  'Ember Scribe': {
    name: 'Ember Scribe', region: 'halls', sigil: 'choir', epithet: 'Kept the Choir\'s hymnal',
    remarks: {
      torchLow: 'Mind the flame. Paper and I both remember fire.',
      hurt: 'Sit. I will read to you. It helps, a little.',
      bossDown: 'The deep is listening less. I can almost hear the last verse.',
      plain: 'The hymn that sings the deep to sleep was torn out and scattered. I only remember how it begins.',
    },
    secret: '"The last verse is not a song. It is a name. The Choir sang it and the deep turned over in its sleep. Do not sing it."',
    knows: [{ entry: 'chamber_library', line: 'You found one of the walled-up libraries. The cut verse was there too, once.' }],
  },
  'Ogre Smith': {
    name: 'Ogre Smith', region: 'caves', sigil: 'court', epithet: 'Forged for the Gilded Court',
    remarks: {
      torchLow: 'Fire is a tool. Yours is going blunt.',
      hurt: 'Hold still. I have mended worse armour than you.',
      bossDown: 'The Colossus fell? I made its hinges. Good hinges.',
      plain: 'The forge is cold, but the hands remember.',
    },
    secret: '"I made the Crown\'s setting. Gold is easy. Holding the stone still was not. It beat, like a heart."',
    knows: [{ entry: 'lm_sovereign_likeness', line: 'You saw the statue with no crown. I struck that crown off myself, the day they carved him.' }],
  },
  'Lost Cartographer': {
    name: 'Lost Cartographer', region: 'caves', sigil: 'nine', epithet: 'Mapped every shaft but one',
    remarks: {
      torchLow: 'Can\'t map what you can\'t see. Feed that torch.',
      hurt: 'You look the way my margins do. Smudged.',
      bossDown: 'The span is unguarded now. I can finish that page.',
      plain: 'Every map I make ends at a door. Lately, the doors have been open.',
    },
    secret: '"There is one shaft the Wick sealed. Every map of mine ends at its door. I came with the Ninth to see past it."',
    knows: [{ entry: 'lm_broken_span', line: 'The broken span. They dropped it from this side. Whoever did it wanted to stay up here with us.' }],
  },
  'Grinning Broker': {
    name: 'Grinning Broker', region: 'metropolis', sigil: 'nine', epithet: 'Deals in what the Nine left',
    remarks: {
      torchLow: 'That torch is worth more than anything I sell, pal. Don\'t waste it.',
      hurt: 'You look terrible. Terrible is bad for business.',
      bossDown: 'The old king is down? Prices are about to go up.',
      plain: 'Everything down here belonged to someone. Now it belongs to whoever is still breathing.',
    },
    secret: '"Bought a torch off a dead man once. It had climbed back up the shaft by itself, still lit. Didn\'t sell it."',
    knows: [{ entry: 'nine_camp', line: 'Found one of the Ninth\'s camps? Their stash was always behind a wall. They learned that from the Eighth.' }],
  },
  'Ashen Fencing Master': {
    name: 'Ashen Fencing Master', region: 'halls', sigil: 'choir', epithet: 'Taught the Choir to fight',
    remarks: {
      torchLow: 'Your light wavers. So will your guard. Fix one.',
      hurt: 'You are open on the left. And everywhere else.',
      bossDown: 'It is quieter below. I do not trust quiet.',
      plain: 'I taught the Choir\'s guard. They needed less teaching than I hoped.',
    },
    secret: '"They never meant to kill it. They meant to sing it back to sleep. I taught them what to do when the song ran out."',
    knows: [{ entry: 'lm_ember_choir', line: 'You saw them kneeling. My students. They held the note to the end.' }],
  },
};

/** The wounded explorer: what they ask, by name. Their account (the region's rumour) comes once they're helped. */
export const EXPLORER_PLEAS: Record<string, string> = {
  'Wounded Cartwright': 'My cart went down the shaft, and me with it. Food, or a draught, and I will show you every seam I marked.',
  'Bleeding Sellsword': 'I was paid to guard a descent. I did not. Spare me food or a draught and I will tell you where things are hidden.',
  'Lost Novice': 'I came down to find the Choir and I think I am lost. Please, anything to eat, or a draught?',
  'Limping Scout': 'I scouted ahead for the Ninth. Nobody followed. Food or a draught, and my map is yours.',
  'Hurt Lampwright': 'I trim wicks. Trimmed. Food, or a draught? I can show you where the walls are hollow.',
};

export interface RemarkCtx {
  torchFuel: number;
  hpRatio: number;
  /** This region's guardian has fallen on this run. */
  bossDown: boolean;
}

export function npcRemark(v: NpcVoice, c: RemarkCtx): string {
  if (c.hpRatio < 0.4) return v.remarks.hurt;
  if (c.torchFuel < 90) return v.remarks.torchLow;
  if (c.bossDown) return v.remarks.bossDown;
  return v.remarks.plain;
}
