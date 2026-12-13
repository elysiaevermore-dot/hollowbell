// The card catalog. Each card has a tone (Low, Mid, High), values {v} and upgraded values {up},
// text with {placeholders}, and play(k, v): k is the play context the combat engine hands it.

const CARD_DEFS = {
  // ---- Starter deck ----
  hammer_blow: {
    name: 'Hammer Blow', type: 'attack', tone: 'L', cost: 1, rarity: 'starter', target: 'enemy', glyph: 'hammer',
    v: { dmg: 6 }, up: { dmg: 9 }, text: 'Deal {dmg} damage.',
    play: (k, v) => k.hit(v.dmg),
  },
  tap: {
    name: 'Bright Tap', type: 'attack', tone: 'H', cost: 1, rarity: 'starter', target: 'enemy', glyph: 'spark',
    v: { dmg: 4, bonus: 4 }, up: { dmg: 6, bonus: 5 }, text: 'Deal {dmg} damage.\nResonant: deal {bonus} more.',
    play: (k, v) => k.hit(v.dmg + (k.resonant ? v.bonus : 0)),
  },
  muffle: {
    name: 'Muffle', type: 'skill', tone: 'L', cost: 1, rarity: 'starter', target: 'self', glyph: 'shield',
    v: { ward: 5 }, up: { ward: 8 }, text: 'Gain {ward} Ward.',
    play: (k, v) => k.ward(v.ward),
  },
  brace: {
    name: 'Brace', type: 'skill', tone: 'M', cost: 1, rarity: 'starter', target: 'self', glyph: 'anvil',
    v: { ward: 5, bonus: 3 }, up: { ward: 7, bonus: 4 }, text: 'Gain {ward} Ward.\nResonant: gain {bonus} more.',
    play: (k, v) => k.ward(v.ward + (k.resonant ? v.bonus : 0)),
  },
  peal: {
    name: 'Peal', type: 'attack', tone: 'M', cost: 1, rarity: 'starter', target: 'enemy', glyph: 'bell',
    v: { dmg: 5, n: 1 }, up: { dmg: 7, n: 2 }, text: 'Deal {dmg} damage.\nApply {n} Crack.',
    play: (k, v) => { k.hit(v.dmg); k.apply('crack', v.n); },
  },

  // ---- Common ----
  bronze_fist: {
    name: 'Bronze Fist', type: 'attack', tone: 'L', cost: 1, rarity: 'common', target: 'enemy', glyph: 'anvil',
    v: { dmg: 7, ward: 4 }, up: { dmg: 9, ward: 6 }, text: 'Deal {dmg} damage.\nGain {ward} Ward.',
    play: (k, v) => { k.hit(v.dmg); k.ward(v.ward); },
  },
  iron_toll: {
    name: 'Iron Toll', type: 'attack', tone: 'L', cost: 1, rarity: 'common', target: 'enemy', glyph: 'skull',
    v: { dmg: 5, n: 4 }, up: { dmg: 7, n: 6 }, text: 'Deal {dmg} damage.\nOpener: apply {n} Toll.',
    play: (k, v) => { k.hit(v.dmg); if (k.opener) k.apply('toll', v.n); },
  },
  shatter_chime: {
    name: 'Shatter Chime', type: 'attack', tone: 'H', cost: 1, rarity: 'common', target: 'enemy', glyph: 'shards',
    v: { dmg: 3 }, up: { dmg: 4 }, text: 'Deal {dmg} damage twice.\nResonant: three times.',
    play: (k, v) => k.hit(v.dmg, k.resonant ? 3 : 2),
  },
  rising_scale: {
    name: 'Rising Scale', type: 'attack', tone: 'H', cost: 0, rarity: 'common', target: 'enemy', glyph: 'notes',
    v: { dmg: 4 }, up: { dmg: 6 }, text: 'Deal {dmg} damage.\nResonant: draw 1 card.',
    play: (k, v) => { k.hit(v.dmg); if (k.resonant) k.draw(1); },
  },
  sweeping_knell: {
    name: 'Sweeping Knell', type: 'attack', tone: 'M', cost: 1, rarity: 'common', target: 'all', glyph: 'wave',
    v: { dmg: 5 }, up: { dmg: 8 }, text: 'Deal {dmg} damage to ALL enemies.',
    play: (k, v) => k.hitAll(v.dmg),
  },
  rebuke: {
    name: 'Ringing Rebuke', type: 'attack', tone: 'M', cost: 1, rarity: 'common', target: 'enemy', glyph: 'hammer',
    v: { dmg: 7, n: 1 }, up: { dmg: 10, n: 2 }, text: 'Deal {dmg} damage.\nIf it intends to attack, apply {n} Dull.',
    play: (k, v) => { const attacking = k.targetAttacks(); k.hit(v.dmg); if (attacking) k.apply('dull', v.n); },
  },
  dampen: {
    name: 'Dampen', type: 'skill', tone: 'L', cost: 1, rarity: 'common', target: 'self', glyph: 'moon',
    v: { ward: 8 }, up: { ward: 11 }, text: 'Gain {ward} Ward.',
    play: (k, v) => k.ward(v.ward),
  },
  tuning_fork: {
    name: 'Tuning Fork', type: 'skill', tone: 'H', cost: 0, rarity: 'common', target: 'self', glyph: 'fork', exhaust: true,
    v: { n: 2 }, up: { n: 3 }, text: 'Draw {n} cards.\nExhaust.',
    play: (k, v) => k.draw(v.n),
  },
  rattle: {
    name: 'Rattle', type: 'skill', tone: 'M', cost: 1, rarity: 'common', target: 'enemy', glyph: 'chain',
    v: { n: 2, ward: 3 }, up: { n: 3, ward: 5 }, text: 'Apply {n} Dull.\nGain {ward} Ward.',
    play: (k, v) => { k.apply('dull', v.n); k.ward(v.ward); },
  },
  fracture: {
    name: 'Fracture', type: 'skill', tone: 'H', cost: 1, rarity: 'common', target: 'enemy', glyph: 'eye',
    v: { n: 2, t: 4 }, up: { n: 3, t: 6 }, text: 'Apply {n} Crack.\nResonant: apply {t} Toll.',
    play: (k, v) => { k.apply('crack', v.n); if (k.resonant) k.apply('toll', v.t); },
  },
  death_knell: {
    name: 'Death Knell', type: 'skill', tone: 'L', cost: 1, rarity: 'common', target: 'enemy', glyph: 'bell',
    v: { n: 6 }, up: { n: 9 }, text: 'Apply {n} Toll.',
    play: (k, v) => k.apply('toll', v.n),
  },
  undertone: {
    name: 'Undertone', type: 'skill', tone: 'L', cost: 0, rarity: 'common', target: 'self', glyph: 'drop',
    v: { ward: 3 }, up: { ward: 5 }, text: 'Gain {ward} Ward.\nOpener: gain 1 Energy.',
    play: (k, v) => { k.ward(v.ward); if (k.opener) k.energy(1); },
  },

  // ---- Uncommon ----
  anvil_drop: {
    name: 'Anvil Drop', type: 'attack', tone: 'L', cost: 1, upCost: 0, rarity: 'uncommon', target: 'enemy', glyph: 'anvil',
    v: {}, up: {}, text: 'Deal damage equal to your Ward.',
    play: (k) => k.hit(k.playerWard(), 1, true),
  },
  crescendo: {
    name: 'Crescendo', type: 'attack', tone: 'M', cost: 1, rarity: 'uncommon', target: 'enemy', glyph: 'arrowUp',
    v: { dmg: 3, per: 3 }, up: { dmg: 5, per: 4 }, text: 'Deal {dmg} damage, +{per} for each other card played this turn.',
    play: (k, v) => k.hit(v.dmg + v.per * k.playedBefore),
  },
  pitch_hook: {
    name: 'Pitch Hook', type: 'attack', tone: 'H', cost: 1, rarity: 'uncommon', target: 'enemy', glyph: 'key',
    v: { dmg: 8, n: 2 }, up: { dmg: 11, n: 2 }, text: 'Deal {dmg} damage.\nIf it has Crack, draw {n} cards.',
    play: (k, v) => { const cracked = k.targetHas('crack'); k.hit(v.dmg); if (cracked) k.draw(v.n); },
  },
  reckoning: {
    name: 'Reckoning', type: 'attack', tone: 'M', cost: 1, rarity: 'uncommon', target: 'enemy', glyph: 'skull',
    v: { x: 2 }, up: { x: 3 }, text: 'Deal damage equal to {x}x its Toll.',
    play: (k, v) => k.hit(k.targetStatus('toll') * v.x, 1, true),
  },
  hush: {
    name: 'Hush', type: 'skill', tone: 'L', cost: 2, rarity: 'uncommon', target: 'self', glyph: 'feather',
    v: { ward: 11, n: 1 }, up: { ward: 15, n: 2 }, text: 'Gain {ward} Ward.\nApply {n} Dull to ALL enemies.',
    play: (k, v) => { k.ward(v.ward); k.applyAll('dull', v.n); },
  },
  hold_note: {
    name: 'Hold the Note', type: 'skill', tone: 'M', cost: 1, rarity: 'uncommon', target: 'self', glyph: 'hourglass',
    v: { ward: 7 }, up: { ward: 10 }, text: 'Gain {ward} Ward.\nYour Ward is kept next turn.',
    play: (k, v) => { k.ward(v.ward); k.gain('sustain', 1); },
  },
  quickening: {
    name: 'Quickening', type: 'skill', tone: 'H', cost: 0, rarity: 'uncommon', target: 'self', glyph: 'bolt', exhaust: true,
    v: { n: 1 }, up: { n: 2 }, text: 'Gain {n} Energy.\nExhaust.',
    play: (k, v) => k.energy(v.n),
  },
  counterpoint: {
    name: 'Counterpoint', type: 'skill', tone: 'M', cost: 1, rarity: 'uncommon', target: 'self', glyph: 'notes',
    v: { ward: 6 }, up: { ward: 9 }, text: 'Gain {ward} Ward.\nResonant: gain 1 Energy.',
    play: (k, v) => { k.ward(v.ward); if (k.resonant) k.energy(1); },
  },
  iron_hymn: {
    name: 'Iron Hymn', type: 'hymn', tone: 'L', cost: 1, rarity: 'uncommon', target: 'self', glyph: 'crown',
    v: { n: 2 }, up: { n: 3 }, text: 'Gain {n} Might.',
    play: (k, v) => k.gain('might', v.n),
  },
  bulwark_hymn: {
    name: 'Bulwark Hymn', type: 'hymn', tone: 'L', cost: 1, rarity: 'uncommon', target: 'self', glyph: 'shield',
    v: { n: 4 }, up: { n: 6 }, text: 'At the start of your turn, gain {n} Ward.',
    play: (k, v) => k.gain('bulwark', v.n),
  },
  reverb_hymn: {
    name: 'Reverberation', type: 'hymn', tone: 'M', cost: 2, rarity: 'uncommon', target: 'self', glyph: 'wave',
    v: { n: 4 }, up: { n: 6 }, text: 'At the end of your turn, deal {n} damage to ALL enemies.',
    play: (k, v) => k.gain('reverb', v.n),
  },
  cathedral_echo: {
    name: 'Cathedral Echo', type: 'hymn', tone: 'M', cost: 1, rarity: 'uncommon', target: 'self', glyph: 'bell',
    v: { n: 3 }, up: { n: 4 }, text: 'Whenever you play a Resonant card, gain {n} Ward.',
    play: (k, v) => k.gain('cathedral', v.n),
  },

  // ---- Rare ----
  grand_carillon: {
    name: 'Grand Carillon', type: 'attack', tone: 'H', cost: 2, rarity: 'rare', target: 'all', glyph: 'bell',
    v: { dmg: 4 }, up: { dmg: 6 }, text: 'Deal {dmg} damage to ALL enemies 3 times.',
    play: (k, v) => k.hitAll(v.dmg, 3),
  },
  overtone: {
    name: 'Overtone', type: 'attack', tone: 'H', cost: 2, rarity: 'rare', target: 'enemy', glyph: 'spark',
    v: { dmg: 13 }, up: { dmg: 17 }, text: 'Deal {dmg} damage.\nResonant: deal it twice.',
    play: (k, v) => k.hit(v.dmg, k.resonant ? 2 : 1),
  },
  perfect_pitch: {
    name: 'Perfect Pitch', type: 'hymn', tone: 'H', cost: 1, upCost: 0, rarity: 'rare', target: 'self', glyph: 'fork',
    v: { n: 1 }, up: { n: 1 }, text: 'Whenever you ring a Chord, gain 1 Energy and draw {n} card.',
    play: (k, v) => k.gain('pitch', v.n),
  },
  tolling_hymn: {
    name: 'Tolling Hymn', type: 'hymn', tone: 'L', cost: 1, rarity: 'rare', target: 'self', glyph: 'skull',
    v: { n: 3 }, up: { n: 4 }, text: 'At the start of your turn, apply {n} Toll to ALL enemies.',
    play: (k, v) => k.gain('tolling', v.n),
  },
  harmonic_shield: {
    name: 'Harmonic Shield', type: 'skill', tone: 'M', cost: 2, rarity: 'rare', target: 'self', glyph: 'shield',
    v: { ward: 12 }, up: { ward: 16 }, text: 'Gain {ward} Ward.\nIf you rang a Chord this turn, double it.',
    play: (k, v) => k.ward(k.chordRung ? v.ward * 2 : v.ward),
  },
  retune: {
    name: 'Retune', type: 'skill', tone: 'H', cost: 1, upCost: 0, rarity: 'rare', target: 'self', glyph: 'key',
    v: {}, up: {}, text: 'Draw 1 card. Your next card counts as the tone the Chord needs.',
    play: (k) => { k.draw(1); k.gain('wildtone', 1); },
  },

  // ---- Status cards that enemies put in your deck during combat ----
  discord: {
    name: 'Discord', type: 'curse', tone: null, cost: null, rarity: 'status', target: 'none', glyph: 'notes', temporary: true,
    v: {}, up: {}, text: 'Unplayable.\nA sour note that clogs your hand.',
    play: () => {},
  },
};

const CARD_POOL = Object.keys(CARD_DEFS).filter((id) => !['starter', 'status'].includes(CARD_DEFS[id].rarity));

const STARTER_DECK = [
  'hammer_blow', 'hammer_blow', 'hammer_blow', 'tap', 'tap', 'muffle', 'muffle', 'brace', 'brace', 'peal',
];

let cardUidCounter = 0;

function makeCard(id, upgraded = false) {
  return { uid: ++cardUidCounter, id, upgraded };
}

function cardDef(card) {
  return CARD_DEFS[card.id];
}

function cardValues(card) {
  const def = CARD_DEFS[card.id];
  return card.upgraded ? { ...def.v, ...def.up } : def.v;
}

function cardCost(card) {
  const def = CARD_DEFS[card.id];
  if (def.cost === null) return null;
  return card.upgraded && def.upCost !== undefined ? def.upCost : def.cost;
}

function cardName(card) {
  return CARD_DEFS[card.id].name + (card.upgraded ? '+' : '');
}

function canUpgrade(card) {
  const def = CARD_DEFS[card.id];
  return !card.upgraded && def.rarity !== 'status';
}
