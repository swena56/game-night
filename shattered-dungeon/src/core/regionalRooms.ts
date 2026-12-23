/**
 * Regional rooms (#2641-#2690): places with something to do in them. Each is laid out like a storytelling scene
 * (worldPlaces.ts) and answers when a hero steps up to one of its marked things: a page is read, a valve is turned, a
 * key is handed over. Shared by both engines and driven only by where heroes stand, so it needs no command of its own.
 *
 * This file is the data and the bookkeeping types; actions/regional.ts plays them out.
 */
import type { StoryDef, StoryProp, StoryPropKind } from './worldPlaces';
import type { SeededRNG } from './rng';
import type { RegionId } from './types';

/** Something in a room that answers a hero who steps onto it. `p` is the index of its prop. */
export interface RoomPoint {
  p: number;
  /** Named in the tile's inspect text. */
  name: string;
  /** Read out when stepped on. `{answer}` is the seeded solution (chart, master sample). */
  text: string;
  /** Default 'read'. clue: must be read before 'turn' or 'pick' things respond. */
  does?: 'read' | 'clue' | 'turn' | 'pick' | 'give' | 'trade';
}

export interface TradeDef {
  /** Any one of these is handed over... */
  wants?: string[];
  /** ...or this much gold. */
  gold?: number;
  gives: string;
  ask: string;
  thanks: string;
}

export interface RegionalRoomDef extends StoryDef {
  points: RoomPoint[];
  /** A thing left in another room of the floor, for a 'give' point here. */
  away?: { k: StoryPropKind; name: string; text: string };
  /** Offers made at a 'trade' point, in order; each once. */
  trades?: TradeDef[];
  /** What finishing the room gives, and what is said. Read-only rooms finish when everything has been read. */
  prize?: { pool: string[]; line: string };
  /** 'turn' points: a fixed order the room itself hints at, in place of a seeded one, and what a wrong one does. */
  order?: number[];
  fumble?: string;
}

/** Kept on the placed scene (plain data: saved and synced with the floor). */
export interface RoomState {
  /** Points already read. */
  read: number[];
  /** The seeded answer: point indexes in turning order, or the one right pick. */
  answer: number[];
  /** How many of `answer` have been turned in order. */
  turned: number;
  away?: { x: number; y: number; got?: boolean };
  /** How the thing left elsewhere is drawn. */
  awayProp?: StoryProp;
  traded?: number[];
  /** Offers already spoken aloud, so the next step on the spot accepts. */
  asked?: number[];
  done?: boolean;
  /** The point each hero stands on, so standing still never repeats it. */
  on: Record<string, number>;
}

const near = (n: number, d = 1) => ({ near: n, d });

