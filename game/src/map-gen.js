// Branching sea map: 3 acts x 15 rows = 45 rooms, boss at the end of act 3.
export function generateMap(rng) {
  const acts = [];
  for (let act = 0; act < 3; act++) {
    const rows = [];
    for (let row = 0; row < 15; row++) {
      const count = row === 14 ? 1 : rng.int(2, 3);
      const nodes = [];
      for (let i = 0; i < count; i++) {
        let type = 'fight';
        if (row === 14) type = act === 2 ? 'boss' : 'elite';
        else if (row === 7) type = rng.chance(0.6) ? 'rest' : 'treasure';
        else if (row === 3 || row === 10) type = rng.pick(['shop', 'event', 'fight']);
        else { const r = rng.next(); type = r < 0.52 ? 'fight' : r < 0.64 ? 'elite' : r < 0.76 ? 'event' : r < 0.86 ? 'shop' : r < 0.94 ? 'rest' : 'treasure'; }
        nodes.push({ act, row, col: i, cols: count, type, visited: false, edges: [] });
      }
      rows.push(nodes);
    }
    for (let row = 0; row < 14; row++) {
      for (const node of rows[row]) {
        const next = rows[row + 1];
        const sorted = [...next].sort((a, b) =>
          Math.abs(a.col / Math.max(1, a.cols - 1) - node.col / Math.max(1, node.cols - 1)) -
          Math.abs(b.col / Math.max(1, b.cols - 1) - node.col / Math.max(1, node.cols - 1)));
        node.edges = sorted.slice(0, rng.chance(0.45) ? 2 : 1).map((n) => n.col);
      }
      // every next-row node reachable from somewhere
      for (const n of rows[row + 1]) {
        if (!rows[row].some((p) => p.edges.includes(n.col))) rows[row][0].edges.push(n.col);
      }
    }
    acts.push(rows);
  }
  return acts;
}
export function nodeXY(node, x0, y0, w, h) {
  const fx = node.cols === 1 ? 0.5 : node.col / (node.cols - 1);
  return { x: x0 + 30 + fx * (w - 60), y: y0 + h - 24 - (node.row / 14) * (h - 48) };
}
