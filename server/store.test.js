import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import ExcelJS from 'exceljs';

const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'portfolio-'));
process.env.DATA_DIR = dir;
const { BACKUPS, ORIGINAL, WORKING } = await import('./paths.js');
const store = await import('./store.js');
const { pickWorkbook } = await import('./online.js');
test.after(() => fs.rm(dir, { recursive: true, force: true }));

const name = () => store.getState().content.profile.name;
const workbook = async (who) => {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(await fs.readFile(ORIGINAL));
  wb.getWorksheet('Profil').getCell(3, 2).value = who;
  return Buffer.from(await wb.xlsx.writeBuffer());
};

test('envoi, fichier invalide, puis réinitialisation avec copie de l’ancien', async () => {
  await store.init();
  await store.replaceWorkbook(await workbook('Version B'));
  assert.equal(name(), 'Version B');
  await assert.rejects(store.replaceWorkbook(Buffer.from('non')), /lisible/);
  assert.equal(name(), 'Version B');
  await store.resetWorkbook();
  assert.equal(name(), 'Farid Errouh');
  assert.deepEqual(await fs.readFile(WORKING), await fs.readFile(ORIGINAL));
  assert.equal((await fs.readdir(BACKUPS)).length, 2);
});

test('en ligne : le dernier Excel envoyé est choisi, même renommé ou mal rangé', async () => {
  const root = path.join(dir, 'depot');
  await fs.mkdir(path.join(root, 'data', 'modele'), { recursive: true });
  const dates = { 'data/portfolio.xlsx': 1, 'data/portfolio (1).xlsx': 3, 'mon cv.XLSX': 2 };
  for (const f of [...Object.keys(dates), 'data/~$portfolio.xlsx', 'data/modele/portfolio-original.xlsx']) await fs.writeFile(path.join(root, f), 'x');
  assert.deepEqual(await pickWorkbook(root, (f) => dates[f]), { chosen: 'data/portfolio (1).xlsx', others: ['mon cv.XLSX', 'data/portfolio.xlsx'] });
});
