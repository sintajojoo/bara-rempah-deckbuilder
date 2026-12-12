// The 36 spice cards: 9 per family. Fields: cost(BARA) dmg block draw heal
// burn weak vuln energy all exhaust. One readable effect line per card.
const C = (name, fam, cost, fx, text) => ({ name, fam, cost, text, dmg: 0, block: 0, draw: 0, heal: 0, burn: 0, weak: 0, vuln: 0, energy: 0, all: false, exhaust: false, ...fx });
export const CARDS = [
  // CABAI — damage + burn
  C('Sambal Matah', 'cabai', 1, { dmg: 7 }, 'Serang 7'),
  C('Cabai Rawit', 'cabai', 0, { dmg: 4 }, 'Serang 4'),
  C('Sambal Terasi', 'cabai', 1, { dmg: 5, burn: 3 }, 'Serang 5, Bakar 3'),
  C('Rica-Rica', 'cabai', 2, { dmg: 13 }, 'Serang 13'),
  C('Dabu-Dabu', 'cabai', 1, { dmg: 4, all: true }, 'Serang SEMUA 4'),
  C('Sambal Korek', 'cabai', 1, { dmg: 6, draw: 1 }, 'Serang 6, tarik 1'),
  C('Mercon Cabai', 'cabai', 2, { dmg: 9, all: true, burn: 2 }, 'SEMUA 9 + Bakar 2'),
  C('Lava Sambal', 'cabai', 3, { dmg: 22, burn: 4 }, 'Serang 22, Bakar 4'),
  C('Ulek Terakhir', 'cabai', 1, { dmg: 10, exhaust: true }, 'Serang 10, Musnah'),
  // KUNYIT — block + heal
  C('Jamu Kunyit', 'kunyit', 1, { block: 8 }, 'Perisai 8'),
  C('Kunyit Asam', 'kunyit', 1, { block: 5, heal: 3 }, 'Perisai 5, sembuh 3'),
  C('Beras Kencur', 'kunyit', 0, { block: 4 }, 'Perisai 4'),
  C('Tembok Kunyit', 'kunyit', 2, { block: 15 }, 'Perisai 15'),
  C('Lulur Emas', 'kunyit', 1, { block: 6, draw: 1 }, 'Perisai 6, tarik 1'),
  C('Soto Karavan', 'kunyit', 2, { heal: 9, block: 6 }, 'Sembuh 9, Perisai 6'),
  C('Kunyit Bakar', 'kunyit', 1, { block: 7, burn: 2 }, 'Perisai 7, Bakar 2'),
  C('Pagar Kuning', 'kunyit', 2, { block: 11, weak: 1 }, 'Perisai 11, Lemas 1'),
  C('Matahari Pagi', 'kunyit', 3, { block: 18, heal: 6 }, 'Perisai 18, sembuh 6'),
  // LADA — draw + weaken
  C('Lada Hitam', 'lada', 1, { dmg: 5, weak: 1 }, 'Serang 5, Lemas 1'),
  C('Lada Putih', 'lada', 1, { draw: 2 }, 'Tarik 2 kartu'),
  C('Merica Bubuk', 'lada', 0, { weak: 2 }, 'Lemas 2'),
  C('Lada Panjang', 'lada', 2, { dmg: 8, draw: 2 }, 'Serang 8, tarik 2'),
  C('Tabur Lada', 'lada', 1, { vuln: 2 }, 'Rapuh 2'),
  C('Andaliman', 'lada', 1, { dmg: 6, vuln: 1 }, 'Serang 6, Rapuh 1'),
  C('Angin Lada', 'lada', 1, { draw: 1, energy: 1 }, 'Tarik 1, +1 BARA'),
  C('Badai Merica', 'lada', 2, { dmg: 6, all: true, weak: 1 }, 'SEMUA 6, Lemas 1'),
  C('Mata Lada', 'lada', 2, { draw: 3, vuln: 1 }, 'Tarik 3, Rapuh 1'),
  // CENGKEH — energy + reshuffle
  C('Cengkeh Utuh', 'cengkeh', 0, { energy: 1 }, '+1 BARA'),
  C('Minyak Cengkeh', 'cengkeh', 1, { energy: 2, exhaust: true }, '+2 BARA, Musnah'),
  C('Kembang Lawang', 'cengkeh', 1, { dmg: 7, energy: 1 }, 'Serang 7, +1 BARA'),
  C('Pala Banda', 'cengkeh', 1, { block: 6, energy: 1 }, 'Perisai 6, +1 BARA'),
  C('Kayu Manis', 'cengkeh', 1, { draw: 2, energy: 1 }, 'Tarik 2, +1 BARA'),
  C('Kapulaga', 'cengkeh', 2, { dmg: 12, draw: 1 }, 'Serang 12, tarik 1'),
  C('Bunga Lawang', 'cengkeh', 1, { heal: 4, draw: 1 }, 'Sembuh 4, tarik 1'),
  C('Rempah Langka', 'cengkeh', 2, { energy: 2, draw: 2 }, '+2 BARA, tarik 2'),
  C('Mahkota Rempah', 'cengkeh', 3, { dmg: 16, block: 10 }, 'Serang 16, Perisai 10'),
];
CARDS.forEach((c, i) => { c.id = i; });
export const STARTER_DECK = ['Sambal Matah', 'Sambal Matah', 'Sambal Matah', 'Cabai Rawit', 'Jamu Kunyit', 'Jamu Kunyit', 'Jamu Kunyit', 'Beras Kencur', 'Lada Hitam', 'Cengkeh Utuh'];
export function cardByName(name) { return CARDS.find((c) => c.name === name); }
// A deck copy: upgrades add +3 dmg/+3 block and a '+' in the name.
export function makeCopy(card, upgraded = false) {
  const c = { ...card, up: upgraded, uid: Math.random().toString(36).slice(2, 9) };
  if (upgraded) { c.name += '+'; if (c.dmg) c.dmg += 3; if (c.block) c.block += 3; if (c.heal) c.heal += 2; c.text = c.text.replace(/\d+/, (n) => String(+n + 3)); }
  return c;
}
