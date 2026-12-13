// The state of one climb: HP, gold, deck, charms, map position, and the rewards each room hands out.

function newRun(seed) {
  const rng = makeRng(seed);
  const run = {
    seed,
    rng,
    hp: 72,
    maxHp: 72,
    gold: 99,
    deck: STARTER_DECK.map((id) => makeCard(id)),
    charms: ['pocket_chime'],
    map: null,
    nodeId: null,
    visited: [],
    floor: 0,
    stats: { fights: 0, elites: 0, chords: 0, damage: 0, cardsPlayed: 0, turns: 0 },
    seenEvents: [],
    removeCost: 75,
  };
  run.map = generateTowerMap(rng);
  return run;
}

function loseHp(run, n) {
  run.hp = Math.max(1, run.hp - n);
}

function healHp(run, n) {
  const before = run.hp;
  run.hp = Math.min(run.maxHp, run.hp + n);
  return run.hp - before;
}

function addCardToDeck(run, id, upgraded = false) {
  const card = makeCard(id, upgraded);
  run.deck.push(card);
  return card;
}

function removeCardFromDeck(run, uid) {
  run.deck = run.deck.filter((c) => c.uid !== uid);
}

function upgradeRandomCards(run, rng, count) {
  const pool = rng.shuffle(run.deck.filter(canUpgrade));
  return pool.slice(0, count).map((card) => { card.upgraded = true; return cardName(card); });
}

function grantCharm(run, id) {
  run.charms.push(id);
  const def = CHARM_DEFS[id];
  if (def.onPickup) def.onPickup(run);
}

function grantRandomCharm(run, rng, rarity) {
  const pool = CHARM_POOL.filter((id) => !run.charms.includes(id) && (!rarity || CHARM_DEFS[id].rarity === rarity));
  const fallback = CHARM_POOL.filter((id) => !run.charms.includes(id));
  const id = pool.length ? rng.pick(pool) : fallback.length ? rng.pick(fallback) : null;
  if (id) grantCharm(run, id);
  return id;
}

function rollRarity(rng, kind) {
  const odds = kind === 'elite' ? [['common', 45], ['uncommon', 40], ['rare', 15]] : [['common', 60], ['uncommon', 33], ['rare', 7]];
  return rng.weighted(odds);
}

function rollCardChoices(run, kind, count = 3) {
  const picks = [];
  while (picks.length < count) {
    const rarity = rollRarity(run.rng, kind);
    const pool = CARD_POOL.filter((id) => CARD_DEFS[id].rarity === rarity && !picks.includes(id));
    if (pool.length) picks.push(run.rng.pick(pool));
  }
  return picks.map((id) => makeCard(id, run.floor >= 8 && run.rng.chance(0.15)));
}

function rollGold(run, kind) {
  const base = kind === 'elite' ? run.rng.int(28, 36) : kind === 'boss' ? 0 : run.rng.int(11, 19);
  return hasCharm(run, 'gilded_tongue') ? Math.round(base * 1.5) : base;
}

function pickEncounter(run, kind) {
  if (kind === 'boss') return ENCOUNTERS.boss[0];
  if (kind === 'elite') return run.rng.pick(ENCOUNTERS.elite);
  const pool = run.floor <= 3 ? ENCOUNTERS.easy : ENCOUNTERS.hard;
  return run.rng.pick(pool);
}

function cardPrice(card, rng) {
  const base = { common: 50, uncommon: 78, rare: 140 }[CARD_DEFS[card.id].rarity] || 60;
  return base + rng.int(-6, 8);
}

function rollShopStock(run) {
  const cards = rollCardChoices(run, 'shop', 5).map((card) => ({ card, price: cardPrice(card, run.rng), sold: false }));
  const charmIds = run.rng.shuffle(CHARM_POOL.filter((id) => !run.charms.includes(id))).slice(0, 2);
  const charms = charmIds.map((id) => ({ id, price: { common: 140, uncommon: 175, rare: 220 }[CHARM_DEFS[id].rarity] + run.rng.int(-10, 10), sold: false }));
  return { cards, charms, removed: false };
}

function pickEvent(run) {
  const unseen = Object.keys(EVENT_DEFS).filter((id) => !run.seenEvents.includes(id));
  const id = run.rng.pick(unseen.length ? unseen : Object.keys(EVENT_DEFS));
  run.seenEvents.push(id);
  return id;
}

function deckSorted(cards) {
  const order = { attack: 0, skill: 1, hymn: 2, curse: 3 };
  return [...cards].sort((a, b) => order[cardDef(a).type] - order[cardDef(b).type]
    || (TONES[cardDef(a).tone]?.rank ?? 9) - (TONES[cardDef(b).tone]?.rank ?? 9)
    || cardDef(a).name.localeCompare(cardDef(b).name));
}
