# Shattered Dungeon feedback completion plan

The local inbox contains **206 Shattered Dungeon reports** through **#2750**. The status snapshot records **39 done** and **167 open**. The index assigns one primary stage to each report, including the older reports that need regression verification. The [gameplay design notes](../shattered-dungeon-gameplay-plan.md) provide supporting design context. The [feedback inbox](../data/feedback.jsonl) holds the original requests.

## How to close a report

1. Read the full inbox entry and inspect the current behavior through the normal game entry point. Record the reproducer or design scenario, save or seed version, mode, and device where they matter.
2. Break multi-item reports into named checkboxes. In particular, reconcile #2584–#2589 with the full stored text, referenced notes, available attachments, and existing changes. Track each recoverable sub-item individually. If a report refers to missing notes or screenshots, record the missing evidence and recover it or seek clarification before claiming that item is covered.
3. Give each item an implementation reference and a verification result. When reports overlap, link them to the same change and verify the distinct behavior each asks for. For an existing fix, record the current passing result. For a proposal that conflicts with another, record the agreed resolution and the evidence supporting it.
4. Mark a report done through the feedback admin workflow after its items pass or have an agreed disposition. Recheck for new Shattered Dungeon entries before closing the overall effort.

## Delivery stages

### 0. Establish the baseline

Inventory shipped work for #2545–#2583 and inspect the active changes before editing. Run a seeded solo smoke test, a two-player run, a saved-run restore, and a phone layout check. Confirm how the integrated Game Night build and the standalone dungeon build are produced and tested. Capture known failures with seeds and screenshots. Existing fixes such as death animation timing, revive, inventory, boss cues, and minimap behavior become regression scenarios for later stages.

### 1. Fix reliability and access

