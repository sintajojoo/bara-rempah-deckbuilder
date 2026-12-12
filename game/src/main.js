// BARA REMPAH — roguelike deckbuilder. Run flow: menu -> sea map (45 rooms,
// 3 acts) -> combat / draft / shop / rest / event -> boss -> score screen.
// Twist: 3 cards of one spice family in a turn = Bumbu Rahasia.
import { W, H } from './config.js';
import { makeRng } from './random.js';
import { CARDS, STARTER_DECK, cardByName, makeCopy } from './cards.js';
import { ENEMIES, BOSS } from './enemies.js';
import { RELICS, JAMU, EVENTS } from './relics.js';
import { generateMap } from './map-gen.js';
import { startCombat, playCard, endTurn, useJamu } from './combat.js';
import { draw } from './render.js';
import { stageShot } from './shots.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('game');
canvas.width = W; canvas.height = H;
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || 412;

function newGame() {
  const rng = makeRng(seed);
  return {
    ctx: canvas.getContext('2d'), screen: 'menu', seed, rng,
    hp: 70, maxHp: 70, gold: 75, act: 0, room: 0,
    deck: STARTER_DECK.map((n) => makeCopy(cardByName(n))),
    relics: [], jamu: [JAMU[1]], map: generateMap(rng),
    curNode: null, avail: new Set(), combat: null, draft: [], choice: null,
    overlay: null, mouse: { x: -99, y: -99 }, hit: [],
    kills: 0, elitesKilled: 0, lastGold: 0, score: 0, toast: '', toastT: 0,
  };
}
let game = newGame();
function toast(msg) { game.toast = msg; game.toastT = 2.6; }
export function computeScore(g, win) {
  return g.room * 40 + g.kills * 25 + g.elitesKilled * 150 + (win ? 1000 : 0) +
    Math.max(0, g.hp) * 10 + g.gold + g.relics.length * 60 +
    (g.relics.some((r) => r.name === 'Mahkota Pala') ? 500 : 0);
}
function gainRelic() {
  const pool = RELICS.filter((r) => !game.relics.includes(r));
  if (!pool.length) { game.gold += 75; return '+75 emas (pusaka habis)'; }
  const r = game.rng.pick(pool);
  game.relics.push(r);
  if (r.name === 'Gelang Akar') { game.maxHp += 10; game.hp += 10; }
  return `Pusaka: ${r.icon} ${r.name} — ${r.text}`;
}
function setAvailFrom(node) {
  game.avail = new Set();
  if (node.row < 14) node.edges.forEach((col) => game.avail.add(`${node.act}:${node.row + 1}:${col}`));
  else if (node.act < 2) game.map[node.act + 1][0].forEach((n) => game.avail.add(`${n.act}:0:${n.col}`));
}
function openMap() { game.screen = 'map'; }
function afterRoom() {
  if (game.curNode && game.curNode.type === 'boss') return;
  if (game.curNode) setAvailFrom(game.curNode);
  openMap();
}
function pickEnemies(node) {
  const pool = ENEMIES.filter((e) => e.act === game.act && !e.elite);
  const elites = ENEMIES.filter((e) => e.act === game.act && e.elite);
  if (node.type === 'boss') return [BOSS];
  if (node.type === 'elite') return [game.rng.pick(elites.length ? elites : pool), game.rng.pick(pool)];
  const n = game.room < 3 ? 1 : game.rng.chance(0.55) ? 2 : 1;
  return Array.from({ length: n }, () => game.rng.pick(pool));
}
function enterNode(node) {
  game.curNode = node; node.visited = true;
  game.act = node.act;
  game.room = Math.min(45, node.act * 15 + node.row + 1);
  game.avail = new Set();
  if (game.relics.some((r) => r.name === 'Kendi Air')) game.hp = Math.min(game.maxHp, game.hp + 2);
  if (node.type === 'fight' || node.type === 'elite' || node.type === 'boss') {
    startCombat(game, pickEnemies(node));
    toast(node.type === 'boss' ? 'PENJAGA GUNUNG API!' : node.type === 'elite' ? 'ELITE! Intent musuh terbaca di atas kepala' : 'Pertarungan! 3 rempah sejenis = Bumbu Rahasia');
    return;
  }
  if (node.type === 'rest') {
    game.choice = { title: 'Pelabuhan Tenang', text: 'Karavan berlabuh. Tungku menyala, laut diam.', options: [
      { label: `Istirahat — sembuh ${Math.round(game.maxHp * 0.3)} HP`, fn: () => { game.hp = Math.min(game.maxHp, game.hp + Math.round(game.maxHp * 0.3)); toast('Sembuh! Lanjut berlayar'); } },
      { label: 'Upgrade 1 kartu acak (+)', fn: () => { const c = game.deck.find((x) => !x.up); if (c) { Object.assign(c, makeCopy(cardByName(c.name.replace('+', '')), true)); toast(`Upgrade: ${c.name}`); } } },
      { label: 'Masak besar — +1 Jamu acak', fn: () => { const j = game.rng.pick(JAMU); game.jamu.push(j); toast(`Dapat ${j.name}`); } },
    ] };
    game.screen = 'choice'; return;
  }
  if (node.type === 'shop') {
    const discount = game.relics.some((r) => r.name === 'Saringan Emas') ? 0.75 : 1;
    const cards = game.rng.shuffle([...CARDS]).slice(0, 3).map((c) => makeCopy(c));
    game.choice = { title: 'Pasar Rempah', text: `Emasmu ${game.gold}. Klik kartu untuk membeli, atau pilihan di bawah.`, cards,
      prices: cards.map((c) => Math.round((45 + c.cost * 25) * discount)),
      options: [
        { label: 'Beli Pusaka acak — 150 emas', fn: () => { if (game.gold >= 150) { game.gold -= 150; toast(gainRelic()); } else toast('Emas tidak cukup'); return 'stay'; } },
        { label: 'Beli Jamu acak — 45 emas', fn: () => { if (game.gold >= 45) { game.gold -= 45; const j = game.rng.pick(JAMU); game.jamu.push(j); toast(`Dapat ${j.name}`); } else toast('Emas tidak cukup'); return 'stay'; } },
        { label: 'Hapus 1 kartu dari deck — 60 emas', fn: () => { if (game.gold >= 60 && game.deck.length > 5) { game.gold -= 60; const i = game.deck.findIndex((c) => c.cost === 0) >= 0 ? game.deck.findIndex((c) => c.cost === 0) : 0; toast(`Hapus ${game.deck[i].name}`); game.deck.splice(i, 1); } else toast('Tidak bisa'); return 'stay'; } },
        { label: 'Selesai belanja ▸', fn: () => {} },
      ] };
    game.screen = 'choice'; return;
  }
  if (node.type === 'treasure') {
    game.choice = { title: 'Harta Karang', text: 'Peti tua tersangkut di karang, penuh pusaka.', options: [
      { label: 'Ambil Pusaka', fn: () => toast(gainRelic()) },
      { label: 'Ambil emas saja (+90)', fn: () => { game.gold += 90; toast('+90 emas'); sfx.coin(); } },
    ] };
    game.screen = 'choice'; return;
  }
  const ev = game.rng.pick(EVENTS);
  game.choice = { title: `? ${ev.title}`, text: ev.text, options: ev.options.map((o) => ({ label: o.label, fn: () => applyEvent(o) })) };
  game.screen = 'choice';
}
function applyEvent(o) {
  if (o.cost && game.gold < o.cost) { toast('Emas tidak cukup'); return; }
  if (o.cost) game.gold -= o.cost;
  if (o.gain === 'relic') toast(gainRelic());
  else if (o.gain === 'heal14') { game.hp = Math.min(game.maxHp, game.hp + 14); toast('Sembuh 14'); }
  else if (o.gain === 'remove') { if (game.deck.length > 5) { const i = 0; toast(`Hapus ${game.deck[i].name}`); game.deck.splice(i, 1); } }
  else if (o.gain === 'maxhp6') { game.maxHp += 6; game.hp += 6; toast('HP maks +6'); }
  else if (o.gain === 'gold60hurt6') { game.gold += 60; game.hp -= 6; toast('+60 emas, -6 HP'); }
  else if (o.gain === 'jamu') { game.jamu.push(JAMU[5]); toast('Dapat Jamu Raja'); }
  else if (o.gain === 'upgrade') { const c = game.deck.find((x) => !x.up); if (c) { Object.assign(c, makeCopy(cardByName(c.name.replace('+', '')), true)); toast(`Upgrade ${c.name}`); } }
  checkDeath();
}
function checkDeath() {
  if (game.hp <= 0 && game.screen !== 'dead') { game.score = computeScore(game, false); game.screen = 'dead'; return true; }
  return false;
}
function checkCombatEnd() {
  if (game.screen !== 'combat' || !game.combat || game.combat.over) return;
  if (checkDeath()) { game.combat.over = true; return; }
  if (game.combat.enemies.every((e) => e.hp <= 0)) {
    game.combat.over = true;
    const wasBoss = game.curNode && game.curNode.type === 'boss';
    const wasElite = game.curNode && game.curNode.type === 'elite';
    game.lastGold = game.rng.int(18, 34) + (wasElite ? 40 + (game.relics.some((r) => r.name === 'Sabit Perak') ? 40 : 0) : 0);
    game.gold += game.lastGold; sfx.coin();
    if (wasBoss) { game.score = computeScore(game, true); game.screen = 'finish'; return; }
    if (wasElite) toast(gainRelic());
    if (game.rng.chance(0.35)) { const j = game.rng.pick(JAMU); game.jamu.push(j); }
    game.draft = game.rng.shuffle([...CARDS]).slice(0, 3).map((c) => makeCopy(c, game.rng.chance(0.12)));
    game.screen = 'draft';
  }
}
function startRun() {
  game = newGame();
  game.map[0][0].forEach((n) => game.avail.add(`0:0:${n.col}`));
  game.screen = 'map';
  toast('Pilih ruangan pertama di Babak 1 — Jalur Karang');
}
function handleHit(h) {
  if (!h) return;
  const c = game.combat;
  if (h.id === 'start' || h.id === 'restart') startRun();
  else if (h.id === 'node') enterNode(h.data);
  else if (h.id === 'endturn') { endTurn(game); checkCombatEnd(); }
  else if (h.id === 'jamu') { useJamu(game, h.data); checkCombatEnd(); }
  else if (h.id === 'card') {
    const card = c.hand[h.data];
    if (!card) return;
    if (card.cost > c.energy) { toast('BARA tidak cukup!'); return; }
    const needsTarget = card.dmg > 0 && !card.all && c.enemies.filter((e) => e.hp > 0).length > 1;
    if (needsTarget && c.selected !== h.data) { c.selected = h.data; toast('Klik musuh target'); }
    else { playCard(game, h.data, c.enemies.findIndex((e) => e.hp > 0)); checkCombatEnd(); }
  }
  else if (h.id === 'enemy') {
    if (c.selected >= 0) { playCard(game, c.selected, h.data); checkCombatEnd(); }
  }
  else if (h.id === 'draft') { game.deck.push(game.draft[h.data]); toast(`Masuk deck: ${game.draft[h.data].name} (deck ${game.deck.length})`); afterRoom(); }
  else if (h.id === 'skipdraft') afterRoom();
  else if (h.id === 'choice') {
    const stay = game.choice.options[h.data].fn();
    if (game.screen === 'choice' && stay !== 'stay') afterRoom();
    else if (game.choice && game.choice.title.includes('Pasar')) game.choice.text = `Emasmu ${game.gold}. Klik kartu untuk membeli, atau pilihan di bawah.`;
  }
  else if (h.id === 'choicecard') {
    const price = game.choice.prices[h.data];
    if (game.gold >= price) { game.gold -= price; game.deck.push(game.choice.cards[h.data]); toast(`Beli ${game.choice.cards[h.data].name}`); game.choice.cards.splice(h.data, 1); game.choice.prices.splice(h.data, 1); sfx.coin(); }
    else toast('Emas tidak cukup');
  }
}
function toGameCoords(ev) {
  const r = canvas.getBoundingClientRect();
  return { x: (ev.clientX - r.left) * W / r.width, y: (ev.clientY - r.top) * H / r.height };
}
canvas.addEventListener('pointermove', (ev) => { game.mouse = toGameCoords(ev); });
canvas.addEventListener('pointerdown', (ev) => {
  const p = toGameCoords(ev); game.mouse = p;
  if (game.overlay) { game.overlay = null; return; }
  const hits = [...game.hit].reverse();
  handleHit(hits.find((h) => p.x >= h.x && p.x <= h.x + h.w && p.y >= h.y && p.y <= h.y + h.h));
});
window.addEventListener('keydown', (ev) => {
  const k = ev.key.toLowerCase();
  if (k === 'escape') { game.overlay = null; return; }
  if (k === 'm' && game.screen === 'combat') { game.overlay = game.overlay === 'map' ? null : 'map'; return; }
  if (k === 'd' && game.screen !== 'menu') { game.overlay = game.overlay === 'deck' ? null : 'deck'; return; }
  if (game.screen === 'menu' && (k === ' ' || k === 'enter')) { startRun(); return; }
  if (game.screen !== 'combat' || game.overlay) return;
  if (k === ' ') { ev.preventDefault(); endTurn(game); checkCombatEnd(); }
  const idx = Number(k) - 1;
  if (idx >= 0 && idx < 9) handleHit({ id: 'card', data: idx });
});
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (game.toastT > 0) game.toastT -= dt;
  const c = game.combat;
  if (c) {
    if (c.bannerT > 0) c.bannerT -= dt;
    c.floaters = c.floaters.filter((f) => (f.t += dt) < 1.5);
    c.enemies.forEach((e) => { e.flash = Math.max(0, e.flash - dt * 3); e.lunge = Math.max(0, e.lunge - dt * 2.4); });
  }
  draw(game);
  requestAnimationFrame(frame);
}
if (params.get('shot')) stageShot(game, params.get('shot'), { enterNode, computeScore });
requestAnimationFrame(frame);
document.getElementById('status').textContent = 'BARA REMPAH siap: klik MULAI RUN.';
