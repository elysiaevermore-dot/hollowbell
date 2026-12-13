// Every screen outside combat: title, rooms (rewards, Hearth, Tinker, Echo, Reliquary) and the end of the climb.

function setScreen(name, className, keyHandler = null) {
  Game.screen = name;
  Game.keyHandler = keyHandler;
  Game.combat = name === 'combat' ? Game.combat : null;
  const view = document.getElementById('view');
  view.className = className;
  view.innerHTML = '';
  hideTooltip();
  renderTopBar();
  return view;
}

function enterRoom(nodeId) {
  const run = Game.run;
  const node = mapNode(run.map, nodeId);
  if (!node || !reachableNodes(run).some((n) => n.id === nodeId)) return;
  if (run.nodeId) run.visited.push(run.nodeId);
  run.nodeId = nodeId;
  run.floor = node.type === 'boss' ? MAP_FLOORS + 1 : node.row + 1;
  sfx('step');
  switch (node.type) {
    case 'fight': startCombatScreen('fight', pickEncounter(run, 'fight')); break;
    case 'elite': startCombatScreen('elite', pickEncounter(run, 'elite')); break;
    case 'boss': startCombatScreen('boss', pickEncounter(run, 'boss')); break;
    case 'rest': showRestScreen(); break;
    case 'shop': showShopScreen(); break;
    case 'event': showEventScreen(); break;
    case 'treasure': showTreasureScreen(); break;
    default: showMapScreen();
  }
}

function continueButton(label = 'Continue to the map') {
  const btn = el('button', 'btn primary continue', `${label} <kbd>Enter</kbd>`);
  btn.onclick = () => { sfx('click'); showMapScreen(); };
  return btn;
}

// ---------- title ----------

function towerArt() {
  return `<svg class="title-tower" viewBox="0 0 300 420" width="300" height="420" aria-hidden="true">
    <defs><radialGradient id="tglow" cx="50%" cy="22%" r="50%"><stop offset="0" stop-color="#ffd98a" stop-opacity=".8"/><stop offset="1" stop-color="#ffb040" stop-opacity="0"/></radialGradient>
    <linearGradient id="tstone" x1="0" x2="1"><stop offset="0" stop-color="#2a2733"/><stop offset=".5" stop-color="#3b3646"/><stop offset="1" stop-color="#1c1a22"/></linearGradient></defs>
    <circle cx="150" cy="96" r="120" fill="url(#tglow)"/>
    <path d="M96 420 L106 150 L194 150 L204 420 Z" fill="url(#tstone)"/>
    <path d="M90 150 L150 40 L210 150 Z" fill="#24212b"/>
    <path d="M112 150 L112 98 C112 70 188 70 188 98 L188 150 Z" fill="#14121a"/>
    <path d="M150 84 C136 84 132 96 132 108 C132 118 126 124 120 130 L180 130 C174 124 168 118 168 108 C168 96 164 84 150 84 Z" fill="#d9a441"/>
    <circle cx="150" cy="136" r="5" fill="#a8741c"/>
    ${[200, 250, 300, 350].map((y, i) => `<rect x="${i % 2 ? 158 : 128}" y="${y}" width="14" height="24" rx="7" fill="#ffcf6a" opacity="${0.35 + i * 0.12}"/>`).join('')}
    <path d="M150 40 L150 18" stroke="#3b3646" stroke-width="4"/>
  </svg>`;
}

