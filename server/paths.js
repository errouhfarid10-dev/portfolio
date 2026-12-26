import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const DATA = process.env.DATA_DIR || path.join(ROOT, 'data');
export const WORKING = path.join(DATA, 'portfolio.xlsx');
export const ORIGINAL = path.join(ROOT, 'data', 'modele', 'portfolio-original.xlsx');
export const BACKUPS = path.join(DATA, 'sauvegardes');
export const DIST = path.join(ROOT, 'client', 'dist');
