// 12 Pusaka (passive heirlooms) and 6 Jamu (one-use tonics).
export const RELICS = [
  { name: 'Lesung Batu', icon: '♛', text: 'Kartu pertama tiap giliran +2 damage' },
  { name: 'Tungku Kecil', icon: '🔥', text: 'Mulai pertarungan +1 BARA' },
  { name: 'Kendi Air', icon: '🏺', text: 'Sembuh 2 tiap ruangan baru' },
  { name: 'Sabit Perak', icon: '🌙', text: 'Elite memberi +40 emas' },
  { name: 'Peta Kulit', icon: '🗺', text: 'Lihat semua node peta' },
  { name: 'Gelang Akar', icon: '🌿', text: 'HP maks +10, sembuh 10' },
  { name: 'Lonceng Kapal', icon: '🔔', text: 'Mulai pertarungan Perisai 8' },
  { name: 'Botol Bara', icon: '🧪', text: 'Bumbu Rahasia +4 damage' },
  { name: 'Saringan Emas', icon: '✨', text: 'Harga pasar −25%' },
  { name: 'Kompas Bintang', icon: '🧭', text: 'Tarik 6 kartu di giliran 1' },
  { name: 'Perisai Rotan', icon: '🛡', text: 'Perisai tidak hilang separuh' },
  { name: 'Mahkota Pala', icon: '👑', text: 'Skor akhir +500' },
];
export const JAMU = [
  { name: 'Jamu Kuat', icon: '🍶', text: '+2 BARA sekarang', fx: { energy: 2 } },
  { name: 'Jamu Sembuh', icon: '🍵', text: 'Sembuh 12 HP', fx: { heal: 12 } },
  { name: 'Jamu Perisai', icon: '🫙', text: 'Perisai 14', fx: { block: 14 } },
  { name: 'Jamu Api', icon: '🌶', text: 'Bakar semua musuh 6', fx: { burnAll: 6 } },
  { name: 'Jamu Angin', icon: '🍃', text: 'Tarik 3 kartu', fx: { draw: 3 } },
  { name: 'Jamu Raja', icon: '👑', text: 'Serang semua 12', fx: { dmgAll: 12 } },
];
export const EVENTS = [
  { title: 'Nelayan Tua di Karang', text: '“Rempahmu wangi, juragan. Tukar bekalku?”', options: [
    { label: 'Bayar 40 emas → Pusaka acak', cost: 40, gain: 'relic' },
    { label: 'Makan bersama → sembuh 14', gain: 'heal14' },
    { label: 'Berlayar terus', gain: 'none' } ] },
  { title: 'Kuil Ombak', text: 'Sesajen rempah di altar batu basah.', options: [
    { label: 'Persembahkan kartu → hapus 1 kartu', gain: 'remove' },
    { label: 'Berdoa → HP maks +6', gain: 'maxhp6' },
    { label: 'Ambil sesajen → +60 emas, −6 HP', gain: 'gold60hurt6' } ] },
  { title: 'Pasar Gelap', text: 'Pedagang berbisik dari balik layar bambu.', options: [
    { label: 'Beli Jamu Raja 50 emas', cost: 50, gain: 'jamu' },
    { label: 'Upgrade 1 kartu gratis', gain: 'upgrade' },
    { label: 'Pergi diam-diam', gain: 'none' } ] },
];
