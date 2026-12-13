// Charms: lasting trinkets found on the climb. Each one hooks a moment of the run or of combat.

const CHARM_DEFS = {
  pocket_chime: {
    name: 'Pocket Chime', glyph: 'bell', color: '#f0c060', rarity: 'starter',
    desc: 'The first Chord you ring each combat also draws 2 cards.',
  },
  wax_seal: {
    name: 'Wax Seal', glyph: 'drop', color: '#e05a5a', rarity: 'common',
    desc: 'Start each combat with 8 Ward.',
    onCombatStart: (k) => k.ward(8),
  },
  rusted_clapper: {
    name: 'Rusted Clapper', glyph: 'hammer', color: '#c07a4a', rarity: 'common',
    desc: 'Start each combat with 1 Might.',
    onCombatStart: (k) => k.gain('might', 1),
  },
  ember_lantern: {
    name: 'Ember Lantern', glyph: 'lantern', color: '#ffb347', rarity: 'common',
    desc: 'Heal 6 HP at the end of each combat.',
  },
  bell_rope: {
    name: 'Bell Rope', glyph: 'rope', color: '#d8b67a', rarity: 'common',
    desc: 'Chords deal 5 more damage.',
  },
  heartwood: {
    name: 'Heartwood Charm', glyph: 'heart', color: '#e0566a', rarity: 'common',
    desc: 'Raise your max HP by 10 when found.',
    onPickup: (run) => { run.maxHp += 10; run.hp += 10; },
  },
  gilded_tongue: {
    name: 'Gilded Tongue', glyph: 'coin', color: '#ffd84a', rarity: 'common',
    desc: 'Gain 50% more gold from combat.',
  },
  funeral_candle: {
    name: 'Funeral Candle', glyph: 'candle', color: '#cfd8e0', rarity: 'uncommon',
    desc: 'At the start of each combat, apply 3 Toll to ALL enemies.',
    onCombatStart: (k) => k.applyAll('toll', 3),
  },
  silver_reed: {
    name: 'Silver Reed', glyph: 'feather', color: '#d0e8ff', rarity: 'uncommon',
    desc: 'Resonant cards also grant 2 Ward.',
  },
  choir_pin: {
    name: 'Choir Pin', glyph: 'crown', color: '#ffe08a', rarity: 'uncommon',
    desc: 'Gain 6 Ward whenever you ring a Chord.',
  },
  brass_gauntlet: {
    name: 'Brass Gauntlet', glyph: 'anvil', color: '#e0a040', rarity: 'uncommon',
    desc: 'Your first attack each combat deals double damage.',
  },
  quartz_metronome: {
    name: 'Quartz Metronome', glyph: 'hourglass', color: '#a0f0ff', rarity: 'rare',
    desc: 'Every third turn, gain 1 extra Energy.',
    onTurnStart: (k, turn) => { if (turn % 3 === 0) k.energy(1); },
  },
  overwound_spring: {
    name: 'Overwound Spring', glyph: 'gear', color: '#ff9a5a', rarity: 'rare',
    desc: 'Gain 1 Energy each turn. Each combat starts with 2 Discord in your draw pile.',
  },
  moth_wing: {
    name: 'Moth Wing', glyph: 'wing', color: '#c8a8e8', rarity: 'rare',
    desc: 'Draw 1 extra card each turn.',
  },
};

const CHARM_POOL = Object.keys(CHARM_DEFS).filter((id) => CHARM_DEFS[id].rarity !== 'starter');

function hasCharm(run, id) {
  return run.charms.includes(id);
}
