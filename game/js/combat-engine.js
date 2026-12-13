// The combat rules, free of any drawing: piles, energy, damage, Ward, statuses, tones and Chords,
// enemy moves and intents. It reports what happens through fxEmit() so the view can show it.

const CHORD_DAMAGE = 7;
const HAND_LIMIT = 10;

function createCombat(run, enemyIds, kind) {
  const c = {
    run, kind, rng: run.rng, turn: 0,
    maxEnergy: 3 + (hasCharm(run, 'overwound_spring') ? 1 : 0),
    drawSize: 5 + (hasCharm(run, 'moth_wing') ? 1 : 0),
    energy: 0,
    player: { uid: 'player', isPlayer: true, name: 'Bellwright', hp: run.hp, maxHp: run.maxHp, ward: 0, statuses: {} },
    enemies: [],
    draw: run.rng.shuffle(run.deck.map((card) => ({ ...card }))),
    hand: [], discard: [], exhaust: [], hymns: [],
    lastRank: 0, chordStep: 0, playedThisTurn: 0, chordRung: false, chords: 0, firstAttackUsed: false,
    phase: 'start', result: null, enemyUid: 0,
  };
  if (hasCharm(run, 'overwound_spring')) {
    c.draw.push(makeCard('discord'), makeCard('discord'));
    run.rng.shuffle(c.draw);
  }
  enemyIds.forEach((id) => spawnEnemy(c, id));
  const k = selfContext(c);
  for (const id of run.charms) CHARM_DEFS[id].onCombatStart?.(k);
  c.enemies.forEach((e) => planIntent(c, e));
  return c;
}

function spawnEnemy(c, id) {
  const def = ENEMY_DEFS[id];
  const floorScale = def.boss ? 1 : 1 + Math.max(0, c.run.floor - 1) * 0.035;
  const hp = Math.round(c.rng.int(def.hp[0], def.hp[1]) * floorScale);
  const e = {
    uid: `e${++c.enemyUid}`, id, def, name: def.name, hp, maxHp: hp, ward: 0,
    statuses: { ...(def.passive || {}) }, history: [], intent: null, flags: {}, slot: c.enemies.length, dead: false,
  };
  c.enemies.push(e);
  return e;
}

const livingEnemies = (c) => c.enemies.filter((e) => !e.dead);

// ---------- piles ----------

function drawCards(c, n) {
  for (let i = 0; i < n; i++) {
    if (c.draw.length === 0) {
      if (c.discard.length === 0) return;
      c.draw = c.rng.shuffle(c.discard);
      c.discard = [];
      fxEmit('reshuffle', {});
    }
    const card = c.draw.pop();
    if (c.hand.length >= HAND_LIMIT) {
      c.discard.push(card);
      fxEmit('burn', { card });
    } else {
      c.hand.push(card);
      fxEmit('draw', { card });
    }
  }
}

// ---------- damage, Ward and statuses ----------

function attackDamage(base, attacker, target) {
  let dmg = base + (attacker.statuses.might || 0);
  if (attacker.statuses.dull) dmg *= 0.75;
  if (target && target.statuses.crack) dmg *= 1.5;
  return Math.max(0, Math.floor(dmg));
}

function dealDamage(c, attacker, target, base, { raw = false } = {}) {
  if (!target || target.dead) return 0;
  let amount = raw ? Math.floor(base * (target.statuses.crack ? 1.5 : 1)) : attackDamage(base, attacker, target);
  if (attacker.isPlayer && !c.firstAttackUsed && hasCharm(c.run, 'brass_gauntlet')) amount *= 2;
  if (attacker.isPlayer) c.firstAttackUsed = true;
  const blocked = Math.min(target.ward, amount);
  target.ward -= blocked;
  const lost = Math.min(target.hp, amount - blocked);
  target.hp -= lost;
  fxEmit('damage', { target, amount: amount - blocked, blocked, attacker });
  if (!target.isPlayer) c.run.stats.damage += lost;
  if (lost > 0 && target.statuses.enrage) applyStatus(c, target, 'might', target.statuses.enrage);
  if (attacker.isPlayer && target.statuses.brass) loseLife(c, attacker, target.statuses.brass, 'brass');
  checkDeath(c, target);
  return lost;
}

function loseLife(c, target, n, cause) {
  if (!target || target.dead || n <= 0) return;
  const lost = Math.min(target.hp, n);
  target.hp -= lost;
  fxEmit('lifeLoss', { target, amount: lost, cause });
  checkDeath(c, target);
}

function gainWard(c, target, n) {
  const amount = n + (target.statuses.steady || 0);
  if (amount <= 0) return;
  target.ward += amount;
  fxEmit('ward', { target, amount });
}

function applyStatus(c, target, key, n) {
  if (!target || target.dead || !n) return;
  target.statuses[key] = (target.statuses[key] || 0) + n;
  fxEmit('status', { target, key, amount: n });
}

