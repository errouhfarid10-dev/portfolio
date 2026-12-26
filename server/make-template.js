// Fabrique le classeur d'origine, puis le classeur de travail s'il n'existe pas encore.
import ExcelJS from 'exceljs';
import fs from 'node:fs/promises';
import path from 'node:path';
import { SHEETS } from './template-data.js';
import { ORIGINAL, WORKING } from './paths.js';

const GREEN = 'FF12382A';
const wb = new ExcelJS.Workbook();

const guide = wb.addWorksheet('LISEZ-MOI', { properties: { tabColor: { argb: 'FFA8D65C' } } });
guide.getColumn(1).width = 110;
[
  ['Le portfolio de Farid Errouh se remplit ici', 18],
  ['1.  Ouvrez l’onglet à modifier et changez les cases blanches.', 12],
  ['2.  Enregistrez (Ctrl + S), puis envoyez le fichier depuis la page /admin du site en ligne.', 12],
  ['3.  Pour ajouter une publication ou une expérience, écrivez sur la première ligne vide.', 12],
  ['4.  Pour enlever un élément, supprimez sa ligne entière.', 12],
  ['', 12],
  ['Ne changez pas : le nom des onglets et la ligne verte des titres de colonnes (ligne 2).', 12],
  ['Colonnes « en » = texte anglais, « fr » = texte français. Si le français est vide, le site montre l’anglais.', 12],
  ['Pour revenir au contenu d’origine : bouton « Réinitialiser » dans la page /admin du site.', 12],
].forEach(([text, size], i) => {
  const c = guide.getCell(i + 1, 1);
  c.value = text;
  c.font = { size, bold: i === 0, color: { argb: GREEN } };
  c.alignment = { wrapText: true, vertical: 'middle' };
  guide.getRow(i + 1).height = i === 0 ? 36 : 22;
});

for (const s of SHEETS) {
  const ws = wb.addWorksheet(s.name, { views: [{ state: 'frozen', ySplit: 2 }] });
  s.columns.forEach(([, width], i) => { ws.getColumn(i + 1).width = width; });
  ws.mergeCells(1, 1, 1, Math.max(2, s.columns.length));
  ws.getCell(1, 1).value = s.help;
  ws.getCell(1, 1).font = { italic: true, color: { argb: GREEN } };
  ws.getCell(1, 1).alignment = { wrapText: true, vertical: 'middle' };
  ws.getRow(1).height = 34;
  s.columns.forEach(([title], i) => {
    const c = ws.getCell(2, i + 1);
    c.value = title;
    c.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: GREEN } };
  });
  s.rows.forEach((row, r) => {
    row.forEach((v, i) => {
      const c = ws.getCell(r + 3, i + 1);
      if (v !== '') c.value = v;
      c.alignment = { wrapText: true, vertical: 'top' };
    });
  });
  // Les dates AAAA-MM restent du texte, sinon Excel les transforme.
  s.columns.forEach(([title], i) => {
    if (title === 'debut' || title === 'fin') for (let r = 3; r < 103; r++) ws.getCell(r, i + 1).numFmt = '@';
    const list = s.lists?.[title];
    if (list) for (let r = 3; r < 203; r++) {
      ws.getCell(r, i + 1).dataValidation = { type: 'list', allowBlank: true, formulae: [`"${list.join(',')}"`] };
    }
  });
}

await fs.mkdir(path.dirname(ORIGINAL), { recursive: true });
await wb.xlsx.writeFile(ORIGINAL);
await fs.copyFile(ORIGINAL, WORKING, fs.constants.COPYFILE_EXCL)
  .then(() => console.log('Créé :', WORKING))
  .catch((e) => { if (e.code !== 'EEXIST') throw e; console.log('Classeur de travail conservé :', WORKING); });
console.log('Créé :', ORIGINAL);
