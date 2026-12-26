import { useCallback, useEffect, useRef, useState } from 'react';

export default function Admin() {
  const [status, setStatus] = useState(null);
  const [locked, setLocked] = useState(null);
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const file = useRef(null);

  const call = useCallback(async (url, options = {}) => {
    const r = await fetch(url, { ...options, headers: { 'x-admin-key': '1' } });
    if (!r.ok) {
      const e = new Error((await r.json().catch(() => ({}))).error || 'Le serveur ne répond pas.');
      e.status = r.status;
      throw e;
    }
    return r;
  }, []);

  const refresh = useCallback(async () => {
    try {
      setStatus(await (await call('/api/admin/status')).json());
      setLocked(null);
    } catch (e) { setStatus(null); setLocked(e); }
  }, [call]);

  useEffect(() => { document.documentElement.lang = 'fr'; document.title = 'Gestion du portfolio'; refresh(); }, [refresh]);
  const unlocked = Boolean(status);
  useEffect(() => {
    if (!unlocked) return undefined;
    const live = new EventSource('/api/live');
    live.onmessage = () => refresh();
    return () => live.close();
  }, [unlocked, refresh]);

  const run = async (fn, ok) => {
    setBusy(true); setMsg(null);
    try { await fn(); setMsg({ ok: true, text: ok }); } catch (e) { setMsg({ ok: false, text: e.message }); }
    setBusy(false); setConfirm(false);
  };
  const download = () => run(async () => {
    const url = URL.createObjectURL(await (await call('/api/admin/excel')).blob());
    const a = Object.assign(document.createElement('a'), { href: url, download: 'portfolio.xlsx' });
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  }, 'Classeur téléchargé.');
  const send = (f) => f && run(async () => {
    const body = new FormData();
    body.append('file', f);
    setStatus(await (await call('/api/admin/excel', { method: 'POST', body })).json());
    file.current.value = '';
  }, 'Le site affiche maintenant votre classeur.');
  const reset = () => run(async () => setStatus(await (await call('/api/admin/reset', { method: 'POST' })).json()), 'Contenu d’origine rétabli. L’ancien classeur est gardé dans data/sauvegardes.');

  return (
    <main className="admin">
      <a href="/">← Voir le site</a>
      <h1>Gestion du portfolio</h1>
      {!status && locked && (
        <p role="alert">{locked.message}</p>
      )}
      {status && <>
        <section>
          <h2>Modifier le contenu</h2>
          <p>Sur ce PC, ouvrez <code>{status.file}</code>, modifiez, puis enregistrez : le site se met à jour tout seul.</p>
          <p>Vous pouvez aussi télécharger le classeur, le remplir et le renvoyer ici.</p>
          <div className="row">
            <button className="btn btn-dark" type="button" disabled={busy} onClick={download}>Télécharger l’Excel</button>
            <label className={`btn btn-ghost ${busy ? 'off' : ''}`}>Envoyer l’Excel<input ref={file} className="sr" type="file" accept=".xlsx" disabled={busy} onChange={(e) => send(e.target.files[0])} /></label>
          </div>
        </section>
        <section>
          <h2>Réinitialiser</h2>
          <p>Remet le contenu d’origine du portfolio. Une copie du classeur actuel est gardée.</p>
          {confirm
            ? <div className="row"><button className="btn btn-danger" type="button" disabled={busy} onClick={reset}>Oui, tout remettre à l’origine</button><button className="btn btn-ghost" type="button" onClick={() => setConfirm(false)}>Annuler</button></div>
            : <button className="btn btn-ghost" type="button" onClick={() => setConfirm(true)}>Réinitialiser</button>}
        </section>
        <div role="status">{msg && <p className={msg.ok ? 'ok' : 'bad'}>{msg.text}</p>}</div>
        <section>
          <h2>État</h2>
          {status.error && <p className="bad">Classeur non pris en compte : {status.error} Le site garde le dernier contenu valide.</p>}
          {status.warnings.length > 0 && <ul className="bad">{status.warnings.map((w) => <li key={w}>{w}</li>)}</ul>}
          <p>Dernière mise à jour : {new Date(status.updatedAt).toLocaleString('fr')}</p>
          <p>Cette page change seulement le site de ce PC. Pour le site en ligne, suivez <a href="https://errouhfarid10-dev.github.io/portfolio/admin/" target="_blank" rel="noreferrer">la page de modification en ligne</a>.</p>
        </section>
      </>}
    </main>
  );
}
