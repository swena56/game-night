// Daily games spanning midnight are credited to their pinned UTC puzzle date.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const src = fs.readFileSync('static/games/safecracker.js', 'utf8');
const code = src.slice(src.indexOf('  const day ='), src.indexOf('  function paintNotes()'));
const RealDate = Date;
class FixedDate extends RealDate {
  constructor(...args) { super(...(args.length ? args : ['2026-01-01T00:30:00Z'])); }
  static now() { return RealDate.parse('2026-01-01T00:30:00Z'); }
}
let saved = JSON.stringify({last:'2025-12-30', streak:2});
const context = {Date:FixedDate, S:{phase:'over',me:{spectator:false}}, Kit:{callout(){}},
  localStorage:{getItem:() => saved, setItem:(_key, value) => {saved = value;}}};
vm.createContext(context);
vm.runInContext(code, context);
assert.equal(context.dailyStreak({daily:true,dailyDate:'2025-12-31'}), 3);
assert.deepEqual(JSON.parse(saved), {last:'2025-12-31',streak:3});
assert.equal(context.dailyStreak({daily:true,dailyDate:'2025-12-31'}), 3);
assert.equal(context.dailyStreak({daily:true,dailyDate:'2026-01-01'}), 4);
context.dailyStreak({daily:true,dailyDate:'2025-12-31'});
assert.deepEqual(JSON.parse(saved), {last:'2026-01-01',streak:4}, 'older puzzle cannot roll streak backward');
console.log('Safecracker pinned daily streak checks passed');
