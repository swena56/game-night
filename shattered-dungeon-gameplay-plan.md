# Shattered Dungeon: Gameplay Fun Plan

## Goal
Make dungeon runs feel more varied, strategic, and memorable while preserving the core exploration and combat loop.

## Recommended first improvement: optional risk-and-reward rooms
Add occasional side rooms with a clear danger and a visible reward. Before entering, show the player what kind of risk they are accepting (for example, a trap gauntlet or a tougher enemy encounter) and the reward they can earn (such as a strong item, extra healing, or currency). Keep the room optional so players choose whether the detour fits their current run.

### Example room concepts
- **Pressure vault:** Cross a short floor of telegraphed tiles that activate in sequence. A careful route earns a choice of two rewards.
- **Champion's seal:** Fight one stronger enemy with a clearly signaled special attack. Winning grants a guaranteed equipment upgrade.
- **Cursed cache:** Take a temporary drawback, such as reduced healing, in exchange for a powerful item or a larger reward chest.
- **Rescue alcove:** Spend a resource or accept a small fight to rescue a captive who offers healing, information, or a later benefit.

Keep the first prototype to one room type, one reward, and a clear entry/exit. Avoid permanent penalties in the initial version; the player should understand the whole bargain before choosing.

### Why start here
- It creates a meaningful decision without replacing the existing dungeon loop.
- Players can weigh their current health and build against a concrete reward.
- It can make otherwise routine exploration produce memorable moments.

## Follow-on improvements

1. **Distinct room events**
   Add occasional shrines, traps, merchants, puzzles, or rescue encounters so exploration includes more than combat and loot.

2. **Build-changing loot**
   Give items clear tradeoffs and let combinations support different strategies. For example, a slower heavy weapon could gain power after the player blocks an attack.

3. **More expressive enemies**
   Give enemies readable attack tells and behaviors such as flanking, retreating, or reacting to the player's equipment. Make positioning and timing matter.

4. **Run recap and milestones**
   At the end of a run, summarize finds and key choices, then recognize a milestone or unlock that gives players a reason to try another run.

## More detailed design ideas

### Improving the 3D models

Shattered Dungeon already uses stylized low-poly Three.js models for heroes, enemies, equipment, and dungeon props. Improve those models by making silhouettes and materials communicate gameplay more clearly, then polish the art without losing the current readable style or frame rate.

#### Visual goals
- **Readable at gameplay scale:** The hero, enemy type, weapon, and important state should be recognizable at the camera's normal zoom, including on a small screen.
- **Distinct silhouettes:** Enemies with different behaviors should have different outlines; a ranged foe, blocker, and fast attacker should not read as recolors of one shape.
- **Consistent art direction:** Use a shared low-poly level of detail, bevel language, material roughness, and light response across actors and props.
- **Gameplay first:** Telegraphs, health, status, and interactable objects must remain visible over decorative details and effects.
- **Efficient rendering:** Prefer shared geometry and materials, instancing for repeated scenery, and a modest polygon budget for small actors.

#### Model improvement order
1. **Audit what players can identify.** Capture screenshots at the normal view and list cases where class, enemy role, equipment tier, or interactable status is hard to distinguish.
2. **Fix silhouettes before surface detail.** Adjust head shape, body proportions, posture, horns, wings, shields, or carried weapons so each role reads from a distance.
3. **Strengthen material separation.** Give cloth, leather, bone, stone, and metal distinct roughness and color ranges. Use emissive accents sparingly for magical or dangerous parts.
4. **Make equipment upgrades visible.** Change a recognizable shape or add a clear tier feature, such as a larger shoulder guard or a brighter rune, instead of relying on small color shifts alone.
5. **Add restrained animation cues.** Use idle motion, attack windups, recoil, and death reactions to reinforce the model's role and state. Keep the motion readable and avoid distracting loops.
6. **Review lighting and contrast.** Check models in every region and under the darkest intended setting; ensure shadows and bloom do not hide faces, weapons, or telegraphs.
7. **Profile and optimize.** Count draw calls and geometry for representative scenes, reuse materials, merge static parts where safe, and reduce detail on distant or tiny objects.

