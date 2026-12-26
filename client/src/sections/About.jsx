import { useEffect, useRef, useState } from 'react';
import { animate, motion, useInView, useScroll, useTransform } from 'motion/react';
import { useLang } from '../i18n.js';
import { reducedMotion } from '../hooks.js';

function Count({ to }) {
  const { lang } = useLang();
  const ref = useRef(null);
  const seen = useInView(ref, { once: true, amount: 0.6 });
  const [n, setN] = useState(0);
  const current = useRef(0);
  useEffect(() => {
    if (!seen) return undefined;
    if (reducedMotion()) { setN(to); return undefined; }
    const run = animate(current.current, to, { duration: 1.6, ease: [0.16, 1, 0.3, 1], onUpdate: (v) => { current.current = v; setN(v); } });
    return () => run.stop();
  }, [seen, to]);
  const digits = Number.isInteger(to) ? 0 : 1;
  const show = (v) => v.toLocaleString(lang, { minimumFractionDigits: digits, maximumFractionDigits: digits });
  return <span ref={ref} className="num"><span aria-hidden="true">{show(n)}</span><span className="sr">{show(to)}</span></span>;
}

function Word({ progress, range, children }) {
  const opacity = useTransform(progress, range, [0.42, 1]);
  return <motion.span style={{ opacity }}>{children} </motion.span>;
}

export default function About({ profile, numbers }) {
  const { t, l, lang } = useLang();
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.55'] });
  const words = l(profile.about).split(' ');
  return (
    <section id="about" className="about">
      <div className="wrap">
        <h2 className="sr">{t.nav.about}</h2>
        <ul className="numbers">
          {numbers.map((n) => <li key={n.id}><Count to={n.value} /><span>{l(n.label)}</span></li>)}
        </ul>
        {l(profile.citationSource) && <p className="fine">{t.source} {l(profile.citationSource)}</p>}
        <div className="about-grid">
          <p ref={ref} className="about-text" key={lang}>
            {words.map((w, i) => <Word key={i} progress={scrollYProgress} range={[i / words.length, Math.min(1, (i + 6) / words.length)]}>{w}</Word>)}
          </p>
          {l(profile.thesis) && <aside className="thesis"><h3>{t.thesis}</h3><p>{l(profile.thesis)}</p></aside>}
        </div>
      </div>
    </section>
  );
}
