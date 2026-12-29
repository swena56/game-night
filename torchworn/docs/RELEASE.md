# Torchworn release process

Production readiness §16.

## If you have forgotten all of this

Everything runs from the repository root unless a row says otherwise. Each row stands alone.

| I want to | Do this | It worked when |
| --- | --- | --- |
| Play it here | `bash start.sh`, then <http://localhost:8000>. The same script takes `status`, `log`, `stop` and `restart` | The menu lists Torchworn, and a run starts. The co-op server starts with it, on port 8001 |
| Know which build a site serves | [The lines below](#which-build-is-running), with its address | They print a version and a commit, such as `2.0.0+fcc634c1` |
| See if the nights were quiet | `gh run list --workflow torchworn-nightly.yml --event schedule --limit 7` | Every line starts with ✓. An X: `gh run view NUMBER` names the job |
| Check a change | `cd torchworn && npm ci && npm run check:fast`. GitHub runs the same on every push, and more | It ends without an error |
| Make a version | [Release checklist](#release-checklist), steps 1 to 7 | The tag is on the commit whose bundle says the same version |
| Put it on the live site | On a clean `main` that is pushed: `python3 droplet.py`. It needs `DIGITALOCEAN_TOKEN` and the SSH key ([README](../../README.md#deploy-to-digitalocean)) | It checks the page itself and prints the address. Then step 9 of the checklist |
| Go back to the version before | [Rollback](#rollback) | The site serves the older build again. The aim is under ten minutes |
| Look into trouble on the live site | `python3 droplet.py start --ssh`, there `docker ps`, then `docker logs --tail 100 NAME` for the game or the co-op server | The last lines say what stopped |
| Read what players reported there | `python3 fetch_feedback.py --status open` | It prints the open reports. Same token and key as a deploy |

### Which build is running

Works from any computer and changes nothing. Builds before 2.0 had another file name, so it tries both.

```sh
SITE=http://localhost:8000      # or the live address
for n in torchworn shattered; do
  f=$(curl -s $SITE/games/$n.js | grep -oE "$n-chunk-gameNightEntry-[A-Za-z0-9_-]+\.js" | head -1)
  curl -s $SITE/games/${f:-$n.js} | grep -oE '[0-9]+\.[0-9]+\.[0-9]+\+[0-9a-f]{7,}' | head -1
done
```

## The two pieces

Torchworn ships as two pieces:

| Piece | Built by | Served by |
| --- | --- | --- |
| Game client (`static/games/torchworn.js`, `torchworn-three.js`, `torchworn.css`) | `npm run build:bundle` in `torchworn/` | Game Night (`server.py`, port 8000 locally; the `game-night` service in `compose.yaml` on the Droplet) |
| Co-op / PvP server (Socket.IO) | `npm run build:server` → `dist/server.mjs` (the `coop` image in `torchworn/Dockerfile`) | `npm run server` locally (port 8001, started by `start.sh`); the `coop` service in `compose.yaml` |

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

1. **Fast gate** (the CI `Torchworn` workflow runs the same): `cd torchworn && npm run check:fast`.
   It covers the type check, the unit/integration suite without the long balance bands, 1,080 generated floors, and
   6 short bot runs with stall/loop detection.
2. **Long gate** (CI `Torchworn nightly`, or `npm run check:nightly` locally, ~25 min on 4 cores): the full vitest
   suite, 10,800 floors, 168 full bot runs, the co-op/PvP mode sweep and determinism checks. A release needs a green
   nightly on the commit, or the same commands run by hand.
3. **Browser check** (from the repository root, against a running dev server): `node tests/torchworn_browser.js` plus the phone checks (`tests/torchworn_phone_shop.js`,
   `tests/torchworn_qol_browser.js`). Then the built client: `tests/torchworn_heroes_browser.js` (all six heroes) and
   `tests/torchworn_coop_browser.js` (two people and two bots) and `tests/torchworn_after_run_browser.js` (a phone's steps, a lost view, the questions after a run).
   The nightly runs the co-op check and `tests/torchworn_locked_door_browser.js` too. No Chromium on this computer? [Use the image](#browser-checks-without-a-browser).
4. **Dependencies**: `npm run audit:deps` must report 0 high or critical issues in runtime dependencies.
5. **Changelog**: move the `Unreleased` notes in `CHANGELOG.md` under the new version and date.
6. **Bump** `version` in `package.json`, then build: `npm run build:bundle` (client) and, if `server/` or `src/core`
   changed, `npm run build:server` (the co-op image builds it).
7. **Commit** the bundle with the version bump and tag it: `git tag torchworn-vX.Y.Z`.
8. **Deploy**: restart Game Night locally with `bash start.sh restart` (this also restarts the co-op server). On the
   Droplet, `docker compose up -d --build coop game-night`.
9. **Smoke test** the deployed build: start a solo run, descend one floor, open the perf panel, and check the build id
   there matches the tag. Then start a two-player co-op room.

### Browser checks without a browser

Microsoft's Playwright image holds Chromium, Firefox and WebKit in the versions `tests/package.json` asks for. This runs one check in it, without network and without writing to the repository
(`docker` takes the same line). Run `npm ci` once in `tests/` and in `torchworn/` before.

```sh
podman run --rm --init --network none --security-opt label=disable --device /dev/dri/renderD128 \
  -v "$PWD:$PWD:ro" -w "$PWD" -e SPD_ANGLE=gl-egl -e CHROMIUM=/ms-playwright/chromium-1140/chrome-linux/chrome \
  mcr.microsoft.com/playwright:v1.48.2-noble node tests/torchworn_locked_door_browser.js
```

`--device` and `SPD_ANGLE=gl-egl` draw on the graphics chip, in the checks that know the word (`grep -l SPD_ANGLE tests/*.js`). Leave both out and it draws in software, which is slow on a busy laptop.

## Rollback

From a clean `main` that is pushed. The example goes from 2.0.1 back to 2.0.0. Step 3 and the way forward were rehearsed on 29 December 2026 in a copy of the repository, to the byte. The whole of it hasn't been done
on the live site yet (TW-907 in [roadmap-after-2.0.md](roadmap-after-2.0.md)).

1. **Write down** which build the site serves now ([above](#which-build-is-running)), and the time.
2. **Keep the party saves.** `python3 droplet.py start --ssh`; there `docker ps`, then `docker cp NAME:/app/data/coop-saves ./coop-saves-kept` with the name of the co-op server. A run played alone lives in its player's
   browser and stays there.
3. **Take the game back, and only the game.** The other games and these pages stay as they are:

   ```sh
   git restore --source=torchworn-v2.0.0 --staged --worktree -- torchworn ':!torchworn/docs' games/torchworn.py 'static/games/torchworn*'
   git commit -m "Torchworn: back to 2.0.0"
   git push
   ```

4. **Deploy:** `python3 droplet.py`.
5. **Look:** the build id, a solo run down one floor, a room for two. Write down the time.
6. **Forward again:** `git revert HEAD`, `git push`, `python3 droplet.py`, and look once more.

While an older version is live, newer checks in the nightly may be red. That is the old fault coming back, not a new one.

### What to know before going back

**A page from before the update** keeps working alone. If the co-op protocol changed (`COOP_PROTOCOL` in `src/core/coopProtocol.ts`),
the server refuses it and the player is asked to reload. Raise that number whenever a command or a state packet changes shape.

* **Prefer fixing forward once people have played a release.** A run saved by the newer build can't go back.
* **Saves in the browser**: when `SAVE_VERSION` changed, the older build refuses newer saves with "Save is from a newer version" and
  sets them aside, not deleted. An unchanged number only promises that *older* saves still load: a newer save can hold a
  foe, item or bounty the older build doesn't know. 1.0 raised it to 2.
* **Party saves**: from 1.0 on, a party save from a newer build is renamed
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