#### Concrete model passes
- **Hero classes:** Give each class one unmistakable silhouette feature and a distinct held item. Keep palette as a secondary cue so recognition does not depend on color alone.
- **Enemy families:** Establish a shape language per behavior: broad/anchored forms for blockers, narrow/forward-leaning forms for chargers, and visible ranged tools for shooters. Use animation and telegraph cues to show their next action.
- **Armor tiers:** Add visible progression in shape and construction (cloth, leather, mail, scale, plate). Ensure the hero remains identifiable as the same class as armor changes.
- **Weapons:** Make weapon length, width, and head shape obvious from the top-down camera. Ensure attack arcs and thrusts match the weapon's visual direction and scale.
- **Props:** Make chests, shrines, gates, levers, and hazards recognizable by silhouette and state. Show open/closed, active/inactive, or usable/unusable states with shape, animation, or lighting as well as color.
- **Damage and status states:** Let hit reactions, poison, sleep, alertness, and elite status read cleanly without covering the base model or hiding the battlefield.

#### Production and technical guidance
- Keep a small model sheet for each family: front, side, gameplay camera, palette, scale next to the hero, and key animation poses.
- Build new models from a limited set of shared primitives and materials when they fit the established low-poly style; reserve unique geometry for features that improve recognition.
- Reuse geometry and materials across repeated instances. Avoid creating a fresh large texture or unique material for every actor unless it adds visible value.
- Use consistent world units and pivot points so actors stand on the floor, face the correct direction, and animate without drifting.
- Set a target triangle and draw-call budget per class of object, then profile on a representative low-end device. Keep distant decoration cheaper than close actors.
- Validate fallback rendering without relying on bloom or post-processing; core gameplay cues must survive reduced quality settings.

#### Model review checklist
- Can a player identify the hero and enemy role in a brief glance at normal zoom?
- Does the silhouette remain distinct when rendered as a single dark shape?
- Can the player tell equipment tiers apart without reading a label?
- Are materials distinguishable in both bright and dark regions?
- Do attack and status animations communicate state without obscuring telegraphs?
- Do repeated props share assets, and does a crowded room keep a steady frame rate?
- Does the model still look intentional when bloom, shadows, or high quality settings are disabled?

### Room variety
- Use a small set of handcrafted event patterns with shuffled details, so rooms feel different while remaining legible.
- Let clues foreshadow danger: show a scorch mark near a fire trap or hear a monster before opening its chamber.
- Mix quiet rooms with combat rooms. A safe room can offer a choice between healing now and saving a resource for later.
- Keep event rooms short enough that they add texture without slowing exploration.

### Loot and build choices
- Offer occasional two-item choices instead of always handing out a single obvious upgrade.
- Make item descriptions state both the effect and the tradeoff in plain terms.
- Create a few synergies across weapon, armor, and consumables, but ensure each item remains useful on its own.
- Favor effects that invite a decision or change tactics, such as gaining power after a dodge, over passive percentage bonuses alone.

#### Loot design goals
- **Change decisions:** A find should affect how the player approaches at least one upcoming fight, room, or resource choice.
- **Stay readable:** Put the key effect first, state its trigger, then name any downside. Avoid hidden conditions.
- **Offer useful variety:** Present alternatives that support different play styles, rather than one clearly superior item every time.
- **Keep the run recoverable:** A poor reward roll should not make the rest of the run unwinnable.
- **Reward experimentation:** Let players discover combinations, while ensuring each item works without a specific partner.

#### Example item concepts

| Item | Effect | Tradeoff or decision |
|---|---|---|
| **Counterweight Blade** | A successful block empowers the next strike. | The player must time blocks and stay close to enemies to benefit. |
| **Glassbite Knife** | Deals high damage to an enemy that has not acted yet. | Lower damage against enemies already engaged. |
| **Lantern Buckler** | Reveals nearby hidden hazards and weak points. | Less protection than a heavy shield. |
| **Ashen Boots** | Dodging through a hazard briefly reduces its damage. | Provides little benefit if the player stands still or avoids hazards. |
| **Thorn Mail** | Returns a small amount of damage when struck at close range. | Slows movement or makes dodging cost more stamina. |
| **Last Ember** | Once per floor, survive a fatal hit with a sliver of health. | Consumed on use and occupies a limited trinket slot. |
| **Echo Flask** | Repeats the effect of the next potion at reduced strength. | The player must decide when to spend both resources together. |
| **Collector's Seal** | Gain extra currency from optional rooms. | No direct combat benefit, making it a bet on future exploration. |

