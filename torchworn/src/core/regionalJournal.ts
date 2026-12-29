/** Journal entries for the regional rooms, document sets, camps, recipes and the commission (merged by worldLore.ts). */
import { FOUND_ITEMS } from './regionalItems';
import { COMMISSION, LORE_SETS, RIVALS, setEntry } from './regionalRooms';
import type { RegionId } from './types';
import type { JournalEntry, SigilId } from './worldLore';

const room = (id: string, region: RegionId, sigil: SigilId, title: string, text: string, links: string[] = []): JournalEntry => ({ id, kind: 'place', region, sigil, title, text, links });

const REGION_SIGIL: Record<RegionId, SigilId> = { sewers: 'wick', prison: 'gaol', caves: 'nine', metropolis: 'court', halls: 'choir' };

export const REGIONAL_JOURNAL: readonly JournalEntry[] = [
  room('room_floodmark_archive', 'sewers', 'gaol', 'Floodmark Archive', 'Thirty years of floods, each with a line and a date. The last line has no date, and the hand that cut it was shaking.', ['plaque_cisterns', 'person_sluice_warden']),
  room('room_silt_market', 'sewers', 'nine', 'The Silt Market', 'Diver Kell sells what the drains give back. She will not dive below the third grate, and will not say what is there.', ['person_broker']),
  room('room_bellmouth_nursery', 'sewers', 'deep', 'Bellmouth Nursery', 'The watchman wired the eggs into the bells himself. After ten years alone he preferred something that came when he rang.', ['lm_sunken_bell', 'mb_drowned_bellkeeper']),
  room('room_cistern_memorial', 'sewers', 'wick', 'The Cistern Memorial', 'Six workers sealed the lower sluice and five were named for it. The sixth was a riveter called Tamsin, and nobody went back for her plate.', ['set_mural_3', 'room_floodmark_archive']),
  room('room_pipe_organ', 'sewers', 'wick', 'The Pipe Organ', 'The pressure crew tuned the evening valves to a chord so they could tell from their beds that all was well. It has been silent since the Guttering.', ['wick_vigil']),
  room('room_contraband_kitchen', 'prison', 'gaol', 'The Contraband Kitchen', 'A baker fed two hundred men on flour for sixty, and passed them files in the crust. The guards knew. They ate there too.', ['roll_call']),
  room('room_visitation_booths', 'prison', 'gaol', 'The Visitation Booths', 'Both letters were written on the same day and neither was read. The stools are still pulled up close.', ['wick_cell', 'person_turnkeys_widow']),
  room('room_evidence_locker', 'prison', 'gaol', 'The Empty Evidence Locker', 'Kites, songs, lamp shears: the Wardens tagged everything. Vex signed out a hooked chain and never brought it back.', ['boss_razor_phantom', 'plaque_gaol']),
  room('room_exercise_yard', 'prison', 'gaol', 'The Exercise Yard', 'Forty-two bouts without a loss. The champion asked for a better opponent each time, and one night the Warden agreed.', ['boss_razor_phantom']),
  room('room_night_shift', 'prison', 'gaol', 'The Night Shift', 'Gaoler Hobb had one cell to open at dawn, and dawn did not come. He has been about to go home ever since.', ['roll_call', 'set_papers_3']),
  room('room_assay_lab', 'caves', 'court', 'The Abandoned Assay Lab', 'The Court wanted to know what the red stone was. The assayer wrote "it is warm" on every form, and was asked not to.', ['wax_laboratory', 'person_ogre_smith']),
  room('room_fossil_gallery', 'caves', 'deep', 'The Fossil Gallery', 'A coil, a thing in plates and a thing with no eyes. They are older than the city, and you will meet all three of them walking.', ['relief_caves', 'boss_vaelor']),
  room('room_last_lift', 'caves', 'nine', 'The Last Lift', 'Rated for six, and it carried eleven. They left every pack, every tool and all the ore, and the cable held for just long enough.', ['camp_bera_1', 'last_dig']),
  room('room_glassroot_grove', 'caves', 'deep', 'Glassroot Grove', 'The miners put down their picks to look at it. The roots grew through the handles while they stood there.', ['lm_glimmer_garden']),
  room('room_colossus_workshop', 'caves', 'court', 'The Colossus Workshop', 'It was drawn to hold up a falling roof while people walked out. The Court had it built to hold a door shut, and it has never understood why.', ['boss_ironclad_colossus', 'person_ogre_smith']),
  room('room_court_petitions', 'metropolis', 'court', 'The Court of Petitions', 'A brown fountain, a goose, and one letter in red from the king\'s own physician. All of them were stamped, and none of them were read.', ['petition_line', 'the_physician']),
  room('room_unfinished_coronation', 'metropolis', 'court', 'The Unfinished Coronation', 'Sixty places. Nine of the guests had already agreed to serve him afterwards, whatever he turned out to be.', ['unfinished_feast', 'plaque_court']),
  room('room_mint', 'metropolis', 'court', 'The Mint of the Last Year', 'Three portraits in one year. In the last there is a crown and nobody wearing it.', ['lm_sovereign_likeness', 'mb_tax_hound']),
  room('room_clockmakers', 'metropolis', 'wick', "The Clockmakers' Quarter", 'They stopped every clock at eleven past nine, so that whatever was climbing could not count them by the ticking. It seems to have worked for a while.', ['set_letters_3', 'wick_vigil']),
  room('room_conservatory', 'metropolis', 'court', 'The Sunless Conservatory', 'Mirrors brought daylight down nine storeys to a garden. When the gates closed, Gardener Lin kept turning them to the hour anyway.', ['set_letters_3']),
  room('room_pilgrim_shelter', 'halls', 'choir', 'The Ash Pilgrim Shelter', 'Soren tends the last kind fire on the way down. He came with someone who would not stop here.', ['pilgrims_rest', 'camp_soren_1', 'set_knots_1']),
  room('room_ferry_landing', 'halls', 'deep', 'The Obsidian Ferry Landing', 'The river here was light once, and then ash. The passenger list has names on it from every floor above.', ['room_night_shift', 'room_last_lift']),
  room('room_boatkeeper', 'halls', 'nine', 'The Last Boatkeeper', 'He mends a boat for a river that will not come back. He says a promise does not dry up because the water does.', ['room_ferry_landing']),
  room('room_borrowed_faces', 'halls', 'choir', 'The Hall of Borrowed Faces', 'Vaelor had apprentices. The ones who left hung their faces here, so that it would stop looking for them.', ['choir_marks', 'lm_ember_choir']),
  room('room_crown_antechamber', 'halls', 'court', "The Crown Vault's Antechamber", 'Brass, glass and bone. Each maker copied what he thought the Crown was, and each was wrong about a different thing.', ['relief_court', 'lm_heart_gate']),
  room('room_observatory', 'halls', 'deep', 'The Ashfall Observatory', 'Falling embers settle on buried walls and draw them. The surveyors never agreed on what they were looking at.', ['lm_heart_gate']),
  { id: 'the_physician', kind: 'person', region: 'metropolis', sigil: 'court', title: "The King's Physician",
    text: 'Told Auric that the Crown was a heart and that it was dying of him. Struck from the guest list. Paid double for a crossing, and did not say why.',
    links: ['room_court_petitions', 'room_ferry_landing', 'boss_sovereign_auric'] },
  ...LORE_SETS.flatMap((s) => s.parts.map((text, i): JournalEntry => ({ id: setEntry(s.id, i), kind: 'record', region: s.region, sigil: REGION_SIGIL[s.region], title: `${s.title}, ${i + 1} of ${s.parts.length}`, text, links: s.parts.map((_, j) => setEntry(s.id, j)).filter((_, j) => j !== i) }))),
  ...RIVALS.flatMap((r) => r.camps.map((c, i): JournalEntry => ({ id: `camp_${r.id}_${i + 1}`, kind: 'person', region: c.region, sigil: 'nine', title: i === 0 ? `${r.name}'s Camp` : `${r.name}, Farther Down`, text: c.line, links: r.camps.map((_, j) => `camp_${r.id}_${j + 1}`).filter((_, j) => j !== i) }))),
  ...(Object.keys(COMMISSION) as RegionId[]).map((region): JournalEntry => ({ id: `artisan_${region}`, kind: 'person', region, sigil: 'nine', title: region === 'halls' ? "Wen's Finished Tree" : 'The Unfinished Commission', text: COMMISSION[region], links: (Object.keys(COMMISSION) as RegionId[]).filter((r) => r !== region).map((r) => `artisan_${r}`) })),
  ...FOUND_ITEMS.filter((d) => d.category === 'food').map((d): JournalEntry => ({ id: recipeEntry(d.id), kind: 'record', region: d.region, sigil: REGION_SIGIL[d.region], title: `Recipe: ${d.name}`, text: `${d.use} ${d.description} It can be cooked at any alchemy pot.` })),
];

export function recipeEntry(templateId: string): string {
  return `recipe_${templateId.replace('food_', '')}`;
}
