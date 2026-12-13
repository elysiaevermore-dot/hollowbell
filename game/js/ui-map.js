// Drawing the tower map (full screen, overlay and the mini map beside combat) and choosing a room.

function nodeJitter(id, range) {
  const h = seedFromText(id);
  return ((h % 1000) / 1000 - 0.5) * range;
}

function mapLayout(width, height, pad) {
  const top = pad + 34;
  const bottom = height - pad;
  const rowGap = (bottom - top) / MAP_FLOORS;
  const colGap = (width - pad * 2) / (MAP_COLS - 1);
  return (node) => {
    if (node.type === 'boss') return { x: width / 2, y: top - 6 };
    return {
      x: pad + node.col * colGap + nodeJitter(node.id, colGap * 0.35),
      y: bottom - node.row * rowGap + nodeJitter(`${node.id}y`, rowGap * 0.25),
    };
  };
}

function nodeState(run, node, reachableIds) {
  if (run.nodeId === node.id) return 'current';
  if (run.visited.includes(node.id)) return 'visited';
  if (reachableIds.includes(node.id)) return 'reachable';
  return 'future';
}

function towerMapSvg(run, { width = 520, height = 720, compact = false, selectedId = null } = {}) {
  const pad = compact ? 16 : 40;
  const pos = mapLayout(width, height, pad);
  const reachable = Game.screen === 'map' || compact ? reachableNodes(run).map((n) => n.id) : [];
  const nodes = run.map.nodes;
  const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));
  const radius = compact ? 7 : 17;
  let edges = '';
  for (const node of nodes) {
    const a = pos(node);
    for (const nextId of node.next) {
      const b = pos(byId[nextId]);
      const walked = run.visited.includes(node.id) && (run.visited.includes(nextId) || run.nodeId === nextId);
      const ahead = run.nodeId === node.id && reachable.includes(nextId);
      edges += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" class="edge${walked ? ' walked' : ''}${ahead ? ' ahead' : ''}"/>`;
    }
  }
  let floors = '';
  if (!compact) {
    const rowGap = (height - pad - (pad + 34)) / MAP_FLOORS;
    for (let r = 0; r < MAP_FLOORS; r++) {
      const y = height - pad - r * rowGap;
      floors += `<text x="8" y="${y + 4}" class="floor-num">${r + 1}</text>`;
    }
  }
  const nodeMarks = nodes.map((node) => {
    const p = pos(node);
    const type = ROOM_TYPES[node.type];
    const state = nodeState(run, node, reachable);
    const r = node.type === 'boss' ? radius * 1.9 : radius;
    const sel = selectedId === node.id ? ' selected' : '';
    const gs = r * 1.25;
    return `<g class="map-node ${state}${sel} room-${node.type}" data-node="${node.id}" transform="translate(${p.x} ${p.y})">
      <circle r="${r + (compact ? 2 : 5)}" class="halo"/>
      <circle r="${r}" class="disc"/>
      <g transform="translate(${-gs / 2} ${-gs / 2})"><svg width="${gs}" height="${gs}" viewBox="0 0 100 100" style="color:${type.color}">${GLYPHS[type.glyph]}</svg></g>
    </g>`;
  }).join('');
  const svg = `<svg class="tower-map${compact ? ' compact' : ''}" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
    <defs><pattern id="bricks${compact ? 'c' : 'f'}" width="40" height="20" patternUnits="userSpaceOnUse">
      <rect width="40" height="20" fill="#1b1a22"/><path d="M0 0 H40 M0 10 H40 M10 0 V10 M30 10 V20" stroke="#262430" stroke-width="1.5"/></pattern></defs>
    <path d="M${pad * 0.4} ${height - 4} L${pad * 0.4} ${pad + 40} Q${width / 2} ${-10} ${width - pad * 0.4} ${pad + 40} L${width - pad * 0.4} ${height - 4} Z" fill="url(#bricks${compact ? 'c' : 'f'})" stroke="#3a3446" stroke-width="3"/>
    ${floors}${edges}${nodeMarks}
  </svg>`;
  const wrap = el('div', 'map-wrap', svg);
  return wrap;
}

function mapLegend() {
  return `<div class="map-legend">${Object.entries(ROOM_TYPES).map(([, t]) =>
    `<div class="legend-row">${glyphSvg(t.glyph, t.color, 26)}<div><b>${t.name}</b><span>${t.desc}</span></div></div>`).join('')}</div>`;
}

// ---------- the map screen ----------

function showMapScreen() {
  Game.screen = 'map';
  Game.combat = null;
  Game.keyHandler = null;
  hideTooltip();
  const run = Game.run;
  const choices = reachableNodes(run);
  if (!Game.mapSelect || !choices.some((n) => n.id === Game.mapSelect)) Game.mapSelect = choices[0]?.id || null;
  const view = document.getElementById('view');
  view.innerHTML = '';
  view.className = 'screen-map';

  const left = el('div', 'map-side left');
  left.innerHTML = `
    <h2>The Tower of Hollowbell</h2>
    <p class="lore">The Mourning Bell has rung every night since the founders fell silent. Climb the tower, room by room, and still it.</p>
    <div class="run-summary">
      <div>${glyphSvg('heart', '#ff5a6a', 18)} ${run.hp} / ${run.maxHp} HP</div>
      <div>${glyphSvg('coin', '#ffd84a', 18)} ${run.gold} gold</div>
      <div>${glyphSvg('notes', '#e8d8b0', 18)} ${run.deck.length} cards</div>
      <div>${glyphSvg('bell', '#ffcf6a', 18)} ${run.stats.chords} Chords rung</div>
    </div>
    <div class="map-help"><kbd>&larr;</kbd><kbd>&rarr;</kbd> choose a room &nbsp; <kbd>Enter</kbd> climb<br>or click a glowing room</div>`;
  const center = el('div', 'map-center');
  center.appendChild(towerMapSvg(run, { width: 560, height: 730, selectedId: Game.mapSelect }));
  const right = el('div', 'map-side right', `<h3>Rooms</h3>${mapLegend()}`);
  const sel = Game.mapSelect && mapNode(run.map, Game.mapSelect);
  if (sel) right.appendChild(el('div', 'map-next', `Next: <b>${ROOM_TYPES[sel.type].name}</b> on ${sel.type === 'boss' ? 'the belfry' : `floor ${sel.row + 1}`}`));
  view.append(left, center, right);

  center.querySelectorAll('.map-node.reachable').forEach((node) => {
    node.addEventListener('click', () => enterRoom(node.dataset.node));
    node.addEventListener('mouseenter', () => {
      Game.mapSelect = node.dataset.node;
      center.querySelectorAll('.map-node.selected').forEach((n) => n.classList.remove('selected'));
      node.classList.add('selected');
    });
  });
  renderTopBar();
}

function moveMapSelection(dir) {
  const choices = reachableNodes(Game.run).sort((a, b) => a.col - b.col);
  if (!choices.length) return;
  const i = Math.max(0, choices.findIndex((n) => n.id === Game.mapSelect));
  Game.mapSelect = choices[(i + dir + choices.length) % choices.length].id;
  sfx('click');
  showMapScreen();
}

function toggleMapOverlay() {
  if (Game.overlay && Game.overlay.kind === 'Tower Map') { closeOverlay(); return; }
  if (!Game.run || Game.screen === 'map') return;
  const body = el('div', 'map-overlay-body');
  body.appendChild(towerMapSvg(Game.run, { width: 470, height: 640 }));
  body.appendChild(el('div', 'map-side right', mapLegend()));
  openOverlay('Tower Map', body);
}
