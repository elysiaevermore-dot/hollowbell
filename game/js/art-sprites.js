// Hand-built SVG sprites for the Bellwright and every creature of the tower (200x200 viewBox).

let spriteCounter = 0;

function spriteSvg(kind, size = 200) {
  const id = `s${++spriteCounter}`;
  const draw = SPRITES[kind] || SPRITES.wisp;
  return `<svg class="sprite-svg" viewBox="0 0 200 200" width="${size}" height="${size}" aria-hidden="true">${draw(id)}</svg>`;
}

function radial(id, stops) {
  return `<radialGradient id="${id}" cx="50%" cy="40%" r="60%">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</radialGradient>`;
}

function linear(id, stops, x2 = 0, y2 = 1) {
  return `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
}

const SHADOW = '<ellipse cx="100" cy="188" rx="58" ry="9" fill="#000" opacity=".35"/>';

const SPRITES = {
  bellwright: (id) => `
    <defs>${linear(id + 'c', [[0, '#2f6d74'], [1, '#13303a']])}${radial(id + 'g', [[0, '#ffe7a8'], [1, '#c98a2c']])}</defs>
    ${SHADOW}
    <path d="M100 30 C70 30 58 56 56 84 L40 182 L160 182 L144 84 C142 56 130 30 100 30 Z" fill="url(#${id}c)"/>
    <path d="M100 38 C80 38 72 56 72 74 C72 92 84 102 100 102 C116 102 128 92 128 74 C128 56 120 38 100 38 Z" fill="#0b1418"/>
    <circle cx="89" cy="76" r="4.5" fill="#ffd98a"/><circle cx="111" cy="76" r="4.5" fill="#ffd98a"/>
    <path d="M58 120 C80 128 120 128 142 120 L146 136 C120 144 80 144 54 136 Z" fill="#c98a2c"/>
    <path d="M86 136 C86 150 114 150 114 136 L110 160 C108 168 92 168 90 160 Z" fill="url(#${id}g)"/>
    <circle cx="100" cy="168" r="5" fill="#8a5a1c"/>
    <rect x="148" y="56" width="9" height="110" rx="4" fill="#6b4a2a" transform="rotate(14 152 110)"/>
    <path d="M150 40 L188 52 L182 74 L144 62 Z" fill="#9aa3ad" transform="rotate(14 166 58)"/>
    <path d="M150 40 L188 52 L186 58 L148 46 Z" fill="#d7dde3" transform="rotate(14 166 58)"/>
    <path d="M60 98 C50 112 48 130 52 150" stroke="#0f2a31" stroke-width="6" fill="none"/>`,

  gutter_moth: (id) => `
    <defs>${radial(id + 'w', [[0, '#b9a07e'], [0.7, '#6d5571'], [1, '#3b2d45']])}</defs>
    ${SHADOW}
    <g class="flap">
      <path d="M100 100 C70 40 20 40 14 80 C10 110 50 130 100 112 Z" fill="url(#${id}w)"/>
      <path d="M100 100 C130 40 180 40 186 80 C190 110 150 130 100 112 Z" fill="url(#${id}w)"/>
      <path d="M100 112 C70 130 40 150 50 170 C66 180 90 150 100 120 Z" fill="#574462"/>
      <path d="M100 112 C130 130 160 150 150 170 C134 180 110 150 100 120 Z" fill="#574462"/>
      <circle cx="52" cy="80" r="13" fill="#f2d38a"/><circle cx="52" cy="80" r="6" fill="#241a2c"/>
      <circle cx="148" cy="80" r="13" fill="#f2d38a"/><circle cx="148" cy="80" r="6" fill="#241a2c"/>
    </g>
    <ellipse cx="100" cy="110" rx="12" ry="34" fill="#3a2b33"/>
    <circle cx="94" cy="86" r="4" fill="#ff8a5a"/><circle cx="106" cy="86" r="4" fill="#ff8a5a"/>
    <path d="M96 78 C88 60 80 54 72 52 M104 78 C112 60 120 54 128 52" stroke="#3a2b33" stroke-width="3" fill="none"/>`,

  brass_beetle: (id) => `
    <defs>${radial(id + 's', [[0, '#ffe08a'], [0.55, '#c08a2c'], [1, '#5c3c10']])}</defs>
    ${SHADOW}
    <g stroke="#3a250c" stroke-width="6" stroke-linecap="round">
      <path d="M58 140 L30 166 M70 150 L52 184 M142 140 L170 166 M130 150 L148 184 M60 120 L26 120 M140 120 L174 120" fill="none"/>
    </g>
    <path d="M100 52 C50 52 34 96 38 132 C42 160 70 170 100 170 C130 170 158 160 162 132 C166 96 150 52 100 52 Z" fill="url(#${id}s)"/>
    <path d="M100 56 L100 168" stroke="#5c3c10" stroke-width="4"/>
    <g fill="#ffe9b0">${[[70, 90], [130, 90], [62, 126], [138, 126], [80, 150], [120, 150]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4"/>`).join('')}</g>
    <path d="M78 58 C80 36 94 24 100 12 C106 24 120 36 122 58 Z" fill="#7a521a"/>
    <circle cx="86" cy="64" r="5" fill="#ff5a3a"/><circle cx="114" cy="64" r="5" fill="#ff5a3a"/>`,

  soot_wisp: (id) => `
    <defs>${radial(id + 'b', [[0, '#5a5560'], [0.6, '#2a2630'], [1, '#141218']])}${radial(id + 'f', [[0, '#fff1b0'], [0.5, '#ff9a3a'], [1, '#ff5a1a00']])}</defs>
    ${SHADOW}
    <circle cx="100" cy="90" r="70" fill="url(#${id}f)" opacity=".5"/>
    <path d="M100 26 C112 48 140 54 146 92 C152 130 130 168 100 172 C70 168 48 130 54 92 C60 54 88 48 100 26 Z" fill="url(#${id}b)"/>
    <path d="M100 26 C104 40 112 46 116 56 C108 52 102 54 100 62 C98 54 92 52 84 56 C88 46 96 40 100 26 Z" fill="#ff9a3a"/>
    <ellipse cx="84" cy="106" rx="10" ry="13" fill="#ffb84a"/><ellipse cx="116" cy="106" rx="10" ry="13" fill="#ffb84a"/>
    <ellipse cx="84" cy="108" rx="4" ry="6" fill="#40200a"/><ellipse cx="116" cy="108" rx="4" ry="6" fill="#40200a"/>
    <path d="M86 140 C94 146 106 146 114 140" stroke="#ff9a3a" stroke-width="4" fill="none"/>`,

  candle_imp: (id) => `
    <defs>${linear(id + 'w', [[0, '#f6e4c4'], [1, '#c99a6a']])}${radial(id + 'f', [[0, '#fffbe0'], [0.5, '#ffb030'], [1, '#ff4a10']])}</defs>
    ${SHADOW}
    <path d="M100 18 C116 40 122 56 100 74 C78 56 84 40 100 18 Z" fill="url(#${id}f)"/>
    <path d="M64 76 C64 70 136 70 136 76 L140 176 C140 184 60 184 60 176 Z" fill="url(#${id}w)"/>
    <path d="M64 78 C62 96 70 100 70 112 C70 120 62 120 62 112 Z M126 80 C134 92 132 108 138 116 C142 124 134 128 132 118 Z" fill="#f6e4c4"/>
    <ellipse cx="86" cy="104" rx="8" ry="10" fill="#2a1408"/><ellipse cx="114" cy="104" rx="8" ry="10" fill="#2a1408"/>
    <circle cx="88" cy="101" r="3" fill="#ffd060"/><circle cx="116" cy="101" r="3" fill="#ffd060"/>
    <path d="M84 132 L92 126 L100 134 L108 126 L116 132" stroke="#2a1408" stroke-width="4" fill="none"/>
    <path d="M60 130 L36 112 M140 130 L164 112" stroke="#c99a6a" stroke-width="7" stroke-linecap="round"/>`,

  belfry_rook: (id) => `
    <defs>${linear(id + 'b', [[0, '#3b3f52'], [1, '#14151c']])}</defs>
    ${SHADOW}
    <path d="M100 60 C60 60 22 80 10 120 C34 108 52 108 64 116 C50 130 46 150 52 170 L148 170 C154 150 150 130 136 116 C148 108 166 108 190 120 C178 80 140 60 100 60 Z" fill="url(#${id}b)"/>
    <path d="M30 116 L20 140 L40 126 L36 150 L56 128" fill="#1d1f2a"/>
    <path d="M170 116 L180 140 L160 126 L164 150 L144 128" fill="#1d1f2a"/>
    <circle cx="100" cy="64" r="30" fill="#262938"/>
    <path d="M100 68 L150 80 L100 90 Z" fill="#c9a24a"/>
    <circle cx="112" cy="58" r="7" fill="#ff3a3a"/><circle cx="114" cy="56" r="2" fill="#fff"/>
    <path d="M80 170 L74 190 M92 170 L90 190 M108 170 L110 190 M120 170 L126 190" stroke="#c9a24a" stroke-width="5"/>`,

  rust_golem: (id) => `
    <defs>${linear(id + 'i', [[0, '#9a6a4a'], [0.5, '#6a4232'], [1, '#3a241c']])}</defs>
    ${SHADOW}
    <rect x="30" y="66" width="34" height="80" rx="10" fill="url(#${id}i)"/>
    <rect x="136" y="66" width="34" height="80" rx="10" fill="url(#${id}i)"/>
    <rect x="56" y="54" width="88" height="96" rx="14" fill="url(#${id}i)"/>
    <rect x="66" y="148" width="26" height="36" rx="6" fill="#4a2e22"/><rect x="108" y="148" width="26" height="36" rx="6" fill="#4a2e22"/>
    <rect x="74" y="20" width="52" height="40" rx="10" fill="#7a4e38"/>
    <rect x="82" y="34" width="36" height="8" rx="4" fill="#1a0e0a"/><rect x="86" y="36" width="10" height="4" fill="#ff7a2a"/><rect x="104" y="36" width="10" height="4" fill="#ff7a2a"/>
    <g transform="translate(72 72) scale(0.56)">${GLYPHS.gear.replace('currentColor', '#c48a4a')}</g>
    <circle cx="100" cy="100" r="9" fill="#ff7a2a"/>
    <g fill="#2a1a14">${[[64, 62], [136, 62], [64, 140], [136, 140]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4"/>`).join('')}</g>
    <path d="M70 80 L80 90 M128 124 L118 132" stroke="#c0794a" stroke-width="3" opacity=".6"/>`,

  choir_wraith: (id) => `
    <defs>${linear(id + 'r', [[0, '#d8e6f0'], [0.7, '#7d93a8aa'], [1, '#3a4a5a00']])}</defs>
    <path d="M100 20 C66 20 52 50 52 80 L40 186 C60 176 70 190 84 180 C94 192 106 192 116 180 C130 190 140 176 160 186 L148 80 C148 50 134 20 100 20 Z" fill="url(#${id}r)"/>
    <ellipse cx="100" cy="70" rx="30" ry="36" fill="#1a2430"/>
    <ellipse cx="88" cy="62" rx="6" ry="9" fill="#bfe8ff"/><ellipse cx="112" cy="62" rx="6" ry="9" fill="#bfe8ff"/>
    <ellipse cx="100" cy="88" rx="8" ry="12" fill="#0a1018"/>
    <path d="M54 100 C40 110 34 126 36 140 M146 100 C160 110 166 126 164 140" stroke="#c8dceb" stroke-width="6" fill="none" opacity=".7"/>
    <g fill="none" stroke="#bfe8ff" stroke-width="3" opacity=".7"><path d="M130 88 C140 84 148 86 156 80"/><path d="M134 98 C146 96 156 100 166 94"/></g>`,

  verger: (id) => `
    <defs>${linear(id + 'r', [[0, '#7a1f2a'], [1, '#2e0a10']])}${radial(id + 'g', [[0, '#fff0b0'], [1, '#b8862a']])}</defs>
    ${SHADOW}
    <path d="M100 40 C76 40 66 64 64 90 L50 184 L150 184 L136 90 C134 64 124 40 100 40 Z" fill="url(#${id}r)"/>
    <path d="M82 16 L100 4 L118 16 L114 48 L86 48 Z" fill="url(#${id}g)"/>
    <ellipse cx="100" cy="64" rx="18" ry="20" fill="#e8d2b0"/>
    <path d="M88 60 L96 62 M104 62 L112 60" stroke="#2a0a0a" stroke-width="4" stroke-linecap="round"/>
    <path d="M90 76 C96 72 104 72 110 76" stroke="#2a0a0a" stroke-width="3" fill="none"/>
    <path d="M96 90 L104 90 L104 184 L96 184 Z" fill="url(#${id}g)" opacity=".85"/>
    <rect x="152" y="30" width="8" height="160" rx="3" fill="#5a3a1a"/>
    <path d="M156 10 C144 10 140 20 140 30 C140 38 136 42 132 46 L180 46 C176 42 172 38 172 30 C172 20 168 10 156 10 Z" fill="url(#${id}g)"/>
    <circle cx="156" cy="50" r="4" fill="#8a5a1c"/>
    <path d="M64 110 C54 120 54 140 60 150" stroke="#2e0a10" stroke-width="8" fill="none"/>`,

  gargoyle: (id) => `
    <defs>${linear(id + 's', [[0, '#9aa0a8'], [1, '#4a4f58']])}</defs>
    ${SHADOW}
    <path d="M60 90 C30 60 14 70 6 50 C20 96 40 110 60 120 Z" fill="#5a606a"/>
    <path d="M140 90 C170 60 186 70 194 50 C180 96 160 110 140 120 Z" fill="#5a606a"/>
    <path d="M100 70 C64 70 52 100 54 130 C56 160 76 176 100 176 C124 176 144 160 146 130 C148 100 136 70 100 70 Z" fill="url(#${id}s)"/>
    <circle cx="100" cy="74" r="32" fill="url(#${id}s)"/>
    <path d="M74 54 C66 36 70 24 78 16 C78 32 84 42 88 48 Z M126 54 C134 36 130 24 122 16 C122 32 116 42 112 48 Z" fill="#3a3e46"/>
    <circle cx="88" cy="72" r="6" fill="#ffda4a"/><circle cx="112" cy="72" r="6" fill="#ffda4a"/>
    <path d="M84 92 L92 86 L100 94 L108 86 L116 92 L108 98 L92 98 Z" fill="#2a2d33"/>
    <path d="M64 160 L54 186 L80 176 Z M136 160 L146 186 L120 176 Z" fill="#4a4f58"/>
    <path d="M84 120 L96 128 L88 140" stroke="#3a3e46" stroke-width="3" fill="none"/>`,

  gravehound: (id) => `
    <defs>${linear(id + 'h', [[0, '#3a4a40'], [1, '#141a16']], 1, 0)}</defs>
    ${SHADOW}
    <path d="M30 110 C40 80 80 70 120 76 C140 60 160 56 176 64 L188 84 L168 92 C166 110 156 122 140 128 L146 184 L132 184 L124 136 L84 140 L76 184 L62 184 L60 136 C44 132 34 124 30 110 Z" fill="url(#${id}h)"/>
    <path d="M30 110 C20 104 12 92 10 80 C20 90 28 94 36 96 Z" fill="#1a221c"/>
    <path d="M160 60 L164 40 L172 62 Z M150 62 L150 44 L160 62 Z" fill="#1a221c"/>
    <circle cx="164" cy="72" r="5" fill="#7dff9a"/>
    <path d="M170 88 L178 96 L174 88 L182 92" stroke="#e8f0e0" stroke-width="3" fill="none"/>
    <g stroke="#7a8a7c" stroke-width="3" opacity=".6"><path d="M70 92 L74 120 M84 88 L88 120 M98 86 L100 118 M112 86 L112 118"/></g>`,

  mourning_bell: (id) => `
    <defs>${radial(id + 'b', [[0, '#e8b860'], [0.5, '#9a6a24'], [1, '#3a240a']])}${radial(id + 'gl', [[0, '#ffe4a0aa'], [1, '#ffb04000']])}</defs>
    <circle cx="100" cy="100" r="98" fill="url(#${id}gl)"/>
    <path d="M60 6 L76 30 M140 6 L124 30" stroke="#4a3a2a" stroke-width="6"/>
    <rect x="86" y="14" width="28" height="18" rx="6" fill="#6a4a1a"/>
    <path d="M100 26 C58 26 46 64 44 100 C42 132 34 150 16 168 L184 168 C166 150 158 132 156 100 C154 64 142 26 100 26 Z" fill="url(#${id}b)"/>
    <path d="M16 168 L184 168 L180 180 L20 180 Z" fill="#6a4410"/>
    <path d="M104 30 L96 60 L110 84 L94 110 L106 132" stroke="#1a0e04" stroke-width="5" fill="none" stroke-linejoin="round"/>
    <path d="M104 30 L96 60 L110 84 L94 110 L106 132" stroke="#ffcf6a" stroke-width="1.5" fill="none" opacity=".8"/>
    <ellipse cx="74" cy="96" rx="13" ry="9" fill="#1a0e04"/><ellipse cx="128" cy="96" rx="13" ry="9" fill="#1a0e04"/>
    <ellipse cx="74" cy="96" rx="5" ry="5" fill="#ff5030"/><ellipse cx="128" cy="96" rx="5" ry="5" fill="#ff5030"/>
    <path d="M70 138 C84 128 116 128 130 138 C116 146 84 146 70 138 Z" fill="#1a0e04"/>
    <circle cx="100" cy="188" r="10" fill="#5a3a10"/>
    <g fill="#ffdc8a" opacity=".5"><circle cx="58" cy="150" r="3"/><circle cx="142" cy="150" r="3"/><circle cx="100" cy="158" r="3"/></g>`,

  bell_shard: (id) => `
    <defs>${linear(id + 's', [[0, '#e8b860'], [1, '#5a3a10']])}</defs>
    ${SHADOW}
    <path d="M70 30 L140 50 L150 120 L100 170 L56 110 Z" fill="url(#${id}s)"/>
    <path d="M70 30 L140 50 L120 60 Z" fill="#ffe0a0" opacity=".6"/>
    <ellipse cx="104" cy="98" rx="14" ry="10" fill="#1a0e04"/><circle cx="104" cy="98" r="5" fill="#ff5030"/>`,
};
