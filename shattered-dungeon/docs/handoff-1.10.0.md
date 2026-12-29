# Hand-over: 1.10.0, to go on with on another machine

**Done with:** go on from [handoff-1.11.1.md](handoff-1.11.1.md).

Written 28 December 2026. The order of work is in [ROADMAP.md](ROADMAP.md), section 18; the figures are in [balance-report.md](balance-report.md).

## Done

- Early fights, the way into the prison, reports #2804 and #2805, the treasury in co-op, and offerings that got lost in co-op.
- Passed on the source before the last fix: `npm run check:fast` (2,930 tests), 10,800 floors, all co-op and match modes, 120 full runs. After it (`OFFER_ANSWERS` in `src/core/coopEngine.ts`): the three co-op
  test files that touch it and `tsc`.
- Passed on the bundle before the last fix: `shattered_heroes_browser.js`, `shattered_browser.js`, `shattered_phone_shop.js`.

## Open, in this order

1. **Run `node tests/shattered_coop_browser.js` again.** On the old machine it passed once from start to finish and failed about ten times before that, at different places, each time a page that stood still.
   1.9.1 failed there in the same way. Test servers left running by stopped tests took part of the machine; the rest is drawing three pages without a graphics card. A failure on a quick machine is a real one.
2. `npm run check:fast` once more, because of the last fix.
3. The owner plays floors 1 to 8 on the phone and answers the three questions after the run. What was not felt, or felt worse, is taken back.
4. **Hero and gear, 1.10.1.** From floor 8 on all six heroes look the same: armour hides hat, hood and colour. The owner picks up to three things from the page of pictures. Suggestions: the hero shows through the
   armour; weapons that can be seen; armour made of parts. To see them: `npx vite build --config dev/gallery.vite.config.ts`, serve `dist/gallery`, open the page with `?set=lineup&cols=6&gap=1.5&torch=55&span=4.6` (`only=start|floor|late`).
   Code: `createHeroModel` in `src/render/models.ts`, `wornModels.ts`, `weaponModels.ts`. Parts that move keep a name, or merging breaks them.
5. Push, tag, deploy and restart: each only when the owner says so. So is marking the answered reports ([open-reports-2026-12-28.md](open-reports-2026-12-28.md), without #2787).

## Setting up

- `npm ci` in `shattered-dungeon/` and in `tests/`. Node 24, and Chromium at `/usr/bin/chromium` or in `CHROMIUM`.
- **The browser tests force software drawing** (`--use-angle=swiftshader`), so a graphics card changes nothing until that flag is replaced, for example by `--use-angle=gl`.
- A leftover `dist/server.mjs` is used by the co-op test instead of the source. If it is old the page says "Torchworn has been updated": run `npm run build:server` or delete it.
- The co-op test starts its server detached. Stopped from outside, it leaves that server running: look for `server/index.ts` on a port from 18001 to 19000.
- Early floors: `scripts/earlyGame.ts --cost`. Seeds `KEEP-*` are for final checks and not for tuning.
