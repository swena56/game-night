# Torchworn changelog

Newest first. See docs/RELEASE.md for how versions are cut.

## Unreleased

## 2.3.0: choices and variety

Gold, guardians, endings and rooms that still ask something on a third run. **The design went by test players and has not been played by hand yet.**

The dungeons and rules changed (`GENERATION` 8, `RULESET` 11): a run code from an older version builds other floors, and says so. Saved runs from 2.2.0 open, and keep the floors they already had.

- **Prepare for the floor ahead** (TW-931). Merchants now offer real preparation for the next floor alongside their news: charting its dangers grants a protective ward and marks hidden traps on arrival, charting its prizes marks hidden doors and chests, and charting the way down marks the stair and tops up your lamp. Armorer and Alchemist offer it too, and excess floor and chest gold is trimmed so coin matters through the end of a run.
- **Guardians have a second answer** (TW-932). Sovereign Auric (Gilded Verdict, and shorter pauses between marked attacks), Vaelor (Cinder Ring, and full-strength blows), and the Ironclad Colossus (Aftershock) now follow up with marked attacks that punish standing still after the first dodge.
- **Endings follow from play** (TW-933). Flame, Dark and Rest deeds now share the same scale so a hero who keeps company with both light and dark earns The Tenth Watch rather than defaulting to The Lamps Relit.
- **The Runecaster** (TW-934). Starts with a Wand of Rune Bolts and a Potion of Healing, +8 bonus health, and a sturdier Rune Rod (3–12 damage, 5 charges).
- **Rooms seen lately come up less** (TW-935). Set rooms walked into on the last two solo runs wait behind the others on the next run, travelling inside the run code so shared seeds still build the same floors. Daily, weekly, seeded and party runs leave the list empty.

## 2.2.0: the dark and the room

The torch and the room as things to plan with. **The design went by test players and has not been played by hand yet.**

The dungeons and some rules changed (`GENERATION` 7, `RULESET` 10): a run code from an older version builds other floors, and says so. Saved runs from 2.1.0 open, and keep the floors they already had.

- **Guard posts.** From the second floor down, on floors without Sleepers, two or three foes may stand awake in an unlit room over some of the floor's loot. A bright torch is seen from eight tiles and starts a
  fight. With the torch out there is a way to the find and out again. Sleepers or a post are now on about six floors in ten, where it was under five.
- **Kegs and drops stand where they can be used.** A powder keg is often right beside a foe, and a foe right by an edge. Nothing was added to the floors.
- **A tip, once:** a shut door holds a beast.
- **The Sleepers' tip was wrong.** It said to put the torch out *or* sneak. An ordinary step wakes them as well, so it takes both.

## 2.1.0: smoother fights, and talents that lead somewhere

Some rules changed (`RULESET` 9); the dungeons did not (`GENERATION` 6). Saved runs open. A run code from 2.0 still builds the same floors, and says that some rules have changed since.
A page left open across the update has to be reloaded before it can join a party.

### Smoother
- **The page answers while the dungeon is being prepared.** On a first visit an older laptop stood still for about 15 seconds on High and 5 on Low, with no key or tap getting through. The longest pause is now under 4 and about 2.
  On Low the first picture itself comes a second or two later. Whoever is through the title before it sees "Lighting the dungeon…", and no turn passes meanwhile.
- **Fights cost about a seventh less for each picture on Low.** The numbers over heads and the health bars were laid out and painted anew every time.
- **On Low, health bars step instead of gliding.** What was just lost still shows for a moment.
- **Small damage numbers keep one look.** For the instant they pop up they wore the style of the big ones.

### Rules, talents and expeditions
- A Vanguard with Wallbreaker builds Rage as a Bloodrager or Combo as a Pit Fighter when a kick slams and staggers a foe.
- Talent cards show what they open. Pin an eligible follow-up from the character sheet to see it in your next ordinary draft.
- A Nightblade who advances both Gloomwalker and Knifework can learn Decoy Throw and use a thrown knife to distract a foe.
- Take the Sleepers’ prize without disturbing them to earn some of the encounter’s XP. Fighting those same sleepers later pays the remainder.
- Five-floor expeditions offer a choice on the final floor. Your next Brace can leave a flare or spend oil for extra shielding. A Lampbearer triggers it by casting Shield of Light on themselves.

## 2.0.1: into the party, and through the door

Fixes only. No rule, number or dungeon changed (`RULESET` 8, `GENERATION` 6). A run saved by 2.0.0 opens in 2.0.1, and the other way round.

- **A slow phone or laptop could be locked out of its own seat in a party** (REL-26), above all on its first visit. When it took more than 8 seconds to read the server's answer, the player saw the party, but every key said
  "Reconnecting to the party", and a reload played alone. A late answer counts now, and a lost one costs nobody their hero.
- **Tap a locked door from anywhere** (REL-25). With its key in the pack, or the party's, the hero walks up and opens it. Before, a tap only said "Can't find a way there."
- **Without a key a locked door says what it wants**, in a party in the same words as alone: "This door is locked. Find an Iron Key on this floor."
- **A Petition Seal is not spent by a tap from afar.** The hero walks up, and the game says that the seal will break if you go on.

## 2.0.0: finished, under its own names

Torchworn is finished for the owner and friends. No rule, number or dungeon changed since 1.11.1 (`RULESET` 8, `GENERATION` 6), and saved runs open.

### Names
- **What still had a name from Shattered Pixel Dungeon has one of its own.** Everything does what it did.

| Before | Now |
|---|---|
| Scroll of Upgrade | Scroll of Tempering |
| Scroll of Magic Mapping | Scroll of Wayfinding |
| Scroll of Lullaby | Scroll of Slumber |
| Scroll of Remove Curse | Scroll of Absolution |
| Ring of Wealth | Ring of Plenty |
| Ring of Sharpshooting | Ring of True Flight |
| Ring of Energy | Ring of Channeling |
| Wand of Magic Missile | Wand of Rune Bolts |
| Stone of Blink | Stone of Leaping |
| Stone of Blast | Stone of Bursting |
| Runic Blade | Glyph Blade |
| Shadow Step, the talent | Soft Tread |
| Shadow Step, Vex's move | Gloamwalk |
| Caustic Ooze | Clinging Acid |

- A run saved before this shows the new names when you open it, and so does a party's: in the pack, and on every reward, offer and hidden find. Lines already in the log stay as they were written.

