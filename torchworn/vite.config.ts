import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, execSync } from 'node:child_process';

/**
 * `<version>+<short commit>` for diagnostics and repro snapshots (src/buildInfo.ts).
 * SPD_BUILD_ID builds under a given id: with the committed bundle's own, a build of the same source is the same to the byte, file names included (the release workflow).
 */
function buildId(): string {
  if (process.env.SPD_BUILD_ID) return process.env.SPD_BUILD_ID;
  const version = JSON.parse(fs.readFileSync(path.resolve(__dirname, 'package.json'), 'utf8')).version as string;
  try {
    const sha = execSync('git rev-parse --short HEAD', { cwd: __dirname, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
    const dirty = execSync('git status --porcelain -- .', { cwd: __dirname, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim() ? '.dirty' : '';
    return `${version}+${sha}${dirty}`;
  } catch {
    return version;
  }
}

/**
 * Two native ESM builds (TW-603), run in this order by `npm run build:bundle`:
 * 1. `vite build`: the game, as static/games/torchworn.js + lazy static/games/torchworn-chunk-*.js + torchworn.css,
 *    with `three` mapped to `./torchworn-three.js` (imported only by the lazy 3D renderer chunk). Records every
 *    three.js export needed in sourcemaps/three-names.json.
 * 2. `SPD_CHUNK=three vite build`: tree-shaken ESM static/games/torchworn-three.js (also populates globalThis.SpdThree
 *    for debug harnesses). Because three changes far less often than the game, returning players get a 304 for it.
 * Source maps are written outside static/ to torchworn/sourcemaps/ (git-ignored).
 */
const OUT = path.resolve(__dirname, '../static/games');
const MAPS = path.resolve(__dirname, 'sourcemaps');
const NAMES = path.join(MAPS, 'three-names.json');
const THREE_ENTRY = path.join(MAPS, 'three-entry.js');

/** The site serves static/fonts at /fonts (theme.css asks for them there); the dev server does the same. */
function devFonts(): Plugin {
  return {
    name: 'torchworn-dev-fonts',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/fonts', (req, res, next) => {
        const file = path.resolve(__dirname, '../static/fonts', path.basename((req.url ?? '').split('?')[0]));
        if (!file.endsWith('.woff2') || !fs.existsSync(file)) { next(); return; }
        res.setHeader('Content-Type', 'font/woff2');
        fs.createReadStream(file).pipe(res);
      });
    },
  };
}

/** Dev-only browser diagnostics, kept on the server even if the tab crashes. */
function devDiagnostics(): Plugin {
  return {
    name: 'torchworn-dev-diagnostics',
    apply: 'serve',
    configureServer(server) {
      const log = path.resolve(__dirname, '../data/torchworn-dev.jsonl');
      server.middlewares.use('/__torchworn_diagnostics', (req, res) => {
        const origin = req.headers.origin;
        if (req.method !== 'POST' || !origin || origin !== `http://${req.headers.host}`) {
          res.writeHead(403).end(); return;
        }
        let body = '';
        req.setEncoding('utf8');
        req.on('data', (chunk: string) => { body += chunk; if (body.length > 16384) req.destroy(); });
        req.on('end', () => {
          try {
            const event = JSON.parse(body);
            if (!event || typeof event !== 'object' || !['error', 'rejection', 'console_error', 'inventory', 'shop', 'browser_start', 'heartbeat', 'pagehide', 'webgl_lost', 'webgl_restored', 'soak'].includes(event.type)) throw new Error('invalid event');
            fs.mkdirSync(path.dirname(log), { recursive: true });
            fs.appendFileSync(log, JSON.stringify({ at: new Date().toISOString(), ...event }) + '\n');
            res.writeHead(204).end();
          } catch { res.writeHead(400).end(); }
        });
      });
    },
    transformIndexHtml() {
      return [{ tag: 'script', attrs: { type: 'module', src: '/src/devDiagnostics.ts' }, injectTo: 'head-prepend' }];
    },
  };
}

function walk(dir: string, out: string[] = []): string[] {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (/\.(ts|tsx)$/.test(e.name)) out.push(p);
  }
  return out;
}

/**
 * The files the last committed build is made of. A page opened before this build asks for them by name when it first needs a
 * window, so they stay for one more build (a missing one crashed an open page on 25 December). Without git, keep nothing.
 */