Start with save recovery (#2691), reconnect feedback (#2693), mobile layout (#2586–#2587), and renderer recovery and performance (#2588). Take the renderer stability work ahead of presentation changes in stage 7. Then address keyboard inspection, targeting cancellation, unavailable-action feedback, captions, diagnostic preview, in-run help, interactable readability, and localized layout. Establish shared presentation and accessibility conventions here for stage 7.

**Exit checks.** Restore the last good checkpoint after an interrupted save. Rejoin during combat and confirm the current turn and last action outcome. Verify portrait and landscape with touch, desktop with keyboard and controller, and the graphics presets after a context loss. Test keyboard focus, long strings, muted audio captions, and opt-in diagnostics.

### 2. Improve combat, balance, and run feedback

Resolve #2585 and #2589 with targeted tests for early-floor survival, region transitions, class performance, damage over time, and the balance bot's use of available tools. Deliver action timing and previews before adding new tactical enemy behavior. Make final-turn records available in both the summary and saved run history (#2590). Establish consistent action events for knockback, blocking, missed hits, projectiles, and interruptions so co-op and animation can use the same outcomes. Review originality requests across item, enemy, and class content in stages 3, 5, and 6 as well.

**Exit checks.** Compare fixed-seed balance runs before and after and document the bot's limits. Manually exercise early floors, mid-run transitions, and late bosses. Verify that previews match resolved actions and that multiple damage events on one turn retain their order in the saved recap. Validate old saves.

### 3. Deliver exploration, economy, and replay features

Implement inventory, item, shop, and upgrade changes in small batches. Add route previews and map notes before introducing routes with meaningful costs. Use deterministic floor fixtures for shortcuts, one-way descents, moving hazards, linked controls, and optional contracts. Add short expeditions, fixed-kit scenarios, per-floor run history, and seed bookmarks once their save and generation rules are defined. Preserve replay compatibility by recording generation and rules versions where layouts or starting kits change.

**Exit checks.** Test transaction retries and inventory limits. Check generated floors for reachable required exits, valid reward placement, and reproducible versioned seeds. Complete the normal run and the short mode. Confirm route history and bookmarks survive reload.

### 4. Extend co-op coordination

Build on stage 1 reconnect handling and stage 2 action outcomes. Specify server-authoritative ordering and cancellation for swaps, turn handoffs, coordinated breaches, shared-resource intent, and item handoffs. Add split-route encounters once the coordination controls work. Give clients immediate feedback about consent, pending actions, and which state won a conflict.

**Exit checks.** Use two clients to exercise simultaneous requests, duplicate actions, disconnect and rejoin, full quickslots, and failed consent. Verify both views converge on the same positions, inventories, cooldowns, and turn order.

### 5. Ship regional encounters and rewards

Prototype a sewer batch with one room, one item, and one optional encounter to establish how authored content enters seeded generation, how it appears in the journal, and how rewards are saved. Then deliver the prison, caves, metropolis, and halls batches. Include the items and optional encounters assigned below. Integrate cross-region references when the source and destination both exist.

**Exit checks.** Keep a seed fixture for every room and encounter, verify objectives and rewards, and exercise optional rooms both completed and skipped. Check generation constraints and missed or full-inventory rewards in solo and co-op.

### 6. Finish narrative and collections

Add lore sets, recurring explorers and artisans, class-specific relic readings, recipe attribution, and post-boss scenes. Wire discovered objects and decisions into the journal and end-of-run presentation once stage 5 provides their source content. Provide readable outcomes for partial collections and paths that skip optional content.

**Exit checks.** Walk through complete and partial story paths, verify scene conditions and persistence, and reload a prior save with no collection data. Confirm repeated visits award discoveries only once and that victory outcomes reference choices the player actually made.

### 7. Deliver art and animation

Develop representative hero, encounter, and regional scenes in parallel with stages 2–6 after the renderer baseline. Complete #2584's presentation audit against current builds. Deliver locomotion and interaction poses first, then combat timing and co-op animations, followed by architecture, environmental details, effects, and illustrated UI. Drive animation from resolved events, including cancel and interruption outcomes.

**Exit checks.** Review at the normal camera distance on phone and desktop, on low and high graphics settings, and with reduced motion enabled. Test quick successive actions, camera turns, and several actors resolving in one area. Confirm effects preserve hazard and action readability and that long sessions remain responsive against the stage 0 baseline.

## Final verification

Run `npm test` and `npm run build` in `shattered-dungeon/`, then run the integrated Shattered Dungeon rules and browser suites using the repository's documented test server. Run `npm run balance` when validating balance changes and retain the settings and seeds beside the results. Play through one complete solo descent and ascent and run a co-op session that includes reconnect and revive. Reconcile the final ledger against the inbox and the approved dispositions.

## Report index

"Claimed in code" is what the implementing pass reported. It has not been checked against the running game yet, and the inbox itself still lists these reports as open (2026-12-22). Each linked title is a short identifier for the original entry. Use the full entry for acceptance criteria.

### Stage 0

| Report | Claimed in code | Request |
| --- | --- | --- |
| [#2545](../data/feedback.jsonl#L2545) | done | Better inventory management |
| [#2546](../data/feedback.jsonl#L2546) | done | - Door opening sound |
| [#2547](../data/feedback.jsonl#L2547) | done | better graphics/appearance for the following: |
| [#2548](../data/feedback.jsonl#L2548) | done | bleeding visual feedback |
| [#2549](../data/feedback.jsonl#L2549) | done | Floating damage and heal numbers over heroes and monsters (white normal, yellow crit, green heal, purple poison/bleed ticks) so… |
| [#2550](../data/feedback.jsonl#L2550) | done | Run summary screen on death or victory: floor and region reached, turns, kills, gold, cause of death, best item found, and a 'Play… |
| [#2551](../data/feedback.jsonl#L2551) | done | Daily dungeon mode with one shared seed per day for everyone, plus a small daily scoreboard (deepest floor, then fewest turns). |
| [#2552](../data/feedback.jsonl#L2552) | done | Boss intro banner (name + title + short camera push-in) and a big boss health bar at the top of the screen during boss fights. |
| [#2553](../data/feedback.jsonl#L2553) | done | Elite monsters (about 1 in 12) with a glowing outline and one affix such as Vampiric, Explosive on death, Swift or Shielded,… |
| [#2554](../data/feedback.jsonl#L2554) | done | Mimic chests that bite back when opened, with a subtle tell (tooth-like lid seam, faint breathing) for players who look closely. |
| [#2555](../data/feedback.jsonl#L2555) | done | Enemy intent telegraphs: tint the tiles an enemy will hit next turn (ranged lines, area slams) so positioning becomes a real… |
| [#2556](../data/feedback.jsonl#L2556) | done | Tap/hover an enemy to see a small card: HP bar, statuses, attack/defense, and whether it is awake, hunting or wandering. |
| [#2557](../data/feedback.jsonl#L2557) | done | Hit-stop and light screen shake on crits, kills and boss slams (respect a Reduce motion setting), so combat feels punchier. |
| [#2558](../data/feedback.jsonl#L2558) | done | Co-op revive: a fallen teammate stays downed for 10 turns and can be revived by an ally standing next to them, instead of dying… |
| [#2559](../data/feedback.jsonl#L2559) | done | Co-op ping wheel: long-press a tile to ping 'Go here', 'Danger', 'Loot' or 'Wait', shown on the map, minimap and as a 3D marker for… |
| [#2560](../data/feedback.jsonl#L2560) | done | Ghost spectator for dead co-op players: float as a wisp that can light up dark tiles and ping, so they stay involved until revived… |
| [#2561](../data/feedback.jsonl#L2561) | done | Co-op loot fairness: optional 'need/greed' roll or round-robin claim for rare drops, with a short popup, so one player doesn't grab… |
| [#2562](../data/feedback.jsonl#L2562) | done | Random shrines/altars: offer HP, gold or an item for a blessing or a gamble (curse or great reward), with clear text of the trade. |
| [#2563](../data/feedback.jsonl#L2563) | done | Explosive and oil barrels plus burnable grass chains: kick a barrel into enemies, light oil with a fire potion, for environmental… |
| [#2564](../data/feedback.jsonl#L2564) | done | Secret room hints: cracked or discolored wall textures and a faint draft particle near hidden doors, rewarding careful searching. |
| [#2565](../data/feedback.jsonl#L2565) | done | Shopkeeper improvements: sell items back for half price, a once-per-shop haggle roll, and a stocked 'deal of the floor' slot. |
| [#2566](../data/feedback.jsonl#L2566) | done | Weapon arts: each weapon family gets a charged special (sword sweep hits 3 tiles, spear lunge 2 tiles, axe cleave, dagger backstab… |
| [#2567](../data/feedback.jsonl#L2567) | done | Adaptive music layer: add a combat percussion layer that fades in when enemies are in view and fades out a few turns after the… |
| [#2568](../data/feedback.jsonl#L2568) | done | Minimap icons for seen stairs, shops, chests, keys, and unexplored doors, plus a legend; tap the minimap to auto-walk there. |
| [#2569](../data/feedback.jsonl#L2569) | done | Lore pages hidden on each floor that fill a journal, telling the story of each region; collecting all pages in a region gives a… |
| [#2570](../data/feedback.jsonl#L2570) | done | Meta unlocks across runs: achievements (first boss, 100 kills, reach Caves) unlock new starting item choices or cosmetic hero… |
| [#2571](../data/feedback.jsonl#L2571) | done | Guided first floor for new players: short tip cards for moving, attacking, picking up, eating, stairs and search, skippable and… |
| [#2572](../data/feedback.jsonl#L2572) | done | Hunger and low-HP warnings that are hard to miss: pulsing HUD icon, a heartbeat sound under 25% HP, and a one-time toast when… |
| [#2573](../data/feedback.jsonl#L2573) | done | Accessibility: colorblind-safe status icons (shape + letter, not only color), remappable keys, and a larger-text option for the log… |
| [#2574](../data/feedback.jsonl#L2574) | done | Shattered Dungeon UI improvement report. The HUD has grown one button at a time and now competes with the 3D view. Priorities, most… |
| [#2575](../data/feedback.jsonl#L2575) | done | Shattered Dungeon graphics improvement report. The 3D view has good foundations (ACES tone mapping, soft shadows, bloom, per-region… |
| [#2576](../data/feedback.jsonl#L2576) | done | Shattered Dungeon level generation report. Floors are valid and seeded (good), but they feel samey: same 32x32 box, scattered… |
| [#2577](../data/feedback.jsonl#L2577) | done | Shattered Dungeon multiplayer (co-op) improvement report. The base is solid: server-authoritative rooms, reconnect by player ID,… |
| [#2578](../data/feedback.jsonl#L2578) | done | Unable to see death animation due to modal |
| [#2579](../data/feedback.jsonl#L2579) | done | Shattered Dungeon graphics + gameplay report (adds to #2575 graphics, #2576 level gen, #2577 co-op; no repeats). Priorities, most… |
| [#2580](../data/feedback.jsonl#L2580) | done | Shattered Dungeon graphics + gameplay report, part 2. Covers areas not in #2579 (which handles monster AI, noise/stealth, boss… |
| [#2581](../data/feedback.jsonl#L2581) | done | at death modal, clicking switch class opens a modal behind the current one |
| [#2582](../data/feedback.jsonl#L2582) | done | Shattered Dungeon graphics + gameplay report, part 3 (new items only; #2574-#2580 already cover HUD, models, level gen, co-op, AI,… |
| [#2583](../data/feedback.jsonl#L2583) | done | Parts that do not look good |

### Stage 1

| Report | Claimed in code | Request |
| --- | --- | --- |
| [#2586](../data/feedback.jsonl#L2586) | done | Shattered Dungeon screen-size report A: phones. Screenshots at 390x844 (phone), 360x640 (small phone) and 844x390 (landscape) are… |
| [#2587](../data/feedback.jsonl#L2587) | done | Shattered Dungeon screen-size report B: tablets, laptops, desktops, plus text found while testing. Screenshots at 768x1024,… |
| [#2588](../data/feedback.jsonl#L2588) | done | Shattered Dungeon graphics + presentation report, part 5 (new items only; #2575/#2579/#2580/#2582/#2584 and their fixes up to… |
| [#2691](../data/feedback.jsonl#L2691) | done | Save reliability. Keep one known-good autosave when writing the next checkpoint. If saving fails, show a persistent warning with… |
| [#2692](../data/feedback.jsonl#L2692) | done | Accessibility. Add a keyboard-accessible board inspector that describes nearby known tiles, occupants, and hazards in reading… |
| [#2693](../data/feedback.jsonl#L2693) | done | Co-op usability. After a disconnect during combat, show whether my last action resolved and who currently has the turn. Keep the… |
| [#2694](../data/feedback.jsonl#L2694) | done | Controls and input. Let me use a cancel input to exit targeting without spending a turn, and return focus to the item or ability I… |
| [#2695](../data/feedback.jsonl#L2695) | done | Interface clarity. When an action is unavailable, show the specific reason beside the control, such as one turn of cooldown… |
| [#2696](../data/feedback.jsonl#L2696) | done | Audio accessibility. Add optional directional captions for important sounds such as a trap arming or a boss winding up. Caption… |
| [#2697](../data/feedback.jsonl#L2697) | done | Feedback and bug reporting. Offer an opt-in Shattered Dungeon diagnostic preview with the run seed, floor, turn, rule modifiers,… |
| [#2698](../data/feedback.jsonl#L2698) | done | Onboarding and help. Let me reopen a short, searchable rules reference from the pause menu without leaving my run. Start with… |
| [#2699](../data/feedback.jsonl#L2699) | done | Art readability. Make interactable states identifiable by shape at the default camera zoom. Give locked doors, sealed chests, and… |
| [#2700](../data/feedback.jsonl#L2700) | done | Localization. Test the inventory, turn prompts, and combat log with long translated strings at narrow phone widths. Let labels wrap… |

### Stage 2

| Report | Claimed in code | Request |
| --- | --- | --- |
| [#2585](../data/feedback.jsonl#L2585) | done | Shattered Dungeon gameplay report, part 4 (new items only; follows the graphics part 4 report, and #2549-#2582 are already done).… |
| [#2589](../data/feedback.jsonl#L2589) | done | Shattered Dungeon gameplay report, part 5 (follows graphics part 5; items #2549-#2587 already done). Based on a fresh run of npm… |
| [#2590](../data/feedback.jsonl#L2590) | done | Add a 'Final turns' section to the Run Summary so I can learn from a lost run. Show the last five turns with HP before and after,… |
| [#2591](../data/feedback.jsonl#L2591) | done | Show action speed in the weapon comparison. Tell me whether equipping a heavier weapon lets a nearby enemy act twice between my… |
| [#2592](../data/feedback.jsonl#L2592) | done | Preview knockback landing tiles. When aiming a shove, mark where the target will land and whether it will collide with a wall,… |
| [#2593](../data/feedback.jsonl#L2593) | done | Add a defensive brace action. Let me spend a turn reducing the next frontal hit, with an explicit expiry, so I have something… |
| [#2594](../data/feedback.jsonl#L2594) | done | Reward alternating attack angles in melee. Give certain enemies a guard that adapts to repeated strikes from one direction and… |
| [#2595](../data/feedback.jsonl#L2595) | done | Let me cancel queued walking with any movement input. One key press or directional tap should immediately stop the route and give… |
| [#2596](../data/feedback.jsonl#L2596) | done | Explain interrupted movement at the character. If auto-walk stops because an enemy became visible, briefly point to that enemy so I… |
| [#2597](../data/feedback.jsonl#L2597) | done | Add a wait-until-ready command. Let me choose a visible cooldown to wait for, then interrupt as soon as a hostile appears or I take… |
| [#2598](../data/feedback.jsonl#L2598) | done | Preview a thrown item's impact area. Show the affected tiles and how walls cut off the effect before I commit to a throw. |
| [#2599](../data/feedback.jsonl#L2599) | done | Make projectiles interact with partially open doors. Give me a readable way to expose a narrow firing lane while keeping most of… |
| [#2600](../data/feedback.jsonl#L2600) | done | Add a combat practice room with a resettable training dummy. Let me try equipped weapons, abilities, and status interactions… |
| [#2601](../data/feedback.jsonl#L2601) | done | Offer a fixed-loadout boss practice mode after first reaching a boss. Let me drill the attack patterns with a preset kit between… |
| [#2602](../data/feedback.jsonl#L2602) | done | Give bosses an optional mastery objective. Offer a distinct reward for a specific feat like winning without letting the boss… |
| [#2603](../data/feedback.jsonl#L2603) | done | Put a limited recovery choice before boss doors. Let me choose between restoring some health, replenishing a few charges, or taking… |
| [#2604](../data/feedback.jsonl#L2604) | done | Give cleared bosses a follow-up choice tied to the next region. Offer two previews of what I can prepare for, such as safer… |
| [#2605](../data/feedback.jsonl#L2605) | done | Let me inspect an enemy's visible reactive trigger. If it counters misses or retaliates when adjacent allies fall, show the exact… |
| [#2606](../data/feedback.jsonl#L2606) | done | Add a weakness that can be inferred through repeated observation. An enemy whose armor cracks when it charges into stone would… |
| [#2607](../data/feedback.jsonl#L2607) | done | Introduce a foe that mimics the last action I took. A clear one-turn delay would let me choose when to bait a harmless move and… |
| [#2608](../data/feedback.jsonl#L2608) | done | Introduce rival scavengers that flee toward a visible exit with supplies. Give me a chance to intercept them or let the loot go to… |
| [#2609](../data/feedback.jsonl#L2609) | done | Make some wandering enemies territorial toward each other. Let me draw one into a rival's room at the risk that whichever survives… |
| [#2620](../data/feedback.jsonl#L2620) | done | Preview how an upgrade changes an ability's behavior at the point of purchase. If range or recovery changes, show the… |

### Stage 3

| Report | Claimed in code | Request |
| --- | --- | --- |
| [#2610](../data/feedback.jsonl#L2610) | done | Add a temporary ward that blocks effects crossing its boundary in either direction. Let me use it as cover while making it clear… |
| [#2611](../data/feedback.jsonl#L2611) | done | Let me reserve one backpack slot for a critical consumable. Automatically route a chosen category, such as healing potions, there… |
| [#2612](../data/feedback.jsonl#L2612) | done | Show the exact resources I gain from dismantling an item. Let me compare salvage with resale and see what recipes the recovered… |
| [#2613](../data/feedback.jsonl#L2613) | done | Add reversible experiments with alternate gear on safe floors. Let me compare movement, attack cadence, and range in a short trial… |
| [#2614](../data/feedback.jsonl#L2614) | done | Let utility items earn an upgrade through use. A lantern that survives several dark floors could gain a choice between wider light… |
| [#2615](../data/feedback.jsonl#L2615) | done | Add an item repair bargain with a drawback. Let me restore a damaged item now in exchange for a temporary restriction such as… |
| [#2616](../data/feedback.jsonl#L2616) | done | Let me stash one surplus consumable in a marked cache within the current run. Mark it on the map so backtracking for it becomes a… |
| [#2617](../data/feedback.jsonl#L2617) | done | Allow a shop purchase to be reserved against a small deposit. Keep the item available if I return during the current region, so… |
| [#2618](../data/feedback.jsonl#L2618) | done | Sell paid scouting reports as an alternative to equipment. Let me pay to reveal one upcoming hazard, reward type, or route without… |
| [#2619](../data/feedback.jsonl#L2619) | done | Add a consumable that trades one resource for another at a known rate. Turning spare charges into light, for example, would make… |
| [#2621](../data/feedback.jsonl#L2621) | done | Add a floor route that can be opened from both ends to form a shortcut. Reward players who notice the route with a safe return path… |
| [#2622](../data/feedback.jsonl#L2622) | done | Add an optional one-way descent with a declared cost. Show where it lands and what I may have to leave behind before I give up the… |
| [#2623](../data/feedback.jsonl#L2623) | done | Add occasional floors with a moving safe zone. Make the timing visible so I can plan whether to follow it or sprint across the… |
| [#2624](../data/feedback.jsonl#L2624) | done | Put a few hazards on controls that affect multiple rooms. Let me flip a sluice gate to drain one passage and flood another, with a… |
| [#2625](../data/feedback.jsonl#L2625) | done | Create a timed rescue where time advances only on player turns. Reveal the rescue deadline on entry and give me a meaningful choice… |
| [#2626](../data/feedback.jsonl#L2626) | done | Add a room with a temporary shared resource pool. Let me split limited power among lights, a sealed exit, and a reward chest, with… |
| [#2627](../data/feedback.jsonl#L2627) | done | Add a floor contract that changes how I explore. Offer a reward for mapping two wings or avoiding a marked hazard, then track… |
| [#2628](../data/feedback.jsonl#L2628) | done | Make region exits offer a route choice with visible tradeoffs. Give me a short hazardous route and a longer supply-rich route when… |
| [#2629](../data/feedback.jsonl#L2629) | done | Give players a marker for a task they intend to revisit. Let me label a discovered chest 'need key' or a shop 'come back with gold'… |
| [#2630](../data/feedback.jsonl#L2630) | done | Show a safe-route cost estimate on the map. When I choose a known destination, preview the rough turn cost so I can weigh a detour… |
| [#2637](../data/feedback.jsonl#L2637) | done | Offer a short expedition mode with a condensed route and one capstone boss. Give players a complete run when they have time for… |
| [#2638](../data/feedback.jsonl#L2638) | done | Add a scenario challenge around a single mechanic. Provide a fixed kit and a small objective such as reaching the exit using… |
| [#2639](../data/feedback.jsonl#L2639) | done | Show a per-floor route on the completed run history. Let me review where I skipped rooms or backtracked, with markers for major… |
| [#2640](../data/feedback.jsonl#L2640) | done | Let me save a run seed with a short note and a starting loadout. Make it easy to revisit an interesting encounter or compare two… |

### Stage 4

| Report | Claimed in code | Request |
| --- | --- | --- |
| [#2631](../data/feedback.jsonl#L2631) | done | Let co-op players queue a two-person movement swap. Resolve it only if both agree, so partners can trade frontline and backline… |
| [#2632](../data/feedback.jsonl#L2632) | done | Let a co-op player hand over their next opportunity to act, once per encounter. Make the order change visible so allies can… |
| [#2633](../data/feedback.jsonl#L2633) | done | Add a coordinated breach option for co-op. Let both players signal readiness at a door and execute an agreed opener in the… |
| [#2634](../data/feedback.jsonl#L2634) | done | Give co-op pairs a split-route challenge with a clear regroup point. Put paired levers on parallel routes with enough room for each… |
| [#2635](../data/feedback.jsonl#L2635) | done | When co-op players target the same limited-use resource, show an intent marker before either action resolves. Give each player a… |
| [#2636](../data/feedback.jsonl#L2636) | done | Add a co-op handoff action that consumes the giver's turn to put an item directly into an adjacent ally's quickslot. Make receiving… |

### Stage 5

| Report | Claimed in code | Request |
| --- | --- | --- |
| [#2641](../data/feedback.jsonl#L2641) | done | Floodmark Archive. Add a sewer side room with waterline marks, a submerged records cabinet, and a brass gauge the player can read… |
| [#2642](../data/feedback.jsonl#L2642) | done | Silt Market. Add a hidden sewer trading nook where a salvage diver offers waterproof packs and buys oddities recovered from the… |
| [#2643](../data/feedback.jsonl#L2643) | done | Bellmouth Nursery. Add a clutch of translucent eggs wired into old drain bells. A page from the watchman's log can explain why the… |
| [#2644](../data/feedback.jsonl#L2644) | done | Cistern Memorial. Add a dry alcove with five missing workers' nameplates and a space for a sixth. Recover the last plate from a… |
| [#2645](../data/feedback.jsonl#L2645) | done | Pipe Organ Chamber. Add a maintenance room with three playable pressure valves and a wall chart. Matching the chart opens a… |
| [#2646](../data/feedback.jsonl#L2646) | done | Contraband Kitchen. Add a prison kitchen with a concealed oven full of prisoner-made tools and a recipe for a cheap ration that can… |
| [#2647](../data/feedback.jsonl#L2647) | done | Visitation Booths. Add a prison wing with paired letters on either side of barred windows. Each pair tells a short story about… |
| [#2648](../data/feedback.jsonl#L2648) | done | The Empty Evidence Locker. Add a searchable rack of confiscated possessions, each tagged with a name and charge. One empty hook… |
| [#2649](../data/feedback.jsonl#L2649) | done | Exercise Yard. Add a roofless prison courtyard with a faded throwing line, cracked practice targets, and an old champion's tally… |
| [#2650](../data/feedback.jsonl#L2650) | done | The Night Shift. Add a named ghost gaoler who asks the hero to deliver the keys from a deserted desk to a cell that was meant to… |
| [#2651](../data/feedback.jsonl#L2651) | done | Abandoned Assay Lab. Add a cave room with labeled mineral trays and a master sample. Correctly match a recovered sample to earn a… |
| [#2652](../data/feedback.jsonl#L2652) | done | Fossil Gallery. Add an exposed fossil bed the mines cut through. Include three inspectable fossils whose features anticipate… |
| [#2653](../data/feedback.jsonl#L2653) | done | The Last Lift. Add a broken ore lift between two overlooks, with a pinned maintenance notice and abandoned packs that tell the… |
| [#2654](../data/feedback.jsonl#L2654) | done | Glassroot Grove. Add a rare cave clearing where crystal roots grow around abandoned pickaxes. Put a collectible Glassroot shard in… |
| [#2655](../data/feedback.jsonl#L2655) | done | The Colossus Workshop. Add a disused assembly bay with numbered prototype limbs and a rejected body plan, showing what the Ironclad… |
| [#2656](../data/feedback.jsonl#L2656) | done | Court of Petitions. Add a metropolis hall with a petition box full of ordinary grievances and one unanswered warning about… |
| [#2657](../data/feedback.jsonl#L2657) | done | The Unfinished Coronation. Add a banquet room set for a coronation that never happened. Let players find the guest list and see… |
| [#2658](../data/feedback.jsonl#L2658) | done | Mint of the Last Year. Add a derelict mint with molds for three successive coin portraits. Include a tradeable misstrike that a… |
| [#2659](../data/feedback.jsonl#L2659) | done | The Clockmakers' Quarter. Add a row of workshops whose clocks all stopped at the same minute. Winding one reveals a recorded… |
| [#2660](../data/feedback.jsonl#L2660) | done | Sunless Conservatory. Add a metropolis garden built around imported daylight mirrors. Give the gardener a note about which plants… |
| [#2661](../data/feedback.jsonl#L2661) | done | Ash Pilgrim Shelter. Add a safe nook in the halls containing discarded boots, handwritten route notes, and a brazier still tended… |
| [#2662](../data/feedback.jsonl#L2662) | done | Obsidian Ferry Landing. Add a ruined crossing with a fare chest and a ferryman's list of passengers. Match one name to a character… |
| [#2663](../data/feedback.jsonl#L2663) | done | Hall of Borrowed Faces. Add an obsidian gallery of masks with short inscriptions describing apprentices who tried to serve Vaelor… |
| [#2664](../data/feedback.jsonl#L2664) | done | The Crown Vault's Antechamber. Add a room displaying three broken replicas of the Crown, with notes that reveal what each failed… |
| [#2665](../data/feedback.jsonl#L2665) | done | Ashfall Observatory. Add an overlook where falling embers trace the outline of a buried structure. A survey plate there can reveal… |
| [#2666](../data/feedback.jsonl#L2666) | done | Drain Lantern. Add a salvage diver's lantern that seals shut while crossing flooded tiles and flares when reopened on dry ground. |
| [#2667](../data/feedback.jsonl#L2667) | done | Riveter's Pike. Add a long industrial tool recovered from a maintenance locker. Its inspect text can identify the rivets stamped by… |
| [#2668](../data/feedback.jsonl#L2668) | done | Turnkey Buckler. Add a shield built from a cell lock plate. Give it a keyring of clearly decorative broken keys and a maker's mark… |
| [#2669](../data/feedback.jsonl#L2669) | done | Surveyor's Chalk. Add a cave exploration item with a limited number of bright, persistent map marks. Bundle its first use with a… |
| [#2670](../data/feedback.jsonl#L2670) | done | Porcelain Insulator. Add a cave trinket from the Colossus Workshop that absorbs one electrical hit before cracking. Keep the… |
| [#2671](../data/feedback.jsonl#L2671) | done | Petition Seal. Add a rare metropolis charm bearing the old city's seal. Let it authorize entry to one civic room that would… |
| [#2672](../data/feedback.jsonl#L2672) | done | Mirrorcloth Mantle. Add a conservatory garment sewn with old daylight-mirror fragments. Give it a distinct appearance and a small… |
| [#2673](../data/feedback.jsonl#L2673) | done | Ferryman's Tally. Add a slate token found at the obsidian landing. A surviving boatkeeper can exchange it for a passage or an… |
| [#2674](../data/feedback.jsonl#L2674) | done | Pilgrim's Ember Box. Add a fireproof reliquary that can carry a single brazier ember to light an extinguished shelter deeper in the… |
| [#2675](../data/feedback.jsonl#L2675) | done | The Drowned Bellkeeper. Add an optional sewer miniboss encountered in a sunken belfry. Reward the win with the bell rope used to… |
| [#2676](../data/feedback.jsonl#L2676) | done | The Redactor. Add an optional prison miniboss guarding a damp records room. Defeating it reveals uncensored intake records and a… |
| [#2677](../data/feedback.jsonl#L2677) | done | The Geode Choir. Add an optional cave encounter with three small crystal creatures that harmonize around a central specimen. Give… |
| [#2678](../data/feedback.jsonl#L2678) | done | The Tax Hound. Add a metropolis treasury creature that wakes when coins are taken from its scale. Its cache can contain rare coin… |
| [#2679](../data/feedback.jsonl#L2679) | done | The Ash Cartographer. Add a named halls rival who challenges the hero at a survey cairn. Winning earns a marked chart and an… |

### Stage 6

| Report | Claimed in code | Request |
| --- | --- | --- |
| [#2680](../data/feedback.jsonl#L2680) | done | Watch Crew Mural. Add a six-panel mural about the sewer crew, with each panel located at a different worksite and viewable together… |
| [#2681](../data/feedback.jsonl#L2681) | done | Prison Release Papers. Add an optional document set that tracks one prisoner from intake to a signed release order that was never… |
| [#2682](../data/feedback.jsonl#L2682) | done | A City in Exile. Add a metropolis correspondence thread between a city engineer and a sibling on the surface. Let later letters… |
| [#2683](../data/feedback.jsonl#L2683) | done | Pilgrims' Knots. Add carved route markers in the halls whose rope patterns encode short messages about previous journeys. Place a… |
| [#2684](../data/feedback.jsonl#L2684) | done | Regional rival expeditions. Add three named explorers with recognizable camp remains and annotated maps that occasionally show up… |
| [#2685](../data/feedback.jsonl#L2685) | done | Post-boss epilogues. Add a short region-specific scene after each major boss in which a landmark changes and one surviving resident… |
| [#2686](../data/feedback.jsonl#L2686) | done | Class-matched relic inscriptions. Give each hero class one unique reading of a recovered relic, showing what their training lets… |
| [#2687](../data/feedback.jsonl#L2687) | done | Campfire recipes. Add five regional ration recipes that can be found in actual kitchens, supply rooms, or shelters, each credited… |
| [#2688](../data/feedback.jsonl#L2688) | done | Unfinished commission. Add a traveling artisan who inspects one region-specific material per encounter and gradually builds a… |
| [#2689](../data/feedback.jsonl#L2689) | done | Relic exhibit. Add an illustrated journal page for rare found objects, with a view of each object's original use and the landmark… |
| [#2690](../data/feedback.jsonl#L2690) | done | Surface return scenes. Add a few short victory scenes that vary with the relic returned, the expedition rescued, or the crew whose… |

### Stage 7

| Report | Claimed in code | Request |
| --- | --- | --- |
| [#2584](../data/feedback.jsonl#L2584) | done | Shattered Dungeon graphics report, part 4 (new items only; #2575, #2579, #2580 and #2582 already cover models, silhouettes, FX,… |
| [#2701](../data/feedback.jsonl#L2701) | done | Grounded footsteps. Match a hero's stride to tile movement and hold the supporting foot in place briefly, so slow walking feels… |
| [#2702](../data/feedback.jsonl#L2702) | done | Braking poses. When a movement chain ends, shift the hero's weight over the leading leg before settling into idle. |
| [#2703](../data/feedback.jsonl#L2703) | done | Corner turns. Let the head and shoulders look into a corner ahead of the hips, so a right-angle turn reads at the normal camera… |
| [#2704](../data/feedback.jsonl#L2704) | done | Reverse steps. Give the hero a short backpedal when retreating from an adjacent enemy while still facing it. |
| [#2705](../data/feedback.jsonl#L2705) | done | Creature-specific stair motion. Give crawling creatures an anchored pull over the lip and armored characters a deliberate step down. |
| [#2706](../data/feedback.jsonl#L2706) | done | Shallow-water gait. Add a high-knee step with restrained ankle splashes while preserving the normal turn cadence. |
| [#2707](../data/feedback.jsonl#L2707) | done | Heavy landing recovery. Show armor and shoulders settling after a drop to a lower tile, using the same timing as the landing event. |
| [#2708](../data/feedback.jsonl#L2708) | done | Hands at work. Give class-specific hand poses for opening a chest, reading a scroll, and reaching for a potion. |
| [#2709](../data/feedback.jsonl#L2709) | done | Visible shield contact. On a successful block, catch the blow on the shield face and tilt the shield briefly in the direction of… |
| [#2710](../data/feedback.jsonl#L2710) | done | Parry follow-through. Show the defender flicking the attack aside and returning to guard, with a distinct pose from a conventional… |
| [#2711](../data/feedback.jsonl#L2711) | done | Miss versus dodge. Animate a miss as the strike passing wide and a dodge as the defender leaning out of the strike's path. |
| [#2712](../data/feedback.jsonl#L2712) | done | Unarmed strike poses. Give empty-handed attacks a planted jab or palm strike without using the motion for a held weapon. |
| [#2713](../data/feedback.jsonl#L2713) | done | Bowstring release. Animate the drawing hand, taut string, and release so the shot visibly starts at the bow. |
| [#2714](../data/feedback.jsonl#L2714) | done | Returning weapon catch. For weapons that come back to the hero, add a catch pose aligned with the item arriving in their hand. |
| [#2715](../data/feedback.jsonl#L2715) | done | Recoil into the shoulder. For heavy ranged weapons, send the recoil through the shoulders while keeping the hero's feet on their… |
| [#2716](../data/feedback.jsonl#L2716) | done | Multi-hit pacing. Use brief evenly spaced contacts for a multi-hit action, with a longer recovery after the final hit so the… |
| [#2717](../data/feedback.jsonl#L2717) | done | Overlapping attacks. When several foes act in a cluster, sequence their contact poses in resolution order so each impact can be… |
| [#2718](../data/feedback.jsonl#L2718) | done | Summoning arrival. Build a summoned creature upward from fragments at its destination, with the base visible before the silhouette… |
| [#2719](../data/feedback.jsonl#L2719) | done | Teleport departure and arrival. Use complementary effects at the two endpoints, with an unmistakable destination effect that stays… |
| [#2720](../data/feedback.jsonl#L2720) | done | Tethered effect anchors. Attach persistent visual links to the relevant hand, item, or creature throughout a turn so the source… |
| [#2721](../data/feedback.jsonl#L2721) | done | Potion pour and drink. Make drinking and throwing visually distinct through grip and motion, while preserving the identity of… |
| [#2722](../data/feedback.jsonl#L2722) | done | Scroll use. Unroll parchment, lift its corners briefly with the effect, and end on the result without holding up the next input. |
| [#2723](../data/feedback.jsonl#L2723) | done | Food handling. Add a compact bite or unwrap action with a prop sized to the food, so eating is recognizable in busy rooms. |
| [#2724](../data/feedback.jsonl#L2724) | done | Key turning. Show the lock cylinder rotate and the key retract before the door animation starts. |
| [#2725](../data/feedback.jsonl#L2725) | done | Chest treasure reveal. Keep the lid and hands out of the loot's silhouette, then settle the contents into a readable display. |
| [#2726](../data/feedback.jsonl#L2726) | done | Alchemy vessel. Let liquid visibly change level as ingredients go in, then use one short reaction that takes on the resulting… |
| [#2727](../data/feedback.jsonl#L2727) | done | Revive body language. Have the helper kneel and offer an arm while the revived hero braces and rises. |
| [#2728](../data/feedback.jsonl#L2728) | done | Downed ally idle. Give incapacitated characters a small breathing or reaching motion so their state reads differently from a… |
| [#2729](../data/feedback.jsonl#L2729) | done | Co-op partner handoff. Align the giver's and receiver's hands for a short trade animation while both heroes remain on their own… |
| [#2730](../data/feedback.jsonl#L2730) | done | Combat-ready idle. Let heroes change their grip and stance around visible danger without constant looping weapon flourishes. |
| [#2731](../data/feedback.jsonl#L2731) | done | Sewer masonry construction. Give brick arches, sluice supports, and repairs different brick layouts so the built structures tell… |
| [#2732](../data/feedback.jsonl#L2732) | done | Prison ironwork. Use distinct bar spacing, hinge plates, and repair welds to give workshops and cellblocks recognizable… |
| [#2733](../data/feedback.jsonl#L2733) | done | Cave geology. Group crystals into veins that follow rock seams and give mined-out areas chipped faces and abandoned wedges. |
| [#2734](../data/feedback.jsonl#L2734) | done | Metropolis civic sculpture. Develop a shared set of carved symbols for municipal buildings, workshops, and the royal court. |
| [#2735](../data/feedback.jsonl#L2735) | done | Demon Halls construction. Use glassy obsidian fracture lines interrupted by older stone foundations to show how the region formed… |
| [#2736](../data/feedback.jsonl#L2736) | done | Ceiling clues from the floor. Add occasional broken roof ribs or pillar debris along room edges to suggest height without blocking… |
| [#2737](../data/feedback.jsonl#L2737) | done | Region boundary transitions. Blend the preceding region's building materials with the next region's first landing, such as rusted… |
| [#2738](../data/feedback.jsonl#L2738) | done | Directional wear. Put scuff marks along frequently traveled corridors and scrape arcs where heavy gates move. |
| [#2739](../data/feedback.jsonl#L2739) | done | Abandoned work surfaces. Dress benches with region-specific arrangements of tools and incomplete work that stay within the prop's… |
| [#2740](../data/feedback.jsonl#L2740) | done | Matching fragments. Use a recurring crest or recognizable broken form on related props so players can connect nearby pieces of… |
| [#2741](../data/feedback.jsonl#L2741) | done | Material-specific impact silhouettes. Use broad chips for stone, thin splinters for wood, and small angular fragments for crystal… |
| [#2742](../data/feedback.jsonl#L2742) | done | Status effect stacking. Put persistent indicators in predictable positions around an actor and reserve the feet for tile hazards,… |
| [#2743](../data/feedback.jsonl#L2743) | done | Ground effect depth. Keep hazard edges readable over slopes, rubble, and water using a continuous border that follows the ground. |
| [#2744](../data/feedback.jsonl#L2744) | done | Clear effects on invalidation. Fade out a canceled ability's aim marks as soon as its owner is interrupted, using a different… |
| [#2745](../data/feedback.jsonl#L2745) | done | Illustrated bestiary plates. Add front and side sketches for discovered creatures, calling out the anatomy that explains their… |
| [#2746](../data/feedback.jsonl#L2746) | done | Region map vignettes. Illustrate each region with a distinctive landmark at the edge of the run map, keeping it clear of routes and… |
| [#2747](../data/feedback.jsonl#L2747) | done | Class selection gestures. Give each class a short equipment-handling animation on selection that settles into a pose suitable for… |
| [#2748](../data/feedback.jsonl#L2748) | done | Item inventory illustrations. Use a consistent camera angle and scale guide so differences in weapon reach and form are… |
| [#2749](../data/feedback.jsonl#L2749) | done | Reduced-motion combat poses. Offer still key poses and brief outline changes in place of lunges or oscillating effects, while… |
| [#2750](../data/feedback.jsonl#L2750) | done | Fast-forward presentation. When actions resolve in quick succession, shorten recoveries while retaining one visible contact pose… |