### Look and screens
- **With reduced motion a blow now shows as one still pose.** Before, only a number told you that somebody had struck (#2749). Nothing travels, spins or jumps.
- **New run:** the bottom of the "Start run" row was cut off on every screen.
- **A phone on its side:** a guardian's bar lay over your sanity and the map button. It hangs below them now.
- **After a run:** the four numbers stand under their labels, and a closed section has no empty space in it.
- **Two altars side by side:** the button always offered the same one, even with your feet on the other. It offers the one you stand on, or else the nearest.
- **Sanctuary Spring** promised 40% of your health. It has long given all of it, with food, torch and sanity; the window says so now.
- The Pale Flame and the Mirror of Unmaking no longer take a "yes" they are going to refuse: the button says what is missing.
- The door button says "Open a Crack" where it said "Ajar", and the notices about graphics are in plain words.

### Pace
- When a screen itself slowed down, as with a battery saver, the game could draw 15 pictures a second where 30 were possible, for up to five minutes.

## 1.11.1: a hero you can tell apart

### Look
- **Your hero shows through the armour.** From about floor 8 on all six looked the same: armour hid the hat, the hood and the colour. Now everybody keeps something of their own over any helmet: the
  Vanguard's crest, the Runecaster's pointed hat, the hoods of the Nightblade and the Thornstalker, the Duelist's feather, the Lampbearer's halo.
- Over mail and plate each hero wears a collar and a tabard in their own colour. Robes, hoods and hats keep that colour too, and no longer turn to the colour of metal.
- The Duelist's hat band no longer runs across the lamp of a pit helmet or a lamplighter's cap, and the Lampbearer's stole lies over the tabard in the heaviest armour too.

## 1.11.0: a steadier picture on phone and laptop

Nothing looks or plays differently on purpose. No rule and no dungeon changed (`RULESET` 8, `GENERATION` 6), and saved runs open.

### Smoother
- **An even pace.** A phone with a 90 Hz screen showed some pictures for one beat, some for two or three. When the full rate is missed too often, the game now draws every second beat (45 a second at 90 Hz,
  30 at 60 Hz) and tries the full rate again later. **Settings, Display, "Frame rate": "As fast as possible"** brings the old way back.
- **Less to draw.** Heroes, creatures, stairs and things on the floor are drawn in far fewer pieces, and all wall torches of a floor together. About a fifth fewer draws on a calm floor, a third fewer in a
  fight with six foes.
- **A step below Low for computers.** If Low is still too slow, Automatic draws the dungeon at three quarters of its size. Text and buttons stay sharp.

### Under the hood
- Losing the small item pictures in the backpack no longer leaves an error behind.
- The speed figures a page reports on the local network no longer count the slow pace of a scene at rest as stutter, and cover all of the time instead of one second in fifteen.

## 1.10.0: early fights that count, and a fair way into the prison

### Fights
- **Floors 2 to 4 cost something now.** Most early foes died before they struck once, and armour could stop a whole blow of whoever did. From floor 2 to 10 armour turns only part of an ordinary
  foe's blow, and foes on floors 3 and 4 are sturdier. Floor 1 is as it was. Elites, mimics and guardians are no stronger than before.
- **Fewer packs of the same.** On floors 1 and 2 other kinds of foe join in: something frenzied with a pack, a guard or a chanter beside a fighter. A foe left over joins somebody instead of standing alone.
- **The prison no longer hits like a wall.** Two creatures dealt nearly all the damage on floors 6 to 8, the Gaol Bulwark and the Chain Warden, often side by side. There is at most one of them in a group
  before floor 8, and they reach their full strength by floor 10 instead of at once. The others there do more of the work.
- A side area on the first floors is as hard as the floor it leaves, and not a floor or two harder.

### Vaults and parties
- **A sealed treasury opens in a party.** The Crystal Key did nothing in co-op, so that room could never be entered. Anybody's key will do.
- **In a party, an offering or a level-up choice is no longer lost** when the others start a fight, or a round ends, while you are choosing. The game answered "The situation changed" and nothing happened.
- Tap the gate with the key in your bag: you walk up and open it. A tap used to repeat where to find the key.
- The gate of a vault stays a gate when it opens: the bars go up. It used to turn into a wooden door (#2804).

### Bag
- A pouch holds 12 seeds of a kind instead of 6 (#2805).

Dungeons from older run codes are built differently now (`GENERATION` 6, `RULESET` 8). Saved runs still open.

## 1.9.1: sharper on a phone, and it asks how the run was

### On a phone
- **A sharper picture when there is room.** A phone always drew one pixel a point, on every setting, and Automatic graphics hardly ever left Low. It now goes up in smaller steps: first the
  same picture drawn finer, then Medium. It climbs at a steady 46 frames a second instead of 56, and gives way under 34. **Settings, Graphics: "Sharper picture when there is room"** turns it off.
- If the phone takes the 3D view away, Automatic remembers at which step, also after a reload, and stays below it until the next version.
- Whoever sets the pixel ratio by hand gets up to 1.5 on a phone. The setting was there and did nothing.

### On screen
- **The ring round your hero's head is gone.** It showed for any condition, good ones too. Harmful ones keep their small marks, and all of them are at the top as before. The same goes for others
  in your party. Foes keep the ring, for harmful conditions only.

### After a run
- **Three quick questions on the summary:** how the fights were, whether it dragged, and a line of your own. Nothing is sent until you press Send, and you see everything that goes with it. Skip, or turn it
  off under Settings, Gameplay. Your play notes can be sent from there too.

## 1.9.0: smoother, and fairer to a party

### The Thornstalker
- **The view no longer breaks.** From 1.6.1 to 1.8.2 the picture failed and restarted for anyone playing a Thornstalker, or with one in the party: the bowstring had
  been baked into one piece and could not be drawn. The string bends again. Every hero is now tried on the real page before a release.

### Smoother
- **Fewer long pauses while playing.** When Automatic graphics changed the level, the page could stand still while everything was prepared again. It is now
  prepared beforehand, a little at a time, and the level changes once it is ready, so the change comes a few seconds later than it used to.
- The arc of a swing was prepared afresh for every blow. It is made once now.
- After many new floors, an autosave holds the page about half as long: the floors are put away one after another.
- Left alone for 45 seconds, the game draws half as often, to spare a phone's battery. Any touch or key brings the full speed back at once.

### In a party
- **Runes and Awakening Sparks work.** A party could buy and find them, and using one did nothing. Setting a rune takes your turn, like all handling of gear in a party.
- **A torn page is read when you pick it up,** and goes into everyone's journal. It used to take a slot in one person's bag for good, where it could be neither read
  nor sold. A page stuck in a bag comes out by itself when the party plays on. Three pages of a region make everyone there a little hardier, as they do alone.

### On screen
- On a phone, the open map lies above the hints instead of under them (#2803).
- On a phone, the buttons of a hint are 40 px high. They were 32.

## 1.8.2: player reports, keys, mouse and party

Two versions called 1.8.1 were made side by side. Neither was released; this is both.

### From players' reports
- **A sealed room lets you out again.** Turn the champion inside to your side and it yields: the seal breaks and the promised prize appears. The
  room used to wait for a death that never came, and shut you in for good. A run already caught in one opens on its next turn (#2802).
- A foe on your side leaves what it carried when it fades, a vault's key among it, and counts for whoever asked you to be rid of it.
- **Tap an altar to use it,** from beside it or from across the room, on its stone or on its gem. A tap only walked you onto it (#2800). A
  stranger with something to say answers a tap from afar as well.
- **A kick looks like one.** The leg goes out, and the foe flies a tile, lands and gets up before it does anything else. It had often walked back
  within the same turn, so nothing seemed to happen (#2799). Kegs and rivals too; with reduced motion there is no flight, only the landing.
- The alchemy pot shows a picture of everything that goes in and comes out, and marks what you hold (#2801).
- Things set against a wall stand square to it, and the crew on the painted panel can be seen: six of them, sharing one lamp (#2797).
- In a phone's Menu the five view buttons can all be seen: four of them lay out of sight to the right. They come first now, and the menu
  stays open while you turn. A tap on the floor puts it away.
- The interface size buttons were put right in 1.5.1 (#2798).

### Playing by thumb, by key and with friends
- **On a phone, a button beside the log turns the view** a quarter round, for a tile hidden behind a wall. It was only in the Menu.
- The note of a new journal page no longer lies over an open window, where it took taps meant for the bag's tabs. It waits, and shows when the window is closed.
- On a touch screen, the merchant's buttons and the boxes for picking what to sell are 44 px high. They were 40.
- **The browser keeps its own shortcuts.** Ctrl+R used to make the hero rest and Ctrl+F made them search; now they reload and find.
- After turning the view with the right mouse button and letting go over a button or outside the window, the view went on turning with the mouse. It stops.
- Pressing a button, then changing your mind and letting go over the dungeon, no longer walks the hero there.
- Shift+X with no gear set saved says so at once, and holding it no longer swaps back and forth. In a party it says that sets are for a run on your own.
- **In a party, the bounty for reaching the stairs in time gives time for everybody.** Every player's step counts as a turn, so four people had a quarter of the time.
- In a party, resting stops as soon as you do something else.
- Setting a key of your own waits for a key: Shift or Ctrl on the way to it used to be taken at once.
- The edge of the log no longer stays red after a hit when you act quickly, and a banner is no longer taken away early by the one before it.

## 1.8.0: together, and for everyone

### With friends
- **An evening, not a month:** a room of two people or more now gets five floors, down to the first guardian and out again with the prize. Alone it is still all 25. Pick a length under the room's options to decide for yourself.
- **Aids in a party:** Thick Skin, Long Wick and Calm Mind work in co-op. Each player picks their own, on the first floor or when they join later, and nobody else is told.
- The end of a party run says how long you played, how much of it you spent waiting for one another, and mostly for what.
- An action given in the moment you reconnect is carried out. It used to be lost.

### Easier to read, easier to play
- Before your first run the title offers text size, colours, the aids and speech in one place. Begin the run to skip it. It stays under Settings, Accessibility.
- **Speak every turn** (Settings, Accessibility) tells a screen reader what each turn did: where you stand, your health, who hunts you and from which side, and what lies near. Most blows used to go unsaid.
- A screen reader now passes single letters on to the game, and reads the same line twice when it happens twice.

### The whole game by keyboard
- **Diagonal steps without a number pad:** Home, Page Up, End and Page Down.
- Enter leaves a hazard when its button shows.
- In the bag, the item that lights up is the one Enter uses. After moving with the arrows it could be another. W, A, S and D move there too.
- Escape puts a level's choice off until later, as its button does. It used to open the pause menu. Choosing with 1 to 3 no longer uses a quick slot as well.
- Sliders, lists and text fields in a window keep their own arrow keys.
- The Ember Psalter shields you when you press Enter without moving its marker, and the banner says so. The marker had to be moved off and back.

### Faults
- **An honest daily or weekly run could be refused by its board.** Finding all three lore pages of a region gave 2 health here and none when the server played the run again. Such runs now count the pages found on that run, the same for everybody.
- A shared run code plays the same whatever your journal holds.
- On a phone, the quick slots, the hero's portrait and the buttons in windows are 44 px high. They were 40 and 42.

## 1.7.0: easier to read, easier to learn

### Fights
- **The whole room:** press M, or its button, and the view draws back to the whole room and everyone in sight. Press it again, or take the camera yourself, to go back to your own zoom.
- **Where to kick from:** point at a foe that stands beside a drop, lava or a trap: the tile to stand on lights up with boot prints, and an arrow runs from there to where the kick sends it. On a touch screen the mark comes by itself for the nearest foe.
- **A blow meant for you:** when you stand on a tile that is about to be hit, the whole tile fills with red and the foe's `!!` shows over your own head too. Your hero used to stand in front of the mark.
- A foe's badge sits above its health bar. It used to cover the left end, where the last of a dying foe's health shows.
- The badge for a blow is a pair of crossed swords and the one for a shot is a drawn bow. A plain cross and a plain arrow could mean anything.

### The first hour
- Tips come in a set order: your torch first, then hunger, the mind and noise as each begins to matter, and things to use after that.
- One thing at a time. Only danger, and a meter that has begun to matter, can follow straight after another tip.
- New tips for the torch and for the mind. The tips about potions and shrines wait for floor 2, and those about alchemy and bounties for floor 3.

### Look and sound
- **Each region has music of its own:** drops of water in a cistern, a hammer and a low work song, quick glass bells, a court waltz, a dark choir over a heartbeat. All five used to share one tone, pace and rhythm.
- The Quiet Blade and The Cracked Crown, the themes of Vex and Auric, are new: quick stabs on low strings, and a slow, heavy march of brass.
- The hint of a guardian's theme comes in a bar of its own, at the theme's own pace, about once in 50 seconds. It used to be mixed into the region's tune.
- Four creatures are rebuilt again: the Cistern Jelly is clear, with its last meal inside; the Cutpurse Shade is a lean, hooded shadow with two knives; the Gilded Husk is a dead lord in split golden armour; the Cinder Herald has a lantern for a head and holds its horn.

### Story
- That the Crown can be put back, and not only carried up, is hinted at from the Gaol on. No text is longer for it.

## 1.6.1: small faults

### Faults
- An action that is refused, or that costs no turn, says so at once. In the last build of 1.6.0 its line could take seconds to show, or never came.
- A tip no longer takes the keyboard: the arrow keys move only your hero while one is up. Esc still closes it.
- With a full gear bag, a Scroll of Upgrade or Identify on the floor can be read where it lies: pick what to read it on.
- While you choose what to upgrade, things keep their rarity colour inside the gold frame.
- A page left open while the game was updated keeps working. If a file is missing after all, it offers a reload and says what was saved; it used to crash.
- The window for a full gear bag takes keyboard focus when it opens for the first time.
- A foe killed by the same gas or fire as you no longer gives you a level, or health, after your death.

### How foes fall
- A foe falls away from your blow and comes to rest on the floor. Long, low ones used to end up standing on their tails.
- Beasts roll onto a side or their back, skeletons and Gilded Husks come apart, machines keel over sideways, and the Colossus sags on its tracks.
- Rings, bars and markers leave with the foe. They used to tip over with the body and hang in the air.
- The Skeleton's head moves with its blow.

### Speed
- Turning the camera works out only which walls stand in the way. It used to redo the light and scenery of the whole floor on every frame of the turn.
- Floating combat numbers no longer redraw the whole interface on every frame.
- Moving the mouse within one tile, and the dots of a planned path, cost much less.
- An ordinary step no longer searches every visited floor for new discoveries.
- Most stairs take between a half and a quarter of the time. The game prepares the next floor while you stand near them, and shows the floor first and its scenery a moment later.
- A blow in a crowded fight holds the picture up for less time, and foes, props and marks on the floor take fewer drawing steps.
- The backpack and a merchant's window open first, and pictures of items fill in after.
- An autosave late in a run copies the floor you are on in about a third of the time.
- Behind a window that fills the screen, the dungeon is drawn once and then left alone.
- Shaders are prepared in quiet moments, so a fight no longer stops the picture to build them. A new region still builds a few.
- The download is about a fifth smaller over a secure connection, and the server no longer compresses the game again for each visit.

## 1.6.0: look and sound

### Creatures
- Twelve creatures are rebuilt so you know each by its outline alone, at play size and in torchlight: Cavern Shrieker, Gilded Husk, Brass Acolyte, Skeleton, Loot Gremlin, Cutpurse Shade, Cistern Jelly, Bone Necromancer, Spark Weaver, Hex Scribe, Cinder Herald and Cultist Acolyte.
- The casters no longer share one robe: a tall mask and feathers, a huge hat and quill, a burning cage for a head, raised arms with an orb, a horned skull.
- All twelve are lighter to draw than before.

### Music
- Each guardian has a theme of its own in its fight, and it gains a voice at every stage: the Mire Sovereign, Vex, the Ironclad Colossus, Auric and Vaelor.
- On the two floors above a guardian, a few notes of its theme come through the region's tune.
- With the torch out, the theme's tune falls silent like the region's. Its later stages can still be heard.
- With captions on, the line for a waking guardian says what its theme sounds like.

## 1.5.1: kicks you can aim, and small faults

### Kicks and powder kegs
- Pick which foe to kick in a party or a match, including visible rivals. Arrows show the landing, and the log tells you when a slam staggers a foe or breaks an attack.
- Aiming a missile highlights powder kegs and shows the blast across visible chains. **Hit keg** warns you before a shot would catch a teammate.

### Faults
- A lamp filled at a merchant's, or oil from a preparation on the stairs, lights the room at once. It used to wait for your next step.
- What a campfire trader or a rescued explorer gives you is yours alone: using it no longer changed their record of it.
- **Interface size** in Settings changes the panels, buttons and notices over the dungeon again, not only windows.
- A kicked keg tips over and rolls to where it stops, and the blast waits until it gets there. It used to jump there at once.
- The oil and food buttons are taller on a phone.
- Run codes and boards from 1.5.0 are marked as from another version.

### Music
- The fight music follows what is in front of you: calm with sleepers and friends, rising for ordinary foes, then elites, and at full strength only
  for a guardian. It used to play at full strength for anything in view.
- With the torch out, the region's tune falls silent and only its low drone is left.

## 1.5.0 (27 December 2026): what you wear, and room to carry it

A full pack got in the way on a third of all steps, finds were too alike, and the backpack was hard to use.

### Nine slots
- Weapon, armor, **helmet, gloves, boots**, two rings and two **trinkets**. Trinkets work when worn, no longer from anywhere in the pack.
- 30 new things: 8 helmets, 8 gloves, 8 boots, and six trinkets for ways of playing that had none. Each does one thing you can read.
  You see what you wear on your hero.
- 14 near-duplicates are gone. One in a saved run becomes the thing it resembled, and its recipe makes that.

### A gear bag and pouches
- The bag holds gear and wands: 16 slots, up to 28. Potions, scrolls, food, throwing things and curios have pouches of their own, with
  a limit for each kind. A Pack Strap makes both larger.
- A pouch takes what fits and leaves the rest where it lay.

### The backpack
- Your hero with everything worn, the bag, the pouches and the details on one screen. A phone shows gear or supplies.
- Search, sorting, sets and pickup rules are behind one Options button. Salvage asks only when the thing might be missed.
- **A good find shows itself:** a card for Rare and better with Wear, Keep and Salvage. It takes no turn, and Settings can turn it off.

### Finds
- The same few relics, rings and wands no longer come up again and again. Elites leave more kinds of thing, unlit rooms hide supplies, and
  plain weapons and armor turn up as coin.

### Older runs
- Saved runs load and lose nothing, even with more than the bag holds. Run codes and boards from before 1.5.0 are marked as from another version.
- Matches between players keep the three slots they were tuned for.

## Unreleased: fights that ask something

Fights were too often against one foe, from a distance, with an answer that never changed. This round adds no foes and no regions to
the main descent. It changes who stands where, and gives reasons to come close.

### Foes in company
- Most foes belong to a group of two to four that sleeps, walks and wakes together: a guard before a caster, a pack, a brute and its
  mender. A group on the move has a leader and waits for its stragglers.
- They gather near something that can be turned on them: a keg, oil, water, a drop, a door. **A button hits the keg** when foes stand by it
  and you don't.
- Burning gas and oil now take about half an ordinary foe's health at any depth. They are no worse for you than before.

### Up close
- **A weapon art has its Moment.** It does 115% at any time and 180% in the right one, and the button says when that is: a sword with two foes in
  the sweep, a spear on something coming or winding up, an axe on a shell, a shield or a guard at its post, a dagger on the unaware or
  flanked, a mace on the staggered or cornered.
- A blow on an opening gives back half an art.
- In a match between players an art has no Moment and keeps one flat strength. With Moments the Nightblade won 18% of its bot duels; now it's
  about 40% again, as before.
- Anyone can **brace** against a marked blow, and the button says what it saves.

### Guardians
- From the second stage, or the third for the last two, a guardian lands two of its attacks together and still fights on the turn it
  marks them. There is always a tile clear of both, and nobody is struck twice.

### Floors
- Floors 1 to 3 each teach one thing. **Settings, Gameplay, "I know the genre"** leaves the lessons out.
- Nearly every floor without a guardian has one thing at its heart, and you hear of it near the stairs.

### Merchants
- A travelling merchant's goods are always on their own side of the walls. About one such shop in fifty laid some in the next room, now
  and then behind a sealed door.

### Level 18
- A third keystone, a choice of two made for your hero.

### The Endless Depths
- Any win of a full descent can go on below floor 25, whatever the ending. After the first one, a new run can start on floor 26.
- The five regions come round again with a guardian's echo every fifth floor, contracts to take on and caches of three to choose from.
- Foes grow slowly and evenly there, and the leg below pays its own embers.
- Parties can go on too.
- Climbing back up with the Crown, you are hunted. A pursuer beaten or a flame relit buys some quiet.

## 1.4.1 (unreleased): the same dungeon for a party

### Fixed in co-op
- Thrown knives, spears, stones and the rest lie where they land and can be picked up again. They were gone after one throw.
- Oil flasks, the Stones of Blink, Blast and Aggression and the Potion of Purification do what they say when thrown. They were
  used up for nothing.
- A bola holds, caltrops cut and cripple, and a heavy stone or fishing spear knocks its target back.
- Wind, blackout floors, puff-shrooms, glowing plants and crystals, mirrors that turn a beam, lamps lit by a passing fire bolt,
  embers behind a bright torch, and the panic when a pack loses its leader: a party now meets them all.

In arena matches a throw stays spent, as before. Races are played by the co-op rules, so they get all of this.
Companions leave a lamp dark where the wind would only put it out again, unless they need its oil.
Companions step round a Gaol Bulwark's tower shield instead of standing in front of it and striking the shield.

## 1.4.0 (unreleased): one dungeon

Seven rounds of work that had only ever been played apart, brought together, and one idea put back in the middle of it: the light.

### Smoother
- The first stairs of a session no longer freeze the game for seconds. A floor change threw away the light kept for spells, and one
  light fewer made the graphics card rebuild nearly every shader. Spells also light up the room again after the first floor.
- Less work per frame and per step: rings and markers are drawn once instead of twice, and scenery is only sent to the graphics
  card when it changes.

### The backpack
- **Tidy up** picks out the junk and shows it; one more tap salvages the lot. Protected, favourite and promising things are never picked.
- **Select**, or hold an item down, to pick several and salvage, sell, protect or mark them together. The bar says what they bring,
  what a merchant would pay and how many slots they free, and asks first when something in it might be missed.
- New finds, upgrades and junk have their own buttons over the pack, and the pack is laid out on shelves by type.
- Once there is room, what lies under you can be taken from the bag, one thing or all of it. That also takes back a drop.
- After a drop or a salvage the bag returns to the list, on the next item along, instead of opening one you didn't ask for.
- The whole bag works from the keyboard. The keys are listed under it, and the key that opens it closes it.

### The light is a choice
- **The Sleepers.** On just under half of all floors, from the second down, there is an unlit room where some of the floor's own foes
  lie asleep round some of its own loot. A bright torch in the doorway wakes them. Put it out, or creep, keep two tiles off, and you
  can take what they lie round and go: there is always a way in that keeps that distance. Below the tenth floor there is oil in it too.
- The status strip says how far off foes can see you, and it changes as you turn the flame down. Tap it for what each flame would do.
- A foe's card says when the ground beside it would finish the job: where to stand, and what a kick would send it into.
- Once a run, somewhere on floors 4 to 7, The Hollow is seen past the edge of your light. It does nothing.

### Five regions (docs/biomes.md)
- Each region has two layouts of its own: canals and basins, cell blocks and rotundas, caverns and mine galleries, avenues
  and courts, roads over lava and over nothing. Floor 1 stays as it was.
- Each region has one mechanic of its own: running water, drop gates, waking crystal, watching statues, breathing stone.
- Ten hand-made rooms where people lived, held out or stopped.
- Deeper floors now and then do something by themselves. It is always real and never harmful.
- Stone near the stairs between two regions takes on the colour of the other one.

### A dungeon that reacts (docs/reactive-dungeon.md)
- Frost turns water to ice for a while: no charge runs through it, footing on it is poor, and a kicked foe slides until
  something stops it. Fire melts it into steam.
- A door you shut is latched. Beasts have to batter it down, hands lift it, brutes and golems walk through it.
- Foes with any sense step out of fire and gas, wait for a way to clear, and don't run into lava. The mindless still do not care.
- Foes who carry fire will light the oil, grass or gas you stand in, a turn after they mark it.
- A few light-shy foes put out the lamps near you unless your torch burns Bright. Some, running, slam doors behind them.
- Gas seeps, and five rooms where these things meet: a flooded hall, a powder store, an overgrown den, a dead sanctuary and
  a choked cellar. At most one on a floor, with foes the floor already had.
- The tile tooltip says what is burning, leaking or frozen there and for how many turns; a foe's card says what doors and
  fire are to it.
- Explosions take doors off their hinges, and a mace or greataxe breaks a barricade.

### Foes, guardians and bargains (docs/enemy-minds.md, risk-and-reward.md, boss-encounters.md)
- Foes have temperaments. Packs wait outside a passage, guards stand in front of casters, menders hang back, berserkers
  roar at half health, and the last of a company may lose heart. The bestiary says how to beat each.
- The Lender offers power that stays until it comes back for it. The Thirsty Lamp trades blood, oil or steel. The Cage
  holds a champion and what it was guarding.
- Merchants hear about what you took, and what you gave.
- Guardians remember. What you did on the way down can help or cost you in their halls, and each says so as it wakes. One of
  them can be relieved without being beaten. The last answers to what you have become.
- Each guardian's hall has three layouts, and a guardian now rises as you come in. It takes no turn.
- Run codes: copy one line, and anybody can paste it into New run and play the same dungeon with the same start. Codes, records
  and bookmarks note the version they were made on, and say so when it has changed.
- Three omens: Cold Lamps, Every Blade a Bargain, Word Went Down.
- Weekly expeditions have a theme, from the first week of 2027.
- After falling to a guardian, the summary offers a practice fight against it.
- A setting to stop meeting traces of your own earlier heroes.

### Playing together
- In a party, a kick off a ledge is a fall and a kick into a basin sticks, as in a solo run. The kick button already said so.
- A foe shut behind a vault gate no longer holds the whole party in turn-by-turn combat for ever.
- Companions close up round the stairs instead of blocking the way to them, step off stairs nobody is taking, go round a
  corner they can't reach past, and stop standing guard over a foe nobody can get to.

### Secrets and meetings (docs/secrets-and-meetings.md)
- Some walls are odd. They hide a small room or a short way through, and each kind answers to something the dungeon
  already does: fire, frost, lightning, steam, darkness or noise. Most can be forced by hand, for less.
- Seven meetings with more than one answer. The window says what each costs, what it gives and what can't be known.
- Some of what you do is remembered, and somebody comes back about it a few floors later.
- Twenty-one journal entries and one more question: who shut the hidden doors?

### Gear and builds (docs/builds.md, echoes-of-the-depths.md)
- Gear for more ways of playing: fire, frost, storm, venom and curses are now kinds of their own, with 30 new properties. A foe
  that dies burning can pass the fire on or leave a light, a blocked blow can charge your next one, frost freezes the water it
  lands in, and seeds and potions can arm a weapon.
- Lightning from gear runs twice as far through a flooded room.
- Rare and better gear can be cursed. It says so, and carries a pact and an extra level. Cursed rings carry pacts too.
- The armorer can work a property of your choosing into Common or Uncommon gear, once a piece.
- Item details say what a piece works with, what it clashes with and what it still needs. Comparing says what you gain and give up.
  The backpack has a "Fits my gear" filter.
- You choose which wand gathers charge: tap Attune on it in the backpack, whenever no waking foe is in sight. It takes no turn,
  and until you choose it is still your best one (#2795).
- The backpack can salvage what lies under you without picking it up, as the "Backpack full" window already could (#2796).
- **Echoes of the Depths**: 52 new items, 199 in all. Axes, spears and daggers for every region, and armor, rings, wands,
  draughts, scrolls, throwables, torch oils, seeds and three charged artifacts. Each asks something of where you stand: in water,
  against a wall, in the dark, behind a shield, beside a crowd, or facing a foe that is winding up. They take the place of other
  finds, so there is no more loot than before.
- Merchants keep pieces of their own that nobody else has. The arcanist can draw a rune back out of a weapon or armor, and the
  armorer can recast a plain piece in a regional pattern.
- Seven recipes for the alchemy pot.
- The journal has an Items page: every item, where to look for it and, once you have held one, what it does.

### Runs
- Each run draws a cast: about a quarter of every region's creatures stay away, and so do the set pieces built round them.
  The seed decides, so a shared or daily seed is the same for everyone. Side branches and matches keep the full list.
- Aids for a gentler solo run, chosen before it starts and fixed for all of it: Thick Skin (everything hurts a quarter less),
  Long Wick (the torch burns a third slower) and Calm Mind (the dark costs half the sanity). A run with an aid counts like any
  other, but opens no Ascension level and goes on no board.
- When your pack is full, the window can salvage the find where it lies, without swapping anything. It asks once more first.
- In co-op, aiming fire, gas or a powder keg where a teammate stands says who would be caught. Tap again to do it anyway.
  They have always been hurt by it; nothing said so.
- A new run avoids the hall layouts and boons of your last three.

### Changed
- A Sanctuary Spring fills everything: health, shield, food, oil and sanity. It gave back 40% of your health. Matches keep that.
- Talent paths: finishing one closes the last tier of the other two. A hero saved with two finished keeps both.
- Two items that repeated others are gone. A Stone of Enchantment is now the scroll, and a Delver's Pie is a ration, which costs
  less and fills more. Saved runs keep theirs as the new item.
- A Gilded Chaplain can mend five times, and the log says when its light is spent. Two of them could keep an armoured foe standing
  for ever.

### Fixed
- Every floor's light can be walked back to again: the Sleepers' room no longer leaves a stretch without a lamp.
- A crate or a pillar no longer blocks the only dry way to the stairs, or shuts the perilous stairs in a corner.
- A sealed way is never entered from inside solid rock.
- A resumed run could send a patrolling foe a different way round than the run it was saved from.
- A treasury gate could be hung in front of a wall inscription.
- Foes queueing in a corridor no longer shuffle about at random.
- Replaying a run from the archive or summary dropped its omens, origin or length.
- Seed cards could be copied but not pasted anywhere.
- In co-op, coloured torch oils never ran out (Lumen) or did nothing at all, and Vigil Candles burned for ever. They now work and
  end as they do alone.
- Quick throw no longer picks something that would set you alight.
- Late in a long run, saving held the game for about a quarter of the time while you walked. It now takes a fraction of that:
  saves are spaced by what they cost, and once copying takes longer than a frame the spare copy is renewed on
  every new floor and otherwise every 40 turns.
- Foes no longer forget their patrol, their patience or their cry for help when a run is closed and opened again.
- Closing and opening a run could change how a later upgrade counted on a quest or challenge reward.
- A wounded explorer could stand in the only way to the stairs, when a crate or pillar closed the other way round.
- A page left open across an update is told to reload before it joins a party, instead of misreading it.

### Licence
- Torchworn is free software under the GNU General Public License, version 3. Settings has the licence, the source code and fuller
  credit to Shattered Pixel Dungeon.

### For developers
- Runs can be saved and reopened while a recording is replayed, failures cut down to a few commands, revisions compared, memory
  watched, and 28 fixed scenes compared by picture. `npm run check:release` asks whether a version may go out.
- COOP_ORIGINS limits which pages may talk to the co-op server.

## 1.3.1 (unreleased)

### Changed
- The Vanguard's Aegis Sigil grows with every level and knits back by a share of itself. While it holds, your blows land 25%
  harder.
- The Lampbearer's blows carry light while the torch burns Bright, more at higher levels.
- Choosing a relic, an edge or a path: full-width cards you can read, side by side where there is room, with a tick on the one
  you picked. They were squeezed into narrow columns.

### Fixed
- The backup kept beside a saved run could be a copy of the save itself: leaving the page saves twice, and the second pushed
  the first into the backup's place. It now stays a turn behind.
- A Chain Warden could hook you through the gate of a locked vault, and without its key you could not get out. Your own
  Gaolbreaker Chains could do the same. Chains now stop at anything solid, and
  no longer slip between a wall and a hidden door or gate that meet at a corner.

## 1.3.0 (unreleased)

The descent bites. Measurements, and what they can't show, are in docs/descent-1.3.md.

### Added
- Guardians answer a hero who keeps their distance: each has an attack that reaches across its arena. A third hit in a row by
  the same means (wands, throws or shots) is read, and does half as much until you strike by hand, change means or break
  one of its attacks. A mark on the guardian says so.
- From its later stages a guardian marks an attack and still fights that turn, chains attacks at the end, and is open for
  less time after a miss. The Mire Sovereign, where marks are learned, only does so at the end.
- The Ember Stinger's heavy spine and the Brass Acolyte's palm strike are marked a turn ahead.
- A throw or a bolt aimed at a powder keg sets it off.
- Merchants who know wands refill them, for gold.
- Each difficulty says what it changes.

### Changed
- Resting mends up to three quarters of your health (three fifths on Hard); the health gauge marks the line. The first two
  floors mend fully. Firelight, food, draughts, springs and camps go above it, a fire up to a set amount a floor.
- Only a hero's best wands gather charge by themselves: four for the Mage, three for the Cleric, one for the rest. Others keep
  the charges they have and can be refilled.
- Hard is less about health: foes have a tenth more, not a quarter. Guardians read you sooner and press from the start, and a
  second draught soon after the first does half as much.
- Creatures of the last region arrive earlier, a few at a time, instead of all on floor 21, and deep foes grow in smaller steps.
- Some middle floors give a vigil candle in place of an oil flask.
- Below the first region a carried torch steadies your mind only so far, less the deeper you are; the sanity gauge marks the
  line. Fires, candles and draughts do the rest. Hex Scribes, Veil Sirens, the Oculus of Ruin and necromancers fray it when
  they hurt you.
- Mending at a merchant costs more on deeper floors.
- Guardians no longer flee in terror; it weakens them instead.

### Fixed
- A foe killed twice in one moment paid its experience and loot twice.
- Two Clockwork Repairers could keep each other alive for ever. Each now has parts for five repairs.
- A guardian that marked an attack without giving up its turn could lose the attack.

## 1.2.0 (unreleased)

Clearer, kinder, and safe to put down.

### Added
- Explore keeps going until there is a reason to stop, and says what it is: a foe and where, damage, a torch or health
  running low, the first sight of a chest, shrine, merchant, station, sealed door or the stairs, something your pack has no
  room for. It points at each thing once. Any tap or key stops it, and that tap does nothing else.
- With the torch out it only feels its way, six steps at a time and no further than you can see. Firelight counts as light.
- When a floor is explored, Explore says what is left and offers to walk you to the stairs. It never takes them.
- Your progress in a file (Settings, Gameplay): save it, and bring it back on another device. Scores stay behind.
- After an hour or more away, a card says where you are, how you are doing and who is near. It takes no turn.
- Play notes (Settings, Gameplay; off unless you switch them on): totals of your own play, kept on your device, that you can
  read and copy into a report. They replace the playtest counts, which are deleted.
- A run can be set aside while you play another, and the main menu or the end of the other run takes you back to it. There is
  room for one. It goes along in a progress file.
- When a turn hurts from more than one side, or takes a quarter of your health, the log sums up what did it.
- In a party, a wand sets off what a teammate laid on a foe, as a blow already did.
- Settings end with what leaves your device, and with credits and licences.
- On phones, the torch and sanity gauges, the oil and food buttons and the backpack's tabs are easier to hit. Text on four
  small coloured labels can be read.
- The Pit Fighter's combo is shown.
- Resting says what oil it burned, and its button what it can cost at most.
- An error page that says what is saved and lets you copy a report. Faults that don't stop the game show a bar with the same.
- Aiming shows the ground every throw covers: frost, oil, seeds, smoke, purifying vapours and the Stone of Aggression as
  well as blasts, and the fire and frost wands. Your own tile turns red if you stand in your own fire, gas or frost.

### Changed
- Relics, edges and paths take two steps: tap to select, then a button that names what you get. Taps in a burst, as when a
  guardian falls, are ignored. Relics and edges can wait: "Decide later" keeps them until the next floor. With full relic
  slots, nothing is picked to give up until you say so.
- The smallest text is 12 px, up from 11.
- Asking to salvage no longer moves the buttons around it.
- Fourteen names that belonged to the game that inspired this one are now its own: nine talents, an award, the Notched
  Shortsword, the Ring of Frenzy, the Wand of Cinders and the Cistern Jelly. What they do is unchanged.

### Fixed
- A run could be lost when the browser's storage was slow to answer: a new run opened in its place and was saved over it and
  its backup. The page now says what it is waiting for, and never writes over a run it has not read.
- The same run open in two tabs wrote over itself. One tab has it now, and it can be moved to the other.
- The hero's path was shown under its internal name.
- The Chain Grovekeeper is the Chain Warden again.
- Aiming an unknown potion gave it away: only fire and gas showed an area. Now all unknown potions look alike.
- The room card no longer names every region before you have seen the first, or promises run times nobody measured.
- In a Game Night room, a bot's floors, kills and even wins could be made up when news of it was late. Only what the co-op
  server reported is shown now, and when the last person's run ends the bots share it.
- The co-op server refuses new rooms past a limit (200, COOP_MAX_ROOMS).

## 1.1.1 (unreleased)

Things that were in the dungeon but could not be seen, asked about or, in co-op, used.

### Added
- Anvils, enchanting braziers and distillation benches are drawn, and look spent once used. So are campfires, with their
  traders, and walls weak enough to break: cracks and fallen grit once you have noticed the dust.
- In co-op, forge stations work, campfires warm whoever waits beside them, their traders take the party's gold, and a pickaxe
  opens weak walls.
- A powder keg going off beside a weak wall breaks it.

### Changed
- Stepping into a forge station or a campfire trader asks first, naming what goes and what comes. Two potions or a good
  enchantment used to go without a word, and a trader took the gold at once. "Skip danger warnings" turns the question off.
- Explore and tap-to-walk go round stations, traders and barrels. When a barrel fills the only way, the walk stops beside it
  and says so.
- Combos in co-op work: hit a foe carrying a friend's ailment and it goes off for 15% more, once for each ailment laid, with a
  callout and a sound. It had never happened in play.
- Game Night's "Daily Seed" is the game's own daily dungeon.

### Fixed
- Online co-op refused to pick up or use what lies under you with a full pack, and refused auto-pickup rules.
- A burning foe could run into the water the hero stood in and share the tile.
- Thorns no longer answer the blow that killed you, which could level up and heal the dead.
- "Larger text" grows by its full step. An older rule undercut it, and headings shrank.
- The browser is asked to keep saved runs.

## 1.1.0

The interface has been rebuilt. Rules, prices, capacity and saves are as they were. How it is put together:
docs/ui-design-system.md.

### Added
- Pressing the weapon art key (G) or its button a second time strikes the nearest foe without picking one.
- New keys, both rebindable: U drinks a Potion of Healing (never when it would do nothing), O throws at once at the nearest foe.
  Pressing B twice also throws at the nearest.
- Buttons beside your health refill the torch and eat, with how many you carry. They hold back when it would be wasted.
- Enter uses the altar you stand on as well as the stairs, and otherwise whatever is beside you: shop, pot, person, chest,
  sconce, shelf, locked door, loot. Walking into a pot, altar, quest giver or merchant opens their window; the same step
  again walks on.
- + and − zoom the camera.
- On a large screen the backpack, merchant and full-pack windows use the room there is, and no window shrinks as the screen grows.
- One panel describes an item wherever you meet it: backpack, merchant, or a find you have no room for. It gives the verdict
  first, then each figure against what you wear, in words and arrows as well as colour.
- The torch says how many turns it has left once it burns low, and tells a dark room from one lit by something else. Sanity says
  how fast it falls and what would stop it.
- The aiming banner names what you are aiming, its charges, and who is under the pointer.
- Settings, Display: choose which buttons the action bar shows, hide the corner map, and pick the side the controls sit on when a
  phone is held sideways.
- The map marks errands on ground you have seen, and shows foes by shape as well as colour.
- New finds are marked in the backpack until you have looked at them.

### Changed
- One look throughout: obsidian, iron, bone and old gold, two typefaces, and drawn icons in place of emoji. Bright colour is kept
  for things that matter in play.
- Health, torch and sanity share one block with exact figures and gauges that differ by shape. Below it is only what is true now.
- The backpack is a grid of slots with the worn pieces always above it. Keys, seeds, errands and salvage sit apart and take no room.
- Merchants have Buy, Services, Sell and Buy back tabs.
- The title, new run, character sheet, level up, journal, Hearth and run summary are easier to read. The journal no longer lists
  rows of question marks for what you haven't met.
- Combat words are plain: "No harm" where it said "ARMOR", "Graze 3", "Crit 12!".

### Fixed
- Character stats were missing from the sheet on phones.
- Co-op gifts showed no names in the pack list.

## 1.0.3 (unreleased)

### Changed
- Swings and misses can be heard, a hit has a sharper edge that a phone speaker can play, and everything is a little louder
  (#2791).
- A foe that shoots and backs away gives two steps, then is winded for a turn and has to stand. It used to give ground at your
  own speed until it met a wall. Guardians still move as they did.

## 1.0.2 (unreleased)

### Fixed
- Co-op: exploring while others fought, then running to help, kept you from acting for a round per step you had taken. You now
  act within a round of joining.
- A creature on your side has a blue ring and a blue health bar that always shows, and its card says it is an ally and for how
  long. It used to carry the same red bar as a foe (#2790).

## 1.0.1 (unreleased)

### Changed
- Settings are sorted into five tabs (Display, Sound, Gameplay, Controls, Accessibility) with shorter wording. The two D-pad
  settings are one switch, and combat particles are one slider. Reset also puts back the action bar and log.
- Ordinary foes are tougher from floor 4 on, most of all on floors 6 to 15, which had become a stroll. Ten-floor runs get
  harder sooner. Most guardians hit harder.
- The view zooms out further: 34 tiles tall, up from 24 (#2785).
- Wall torches are drawn brighter and reach a little further. What counts as lit in the rules is unchanged (#2786).
- Tall grass parts around heroes, foes you can see and loot, so it no longer hides them (#2788).
- You can see through two tiles of tall grass, and so can foes. The third still hides what is behind it (#2788).

### Fixed
- A talent of another class, or one that doesn't exist, could be learnt by a client that asked for it, in co-op too.
- A camp's fire could take the place of the Vault-Keeper, and the treasury's only key went with it.
- Iron bars, cave crystals and statues could wall off a room or a vault door.
- A side branch's merchant and the main floor's could sell two things that counted as one.
- Tithe Gold lost its name when a run was loaded, and then its curse would not lift.
- A wall lamp could have a brazier standing where you need to stand to use it.
- Lamp light went through a door that had just been shut, and stayed out of one just opened, until the run was reloaded.
- A necromancer could raise a skeleton on its own tile.
- A relic choice that went wrong could throw the whole offer away.
- A refused action (walking at a wall, using what can't be used) lowered a raised shield or spent a run-up.
- Tapping a sealed vault opened its bargain and the same tap closed it again, so only the button worked. A tap that opens
  any window no longer presses what appears under the finger (#2789).
- Keys no longer move the hero behind a window that is waiting for a choice (relic, edge, preparation, Boss Rush, the chasm
  warning) or behind the title. Those choices can't be taken by a key held down as they open, and Escape closes the chasm warning.
- Co-op: a sleeping foe in view could hold the party in combat for ever while a patrol moved elsewhere.

## 1.0.0 (release candidate, 2026-12-23)

### Added
- **A living dungeon.** Foes act on what they could see, hear or smell. Noise carries by weapon and stops at walls. A foe
  that loses you searches in its own way, gives up and goes home. A mark over its head shows what it knows.
- **Guardians rebuilt.** All five have warned attacks whose marks are exactly the tiles hit, wind-ups you can break, and
  arenas you can use against them. Competitive matches keep the older bosses.
- **Gear with a purpose.** Properties that reward a way of playing, charms on Rare rings, signature powers on Legendary
  and Mythic gear, and pacts on cursed gear: real power at a real price.
- **Things to discover.** Hidden signs that need the right light, echoes, ten rare strange rooms, and things only a
  frayed mind sees. The journal keeps what you find.
- **Endings.** What you did on the way down decides how it can end. Also a title screen, an archive of past runs,
  origins, cloaks and traces of earlier runs.
- More specialist merchants and services, with scarcer stock (docs/economy-overhaul.md).
- **Darkness means something.** Light is worked out tile by tile from every real source, so putting your torch out takes
  away only its own light. Time in the dark wears down a sanity meter (0 to 100, five states). It never costs health.
- **The Hollow**, which notices those who stay in the dark too long. It warns, watches, follows and then hunts. Real light
  undoes it, and it pays nothing.
- Vigil Candles, the Wick-Keeper's Cordial, the Gloam Ring, and marks that only the dark shows.
- Settings for low-sanity effects, a steady flame and the volume of unsettling sounds. None of them changes the rules.
- Bosses fight in stages, with wards to break between them.
- Regional rooms, party teamwork, run modes, preparation choices and accessibility options.
- Co-op: lead an absent teammate's hero from the party panel until they return.
- Doors, traps, drains, pipes, bones, cracks, chasm edges, casks and crates are modelled, and cost fewer draw calls.
- New models for the Loot Gremlin, the Clockwork Repairer and the Scavenger Hound.

### Changed
- Deaths have weight: a stagger, a fall, a bounce and a beat lying still.
- Ordinary foes from floor 11 on are tougher, to keep pace with what merchants sell (docs/balance-report.md).
- The Thornwood Bow gains a little extra damage from level 13, to keep pace with those foes.
- Origins replace the old perks that gave every later run free supplies. Each one gives and takes.
- Player against player: the Thornstalker has 6 more health.
- Runs saved in 1.0 can't be opened by older versions, which now say so instead of crashing. Older runs still open.
- When nobody conquers the dungeon, nobody is named the winner.

### Fixed
- Paying Arcane Dust to re-roll an item's properties removed them all. It now changes one and keeps the rest.
- Co-op: elemental armor runes never took effect.
- Side branches could hold a whole guardian floor, which paid its trophy and feat twice.
- Wand bolts, arrows and thrown weapons were removed the moment they were fired.
- The aim line and Quick Throw ignored crates and pillars that stop a shot.
- Flares gave no light.
- Dying in a side branch named "Floor 1072", as did the floor badge, the run history and the room's scoreboard. A hero who died
  there also left their bones on a floor nobody could reach.
- Co-op: a follower could keep stepping out of a doorway to make way for a leader already on the stairs.
- Storeroom barrels could be drawn without their wood.
- A chasm island could strand a hero.
- About one floor in 2,500 put a story scene behind bars or in a sealed cave pocket, where nobody could reach it.

### Known limits
- Side branches, runes and endless descent are solo only.
- Some phones reset their graphics. The view recovers by itself.

## 1.0.0, part 2 — economy overhaul

Details, numbers and how to tune it: docs/economy-overhaul.md.

### Added
- Six kinds of merchant (Quartermaster, Armorer, Alchemist, Arcanist, Curio Dealer, Wandering Peddler), each with their
  own wares, services and prices for what you sell. Some meet you on the road, on floors without a fixed shop.
- Services: temper (+1), enchant (you choose), identify, lift a curse, and new wares.
- Showpieces: one Rare to Mythic item on some merchants' tables, worth saving for.
- A grand offering at the Altar of Greed: Epic or better gear.
- Short expeditions have merchants (they had none).
- New merchant screen: comparison with what you wear, one-tap junk sale with Undo, trade-in when the pack is full.
- Coins fly to the purse, hoards get a burst, and the phone HUD shows your gold.

### Changed
- All prices come from `src/core/economy.ts`. The same item costs the same on every floor, and price now follows rarity.
- Past floor 5, 60% of loose Common gear and 60% of loose Upgrade scrolls are coin instead.
- The run score counts gold found, spent or not (it used to count only what was left in the purse).
- Haggling is fixed by the floor's seed: reloading cannot reroll it.

### Fixed
- A second tap on Buy could buy whatever moved into the gap.
- Rarity was ignored in shop prices, so a deal could be resold at a profit.
- The sale price of unidentified gear gave away its level.
- Selling more than 12 items at once lost the oldest from buyback.
- Co-op: gold from a wayside event went to a purse nobody could spend.

## 1.0.0, part 3 — production readiness

### Fixed
- **Softlock**: a wounded explorer could spawn in the only corridor to the stairs. They block their tile until helped,
  so a player with no food or healing draught to give could never pass. Such layouts are now regenerated.
- Auto-explore no longer:
  - walks back and forth onto an item that won't fit in a full pack;
  - shuffles between two tiles when two unexplored edges trade places as "nearest" (targets are now ranked by walking
    distance, and every target has a real path);
  - switches off while an ally (a ward or a charmed creature) is in view;
  - offers a target its own pathing can't reach.
- Routes walk through allies (bumping one swaps places). A ward going in and out of sight used to flip the planned
  route with every step.
- In brimstone armour, standing in fire or on lava (harmless to you) no longer counts as a hazard to escape.
- Solo log line "You relights the sconce" now reads "You relight the sconce".
- Rescue quest-givers (and their prisoners) could be buried under a gallows-yard post. Room templates now keep clear
  of quest NPCs, shop stalls and barrels.
- Quest-givers no longer spawn inside optional vaults sealed behind a bargain door.
- Story scenes and landmarks stamped after floor validation could fence off a floor item or force a lava crossing.
  Floors are now validated again after those stamps.
- Saves share one IndexedDB connection: a new connection per autosave leaked, and two quick saves could land out of
  order.

### Added
- Auto graphics: an **Auto** option (now the default) that steps down when play stutters and back up after a long
  smooth stretch, with hysteresis and cooldowns so it can't bounce. Picking a preset or an advanced setting by hand turns
  it off.
- Perf panel: build id, a run line (seed, floor, turn, Auto status) and "Copy repro" (a state snapshot to rebuild the
  moment offline).
- QA tooling: `scripts/validateFloors.ts` (final-floor validator, thousands of seeds), `scripts/simulate.ts`
  (headless bot runs with stall/loop detection, failure bundles and exact replay), CI workflows (fast + nightly),
  `npm run check:fast` / `check:nightly`.

### Security
- `ws` under `engine.io-client` updated to 8.23.1 (GHSA-37g9-w4hg-h9qr). Lockfile only.