function fadeStatuses(target) {
  for (const key of ['crack', 'dull']) {
    if (target.statuses[key]) {
      target.statuses[key] -= 1;
      if (target.statuses[key] <= 0) delete target.statuses[key];
    }
  }
}

function tollTick(c, target) {
  const toll = target.statuses.toll;
  if (!toll) return;
  loseLife(c, target, toll, 'toll');
  if (target.statuses.toll) {
    target.statuses.toll -= 1;
    if (target.statuses.toll <= 0) delete target.statuses.toll;
  }
}

function checkDeath(c, target) {
  if (target.hp > 0) return;
  if (target.isPlayer) {
    c.result = 'defeat';
    return;
  }
  if (target.dead) return;
  target.dead = true;
  fxEmit('death', { target });
  if (target.def.boss) livingEnemies(c).forEach((e) => { e.hp = 0; e.dead = true; fxEmit('death', { target: e }); });
  if (livingEnemies(c).length === 0) c.result = 'victory';
}

// ---------- playing cards ----------

function cardPlayableReason(c, card) {
  const def = cardDef(card);
  if (c.phase !== 'player' || c.result) return 'Not your turn';
  if (def.type === 'curse') return 'Unplayable';
  if (cardCost(card) > c.energy) return 'Not enough Energy';
  return null;
}

function cardIsResonant(c, card) {
  const tone = cardDef(card).tone;
  if (!tone) return false;
  if (c.player.statuses.wildtone) return c.lastRank > 0 || c.playedThisTurn > 0;
  return c.lastRank > 0 && TONES[tone].rank > c.lastRank;
}

function playCard(c, uid, targetUid) {
  const index = c.hand.findIndex((h) => h.uid === uid);
  if (index < 0) return false;
  const card = c.hand[index];
  const def = cardDef(card);
  if (cardPlayableReason(c, card)) return false;
  const target = def.target === 'enemy' ? (c.enemies.find((e) => e.uid === targetUid && !e.dead) || livingEnemies(c)[0]) : null;

  c.hand.splice(index, 1);
  c.energy -= cardCost(card);
  const wild = !!c.player.statuses.wildtone;
  const resonant = cardIsResonant(c, card);
  const opener = c.playedThisTurn === 0;
  const k = playContext(c, target, { resonant, opener });
  fxEmit('play', { card, target, resonant, opener });

  def.play(k, cardValues(card));
  if (resonant && c.player.statuses.cathedral) gainWard(c, c.player, c.player.statuses.cathedral);
  if (resonant && hasCharm(c.run, 'silver_reed')) gainWard(c, c.player, 2);

  if (def.type === 'hymn') c.hymns.push(card);
  else if (def.exhaust) c.exhaust.push(card);
  else c.discard.push(card);

  c.playedThisTurn += 1;
  c.run.stats.cardsPlayed += 1;
  if (wild && card.id !== 'retune') delete c.player.statuses.wildtone;
  advanceChord(c, def.tone, wild && card.id !== 'retune');
  return true;
}

// Tones climb Low, Mid, High. Three in a row ring the tower bell: a Chord.
function advanceChord(c, tone, wild) {
  if (!tone) { c.chordStep = 0; c.lastRank = 0; return; }
  const rank = wild ? c.chordStep + 1 : TONES[tone].rank;
  c.lastRank = rank;
  if (rank === c.chordStep + 1) c.chordStep = rank;
  else c.chordStep = rank === 1 ? 1 : 0;
  fxEmit('chordStep', { step: c.chordStep });
  if (c.chordStep === 3) {
    ringChord(c);
    c.chordStep = 0;
    c.lastRank = 0;
  }
}

function ringChord(c) {
  c.chords += 1;
  c.chordRung = true;
  c.run.stats.chords += 1;
  const dmg = CHORD_DAMAGE + (hasCharm(c.run, 'bell_rope') ? 5 : 0);
  fxEmit('chord', { damage: dmg });
  for (const e of livingEnemies(c)) dealDamage(c, { isPlayer: false, statuses: {} }, e, dmg, { raw: true });
  if (hasCharm(c.run, 'choir_pin')) gainWard(c, c.player, 6);
  if (c.player.statuses.pitch) { c.energy += 1; drawCards(c, c.player.statuses.pitch); }
  if (c.chords === 1 && hasCharm(c.run, 'pocket_chime')) drawCards(c, 2);
}

function playContext(c, target, { resonant, opener }) {
  return {
    ...selfContext(c),
    target, resonant, opener,
    playedBefore: c.playedThisTurn,
    chordRung: c.chordRung,
    hit(n, times = 1, raw = false) {
      for (let i = 0; i < times; i++) if (target && !target.dead) dealDamage(c, c.player, target, n, { raw });
    },
    apply(key, n) { applyStatus(c, target, key, n); },
    targetAttacks: () => !!(target && target.def.moves[target.intent]?.dmg),
    targetHas: (key) => !!(target && target.statuses[key]),
    targetStatus: (key) => (target ? target.statuses[key] || 0 : 0),
    playerWard: () => c.player.ward,
  };
}

