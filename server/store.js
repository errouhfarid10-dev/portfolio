// Le classeur Excel est la source. MongoDB (facultatif) en garde une copie durable et l'historique.
import fs from 'node:fs/promises';
import { watchFile } from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { EventEmitter } from 'node:events';
import * as mongo from './db.js';
import { parseWorkbook } from './excel.js';
import { BACKUPS, ORIGINAL, WORKING } from './paths.js';

export const events = new EventEmitter();
events.setMaxListeners(0);

const state = { content: null, warnings: [], error: null, updatedAt: null, hash: null, mongo: 'off' };
export const getState = () => state;

const sha = (b) => createHash('sha256').update(b).digest('hex');

let db = mongo;
let baseHash = null; // empreinte du fichier présent au démarrage
let saved = null; // dernière version connue de MongoDB

// Après un redémarrage, le disque contient le classeur livré avec le code : on reprend alors la copie MongoDB.
export const shouldRestore = (fileHash, snap) => Boolean(snap && snap.baseHash === fileHash && snap.hash !== fileHash);

async function saveSnapshot(buffer) {
  if (state.mongo !== 'on') return;
  if (saved && saved.hash === state.hash && saved.baseHash === baseHash) return;
  try {
    await db.save({ hash: state.hash, baseHash, workbook: buffer, content: state.content });
    saved = { hash: state.hash, baseHash };
  } catch (e) {
    state.mongo = 'error';
    console.error('MongoDB, enregistrement impossible :', e.message);
  }
}

async function apply(buffer) {
  const parsed = await parseWorkbook(buffer);
  Object.assign(state, { ...parsed, error: null, updatedAt: new Date().toISOString(), hash: sha(buffer) });
  await saveSnapshot(buffer);
  events.emit('change');
}

export async function reload() {
  try {
    const buffer = await fs.readFile(WORKING);
    if (sha(buffer) === state.hash) {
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
  return name;
}

export async function replaceWorkbook(buffer) {
  await parseWorkbook(buffer); // refuse un fichier invalide avant de toucher à l'ancien
  const name = await backup();
  try { await fs.writeFile(WORKING, buffer); } catch (e) {
    if (['EBUSY', 'EPERM', 'EACCES'].includes(e.code)) throw new Error('Le classeur est ouvert dans Excel. Fermez-le, puis recommencez.');
    throw e;
  }
  await apply(buffer);
  return name;
}

export const resetWorkbook = async () => replaceWorkbook(await fs.readFile(ORIGINAL));

// Connexion, puis reprise de la version en ligne ou enregistrement de la version locale.
export async function sync(uri) {
  try {
    await db.connect(uri);
    const snap = await db.latest();
    saved = snap && { hash: snap.hash, baseHash: snap.baseHash };
    state.mongo = 'on';
    if (state.hash === baseHash && shouldRestore(baseHash, snap)) {
      const buffer = Buffer.from(snap.workbook);
      await fs.writeFile(WORKING, buffer);
      await apply(buffer);
      console.log('Contenu repris depuis MongoDB.');
    } else {
      await saveSnapshot(await fs.readFile(WORKING));
    }
  } catch (e) {
    state.mongo = 'error';
    console.error('MongoDB indisponible, le site utilise le classeur Excel :', e.message);
  }
  return state.mongo === 'on';
}

export async function init(uri, database = mongo) {
  db = database;
  // Rien ne part vers la base avant d'avoir lu ce qu'elle contient déjà.
  state.mongo = 'off';
  saved = null;
  await fs.mkdir(path.dirname(WORKING), { recursive: true });
  await fs.copyFile(ORIGINAL, WORKING, fs.constants.COPYFILE_EXCL).catch((e) => { if (e.code !== 'EEXIST') throw e; });
  const buffer = await fs.readFile(WORKING);
  baseHash = sha(buffer);
  try { await apply(buffer); } catch (e) {
    // Classeur abîmé au démarrage : montrer le contenu d'origine et signaler le problème.
    await apply(await fs.readFile(ORIGINAL));
    state.error = e.message;
    console.error('Excel :', e.message);
  }
  if (!uri) return;
  await sync(uri);
  // En cas de panne, nouvel essai toutes les 30 secondes.
  setInterval(() => { if (state.mongo === 'error') sync(uri); }, 30_000).unref();
}

export const watchWorkbook = () => watchFile(WORKING, { interval: 1000 }, reload);