export const REGIONAL_ROOMS: readonly RegionalRoomDef[] = [
  // ---- sewers -----------------------------------------------------------------------------------------------------
  { id: 'floodmark_archive', entry: 'room_floodmark_archive', regions: ['sewers'],
    props: [{ k: 'cabinet', at: 'wall', face: 'in' }, { k: 'gauge', at: 'wall', face: 'in' }, { k: 'cabinet', at: near(0, 2) }, { k: 'cabinet', at: near(0, 2) }],
    line: 'Waterlines ring the walls of a records room, one above the other. A brass gauge still holds its needle.',
    points: [
      { p: 1, name: 'Brass gauge', does: 'clue', text: 'The needle rests at the height the last flood reached. Only the {answer} cabinet stands above it.' },
      { p: 0, name: 'Red-tagged cabinet', does: 'pick', text: 'The papers inside have turned to grey pulp.' },
      { p: 2, name: 'Green-tagged cabinet', does: 'pick', text: 'The papers inside have turned to grey pulp.' },
      { p: 3, name: 'Blue-tagged cabinet', does: 'pick', text: 'The papers inside have turned to grey pulp.' },
    ],
    prize: { pool: ['scroll_magic_mapping', 'artifact_drain_lantern'], line: 'This shelf stayed dry. Behind the ledgers someone left what they could not carry out.' } },
  { id: 'silt_market', entry: 'room_silt_market', regions: ['sewers'], minDepth: 2,
    props: [{ k: 'figure', at: 'wall', face: 'in' }, { k: 'crate_broken', at: near(0) }, { k: 'pack', at: near(0) }, { k: 'lantern_crushed', at: near(0, 2) }],
    line: 'Behind the silt a salvage diver has set out a stall: sealed packs, wet crates and no questions.',
    points: [{ p: 2, name: "The diver's stall", does: 'trade', text: 'Diver Kell nods at the goods and waits.' }],
    trades: [
      { wants: ['coin_misstrike', 'glassroot_shard', 'mystery_meat'], gives: 'oil_flask_large', ask: '"Oddities out of the drains? I take those." Kell points at your pack. Step here again to trade one for a large flask of oil.', thanks: 'Kell turns it over twice, grins, and slides a large flask across.' },
      { gold: 70, gives: 'pack_strap', ask: '"Waxed canvas. Holds more, stays dry. Seventy." Step here again to buy the Pack Strap for 70 gold.', thanks: 'Kell bites a coin and hands the strap over.' },
    ] },
  { id: 'bellmouth_nursery', entry: 'room_bellmouth_nursery', regions: ['sewers'], minDepth: 2,
    props: [{ k: 'eggs', at: 'corner' }, { k: 'eggs', at: near(0) }, { k: 'page', at: near(0, 2) }, { k: 'eggs', at: near(0, 2) }],
    line: 'Translucent eggs hang in the mouths of old drain bells, wired there by hand. They sway in time.',
    points: [
      { p: 2, name: "Watchman's log", text: '"I ring at every change of watch. They come up for it now, all of them, blind and hopeful. They think the bell is their mother."' },
      { p: 0, name: 'Bell of eggs', text: 'You touch the bell. It hums, and every shape inside the eggs turns toward the sound.' },
    ],
    prize: { pool: ['food_cistern_broth'], line: 'The hum shakes a tin loose from the bell above. Watchman Corin kept his supper out of reach, with the recipe folded round it.' } },
  { id: 'cistern_memorial', entry: 'room_cistern_memorial', regions: ['sewers'],
    props: [{ k: 'nameplates', at: 'wall', face: 'in' }, { k: 'candle_out', at: near(0) }, { k: 'candle_out', at: near(0) }],
    line: 'Five nameplates are set in a dry wall, polished by many thumbs. There is a space cut for a sixth.',
    points: [{ p: 0, name: 'Cistern memorial', does: 'give', text: 'Oda. Fenn. Little Pell. Marsh. Corin the elder. The sixth space is empty; whoever they were, they fell at a worksite on this floor.' }],
    away: { k: 'nameplate', name: "Riveter's toolbox", text: 'In a riveter\'s toolbox lies a brass nameplate: "Tamsin, rivets." You take it with you.' },
    prize: { pool: ['weapon_riveters_pike'], line: 'You set the plate in its space and it seats with a click. "Tamsin, rivets." Her long pike was stowed in the wall behind it.' } },
  { id: 'pipe_organ_chamber', entry: 'room_pipe_organ', regions: ['sewers', 'prison'],
    props: [{ k: 'chart', at: 'wall', face: 'in' }, { k: 'valve', at: near(0, 2) }, { k: 'valve', at: near(0, 2) }, { k: 'valve', at: near(0, 2) }],
    line: 'Pressure pipes climb the wall like an organ. Three valves, three colours, and a chart.',
    points: [
      { p: 0, name: 'Pressure chart', does: 'clue', text: 'The chart gives the order for the evening pressure: {answer}.' },
      { p: 1, name: 'Red valve', does: 'turn', text: 'The red valve groans round, and a pipe sounds a low note.' },
      { p: 2, name: 'Green valve', does: 'turn', text: 'The green valve turns, and a pipe sounds a middle note.' },
      { p: 3, name: 'Blue valve', does: 'turn', text: 'The blue valve spins free, and a pipe sounds a high note.' },
    ],
    prize: { pool: ['oil_flask_large', 'scroll_upgrade', 'potion_shielding'], line: 'The three notes settle into a chord and hold. A repair cupboard, shut for decades, swings open.' } },
  // ---- prison -----------------------------------------------------------------------------------------------------
  { id: 'contraband_kitchen', entry: 'room_contraband_kitchen', regions: ['prison'],
    props: [{ k: 'oven', at: 'wall', face: 'in' }, { k: 'table_long', at: near(0, 2) }, { k: 'page', at: near(0, 2) }],
    line: 'A prison kitchen, scrubbed clean. One hearthstone does not match the others.',
    points: [
      { p: 0, name: 'Concealed oven', text: 'The false stone comes away. Behind it: spoons ground to points, a file baked into a crust, and bread.' },
      { p: 2, name: "Baker's note", text: '"Hearth Hardtack. Flour, water, and a pinch of plaster so it keeps its shape. Hit a guard with it if you must."' },
    ],
    prize: { pool: ['food_hearth_hardtack'], line: 'One batch of hardtack was never found by the guards. It has not aged a day, which says little for it.' } },
  { id: 'visitation_booths', entry: 'room_visitation_booths', regions: ['prison'],
    props: [{ k: 'booth', at: 'wall', face: 'in' }, { k: 'page', at: near(0) }, { k: 'page', at: near(0) }, { k: 'chair_turned', at: near(0, 2) }],
    line: 'A barred window with a stool on either side. Letters were left on both sills.',
    points: [
      { p: 1, name: 'Letter, outside', text: '"They say spring. I have kept your chair by the stove and nobody sits in it. Mara."' },
      { p: 2, name: 'Letter, inside', text: '"Tell the children I am building a lighthouse. Do not say spring to them again. If the lamps go out, do not come here."' },
    ],
    prize: { pool: ['potion_healing', 'gold'], line: 'Under the inner sill is a packet that was never collected, addressed to Mara.' } },
  { id: 'empty_evidence_locker', entry: 'room_evidence_locker', regions: ['prison'],
    props: [{ k: 'hooks', at: 'wall', face: 'in' }, { k: 'crate_broken', at: near(0) }, { k: 'hooks', at: near(0, 2), face: 'in' }],
    line: 'Confiscated things hang in rows, each tagged with a name and a charge. One hook is bare.',
    points: [
      { p: 0, name: 'Tagged belongings', text: '"Pell, a kite, signalling." "Oda the younger, lamp shears, trespass with light." "Unknown, a song, not recovered."' },
      { p: 2, name: 'Empty hook', text: 'The tag reads: "Hooked chain, nine feet. Signed out to the courtyard by Warden Vex. Not returned." Whatever waits in the courtyard can pull you to it.' },
      { p: 1, name: 'Unclaimed box', text: 'The box holds what nobody dared to ask for back.' },
    ],
    prize: { pool: ['artifact_turnkey_buckler', 'throwing_bola', 'scroll_identify'], line: 'Nobody is left to sign for these. You sign the ledger with your own name.' } },
  { id: 'exercise_yard', entry: 'room_exercise_yard', regions: ['prison'],
    props: [{ k: 'target', at: 'wall', face: 'in' }, { k: 'target', at: near(0, 2), face: 'in' }, { k: 'bench', at: 'center' }],
    line: 'A throwing line is painted across the yard, worn away where feet stood. The targets are cracked.',
    points: [
      { p: 2, name: "Champion's bench", text: 'Forty-two notches in the bench, then: "Bring me someone better. I will wait." The last notch is only half cut.' },
      { p: 0, name: 'Cracked target', text: 'Every hole in the target is within a hand of the next. Something is still wedged in the split.' },
    ],
    prize: { pool: ['throwing_knife', 'fishing_spear', 'throwing_bola'], line: 'You work it out of the wood. The champion would not mind.' } },
  { id: 'the_night_shift', entry: 'room_night_shift', regions: ['prison'], minDepth: 7,
    props: [{ k: 'ghost', at: 'wall', face: 'in' }, { k: 'chains', at: near(0, 2), face: 'in' }],
    line: 'A gaoler you can see the wall through stands by a shut cell. "Relief\'s late," he says. "Again."',
    points: [
      { p: 0, name: 'Gaoler Hobb', text: '"Hobb. Night shift. I was to open this one at dawn, only the keys are on the desk and I can\'t seem to leave the door. Would you?"' },
      { p: 1, name: 'The cell that should have opened', does: 'give', text: 'A release order hangs on the bars, signed and years out of date. It wants the keys from the desk.' },
    ],
    away: { k: 'desk', name: 'Deserted desk', text: 'The duty desk. The last entry reads "Hobb, 1 cell, dawn." You take the ring of keys beside it.' },
    prize: { pool: ['potion_strength', 'scroll_upgrade'], line: 'The lock turns. The cell is empty and has been for years. "There," says Hobb, very tired, and is not there any more. His watch box is.' } },
  { id: 'vigil_of_lamps', entry: 'room_vigil_lamps', regions: ['prison', 'sewers', 'metropolis'], minDepth: 2,
    props: [{ k: 'vigil_lamp', at: 'center' }, { k: 'vigil_lamp', at: near(0, 2) }, { k: 'vigil_lamp', at: near(0, 2) }, { k: 'vigil_lamp', at: near(0, 2) }],
    line: 'Four small lamps on posts, cut with one, two, three and four notches: how many stairs down each one hung. Round the walls, worn by many hands: "Leave no light with the dark beneath it."',
    points: [
      { p: 0, name: 'Lamp of one notch', does: 'turn', text: 'You pinch out the lamp of one notch.' },
      { p: 1, name: 'Lamp of two notches', does: 'turn', text: 'You pinch out the lamp of two notches.' },
      { p: 2, name: 'Lamp of three notches', does: 'turn', text: 'You pinch out the lamp of three notches.' },
      { p: 3, name: 'Lamp of four notches', does: 'turn', text: 'You pinch out the lamp of four notches.' },
    ],
    order: [3, 2, 1, 0],
    fumble: 'It lights again by itself, and so do the others. There was still dark beneath a light.',
    prize: { pool: ['wick_cordial', 'oil_flask_large', 'scroll_magic_mapping'], line: 'Four threads of smoke stand straight up and join. A keeper\'s locker clicks open in the wall.' } },
  // ---- caves ------------------------------------------------------------------------------------------------------
  { id: 'abandoned_assay_lab', entry: 'room_assay_lab', regions: ['caves'],
    props: [{ k: 'specimen', at: 'center' }, { k: 'tray', at: near(0, 2) }, { k: 'tray', at: near(0, 2) }, { k: 'tray', at: near(0, 2) }],
    line: 'Mineral trays are laid out round a master sample under glass. The assayer never came back for the result.',
    points: [
      { p: 0, name: 'Master sample', does: 'clue', text: 'Turned in the light, the sample shows a {answer} heart. One of the trays must match it.' },
      { p: 1, name: 'Red ore tray', does: 'pick', text: 'Close, but the grain runs the wrong way.' },
      { p: 2, name: 'Green ore tray', does: 'pick', text: 'Close, but the grain runs the wrong way.' },
      { p: 3, name: 'Blue ore tray', does: 'pick', text: 'Close, but the grain runs the wrong way.' },
    ],
    prize: { pool: ['surveyors_chalk'], line: 'A match. The drawer under the tray unlocks: a miniature plumb bob, a brass rule and a stick of chalk that glows.' } },
  { id: 'fossil_gallery', entry: 'room_fossil_gallery', regions: ['caves'],
    props: [{ k: 'fossil', at: 'wall', face: 'in' }, { k: 'fossil', at: near(0, 2), face: 'in' }, { k: 'fossil', at: near(0, 2), face: 'in' }],
    line: 'The mine cut straight through a bed of old bones. They are not the bones of anything you have met. Yet.',
    points: [
      { p: 0, name: 'Coiled fossil', text: 'A spine that goes round and round the same burnt hollow. It has no end that you can find, and it is far too warm.' },
      { p: 1, name: 'Jointed fossil', text: 'Plates that overlap like armour, a jaw like a purse. Someone has pencilled beside it: "The Court would pay for one that walks."' },
      { p: 2, name: 'Winged fossil', text: 'Thin arms, no eyes, and a throat made for one long note. It died facing downward.' },
    ],
    prize: { pool: ['scroll_enchantment', 'stone_enchantment'], line: 'Three shapes, and you will know them when they move. A collector left a case behind.' } },
  { id: 'the_last_lift', entry: 'room_last_lift', regions: ['caves'],
    props: [{ k: 'lift', at: 'center' }, { k: 'pack', at: near(0, 2) }, { k: 'page', at: near(0, 2) }, { k: 'pack', at: near(0, 2) }],
    line: 'An ore lift hangs crooked on one cable. Packs stand in a row, waiting for people who left without them.',
    points: [
      { p: 2, name: 'Maintenance notice', text: '"Lift rated for six. Third request for new cable. If the bell goes, leave the ore. Leave your packs. Bera."' },
      { p: 1, name: 'Row of packs', text: 'Eleven packs. The lift was rated for six, and it went up. They must have thrown everything out to do it.' },
    ],
    prize: { pool: ['food_miners_stew', 'ration', 'oil_flask'], line: 'One pack still has its supper in it, sealed in a tin with "Bera\'s" scratched on the lid.' } },
  { id: 'glassroot_grove', entry: 'room_glassroot_grove', regions: ['caves'], minDepth: 12,
    props: [{ k: 'glassroot', at: 'center' }, { k: 'glassroot', at: near(0) }, { k: 'pick', at: near(0) }, { k: 'pick', at: near(0, 2) }],
    line: 'Roots of clear crystal have grown up round a ring of dropped pickaxes, and through the handles of some.',
    points: [{ p: 0, name: 'Glassroot heart', text: 'A shard at the centre comes away in your hand. It keeps a little of whatever light it last saw.' }],
    prize: { pool: ['glassroot_shard'], line: 'You have a Glassroot Shard. An alchemy pot and a flask of oil would make a lamp of it.' } },
  { id: 'colossus_workshop', entry: 'room_colossus_workshop', regions: ['caves'],
    props: [{ k: 'limb', at: 'wall', face: 'in' }, { k: 'limb', at: near(0, 2) }, { k: 'chart', at: near(0, 2), face: 'in' }],
    line: 'Bronze limbs lie in numbered cradles. The plan on the wall has been struck through and struck through again.',
    points: [
      { p: 2, name: 'Rejected body plan', text: '"SURVEY FRAME. Four pylons, planted, to hold up a failing roof while the crew walks out. Rejected by the Court: make it hold the door instead."' },
      { p: 0, name: 'Prototype arm, No. 7', text: 'The hand is padded with felt. Whoever made it expected it to carry people.' },
    ],
    prize: { pool: ['artifact_porcelain_insulator'], line: 'A white porcelain insulator is still wired to the bench, warm to the touch. It comes loose.' } },
  // ---- metropolis -------------------------------------------------------------------------------------------------
  { id: 'court_of_petitions', entry: 'room_court_petitions', regions: ['metropolis'],
    props: [{ k: 'desk', at: 'wall', face: 'in' }, { k: 'page', at: near(0) }, { k: 'page', at: near(0, 2) }],
    line: 'A petition box stands full to the slot. Nobody has emptied it since the lamps went out.',
    points: [
      { p: 1, name: 'Ordinary grievances', text: '"The fountain is brown." "My neighbour\'s goose." "The fountain is still brown." "The goose is dead and I am sorry."' },
      { p: 2, name: 'Petition in red', text: '"To the Sovereign: the thing you had cut from the shaft is a heart. It is beating slower each night you wear it. Give it back. I am your physician." Stamped RECEIVED.' },
    ],
    prize: { pool: ['artifact_petition_seal'], line: 'The clerk\'s seal is still in the wax. Doors here were built to open for it.' } },
  { id: 'unfinished_coronation', entry: 'room_unfinished_coronation', regions: ['metropolis'],
    props: [{ k: 'table_long', at: 'center' }, { k: 'goblet', at: { near: 0, d: 0 } }, { k: 'page', at: near(0) }, { k: 'chair_turned', at: near(0), face: 'out' }],
    line: 'Places are laid for a coronation. The candles were never lit and the bread was never cut.',
    points: [{ p: 2, name: 'Guest list', text: 'Sixty names. Beside nine of them, in gold ink: "will serve after." The physician\'s name is at the bottom, crossed out so hard the paper tore.' }],
    prize: { pool: ['gold', 'potion_purification'], line: 'A purse was left at each gold name. One courtier never came to collect.' } },
  { id: 'mint_of_last_year', entry: 'room_mint', regions: ['metropolis'],
    props: [{ k: 'press', at: 'wall', face: 'in' }, { k: 'press', at: near(0, 2), face: 'in' }, { k: 'press', at: near(0, 2), face: 'in' }],
    line: 'Three coin presses stand in a row, one for each portrait the king approved in his last year.',
    points: [
      { p: 0, name: 'First mould', text: 'Auric in profile, plump and pleased. The crown is a plain band.' },
      { p: 1, name: 'Second mould', text: 'The same face, thinner. The crown has a stone in it now, and the engraver has cut lines round it like heat.' },
      { p: 2, name: 'Third mould', text: 'No face at all. Only the crown, and under it a smooth place, as if the engraver was told to stop.' },
    ],
    prize: { pool: ['coin_misstrike'], line: 'One coin is caught in the third press, struck with two crowns and no king. A collector would want this.' } },
  { id: 'clockmakers_quarter', entry: 'room_clockmakers', regions: ['metropolis'],
    props: [{ k: 'clock', at: 'wall', face: 'in' }, { k: 'clock', at: near(0, 2), face: 'in' }, { k: 'clock', at: near(0, 2), face: 'in' }],
    line: 'A row of clocks, every one stopped at eleven minutes past nine.',
    points: [
      { p: 0, name: 'Tall clock', text: 'You wind it. It does not tick. It speaks, in a small brass voice: "Nine and ten. The upper gates are closing and we are on the wrong side of them."' },
      { p: 1, name: 'Workshop clock', text: '"Nine and eleven. If you wound this, someone is alive. Stop the clocks so it cannot count us. Good night, Lin. Good night, all."' },
    ],
    prize: { pool: ['ring_haste', 'potion_haste'], line: 'As the voice runs down, a drawer in the case slides out.' } },
  { id: 'sunless_conservatory', entry: 'room_conservatory', regions: ['metropolis'],
    props: [{ k: 'mirror', at: 'center' }, { k: 'fern', at: near(0) }, { k: 'fern', at: near(0, 2) }, { k: 'page', at: near(0, 2) }],
    line: 'Tilted mirrors once passed daylight down here from the surface. Pale ferns still lean toward them.',
    points: [
      { p: 3, name: "Gardener's note", text: '"Did well without the sun: sunmoss, dusk poppy, frostcap. Did not: roses, tomatoes, me. Lin."' },
      { p: 0, name: 'Daylight mirror', text: 'The glass is dark, but it is warm on one side. You turn it, and for a moment the ferns have a shadow.' },
    ],
    prize: { pool: ['food_conservatory_tea'], line: 'Lin\'s tea tin is on the potting shelf, still full.' } },
  // ---- halls ------------------------------------------------------------------------------------------------------
  { id: 'ash_pilgrim_shelter', entry: 'room_pilgrim_shelter', regions: ['halls'],
    props: [{ k: 'brazier', at: 'center' }, { k: 'figure', at: near(0), face: 'near' }, { k: 'shoes', at: near(0, 2) }, { k: 'page', at: near(0, 2) }],
    line: 'A brazier is lit. Beside it a pilgrim sits with his boots off. "This far," he says, "and no farther."',
    points: [
      { p: 3, name: 'Route notes', text: '"One knot, water. Two knots, turn back. A loop, someone rests here. A rope cut short: we did not agree."' },
      { p: 0, name: 'Tended brazier', text: 'Soren moves over. "Sit. It is the last warm thing that does not want anything from you."' },
    ],
    prize: { pool: ['food_ash_flatbread'], line: 'Soren presses a flatbread into your hands. "I baked for two. She went on."' } },
  { id: 'obsidian_ferry_landing', entry: 'room_ferry_landing', regions: ['halls'],
    props: [{ k: 'boat', at: 'wall' }, { k: 'page', at: near(0) }, { k: 'crate_broken', at: near(0, 2) }],
    line: 'Black glass steps go down to a river that is only ash now. A boat lies on its side at the bottom one.',
    points: [
      { p: 1, name: 'Passenger list', text: '"Oda. Hobb. Bera and six. A physician, who paid double and would not say why." You have read some of these names before.' },
      { p: 2, name: 'Fare chest', text: 'The fares are gone. The tallies are not: slate tokens, one for each crossing still owed.' },
    ],
    prize: { pool: ['artifact_ferrymans_tally'], line: 'One token is cut with a name you know. Someone still owes that passenger a crossing.' } },
  { id: 'the_last_boatkeeper', entry: 'room_boatkeeper', regions: ['halls'], minDepth: 22,
    props: [{ k: 'figure', at: 'wall', face: 'in' }, { k: 'boat', at: near(0, 2) }, { k: 'lantern_crushed', at: near(0) }],
    line: 'A boatkeeper sits by an upturned hull, patching it for a river that has been dry a hundred years.',
    points: [{ p: 1, name: 'The boatkeeper', does: 'trade', text: '"No tally, no crossing. I don\'t make the rules. I did, but I don\'t now."' }],
    trades: [{ wants: ['artifact_ferrymans_tally'], gives: 'potion_healing', ask: '"That\'s one of mine." The boatkeeper looks at the tally a long while. Step here again to hand it over.', thanks: '"Then I owe a crossing, and there is no river. Take what they left with me instead."' }] },
  { id: 'hall_of_borrowed_faces', entry: 'room_borrowed_faces', regions: ['halls'],
    props: [{ k: 'mask', at: 'wall', face: 'in' }, { k: 'mask', at: near(0, 2), face: 'in' }, { k: 'mask', at: near(0, 2), face: 'in' }],
    line: 'Obsidian masks look out from their stands. Each has a line cut under it.',
    points: [
      { p: 0, name: 'Mask, mouth open', text: '"I sang to it for a year. It never once asked my name. I left mine here and went home."' },
      { p: 1, name: 'Mask, eyes shut', text: '"It promised to stop being hungry. I believed it until I saw what I was carrying to it."' },
      { p: 2, name: 'Mask, unfinished', text: '"It is not a master. It is a fire that wants a hearth. Do not serve it. Do not hate it."' },
    ],
    prize: { pool: ['potion_shielding', 'scroll_terror', 'potion_invisibility'], line: 'A niche opens behind the third mask: what the apprentices kept back for themselves.' } },
  { id: 'crown_vault_antechamber', entry: 'room_crown_antechamber', regions: ['halls'],
    props: [{ k: 'crown', at: 'center' }, { k: 'crown', at: near(0, 2) }, { k: 'crown', at: near(0, 2) }],
    line: 'Three broken crowns sit on three plinths. None of them is the one you came for.',
    points: [
      { p: 0, name: 'Crown of brass', text: '"Copied the gold. It was never the gold." The band has split at the staple.' },
      { p: 1, name: 'Crown of glass', text: '"Copied the light. It shone for one night, and in the morning everyone who had looked at it was cold."' },
      { p: 2, name: 'Crown of bone', text: '"Copied the wearing of it. He thought it was a crown because he had put it on his head. It is a heart. It wants to go back."' },
    ],
    prize: { pool: ['scroll_upgrade'], line: 'Three makers, three mistakes. The fourth plinth is bare, and its drawer is not locked.' } },
  { id: 'ashfall_observatory', entry: 'room_observatory', regions: ['halls'],
    props: [{ k: 'plate', at: 'center' }, { k: 'telescope', at: near(0), face: 'out' }, { k: 'rubble', at: 'corner' }],
    line: 'Embers fall past an overlook, and where they settle they draw the outline of something buried.',
    points: [
      { p: 0, name: 'Survey plate', does: 'clue', text: '{answer}' },
      { p: 1, name: 'Ash glass', text: 'Through the glass the falling embers slow, and you can follow the walls they land on, all the way round.' },
    ],
    prize: { pool: ['scroll_magic_mapping', 'potion_levitation'], line: 'You copy the outline. The surveyor\'s satchel is hooked under the plate.' } },
];

