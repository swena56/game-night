# Torchworn release process

Production readiness §16. Torchworn ships as two pieces:

| Piece | Built by | Served by |
| --- | --- | --- |
| Game client (`static/games/shattered.js`, `shattered-three.js`, `shattered.css`) | `npm run build:bundle` in `shattered-dungeon/` | Game Night (`server.py`, port 8000 locally; the `game-night` service in `compose.yaml` on the Droplet) |
| Co-op / PvP server (Socket.IO) | `npm run build:server` → `dist/server.mjs` (the `coop` image in `shattered-dungeon/Dockerfile`) | `npm run server` locally (port 8001, started by `start.sh`); the `coop` service in `compose.yaml` |

The client bundle is committed to git, so every commit on `main` is a deployable client and a rollback is a git revert.

## Version numbering

`package.json` `version` is semver for the game: **major** for a save-format break that cannot be migrated (avoid this),
**minor** for content or systems, **patch** for fixes. The build stamps `__TORCHWORN_BUILD__ = <version>+<short sha>`
(plus `.dirty` for uncommitted builds; see `vite.config.ts` and `src/buildInfo.ts`). It shows in the perf panel
("build …"), in every dev-diagnostics event and in "Copy repro" snapshots.

The save format has its own number, `SAVE_VERSION` in `src/core/engine.ts`. Bump it and add a `migrateSaveState` step
whenever `GameState` changes shape. Bump `GENERATION` in `src/core/versions.ts` when generation changes
enough that old failing-seed records stop meaning anything.

## Release candidate

1. Freeze: from the first candidate on, only fixes. Anything else waits for the next version.
2. Bring [known-issues.json](known-issues.json) up to date. **Critical:** loses progress, crashes, blocks a floor, or opens a hole.
   **High:** many players will meet it, or it may not be published as it is. **Medium:** has a way round. **Low:** the rest. An open
   critical or high issue stops the release; a medium or low one may be `accepted`, and then belongs in the release notes.
3. Commit the source, build the bundle, commit it, then `npm run check:release` (or push a tag `torchworn-vX.Y.Z-rc.N`, which runs it on
   GitHub). It writes `release-gate.json`: commit, bundle, every gate, and why the answer is no.
4. A fix means a new candidate and the whole gate again.
5. What a machine can't tick is in [RELEASE_CRITERIA.md](RELEASE_CRITERIA.md).

## Release checklist

1. **Fast gate** (the CI `Torchworn` workflow runs the same): `cd shattered-dungeon && npm run check:fast`.
   It covers the type check, the unit/integration suite without the long balance bands, 1,080 generated floors, and
   6 short bot runs with stall/loop detection.
2. **Long gate** (CI `Torchworn nightly`, or `npm run check:nightly` locally, ~25 min on 4 cores): the full vitest
   suite, 10,800 floors, 168 full bot runs, the co-op/PvP mode sweep and determinism checks. A release needs a green
   nightly on the commit, or the same commands run by hand.
3. **Browser check** (from the repository root, against a running dev server): `node tests/shattered_browser.js` plus the phone checks (`tests/shattered_phone_shop.js`,
   `tests/shattered_qol_browser.js`). Then the built client: `tests/shattered_heroes_browser.js` (all six heroes) and
   `tests/shattered_coop_browser.js` (two people and two bots) and `tests/shattered_after_run_browser.js` (a phone's steps, a lost view, the questions after a run).
4. **Dependencies**: `npm run audit:deps` must report 0 high or critical issues in runtime dependencies.
5. **Changelog**: move the `Unreleased` notes in `CHANGELOG.md` under the new version and date.
6. **Bump** `version` in `package.json`, then build: `npm run build:bundle` (client) and, if `server/` or `src/core`
   changed, `npm run build:server` (the co-op image builds it).
7. **Commit** the bundle with the version bump and tag it: `git tag torchworn-vX.Y.Z`.
8. **Deploy**: restart Game Night locally with `bash start.sh restart` (this also restarts the co-op server). On the
   Droplet, `docker compose up -d --build coop game-night`.
9. **Smoke test** the deployed build: start a solo run, descend one floor, open the perf panel, and check the build id
   there matches the tag. Then start a two-player co-op room.

## Rollback

**A page from before the update** keeps working alone. If the co-op protocol changed (`COOP_PROTOCOL` in `src/core/coopProtocol.ts`),
the server refuses it and the player is asked to reload. Raise that number whenever a command or a state packet changes shape.


* **Prefer fixing forward once people have played a release.** A run saved by the newer build can't go back.
* **Client**: `git revert <release commit>` (or check out the previous tag's `static/games/shattered*` files), commit,
  then redeploy. When `SAVE_VERSION` changed, the older build refuses newer saves with "Save is from a newer version" and
  sets them aside, not deleted. An unchanged number only promises that *older* saves still load: a newer save can hold a
  foe, item or bounty the older build doesn't know. 1.0 raised it to 2.
* **Co-op server**: redeploy the previous image tag. From 1.0 on, a party save from a newer build is renamed
  `<room>.json.newer-v<N>` and the players are told. Builds before 1.0 never check, so move `data/` saves away first when
  rolling back past it.

## Error reporting and privacy

* Dev diagnostics (`src/devDiagnostics.ts`) are installed by `src/gameNightEntry.tsx` only when the page is served on
  port 8000 from localhost or a private-network address (10.x, 192.168.x, 172.16–31.x, `.local`, `.lan`). They post
  to Game Night's `/api/torchworn-diagnostics` (written to `data/torchworn-dev.jsonl`). The Vite dev server has its own
  receiver (`vite serve` only). The public Droplet site is not on port 8000, so it installs nothing.
* The events contain no typed input, room URLs or names: errors, stack traces (≤ 9 kB), heartbeat GPU and memory
  numbers, and WebGL context loss and restore.
* "Copy repro" in the perf panel copies the run's own state (seed, floor, items) to the clipboard, and only when the
  player presses it. Nothing is uploaded.

## Supported browsers and known limitations

* **Requires WebGL 2** (three.js r175 dropped WebGL 1). That means current Chrome, Edge, Firefox and Safari 15+ on
  desktop, and Chrome for Android or Safari on iOS 15+. ES2020 bundle.
* **Phones**: Auto graphics starts on Medium for mobile GPUs and adjusts from measured frame rate. After a GPU context
  loss it stays on Low for the session.
* **Known**: some Mali GPUs (seen on Mali-G78) reset the WebGL context after ~15 minutes. The view recovers (the
  renderer is rebuilt, and Chrome's context block is waited out), but the root cause is not reproducible without that
  hardware. See `docs/render-profile.md`.
* **Known**: no physical-device frame-time baselines yet. The perf panel's "Run benchmark" produces a copyable report
  for each device.
