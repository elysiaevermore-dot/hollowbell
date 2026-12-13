// Small vector glyphs (100x100 viewBox) drawn for card art, charms, map rooms, intents and statuses.

const GLYPHS = {
  hammer: '<path d="M22 30 L52 12 L64 30 L34 48 Z" fill="currentColor"/><rect x="44" y="36" width="10" height="54" rx="3" transform="rotate(-32 49 63)" fill="currentColor" opacity=".8"/>',
  bell: '<path d="M50 10 C34 10 28 26 28 44 C28 58 22 66 14 74 L86 74 C78 66 72 58 72 44 C72 26 66 10 50 10 Z" fill="currentColor"/><circle cx="50" cy="83" r="8" fill="currentColor" opacity=".8"/><rect x="46" y="4" width="8" height="8" rx="2" fill="currentColor"/>',
  shield: '<path d="M50 8 L84 20 C84 52 72 76 50 92 C28 76 16 52 16 20 Z" fill="currentColor"/><path d="M50 22 L70 30 C70 52 62 66 50 76 Z" fill="#fff" opacity=".25"/>',
  fork: '<path d="M34 8 L34 46 C34 58 42 64 50 64 C58 64 66 58 66 46 L66 8 L56 8 L56 46 C56 50 54 53 50 53 C46 53 44 50 44 46 L44 8 Z" fill="currentColor"/><rect x="45" y="62" width="10" height="32" rx="4" fill="currentColor"/>',
  wave: '<g fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round"><path d="M30 30 C40 40 40 60 30 70"/><path d="M46 18 C62 34 62 66 46 82"/><path d="M62 8 C84 30 84 70 62 92"/></g><circle cx="16" cy="50" r="8" fill="currentColor"/>',
  skull: '<path d="M50 10 C26 10 16 28 16 46 C16 58 22 64 28 68 L28 82 L72 82 L72 68 C78 64 84 58 84 46 C84 28 74 10 50 10 Z" fill="currentColor"/><circle cx="37" cy="46" r="9" fill="#111"/><circle cx="63" cy="46" r="9" fill="#111"/><path d="M46 62 L50 54 L54 62 Z" fill="#111"/><g stroke="#111" stroke-width="3"><line x1="40" y1="72" x2="40" y2="82"/><line x1="50" y1="72" x2="50" y2="82"/><line x1="60" y1="72" x2="60" y2="82"/></g>',
  spark: '<path d="M50 4 L58 40 L94 50 L58 60 L50 96 L42 60 L6 50 L42 40 Z" fill="currentColor"/><circle cx="50" cy="50" r="9" fill="#fff" opacity=".5"/>',
  eye: '<path d="M6 50 C24 22 76 22 94 50 C76 78 24 78 6 50 Z" fill="currentColor"/><circle cx="50" cy="50" r="16" fill="#111"/><circle cx="56" cy="44" r="5" fill="#fff" opacity=".7"/>',
  candle: '<path d="M50 6 C60 20 62 28 50 38 C38 28 40 20 50 6 Z" fill="#ffb347"/><rect x="36" y="40" width="28" height="50" rx="4" fill="currentColor"/><path d="M36 48 C44 52 46 60 44 66" stroke="#fff" stroke-width="3" fill="none" opacity=".4"/>',
  crown: '<path d="M12 74 L18 26 L36 48 L50 18 L64 48 L82 26 L88 74 Z" fill="currentColor"/><rect x="12" y="76" width="76" height="10" rx="3" fill="currentColor" opacity=".8"/>',
  moon: '<path d="M62 8 C36 12 20 32 20 54 C20 76 38 92 60 92 C72 92 82 86 88 78 C60 80 44 62 44 42 C44 28 50 16 62 8 Z" fill="currentColor"/>',
  chain: '<g fill="none" stroke="currentColor" stroke-width="8"><rect x="10" y="34" width="40" height="22" rx="11" transform="rotate(-35 30 45)"/><rect x="50" y="44" width="40" height="22" rx="11" transform="rotate(-35 70 55)"/></g>',
  feather: '<path d="M84 10 C50 14 24 40 20 80 L26 84 C34 60 48 46 64 38 C52 48 42 60 34 76 C66 70 84 44 84 10 Z" fill="currentColor"/>',
  key: '<circle cx="30" cy="34" r="20" fill="none" stroke="currentColor" stroke-width="9"/><path d="M44 48 L86 90 M70 74 L80 64 M78 82 L88 72" stroke="currentColor" stroke-width="9" stroke-linecap="round"/>',
  drop: '<path d="M50 6 C64 30 80 46 80 64 C80 82 66 94 50 94 C34 94 20 82 20 64 C20 46 36 30 50 6 Z" fill="currentColor"/><path d="M34 66 C34 76 40 82 48 84" stroke="#fff" stroke-width="5" fill="none" opacity=".4"/>',
  arrowUp: '<path d="M50 6 L86 46 L62 46 L62 94 L38 94 L38 46 L14 46 Z" fill="currentColor"/>',
  shards: '<path d="M20 20 L44 30 L34 54 Z" fill="currentColor"/><path d="M58 12 L82 34 L60 46 Z" fill="currentColor" opacity=".85"/><path d="M30 64 L64 52 L70 88 L40 90 Z" fill="currentColor" opacity=".7"/>',
  heart: '<path d="M50 88 C20 66 8 50 8 32 C8 18 20 8 32 8 C40 8 46 12 50 20 C54 12 60 8 68 8 C80 8 92 18 92 32 C92 50 80 66 50 88 Z" fill="currentColor"/>',
  coin: '<circle cx="50" cy="50" r="40" fill="currentColor"/><circle cx="50" cy="50" r="29" fill="none" stroke="#000" stroke-width="4" opacity=".25"/><path d="M50 30 L58 46 L50 70 L42 46 Z" fill="#000" opacity=".25"/>',
  chest: '<rect x="12" y="40" width="76" height="46" rx="5" fill="currentColor"/><path d="M12 40 C12 18 88 18 88 40 Z" fill="currentColor" opacity=".8"/><rect x="12" y="38" width="76" height="7" fill="#000" opacity=".3"/><rect x="43" y="44" width="14" height="18" rx="3" fill="#ffd36b"/>',
  flame: '<path d="M50 4 C58 24 78 34 78 60 C78 80 64 94 50 94 C36 94 22 80 22 60 C22 46 30 38 36 30 C38 42 42 48 48 50 C46 34 44 20 50 4 Z" fill="currentColor"/><path d="M50 56 C58 64 62 70 62 78 C62 86 56 90 50 90 C44 90 38 86 38 78 C38 70 44 64 50 56 Z" fill="#fff6c8" opacity=".75"/>',
  echo: '<g fill="none" stroke="currentColor" stroke-width="7"><circle cx="50" cy="50" r="12"/><circle cx="50" cy="50" r="26" opacity=".7"/><circle cx="50" cy="50" r="40" opacity=".4"/></g>',
  swords: '<g stroke="currentColor" stroke-width="10" stroke-linecap="round"><line x1="18" y1="18" x2="78" y2="78"/><line x1="82" y1="18" x2="22" y2="78"/></g><g stroke="currentColor" stroke-width="6" stroke-linecap="round" opacity=".8"><line x1="66" y1="86" x2="86" y2="66"/><line x1="34" y1="86" x2="14" y2="66"/></g>',
  horns: '<path d="M14 14 C18 40 30 52 40 56 L40 70 C40 84 60 84 60 70 L60 56 C70 52 82 40 86 14 C76 30 66 38 50 38 C34 38 24 30 14 14 Z" fill="currentColor"/><circle cx="43" cy="56" r="4" fill="#111"/><circle cx="57" cy="56" r="4" fill="#111"/>',
  gear: '<path d="M44 6 H56 L58 18 L68 22 L78 14 L86 22 L78 32 L82 42 L94 44 V56 L82 58 L78 68 L86 78 L78 86 L68 78 L58 82 L56 94 H44 L42 82 L32 78 L22 86 L14 78 L22 68 L18 58 L6 56 V44 L18 42 L22 32 L14 22 L22 14 L32 22 L42 18 Z" fill="currentColor"/><circle cx="50" cy="50" r="14" fill="#111"/>',
  hourglass: '<path d="M22 8 H78 V16 C78 34 60 42 58 50 C60 58 78 66 78 84 V92 H22 V84 C22 66 40 58 42 50 C40 42 22 34 22 16 Z" fill="currentColor"/><path d="M34 80 C40 70 60 70 66 80 Z" fill="#ffd36b"/>',
  rope: '<path d="M50 4 C40 20 60 30 50 46 C40 62 60 72 50 88" stroke="currentColor" stroke-width="10" fill="none" stroke-linecap="round"/><circle cx="50" cy="92" r="6" fill="currentColor"/>',
  lantern: '<rect x="42" y="4" width="16" height="10" rx="3" fill="currentColor"/><path d="M30 18 H70 L76 80 H24 Z" fill="currentColor"/><path d="M38 28 H62 L66 72 H34 Z" fill="#ffcc66"/><rect x="26" y="82" width="48" height="10" rx="3" fill="currentColor"/>',
  mask: '<path d="M10 30 C30 20 70 20 90 30 C90 64 72 86 50 86 C28 86 10 64 10 30 Z" fill="currentColor"/><path d="M24 44 C30 38 40 38 44 46 C38 50 30 50 24 44 Z M56 46 C60 38 70 38 76 44 C70 50 62 50 56 46 Z" fill="#111"/>',
  wing: '<path d="M8 70 C20 30 50 12 92 10 C80 20 74 28 72 36 C64 34 58 36 54 42 C48 40 40 44 38 52 C30 52 22 58 20 66 Z" fill="currentColor"/>',
  question: '<path d="M30 34 C30 18 42 8 52 8 C66 8 74 18 74 30 C74 46 56 48 56 64 L44 64 C44 44 62 42 62 30 C62 24 58 20 52 20 C46 20 42 26 42 34 Z" fill="currentColor"/><circle cx="50" cy="82" r="8" fill="currentColor"/>',
  bolt: '<path d="M58 4 L20 56 H46 L38 96 L80 40 H54 Z" fill="currentColor"/>',
  anvil: '<path d="M10 30 H74 C80 30 90 34 92 40 H70 V54 C70 60 62 64 58 66 L66 82 H30 L38 66 C32 62 28 58 28 52 V44 C18 44 12 38 10 30 Z" fill="currentColor"/>',
  notes: '<g fill="currentColor"><ellipse cx="28" cy="76" rx="14" ry="10"/><ellipse cx="72" cy="66" rx="14" ry="10"/><rect x="36" y="18" width="7" height="58"/><rect x="80" y="10" width="7" height="56"/><path d="M36 18 L87 8 L87 22 L36 32 Z"/></g>',
};

function glyphSvg(name, color = 'currentColor', size = 100, extra = '') {
  const inner = GLYPHS[name] || GLYPHS.question;
  return `<svg class="glyph ${extra}" viewBox="0 0 100 100" width="${size}" height="${size}" style="color:${color}" aria-hidden="true">${inner}</svg>`;
}

// Intent icons above enemies: what each enemy will do on its next turn.
const INTENT_STYLE = {
  attack: { glyph: 'swords', color: '#ff6b5a', label: 'Attack' },
  defend: { glyph: 'shield', color: '#7fb8ff', label: 'Defend' },
  buff: { glyph: 'arrowUp', color: '#ffcf5a', label: 'Empower' },
  debuff: { glyph: 'drop', color: '#b98cff', label: 'Hex' },
  charge: { glyph: 'hourglass', color: '#ffb35a', label: 'Gathering' },
  summon: { glyph: 'shards', color: '#9ee6ff', label: 'Summon' },
  curse: { glyph: 'notes', color: '#c58cff', label: 'Discord' },
};
