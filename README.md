# hollowbell

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/elysiaevermore-dot/hollowbell/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/elysiaevermore-dot/hollowbell/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

**Hollowbell** is a roguelike deckbuilder about climbing a tower of cracked bells. Pick a path of rooms up
twelve floors (fights, elites, the Hearth, the Tinker, Echo events and a Reliquary) to reach the Mourning
Bell in the belfry. Every card is a **Low**, **Mid** or **High** tone: a card played after a lower tone is
*Resonant* and gains a bonus, and Low → Mid → High in a row rings a **Chord** that strikes every enemy.
Enemies show their intent above their heads, so each turn is a plan: block the hit, or race it.

All art is hand-written SVG and all sound is synthesised with Web Audio: no images, fonts or audio files,
and no network requests. It runs straight from `game/index.html` in desktop Chrome.

![Combat](screenshots/1-combat.jpg)

## Run it

```sh
# play: open game/index.html in Chrome, or serve it
node serve.ts            # then visit http://localhost:8080

# hand-in (writes out/game, out/screenshots, out/dossier.json)
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Controls: click or drag a card onto an enemy, or press `1`–`0` then `←`/`→` and `Enter`; `E` ends the turn,
`D` deck, `M` map, `A`/`Z` draw and discard piles, `S` sound. `?seed=123` replays a climb.

## Layout

| Path | Job |
| --- | --- |
| `game/js/combat-engine.js` | Combat rules: piles, energy, damage, Ward, statuses, tones and Chords, enemy turns |
| `game/js/data-*.js` | Cards, charms, enemies (moves and intent patterns), events, statuses |
| `game/js/tower-map.js` | Branching tower map generation |
| `game/js/run-state.js` | A climb's HP, gold, deck, charms and rewards |
| `game/js/ui-*.js`, `fx.js` | Combat screen, map, other screens, floating numbers and banners |
| `game/js/art-*.js`, `sound.js` | SVG sprites and glyphs, synthesised bells |
| `tools/autoplay.mjs` | Plays the game in Chrome over DevTools with real input and captures the screenshots |
| `main.ts` | Copies `game/` and `screenshots/` and writes the dossier with `vendor/makefun-game.ts` |

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>
