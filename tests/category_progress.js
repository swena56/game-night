const assert = require('assert');
const fs = require('fs');
let mem = {};
global.load = (k) => mem[k] ? JSON.parse(mem[k]) : null;
global.store = (k, v) => { mem[k] = JSON.stringify(v); };
global.GAME_CATALOG = { categories: [['cards', 'Cards'], ['dice', 'Dice']], games: [
  { id: 'cards1', name: 'Cards One', category: 'cards', unlockLevel: 1 },
  { id: 'cards2', name: 'Cards Two', category: 'cards', unlockLevel: 2 },
  { id: 'cards3', name: 'Cards Three', category: 'cards', unlockLevel: 3 },
  { id: 'dice2', name: 'Dice Two', category: 'dice', unlockLevel: 2 },
] };
global.SOLO_GAMES = [['cards1', 'Cards One'], ['cards2', 'Cards Two']];
eval(fs.readFileSync('static/profile.js', 'utf8') + ';global.Profile = Profile;');
const player = { id: 'me', bot: null, won: false, score: null };
const state = { code: 'TEST', phase: 'over', me: { id: 'me' }, games: [],
  players: [{ id: 'me', badges: {} }], history: [{ game: 'cards1', icon: '', name: 'Cards One', at: 1, secs: 0, players: [player] }] };
assert.equal(Profile.categoryLevels().cards, 1);
Profile.onState(state);
assert.equal(load('gn.profile').categoryXp.cards, 40);
assert.equal(load('gn.profile').categoryXp.dice, undefined);
Profile.onState(state);
assert.equal(load('gn.profile').categoryXp.cards, 40);
const p = load('gn.profile'); p.categoryXp.cards = 79; store('gn.profile', p);
state.history[0].at = 2;
const news = Profile.onState(state);
assert.equal(Profile.categoryLevels().cards, 2);
assert(news.some((n) => n.includes('Cards Two')));
assert.equal(load('gn.profile').categoryXp.cards, 89);
// A badge earned during play is credited on completion, and a late badge only once.
state.phase = 'playing'; state.players[0].badges = { 'cards1:ace': 1 };
Profile.onState(state);
assert.equal(load('gn.profile').categoryXp.cards, 89);
state.phase = 'over'; state.history[0].at = 3;
Profile.onState(state);
assert.equal(load('gn.profile').categoryXp.cards, 124);
state.players[0].badges['cards1:ace'] = 2;
Profile.onState(state);
assert.equal(load('gn.profile').categoryXp.cards, 134);
Profile.onState(state);
assert.equal(load('gn.profile').categoryXp.cards, 134);
const fromReport = Profile.unlockNextGame('cards1');
assert.equal(fromReport.id, 'cards3');
assert(Profile.unlockedGames().includes('cards3'));
assert.equal(Profile.unlockNextGame('cards1').id, 'dice2');
assert.equal(Profile.unlockNextGame('cards1'), null);
console.log('Category XP and unlock checks passed');
