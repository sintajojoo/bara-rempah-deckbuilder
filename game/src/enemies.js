// 14 intent-driven foes across 3 acts. Pattern entries are intents shown
// BEFORE they land: atk/def/buff/debuff/summon with a number.
const E = (name, act, hp, color, shape, pattern, elite = false) => ({ name, act, hp, color, shape, pattern, elite });
const atk = (n) => ({ kind: 'atk', n, label: `SERANG ${n}` });
const def = (n) => ({ kind: 'def', n, label: `BERTAHAN ${n}` });
const buff = (n) => ({ kind: 'buff', n, label: `▲ KUAT +${n}` });
const debuff = (n) => ({ kind: 'debuff', n, label: `▼ LEMAS ${n}` });
const summon = () => ({ kind: 'summon', n: 1, label: '✚ PANGGIL BANTUAN' });
export const ENEMIES = [
  E('Bajak Karang', 0, 28, '#c96f4a', 'pirate', [atk(6), atk(8), def(6)]),
  E('Kepiting Besi', 0, 34, '#d1495b', 'crab', [def(8), atk(7), atk(10)]),
  E('Petugas Bea Cukai', 0, 30, '#8d99ae', 'officer', [debuff(1), atk(7), atk(9)]),
  E('Ular Laut', 0, 24, '#2a9d8f', 'serpent', [atk(5), atk(5), buff(2)]),
  E('Kapten Bajak Laut', 1, 54, '#e63946', 'pirate', [atk(11), atk(14), def(10), atk(9)], true),
  E('Roh Badai', 1, 30, '#7dd3fc', 'storm', [debuff(1), atk(9), atk(12)]),
  E('Hiu Karang', 1, 42, '#5e8b9e', 'shark', [atk(10), atk(13), def(6)]),
  E('Penyihir Ombak', 1, 36, '#9b5de5', 'witch', [buff(2), atk(10), summon()]),
  E('Gurita Raksasa', 1, 58, '#b565d8', 'octopus', [atk(8), atk(8), atk(16)], true),
  E('Pendekar Abu', 2, 48, '#a8a29e', 'warrior', [atk(13), def(12), atk(16)]),
  E('Golem Lava', 2, 66, '#f97316', 'golem', [def(14), atk(15), atk(18)], true),
  E('Burung Api', 2, 38, '#fbbf24', 'phoenix', [atk(11), buff(3), atk(14)]),
  E('Raja Bajak Laut', 2, 72, '#dc2626', 'pirate', [atk(15), summon(), atk(18), def(12)], true),
  E('PENJAGA GUNUNG API', 2, 110, '#ff2e63', 'boss', [atk(16), debuff(1), atk(20), buff(2), atk(24)], true),
];
export const BOSS = ENEMIES[ENEMIES.length - 1];
export function spawnEnemy(def, rng, hpScale = 1) {
  return {
    def, name: def.name, color: def.color, shape: def.shape, elite: def.elite,
    hp: Math.round(def.hp * hpScale), maxHp: Math.round(def.hp * hpScale),
    block: 0, burn: 0, weak: 0, vuln: 0, strength: 0,
    intentIdx: rng.int(0, def.pattern.length - 1),
    x: 0, y: 0, flash: 0, lunge: 0,
  };
}
export function enemyIntent(enemy) {
  const base = enemy.def.pattern[enemy.intentIdx % enemy.def.pattern.length];
  if (base.kind === 'atk') {
    let n = base.n + enemy.strength;
    if (enemy.weak > 0) n = Math.floor(n * 0.75);
    return { ...base, n, label: `SERANG ${n}` };
  }
  return base;
}