function selfContext(c) {
  return {
    combat: c,
    hitAll(n, times = 1) {
      for (let i = 0; i < times; i++) for (const e of livingEnemies(c)) dealDamage(c, c.player, e, n);
    },
    ward(n) { gainWard(c, c.player, n); },
    gain(key, n) { applyStatus(c, c.player, key, n); },
    applyAll(key, n) { livingEnemies(c).forEach((e) => applyStatus(c, e, key, n)); },
    draw(n) { drawCards(c, n); },
    energy(n) { c.energy += n; fxEmit('energy', { amount: n }); },
  };
}

// ---------- turns ----------

function startPlayerTurn(c) {
  c.turn += 1;
  c.run.stats.turns += 1;
  c.phase = 'player';
  const p = c.player;
  if (p.statuses.sustain) delete p.statuses.sustain;
  else p.ward = 0;
  c.energy = c.maxEnergy;
  c.playedThisTurn = 0;
  c.lastRank = 0;
  c.chordStep = 0;
  c.chordRung = false;
  tollTick(c, p);
  if (c.result) return;
  if (p.statuses.bulwark) gainWard(c, p, p.statuses.bulwark);
  if (p.statuses.tolling) livingEnemies(c).forEach((e) => applyStatus(c, e, 'toll', p.statuses.tolling));
  const k = selfContext(c);
  for (const id of c.run.charms) CHARM_DEFS[id].onTurnStart?.(k, c.turn);
  drawCards(c, c.drawSize);
}

function endPlayerTurn(c) {
  c.phase = 'enemy';
  const p = c.player;
  if (p.statuses.reverb) for (const e of livingEnemies(c)) dealDamage(c, { isPlayer: false, statuses: {} }, e, p.statuses.reverb, { raw: true });
  delete p.statuses.wildtone;
  while (c.hand.length) {
    const card = c.hand.pop();
    c.discard.push(card);
  }
  fadeStatuses(p);
}

function enemyStartTurn(c, e) {
  e.ward = 0;
  tollTick(c, e);
}

function enemyAct(c, e) {
  if (e.dead || c.result) return;
  const move = e.def.moves[e.intent];
  const p = c.player;
  if (move.dmg) {
    for (let i = 0; i < (move.hits || 1) && !c.result; i++) dealDamage(c, e, p, move.dmg);
  }
  if (move.ward) gainWard(c, e, move.ward);
  if (move.allyWard) livingEnemies(c).forEach((ally) => gainWard(c, ally, move.allyWard));
  if (move.buff) for (const [key, n] of Object.entries(move.buff)) applyStatus(c, e, key, n);
  if (move.allBuff) livingEnemies(c).forEach((ally) => { for (const [key, n] of Object.entries(move.allBuff)) applyStatus(c, ally, key, n); });
  if (move.apply) for (const [key, n] of Object.entries(move.apply)) applyStatus(c, p, key, n);
  if (move.addCards) {
    for (const [id, n] of Object.entries(move.addCards)) for (let i = 0; i < n; i++) c.discard.push(makeCard(id));
    fxEmit('addCards', { source: e, count: Object.values(move.addCards).reduce((a, b) => a + b, 0) });
  }
  if (move.summon) {
    for (const id of move.summon) if (livingEnemies(c).length < 4) { const s = spawnEnemy(c, id); planIntent(c, s); fxEmit('summon', { target: s }); }
  }
  e.history.push(e.intent);
}

function enemyEndTurn(c, e) {
  if (!e.dead) fadeStatuses(e);
}

function planIntent(c, e) {
  if (e.dead) return;
  e.intent = e.def.next(e, c.rng);
}

// What an enemy's intent will do to the player right now, for the intent badge.
function intentSummary(c, e) {
  const move = e.def.moves[e.intent];
  if (!move) return { kinds: [], text: '' };
  const kinds = moveIntents(move);
  let text = '';
  if (move.dmg) {
    const per = attackDamage(move.dmg, e, c.player);
    text = move.hits > 1 ? `${per}x${move.hits}` : `${per}`;
  }
  return { kinds, text, move };
}

// Card text with live numbers: damage shows Might and Dull, Ward shows Steady.
function cardValuesLive(c, card, target) {
  const v = { ...cardValues(card) };
  const def = cardDef(card);
  if (!c) return { values: v, changed: {} };
  const changed = {};
  for (const key of ['dmg', 'bonus']) {
    if (v[key] === undefined || def.type !== 'attack') continue;
    if (key === 'bonus') continue;
    const live = attackDamage(v[key], c.player, target || null);
    if (live !== v[key]) changed[key] = live > v[key] ? 'up' : 'down';
    v[key] = live;
  }
  if (v.ward !== undefined && c.player.statuses.steady) { v.ward += c.player.statuses.steady; changed.ward = 'up'; }
  return { values: v, changed };
}
