// Deterministic screenshot staging (?shot=cover|map|draft|finish): real
// game states, frozen for the camera. Cover = elite combat, act 2.
import { CARDS, cardByName, makeCopy } from './cards.js';
import { ENEMIES } from './enemies.js';
import { RELICS, JAMU } from './relics.js';
import { startCombat } from './combat.js';

export function stageShot(game, shot, helpers) {
  const { enterNode } = helpers;
  game.relics = RELICS.slice(0, 5);
  game.jamu = [JAMU[0], JAMU[3]];
  game.gold = 132;
  if (shot === 'map') {
    game.act = 1; game.room = 23; game.hp = 47;
    const rows = game.map[1];
    for (let r = 0; r <= 7; r++) rows[r].forEach((n) => { n.visited = r < 7; });
    game.curNode = rows[7][1] || rows[7][0];
    game.curNode.visited = true;
    game.avail = new Set(game.curNode.edges.map((col) => `1:8:${col}`));
    game.map[0].flat().forEach((n) => { n.visited = true; });
    game.screen = 'map';
    return;
  }
  if (shot === 'draft') {
    game.act = 1; game.room = 24; game.hp = 44;
    game.lastGold = 38;
    game.draft = ['Mercon Cabai', 'Tembok Kunyit', 'Rempah Langka'].map((n) => makeCopy(cardByName(n)));
    game.deck = game.deck.concat(['Sambal Terasi', 'Lada Putih', 'Kembang Lawang', 'Dabu-Dabu'].map((n) => makeCopy(cardByName(n))));
    game.curNode = game.map[1][8][0];
    game.screen = 'draft';
    return;
  }
  if (shot === 'finish') {
    game.act = 2; game.room = 45; game.hp = 31; game.gold = 214;
    game.kills = 41; game.elitesKilled = 6;
    game.relics = RELICS.slice(0, 7);
    game.deck = game.deck.concat(CARDS.slice(0, 8).map((c) => makeCopy(c)));
    game.score = helpers.computeScore(game, true);
    game.screen = 'finish';
    return;
  }
  // cover: elite combat act 2, blend one card from secret
  game.act = 1; game.room = 23; game.hp = 47;
  const rows = game.map[1];
  for (let r = 0; r < 7; r++) rows[r].forEach((n) => { n.visited = true; });
  game.curNode = rows[7][1] || rows[7][0];
  game.curNode.visited = true; game.curNode.type = 'elite';
  game.avail = new Set(game.curNode.edges.map((col) => `1:8:${col}`));
  game.map[0].flat().forEach((n) => { n.visited = true; });
  const kapten = ENEMIES.find((e) => e.name === 'Kapten Bajak Laut');
  const roh = ENEMIES.find((e) => e.name === 'Roh Badai');
  startCombat(game, [kapten, roh]);
  const c = game.combat;
  c.enemies[0].hp = 38; c.enemies[0].maxHp = 54; c.enemies[0].burn = 3; c.enemies[0].intentIdx = 1; // SERANG 14
  c.enemies[1].hp = 21; c.enemies[1].maxHp = 30; c.enemies[1].vuln = 2; c.enemies[1].intentIdx = 0; // LEMAS
  c.enemies[0].x = 500; c.enemies[0].y = 322; c.enemies[1].x = 782; c.enemies[1].y = 322;
  c.hand = ['Sambal Terasi', 'Rica-Rica', 'Jamu Kunyit', 'Lada Putih', 'Kembang Lawang'].map((n) => makeCopy(cardByName(n)));
  c.draw = Array.from({ length: 14 }, (_, i) => makeCopy(CARDS[i % CARDS.length]));
  c.discard = Array.from({ length: 6 }, (_, i) => makeCopy(CARDS[(i + 9) % CARDS.length]));
  c.exhaust = [makeCopy(cardByName('Ulek Terakhir'))];
  c.energy = 2; c.maxEnergy = 3; c.block = 9; c.turn = 3;
  c.blendFam = 'cabai'; c.blendCount = 2; c.selected = 1;
  c.floaters = [
    { x: 500, y: 215, text: '-12', color: '#ffd166', size: 38, t: 0.4 },
    { x: 782, y: 200, text: 'TERBAKAR 3', color: '#fb923c', size: 26, t: 0.2 },
  ];
  game.deck = game.deck.concat(CARDS.slice(10, 21).map((x) => makeCopy(x)));
}