function committedChunks(): Set<string> {
  const names = (text: string) => text.match(/torchworn-chunk-[\w-]+\.js/g) ?? [];
  const keep = new Set<string>();
  try {
    const entry = execFileSync('git', ['show', 'HEAD:static/games/torchworn.js'], { cwd: path.dirname(__dirname), encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
    for (const todo = names(entry); todo.length;) {
      const name = todo.pop()!;
      const file = path.join(OUT, name);
      if (keep.has(name) || !fs.existsSync(file)) continue;
      keep.add(name);
      todo.push(...names(fs.readFileSync(file, 'utf8')));
    }
  } catch { /* no git here, or no build committed yet */ }
  return keep;
}

/** Game build: move maps out of static/ and record the three.js names the bundle uses. */
function gameBuildHelpers(): Plugin {
  return {
    name: 'spd-game-build',
    apply: 'build',
    async generateBundle(_opts, bundle) {
      const names = new Set<string>();
      for (const c of Object.values(bundle)) {
        if (c.type !== 'chunk') continue;
        // With `output.paths: { three: './torchworn-three.js' }`, Rollup keys importedBindings under the mapped path.
        for (const key of ['three', './torchworn-three.js']) {
          for (const n of c.importedBindings[key] ?? []) if (n !== '*') names.add(n);
        }
      }
      // the game imports three as a namespace (`import * as THREE`), so also take every THREE.X it mentions
      for (const f of walk(path.resolve(__dirname, 'src'))) {
        for (const m of fs.readFileSync(f, 'utf8').matchAll(/THREE\.([A-Za-z_$][\w$]*)/g)) names.add(m[1]);
      }
      const real = new Set(Object.keys(await import('three')));
      const used = [...names].filter((n) => real.has(n)).sort(); // type-only names (THREE.ColorRepresentation) drop out
      fs.mkdirSync(MAPS, { recursive: true });
      fs.writeFileSync(NAMES, JSON.stringify(used, null, 1));
      // Tree-shaken ESM entry for torchworn-three.js; also populates globalThis.SpdThree for browser debug probes.
      const list = used.join(', ');
      fs.writeFileSync(
        THREE_ENTRY,
        `import { ${list} } from 'three';\nexport { ${list} };\nif (typeof globalThis !== 'undefined') globalThis.SpdThree = { ${list} };\n`
      );
    },
    writeBundle(opts, bundle) {
      const outDir = path.resolve(opts.dir ?? OUT);
      if (outDir !== OUT) return;
      fs.mkdirSync(MAPS, { recursive: true });
      const freshChunks = new Set(Object.keys(bundle));
      const lastBuild = committedChunks();
      for (const existing of fs.readdirSync(outDir)) {
        if (/^torchworn-chunk-.*\.js$/.test(existing) && !freshChunks.has(existing) && !lastBuild.has(existing)) {
          fs.unlinkSync(path.join(outDir, existing));
        }
      }
      for (const existing of fs.readdirSync(MAPS)) {
        if (/^torchworn-chunk-.*\.js\.map$/.test(existing) && !freshChunks.has(existing)) {
          fs.unlinkSync(path.join(MAPS, existing));
        }
      }
      for (const name of Object.keys(bundle)) {
        if (name.endsWith('.map')) fs.renameSync(path.join(outDir, name), path.join(MAPS, name));
      }
    },
  };
}

/** three build: refuse to start without the entry the game build writes, and keep its maps out of static/. */
function threeBuildHelpers(): Plugin {
  return {
    name: 'spd-three-build',
    apply: 'build',
    buildStart() {
      if (!fs.existsSync(THREE_ENTRY)) throw new Error('Run the game build first: it writes sourcemaps/three-entry.js');
    },
    writeBundle(opts, bundle) {
      const outDir = path.resolve(opts.dir ?? OUT);
      if (outDir !== OUT) return;
      fs.mkdirSync(MAPS, { recursive: true });
      for (const name of Object.keys(bundle)) {
        if (name.endsWith('.map')) fs.renameSync(path.join(outDir, name), path.join(MAPS, name));
      }
    },
  };
}

export default defineConfig(({ command }) => {
  const isBuild = command === 'build';
  const threeOnly = process.env.SPD_CHUNK === 'three';
  // Native ESM code-splitting is the default (TW-603); set SPD_FORMAT=iife only for legacy single-file probes.
  const esmSplit = process.env.SPD_FORMAT !== 'iife';
  return {
    plugins: threeOnly ? [threeBuildHelpers()] : [react(), gameBuildHelpers(), devFonts(), devDiagnostics()],
    define: {
      'process.env.NODE_ENV': JSON.stringify(isBuild ? 'production' : 'development'),
      __TORCHWORN_BUILD__: JSON.stringify(buildId()),
    },
    build: {
      outDir: OUT,
      emptyOutDir: false,
      target: 'es2020',
      minify: 'esbuild',
      sourcemap: 'hidden',
      cssCodeSplit: false,
      lib: threeOnly
        ? esmSplit
          ? { entry: THREE_ENTRY, formats: ['es'], fileName: () => 'torchworn-three.js' }
          : { entry: THREE_ENTRY, name: 'SpdThree', formats: ['iife'], fileName: () => 'torchworn-three.js' }
        : esmSplit
          ? {
              entry: path.resolve(__dirname, 'src/gameNightEntry.tsx'),
              formats: ['es'],
              fileName: () => 'torchworn.js',
            }
          : {
              entry: path.resolve(__dirname, 'src/gameNightEntry.tsx'),
              name: 'TorchwornUI',
              formats: ['iife'],
              fileName: () => 'torchworn.js',
            },
      rollupOptions: threeOnly
        ? {}
        : {
            external: ['three'],
            output: {
              ...(esmSplit
                ? {
                    paths: { three: './torchworn-three.js' },
                    chunkFileNames: 'torchworn-chunk-[name]-[hash].js',
                    manualChunks(id: string) {
                      if (id.includes('node_modules/react') || id.includes('node_modules/scheduler')) return 'react';
                      if (id.includes('socket.io') || id.includes('engine.io')) return 'socket';
                      return undefined;
                    },
                  }
                : {
                    globals: { three: 'SpdThree' },
                    inlineDynamicImports: true,
                  }),
              assetFileNames: (assetInfo) => {
                if (assetInfo.name && assetInfo.name.endsWith('.css')) return 'torchworn.css';
                return 'torchworn-[name][extname]';
              },
            },
          },
    },
  };
});
