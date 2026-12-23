/**
 * Static asset audit for Torchworn's 3D models (dev diagnostic, not a gate).
 *
 * Lists every raw Three.js primitive constructor used under src/render, grouped by file, and
 * flags the ones that can show up as exposed placeholder geometry in gameplay (plain Box,
 * Cylinder, Sphere, Dodecahedron, Octahedron, Cone, Torus, Plane). Models built from
 * BevelBox / SmoothSphere / SmoothCylinder / lathe / part (modelKit.ts) are the purpose-built
 * path and are counted separately.
 *
 * Usage: npx tsx scripts/assetAudit.ts [--json <file>]
 */
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const ROOT = join(import.meta.dirname, '..');
const RENDER = join(ROOT, 'src', 'render');

const PRIMITIVES = [
  'BoxGeometry',
  'CylinderGeometry',
  'SphereGeometry',
  'DodecahedronGeometry',
  'OctahedronGeometry',
  'IcosahedronGeometry',
  'ConeGeometry',
  'TorusGeometry',
  'PlaneGeometry',
  'CircleGeometry',
  'RingGeometry',
] as const;

const PURPOSE_BUILT = ['BevelBox', 'RoundedBoxGeometry', 'SmoothSphere', 'SmoothCylinder', 'SmoothTorus', 'lathe'] as const;

export interface AuditRow {
  file: string;
  primitives: Record<string, number>;
  purposeBuilt: number;
  total: number;
}

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (name.endsWith('.ts') || name.endsWith('.tsx')) out.push(p);
  }
  return out;
}

export function auditSource(file: string, src: string): AuditRow {
  const primitives: Record<string, number> = {};
  let total = 0;
  for (const p of PRIMITIVES) {
    const n = src.match(new RegExp(`new (?:THREE\\.)?${p}\\(`, 'g'))?.length ?? 0;
    if (n) {
      primitives[p] = n;
      total += n;
    }
  }
  let purposeBuilt = 0;
  for (const p of PURPOSE_BUILT) {
    purposeBuilt += src.match(new RegExp(`new ${p}\\(|\\b${p}\\(`, 'g'))?.length ?? 0;
  }
  return { file: relative(ROOT, file), primitives, purposeBuilt, total };
}

function main(): void {
  const rows = walk(RENDER)
    .map((f) => auditSource(f, readFileSync(f, 'utf8')))
    .filter((r) => r.total > 0 || r.purposeBuilt > 0)
    .sort((a, b) => b.total - a.total);
  const totals = rows.reduce(
    (acc, r) => ({ raw: acc.raw + r.total, built: acc.built + r.purposeBuilt }),
    { raw: 0, built: 0 }
  );
  console.log('Raw primitive constructors vs purpose-built model helpers, src/render');
  console.log(`raw=${totals.raw}  purposeBuilt=${totals.built}`);
  console.log('');
  for (const r of rows) {
    const detail = Object.entries(r.primitives).map(([k, v]) => `${k.replace('Geometry', '')}×${v}`).join(' ');
    console.log(`${String(r.total).padStart(4)} raw  ${String(r.purposeBuilt).padStart(4)} built  ${r.file}  ${detail}`);
  }
  const jsonIdx = process.argv.indexOf('--json');
  if (jsonIdx >= 0 && process.argv[jsonIdx + 1]) {
    writeFileSync(process.argv[jsonIdx + 1], JSON.stringify({ totals, rows }, null, 2));
    console.log(`\nwrote ${process.argv[jsonIdx + 1]}`);
  }
}

if (import.meta.url === `file://${process.argv[1]}`) main();
