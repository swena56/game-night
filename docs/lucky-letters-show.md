# Lucky Letters: the game show overhaul

Branch `lucky-gameshow`. The brief: make Lucky Letters feel like an interactive television game show, on top of the game
that was there. This page says how it's put together, what each part does, and where the work stands.

## How it's built

| Part | File | What it does |
| --- | --- | --- |
| Rules | `games/lucky.py` | Decides everything at once: turns, wedges, scores, rounds. Sends the view and a list of public events. |
| Facts | `games/lucky_rounds.py` | The kinds of round, their wheels, the running order, prizes and trips. |
| Computer players | `games/lucky_bots.py` | What they think, from what everyone can see. The answer never reaches this file. |
| Phrases | `games/lucky_puzzles.py` | 1,116 phrases in 34 categories, packs, category hints, facts. |
| Screen | `static/games/lucky.js`, `lucky.css` | Header, board, podiums, keypad, and what each event looks like. |
| Stage | `static/games/lucky3d.js` | The set, lights and wheel in three.js. Draws only while something moves. |
| Drawings | `static/games/luckyart.js` | Logo, wedge symbols, wheel faces and stage colours, all drawn in code. Also the flat wheel. |
| Sound | `static/games/luckysound.js` | The band (eight short songs), the effects and the audience, made with Web Audio. |
| Host | `static/games/luckyhost.js` | Lou Vowell's lines, the title, the round cards, what the computer players say. |
| Extras | `static/games/luckymore.js` | The sheet (rules, looks, sound, trophies), unlocks, records, archive, the report. |

Rules and presentation are apart. The server never waits for an animation: it draws the wedge before the wheel turns, sends
where and when it stops, and each screen plays it in its own way. A reconnect or a slow phone just joins at the current state.

**Events.** `ev(kind, …)` adds a numbered event to the last twelve in the view: `spin, land, letter, miss, bust, jackpot, solve…`.
Lights, sounds, the host and the podiums all play from these, so nothing guesses from the log. They never hold anything hidden
(`tests/lucky_rounds.py` checks every stage of 24 shows for the answer).

## A show

Toss-Up, then the puzzles, a finale for everyone, and the Bonus Round for the winner. With 3 puzzles: Classic, a middle round
(Mystery, Jackpot, Prize or Speed), High Stakes. Everybody gets 5 seconds before the Toss-Up's first letter, so the title is
never in the way. The Classic format and "Classic rounds only" are the game as it was.
Every wheel has two Bankrupts. Guesses get 30 seconds everywhere: a letter (the `clock` setting), a buzz, a Speed Round, the Bonus Round.

| Round | What's special | A solve pays about |
| --- | --- | --- |
| 🔔 Toss-Up | Letters turn over by themselves; buzz in | 1,000 and the first spin |
| 🎡 Classic | 24 wedges with a Top Dollar of 2,500, 🎟️ Free Spins (a letter, then another spin) and a 🏝️ Vacation card | 2,300 |
| ❓ Mystery | Four mystery wedges: take 750, or open for 2,500 against your round bank | 2,250 |
| ⚡ Speed | One spin sets the value; one letter a turn; vowels free | 2,650 |
| 🎁 Prize Puzzle | A named prize on the table, three 🏝️ Vacation wedges | 5,150 |
| 💰 Jackpot | A pot that grows with every spin; the solver takes it | 6,100 |
| 🔥 High Stakes | Cash up to 3,500, at least 2,000 for a solve | 6,900 |
| 🏆 Grand Finale | One private guess each, 10,000 falling by 1,000 a letter | |
| 🏁 Final Wager | Optional in either format. Lock in a bet from zero to your total, then guess once with R S T L N E showing. | Win or lose the bet |
| 🌟 Bonus Round | Spin for 2,500 to 10,000, R S T L N E plus 3 consonants and a vowel (and any one more after a 🎁 Wild), 30 seconds | |

(The middle solve in 150 shows of three normal computer players. A show takes them 3.7 minutes; they win 57% of Bonus Rounds;
23% of shows are won by whoever was last before the last puzzle. `tests/lucky_balance.py` measures this again.)

## Fairness

- The wedge is drawn before the wheel turns and never looks at how hard it was flicked.
- Computer players get a `Seen` (category, board, called letters, money). `tests/lucky_bots.py` puts another answer under the same
  board 250 times and checks that they do exactly the same.
- They know a share of the phrases (easy about half, hard most), misremember a word now and then, and have characters: Beep opens
  every mystery, Pixel takes the money.

- Two presses are one action: the server takes a spin, letter or guess once, for the turn it was meant for.

## On screen

- **What to do now** stands in one place: the line under the board ("Your turn: spin, buy a vowel or solve"), with only the buttons
  that work. A press that isn't allowed says why, in the same place.
- **Letters:** white can be called, gold is a vowel, black has been called (right or wrong: the board shows which). A new letter lights its panels one
  after another; the next move never waits for that.
