// The combat screen: the hand, the Bellwright, enemies with intents, energy, piles, the Chord track,
// the mini map, and the turn loop that paces the engine's events into something you can follow.

const HAND_CENTER_X = 610;
const HAND_TOP_Y = 568;
const DRAW_PILE_POS = { x: 70, y: 735 };
const DISCARD_PILE_POS = { x: 1190, y: 735 };

function startCombatScreen(kind, enemyIds) {
  const run = Game.run;
  Game.combat = createCombat(run, enemyIds, kind);
  Game.screen = 'combat';
  Game.keyHandler = null;
  Game.sel = null;
  Game.endArmed = false;
  Game.targetUid = null;
  buildCombatDom();
  registerCombatFx();
  renderTopBar();
  syncCombat();
  const c = Game.combat;
  showBanner(kind === 'boss' ? 'The Mourning Bell' : kind === 'elite' ? 'Elite' : 'Fight', kind);
  setTimeout(() => {
    startPlayerTurn(c);
    showBanner('Your Turn');
    sfx('turn');
    syncCombat();
  }, 700 * (window.HB_SPEED || 1));
}

function buildCombatDom() {
  const view = document.getElementById('view');
  view.className = 'screen-combat';
  view.innerHTML = `
    <div class="battlefield">
      <div class="room-label" id="room-label"></div>
      <div class="chord-track" id="chord-track" data-tip="<b>Chord</b>: ${KEYWORDS.Chord}<br><b>Resonant</b>: ${KEYWORDS.Resonant}"></div>
      <div class="unit player-unit" id="player-unit">
        <div class="sprite">${spriteSvg('bellwright', 210)}</div>
        <div class="unit-name">The Bellwright</div>
        <div class="hpbar"><div class="fill"></div><div class="ward-badge"></div><span class="hp-text"></span></div>
        <div class="statuses"></div>
      </div>
      <div class="enemies" id="enemies"></div>
    </div>
    <aside class="side-panel">
      <div class="side-title">The Climb</div>
      <div id="mini-map"></div>
      <div class="side-room" id="side-room"></div>
      <div class="side-guide">
        <div class="guide-title">Ring a Chord</div>
        <div class="guide-tones"><span class="tone-pill tone-L">Low</span>&rarr;<span class="tone-pill tone-M">Mid</span>&rarr;<span class="tone-pill tone-H">High</span></div>
        <div class="guide-text">Three rising tones in a row strike the tower bell: damage to ALL enemies.</div>
      </div>
    </aside>
    <div class="energy-orb" id="energy-orb" data-tip="<b>Energy</b>: spent to play cards. Refills to full each turn."><div class="energy-num"></div><div class="energy-label">ENERGY</div></div>
    <button class="pile draw-pile" id="draw-pile" data-tip="Draw pile: the cards you will draw next (shown sorted). [A]"><div class="pile-stack"></div><div class="pile-count"></div><div class="pile-label">Draw</div><kbd>A</kbd></button>
    <button class="pile discard-pile" id="discard-pile" data-tip="Discard pile: shuffled back in when the draw pile runs out. [Z]"><div class="pile-stack"></div><div class="pile-count"></div><div class="pile-label">Discard</div><kbd>Z</kbd></button>
    <div class="exhaust-count" id="exhaust-count"></div>
    <button class="end-turn" id="end-turn"><span class="end-label">End Turn</span><kbd>E</kbd></button>
    <div class="hand" id="hand"></div>
    <svg class="aim-layer" id="aim-layer" viewBox="0 0 1280 800"><path id="aim-path" d=""/><circle id="aim-head" r="9" cx="-50" cy="-50"/></svg>
    <div class="hint-bar" id="hint-bar"></div>`;
  document.getElementById('end-turn').onclick = () => requestEndTurn();
  document.getElementById('draw-pile').onclick = () => toggleDeckOverlay(Game.combat.draw, 'Draw Pile');
  document.getElementById('discard-pile').onclick = () => toggleDeckOverlay(Game.combat.discard, 'Discard Pile');
  const mini = document.getElementById('mini-map');
  mini.appendChild(towerMapSvg(Game.run, { width: 196, height: 262, compact: true }));
  const node = mapNode(Game.run.map, Game.run.nodeId);
  document.getElementById('side-room').innerHTML = node
    ? `${glyphSvg(ROOM_TYPES[node.type].glyph, ROOM_TYPES[node.type].color, 20)} <b>${ROOM_TYPES[node.type].name}</b>${node.type === 'boss' ? '' : ` &middot; Floor ${node.row + 1}`}`
    : '';
  document.getElementById('room-label').textContent = node && node.type === 'boss' ? 'The Belfry' : `Floor ${Game.run.floor}`;
}

