import { useRef, useState } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'motion/react';
import { useLang } from '../i18n.js';
import { asset, PUBLIC_URL } from '../site.js';

// Chaque racine est une courbe [départ, contrôle 1, contrôle 2, arrivée] ; les radicelles partent d'un point de leur mère.
const point = (c, k) => [0, 1].map((a) => (1 - k) ** 3 * c[0][a] + 3 * (1 - k) ** 2 * k * c[1][a] + 3 * (1 - k) * k * k * c[2][a] + k ** 3 * c[3][a]);
const ROOTS = (() => {
  const all = [];
  const add = (c, w) => { all.push([`M${c[0]}C${c[1]} ${c[2]} ${c[3]}`, w]); return c; };
  const child = (parent, k, [a, b, end], w) => add([point(parent, k), a, b, end], w);
  const tap = add([[600, 0], [600, 30], [606, 60], [598, 96]], 7);
  for (const s of [-1, 1]) {
    const m = (x, y) => [600 + s * x, y];
    const main = child(tap, 1, [m(90, 90), m(270, 70), m(400, 210)], 4);
    const deep = child(main, 1, [m(450, 270), m(430, 350), m(480, 500)], 3);
    const far = child(main, 0.62, [m(330, 100), m(480, 90), m(590, 210)], 2.6);
    child(main, 0.86, [m(330, 230), m(370, 300), m(340, 420)], 2.2);
    child(deep, 0.45, [m(510, 340), m(540, 380), m(570, 490)], 1.8);
    child(far, 0.55, [m(490, 180), m(520, 220), m(515, 300)], 1.6);
  }
  return all;
})();
// Icône WhatsApp : Simple Icons (CC0).
const WHATSAPP = 'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z';
const LABEL = { orcid: 'ORCID', researchgate: 'ResearchGate', scopus: 'Scopus', openalex: 'OpenAlex', linkedin: 'LinkedIn' };

// Le message et le lien suivent la langue affichée.
function Share({ message }) {
  const { t, l, lang } = useLang();
  const [note, setNote] = useState('');
  const link = `${PUBLIC_URL}?lang=${lang}`;
  const text = `${l(message)}\n${link}`;
  const open = { className: 'btn btn-line', target: '_blank', rel: 'noreferrer' };
  const copy = () => navigator.clipboard.writeText(text).then(() => setNote(t.shareCopied), () => setNote(t.shareFail));
  return (
    <div className="share">
      <h3>{t.shareTitle}</h3>
      <p>{l(message)}<br /><a href={link}>{link.replace('https://', '')}</a></p>
      <div className="actions">
        <a {...open} href={`https://www.linkedin.com/feed/?shareActive=true&text=${encodeURIComponent(text)}`}>LinkedIn</a>
        <a {...open} href={`https://wa.me/?text=${encodeURIComponent(text)}`}>WhatsApp</a>
        <button type="button" className="btn btn-line" onClick={copy}>{t.shareCopy}</button>
      </div>
      <p role="status">{note}</p>
    </div>
  );
}

export default function Contact({ profile }) {
  const { t, l, lang } = useLang();
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.9', 'end end'] });
  const raw = useTransform(scrollYProgress, [0, 0.9], [0, 1]);
  const grow = useSpring(raw, { stiffness: 70, damping: 22 });
  const [msg, setMsg] = useState('');
  const copy = () => navigator.clipboard.writeText(profile.email).then(() => setMsg(t.copied), () => setMsg(t.copyFail));
  return (
    <section id="contact" className="contact" ref={ref}>
      <svg className="roots" viewBox="0 0 1200 520" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
        {ROOTS.map(([d, w], i) => <motion.path key={i} d={d} fill="none" stroke="#5fae62" strokeOpacity=".55" strokeWidth={w} style={{ pathLength: grow }} />)}
      </svg>
      <div className="wrap">
        <h2>{t.contactTitle}</h2>
        <p className="lead">{t.contactText}</p>
        {profile.email && <>
          <a className="mail" href={`mailto:${profile.email}`}>{profile.email}</a>
          <p className="copy"><button type="button" className="link" onClick={copy}>{t.copy}</button> <span role="status">{msg}</span></p>
        </>}
        {profile.whatsapp && <a className="btn btn-whatsapp" href={`https://wa.me/${profile.whatsapp}`} target="_blank" rel="noreferrer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d={WHATSAPP} fill="currentColor" /></svg>{t.whatsapp}</a>}
        <ul className="links">
          {profile.links.map((x) => <li key={x.id}><a href={x.url} target="_blank" rel="noreferrer">{LABEL[x.id]}</a></li>)}
          {profile.phone && <li><a href={`tel:${profile.phone.replace(/[^\d+]/g, '')}`}>{profile.phone}</a></li>}
        </ul>
        {l(profile.share) && <Share key={lang} message={profile.share} />}
        <footer><img className="mark" src={asset('/logo.webp')} alt="" width="84" height="84" loading="lazy" />{profile.name}, {l(profile.city)}</footer>
      </div>
    </section>
  );
}
