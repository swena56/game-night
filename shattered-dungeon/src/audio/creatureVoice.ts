/** Which synthesized voice a creature uses (sound.ts plays it). Pure so the content validator can check every kind. */
export type CreatureVoice = 'squeak' | 'click' | 'rattle' | 'grind' | 'whisper' | 'gurgle' | 'growl' | 'croak' | 'clang';

/** Kinds with a voice chosen by hand; everything else falls through the name patterns below. */
const EXPLICIT: Record<string, CreatureVoice> = { bog_chanter: 'croak', bell_ringer: 'clang' };

export function setCreatureVoice(kind: string, voice: CreatureVoice): void {
  EXPLICIT[kind] = voice;
}

export function creatureVoice(kind: string): CreatureVoice {
  const e = EXPLICIT[kind];
  if (e) return e;
  return /rat|bat|swarm/.test(kind)
    ? 'squeak'
    : /crab|scorpio|spinner|silt/.test(kind)
      ? 'click'
      : /skeleton|ghoul/.test(kind)
        ? 'rattle'
        : /golem|colossus|automaton|bulwark|ward/.test(kind)
          ? 'grind'
          : /phantom|shade|eye|vaelor|succubus|herald|warden/.test(kind)
            ? 'whisper'
            : /slime|mire/.test(kind)
              ? 'gurgle'
              : 'growl';
}
