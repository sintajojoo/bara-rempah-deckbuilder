// Turn combat: BARA energy, hand/deck/discard/exhaust, enemy intents,
// statuses (Terbakar/Lemas/Rapuh) and the Racikan -> Bumbu Rahasia twist.
import { FAMILIES } from './config.js';
import { enemyIntent, spawnEnemy, ENEMIES } from './enemies.js';
import { makeCopy } from './cards.js';
import { sfx } from './audio.js';

export function floater(game, x, y, text, color = '#fff', size = 30) {
  game.combat.floaters.push({ x, y, text, color, size, t: 0 });
}
export function startCombat(game, defs) {
  const scale = 1 + game.act * 0.12 + (game.room > 30 ? 0.1 : 0);
  game.combat = {
    enemies: defs.map((d) => spawnEnemy(d, game.rng, d.name.includes('PENJAGA') ? 1 : scale)),
    hand: [], draw: game.rng.shuffle(game.deck.map((c) => makeCopy(c, c.up))),
    discard: [], exhaust: [], energy: 3, maxEnergy: 3,
    block: game.relics.some((r) => r.name === 'Lonceng Kapal') ? 8 : 0,
    turn: 1, blendFam: null, blendCount: 0, selected: -1,
    floaters: [], banner: '', bannerT: 0, playedThisTurn: 0, over: false,
  };
  if (game.relics.some((r) => r.name === 'Tungku Kecil')) game.combat.energy += 1;
  drawCards(game, game.relics.some((r) => r.name === 'Kompas Bintang') ? 6 : 5);
  game.screen = 'combat';
}
export function drawCards(game, n) {
  const c = game.combat;
  for (let i = 0; i < n; i++) {
    if (c.hand.length >= 10) break;
    if (!c.draw.length) { c.draw = game.rng.shuffle(c.discard); c.discard = []; }
    if (!c.draw.length) break;
    c.hand.push(c.draw.pop());
  }
}
export function damageEnemy(game, e, amount, label) {
  if (e.hp <= 0) return;
  let dmg = amount;
  if (e.vuln > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(e.block, dmg);
  e.block -= blocked; dmg -= blocked; e.hp -= dmg; e.flash = 1;
  floater(game, e.x, e.y - 90, label || `-${dmg + blocked}`, blocked && !dmg ? '#93c5fd' : '#ffd166', 34);
  if (e.hp <= 0) { floater(game, e.x, e.y - 130, 'TUMBANG!', '#4ade80', 30); game.kills++; if (e.elite) game.elitesKilled++; }
}
export function damagePlayer(game, amount) {
  const c = game.combat;
  const blocked = Math.min(c.block, amount);
  c.block -= blocked;
  const dmg = amount - blocked;
  game.hp -= dmg;
  floater(game, 170, 330, dmg ? `-${dmg} HP` : 'DITAHAN!', dmg ? '#ff6b6b' : '#93c5fd', 32);
  if (dmg) sfx.hurt();
}
function checkBlend(game, fam) {
  const c = game.combat;
  if (c.blendFam === fam) c.blendCount++; else { c.blendFam = fam; c.blendCount = 1; }
  if (c.blendCount < 3) return;
  c.blendCount = 0; c.blendFam = null;
  const bonus = game.relics.some((r) => r.name === 'Botol Bara') ? 4 : 0;
  c.banner = `BUMBU RAHASIA ${FAMILIES[fam].name}! ${FAMILIES[fam].blend}`;
  c.bannerT = 2.4; sfx.blend();
  const alive = c.enemies.filter((e) => e.hp > 0);
  if (fam === 'cabai') alive.forEach((e) => { e.burn += 3; damageEnemy(game, e, 8 + bonus, `BUMBU -${8 + bonus}`); });
  if (fam === 'kunyit') { c.block += 12; game.hp = Math.min(game.maxHp, game.hp + 6); floater(game, 170, 280, '+12 PERISAI +6 HP', '#4ade80', 28); }
  if (fam === 'lada') { alive.forEach((e) => { e.weak += 1; }); drawCards(game, 2); }
  if (fam === 'cengkeh') { c.energy += 1; c.discard.push(...c.hand); c.hand = []; drawCards(game, 5); }
}
export function playCard(game, handIdx, targetIdx = 0) {
  const c = game.combat, card = c.hand[handIdx];
  if (!card || c.over || card.cost > c.energy) return false;
  const alive = c.enemies.filter((e) => e.hp > 0);
  if (!alive.length) return false;
  let target = c.enemies[targetIdx];
  if (!target || target.hp <= 0) target = alive[0];
  c.energy -= card.cost;
  c.hand.splice(handIdx, 1);
  c.selected = -1; c.playedThisTurn++;
  sfx.card();
  let dmg = card.dmg;
  if (dmg && c.playedThisTurn === 1 && game.relics.some((r) => r.name === 'Lesung Batu')) dmg += 2;
  const targets = card.all ? alive : [target];
  if (dmg) { targets.forEach((e) => damageEnemy(game, e, dmg)); sfx.hit(); }
  if (card.burn) targets.forEach((e) => { e.burn += card.burn; floater(game, e.x, e.y - 150, `TERBAKAR ${card.burn}`, '#fb923c', 24); });
  if (card.weak) targets.forEach((e) => { e.weak += card.weak; });
  if (card.vuln) targets.forEach((e) => { e.vuln += card.vuln; });
  if (card.block) { c.block += card.block; sfx.block(); floater(game, 170, 300, `+${card.block} PERISAI`, '#93c5fd', 26); }
  if (card.heal) { game.hp = Math.min(game.maxHp, game.hp + card.heal); floater(game, 170, 260, `+${card.heal} HP`, '#4ade80', 26); }
  if (card.energy) c.energy += card.energy;
  if (card.draw) drawCards(game, card.draw);
  (card.exhaust ? c.exhaust : c.discard).push(card);
  checkBlend(game, card.fam);
  return true;
}
export function useJamu(game, idx) {
  const c = game.combat, jamu = game.jamu[idx];
  if (!jamu || !c || c.over) return;
  game.jamu.splice(idx, 1);
  const fx = jamu.fx;
  if (fx.energy) c.energy += fx.energy;
  if (fx.heal) game.hp = Math.min(game.maxHp, game.hp + fx.heal);
  if (fx.block) c.block += fx.block;
  if (fx.draw) drawCards(game, fx.draw);
  if (fx.burnAll) c.enemies.filter((e) => e.hp > 0).forEach((e) => { e.burn += fx.burnAll; });
  if (fx.dmgAll) c.enemies.filter((e) => e.hp > 0).forEach((e) => damageEnemy(game, e, fx.dmgAll));
  c.banner = `${jamu.name}: ${jamu.text}`; c.bannerT = 1.8; sfx.coin();
}
export function endTurn(game) {
  const c = game.combat;
  if (c.over) return;
  sfx.turn();
  c.discard.push(...c.hand); c.hand = []; c.selected = -1;
  c.blendFam = null; c.blendCount = 0; c.playedThisTurn = 0;
  for (const e of c.enemies) {
    if (e.hp <= 0 || game.hp <= 0) continue;
    if (e.burn > 0) { damageEnemy(game, e, e.burn, `TERBAKAR -${e.burn}`); e.burn--; if (e.hp <= 0) continue; }
    const intent = enemyIntent(e);
    e.lunge = 1;
    if (intent.kind === 'atk') damagePlayer(game, intent.n);
    else if (intent.kind === 'def') { e.block += intent.n; floater(game, e.x, e.y - 120, `+${intent.n} PERISAI`, '#93c5fd', 24); }
    else if (intent.kind === 'buff') { e.strength += intent.n; floater(game, e.x, e.y - 120, `KUAT +${intent.n}`, '#f0abfc', 24); }
    else if (intent.kind === 'debuff') { c.weakPlayer = (c.weakPlayer || 0) + intent.n; floater(game, 170, 300, `LEMAS ${intent.n}`, '#f0abfc', 26); }
    else if (intent.kind === 'summon' && c.enemies.filter((x) => x.hp > 0).length < 3) {
      const pool = ENEMIES.filter((d) => d.act === game.act && !d.elite);
      c.enemies.push(spawnEnemy(game.rng.pick(pool), game.rng));
      floater(game, e.x, e.y - 140, 'BANTUAN DATANG!', '#f0abfc', 26);
    }
    e.intentIdx++;
    if (e.weak > 0) e.weak--;
    if (e.vuln > 0) e.vuln--;
  }
  c.turn++;
  c.block = game.relics.some((r) => r.name === 'Perisai Rotan') ? Math.floor(c.block / 2) : 0;
  c.energy = c.maxEnergy;
  drawCards(game, 5);
}
