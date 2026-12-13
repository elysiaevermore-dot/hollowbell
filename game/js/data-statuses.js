// Statuses and keywords: what each one does, how it looks, and when it wears off.

const STATUS_DEFS = {
  might: { name: 'Might', glyph: 'arrowUp', color: '#ff8a5a', desc: 'Attacks deal {n} more damage.' },
  steady: { name: 'Steady', glyph: 'shield', color: '#7fb8ff', desc: 'Ward gained is increased by {n}.' },
  crack: { name: 'Crack', glyph: 'shards', color: '#ffcf5a', desc: 'Takes 50% more attack damage. {n} turn(s).', fades: true },
  dull: { name: 'Dull', glyph: 'drop', color: '#b98cff', desc: 'Deals 25% less attack damage. {n} turn(s).', fades: true },
  toll: { name: 'Toll', glyph: 'skull', color: '#9ee6a0', desc: 'Loses {n} HP at the start of its turn, then Toll drops by 1.' },
  brass: { name: 'Brass Hide', glyph: 'gear', color: '#e0b060', desc: 'Whenever struck by an attack, deals {n} damage back.' },
  sustain: { name: 'Sustain', glyph: 'hourglass', color: '#7fd0ff', desc: 'Ward is kept at the start of the next turn.' },
  bulwark: { name: 'Bulwark Hymn', glyph: 'shield', color: '#9fd0ff', desc: 'At the start of your turn, gain {n} Ward.' },
  reverb: { name: 'Reverberation', glyph: 'wave', color: '#ffd36b', desc: 'At the end of your turn, deal {n} damage to ALL enemies.' },
  cathedral: { name: 'Cathedral Echo', glyph: 'bell', color: '#ffe08a', desc: 'Whenever you play a Resonant card, gain {n} Ward.' },
  pitch: { name: 'Perfect Pitch', glyph: 'fork', color: '#7ff0e0', desc: 'Whenever you ring a Chord, gain 1 Energy and draw {n}.' },
  tolling: { name: 'Tolling Hymn', glyph: 'skull', color: '#9ee6a0', desc: 'At the start of your turn, apply {n} Toll to ALL enemies.' },
  wildtone: { name: 'Retuned', glyph: 'notes', color: '#ff9af0', desc: 'Your next card counts as the tone the Chord needs.' },
  enrage: { name: 'Fury', glyph: 'horns', color: '#ff5a5a', desc: 'Gains {n} Might whenever it loses HP from an attack.' },
};

// Words highlighted in card text, with the reminder shown when the card is inspected.
const KEYWORDS = {
  Ward: 'Blocks damage until the start of your next turn.',
  Might: STATUS_DEFS.might.desc.replace('{n}', 'N'),
  Crack: 'Takes 50% more attack damage. Wears off by 1 each turn.',
  Dull: 'Deals 25% less attack damage. Wears off by 1 each turn.',
  Toll: 'Loses HP equal to Toll at the start of its turn, then Toll drops by 1.',
  Resonant: 'Bonus if the card played just before this one had a lower tone.',
  Opener: 'Bonus if this is the first card you play this turn.',
  Chord: 'Play Low, then Mid, then High in a row: the tower bell rings for damage to ALL enemies.',
  Exhaust: 'Removed until the end of combat.',
  Hymn: 'Played once, lasts the whole combat.',
  Unplayable: 'Cannot be played.',
};

const TONES = {
  L: { rank: 1, name: 'Low', color: '#6f86ff', dark: '#26336e' },
  M: { rank: 2, name: 'Mid', color: '#f0b043', dark: '#6a4510' },
  H: { rank: 3, name: 'High', color: '#47e0cc', dark: '#0f5a52' },
};

function statusText(key, n) {
  const def = STATUS_DEFS[key];
  return def ? `${def.name}: ${def.desc.replace('{n}', n)}` : key;
}