- **The host** stands over the contestants and makes room when one of them speaks. On a phone, while the wheel is a screen (Toss-Up,
  vote, finales), he stands at the top, never in front of the number. The app's own messages show at the top too, off the buttons.
- **Your own spin:** while it turns, the row says what rides on it. While you solve, the answer button counts the letters to go.
- **Solving** starts wherever you tap a blank. The gold tile marks the cursor and the meter shows how many blanks you have filled.
  A reveal updates the blanks and clears any draft letters the board rules out. A change of turn closes the editor and keeps
  your draft private. Open Solve to review a previous lock. Editing it leaves the original lock intact.
- **Bonus Round letters** each keep their slot. Tap a slot or its key to take one out, or Backspace for the last one. A full row takes no
  more until one comes out; a single vowel is simply replaced. The server keeps the draft private, for a reload. When the clock runs
  out it plays the letters you had, with common ones for the rest.
- **Payouts** land on the figure that changed. Gold goes into the round bank and mint goes to the total.
  The round card lists correct locks separately from the solver's winnings.
- **Money:** the lit figure on a podium is this round's bank, which only the solver keeps. "Total" is safe.
- **Final Wager** replaces the Grand Finale. Only the category is visible while you bet. Other players can see when you lock in, but your bet and answer stay private until the reveal. A correct guess for zero still counts as a solve.
- **Teams** pool their scores. The highest scorer on the winning team plays the Bonus Round. The end card crowns both partners and shows each player's contribution to the team total.
- **The report** in both formats lists the puzzles played. The finale and Bonus Round have separate answers, and anyone who solved along with the champion gets a mention.
- **The spin:** the picture leans in over the last three wedges, on the 3D wheel and the flat one. On your own spin the phone ticks
  for the last pegs and taps when it lands, and once for each letter you turn over (`ctx.buzz`, so the 📳 setting rules). When the
  wheel really rests by the edge next to a Bankrupt, the Jackpot or the top cash, the audience says "ooh" and Lou says what it was
  (`nearMiss()`). It only reads where the wheel stopped; nothing ever moves the stop.
- **The ending:** the winner has the stage until Lou has said goodbye (`ending()` and `crown()`), then the app's end card comes, in the
  show's colours. A tap, Enter or Space goes straight to the card; Faster or the quick pace makes it about two seconds, and with
  reduced motion the card is there at once. New looks are a row to try on.
- **Input:** touch, mouse and keyboard. Space spins or buzzes, letters call, Enter solves, Esc closes. Home and End jump to the first and last blanks. Delete clears a tile.
- **Sizes:** `tests/lucky_studio_browser.js sizes` checks eight stages on 14 screens, from 320×568 to 1920×1080.

## Looks, sound and pace

- Looks open by playing (`NEED` in `luckymore.js`) and never touch the rules. The podium and ring are sent to the others.
- Music, effects and audience have a volume each, in the sheet, next to the switches for the host and his voice.
- Pace is a room setting (quick, show, cinematic). ⏩ Faster is each player's own: when everybody wants it, the bots hurry.
- After its first right letter in a turn a bot thinks and spins quicker (`RUN_THINK`, `RUN_SPIN`). Once every person still in a puzzle has
  locked in an answer, the bots hurry until it ends (`all_in()`). People's own clocks and spins are never cut short.
- Graphics Low (or a slow device) drops the mirror floor, shadows and soft lights. Reduced motion shows results without the turning.
  Without WebGL the wheel is a flat drawing with the same rules.

## Your own puzzles

- A whole pack: lobby → 📦 Puzzle pack → "Our own pack". One phrase a line; a line ending in a colon names a category; 5 to 80 puzzles.
- "Copy pack code" wraps the list up, so a friend can host it without reading the answers. Whoever typed a pack in can spin and call
  letters, but can't solve those phrases. When the writer plays, the finale and Bonus Round use fresh library puzzles so everyone can answer.
- One phrase during a show: 📝 in the side panel. It turns up in a later puzzle.

## Tests

| Run | Checks |
| --- | --- |
| `python3 tests/lucky_{show,studio,quality,rounds,bots,puzzles,ideas,more_fun,consonants,archive}.py` | Rules, scoring, privacy, bots, phrases. Bots takes about 30 seconds, the others a few. |
| `python3 tests/lucky_balance.py` | 300 whole shows between equal bots: length, pay, luck of the start, comebacks. |
| `node tests/lucky_studio_browser.js` | Chromium runs nine parts, two at a time. Run one by appending `play`, `show`, `sizes`, `ending`, `boost`, `robust`, `wager`, `edit` or `classic`. `SHOTS=/dir` saves pictures. |
| `BASE=… node tests/ui.js lucky` | The app's own play-through on a simulated phone. |

## Not proven

- Nobody has listened to it: levels were measured, not heard.
- Frame rates on real phones: Chromium here draws in software.
