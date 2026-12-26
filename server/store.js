// Sur ce PC, le classeur Excel est la seule source du contenu.
import fs from 'node:fs/promises';
import { watchFile } from 'node:fs';
import path from 'node:path';
import { EventEmitter } from 'node:events';
import { parseWorkbook } from './excel.js';
import { BACKUPS, ORIGINAL, WORKING } from './paths.js';

export const events = new EventEmitter();
events.setMaxListeners(0);

const state = { content: null, warnings: [], error: null, updatedAt: null };
export const getState = () => state;
let current = null; // dernier classeur accepté

async function apply(buffer) {
  Object.assign(state, { ...await parseWorkbook(buffer), error: null, updatedAt: new Date().toISOString() });
  current = buffer;
  events.emit('change');
}

async function reload() {
  try {
    const buffer = await fs.readFile(WORKING);
    if (current?.equals(buffer)) {
      if (state.error) { state.error = null; events.emit('change'); }
      return;
    }
    await apply(buffer);
    console.log('Contenu mis à jour depuis Excel.');
  } catch (e) {
    // Le site garde le dernier contenu valide.
    state.error = e.code ? 'Le classeur est introuvable ou occupé par un autre programme.' : e.message;
    console.error('Excel :', state.error);
    events.emit('change');
  }
}

async function backup() {
  await fs.mkdir(BACKUPS, { recursive: true });
  const name = `portfolio-${new Date().toISOString().replace(/[:.]/g, '-')}.xlsx`;
  await fs.copyFile(WORKING, path.join(BACKUPS, name)).catch((e) => { if (e.code !== 'ENOENT') throw e; });
}

export async function replaceWorkbook(buffer) {
  await parseWorkbook(buffer); // refuse un fichier invalide avant de toucher à l'ancien
  await backup();
  try { await fs.writeFile(WORKING, buffer); } catch (e) {
    if (['EBUSY', 'EPERM', 'EACCES'].includes(e.code)) throw new Error('Le classeur est ouvert dans Excel. Fermez-le, puis recommencez.');
    throw e;
  }
  await apply(buffer);
}

export const resetWorkbook = async () => replaceWorkbook(await fs.readFile(ORIGINAL));

export async function init() {
  await fs.mkdir(path.dirname(WORKING), { recursive: true });
  await fs.copyFile(ORIGINAL, WORKING, fs.constants.COPYFILE_EXCL).catch((e) => { if (e.code !== 'EEXIST') throw e; });
  try { await apply(await fs.readFile(WORKING)); } catch (e) {
    // Classeur abîmé au démarrage : montrer le contenu d'origine et signaler le problème.
    await apply(await fs.readFile(ORIGINAL));
    state.error = e.message;
    console.error('Excel :', e.message);
  }
}

export const watchWorkbook = () => watchFile(WORKING, { interval: 1000 }, reload);
