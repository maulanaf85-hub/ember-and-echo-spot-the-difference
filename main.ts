// Ember & Echo — hand-in program (Node 22, standard library only).
//
// The game is this repository's game/ folder: plain static files a desktop
// browser plays offline (game/index.html plus its ES modules — procedural
// canvas art and WebAudio, no assets, no library, no network request).
// This program copies game/ and screenshots/ beside this file into the
// grader's /output and writes /output/dossier.json with the vendored
// make.fun library, exactly as the competition kit prescribes.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps: game/ at most 993 entries and 48 MiB, paths at most
// 1,000 UTF-8 bytes, at most 4 screenshots of 256 KiB, dossier text
// capped at 160 KiB. Ember & Echo sits far inside every one of them.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(outputDir, { recursive: true });
cpSync(join(repoRoot, 'game'), join(outputDir, 'game'), { recursive: true });
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
}

try {
  writeFileSync(join(outputDir, 'dossier.json'), buildDossier(outputDir, caps));
  console.log('Ember & Echo handed in: game/, screenshots/ and dossier.json written.');
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  process.exitCode = 1;
}
