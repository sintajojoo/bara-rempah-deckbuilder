// All canvas drawing. Cover contract: deck, hand, BARA energy, enemy
// intents and the room map readable in ONE frame at 768x480.
import { W, H, FAMILIES, ACTS, NODE_ICON, NODE_COLOR, NODE_LABEL } from './config.js';
import { enemyIntent } from './enemies.js';
import { nodeXY } from './map-gen.js';

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function txt(ctx, s, x, y, size = 18, color = '#f5efe0', align = 'left', bold = true) {
  ctx.font = `${bold ? '700' : '400'} ${size}px system-ui, sans-serif`;
  ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}
function hit(game, id, x, y, w, h, data) { game.hit.push({ id, x, y, w, h, data }); }
function panel(ctx, x, y, w, h, fill = 'rgba(13,20,48,0.88)', stroke = '#3b4a7a') {
  rr(ctx, x, y, w, h, 12); ctx.fillStyle = fill; ctx.fill();
  ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke();
}
export function drawBackground(ctx, game) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#101a3f'); g.addColorStop(0.55, '#173a5e'); g.addColorStop(1, '#0b2e3d');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // stars
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  for (let i = 0; i < 90; i++) { const x = (i * 173) % W, y = (i * 97) % 300; ctx.fillRect(x, y, i % 5 ? 2 : 3, 2); }
  const scenic = !game || ['combat','menu'].includes(game.screen);
  // moon + volcano silhouette with lava
  if (scenic) { ctx.fillStyle = '#fde68a'; ctx.beginPath(); ctx.arc(905, 105, 34, 0, 7); ctx.fill(); }
  if (scenic) { ctx.fillStyle = '#1c2447';
  ctx.beginPath(); ctx.moveTo(640, 470); ctx.lineTo(845, 215); ctx.lineTo(880, 215); ctx.lineTo(1080, 470); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ff5a1f'; ctx.beginPath(); ctx.ellipse(862, 218, 20, 7, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = '#ff7b33'; ctx.lineWidth = 5; ctx.beginPath();
  ctx.moveTo(858, 222); ctx.quadraticCurveTo(830, 320, 862, 430); ctx.stroke();
  ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(870, 222); ctx.quadraticCurveTo(905, 300, 895, 400); ctx.stroke(); }
  // sea waves + boat deck
  ctx.strokeStyle = 'rgba(94,234,212,0.35)'; ctx.lineWidth = 3;
  for (let r = 0; r < 4; r++) { ctx.beginPath(); for (let x = 0; x <= W; x += 32) ctx.lineTo(x, 478 + r * 22 + Math.sin(x / 55 + r * 2) * 5); ctx.stroke(); }
  if (!scenic) { ctx.fillStyle = 'rgba(10,30,50,0.55)'; ctx.fillRect(0, 560, W, 240); }
  ctx.fillStyle = '#4a2f1d'; if (scenic) ctx.fillRect(0, 560, game && game.screen==='menu' ? W : 990, 240);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 2;
  for (let x = 0; scenic && x < 990; x += 82) { ctx.beginPath(); ctx.moveTo(x, 560); ctx.lineTo(x - 30, 800); ctx.stroke(); }
  ctx.fillStyle = '#6b4429'; if (scenic) ctx.fillRect(0, 552, 990, 12);
  // spice sacks + lanterns on deck
  const sackCols = ['#e63b2e', '#f2b705', '#3fae5a', '#9b5de5'];
  if (scenic) sackCols.forEach((col, i) => {
    const x = 36 + i * 52;
    ctx.fillStyle = '#8a6a45'; ctx.beginPath(); ctx.ellipse(x, 545, 24, 18, 0, 0, 7); ctx.fill();
    ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, 534, 18, 8, 0, 0, 7); ctx.fill();
  });
  for (let i = 0; scenic && i < 5; i++) {
    const x = 120 + i * 210, y = 108 + Math.sin(i * 2.1) * 8;
    ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.beginPath(); ctx.moveTo(x, 84); ctx.lineTo(x, y - 14); ctx.stroke();
    ctx.fillStyle = i % 2 ? '#f59e0b' : '#ef4444';
    ctx.beginPath(); ctx.ellipse(x, y, 15, 19, 0, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,220,130,0.85)'; ctx.beginPath(); ctx.ellipse(x, y, 7, 10, 0, 0, 7); ctx.fill();
  }
}
export function drawTopBar(ctx, game) {
  ctx.fillStyle = 'rgba(8,12,32,0.92)'; ctx.fillRect(0, 0, W, 56);
  txt(ctx, 'BARA REMPAH', 14, 28, 24, '#ffb703');
  txt(ctx, `♥ HP ${Math.max(0, game.hp)}/${game.maxHp}`, 215, 28, 23, game.hp <= 20 ? '#ff6b6b' : '#4ade80');
  if (game.combat && game.screen === 'combat') txt(ctx, `PERISAI ${game.combat.block}`, 338, 28, 20, '#93c5fd');
  txt(ctx, `EMAS ${game.gold}`, 478, 28, 22, '#fbbf24');
  txt(ctx, `DECK ${game.deck.length}`, 585, 28, 21, '#e8e3d5');
  game.relics.slice(0, 6).forEach((r, i) => txt(ctx, r.icon, 690 + i * 34, 28, 24, '#fff', 'center'));
  if (game.relics.length > 6) txt(ctx, `+${game.relics.length - 6}`, 690 + 6 * 34, 28, 18, '#cbd5e1');
  game.jamu.forEach((j, i) => {
    const x = 930 + i * 46;
    panel(ctx, x, 6, 42, 44, 'rgba(60,30,90,0.9)', '#9b5de5');
    txt(ctx, j.icon, x + 21, 28, 24, '#fff', 'center');
    if (game.screen === 'combat') hit(game, 'jamu', x, 6, 42, 44, i);
  });
  txt(ctx, ACTS[game.act], 1270, 18, 17, '#7dd3fc', 'right');
  txt(ctx, `RUANGAN ${game.room}/45 · SEED ${game.seed}`, 1270, 42, 16, '#cbd5e1', 'right');
  // objective strip
  ctx.fillStyle = 'rgba(122,22,14,0.85)'; ctx.fillRect(0, 56, 990, 30);
  txt(ctx, 'TUJUAN: kalahkan elite, capai Gunung Api sebelum badai!', 14, 71, 18, '#ffe8d6');
  txt(ctx, 'Klik kartu · Space akhiri giliran · M peta · D deck', 980, 71, 14, '#fecaca', 'right', false);
}
export function drawCard(ctx, x, y, w, h, card, opts = {}) {
  const fam = FAMILIES[card.fam];
  ctx.save();
  if (opts.lift) y -= opts.lift;
  ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = opts.selected ? 22 : 10; ctx.shadowOffsetY = 5;
  rr(ctx, x, y, w, h, 14);
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, '#fff8e7'); g.addColorStop(1, '#f3e2bb');
  ctx.fillStyle = opts.dim ? '#b8ab90' : g; ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.strokeStyle = opts.selected ? '#ffd60a' : fam.dark; ctx.lineWidth = opts.selected ? 6 : 4; ctx.stroke();
  rr(ctx, x, y, w, 44, 14); ctx.fillStyle = fam.color; ctx.fill();
  ctx.fillRect(x, y + 30, w, 14);
  // cost orb
  ctx.fillStyle = '#ff7b1c'; ctx.beginPath(); ctx.arc(x + 24, y + 24, 20, 0, 7); ctx.fill();
  ctx.strokeStyle = '#7a2e00'; ctx.lineWidth = 3; ctx.stroke();
  txt(ctx, String(card.cost), x + 24, y + 25, 26, '#fff', 'center');
  let nameSize = w > 170 ? 21 : 18;
  ctx.font = `700 ${nameSize}px system-ui, sans-serif`;
  while (ctx.measureText(card.name).width > w - 74 && nameSize > 11) { nameSize--; ctx.font = `700 ${nameSize}px system-ui, sans-serif`; }
  txt(ctx, card.name, x + w / 2 + 15, y + 23, nameSize, '#fff', 'center');
  // art window
  rr(ctx, x + 12, y + 54, w - 24, h * 0.34, 10);
  const ag = ctx.createLinearGradient(x, y + 54, x, y + 54 + h * 0.34);
  ag.addColorStop(0, fam.color); ag.addColorStop(1, fam.dark);
  ctx.fillStyle = ag; ctx.fill();
  txt(ctx, fam.icon, x + w / 2, y + 54 + h * 0.17, 52, '#fff', 'center');
  txt(ctx, fam.name, x + w / 2, y + 62 + h * 0.34, 15, fam.dark, 'center');
  // effect text, wrapped by comma
  const parts = card.text.split(', ');
  parts.forEach((p, i) => txt(ctx, p, x + w / 2, y + 88 + h * 0.34 + i * 24, 18, '#2b2118', 'center'));
  if (card.exhaust) txt(ctx, 'MUSNAH', x + w / 2, y + h - 16, 14, '#7a160e', 'center');
  ctx.restore();
  return { x, y, w, h };
}
function drawEnemyFigure(ctx, e, scale = 1) {
  const { x, y } = e, s = scale * (e.shape === 'boss' ? 1.55 : e.elite ? 1.18 : 1);
  ctx.save(); ctx.translate(x + (e.lunge > 0 ? -26 * e.lunge : 0), y); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.ellipse(0, 108, 62, 14, 0, 0, 7); ctx.fill();
  const body = e.flash > 0.4 ? '#ffffff' : e.color;
  // robe / body
  ctx.fillStyle = body;
  ctx.beginPath(); ctx.moveTo(-52, 105); ctx.quadraticCurveTo(-58, -10, -26, -42);
  ctx.lineTo(26, -42); ctx.quadraticCurveTo(58, -10, 52, 105); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(-52, 62, 104, 12);
  // head
  ctx.fillStyle = e.shape === 'storm' ? '#bae6fd' : e.shape === 'boss' || e.shape === 'golem' ? '#57534e' : '#f2c79b';
  ctx.beginPath(); ctx.arc(0, -66, 30, 0, 7); ctx.fill();
  // eyes (angry)
  ctx.fillStyle = '#1c1917';
  ctx.beginPath(); ctx.arc(-11, -68, 4.5, 0, 7); ctx.arc(11, -68, 4.5, 0, 7); ctx.fill();
  ctx.strokeStyle = '#1c1917'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-19, -80); ctx.lineTo(-4, -74); ctx.moveTo(19, -80); ctx.lineTo(4, -74); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, -48, 9, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  if (e.shape === 'pirate') {
    ctx.fillStyle = '#1c1917'; ctx.beginPath(); ctx.ellipse(0, -88, 44, 13, 0, Math.PI, 0); ctx.fill();
    ctx.fillRect(-46, -90, 92, 8);
    txt(ctx, '☠', 0, -96, 22, '#fff', 'center');
    ctx.strokeStyle = '#d6d3d1'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(48, 20); ctx.quadraticCurveTo(86, -16, 78, -58); ctx.stroke();
  } else if (e.shape === 'storm') {
    ctx.strokeStyle = '#e0f2fe'; ctx.lineWidth = 7;
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(0, -96 - i * 4, 34 - i * 8, Math.PI * 0.1, Math.PI * 0.95); ctx.stroke(); }
    txt(ctx, '⚡', 52, -20, 40, '#fde047', 'center');
  } else if (e.shape === 'boss' || e.shape === 'golem') {
    ctx.fillStyle = '#292524';
    ctx.beginPath(); ctx.moveTo(-30, -88); ctx.lineTo(-14, -128); ctx.lineTo(-2, -92); ctx.lineTo(12, -134); ctx.lineTo(26, -90); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ff5a1f'; ctx.beginPath(); ctx.ellipse(0, -96, 12, 5, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#ff7b33'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-20, -30); ctx.lineTo(-6, 30); ctx.lineTo(-18, 80); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(24, -20); ctx.lineTo(10, 44); ctx.stroke();
  } else if (e.shape === 'crab') {
    ctx.fillStyle = body;
    ctx.beginPath(); ctx.arc(-66, -6, 24, 0, 7); ctx.arc(66, -6, 24, 0, 7); ctx.fill();
    txt(ctx, '🦀', 0, -104, 34, '#fff', 'center');
  } else if (e.shape === 'witch') {
    ctx.fillStyle = '#3d1a6e'; ctx.beginPath(); ctx.moveTo(-40, -84); ctx.lineTo(6, -142); ctx.lineTo(38, -84); ctx.closePath(); ctx.fill();
    ctx.fillRect(-48, -88, 96, 9);
    txt(ctx, '✦', 56, -30, 36, '#e9d5ff', 'center');
  } else if (e.shape === 'octopus' || e.shape === 'serpent' || e.shape === 'shark') {
    ctx.strokeStyle = body; ctx.lineWidth = 13; ctx.lineCap = 'round';
    for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * 20, 96); ctx.quadraticCurveTo(i * 30, 60, i * 34, 30 + Math.abs(i) * 8); ctx.stroke(); }
    txt(ctx, e.shape === 'shark' ? '🦈' : e.shape === 'octopus' ? '🐙' : '🐍', 0, -110, 36, '#fff', 'center');
  } else if (e.shape === 'phoenix') {
    ctx.fillStyle = '#f97316';
    ctx.beginPath(); ctx.moveTo(-26, -30); ctx.quadraticCurveTo(-105, -80, -92, -6); ctx.quadraticCurveTo(-56, -18, -30, 16); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(26, -30); ctx.quadraticCurveTo(105, -80, 92, -6); ctx.quadraticCurveTo(56, -18, 30, 16); ctx.closePath(); ctx.fill();
    txt(ctx, '🔥', 0, -112, 36, '#fff', 'center');
  } else {
    ctx.fillStyle = '#44403c'; ctx.fillRect(-34, -100, 68, 16);
    txt(ctx, e.shape === 'officer' ? '⚖' : '⚔', 0, -112, 30, '#fde68a', 'center');
  }
  ctx.restore();
}
function drawPlayer(ctx, game) {
  const x = 168, y = 392;
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.ellipse(x, y + 112, 66, 14, 0, 0, 7); ctx.fill();
  // caravan cart with spice sacks behind
  ctx.fillStyle = '#6b4429'; rr(ctx, x - 108, y + 28, 92, 62, 8); ctx.fill();
  ['#e63b2e', '#f2b705', '#3fae5a'].forEach((col, i) => {
    ctx.fillStyle = '#8a6a45'; ctx.beginPath(); ctx.ellipse(x - 84 + i * 30, y + 30, 19, 15, 0, 0, 7); ctx.fill();
    ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x - 84 + i * 30, y + 21, 14, 6, 0, 0, 7); ctx.fill();
  });
  ctx.fillStyle = '#3f2817'; ctx.beginPath(); ctx.arc(x - 88, y + 96, 17, 0, 7); ctx.arc(x - 34, y + 96, 17, 0, 7); ctx.fill();
  // juragan with headscarf + ladle weapon
  ctx.fillStyle = '#0e7490';
  ctx.beginPath(); ctx.moveTo(x - 44, y + 104); ctx.quadraticCurveTo(x - 50, y - 6, x - 22, y - 40);
  ctx.lineTo(x + 22, y - 40); ctx.quadraticCurveTo(x + 50, y - 6, x + 44, y + 104); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fbbf24'; ctx.fillRect(x - 44, y + 56, 88, 12);
  ctx.fillStyle = '#f2c79b'; ctx.beginPath(); ctx.arc(x, y - 64, 29, 0, 7); ctx.fill();
  ctx.fillStyle = '#e63b2e'; ctx.beginPath(); ctx.arc(x, y - 76, 30, Math.PI, 0); ctx.fill();
  ctx.fillRect(x - 30, y - 78, 60, 10);
  ctx.fillStyle = '#1c1917';
  ctx.beginPath(); ctx.arc(x - 10, y - 64, 4, 0, 7); ctx.arc(x + 10, y - 64, 4, 0, 7); ctx.fill();
  ctx.strokeStyle = '#1c1917'; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.arc(x, y - 50, 10, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
  ctx.strokeStyle = '#d6d3d1'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x + 40, y + 6); ctx.lineTo(x + 82, y - 52); ctx.stroke();
  ctx.fillStyle = '#e7e5e4'; ctx.beginPath(); ctx.ellipse(x + 88, y - 60, 15, 10, -0.7, 0, 7); ctx.fill();
  txt(ctx, 'JURAGAN REMPAH', x, y + 132, 17, '#fde68a', 'center');
  txt(ctx, `HP ${Math.max(0, game.hp)}/${game.maxHp}${game.combat && game.combat.block ? `  PERISAI ${game.combat.block}` : ''}`, x, y - 116, 22, '#4ade80', 'center');
  // hp bar
  rr(ctx, x - 62, y - 106, 124, 12, 6); ctx.fillStyle = '#450a0a'; ctx.fill();
  rr(ctx, x - 62, y - 106, 124 * Math.max(0, game.hp / game.maxHp), 12, 6); ctx.fillStyle = '#22c55e'; ctx.fill();
}
export function enemyPositions(n) {
  if (n <= 1) return [{ x: 640, y: 330 }];
  if (n === 2) return [{ x: 500, y: 322 }, { x: 782, y: 322 }];
  return [{ x: 402, y: 330 }, { x: 632, y: 306 }, { x: 852, y: 330 }];
}
export function drawMiniMap(ctx, game, x = 998, y = 92, w = 268, h = 470) {
  panel(ctx, x, y, w, h, 'rgba(10,16,40,0.92)', '#3b4a7a');
  txt(ctx, 'PETA JALUR LAUT', x + w / 2, y + 24, 19, '#7dd3fc', 'center');
  txt(ctx, ACTS[game.act], x + w / 2, y + 48, 15, '#cbd5e1', 'center');
  const rows = game.map[game.act];
  const mx = x + 14, my = y + 62, mw = w - 28, mh = h - 128;
  ctx.strokeStyle = 'rgba(125,211,252,0.4)'; ctx.lineWidth = 2;
  for (const row of rows) for (const node of row) {
    const p = nodeXY(node, mx, my, mw, mh);
    for (const col of node.edges) {
      const q = nodeXY(rows[node.row + 1][col], mx, my, mw, mh);
      ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
    }
  }
  for (const row of rows) for (const node of row) {
    const p = nodeXY(node, mx, my, mw, mh);
    const isCur = game.curNode && node.act === game.curNode.act && node.row === game.curNode.row && node.col === game.curNode.col;
    const avail = game.avail && game.avail.has(`${node.act}:${node.row}:${node.col}`);
    ctx.fillStyle = node.visited ? '#f59e0b' : NODE_COLOR[node.type];
    ctx.beginPath(); ctx.arc(p.x, p.y, isCur ? 13 : avail ? 11 : 8, 0, 7); ctx.fill();
    if (isCur) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.stroke(); }
    if (avail) { ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 3; ctx.stroke(); }
    txt(ctx, NODE_ICON[node.type], p.x, p.y + 1, 11, '#111827', 'center');
  }
  txt(ctx, game.act === 2 ? '▲ PENJAGA GUNUNG API' : '☠ ELITE BABAK INI', x + w / 2, y + h - 44, 16, '#ff8fab', 'center');
  txt(ctx, '✕ lawan ☠ elite ⚓ rehat ● pasar ? event', x + w / 2, y + h - 20, 12, '#94a3b8', 'center', false);
}
function drawCombat(ctx, game) {
  const c = game.combat;
  drawPlayer(ctx, game);
  const pos = enemyPositions(c.enemies.length);
  c.enemies.forEach((e, i) => {
    e.x = pos[i].x; e.y = pos[i].y;
    if (e.hp <= 0) { ctx.globalAlpha = 0.25; drawEnemyFigure(ctx, e); ctx.globalAlpha = 1; txt(ctx, 'TUMBANG', e.x, e.y + 40, 22, '#94a3b8', 'center'); return; }
    drawEnemyFigure(ctx, e);
    const topY = e.y - (e.shape === 'boss' ? 215 : 168);
    // intent bubble — the number you plan around
    const intent = enemyIntent(e);
    const label = intent.label;
    ctx.font = '700 21px system-ui, sans-serif';
    const bw = ctx.measureText(label).width + 30;
    panel(ctx, e.x - bw / 2, topY - 52, bw, 40, intent.kind === 'atk' ? 'rgba(127,29,29,0.95)' : 'rgba(49,46,129,0.95)', intent.kind === 'atk' ? '#f87171' : '#a5b4fc');
    txt(ctx, label, e.x, topY - 31, 21, '#fff', 'center');
    txt(ctx, e.elite ? `☠ ${e.name}` : e.name, e.x, topY + 2, 21, e.elite ? '#ffb703' : '#f5efe0', 'center');
    // hp bar + statuses
    rr(ctx, e.x - 72, e.y + 118, 144, 16, 7); ctx.fillStyle = '#450a0a'; ctx.fill();
    rr(ctx, e.x - 72, e.y + 118, 144 * Math.max(0, e.hp / e.maxHp), 16, 7); ctx.fillStyle = '#ef4444'; ctx.fill();
    txt(ctx, `${Math.max(0, e.hp)}/${e.maxHp}${e.block ? `  PERISAI ${e.block}` : ''}`, e.x, e.y + 126, 15, '#fff', 'center');
    const st = [];
    if (e.burn) st.push(`▲ Terbakar ${e.burn}`);
    if (e.weak) st.push(`▼ Lemas ${e.weak}`);
    if (e.vuln) st.push(`◆ Rapuh ${e.vuln}`);
    if (e.strength) st.push(`▲ Kuat +${e.strength}`);
    if (st.length) txt(ctx, st.join('  '), e.x, e.y + 150, 17, '#fdba74', 'center');
    hit(game, 'enemy', e.x - 80, e.y - 150, 160, 300, i);
  });
  // targeting line from selected card
  if (c.selected >= 0 && c.hand[c.selected]) {
    const alive = c.enemies.find((e) => e.hp > 0);
    if (alive) {
      ctx.strokeStyle = '#ffd60a'; ctx.lineWidth = 4; ctx.setLineDash([10, 8]);
      ctx.beginPath(); ctx.moveTo(500, 585); ctx.quadraticCurveTo(560, 430, alive.x - 40, alive.y - 40); ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  drawMiniMap(ctx, game);
  // blend banner above hand
  if (c.blendCount > 0 && c.blendFam) {
    const fam = FAMILIES[c.blendFam];
    panel(ctx, 232, 536, 560, 40, 'rgba(122,22,14,0.94)', '#ffb703');
    txt(ctx, `RACIKAN ${fam.name} ×${c.blendCount} — ${c.blendCount === 2 ? 'SATU LAGI = BUMBU RAHASIA!' : 'mainkan 3 sejenis = Bumbu Rahasia'}`, 512, 556, 21, '#ffe8d6', 'center');
  } else {
    panel(ctx, 232, 536, 560, 40, 'rgba(13,20,48,0.85)', '#3b4a7a');
    txt(ctx, 'RACIKAN: 3 rempah sejenis = BUMBU RAHASIA', 512, 556, 20, '#fde68a', 'center');
  }
  txt(ctx, `GILIRAN ${c.turn}`, 512, 514, 16, '#94a3b8', 'center');
  // BARA orb
  const ox = 78, oy = 688;
  const og = ctx.createRadialGradient(ox - 14, oy - 16, 8, ox, oy, 52);
  og.addColorStop(0, '#ffd60a'); og.addColorStop(0.6, '#ff7b1c'); og.addColorStop(1, '#c2410c');
  ctx.fillStyle = og; ctx.beginPath(); ctx.arc(ox, oy, 50, 0, 7); ctx.fill();
  ctx.strokeStyle = '#7a2e00'; ctx.lineWidth = 4; ctx.stroke();
  txt(ctx, `${c.energy}/${c.maxEnergy}`, ox, oy - 8, 34, '#fff', 'center');
  txt(ctx, 'BARA', ox, oy + 24, 18, '#fff7ed', 'center');
  // piles
  const pile = (x, y, label, n, col) => {
    panel(ctx, x, y, 104, 62, 'rgba(13,20,48,0.92)', col);
    txt(ctx, label, x + 52, y + 18, 16, col, 'center');
    txt(ctx, String(n), x + 52, y + 43, 26, '#fff', 'center');
  };
  pile(20, 536, 'DECK', c.draw.length, '#7dd3fc');
  pile(862, 716, 'BUANG', c.discard.length, '#cbd5e1');
  pile(862, 646, 'MUSNAH', c.exhaust.length, '#f0abfc');
  // end turn button
  panel(ctx, 856, 576, 128, 62, '#b91c1c', '#fca5a5');
  txt(ctx, 'AKHIRI', 920, 596, 22, '#fff', 'center');
  txt(ctx, 'GILIRAN ▸', 920, 620, 22, '#fff', 'center');
  hit(game, 'endturn', 856, 576, 128, 62);
  // hand fan
  const n = c.hand.length, cw = 140, ch = 205;
  const totalW = n * (cw - 4) + 4, startX = 512 - totalW / 2;
  c.hand.forEach((card, i) => {
    const x = startX + i * (cw - 4), y = 588 + Math.abs(i - (n - 1) / 2) * 7;
    const hover = game.mouse.x >= x && game.mouse.x <= x + cw && game.mouse.y >= y - 30 && game.mouse.y <= y + ch;
    drawCard(ctx, x, y, cw, ch, card, { selected: c.selected === i, lift: hover || c.selected === i ? 26 : 0, dim: card.cost > c.energy });
    txt(ctx, String(i + 1), x + cw - 16, y + ch - 14, 16, '#7a5a00', 'center');
    hit(game, 'card', x, y - 26, cw, ch, i);
  });
  // floaters + banner
  for (const f of c.floaters) txt(ctx, f.text, f.x, f.y - f.t * 46, f.size, f.color, 'center');
  if (c.bannerT > 0) {
    panel(ctx, 190, 150, 700, 58, 'rgba(122,22,14,0.95)', '#ffd60a');
    txt(ctx, c.banner, 540, 179, 26, '#fff7ed', 'center');
  }
  // controls under minimap
  panel(ctx, 998, 572, 268, 216, 'rgba(10,16,40,0.92)', '#3b4a7a');
  txt(ctx, 'CARA MAIN', 1132, 596, 19, '#fde68a', 'center');
  ['Klik kartu = mainkan', 'Kartu serang: klik musuh', '1–5 pilih · Space selesai', 'M peta · D lihat deck', 'Intent SERANG = serangan', 'berikutnya, rencanakan!', '3 rempah sejenis =', 'BUMBU RAHASIA!'].forEach((s, i) =>
    txt(ctx, s, 1132, 626 + i * 21, 16, '#e2e8f0', 'center', false));
}
function drawMapScreen(ctx, game) {
  txt(ctx, 'PETA JALUR LAUT — pilih ruangan berikutnya', 640, 112, 30, '#fde68a', 'center');
  txt(ctx, '45 ruangan · 3 babak · boss PENJAGA GUNUNG API menunggu di ujung Babak 3', 640, 142, 18, '#cbd5e1', 'center', false);
  for (let act = 0; act < 3; act++) {
    const x = 40 + act * 410, y = 162, w = 390, h = 560;
    panel(ctx, x, y, w, h, act === game.act ? 'rgba(20,30,70,0.94)' : 'rgba(10,16,40,0.85)', act === game.act ? '#f59e0b' : '#3b4a7a');
    txt(ctx, ACTS[act], x + w / 2, y + 26, 19, act === game.act ? '#fde68a' : '#94a3b8', 'center');
    const rows = game.map[act], mx = x + 16, my = y + 44, mw = w - 32, mh = h - 70;
    ctx.strokeStyle = 'rgba(125,211,252,0.45)'; ctx.lineWidth = 2.5;
    for (const row of rows) for (const node of row) {
      const p = nodeXY(node, mx, my, mw, mh);
      for (const col of node.edges) {
        const q = nodeXY(rows[node.row + 1][col], mx, my, mw, mh);
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
      }
    }
    for (const row of rows) for (const node of row) {
      const p = nodeXY(node, mx, my, mw, mh);
      const isCur = game.curNode && node.act === game.curNode.act && node.row === game.curNode.row && node.col === game.curNode.col;
      const avail = game.avail && game.avail.has(`${node.act}:${node.row}:${node.col}`);
      ctx.fillStyle = node.visited ? '#f59e0b' : NODE_COLOR[node.type];
      ctx.beginPath(); ctx.arc(p.x, p.y, isCur ? 17 : avail ? 16 : 12, 0, 7); ctx.fill();
      if (isCur || avail) { ctx.strokeStyle = isCur ? '#fff' : '#4ade80'; ctx.lineWidth = 4; ctx.stroke(); }
      txt(ctx, NODE_ICON[node.type], p.x, p.y + 1, 15, '#111827', 'center');
      if (avail) { txt(ctx, NODE_LABEL[node.type], p.x, p.y - 26, 14, '#4ade80', 'center'); hit(game, 'node', p.x - 24, p.y - 24, 48, 48, node); }
      if (node.type === 'boss') txt(ctx, 'PENJAGA GUNUNG API', p.x, p.y - 28, 15, '#ff8fab', 'center');
    }
  }
  txt(ctx, 'Node hijau berdenyut = bisa dipilih · oranye = sudah dilewati', 640, 748, 17, '#94a3b8', 'center', false);
}
function drawDraft(ctx, game) {
  txt(ctx, 'MENANG! Pilih 1 kartu hadiah', 550, 130, 36, '#fde68a', 'center');
  txt(ctx, `+${game.lastGold} emas · deck sekarang ${game.deck.length} kartu · HP ${game.hp}/${game.maxHp}`, 550, 168, 20, '#cbd5e1', 'center', false);
  game.draft.forEach((card, i) => {
    const x = 170 + i * 262, y = 210;
    drawCard(ctx, x, y, 220, 300, card, {});
    hit(game, 'draft', x, y, 220, 300, i);
  });
  panel(ctx, 450, 556, 200, 56, 'rgba(13,20,48,0.92)', '#94a3b8');
  txt(ctx, 'LEWATI ▸', 550, 584, 24, '#e2e8f0', 'center');
  hit(game, 'skipdraft', 450, 556, 200, 56);
  txt(ctx, 'Deck tipis = racikan lebih sering jadi. 3 rempah sejenis = Bumbu Rahasia!', 550, 660, 18, '#fdba74', 'center', false);
  drawMiniMap(ctx, game, 998, 92, 268, 470);
}
function drawChoiceScreen(ctx, game) {
  const s = game.choice;
  panel(ctx, 240, 150, 800, 500, 'rgba(13,20,48,0.96)', '#f59e0b');
  txt(ctx, s.title, 640, 205, 34, '#fde68a', 'center');
  txt(ctx, s.text, 640, 248, 20, '#e2e8f0', 'center', false);
  if (s.cards) s.cards.forEach((card, i) => {
    const x = 300 + i * 250, y = 285;
    drawCard(ctx, x, y, 200, 272, card, {});
    txt(ctx, s.prices ? `🪙 ${s.prices[i]}` : '', x + 100, y + 292, 22, '#fbbf24', 'center');
    hit(game, 'choicecard', x, y, 200, 272, i);
  });
  const oy = s.cards ? 600 : 320;
  s.options.forEach((opt, i) => {
    const y = oy + i * 66;
    panel(ctx, 390, y, 500, 54, 'rgba(30,41,82,0.95)', '#7dd3fc');
    txt(ctx, opt.label, 640, y + 27, 21, '#f5efe0', 'center');
    hit(game, 'choice', 390, y, 500, 54, i);
  });
}
function drawMenu(ctx, game) {
  txt(ctx, 'BARA REMPAH', 640, 168, 64, '#ffb703', 'center');
  txt(ctx, 'Karavan Terakhir ke Gunung Api', 640, 222, 30, '#fde68a', 'center');
  panel(ctx, 230, 262, 820, 238, 'rgba(13,20,48,0.94)', '#f59e0b');
  ['Roguelike deckbuilder: 36 kartu rempah · 4 keluarga', '14 musuh berintent berangka · peta laut 45 ruangan / 3 babak',
   '12 Pusaka · 6 Jamu · boss PENJAGA GUNUNG API',
   'TWIST: 3 rempah sejenis dalam segiliran = BUMBU RAHASIA',
   'Cabai bakar semua · Kunyit perisai+sembuh · Lada tarik 2 · Cengkeh +BARA',
   'Klik kartu untuk main · Space akhiri giliran · M peta · D deck'].forEach((s, i) =>
    txt(ctx, s, 640, 302 + i * 34, i === 3 ? 23 : 20, i === 3 ? '#fdba74' : '#e2e8f0', 'center', i === 3));
  panel(ctx, 490, 532, 300, 70, '#b91c1c', '#fca5a5');
  txt(ctx, '▶ MULAI RUN', 640, 567, 32, '#fff', 'center');
  hit(game, 'start', 490, 532, 300, 70);
  txt(ctx, `SEED ${game.seed} · HP 70 · deck awal 10 kartu · energi = BARA 3/3`, 640, 640, 18, '#94a3b8', 'center', false);
}
function drawEnd(ctx, game) {
  const win = game.screen === 'finish';
  txt(ctx, win ? 'GUNUNG API TAKLUK!' : 'KARAVAN TENGGELAM', 640, 150, 52, win ? '#4ade80' : '#ff6b6b', 'center');
  txt(ctx, win ? 'Penjaga Gunung Api tumbang. Rempahmu sampai sebelum badai!' : 'Badai menutup jalur. Racikan berikutnya akan lebih pedas.', 640, 200, 21, '#e2e8f0', 'center', false);
  panel(ctx, 340, 238, 600, 300, 'rgba(13,20,48,0.96)', '#f59e0b');
  const rows = [
    ['Ruangan dilewati', `${game.room}/45`, game.room * 40],
    ['Musuh ditumbangkan', `${game.kills}`, game.kills * 25],
    ['Elite dikalahkan', `${game.elitesKilled}`, game.elitesKilled * 150],
    ['Boss', win ? 'TAKLUK' : '—', win ? 1000 : 0],
    ['Sisa HP', `${Math.max(0, game.hp)}/${game.maxHp}`, Math.max(0, game.hp) * 10],
    ['Emas + Pusaka', `${game.gold} · ${game.relics.length} pusaka`, game.gold + game.relics.length * 60],
  ];
  rows.forEach((r, i) => {
    txt(ctx, r[0], 390, 282 + i * 40, 21, '#cbd5e1');
    txt(ctx, r[1], 730, 282 + i * 40, 21, '#f5efe0', 'right');
    txt(ctx, `+${r[2]}`, 900, 282 + i * 40, 21, '#fbbf24', 'right');
  });
  txt(ctx, `SKOR AKHIR ${game.score}`, 640, 572, 38, '#ffd60a', 'center');
  txt(ctx, `Deck akhir ${game.deck.length} kartu · SEED ${game.seed}`, 640, 612, 18, '#94a3b8', 'center', false);
  panel(ctx, 490, 646, 300, 62, '#b91c1c', '#fca5a5');
  txt(ctx, '↻ RUN BARU', 640, 677, 28, '#fff', 'center');
  hit(game, 'restart', 490, 646, 300, 62);
}
function drawDeckOverlay(ctx, game) {
  ctx.fillStyle = 'rgba(4,6,18,0.88)'; ctx.fillRect(0, 0, W, H);
  txt(ctx, `DECK KAMU — ${game.deck.length} kartu (D / Esc tutup)`, 640, 60, 30, '#fde68a', 'center');
  const counts = {};
  for (const c of game.deck) counts[c.name] = (counts[c.name] || 0) + 1;
  const names = Object.keys(counts).sort();
  names.slice(0, 24).forEach((name, i) => {
    const card = game.deck.find((c) => c.name === name);
    const x = 60 + (i % 8) * 152, y = 100 + Math.floor(i / 8) * 222;
    drawCard(ctx, x, y, 140, 192, card, {});
    if (counts[name] > 1) { ctx.fillStyle = '#b91c1c'; ctx.beginPath(); ctx.arc(x + 132, y + 8, 17, 0, 7); ctx.fill(); txt(ctx, `×${counts[name]}`, x + 132, y + 9, 17, '#fff', 'center'); }
  });
}
export function draw(game) {
  const ctx = game.ctx;
  game.hit = [];
  drawBackground(ctx, game);
  if (game.screen === 'menu') { drawMenu(ctx, game); }
  else {
    drawTopBar(ctx, game);
    if (game.screen === 'combat') drawCombat(ctx, game);
    else if (game.screen === 'map') drawMapScreen(ctx, game);
    else if (game.screen === 'draft') drawDraft(ctx, game);
    else if (game.screen === 'choice') drawChoiceScreen(ctx, game);
    else if (game.screen === 'finish' || game.screen === 'dead') drawEnd(ctx, game);
  }
  if (game.overlay === 'deck') drawDeckOverlay(ctx, game);
  if (game.overlay === 'map' && game.screen === 'combat') {
    ctx.fillStyle = 'rgba(4,6,18,0.82)'; ctx.fillRect(0, 0, W, H);
    drawMapScreen(ctx, game);
    txt(ctx, 'M / Esc untuk kembali ke pertarungan', 640, 782, 17, '#94a3b8', 'center', false);
  }
  if (game.toastT > 0) {
    panel(ctx, 340, 712, 600, 48, 'rgba(20,83,45,0.95)', '#4ade80');
    txt(ctx, game.toast, 640, 736, 21, '#dcfce7', 'center');
  }
}
