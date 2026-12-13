// Shared interface pieces: DOM helpers, the card face, tooltips, the top bar and overlay panels.

function el(tag, cls = '', html = '') {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (html) node.innerHTML = html;
  return node;
}

function escapeHtml(text) {
  return String(text).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
}

const KEYWORD_PATTERN = new RegExp(`\\b(${Object.keys(KEYWORDS).join('|')})\\b`, 'g');

function formatCardText(card, combat, target) {
  const def = cardDef(card);
  const { values, changed } = cardValuesLive(combat, card, target);
  let html = escapeHtml(def.text).replace(/\{(\w+)\}/g, (_, key) => {
    const cls = changed[key] ? ` class="num ${changed[key]}"` : ' class="num"';
    return `<b${cls}>${values[key] ?? ''}</b>`;
  });
  html = html.replace(KEYWORD_PATTERN, '<span class="kw">$1</span>');
  return html.replace(/\n/g, '<br>');
}

function cardKeywordTips(card) {
  const text = cardDef(card).text;
  const found = Object.keys(KEYWORDS).filter((word) => new RegExp(`\\b${word}\\b`).test(text));
  if (cardDef(card).type === 'hymn' && !found.includes('Hymn')) found.push('Hymn');
  return found.map((word) => `<b>${word}</b>: ${KEYWORDS[word]}`).join('<br>');
}

const TYPE_LABEL = { attack: 'Attack', skill: 'Skill', hymn: 'Hymn', curse: 'Status' };

function cardHtml(card, combat = null, { key = '', target = null } = {}) {
  const def = cardDef(card);
  const tone = def.tone ? TONES[def.tone] : null;
  const cost = cardCost(card);
  const toneBadge = tone
    ? `<div class="card-tone" style="--tone:${tone.color}">${glyphSvg('bell', '#10131a', 16)}<span>${tone.name}</span></div>`
    : '';
  const costHtml = cost === null ? '' : `<div class="card-cost">${cost}</div>`;
  const artColor = tone ? tone.color : '#b48cff';
  return `
    <div class="card-frame">
      <div class="card-art" style="--art:${artColor};--art-dark:${tone ? tone.dark : '#2a1a40'}">${glyphSvg(def.glyph, artColor, 70)}</div>
      ${costHtml}
      ${toneBadge}
      <div class="card-name${cardName(card).length > 12 ? ' long' : ''}">${escapeHtml(cardName(card))}</div>
      <div class="card-type">${TYPE_LABEL[def.type]}${def.rarity !== 'starter' && def.rarity !== 'status' ? ` <i class="gem ${def.rarity}"></i>` : ''}</div>
      <div class="card-text"><div>${formatCardText(card, combat, target)}</div></div>
    </div>
    ${key ? `<div class="card-key">${key}</div>` : ''}`;
}

function cardElement(card, combat = null, opts = {}) {
  const def = cardDef(card);
  const node = el('div', `card type-${def.type} rarity-${def.rarity}${card.upgraded ? ' upgraded' : ''}${def.tone ? ` tone-${def.tone}` : ''}`);
  node.dataset.uid = card.uid;
  node.innerHTML = cardHtml(card, combat, opts);
  const tips = cardKeywordTips(card);
  if (tips) node.dataset.tip = tips;
  return node;
}

// ---------- tooltips ----------

function initTooltips() {
  const tip = document.getElementById('tooltip');
  document.addEventListener('mouseover', (event) => {
    const host = event.target.closest('[data-tip]');
    if (!host || !host.dataset.tip) { tip.classList.remove('show'); return; }
    tip.innerHTML = host.dataset.tip;
    tip.classList.add('show');
    const stage = document.getElementById('stage').getBoundingClientRect();
    const scale = stage.width / 1280;
    const r = host.getBoundingClientRect();
    let x = (r.right - stage.left) / scale + 10;
    let y = (r.top - stage.top) / scale;
    if (x > 1280 - 270) x = (r.left - stage.left) / scale - 270;
    y = Math.max(8, Math.min(y, 800 - tip.offsetHeight - 8));
    tip.style.left = `${Math.max(8, x)}px`;
    tip.style.top = `${y}px`;
  });
}

function hideTooltip() {
  document.getElementById('tooltip').classList.remove('show');
}

// ---------- top bar ----------