function showTitleScreen() {
  Game.run = null;
  const view = setScreen('title', 'screen-title', (key) => {
    if (key === 'Enter' || key === ' ') { beginRun(); return true; }
    if (key === 'h' || key === 'H') { showHowToPlay(); return true; }
    return false;
  });
  view.innerHTML = `
    <div class="title-art">${towerArt()}</div>
    <div class="title-block">
      <h1>HOLLOWBELL</h1>
      <div class="subtitle">A deckbuilding climb up a tower of cracked bells</div>
      <div class="title-buttons">
        <button class="btn primary big" id="btn-new">Begin the Climb <kbd>Enter</kbd></button>
        <button class="btn big" id="btn-how">How to Play <kbd>H</kbd></button>
      </div>
      <div class="title-tones">
        <span class="tone-pill tone-L">Low</span><span class="tone-pill tone-M">Mid</span><span class="tone-pill tone-H">High</span>
        <span class="title-tones-text">Play rising tones to ring Chords</span>
      </div>
      <div class="seed">Seed ${Game.nextSeed}</div>
    </div>`;
  view.querySelector('#btn-new').onclick = () => beginRun();
  view.querySelector('#btn-how').onclick = () => showHowToPlay();
}

function showHowToPlay() {
  const body = el('div', 'howto', `
    <p><b>Climb the tower.</b> Pick a path of rooms on the map, floor by floor, up to the Mourning Bell at the top. Fights give gold and a new card; Elites guard charms; the Hearth heals or upgrades; the Tinker sells; Echoes are strange encounters.</p>
    <p><b>Each turn</b> you draw 5 cards and get 3 Energy. A card's cost is in its top-left corner. Read each enemy's <b>intent</b> above its head: a number is the damage it will deal next turn. <b>Ward</b> blocks damage until your next turn.</p>
    <p><b>Tones.</b> Every card is a Low, Mid or High note. A <span class="kw">Resonant</span> bonus fires when the card played just before had a lower tone. Play <span class="tone-pill tone-L">Low</span> then <span class="tone-pill tone-M">Mid</span> then <span class="tone-pill tone-H">High</span> in a row to ring a <span class="kw">Chord</span>: the tower bell strikes every enemy.</p>
    <p><b>Statuses.</b> Crack: takes 50% more damage. Dull: deals 25% less. Toll: loses HP each turn. Might: stronger attacks.</p>
    <p><b>Mouse:</b> click a card (then an enemy), or drag it onto an enemy. <b>Keyboard:</b> <kbd>1</kbd>-<kbd>0</kbd> pick a card, <kbd>&larr;</kbd><kbd>&rarr;</kbd> pick a target, <kbd>Enter</kbd> play, <kbd>E</kbd> end turn, <kbd>D</kbd> deck, <kbd>M</kbd> map, <kbd>A</kbd>/<kbd>Z</kbd> draw and discard piles, <kbd>S</kbd> sound.</p>`);
  openOverlay('How to Play', body);
}

function beginRun() {
  soundInit();
  sfx('chord');
  Game.run = newRun(Game.nextSeed);
  Game.nextSeed = freshSeed() % 1000000;
  Game.mapSelect = null;
  showMapScreen();
}

// ---------- rewards after a fight ----------

function showRewardScreen(kind) {
  const run = Game.run;
  const gold = rollGold(run, kind);
  run.gold += gold;
  const charm = kind === 'elite' ? grantRandomCharm(run, run.rng) : null;
  const cards = rollCardChoices(run, kind);
  let taken = false;
  const take = (i) => {
    if (taken || !cards[i]) return;
    taken = true;
    run.deck.push(cards[i]);
    sfx('coin');
    showMapScreen();
  };
  const view = setScreen('reward', 'screen-reward', (key) => {
    if (['1', '2', '3'].includes(key)) { take(Number(key) - 1); return true; }
    if (key === 'Enter') { showMapScreen(); return true; }
    return false;
  });
  const panel = el('div', 'reward-panel');
  panel.innerHTML = `
    <h2>${kind === 'elite' ? 'Elite Defeated' : 'Victory'}</h2>
    <div class="loot">
      <div class="loot-row">${glyphSvg('coin', '#ffd84a', 30)}<span>+${gold} gold</span></div>
      ${charm ? `<div class="loot-row charm" data-tip="${escapeHtml(CHARM_DEFS[charm].desc)}">${glyphSvg(CHARM_DEFS[charm].glyph, CHARM_DEFS[charm].color, 30)}<span>${CHARM_DEFS[charm].name}: ${CHARM_DEFS[charm].desc}</span></div>` : ''}
    </div>
    <h3>Take a card <small>(press 1, 2 or 3)</small></h3>`;
  const row = el('div', 'reward-cards');
  cards.forEach((card, i) => {
    const node = cardElement(card, null, { key: String(i + 1) });
    node.classList.add('pickable');
    node.onclick = () => take(i);
    row.appendChild(node);
  });
  panel.appendChild(row);
  panel.appendChild(continueButton('Skip the card'));
  view.appendChild(panel);
  sfx('coin');
}