// ---------- syncing the DOM to the combat state ----------

function unitElement(unit) {
  if (!unit) return null;
  if (unit.isPlayer) return document.getElementById('player-unit');
  return document.querySelector(`.enemy[data-uid="${unit.uid}"]`);
}

function statusChips(unit) {
  return Object.entries(unit.statuses).filter(([, n]) => n > 0).map(([key, n]) => {
    const def = STATUS_DEFS[key];
    if (!def) return '';
    return `<div class="chip" style="--c:${def.color}" data-tip="${escapeHtml(statusText(key, n))}">${glyphSvg(def.glyph, def.color, 16)}<span>${n}</span></div>`;
  }).join('');
}

function syncUnit(node, unit) {
  const pct = Math.max(0, unit.hp / unit.maxHp) * 100;
  node.querySelector('.hpbar .fill').style.width = `${pct}%`;
  node.querySelector('.hp-text').textContent = `${unit.hp} / ${unit.maxHp}`;
  const ward = node.querySelector('.ward-badge');
  ward.innerHTML = unit.ward > 0 ? `${glyphSvg('shield', '#9fd0ff', 26)}<span>${unit.ward}</span>` : '';
  ward.classList.toggle('on', unit.ward > 0);
  node.querySelector('.hpbar').classList.toggle('warded', unit.ward > 0);
  node.querySelector('.statuses').innerHTML = statusChips(unit);
}

function intentHtml(c, e) {
  const { kinds, text, move } = intentSummary(c, e);
  if (!move) return '';
  const icons = kinds.map((kind) => glyphSvg(INTENT_STYLE[kind].glyph, INTENT_STYLE[kind].color, 30)).join('');
  const tip = intentTip(c, e, move);
  return `<div class="intent-bubble${kinds.includes('attack') ? ' attacking' : ''}" data-tip="${escapeHtml(tip)}">${icons}${text ? `<span class="intent-num">${text}</span>` : ''}</div>
    <div class="intent-name">${move.name}</div>`;
}

function intentTip(c, e, move) {
  const parts = [];
  if (move.dmg) {
    const per = attackDamage(move.dmg, e, c.player);
    parts.push(`Attacks for ${per}${move.hits > 1 ? ` damage ${move.hits} times` : ' damage'}.`);
  }
  if (move.charge) parts.push('Gathers strength for something terrible.');
  if (move.ward) parts.push(`Gains ${move.ward} Ward.`);
  if (move.allyWard) parts.push(`Gives every ally ${move.allyWard} Ward.`);
  if (move.buff) parts.push(`Gains ${Object.entries(move.buff).map(([k, n]) => `${n} ${STATUS_DEFS[k].name}`).join(', ')}.`);
  if (move.allBuff) parts.push(`Every ally gains ${Object.entries(move.allBuff).map(([k, n]) => `${n} ${STATUS_DEFS[k].name}`).join(', ')}.`);
  if (move.apply) parts.push(`Inflicts ${Object.entries(move.apply).map(([k, n]) => `${n} ${STATUS_DEFS[k].name}`).join(', ')} on you.`);
  if (move.addCards) parts.push(`Puts ${Object.values(move.addCards)[0]} Discord into your discard pile.`);
  if (move.summon) parts.push('Calls bell shards to its side.');
  return `${move.name}: ${parts.join(' ')}`;
}

function enemyPositions(count) {
  const left = count >= 3 ? 420 : 470;
  const right = 1010;
  if (count === 1) return [770];
  const gap = (right - left) / count;
  return Array.from({ length: count }, (_, i) => left + gap * (i + 0.5));
}

