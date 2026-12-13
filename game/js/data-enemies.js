// The tower's creatures: their HP, their moves, and how each one picks its next move (its intent).

const ENEMY_DEFS = {
  gutter_moth: {
    name: 'Gutter Moth', hp: [11, 14], art: 'gutter_moth', size: 150,
    moves: {
      bite: { name: 'Bite', dmg: 6 },
      dust: { name: 'Choking Dust', dmg: 3, apply: { dull: 1 } },
    },
    next: (e, rng) => (lastMove(e) === 'dust' ? 'bite' : rng.weighted([['bite', 55], ['dust', 45]])),
  },
  brass_beetle: {
    name: 'Brass Beetle', hp: [24, 28], art: 'brass_beetle', size: 170,
    moves: {
      ram: { name: 'Ram', dmg: 9 },
      curl: { name: 'Curl Up', ward: 9, buff: { might: 1 } },
    },
    next: (e) => cycleMoves(e, ['ram', 'curl']),
  },
  soot_wisp: {
    name: 'Soot Wisp', hp: [18, 21], art: 'soot_wisp', size: 160,
    moves: {
      hex: { name: 'Sooty Hex', apply: { crack: 2 } },
      sear: { name: 'Sear', dmg: 8 },
    },
    next: (e) => cycleMoves(e, ['hex', 'sear', 'sear']),
  },
  candle_imp: {
    name: 'Candle Imp', hp: [16, 19], art: 'candle_imp', size: 140,
    moves: {
      spark: { name: 'Spark', dmg: 6 },
      kindle: { name: 'Kindle', allBuff: { might: 2 } },
    },
    next: (e, rng) => (lastMove(e) === 'kindle' || e.history.length === 0 ? 'spark' : rng.weighted([['spark', 60], ['kindle', 40]])),
  },
  belfry_rook: {
    name: 'Belfry Rook', hp: [36, 40], art: 'belfry_rook', size: 190,
    moves: {
      peck: { name: 'Peck', dmg: 3, hits: 3 },
      screech: { name: 'Screech', apply: { dull: 2, crack: 1 } },
      dive: { name: 'Dive', dmg: 13 },
    },
    next: (e) => cycleMoves(e, ['peck', 'dive', 'screech']),
  },
  rust_golem: {
    name: 'Rust Golem', hp: [50, 55], art: 'rust_golem', size: 200,
    moves: {
      wind: { name: 'Wind Up', ward: 8, buff: { might: 3 } },
      grind: { name: 'Grind', dmg: 11 },
    },
    next: (e) => cycleMoves(e, ['wind', 'grind', 'grind']),
  },
  choir_wraith: {
    name: 'Choir Wraith', hp: [30, 34], art: 'choir_wraith', size: 190,
    moves: {
      dirge: { name: 'Dirge', addCards: { discord: 2 } },
      wail: { name: 'Wail', dmg: 10 },
      mourn: { name: 'Mourn', apply: { toll: 5 } },
    },
    next: (e) => cycleMoves(e, ['dirge', 'wail', 'mourn', 'wail']),
  },
  verger: {
    name: 'The Verger', hp: [82, 86], art: 'verger', size: 220, elite: true,
    moves: {
      sweep: { name: 'Censer Sweep', dmg: 12 },
      ringout: { name: 'Ring Out', dmg: 5, hits: 3 },
      consecrate: { name: 'Consecrate', ward: 14, buff: { might: 2 } },
    },
    next: (e) => cycleMoves(e, ['sweep', 'ringout', 'consecrate']),
  },
  gargoyle: {
    name: 'Gargoyle', hp: [40, 44], art: 'gargoyle', size: 180, elite: true,
    moves: {
      claw: { name: 'Stone Claw', dmg: 10 },
      stoneskin: { name: 'Stoneskin', ward: 10, buff: { brass: 2 } },
    },
    next: (e) => cycleMoves(e, e.slot % 2 === 0 ? ['claw', 'stoneskin'] : ['stoneskin', 'claw']),
  },
  gravehound: {
    name: 'Gravehound', hp: [62, 66], art: 'gravehound', size: 210, elite: true,
    passive: { enrage: 1 },
    moves: {
      howl: { name: 'Howl', buff: { might: 2 }, apply: { dull: 1 } },
      rend: { name: 'Rend', dmg: 6, hits: 2 },
      lunge: { name: 'Lunge', dmg: 15 },
    },
    next: (e) => cycleMoves(e, ['rend', 'howl', 'lunge']),
  },
  mourning_bell: {
    name: 'The Mourning Bell', hp: [215, 215], art: 'mourning_bell', size: 240, boss: true,
    moves: {
      knell: { name: 'Knell', dmg: 9, addCards: { discord: 2 } },
      gather: { name: 'Gathering Toll', ward: 15, charge: true },
      peal: { name: 'Great Peal', dmg: 30 },
      cascade: { name: 'Cascade', dmg: 4, hits: 5 },
      shatter: { name: 'Shatter', summon: ['bell_shard', 'bell_shard'], ward: 10 },
    },
    next: (e) => {
      if (!e.flags.shattered && e.hp <= e.maxHp / 2) {
        e.flags.shattered = true;
        return 'shatter';
      }
      return cycleMoves(e, ['knell', 'gather', 'peal', 'cascade'], ['shatter']);
    },
  },
  bell_shard: {
    name: 'Bell Shard', hp: [14, 16], art: 'bell_shard', size: 120, minion: true,
    moves: {
      chip: { name: 'Chip', dmg: 5 },
      hum: { name: 'Hum', allyWard: 6 },
    },
    next: (e) => cycleMoves(e, e.slot % 2 === 0 ? ['chip', 'hum'] : ['hum', 'chip']),
  },
};

// Which creatures share a room, by danger.
const ENCOUNTERS = {
  easy: [['gutter_moth', 'gutter_moth'], ['brass_beetle'], ['soot_wisp'], ['candle_imp', 'gutter_moth']],
  hard: [
    ['belfry_rook'], ['rust_golem'], ['choir_wraith'], ['candle_imp', 'candle_imp', 'gutter_moth'],
    ['brass_beetle', 'soot_wisp'], ['gutter_moth', 'gutter_moth', 'gutter_moth'], ['choir_wraith', 'candle_imp'],
  ],
  elite: [['verger'], ['gargoyle', 'gargoyle'], ['gravehound']],
  boss: [['mourning_bell']],
};

function lastMove(e) {
  return e.history[e.history.length - 1];
}

// Walk a fixed pattern, ignoring one-off moves (such as a boss's summon) that interrupt it.
function cycleMoves(e, pattern, ignore = []) {
  const counted = e.history.filter((m) => !ignore.includes(m)).length;
  return pattern[counted % pattern.length];
}

// The intent kinds a move shows, in the order they are drawn.
function moveIntents(move) {
  const kinds = [];
  if (move.dmg) kinds.push('attack');
  if (move.charge) kinds.push('charge');
  else if (move.ward || move.allyWard) kinds.push('defend');
  if (move.buff || move.allBuff) kinds.push('buff');
  if (move.apply) kinds.push('debuff');
  if (move.addCards) kinds.push('curse');
  if (move.summon) kinds.push('summon');
  return kinds;
}