// ---------- the Hearth ----------

function showRestScreen() {
  const run = Game.run;
  const heal = Math.round(run.maxHp * 0.3);
  let done = false;
  const finish = (text) => {
    done = true;
    view.querySelector('.rest-options').remove();
    view.querySelector('.rest-panel').appendChild(el('p', 'result-text', text));
    view.querySelector('.rest-panel').appendChild(continueButton());
    renderTopBar();
  };
  const rest = () => {
    if (done) return;
    const gained = healHp(run, heal);
    sfx('heal');
    finish(`You doze by the coals. Healed ${gained} HP.`);
  };
  const temper = () => {
    if (done) return;
    const upgradable = run.deck.filter(canUpgrade);
    if (!upgradable.length) return;
    pickCardOverlay('Temper a card', upgradable, (card) => {
      card.upgraded = true;
      sfx('buff');
      finish(`You hammer ${cardName(card)} into a finer shape.`);
    }, { preview: 'upgrade' });
  };
  const view = setScreen('rest', 'screen-rest', (key) => {
    if (done && key === 'Enter') { showMapScreen(); return true; }
    if (key === '1') { rest(); return true; }
    if (key === '2') { temper(); return true; }
    return false;
  });
  view.innerHTML = `
    <div class="rest-panel">
      <div class="rest-fire">${glyphSvg('flame', '#ffae4a', 140, 'flicker')}</div>
      <h2>The Hearth</h2>
      <p>A bellfounder's hearth, still warm. Ash drifts up the stairwell.</p>
      <div class="rest-options">
        <button class="option" id="opt-rest">${glyphSvg('heart', '#ff5a6a', 40)}<b>Rest</b><span>Heal ${heal} HP</span><kbd>1</kbd></button>
        <button class="option" id="opt-temper">${glyphSvg('hammer', '#ffcf6a', 40)}<b>Temper</b><span>Upgrade a card</span><kbd>2</kbd></button>
      </div>
    </div>`;
  view.querySelector('#opt-rest').onclick = rest;
  view.querySelector('#opt-temper').onclick = temper;
}

// ---------- the Tinker ----------