/** The observatory's plate tells one of these, by the floor's seed. */
export const OBSERVATORY_STORIES: readonly string[] = [
  '"The outline is a school. The Choir trained children to hold one note between them, so none would have to breathe."',
  '"The outline is a dock. The river ran with light once, and they shipped it up in jars."',
  '"The outline is a hearth, two hundred paces across. We have been walking about in the fireplace."',
];

// ---------------------------------------------------------------------------------------------------------------
// Lore sets (#2680-#2683), rival camps (#2684), the unfinished commission (#2688)
// ---------------------------------------------------------------------------------------------------------------

/** Documents in several parts, one part to a floor, kept in the journal until the set is whole. */
export const LORE_SETS: readonly { id: string; region: RegionId; title: string; prop: StoryPropKind; line: string; whole: string; parts: string[] }[] = [
  { id: 'mural', region: 'sewers', title: 'Watch Crew Mural', prop: 'mural', line: 'A painted panel, one of a set, faces a worksite nobody has worked in years.',
    whole: 'Six panels, six worksites, one crew. They were not killed by the flood. They let it in, to drown what was climbing.',
    parts: ['Six figures share one lamp. Each is painted with a different tool: bell, rod, rivet, rope, ledger, spade.', 'Oda hangs a bell over a drain. Below the waterline the painter has put in eyes, and then tried to paint them out.', 'Tamsin sets rivets in a gate twice her height. The gate is on the wrong side: it keeps water back from below.', 'Fenn lowers a rope. Four hands hold it. There are only three people.', 'The crew vote. Five hands are up. Little Pell is looking at the door.', 'The gate is open and the water is coming in. All six are holding the wheel. The lamp is out, and they are smiling.'] },
  { id: 'papers', region: 'prison', title: 'Prison Release Papers', prop: 'page', line: 'An official paper, folded small, has been hidden where a guard would not kneel to look.',
    whole: 'Intake, appeal and pardon. The pardon was signed on the night of the Guttering. Nobody was left awake to deliver it.',
    parts: ['INTAKE. Jory, lamplighter\'s boy, aged fourteen. Charge: putting out one lamp. Says he was told to. Says he would again.', 'APPEAL. "He has been here six winters. He keeps the block calm. He has taught the guards to read. I ask again. Warden Hale."', 'RELEASE. "Jory, at dawn, with a coat." Signed and sealed. The delivery line is blank.'] },
  { id: 'letters', region: 'metropolis', title: 'A City in Exile', prop: 'page', line: 'A letter lies under a pane of glass, as if someone meant to answer it.',
    whole: 'He did not seal the gates to keep the people in. He sealed them so his sister would stop trying to come down.',
    parts: ['"Ilse, the new gates are the finest work I have done. The plaza rang when they closed. You would have laughed at the speeches. Tomas."', '"Tomas, they will not let me through and the guards say you gave the order. What are you hiding down there? Ilse."', '"Ilse. The gates have no handle on this side. I drew them that way. Do not bring tools. Plant the garden without me. T."'] },
  { id: 'knots', region: 'halls', title: "Pilgrims' Knots", prop: 'knots', line: 'A knotted rope hangs from a carved marker. The knots are too careful to be idle.',
    whole: 'Water, turn back, rest, and a rope cut short. Read together they are one journey, and one argument, and two sets of footprints.',
    parts: ['One knot: water. There is none here now, but the stone below the marker is worn into a bowl by cupped hands.', 'Two knots, pulled tight: turn back. A third has been started, and picked undone.', 'A loop, left open: someone rests here. It is just wide enough for a wrist.', 'The rope is cut clean. We did not agree. One set of prints goes up from here, and one goes down.'] },
];
export const LORE_SET_CHANCE = 0.5;

