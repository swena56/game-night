import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

/** `<version>+<short commit>` for diagnostics and repro snapshots (src/buildInfo.ts). */
function buildId(): string {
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
 * Two builds (polish plan phase 7), run in this order by `npm run build:bundle`:
 * 1. `vite build`: the game, as static/games/shattered.js + shattered.css, with three.js left out (read from the
 *    global SpdThree). It records every three.js name it needs in sourcemaps/three-names.json.
 * 2. `SPD_CHUNK=three vite build`: only those three.js names (sourcemaps/three-entry.js), as static/games/shattered-three.js.
 * app.js loads shattered-three.js before shattered.js (UI_EXTRA). three changes far less often than the game, so after
 * an update a returning player gets a 304 for it. Source maps are written outside the shipped folder, to
 * shattered-dungeon/sourcemaps/ (git-ignored), for reading stack traces from player reports.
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

/** Game build: move maps out of static/ and record the three.js names the bundle uses. */
function gameBuildHelpers(): Plugin {
  return {
    name: 'spd-game-build',
    apply: 'build',
    async generateBundle(_opts, bundle) {
      const names = new Set<string>();
      for (const c of Object.values(bundle)) {
        if (c.type === 'chunk') for (const n of c.importedBindings.three ?? []) if (n !== '*') names.add(n);
      }
      // the game imports three as a namespace (`import * as THREE`), so also take every THREE.X it mentions
      for (const f of walk(path.resolve(__dirname, 'src'))) {
        for (const m of fs.readFileSync(f, 'utf8').matchAll(/THREE\.([A-Za-z_$][\w$]*)/g)) names.add(m[1]);
      }
      const real = new Set(Object.keys(await import('three')));
      const used = [...names].filter((n) => real.has(n)).sort(); // type-only names (THREE.ColorRepresentation) drop out
      fs.mkdirSync(MAPS, { recursive: true });
      fs.writeFileSync(NAMES, JSON.stringify(used, null, 1));
      // the three build's entry: exactly these names, so three tree-shakes as it did when it was bundled in
      fs.writeFileSync(THREE_ENTRY, `export { ${used.join(', ')} } from 'three';\n`);
    },
    writeBundle(_opts, bundle) {
      for (const name of Object.keys(bundle)) {
        if (name.endsWith('.map')) fs.renameSync(path.join(OUT, name), path.join(MAPS, name));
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
    writeBundle(_opts, bundle) {
      for (const name of Object.keys(bundle)) {
        if (name.endsWith('.map')) fs.renameSync(path.join(OUT, name), path.join(MAPS, name));
      }
    },
  };
}

export default defineConfig(({ command }) => {
  const isBuild = command === 'build';
  const threeOnly = process.env.SPD_CHUNK === 'three';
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
        ? { entry: THREE_ENTRY, name: 'SpdThree', formats: ['iife'], fileName: () => 'shattered-three.js' }
        : {
            entry: path.resolve(__dirname, 'src/gameNightEntry.tsx'),
            name: 'ShatteredDungeonUI',
            formats: ['iife'],
            fileName: () => 'shattered.js',
          },
      rollupOptions: threeOnly
        ? {}
        : {
            external: ['three'],
            output: {
              globals: { three: 'SpdThree' },
              assetFileNames: (assetInfo) => {
                if (assetInfo.name && assetInfo.name.endsWith('.css')) return 'shattered.css';
                return 'shattered-[name][extname]';
              },
            },
          },
    },
  };
});