function showShopScreen() {
  const run = Game.run;
  const stock = rollShopStock(run);
  const view = setScreen('shop', 'screen-shop', (key) => {
    if (key === 'Enter') { showMapScreen(); return true; }
    return false;
  });
  const render = () => {
    view.innerHTML = '';
    const panel = el('div', 'shop-panel');
    panel.appendChild(el('div', 'shop-head', `${glyphSvg('coin', '#ffd84a', 44)}<div><h2>The Tinker's Loft</h2><p>"Everything here rang once. Some of it still does." You have <b>${run.gold}</b> gold.</p></div>`));
    const cardsRow = el('div', 'shop-cards');
    stock.cards.forEach((item) => {
      const slot = el('div', `shop-slot${item.sold ? ' sold' : ''}${run.gold < item.price ? ' poor' : ''}`);
      const node = cardElement(item.card);
      slot.appendChild(node);
      slot.appendChild(el('div', 'price', `${glyphSvg('coin', '#ffd84a', 16)} ${item.price}`));
      if (!item.sold) slot.onclick = () => buy(item, () => run.deck.push(item.card));
      cardsRow.appendChild(slot);
    });
    panel.appendChild(cardsRow);
    const lower = el('div', 'shop-lower');
    stock.charms.forEach((item) => {
      const def = CHARM_DEFS[item.id];
      const slot = el('div', `shop-charm${item.sold ? ' sold' : ''}${run.gold < item.price ? ' poor' : ''}`,
        `${glyphSvg(def.glyph, def.color, 46)}<div><b>${def.name}</b><span>${def.desc}</span></div><div class="price">${glyphSvg('coin', '#ffd84a', 16)} ${item.price}</div>`);
      if (!item.sold) slot.onclick = () => buy(item, () => grantCharm(run, item.id));
      lower.appendChild(slot);
    });
    const removal = el('div', `shop-charm removal${stock.removed ? ' sold' : ''}${run.gold < run.removeCost ? ' poor' : ''}`,
      `${glyphSvg('flame', '#ff8a5a', 46)}<div><b>Melt a card</b><span>Remove a card from your deck.</span></div><div class="price">${glyphSvg('coin', '#ffd84a', 16)} ${run.removeCost}</div>`);
    if (!stock.removed) removal.onclick = () => {
      if (run.gold < run.removeCost) { sfx('deny'); return; }
      pickCardOverlay('Melt a card', run.deck, (card) => {
        run.gold -= run.removeCost;
        run.removeCost += 25;
        stock.removed = true;
        removeCardFromDeck(run, card.uid);
        sfx('coin');
        renderTopBar();
        render();
      });
    };
    lower.appendChild(removal);
    panel.appendChild(lower);
    panel.appendChild(continueButton('Leave the loft'));
    view.appendChild(panel);
  };
  const buy = (item, give) => {
    if (run.gold < item.price) { sfx('deny'); return; }
    run.gold -= item.price;
    item.sold = true;
    give();
    sfx('coin');
    renderTopBar();
    render();
  };
  render();
}

// ---------- Echo rooms ----------

function showEventScreen() {
  const run = Game.run;
  const id = pickEvent(run);
  const def = EVENT_DEFS[id];
  let resolved = false;
  const options = def.options.filter((o) => !o.cond || o.cond(run));
  const choose = (i) => {
    const opt = options[i];
    if (resolved || !opt) return;
    resolved = true;
    sfx('click');
    const result = opt.act(run, run.rng);
    const after = () => {
      renderTopBar();
      const panel = view.querySelector('.event-panel');
      panel.querySelector('.event-options').remove();
      panel.appendChild(el('p', 'result-text', result.text));
      panel.appendChild(continueButton());
    };
    if (result.pick) {
      const pool = result.pick === 'upgrade' ? run.deck.filter(canUpgrade) : run.deck;
      const title = { remove: 'Remove a card', upgrade: 'Upgrade a card', duplicate: 'Duplicate a card' }[result.pick];
      pickCardOverlay(title, pool, (card) => {
        if (result.pick === 'remove') removeCardFromDeck(run, card.uid);
        if (result.pick === 'upgrade') card.upgraded = true;
        if (result.pick === 'duplicate') addCardToDeck(run, card.id, card.upgraded);
        sfx('buff');
        after();
      }, { preview: result.pick === 'upgrade' ? 'upgrade' : null, closable: false });
    } else after();
  };
  const view = setScreen('event', 'screen-event', (key) => {
    if (resolved && key === 'Enter') { showMapScreen(); return true; }
    const n = Number(key);
    if (n >= 1 && n <= options.length) { choose(n - 1); return true; }
    return false;
  });
  view.innerHTML = `
    <div class="event-panel">
      <div class="event-art" style="--c:${def.color}">${glyphSvg(def.glyph, def.color, 120)}</div>
      <h2>${def.title}</h2>
      <p class="event-text">${def.text}</p>
      <div class="event-options">${options.map((o, i) => `<button class="option wide" data-i="${i}"><kbd>${i + 1}</kbd><b>${o.label}</b><span>${o.desc}</span></button>`).join('')}</div>
    </div>`;
  view.querySelectorAll('.event-options .option').forEach((btn) => { btn.onclick = () => choose(Number(btn.dataset.i)); });
}

