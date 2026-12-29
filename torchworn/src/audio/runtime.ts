/**
 * Lazy-loaded audio runtime barrel (TW-603).
 * Keeps Web Audio synthesis & foley tables off the synchronous startup bundle.
 */
export { DungeonAudio } from './sound';
export { playEventSound } from './eventSounds';
export { nearbyAudioCues } from './nearbyCues';
