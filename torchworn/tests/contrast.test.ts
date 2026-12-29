/** Every text colour can be read on every panel colour (TW-304): WCAG AA asks 4.5 to 1 for normal text. */
import { readdirSync, readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

const css = readdirSync('src/ui').filter((f) => f.endsWith('.css')).map((f) => readFileSync(`src/ui/${f}`, 'utf8')).join('\n');
const hex = new Map([...css.matchAll(/--([a-z0-9-]+):\s*(#[0-9a-f]{6})\s*;/g)].map((m) => [m[1], m[2]]));
const light = (h: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a: string, b: string) => {
  const [hi, lo] = [light(a), light(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
const used = [...new Set([...css.matchAll(/(?<![a-z-])color:\s*var\(--([a-z0-9-]+)\)/g)].map((m) => m[1]))].filter((n) => hex.has(n));

it('finds the colours it is meant to check', () => {
  expect(used).toEqual(expect.arrayContaining(['bone', 'bone-2', 'bone-3', 'gold-hi']));
});

it.each(['ob-0', 'ob-1', 'ob-2'])('text colours on %s', (panel) => {
  // dark text belongs on a bright button, not on a panel
  const poor = used.filter((n) => light(hex.get(n)!) > 0.05).map((n) => [n, +ratio(hex.get(n)!, hex.get(panel)!).toFixed(2)] as const).filter(([, r]) => r < 4.5);
  expect(poor).toEqual([]);
});

it('text and background set together can be told apart', () => {
  const poor: string[] = [];
  for (const [, selector, body] of css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const text = /(?:^|[;\s])color:\s*var\(--([a-z0-9-]+)\)/.exec(body)?.[1];
    const back = /(?:^|[;\s])background(?:-color)?:\s*var\(--([a-z0-9-]+)\)\s*(?:;|$)/.exec(body)?.[1];
    if (!text || !back || !hex.has(text) || !hex.has(back)) continue;
    const r = ratio(hex.get(text)!, hex.get(back)!);
    if (r < 4.5) poor.push(`${selector.trim()}: ${text} on ${back} ${r.toFixed(1)}`);
  }
  expect(poor).toEqual([]);
});