/** Three explorers whose camps turn up again farther down (first camp in the shallower region, last in the deeper). */
export const RIVALS: readonly { id: string; name: string; camps: { region: RegionId; line: string }[] }[] = [
  { id: 'corin', name: 'Surveyor Corin', camps: [
    { region: 'sewers', line: "Surveyor Corin's camp: a neat square of canvas, a level, and a map with every step counted." },
    { region: 'caves', line: "Corin's canvas again, patched now. The map is not neat any more, and the counting stops halfway." }] },
  { id: 'bera', name: 'Foreman Bera', camps: [
    { region: 'prison', line: 'A camp built by a miner: props under the ceiling, a kettle, and "BERA" chalked on everything she owned.' },
    { region: 'metropolis', line: 'Bera got this far. The props are carved chair legs now, and the kettle has a dent the shape of a face.' }] },
  { id: 'soren', name: 'Sister Anwen', camps: [
    { region: 'caves', line: 'Two bedrolls and one pair of boots. A pilgrim called Anwen signs the map, and someone called Soren has added "slower, please".' },
    { region: 'halls', line: "Anwen's bedroll, one now, facing down the stairs. Her map has no way back marked on it." }] },
];
export const RIVAL_CHANCE = 0.3;

/** The artisan who carries one display piece down through every region (#2688). */
export const COMMISSION: Record<RegionId, string> = {
  sewers: 'The artisan Wen is wiring drain brass into a small tree. "A commission. No, they are not alive. May I see your flame against it? ... Yes. That is the colour."',
  prison: 'Wen has hung the brass tree with filed-down keys for leaves. "They ring if you breathe on them. Would you breathe on them?"',
  caves: 'Wen has set crystal between the keys. "I asked the miners for something clear. They gave me what they had been digging round."',
  metropolis: 'Wen is gilding the trunk, very thinly. "Only where the wear will show. It should look as if it was held."',
  halls: 'Wen\'s last camp. The tree is finished: brass, keys, crystal and a breath of gold, and it moves in the warm air like something growing.',
};
export const COMMISSION_CHANCE = 0.3;
/** How often a floor holds one of the regional rooms. */
export const ROOM_CHANCE = 0.6;

