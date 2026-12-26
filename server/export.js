// Rassemble uniquement les fichiers à envoyer sur GitHub (jamais .env, node_modules ni les sauvegardes).
import fs from 'node:fs/promises';
import path from 'node:path';
import { ROOT } from './paths.js';

const OUT = path.join(ROOT, 'a-envoyer-sur-github');
const ITEMS = ['client/index.html', 'client/vite.config.js', 'client/public', 'client/src', 'server', 'data/portfolio.xlsx', 'data/modele',
  '.env.example', '.gitignore', '.node-version', 'LISEZ-MOI.md', 'MISE-EN-LIGNE.md', 'package.json', 'package-lock.json', 'render.yaml'];

await fs.rm(OUT, { recursive: true, force: true });
for (const item of ITEMS) {
  await fs.cp(path.join(ROOT, item), path.join(OUT, item), { recursive: true, filter: (f) => !path.basename(f).startsWith('~$') });
}
const files = (await fs.readdir(OUT, { recursive: true, withFileTypes: true })).filter((f) => f.isFile());
console.log(`${files.length} fichiers prêts dans : ${OUT}`);