function syncEnemies(c) {
  const box = document.getElementById('enemies');
  const living = c.enemies.filter((e) => !e.dead || document.querySelector(`.enemy[data-uid="${e.uid}"]:not(.gone)`));
  const xs = enemyPositions(c.enemies.filter((e) => !e.dead).length || 1);
  let slot = 0;
  for (const e of living) {
    let node = box.querySelector(`.enemy[data-uid="${e.uid}"]`);
    if (!node) {
      node = el('div', `unit enemy${e.def.boss ? ' boss' : ''}${e.def.elite ? ' elite' : ''}`);
      node.dataset.uid = e.uid;
      node.innerHTML = `
        <div class="intent"></div>
        <div class="sprite" style="width:${e.def.size}px;height:${e.def.size}px">${spriteSvg(e.def.art, e.def.size)}</div>
        <div class="unit-name">${e.name}</div>
        <div class="hpbar"><div class="fill"></div><div class="ward-badge"></div><span class="hp-text"></span></div>
        <div class="statuses"></div>
        <div class="target-ring"></div>`;
      node.addEventListener('click', () => onEnemyClicked(e.uid));
      node.addEventListener('mouseenter', () => { if (Game.sel) { Game.targetUid = e.uid; syncTargeting(); } });
      node.classList.add('arriving');
      setTimeout(() => node.classList.remove('arriving'), 500);
      box.appendChild(node);
    }
    if (!e.dead) {
      node.style.left = `${xs[slot] - 110}px`;
      slot += 1;
      syncUnit(node, e);
      node.querySelector('.intent').innerHTML = c.phase === 'player' || c.phase === 'start' ? intentHtml(c, e) : node.querySelector('.intent').innerHTML;
    } else if (!node.classList.contains('dying')) {
      node.classList.add('dying');
      setTimeout(() => node.classList.add('gone'), 650);
    }
  }
}

function syncCombat() {
  const c = Game.combat;
  if (!c || Game.screen !== 'combat') return;
  syncUnit(document.getElementById('player-unit'), c.player);
  syncEnemies(c);
  const orb = document.getElementById('energy-orb');
  orb.querySelector('.energy-num').textContent = `${c.energy}/${c.maxEnergy}`;
  orb.classList.toggle('empty', c.energy === 0);
  setPile('draw-pile', c.draw.length);
  setPile('discard-pile', c.discard.length);
  document.getElementById('exhaust-count').textContent = c.exhaust.length ? `Exhausted ${c.exhaust.length}` : '';
  syncChordTrack(c);
  syncHand(c);
  syncEndTurn(c);
  syncTargeting();
  renderTopBarHp(c);
}

function renderTopBarHp(c) {
  const hp = document.querySelector('#topbar .tb-stat.hp span');
  if (hp) hp.textContent = `${c.player.hp} / ${c.player.maxHp}`;
}

function setPile(id, count) {
  const node = document.getElementById(id);
  node.querySelector('.pile-count').textContent = count;
  node.querySelector('.pile-stack').style.setProperty('--layers', Math.min(4, Math.ceil(count / 3)));
}

function syncChordTrack(c) {
  const track = document.getElementById('chord-track');
  const steps = ['L', 'M', 'H'];
  const wild = c.player.statuses.wildtone ? ' wild' : '';
  track.innerHTML = `<div class="chord-label">CHORD</div>${steps.map((t, i) =>
    `<div class="chord-pip tone-${t}${c.chordStep > i ? ' lit' : ''}${c.chordStep === i ? ' next' + wild : ''}">${glyphSvg('bell', '#0d1016', 18)}<span>${TONES[t].name}</span></div>`).join('<div class="chord-link"></div>')}
    <div class="chord-count" data-tip="Chords rung this combat">&times;${c.chords}</div>`;
}

function syncEndTurn(c) {
  const btn = document.getElementById('end-turn');
  const playable = c.hand.some((card) => !cardPlayableReason(c, card));
  btn.disabled = c.phase !== 'player' || !!c.result;
  btn.classList.toggle('ready', c.phase === 'player' && !playable);
  btn.classList.toggle('armed', !!Game.endArmed);
  btn.querySelector('.end-label').textContent = c.phase !== 'player' ? 'Enemy Turn' : Game.endArmed ? 'End turn?' : 'End Turn';
}

