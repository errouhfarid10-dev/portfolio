// Fabrique le site en ligne (GitHub Pages) dans client/dist-online. Lancé par GitHub à chaque envoi.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'vite';
import { parseWorkbook } from './excel.js';
import { ORIGINAL, ROOT } from './paths.js';

// Le navigateur renomme souvent le fichier (« portfolio (1).xlsx ») : on prend le dernier Excel envoyé, quel que soit son nom.
export async function pickWorkbook(root, sentAt) {
  const files = [];
  for (const dir of ['data', '.']) {
    for (const f of await fs.readdir(path.join(root, dir))) {
      if (/\.xlsx$/i.test(f) && !f.startsWith('~$')) files.push(path.posix.join(dir, f));
    }
  }
  const dated = files.map((f) => ({ f, t: sentAt(f) })).sort((a, b) => b.t - a.t);
  return { chosen: dated[0]?.f ?? null, others: dated.slice(1).map((d) => d.f) };
}

const gitDate = (f) => Number(execFileSync('git', ['log', '-1', '--format=%ct', '--', f], { cwd: ROOT, encoding: 'utf8' }).trim()) || 0;

async function main() {
  const [owner, repo] = (process.env.GITHUB_REPOSITORY || 'errouhfarid10-dev/portfolio').split('/');
  const root = repo.toLowerCase() === `${owner}.github.io`.toLowerCase();
  const base = root ? '/' : `/${repo}/`;
  const site = `https://${owner.toLowerCase()}.github.io${base}`;

  const { chosen, others } = await pickWorkbook(ROOT, gitDate);
  const buffer = await fs.readFile(chosen ? path.join(ROOT, chosen) : ORIGINAL);
  let parsed;
  try { parsed = await parseWorkbook(buffer); } catch (e) {
    // Le site en ligne ne change pas tant que l'Excel n'est pas lisible.
    console.error(`::error title=Excel non pris en compte::${chosen} : ${e.message} Le site garde son ancien contenu.`);
    process.exit(1);
  }
  for (const w of parsed.warnings) console.log(`::warning title=Excel::${w}`);
  console.log(`Excel utilisé : ${chosen ?? 'contenu d’origine'}`);

  const out = path.join(ROOT, 'client', 'dist-online');
  process.env.VITE_REPO = `${owner}/${repo}`;
  await build({
    root: path.join(ROOT, 'client'),
    base,
    logLevel: 'warn',
    build: { outDir: out, emptyOutDir: true },
    // Les réseaux sociaux demandent une adresse complète pour l'image d'aperçu.
    plugins: [{ name: 'share-image', transformIndexHtml: { order: 'post', handler: (html) => html.replace(/(og:image" content=")[^"]*/, `$1${site}farid-errouh.jpg`) } }],
  });
  // Contenu et photo connus dès la première réponse : la page s'affiche plus vite.
  const photo = parsed.content.profile.photo;
  const preload = `<link rel="preload" as="image" fetchpriority="high" href="${photo.startsWith('/') ? base + photo.slice(1) : photo}" />`.replace(/&/g, '&amp;');
  const data = `<script type="application/json" id="content">${JSON.stringify(parsed.content).replace(/</g, '\\u003c')}</script>`;
  const file = path.join(out, 'index.html');
  const html = await fs.readFile(file, 'utf8');
  await fs.writeFile(file, html.replace('</head>', () => `  ${preload}\n  </head>`).replace('<div id="root">', () => `${data}\n    <div id="root">`));
  await fs.writeFile(path.join(out, 'content.json'), JSON.stringify({ ...parsed, updatedAt: new Date().toISOString() }));
  await fs.writeFile(path.join(out, 'portfolio.xlsx'), buffer);
  await fs.mkdir(path.join(out, 'admin'), { recursive: true });
  await fs.writeFile(path.join(out, 'admin', 'index.html'), html);

  // Sur GitHub seulement : ranger l'Excel choisi sous son nom habituel.
  if (process.env.GITHUB_ACTIONS && chosen) {
    for (const f of others) await fs.rm(path.join(ROOT, f));
    if (chosen !== 'data/portfolio.xlsx') await fs.rm(path.join(ROOT, chosen));
    await fs.writeFile(path.join(ROOT, 'data', 'portfolio.xlsx'), buffer);
  }
  console.log(`Site prêt pour ${site}`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) await main();
