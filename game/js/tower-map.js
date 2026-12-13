// The tower map: twelve floors of branching rooms joined by stairs, and the belfry (the boss) on top.

const MAP_FLOORS = 12;
const MAP_COLS = 6;

const ROOM_TYPES = {
  fight: { name: 'Fight', glyph: 'swords', color: '#d9cbb0', desc: 'Creatures of the tower.' },
  elite: { name: 'Elite', glyph: 'horns', color: '#ff6b5a', desc: 'A strong foe guarding a charm.' },
  rest: { name: 'Hearth', glyph: 'flame', color: '#ffae4a', desc: 'Rest to heal, or temper a card.' },
  shop: { name: 'Tinker', glyph: 'coin', color: '#ffd84a', desc: 'Buy cards and charms, or remove a card.' },
  event: { name: 'Echo', glyph: 'question', color: '#8fd0ff', desc: 'Something unexpected.' },
  treasure: { name: 'Reliquary', glyph: 'chest', color: '#f0c060', desc: 'A charm waits here.' },
  boss: { name: 'The Belfry', glyph: 'bell', color: '#ffcf6a', desc: 'The Mourning Bell.' },
};

function generateTowerMap(rng) {
  const grid = Array.from({ length: MAP_FLOORS }, () => new Array(MAP_COLS).fill(null));
  const nodeAt = (row, col) => {
    if (!grid[row][col]) grid[row][col] = { id: `${row}-${col}`, row, col, type: null, next: [], prev: [] };
    return grid[row][col];
  };
  const linked = (row, col, toCol) => grid[row][col] && grid[row][col].next.includes(`${row + 1}-${toCol}`);

  let firstStart = -1;
  for (let path = 0; path < 6; path++) {
    let col = rng.int(0, MAP_COLS - 1);
    if (path === 1) while (col === firstStart) col = rng.int(0, MAP_COLS - 1);
    if (path === 0) firstStart = col;
    for (let row = 0; row < MAP_FLOORS; row++) {
      const node = nodeAt(row, col);
      if (row === MAP_FLOORS - 1) break;
      let nextCol = Math.max(0, Math.min(MAP_COLS - 1, col + rng.int(-1, 1)));
      // Stairs never cross: a diagonal is refused if its neighbour already climbs the other way.
      if (nextCol === col + 1 && linked(row, col + 1, col)) nextCol = col;
      if (nextCol === col - 1 && linked(row, col - 1, col)) nextCol = col;
      const child = nodeAt(row + 1, nextCol);
      if (!node.next.includes(child.id)) node.next.push(child.id);
      if (!child.prev.includes(node.id)) child.prev.push(node.id);
      col = nextCol;
    }
  }

  const nodes = grid.flat().filter(Boolean);
  const boss = { id: 'boss', row: MAP_FLOORS, col: (MAP_COLS - 1) / 2, type: 'boss', next: [], prev: [] };
  for (const node of nodes) {
    if (node.row === MAP_FLOORS - 1) {
      node.next.push(boss.id);
      boss.prev.push(node.id);
    }
  }
  const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));
  for (const node of nodes.sort((a, b) => a.row - b.row || a.col - b.col)) assignRoomType(node, byId, rng);
  ensureRoom(nodes, 'shop', 3, 9, rng);
  ensureRoom(nodes, 'elite', 5, 10, rng);
  nodes.push(boss);
  return { nodes, bossId: boss.id };
}

function assignRoomType(node, byId, rng) {
  const row = node.row;
  if (row === 0) { node.type = 'fight'; return; }
  if (row === 5) { node.type = 'treasure'; return; }
  if (row === MAP_FLOORS - 1) { node.type = 'rest'; return; }
  const parentTypes = node.prev.map((id) => byId[id].type);
  const options = [['fight', 46], ['event', 22]];
  if (row >= 4) options.push(['elite', 13]);
  if (row >= 3 && row !== MAP_FLOORS - 2) options.push(['rest', 11]);
  if (row >= 2) options.push(['shop', 8]);
  for (let tries = 0; tries < 12; tries++) {
    const type = rng.weighted(options);
    if (['elite', 'rest', 'shop'].includes(type) && parentTypes.includes(type)) continue;
    node.type = type;
    return;
  }
  node.type = 'fight';
}

function ensureRoom(nodes, type, fromRow, toRow, rng) {
  if (nodes.some((n) => n.type === type)) return;
  const spots = nodes.filter((n) => n.row >= fromRow && n.row <= toRow && (n.type === 'fight' || n.type === 'event'));
  if (spots.length) rng.pick(spots).type = type;
}

function mapNode(map, id) {
  return map.nodes.find((n) => n.id === id);
}

// The rooms the climber may enter next: the first floor at the start, else the stairs up from here.
function reachableNodes(run) {
  if (!run.nodeId) return run.map.nodes.filter((n) => n.row === 0);
  const here = mapNode(run.map, run.nodeId);
  return here.next.map((id) => mapNode(run.map, id));
}