Treat these as design examples, not balance values. Tune exact effects against the game's existing health, damage, resource, and floor pacing.

#### Synergy examples
- **Counterweight Blade + Lantern Buckler:** Reveal an enemy's attack tell, block it, then use the empowered strike. Both items remain useful separately.
- **Ashen Boots + hazard rooms:** Encourage crossing a dangerous route, but the player can still choose a safer route.
- **Collector's Seal + optional vaults:** Increase the value of exploring without making the main route feel unrewarding.
- **Echo Flask + healing potion:** Create a timing decision about whether to heal now or save the paired effect for a harder encounter.

Keep synergies additive and understandable. Avoid combinations that multiply damage or healing so sharply that they erase enemy counterplay or make other choices irrelevant.

#### Reward presentation and choice
- When offering two rewards, make them different in purpose: for example, immediate survival versus future damage, or reliable defense versus a situational effect.
- Show the item's effect and tradeoff before the player commits. If replacing equipment, show what will be lost as well as gained.
- Allow the player to decline a reward when inventory or equipment limits make both options unattractive, if the game's economy supports that choice.
- Use a consistent rarity signal, but explain rarity through a concrete difference in effect or flexibility rather than color alone.
- Keep item names flavorful while making the functional description literal and short.

#### Loot pacing
- Use predictable reward beats so players can plan around a likely upgrade, while reserving some uncertainty for optional rooms and exploration.
- Early finds should teach simple item patterns; introduce conditional effects only after players understand the basic combat loop.
- Space major power choices far enough apart that each has time to matter. Use smaller consumables or currency between major upgrades.
- Avoid repeated offers of effects the current build cannot use. When practical, bias choices toward underrepresented play styles without guaranteeing a perfect build.
- Track how often players replace, ignore, or use each item. Frequently ignored rewards may have unclear text, weak value, or poor timing.

#### Loot playtest questions
- Can players explain the item's trigger and downside after reading it once?
- Does the item change a decision within the next few rooms?
- Are players choosing different rewards for understandable reasons?
- Does any combination trivialize a common enemy or make a whole item category feel mandatory?
- When an item is ignored, was it a deliberate fit decision or did the player fail to understand its value?

### Enemy behavior and combat clarity
- Telegraph dangerous attacks with a consistent visual cue and enough time to react.
- Give enemy types distinct roles: one pressures from range, one guards another enemy, and one tries to block escape routes.
- Add counterplay to every strong behavior; a flanker should be interruptible, avoidable, or vulnerable after committing.
- Introduce new behaviors one at a time, then combine familiar enemies in later floors.

### Replay and progression
- Track a few run milestones, such as reaching a new depth, defeating a champion, or escaping with a rare find.
- Unlock optional starting choices or cosmetic rewards for milestones; avoid making permanent upgrades necessary for balance.
- Vary room and reward combinations between runs while preserving readable difficulty progression.
- Make the recap highlight the player's most consequential decisions and discoveries, not only total damage or time.

## Playtesting checklist
- Can a first-time player explain the challenge and reward before entering?
- Do players sometimes choose to skip the room, and do both choices feel reasonable?
- Does the challenge reward a different approach from ordinary combat?
- Are trap cues and enemy attack tells visible without relying on color alone?
- Does the room remain fair when the player arrives low on health or with a weak build?
- After a run, can players name a moment or choice they want to try differently next time?

## Scope guardrails
- Start with one room event and a fixed reward before adding a large pool of random events.
- Prefer clear, optional stakes over surprise damage or unavoidable losses.
- Keep new content compatible with the existing pacing, controls, and difficulty curve.
- Gather player reactions before expanding the system; tune based on where players felt bored, confused, or unfairly punished.

## Suggested implementation sequence
1. Review current room generation, rewards, combat signals, and run progression to find the smallest extension point.
2. Prototype one optional challenge-room type with a clear warning and fixed reward.
3. Check that the room is understandable, avoidable, and worthwhile at different health levels.
4. Expand to a small set of room events and reward variations after the first type feels good.
5. Add more enemy behaviors and build synergies, then improve the end-of-run recap.

## Design checks
- Does the player understand the risk before committing?
- Is the reward useful but not required to finish?
- Do choices change how the player approaches the next room?
- Does variety come from decisions and tactics, not just random difficulty spikes?