function renderTopBar() {
  const bar = document.getElementById('topbar');
  const run = Game.run;
  if (!run || Game.screen === 'title') { bar.innerHTML = ''; bar.className = 'hidden'; return; }
  bar.className = '';
  const hp = Game.combat ? Game.combat.player.hp : run.hp;
  const floorText = run.nodeId === 'boss' ? 'The Belfry' : `Floor ${run.floor} / ${MAP_FLOORS}`;
  bar.innerHTML = `
    <div class="tb-title">HOLLOWBELL</div>
    <div class="tb-stat hp" data-tip="Your health. Reaching 0 ends the climb.">${glyphSvg('heart', '#ff5a6a', 22)}<span>${hp} / ${run.maxHp}</span></div>
    <div class="tb-stat gold" data-tip="Gold, spent at the Tinker.">${glyphSvg('coin', '#ffd84a', 22)}<span>${run.gold}</span></div>
    <div class="tb-stat floor" data-tip="How high you have climbed. The Mourning Bell waits above floor ${MAP_FLOORS}.">${glyphSvg('bell', '#e8d8b0', 20)}<span>${floorText}</span></div>
    <div class="tb-charms">${run.charms.map((id) => {
      const def = CHARM_DEFS[id];
      return `<div class="charm-icon" style="--c:${def.color}" data-tip="<b>${def.name}</b><br>${def.desc}">${glyphSvg(def.glyph, def.color, 24)}</div>`;
    }).join('')}</div>
    <button class="tb-btn" data-action="deck" data-tip="View your whole deck. [D]">${glyphSvg('notes', '#e8d8b0', 18)}<span>Deck ${run.deck.length}</span><kbd>D</kbd></button>
    <button class="tb-btn" data-action="map" data-tip="Look at the tower map. [M]">${glyphSvg('crown', '#e8d8b0', 18)}<span>Map</span><kbd>M</kbd></button>
    <button class="tb-btn icon" data-action="sound" data-tip="Sound on or off. [S]">${Sound.muted ? 'Sound off' : 'Sound on'}</button>`;
  bar.querySelector('[data-action="deck"]').onclick = () => toggleDeckOverlay();
  bar.querySelector('[data-action="map"]').onclick = () => toggleMapOverlay();
  bar.querySelector('[data-action="sound"]').onclick = () => { soundToggleMute(); renderTopBar(); };
}

// ---------- overlays ----------

function openOverlay(title, body, { onClose = null, subtitle = '', closable = true } = {}) {
  const layer = document.getElementById('overlay');
  layer.innerHTML = '';
  const panel = el('div', 'overlay-panel');
  panel.appendChild(el('div', 'overlay-title', `${escapeHtml(title)}${subtitle ? `<small>${subtitle}</small>` : ''}`));
  panel.appendChild(body);
  if (closable) {
    const close = el('button', 'btn overlay-close', 'Close <kbd>Esc</kbd>');
    close.onclick = () => closeOverlay();
    panel.appendChild(close);
  }
  layer.appendChild(panel);
  layer.classList.add('open');
  Game.overlay = { onClose, closable, kind: title };
}

function closeOverlay() {
  const layer = document.getElementById('overlay');
  if (!Game.overlay) return;
  const { onClose } = Game.overlay;
  layer.classList.remove('open');
  layer.innerHTML = '';
  Game.overlay = null;
  hideTooltip();
  if (onClose) onClose();
}

function cardGrid(cards, { onPick = null, preview = null, combat = null } = {}) {
  const grid = el('div', 'card-grid');
  cards.forEach((card, i) => {
    const shown = preview === 'upgrade' ? { ...card, upgraded: true } : card;
    const node = cardElement(shown, combat);
    if (onPick) {
      node.classList.add('pickable');
      node.onclick = () => { sfx('click'); onPick(card, i); };
    }
    grid.appendChild(node);
  });
  if (!cards.length) grid.appendChild(el('div', 'empty-note', 'No cards here.'));
  return grid;
}

function toggleDeckOverlay(cards = null, title = 'Your Deck') {
  if (Game.overlay && Game.overlay.kind === title) { closeOverlay(); return; }
  if (!Game.run) return;
  const list = cards || Game.run.deck;
  openOverlay(title, cardGrid(deckSorted(list)), { subtitle: `${list.length} cards` });
}

function pickCardOverlay(title, cards, onPick, { preview = null, closable = true, onCancel = null } = {}) {
  openOverlay(title, cardGrid(deckSorted(cards), {
    preview,
    onPick: (card) => { Game.overlay.onClose = null; closeOverlay(); onPick(card); },
  }), { closable, onClose: onCancel, subtitle: preview === 'upgrade' ? 'Showing each card upgraded' : '' });
}
