// Wordweave dossier builder (Node 22, standard library only).
// Copies game/ and screenshots/ beside this file into the output dir, then
// writes /output/dossier.json with buildDossier from the house library.
import { cp, mkdir, readdir, readFile, stat, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const outDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');

const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

// Validation pass over the copied output before the dossier is built:
// - game/index.html exists and is under 1 MiB
// - exactly 3 screenshots, each a real JPEG/PNG under 256 KiB
// - no game/ source file references http/https or climbs outside game/
async function validateOutput() {
  const indexPath = join(outDir, 'game', 'index.html');
  const index = await readFile(indexPath);
  if (index.length > 1024 * 1024) {
    throw new Error(`game/index.html is ${index.length} bytes, over the 1 MiB limit`);
  }
  const shots = (await readdir(join(outDir, 'screenshots'))).sort();
  if (shots.length !== 3) {
    throw new Error(`expected 3 screenshots, found ${shots.length}: ${shots.join(', ')}`);
  }
  for (const shot of shots) {
    const bytes = await readFile(join(outDir, 'screenshots', shot));
    if (bytes.length > 262144) {
      throw new Error(`screenshot ${shot} is ${bytes.length} bytes, over the 256 KiB cap`);
    }
    const isJpeg = bytes[0] === 0xff && bytes[1] === 0xd8;
    const isPng = bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
    if (!isJpeg && !isPng) {
      throw new Error(`screenshot ${shot} is neither JPEG nor PNG`);
    }
  }
  const gameFiles = await readdir(join(outDir, 'game'), { recursive: true });
  for (const rel of gameFiles) {
    const full = join(outDir, 'game', rel);
    if ((await stat(full)).isDirectory()) continue;
    const text = await readFile(full, 'utf-8').catch(() => null);
    if (text === null) continue; // binary asset, skip
    if (/https?:\/\//.test(text) || /\.\.\//.test(text)) {
      throw new Error(`game/${rel} references http/https or a path outside game/`);
    }
  }
}

async function main() {
  await mkdir(outDir, { recursive: true });
  await cp(join(here, 'game'), join(outDir, 'game'), { recursive: true });
  await cp(join(here, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
  await validateOutput();

  // buildDossier is synchronous and returns canonical JSON bytes.
  const dossierBytes = buildDossier(outDir, caps);
  if (dossierBytes.length > 1.5 * 1024 * 1024) {
    throw new Error(`dossier.json is ${dossierBytes.length} bytes, over the 1.5 MiB limit`);
  }
  await writeFile(join(outDir, 'dossier.json'), dossierBytes);
  console.log(`dossier written to ${join(outDir, 'dossier.json')} (${dossierBytes.length} bytes)`);
}

try {
  await main();
} catch (err) {
  if (err instanceof DossierError) {
    console.error(err.message);
    process.exit(1);
  }
  console.error(err instanceof Error ? err.message : String(err));
  process.exit(1);
}
