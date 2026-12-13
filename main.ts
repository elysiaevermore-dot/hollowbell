// Hands in Hollowbell, a roguelike deckbuilder that runs offline from game/ in a desktop browser.
// Node 22.18+, standard library only. It copies game/ and screenshots/ next to this file into the
// output directory (/output in the grader, MAKEFUN_OUTPUT_DIR elsewhere) and writes dossier.json
// with the kit's buildDossier, unchanged under vendor/.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Play it: open game/index.html in Chrome, or run `node serve.ts` and visit http://localhost:8080.

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const root = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps: at most 4 screenshots of 256 KiB, 993 entries and 48 MiB under game/.
const CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyEntry(): void {
  mkdirSync(outDir, { recursive: true });
  cpSync(join(root, 'game'), join(outDir, 'game'), { recursive: true });
  mkdirSync(join(outDir, 'screenshots'), { recursive: true });
  const shots = join(root, 'screenshots');
  if (!existsSync(shots)) return;
  for (const name of readdirSync(shots).sort()) {
    if (name.startsWith('.') || !statSync(join(shots, name)).isFile()) continue;
    cpSync(join(shots, name), join(outDir, 'screenshots', name));
  }
}

function writeDossier(): void {
  try {
    writeFileSync(join(outDir, 'dossier.json'), buildDossier(outDir, CAPS));
  } catch (err) {
    if (!(err instanceof DossierError)) throw err;
    console.error(`main.ts: no dossier.json written: ${err.message}`);
    process.exitCode = 1;
  }
}

copyEntry();
writeDossier();