// ---------- the hand ----------

function handSlots(n) {
  const spacing = n <= 1 ? 0 : Math.min(132, 720 / (n - 1));
  const mid = (n - 1) / 2;
  return Array.from({ length: n }, (_, i) => {
    const off = i - mid;
    return { x: HAND_CENTER_X + off * spacing - 75, y: HAND_TOP_Y + Math.abs(off) * Math.abs(off) * 2.2, r: off * 2.4 };
  });
}

function syncHand(c) {
  const hand = document.getElementById('hand');
  const present = new Set(c.hand.map((card) => String(card.uid)));
  hand.querySelectorAll('.card').forEach((node) => {
    if (!present.has(node.dataset.uid) && !node.classList.contains('leaving')) node.remove();
  });
  const slots = handSlots(c.hand.length);
  const target = Game.targetUid ? c.enemies.find((e) => e.uid === Game.targetUid) : null;
  let drawDelay = 0;
  c.hand.forEach((card, i) => {
    let node = hand.querySelector(`.card[data-uid="${card.uid}"]`);
    const key = i < 9 ? String(i + 1) : i === 9 ? '0' : '';
    if (!node) {
      node = cardElement(card, c, { key });
      node.style.setProperty('--x', `${DRAW_PILE_POS.x - 75}px`);
      node.style.setProperty('--y', `${DRAW_PILE_POS.y - 105}px`);
      node.style.setProperty('--r', '-30deg');
      node.style.setProperty('--s', '0.3');
      node.classList.add('drawing');
      hand.appendChild(node);
      attachCardPointer(node, card.uid);
      const delay = drawDelay;
      drawDelay += 70;
      setTimeout(() => { node.classList.remove('drawing'); node.style.setProperty('--s', '1'); positionCard(node, slots[c.hand.findIndex((h) => h.uid === card.uid)]); }, 30 + delay);
    } else {
      node.innerHTML = cardHtml(card, c, { key, target: Game.sel && Game.sel.uid === card.uid ? target : null });
      positionCard(node, slots[i]);
    }
    node.style.zIndex = String(10 + i);
    const reason = cardPlayableReason(c, card);
    node.classList.toggle('unplayable', !!reason && c.phase === 'player');
    node.classList.toggle('selected', !!(Game.sel && Game.sel.uid === card.uid));
    node.classList.toggle('resonant-ready', c.phase === 'player' && !reason && cardIsResonant(c, card));
    node.classList.toggle('chord-ready', c.phase === 'player' && !reason && cardDef(card).tone && (TONES[cardDef(card).tone].rank === c.chordStep + 1 || !!c.player.statuses.wildtone));
  });
}

function positionCard(node, slot) {
  if (!slot || node.classList.contains('dragging')) return;
  node.style.setProperty('--x', `${slot.x}px`);
  node.style.setProperty('--y', `${slot.y}px`);
  node.style.setProperty('--r', `${slot.r}deg`);
}

// ---------- choosing and playing cards ----------

function cardNeedsTarget(card) {
  return cardDef(card).target === 'enemy';
}

function selectCard(uid) {
  const c = Game.combat;
  const card = c.hand.find((h) => h.uid === uid);
  if (!card) return;
  const reason = cardPlayableReason(c, card);
  if (reason) { denyCard(uid, reason); return; }
  if (Game.sel && Game.sel.uid === uid) { confirmPlay(); return; }
  const living = livingEnemies(c);
  if (!cardNeedsTarget(card) || living.length === 1) {
    playSelected(uid, living[0]?.uid);
    return;
  }
  Game.sel = { uid };
  if (!Game.targetUid || !living.some((e) => e.uid === Game.targetUid)) Game.targetUid = living[0].uid;
  sfx('click');
  syncCombat();
}

function confirmPlay() {
  if (!Game.sel) return;
  playSelected(Game.sel.uid, Game.targetUid);
}

function cancelSelection() {
  Game.sel = null;
  hideAim();
  syncCombat();
}

