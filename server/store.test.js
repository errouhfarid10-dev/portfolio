// Simule l'hébergeur : le disque repart à zéro à chaque réveil, seule la base reste.
// La base est remplacée par un tableau en mémoire ; la vraie connexion MongoDB n'est pas couverte ici.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import ExcelJS from 'exceljs';

const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'portfolio-'));
process.env.DATA_DIR = dir;
const { ORIGINAL, WORKING } = await import('./paths.js');
const store = await import('./store.js');
test.after(() => fs.rm(dir, { recursive: true, force: true }));

const docs = [];
let down = false;
const db = {
  connect: async () => { if (down) throw new Error('panne'); },
  latest: async () => docs.at(-1) ?? null,
  save: async (d) => { if (down) throw new Error('panne'); docs.push(d); },
};
const wake = async () => { await fs.rm(WORKING, { force: true }); await store.init('uri', db); };
const name = () => store.getState().content.profile.name;
const workbook = async (who) => {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(await fs.readFile(ORIGINAL));
  wb.getWorksheet('Profil').getCell(3, 2).value = who;
  return Buffer.from(await wb.xlsx.writeBuffer());
};

test('un Excel envoyé survit aux réveils, sans doublons dans l’historique', async () => {
  await wake();
  assert.equal(docs.length, 1);
  await store.replaceWorkbook(await workbook('Version B'));
  await wake(); await wake();
  assert.equal(name(), 'Version B');
  assert.equal(docs.length, 2);
});

test('la réinitialisation survit aussi à un réveil', async () => {
  await store.resetWorkbook();
  await wake();
  assert.equal(name(), 'Farid Errouh');
});

test('base en panne au réveil : le site répond, puis se rétablit', async () => {
  await store.replaceWorkbook(await workbook('Version C'));
  down = true;
  await wake();
  assert.equal(store.getState().mongo, 'error');
  assert.equal(name(), 'Farid Errouh');
  down = false;
  await store.sync('uri');
  assert.equal(name(), 'Version C');
});

test('un envoi fait pendant une panne est enregistré au retour de la base', async () => {
  down = true;
  await store.replaceWorkbook(await workbook('Version D'));
  assert.equal(store.getState().mongo, 'error');
  down = false;
  await store.sync('uri');
  assert.equal(name(), 'Version D');
  await wake();
  assert.equal(name(), 'Version D');
});