// ---------- the Reliquary ----------

function showTreasureScreen() {
  const run = Game.run;
  let opened = false;
  const open = () => {
    if (opened) { showMapScreen(); return; }
    opened = true;
    const id = grantRandomCharm(run, run.rng);
    sfx('victory');
    const def = id && CHARM_DEFS[id];
    view.querySelector('.chest').classList.add('open');
    view.querySelector('.treasure-result').innerHTML = def
      ? `${glyphSvg(def.glyph, def.color, 56)}<div><b>${def.name}</b><span>${def.desc}</span></div>`
      : '<div>The reliquary is empty.</div>';
    view.querySelector('.treasure-panel').appendChild(continueButton());
    renderTopBar();
  };
  const view = setScreen('treasure', 'screen-treasure', (key) => {
    if (key === 'Enter' || key === ' ') { open(); return true; }
    return false;
  });
  view.innerHTML = `
    <div class="treasure-panel">
      <h2>The Reliquary</h2>
      <p>A sealed chest rests under a fallen bell. Click it, or press Enter.</p>
      <button class="chest">${glyphSvg('chest', '#e0a84a', 150)}</button>
      <div class="treasure-result"></div>
    </div>`;
  view.querySelector('.chest').onclick = () => { if (!opened) open(); };
}

// ---------- the end of a climb ----------

function showEndScreen(victory) {
  const run = Game.run;
  const view = setScreen('end', `screen-end ${victory ? 'won' : 'lost'}`, (key) => {
    if (key === 'Enter') { showTitleScreen(); return true; }
    return false;
  });
  const s = run.stats;
  const score = run.floor * 10 + s.elites * 25 + s.chords * 3 + (victory ? 200 : 0);
  view.innerHTML = `
    <div class="end-panel">
      <div class="end-art">${victory ? spriteSvg('bellwright', 170) : glyphSvg('bell', '#6a5a4a', 150)}</div>
      <h1>${victory ? 'The Bell Is Silent' : 'Silenced'}</h1>
      <p class="end-sub">${victory
        ? 'The Mourning Bell cracks apart and falls quiet. For the first night in years, the town below sleeps.'
        : `Your climb ends on ${run.nodeId === 'boss' ? 'the belfry' : `floor ${run.floor}`}. The bell keeps tolling.`}</p>
      <div class="end-stats">
        <div><b>${run.floor > MAP_FLOORS ? 'Belfry' : run.floor}</b><span>Floor reached</span></div>
        <div><b>${s.fights}</b><span>Fights won</span></div>
        <div><b>${s.elites}</b><span>Elites slain</span></div>
        <div><b>${s.chords}</b><span>Chords rung</span></div>
        <div><b>${s.damage}</b><span>Damage dealt</span></div>
        <div><b>${score}</b><span>Score</span></div>
      </div>
      <div class="end-deck"><h3>Final deck (${run.deck.length})</h3><div class="mini-cards">${deckSorted(run.deck).map((card) => {
        const tone = cardDef(card).tone;
        return `<span class="mini-card${tone ? ` tone-${tone}` : ''}">${escapeHtml(cardName(card))}</span>`;
      }).join('')}</div></div>
      <div class="end-charms">${run.charms.map((id) => `<div class="charm-icon" data-tip="<b>${CHARM_DEFS[id].name}</b><br>${CHARM_DEFS[id].desc}">${glyphSvg(CHARM_DEFS[id].glyph, CHARM_DEFS[id].color, 30)}</div>`).join('')}</div>
      <button class="btn primary big" id="btn-again">Climb Again <kbd>Enter</kbd></button>
      <div class="seed">Seed ${run.seed}</div>
    </div>`;
  view.querySelector('#btn-again').onclick = () => showTitleScreen();
}