function cycleTarget(dir) {
  const c = Game.combat;
  const living = livingEnemies(c);
  if (!living.length) return;
  const i = Math.max(0, living.findIndex((e) => e.uid === Game.targetUid));
  Game.targetUid = living[(i + dir + living.length) % living.length].uid;
  sfx('click');
  syncCombat();
}

function syncTargeting() {
  const c = Game.combat;
  document.querySelectorAll('.enemy').forEach((node) => node.classList.toggle('targeted', !!Game.sel && node.dataset.uid === Game.targetUid));
  const hint = document.getElementById('hint-bar');
  if (!hint) return;
  if (Game.sel) hint.innerHTML = 'Choose a target: click an enemy, or <kbd>&larr;</kbd><kbd>&rarr;</kbd> then <kbd>Enter</kbd>. <kbd>Esc</kbd> cancels.';
  else if (c && c.phase === 'player') hint.innerHTML = 'Click or drag a card, or press its number. <kbd>E</kbd> ends the turn.';
  else hint.innerHTML = '';
}

function onEnemyClicked(uid) {
  if (!Game.sel) return;
  Game.targetUid = uid;
  confirmPlay();
}

function denyCard(uid, reason) {
  const node = document.querySelector(`#hand .card[data-uid="${uid}"]`);
  pulseClass(node, 'denied', 380);
  floatText(node, reason, 'deny', { dy: -120 });
  sfx('deny');
}

function playSelected(uid, targetUid) {
  const c = Game.combat;
  const node = document.querySelector(`#hand .card[data-uid="${uid}"]`);
  const card = c.hand.find((h) => h.uid === uid);
  if (!card) return;
  const target = c.enemies.find((e) => e.uid === targetUid);
  Game.sel = null;
  hideAim();
  if (node) {
    node.classList.add('leaving');
    node.classList.remove('dragging');
    const dest = cardNeedsTarget(card) && target ? stagePoint(unitElement(target).querySelector('.sprite')) : { x: 640, y: 330 };
    node.style.setProperty('--x', `${dest.x - 75}px`);
    node.style.setProperty('--y', `${dest.y - 105}px`);
    node.style.setProperty('--r', '0deg');
    node.style.setProperty('--s', '0.55');
    setTimeout(() => node.remove(), 260);
  }
  setTimeout(() => {
    const ok = playCard(c, uid, targetUid);
    if (!ok) { syncCombat(); return; }
    syncCombat();
    renderTopBar();
    checkCombatEnd();
  }, 150 * (window.HB_SPEED || 1));
}

// Drag a card: release over an enemy (or above the hand, for untargeted cards) to play it.
function attachCardPointer(node, uid) {
  node.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    const c = Game.combat;
    if (!c || c.phase !== 'player') return;
    const start = { x: event.clientX, y: event.clientY };
    let dragging = false;
    const card = c.hand.find((h) => h.uid === uid);
    const move = (ev) => {
      const dist = Math.hypot(ev.clientX - start.x, ev.clientY - start.y);
      if (!dragging && dist > 10 && card && !cardPlayableReason(c, card)) {
        dragging = true;
        node.classList.add('dragging');
        Game.sel = { uid };
        hideTooltip();
      }
      if (!dragging) return;
      const p = clientToStage(ev.clientX, ev.clientY);
      if (cardNeedsTarget(card) && livingEnemies(c).length > 1) {
        const enemyNode = document.elementFromPoint(ev.clientX, ev.clientY)?.closest('.enemy');
        Game.targetUid = enemyNode ? enemyNode.dataset.uid : null;
        node.style.setProperty('--x', `${HAND_CENTER_X - 75}px`);
        node.style.setProperty('--y', `${HAND_TOP_Y - 70}px`);
        node.style.setProperty('--r', '0deg');
        drawAim({ x: HAND_CENTER_X, y: HAND_TOP_Y - 40 }, p);
        syncTargeting();
      } else {
        node.style.setProperty('--x', `${p.x - 75}px`);
        node.style.setProperty('--y', `${p.y - 105}px`);
        node.style.setProperty('--r', '0deg');
      }
    };
    const up = (ev) => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      if (!dragging) { selectCard(uid); return; }
      node.classList.remove('dragging');
      const p = clientToStage(ev.clientX, ev.clientY);
      const living = livingEnemies(c);
      if (cardNeedsTarget(card) && living.length > 1) {
        const enemyNode = document.elementFromPoint(ev.clientX, ev.clientY)?.closest('.enemy');
        if (enemyNode) { playSelected(uid, enemyNode.dataset.uid); return; }
      } else if (p.y < 520) {
        playSelected(uid, living[0]?.uid);
        return;
      }
      Game.sel = null;
      hideAim();
      syncCombat();
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  });
}

