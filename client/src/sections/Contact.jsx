import { useRef, useState } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'motion/react';
import { useLang } from '../i18n.js';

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
const LABEL = { orcid: 'ORCID', researchgate: 'ResearchGate', openalex: 'OpenAlex', linkedin: 'LinkedIn' };

export default function Contact({ profile }) {
  const { t, l } = useLang();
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
        <ul className="links">
          {profile.links.map((x) => <li key={x.id}><a href={x.url} target="_blank" rel="noreferrer">{LABEL[x.id]}</a></li>)}
          {profile.phone && <li><a href={`tel:${profile.phone.replace(/[^\d+]/g, '')}`}>{profile.phone}</a></li>}
        </ul>
        <footer>{profile.name}, {l(profile.city)}</footer>
      </div>
    </section>
  );
}
