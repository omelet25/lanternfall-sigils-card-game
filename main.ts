// main.ts — hand-in program for Lanternfall Sigils.
// Copies game/ and screenshots/ into the output directory and writes
// dossier.json with the kit's buildDossier. Deterministic: two runs
// over the same repository produce byte-identical output.

import { copyFileSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output');

const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
};

function copyTree(sourceDir: string, targetDir: string): number {
  let copied = 0;
  mkdirSync(targetDir, { recursive: true });
  const entries = readdirSync(sourceDir, { withFileTypes: true })
    .sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
  for (const entry of entries) {
    const source = join(sourceDir, entry.name);
    const target = join(targetDir, entry.name);
    if (entry.isDirectory()) {
      copied += copyTree(source, target);
    } else if (entry.isFile()) {
      copyFileSync(source, target);
      copied++;
    }
  }
  return copied;
}

function main(): void {
  mkdirSync(outputDir, { recursive: true });
  const gameFiles = copyTree(join(repoRoot, 'game'), join(outputDir, 'game'));
  const shots = copyTree(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'));
  const dossier = buildDossier(outputDir, CAPS);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  const dossierBytes = statSync(join(outputDir, 'dossier.json')).size;
  console.log(`Lanternfall Sigils: copied ${gameFiles} game files and ${shots} screenshots`
    + ` to ${relative(process.cwd(), outputDir) || outputDir}; dossier.json is ${dossierBytes} bytes.`);
  if (!existsSync(join(outputDir, 'game', 'index.html'))) {
    throw new Error('game/index.html missing from output');
  }
}

main();
