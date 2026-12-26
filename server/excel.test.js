import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import ExcelJS from 'exceljs';
import { monthIndex, parseWorkbook } from './excel.js';
import { ORIGINAL } from './paths.js';

const edit = async (fn) => {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(await fs.readFile(ORIGINAL));
  fn(wb);
  return parseWorkbook(Buffer.from(await wb.xlsx.writeBuffer()));
};

test('le classeur d’origine donne les bons totaux', async () => {
  const { content, warnings } = await parseWorkbook(await fs.readFile(ORIGINAL));
  assert.deepEqual(warnings, []);
  const n = Object.fromEntries(content.numbers.map((x) => [x.id, x.value]));
  assert.deepEqual(n, { publications: 17, citations: 103, h_index: 5, mois_terrain: 26, communications: 8 });
  for (const p of content.publications) for (const t of [...p.crops, ...p.themes]) assert.ok(content.tags[t], `étiquette inconnue : ${t}`);
});

test('ligne ajoutée, lien, date Excel et DOI complet sont acceptés', async () => {
  const { content } = await edit((wb) => {
    const ws = wb.getWorksheet('Publications');
    ws.getCell(20, 1).value = 2027;
    ws.getCell(20, 2).value = { richText: [{ text: 'Nouvelle ' }, { text: 'étude' }] };
    ws.getCell(20, 7).value = { text: 'https://doi.org/10.1/abc', hyperlink: 'https://doi.org/10.1/abc' };
    wb.getWorksheet('Parcours').getCell(12, 3).value = new Date(Date.UTC(2026, 6, 1));
  });
  assert.equal(content.publications[0].title, 'Nouvelle étude');
  assert.equal(content.publications[0].url, 'https://doi.org/10.1/abc');
  assert.equal(content.path.find((e) => e.start === 2026 * 12 + 2).end, 2026 * 12 + 6);
});

test('français vide : repli sur l’anglais ; ligne incomplète : avertissement', async () => {
  const { content, warnings } = await edit((wb) => {
    wb.getWorksheet('Recherche').getCell(3, 2).value = null;
    wb.getWorksheet('Parcours').getCell(3, 2).value = 'septembre';
  });
  assert.equal(content.axes[0].title.fr, content.axes[0].title.en);
  assert.equal(warnings.length, 1);
});

test('onglet manquant ou mauvais fichier : erreur claire', async () => {
  await assert.rejects(edit((wb) => wb.removeWorksheet('Profil')), /Profil/);
  await assert.rejects(parseWorkbook(Buffer.from('non')), /lisible/);
});

test('onglet facultatif absent, poste en cours et étiquette à virgule', async () => {
  const { content, warnings } = await edit((wb) => wb.removeWorksheet('Partenaires'));
  assert.deepEqual(content.partners, []);
  assert.match(warnings[0], /Partenaires/);
  const post = content.path.at(-1);
  assert.deepEqual([post.kind, post.ongoing, post.start], ['work', true, 2026 * 12 + 11]);
  assert.ok(content.publications[1].themes.includes('Biostimulants (PGPR, AMF)'));
  assert.equal(content.profile.whatsapp, '212635681676');
});

test('un mois impossible est refusé', () => {
  assert.equal(monthIndex('2025-13'), null);
  assert.equal(monthIndex('2025-12'), 2025 * 12 + 11);
});
