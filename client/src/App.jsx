import { useCallback, useEffect, useMemo, useState } from 'react';
import { flushSync } from 'react-dom';
import { MotionConfig, motion, useScroll, useSpring, useTransform } from 'motion/react';
import Lenis from 'lenis';
import { asset, CONTENT_URL, EMBEDDED, REPO } from './site.js';
import { LangContext, dict, typo } from './i18n.js';
import { reducedMotion } from './hooks.js';
import Hero from './sections/Hero.jsx';
import About from './sections/About.jsx';
import Research from './sections/Research.jsx';
import Impact from './sections/Impact.jsx';
import Skills from './sections/Skills.jsx';
import Publications from './sections/Publications.jsx';
import Path from './sections/Path.jsx';
import Contact from './sections/Contact.jsx';

const SECTIONS = ['about', 'research', 'impact', 'skills', 'publications', 'path', 'contact'];

function firstLang() {
  const asked = new URLSearchParams(window.location.search).get('lang');
  if (asked in dict) return asked;
  try { const saved = localStorage.getItem('lang'); if (saved in dict) return saved; } catch { /* stockage bloqué */ }
  return 'en';
}

// La langue change sous une vague qui part du bouton cliqué.
function switchWithWave(event, update) {
  if (!document.startViewTransition || reducedMotion()) return update();
  const box = event.currentTarget.getBoundingClientRect();
  const x = box.left + box.width / 2;
  const y = box.top + box.height / 2;
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  document.startViewTransition(() => flushSync(update)).ready.then(() => {
    document.documentElement.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
      { duration: 700, easing: 'cubic-bezier(.65,0,.2,1)', pseudoElement: '::view-transition-new(root)' },
    );
  }).catch(() => {});
}

function Header({ name, lang, setLang, t }) {
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const on = () => setSolid(window.scrollY > window.innerHeight * 0.82);
    on();
    addEventListener('scroll', on, { passive: true });
    return () => removeEventListener('scroll', on);
  }, []);
  useEffect(() => {
    if (!open) return undefined;
    const on = (e) => e.key === 'Escape' && setOpen(false);
    addEventListener('keydown', on);
    return () => removeEventListener('keydown', on);
  }, [open]);
  return (
    <header className={`header ${solid || open ? 'is-solid' : ''}`}>
      <a className="brand" href="#top" onClick={() => setOpen(false)}>
        <img className="mark" src={asset('/logo-small.webp')} alt="" width="50" height="50" /> {name}
      </a>
      <nav id="nav" className={open ? 'is-open' : ''} aria-label={t.menu}>
        {SECTIONS.map((id) => <a key={id} href={`#${id}`} onClick={() => setOpen(false)}>{t.nav[id]}</a>)}
      </nav>
      <div className="lang" role="group" aria-label="Language / Langue">
        {['en', 'fr'].map((code) => (
          <button key={code} type="button" lang={code} aria-pressed={lang === code} aria-label={code === 'en' ? 'English' : 'Français'}
            onClick={(e) => lang !== code && switchWithWave(e, () => setLang(code))}>{code.toUpperCase()}</button>
        ))}
      </div>
      <button className="menu-btn" type="button" aria-expanded={open} aria-controls="nav" onClick={() => setOpen(!open)}>{open ? t.close : t.menu}</button>
    </header>
  );
}

// Une tige descend le long de la page et ouvre une feuille à chaque section.
function Leaf({ progress, at, side }) {
  const scale = useTransform(progress, [at - 0.05, at], [0, 1]);
  return (
    <g transform={`translate(20 ${at * 600}) scale(${side} 1)`}>
      <motion.path style={{ scale, originX: 0, originY: 0.5 }} d="M0 0C6-11 16-12 19-5 15 4 7 5 0 0Z" fill="#5fae62" />
    </g>
  );
}
function Stem() {
  const { scrollYProgress } = useScroll();
  const grow = useSpring(scrollYProgress, { stiffness: 90, damping: 24 });
  return (
    <svg className="stem" viewBox="0 0 40 600" aria-hidden="true">
      <motion.path d="M20 0C26 100 14 200 20 300S14 500 20 600" fill="none" stroke="#5fae62" strokeWidth="2.5" style={{ pathLength: grow }} />
      {SECTIONS.map((id, i) => <Leaf key={id} progress={grow} at={(i + 1) / (SECTIONS.length + 0.4)} side={i % 2 ? -1 : 1} />)}
    </svg>
  );
}

