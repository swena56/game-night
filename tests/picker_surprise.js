// Exercise surprise eligibility and the real lobby action wiring.
const { JSDOM } = require('jsdom');
const fs = require('fs');
const assert = require('assert');
const dom = new JSDOM('<input id="pickerFind"><button id="gameChosen"></button>', { runScripts: 'outside-only' });
const w = dom.window;
w.eval(`
  const mem = {};
  function load(k) { return mem[k] ?? null; }
  function store(k, v) { mem[k] = v; }
  const $ = (s) => document.querySelector(s);
  const SOLO_BOTS = {}, SOLO_GAMES = [], CATEGORIES = [];
  const Profile = { unlockedGames: () => [], categoryLevels: () => ({}) };
  let S, actions = [], messages = [];
  function act(type, data) { actions.push({ type, data }); }
  function quiet() {}
  function toast(message) { messages.push(message); }
` + fs.readFileSync('static/shell/lobby.js', 'utf8') + `
  window.test = { surpriseGames, surpriseLobbyGame, store,
    state: (s) => { S = s; }, actions, messages };
`);
const t = w.test;
const games = [
  { id: 'current', name: 'Current', category: 'dice', min: 1, max: 4 },
  { id: 'cards', name: 'Card Fun', category: 'cards', family: 'Tricks', min: 2, max: 4 },
  { id: 'hidden', name: 'Hidden', category: 'cards', min: 1, max: 4 },
  { id: 'large', name: 'Big Game', category: 'cards', min: 4, max: 6 },
];
const ids = (query = '') => Array.from(t.surpriseGames(games, 2, 'current', query), g => g.id);
t.store('hiddenGames', ['hidden']);
assert.deepStrictEqual(ids(), ['cards']);
assert.deepStrictEqual(ids('tricks'), ['cards']);
assert.deepStrictEqual(ids('hidden'), []);
t.store('pickerKind', 'dice'); assert.deepStrictEqual(ids(), []);
t.store('pickerKind', 'cards'); t.store('pickerFeedback', 'none'); t.store('feedbackGames', ['cards']);
assert.deepStrictEqual(ids(), []);
t.store('pickerFeedback', null);
const state = { host: 'a', me: { id: 'a' }, players: [{ id: 'a' }, { id: 'b' }], games, gameId: 'current' };
t.state(state); t.surpriseLobbyGame();
assert.strictEqual(t.actions[0].type, 'settings');
assert.strictEqual(t.actions[0].data.settings.game, 'cards');
state.me.id = 'b'; t.surpriseLobbyGame();
assert.strictEqual(t.actions[1].type, 'wish');
assert.strictEqual(t.actions[1].data.game, 'cards');
state.players[1].wish = 'cards'; t.surpriseLobbyGame();
assert.strictEqual(t.actions.length, 2);
assert.match(t.messages.at(-1), /filters or player count/);
console.log('surprise picker: all checks passed');
