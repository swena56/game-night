/** The licence notices we owe are in the game, and none is missing for a package the game is built from (TW-601). */
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { MIT_PARTS } from '../src/ui/Credits';

const shown = MIT_PARTS.map(([, c]) => c).join('\n').toLowerCase();
const PACKAGES = ['three', 'react', 'react-dom', 'scheduler', 'socket.io-client', 'socket.io-parser', 'engine.io-client', 'engine.io-parser', '@socket.io/component-emitter'];

it.each(PACKAGES)('%s: its own copyright holder is named', (name) => {
  const text = readFileSync(`node_modules/${name}/LICENSE`, 'utf8');
  expect(text).toMatch(/Permission is hereby granted, free of charge/);
  // the holder, without the year, which differs between packages of one project
  const holder = /copyright (?:\(c\)|©) ?(?:\d{4}(?:-(?:\d{4}|present))? )?(.+)/i.exec(text)![1].trim().toLowerCase();
  expect(shown).toContain(holder.split(/ and | </)[0]);
});

it('a new dependency makes this fail until it is credited or listed here as server-only', () => {
  const deps = Object.keys(JSON.parse(readFileSync('package.json', 'utf8')).dependencies);
  expect(deps.filter((d) => !PACKAGES.includes(d)).sort()).toEqual(['socket.io', 'tsx']);
});