function clientToStage(x, y) {
  const sr = document.getElementById('stage').getBoundingClientRect();
  const scale = sr.width / 1280;
  return { x: (x - sr.left) / scale, y: (y - sr.top) / scale };
}

function drawAim(from, to) {
  const path = document.getElementById('aim-path');
  const head = document.getElementById('aim-head');
  const midX = (from.x + to.x) / 2;
  const midY = Math.min(from.y, to.y) - 120;
  path.setAttribute('d', `M${from.x} ${from.y} Q${midX} ${midY} ${to.x} ${to.y}`);
  head.setAttribute('cx', to.x);
  head.setAttribute('cy', to.y);
  document.getElementById('aim-layer').classList.add('on');
}

function hideAim() {
  const layer = document.getElementById('aim-layer');
  if (layer) layer.classList.remove('on');
}

// ---------- turns ----------

function requestEndTurn() {
  const c = Game.combat;
  if (!c || c.phase !== 'player' || c.result) return;
  const playable = c.hand.some((card) => !cardPlayableReason(c, card));
  if (playable && !Game.endArmed) {
    Game.endArmed = true;
    sfx('click');
    syncEndTurn(c);
    clearTimeout(Game.endArmTimer);
    Game.endArmTimer = setTimeout(() => { Game.endArmed = false; if (Game.combat) syncEndTurn(Game.combat); }, 2200);
    return;
  }
  Game.endArmed = false;
  runEnemyTurn();
}

async function runEnemyTurn() {
  const c = Game.combat;
  Game.sel = null;
  hideAim();
  document.querySelectorAll('#hand .card').forEach((node, i) => {
    node.classList.add('leaving');
    node.style.transitionDelay = `${i * 30}ms`;
    node.style.setProperty('--x', `${DISCARD_PILE_POS.x - 75}px`);
    node.style.setProperty('--y', `${DISCARD_PILE_POS.y - 105}px`);
    node.style.setProperty('--r', '25deg');
    node.style.setProperty('--s', '0.3');
    setTimeout(() => node.remove(), 420 + i * 30);
  });
  endPlayerTurn(c);
  syncCombat();
  if (checkCombatEnd()) return;
  await wait(450);
  showBanner('Enemy Turn', 'enemy');
  sfx('enemyTurn');
  await wait(650);
  for (const e of [...c.enemies]) {
    if (e.dead || c.result) continue;
    enemyStartTurn(c, e);
    syncCombat();
    if (e.dead) { await wait(350); if (checkCombatEnd()) return; continue; }
    const node = unitElement(e);
    const move = e.def.moves[e.intent];
    pulseClass(node, move.dmg ? 'lunge' : 'cast', 500);
    await wait(move.dmg ? 230 : 150);
    enemyAct(c, e);
    if (node) node.querySelector('.intent').innerHTML = '';
    syncCombat();
    renderTopBar();
    await wait(move.hits > 1 ? 550 + move.hits * 110 : 600);
    enemyEndTurn(c, e);
    if (checkCombatEnd()) return;
  }
  c.enemies.forEach((e) => planIntent(c, e));
  await wait(200);
  startPlayerTurn(c);
  if (checkCombatEnd()) return;
  showBanner('Your Turn');
  sfx('turn');
  syncCombat();
}