// ---------------------------------------------------------------------------------------------------------------
// Scenes made from the sets, camps and commission above, so they place, draw and unlock like any other scene
// ---------------------------------------------------------------------------------------------------------------

export const setEntry = (set: string, part: number) => `set_${set}_${part + 1}`;

export const SMALL_SCENES: readonly StoryDef[] = [
  ...LORE_SETS.flatMap((s) => s.parts.map((_, i): StoryDef => ({ id: setEntry(s.id, i), entry: setEntry(s.id, i), regions: [s.region], props: [{ k: s.prop, at: 'wall', face: 'in' }], line: s.line }))),
  ...RIVALS.flatMap((r) => r.camps.map((c, i): StoryDef => ({
    id: `camp_${r.id}_${i + 1}`, entry: `camp_${r.id}_${i + 1}`, regions: [c.region],
    props: [{ k: 'cold_fire', at: 'center' }, { k: 'bedroll', at: near(0) }, { k: 'pack', at: near(0) }, { k: 'page', at: near(0) }],
    line: `${c.line} The way down is marked on it.`, reward: { chance: 0.5, pool: ['oil_flask', 'ration', 'throwing_stone'], on: 2 },
  }))),
  ...(Object.keys(COMMISSION) as RegionId[]).map((region): StoryDef => ({
    id: `artisan_${region}`, entry: `artisan_${region}`, regions: [region],
    props: [{ k: 'artwork', at: 'center' }, { k: 'figure', at: near(0), face: 'near' }, { k: 'pack', at: near(0, 2) }],
    line: 'Someone is working by lamplight on a small, careful thing. She has not noticed you.',
  })),
];

/** Decide a room's answer when it is placed. */
export function newRoomState(def: RegionalRoomDef, rng: SeededRNG): RoomState {
  const of = (does: RoomPoint['does']) => def.points.map((p, i) => (p.does === does ? i : -1)).filter((i) => i >= 0);
  const turns = of('turn');
  const picks = of('pick');
  return { read: [], answer: def.order ? [...def.order] : turns.length ? rng.shuffle([...turns]) : picks.length ? [rng.pick(picks)] : [], turned: 0, on: {} };
}

export function regionalScene(id: string): StoryDef | undefined {
  return REGIONAL_ROOMS.find((r) => r.id === id) ?? SMALL_SCENES.find((s) => s.id === id);
}
