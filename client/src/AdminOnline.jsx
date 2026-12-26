import { useEffect, useState } from 'react';
import { BASE, REPO } from './site.js';

const GITHUB = `https://github.com/${REPO}`;
const out = { target: '_blank', rel: 'noreferrer' };

// Page d'aide du site en ligne : seul le compte GitHub de Farid peut vraiment changer le contenu.
export default function AdminOnline() {
  const [info, setInfo] = useState(null);
  useEffect(() => {
    document.documentElement.lang = 'fr';
    document.title = 'Modifier le portfolio';
    document.head.append(Object.assign(document.createElement('meta'), { name: 'robots', content: 'noindex' }));
    fetch(`${BASE}content.json`, { cache: 'no-cache' }).then((r) => r.json()).then(setInfo).catch(() => {});
  }, []);

  return (
    <main className="admin">
      <a href={BASE}>← Voir le site</a>
      <h1>Modifier le portfolio</h1>
      <section>
        <h2>1. Télécharger l’Excel</h2>
        <p>C’est le contenu actuel du site.</p>
        <a className="btn btn-dark" href={`${BASE}portfolio.xlsx`} download>Télécharger l’Excel</a>
      </section>
      <section>
        <h2>2. Le remplir</h2>
        <p>Changez les cases ou ajoutez des lignes, puis enregistrez et fermez Excel. Ne renommez ni les onglets, ni les titres de la ligne verte.</p>
        <p>Tout ce que contient l’Excel est public : n’y mettez rien de privé.</p>
      </section>
      <section>
        <h2>3. L’envoyer</h2>
        <p>Sur la page GitHub, glissez l’Excel dans le cadre, attendez qu’il apparaisse, puis cliquez sur le bouton vert <strong>Commit changes</strong>. Le nom du fichier n’a pas d’importance.</p>
        <a className="btn btn-dark" href={`${GITHUB}/upload/main/data`} {...out}>Envoyer l’Excel</a>
        <p>Le site change tout seul après quelques minutes. GitHub demande de se connecter avec le compte de Farid.</p>
      </section>
      <section>
        <h2>Revenir au contenu d’origine</h2>
        <p>Sur la page GitHub, cliquez sur <strong>Run workflow</strong>, puis sur le bouton vert <strong>Run workflow</strong>. Les anciennes versions restent dans l’historique.</p>
        <a className="btn btn-ghost" href={`${GITHUB}/actions/workflows/reinitialiser.yml`} {...out}>Réinitialiser</a>
      </section>
      <section>
        <h2>Vérifier</h2>
        {info && <p>Dernière mise à jour : {new Date(info.updatedAt).toLocaleString('fr')}</p>}
        {info?.warnings.length > 0 && <><p className="bad">Lignes à corriger dans l’Excel :</p><ul className="bad">{info.warnings.map((w) => <li key={w}>{w}</li>)}</ul></>}
        <p>Le site n’a pas changé ? <a href={`${GITHUB}/actions`} {...out}>Voir les derniers envois</a> : une croix rouge veut dire que l’Excel n’a pas été accepté. Le site garde alors son ancien contenu.</p>
      </section>
    </main>
  );
}