function checkCombatEnd() {
  const c = Game.combat;
  if (!c || !c.result || c.ended) return !!(c && c.result);
  c.ended = true;
  c.phase = 'over';
  const run = Game.run;
  run.hp = Math.max(0, c.player.hp);
  setTimeout(() => {
    if (c.result === 'defeat') {
      sfx('defeat');
      showEndScreen(false);
      return;
    }
    if (hasCharm(run, 'ember_lantern')) healHp(run, 6);
    if (c.kind === 'elite') run.stats.elites += 1;
    run.stats.fights += 1;
    if (c.kind === 'boss') { sfx('victory'); showEndScreen(true); return; }
    sfx('victory');
    showRewardScreen(c.kind);
  }, 900 * (window.HB_SPEED || 1));
  return true;
}

// ---------- engine events shown on screen ----------

function registerCombatFx() {
  let drawSoundAt = 0;
  Object.assign(FxHandlers, {
    damage: ({ target, amount, blocked }) => {
      const node = unitElement(target);
      const delay = nextStagger();
      if (amount > 0) {
        floatText(node?.querySelector('.sprite'), `-${amount}`, amount >= 15 ? 'dmg big' : 'dmg', { delay });
        pulseClass(node, 'hit', 350, delay);
        setTimeout(() => sfx(amount >= 15 ? 'bigHit' : 'hit'), delay);
        if (target.isPlayer || amount >= 15) setTimeout(() => screenShake(amount >= 15 ? 'big' : 'small'), delay);
      } else if (blocked > 0) {
        floatText(node?.querySelector('.sprite'), 'Blocked', 'blocked', { delay });
        setTimeout(() => sfx('block'), delay);
      }
      if (blocked > 0 && amount > 0) floatText(node?.querySelector('.hpbar'), `${blocked} blocked`, 'blocked small', { dy: -10, delay });
    },
    lifeLoss: ({ target, amount, cause }) => {
      const node = unitElement(target);
      floatText(node?.querySelector('.sprite'), `-${amount}`, cause === 'toll' ? 'toll' : 'dmg', { delay: nextStagger() });
      if (cause === 'toll') sfx('toll');
      pulseClass(node, 'hit', 350);
    },
    ward: ({ target, amount }) => {
      floatText(unitElement(target)?.querySelector('.hpbar'), `+${amount} Ward`, 'ward', { dy: -30 });
      sfx('ward');
    },
    status: ({ target, key, amount }) => {
      const def = STATUS_DEFS[key];
      if (!def) return;
      const node = unitElement(target);
      floatText(node?.querySelector('.sprite'), `${amount > 0 ? '+' : ''}${amount} ${def.name}`, 'status', { dy: -80, delay: nextStagger() });
      const bad = ['crack', 'dull', 'toll'].includes(key);
      sfx(bad === !target.isPlayer ? 'buff' : 'debuff');
    },
    death: ({ target }) => { sfx('death'); pulseClass(unitElement(target), 'dying', 800); },
    chord: ({ damage }) => {
      chordFlash();
      sfx('chord');
      screenShake('small');
      floatText(document.getElementById('chord-track'), `The bell rings: ${damage} to all`, 'chord-text', { dy: 30 });
    },
    play: ({ card, resonant, opener }) => {
      sfx('card');
      if (cardDef(card).tone) sfx('tone', cardDef(card).tone);
      if (resonant) floatText(document.getElementById('chord-track'), 'Resonant!', 'resonant', { dy: 50 });
      else if (opener && /Opener/.test(cardDef(card).text)) floatText(document.getElementById('chord-track'), 'Opener!', 'resonant', { dy: 50 });
    },
    draw: () => {
      const now = performance.now();
      if (now - drawSoundAt > 60) { sfx('draw'); drawSoundAt = now; }
    },
    energy: ({ amount }) => { floatText(document.getElementById('energy-orb'), `+${amount}`, 'energy', { dy: -50 }); sfx('buff'); },
    addCards: ({ source, count }) => floatText(unitElement(source)?.querySelector('.sprite'), `+${count} Discord`, 'status', { dy: -100 }),
    reshuffle: () => floatText(document.getElementById('draw-pile'), 'Shuffled', 'status', { dy: -60 }),
    burn: () => floatText(document.getElementById('discard-pile'), 'Hand full', 'deny', { dy: -60 }),
    summon: () => sfx('debuff'),
    chordStep: () => {},
  });
}
