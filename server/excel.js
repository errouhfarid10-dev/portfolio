import ExcelJS from 'exceljs';
import { SHEETS } from './template-data.js';

// Une case Excel peut contenir un texte, un nombre, une date, un lien, une formule ou du texte enrichi.
function plain(v) {
  if (v == null) return '';
  if (v instanceof Date) return `${v.getUTCFullYear()}-${String(v.getUTCMonth() + 1).padStart(2, '0')}`;
  if (typeof v === 'object') {
    if (v.richText) return v.richText.map((t) => t.text).join('').trim();
    if ('result' in v) return plain(v.result);
    if ('text' in v) return plain(v.text);
    return '';
  }
  return typeof v === 'string' ? v.trim() : v;
}

const num = (v) => { const n = Number(v); return v !== '' && Number.isFinite(n) ? n : null; };
// La virgule sépare les étiquettes, sauf entre parenthèses : « Biostimulants (PGPR, AMF) ».
const list = (v) => String(v).split(/[,;](?![^(]*\))/).map((s) => s.trim()).filter(Boolean);
const both = (r, a, b) => ({ en: String(r[a] || r[b] || ''), fr: String(r[b] || r[a] || '') });
const safeUrl = (u) => (/^https?:\/\//i.test(u) ? u : '');

export function monthIndex(s) {
  // Date Excel lue comme numéro de jour (jour 25569 = 1er janvier 1970).
  if (typeof s === 'number' && s > 20000) s = plain(new Date((s - 25569) * 86400000));
  const m = /^(\d{4})-(\d{1,2})/.exec(String(s));
  return m && +m[2] >= 1 && +m[2] <= 12 ? +m[1] * 12 + (+m[2] - 1) : null;
}

export async function parseWorkbook(buffer) {
  const wb = new ExcelJS.Workbook();
  try { await wb.xlsx.load(buffer); } catch { throw new Error('Ce fichier n’est pas un classeur Excel .xlsx lisible.'); }

  const raw = {};
  const absent = [];
  for (const s of SHEETS) {
    const ws = wb.getWorksheet(s.name);
    if (!ws && s.optional) { raw[s.key] = []; absent.push(`L’onglet « ${s.name} » manque : cette partie est masquée sur le site.`); continue; }
    if (!ws) throw new Error(`L’onglet « ${s.name} » manque dans le classeur.`);
    const col = {};
    ws.getRow(2).eachCell((c, i) => { col[String(plain(c.value)).toLowerCase()] = i; });
    const missing = s.columns.map(([t]) => t).filter((t) => !col[t]);
    if (missing.length) throw new Error(`Onglet « ${s.name} » : colonne manquante (${missing.join(', ')}).`);
    raw[s.key] = [];
    for (let r = 3; r <= ws.rowCount; r++) {
      const row = Object.fromEntries(s.columns.map(([t]) => [t, plain(ws.getCell(r, col[t]).value)]));
      if (Object.values(row).some((v) => v !== '')) raw[s.key].push({ ...row, _line: r });
    }
  }
  const result = shape(raw);
  return { ...result, warnings: [...absent, ...result.warnings] };
}

function shape(raw) {
  const warnings = [];
  const need = (sheet, row, ok, what) => { if (!ok) warnings.push(`${sheet}, ligne ${row._line} : ${what}`); return ok; };

  const p = Object.fromEntries(raw.profile.map((r) => [r.cle, both(r, 'en', 'fr')]));
  const t = (k) => p[k] || { en: '', fr: '' };
  const profile = {
    name: t('nom').en, title: t('titre'), job: t('metier'), post: t('poste'), hook: t('accroche'), intro: t('intro'),
    about: t('a_propos'), thesis: t('these'), city: t('ville'), email: t('email').en, phone: t('telephone').en,
    whatsapp: t('whatsapp').en.replace(/\D/g, ''),
    photo: /^(\/|https:\/\/)/.test(t('photo').en) ? t('photo').en : '/farid-errouh.webp',
    citationSource: t('source_citations'), share: t('message_partage'),
    links: ['orcid', 'researchgate', 'scopus', 'openalex', 'linkedin'].map((id) => ({ id, url: safeUrl(t(id).en) })).filter((l) => l.url),
  };
  if (!profile.name) throw new Error('Onglet « Profil » : le nom est vide.');

  const tags = Object.fromEntries(raw.tags.map((r) => [r.nom, { kind: r.genre === 'culture' ? 'crop' : 'theme', en: String(r.nom), fr: String(r.fr || r.nom) }]));

  const publications = raw.publications
    .filter((r) => need('Publications', r, r.titre && num(r.annee), 'il faut une année et un titre'))
    .map((r) => {
      const doi = String(r.doi).replace(/^https?:\/\/(dx\.)?doi\.org\//i, '');
      return {
        id: `p${r._line}`, year: num(r.annee), title: String(r.titre), authors: String(r.auteurs), venue: String(r.revue),
        type: ['article', 'chapter', 'proceedings'].includes(r.type) ? r.type : 'article',
        quartile: String(r.quartile), url: /^10\./.test(doi) ? `https://doi.org/${doi}` : safeUrl(doi),
        citations: num(r.citations) ?? 0, crops: list(r.cultures), themes: list(r.themes),
      };
    })
    .sort((a, b) => b.year - a.year);

  const citations = raw.citations.filter((r) => num(r.annee)).map((r) => ({ year: num(r.annee), value: num(r.citations) ?? 0 })).sort((a, b) => a.year - b.year);
  const talks = raw.talks.filter((r) => r.titre).map((r) => ({ year: num(r.annee), title: String(r.titre), authors: String(r.auteurs), event: String(r.congres), place: String(r.lieu) }));

  const path = raw.path
    .map((r) => ({ r, start: monthIndex(r.debut), ongoing: r.fin === '' }))
    // Une date de fin vide veut dire « en cours ».
    .map((e) => ({ ...e, end: e.ongoing ? e.start : monthIndex(e.r.fin) }))
    .filter(({ r, start, end }) => need('Parcours', r, start !== null && end !== null && end >= start, 'dates à écrire AAAA-MM, avec le début avant la fin'))
    .map(({ r, start, end, ongoing }) => ({ id: `e${r._line}`, kind: { etudes: 'study', poste: 'work' }[r.genre] ?? 'field', start, end, ongoing, title: both(r, 'titre_en', 'titre_fr'), place: both(r, 'lieu_en', 'lieu_fr'), text: both(r, 'texte_en', 'texte_fr') }))
    .sort((a, b) => a.start - b.start);

  const auto = {
    publications: publications.length,
    citations: citations.reduce((s, c) => s + c.value, 0),
    communications: talks.length,
    mois_terrain: path.filter((e) => e.kind === 'field').reduce((s, e) => s + e.end - e.start, 0),
  };
  const numbers = raw.numbers
    .map((r) => ({ id: r.cle, value: String(r.valeur).toLowerCase() === 'auto' ? auto[r.cle] ?? null : num(r.valeur), label: both(r, 'en', 'fr'), _line: r._line }))
    .filter((n) => need('Chiffres', n, n.value !== null, 'valeur attendue : un nombre ou « auto »'))
    .map(({ _line, ...n }) => n);

  return {
    warnings,
    content: {
      profile, numbers, tags, publications, citations, talks, path,
      axes: raw.axes.map((r) => ({ title: both(r, 'titre_en', 'titre_fr'), text: both(r, 'texte_en', 'texte_fr') })),
      impact: raw.impact.map((r) => ({ title: both(r, 'titre_en', 'titre_fr'), text: both(r, 'texte_en', 'texte_fr') })),
      partners: raw.partners.filter((r) => r.nom_en || r.nom_fr).map((r) => ({ name: both(r, 'nom_en', 'nom_fr'), logo: /^(\/|https:\/\/)/.test(r.logo) ? r.logo : '', url: safeUrl(r.lien), dark: r.fond === 'sombre' })),
      skills: raw.skills.map((r) => ({ zone: r.zone, name: both(r, 'en', 'fr') })),
      extras: raw.extras.map((r) => ({ title: both(r, 'titre_en', 'titre_fr'), text: both(r, 'texte_en', 'texte_fr') })),
    },
  };
}