export default function App() {
  const [data, setData] = useState(EMBEDDED);
  const [failed, setFailed] = useState(false);
  const [lang, setLang] = useState(firstLang);
  const t = dict[lang];

  const load = useCallback(() => fetch(CONTENT_URL, { cache: 'no-cache' })
    .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(({ content }) => { setData(content); setFailed(false); })
    .catch(() => setFailed(true)), []);

  useEffect(() => {
    if (!EMBEDDED) load();
    if (REPO) return undefined;
    const live = new EventSource('/api/live');
    live.onmessage = load;
    return () => live.close();
  }, [load]);

  useEffect(() => {
    document.documentElement.lang = lang;
    try { localStorage.setItem('lang', lang); } catch { /* stockage bloqué */ }
    if (data) document.title = `${data.profile.title[lang]} ${data.profile.name}, ${data.profile.job[lang].toLowerCase()}`;
  }, [lang, data]);

  useEffect(() => {
    if (reducedMotion()) return undefined;
    const lenis = new Lenis({ autoRaf: true, anchors: { offset: -64 }, lerp: 0.12 });
    return () => lenis.destroy();
  }, []);

  // Une adresse du type /#publications s'ouvre au bon endroit une fois le contenu chargé.
  const ready = Boolean(data);
  useEffect(() => {
    const target = ready && location.hash.length > 1 && document.getElementById(location.hash.slice(1));
    if (!target) return undefined;
    // La page s'allonge encore un peu (polices, graphes) : on suit la section jusqu'au premier geste du visiteur.
    const follow = new ResizeObserver(() => target.scrollIntoView());
    follow.observe(document.body);
    const stop = () => follow.disconnect();
    const gestures = ['wheel', 'touchstart', 'pointerdown', 'keydown'];
    gestures.forEach((g) => addEventListener(g, stop, { once: true, passive: true }));
    const end = setTimeout(stop, 3000);
    return () => { stop(); clearTimeout(end); gestures.forEach((g) => removeEventListener(g, stop)); };
  }, [ready]);

  const ctx = useMemo(() => ({ lang, t, l: (x) => (lang === 'fr' ? typo(x?.fr ?? '') : x?.en ?? '') }), [lang, t]);

  if (!data) {
    return (
      <div className="splash" role="status">
        <img src={asset('/logo.webp')} alt="" width="120" height="120" className={failed ? 'mark' : 'mark pulse'} />
        <p>{failed ? t.failed : t.loading}</p>
        {failed && <button className="btn" type="button" onClick={load}>{t.reload}</button>}
      </div>
    );
  }
  return (
    <LangContext.Provider value={ctx}>
      <MotionConfig reducedMotion="user">
        <a className="skip" href="#about">{t.skip}</a>
        <Header name={data.profile.name} lang={lang} setLang={setLang} t={t} />
        <Stem />
        <main id="top">
          <Hero profile={data.profile} />
          <About profile={data.profile} numbers={data.numbers} />
          <Research axes={data.axes} />
          {data.impact.length + data.partners.length > 0 && <Impact stages={data.impact} partners={data.partners} />}
          <Skills skills={data.skills} />
          <Publications items={data.publications} citations={data.citations} tags={data.tags} />
          <Path path={data.path} talks={data.talks} extras={data.extras} />
          <Contact profile={data.profile} />
        </main>
      </MotionConfig>
    </LangContext.Provider>
  );
}
