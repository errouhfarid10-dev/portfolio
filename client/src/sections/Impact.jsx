import { useRef } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'motion/react';
import { useLang } from '../i18n.js';
import { asset } from '../site.js';

function Stage({ stage, at, grow }) {
  const { l } = useLang();
  const scale = useTransform(grow, [at - 0.04, at + 0.12], [0, 1]);
  return (
    <li>
      <svg viewBox="0 0 44 44" aria-hidden="true">
        <motion.path style={{ scale, originX: 0.5, originY: 1 }} d="M22 42C4 34 4 14 22 2 40 14 40 34 22 42Z" fill="#2f8f4e" />
        <motion.path style={{ pathLength: scale }} d="M22 42V12" fill="none" stroke="#e6f0db" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
      <h3>{l(stage.title)}</h3>
      <p>{l(stage.text)}</p>
    </li>
  );
}

// Une tige pousse d'une étape à l'autre, du laboratoire jusqu'à l'agriculteur.
export default function Impact({ stages, partners }) {
  const { t, l } = useLang();
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.8', 'end 0.6'] });
  const grow = useSpring(scrollYProgress, { stiffness: 80, damping: 24 });
  return (
    <section id="impact" className="impact">
      <div className="wrap">
        {stages.length > 0 && <>
          <h2>{t.impactTitle}</h2>
          <p className="lead">{t.impactLead}</p>
          <div className="stages" ref={ref}>
            <motion.i aria-hidden="true" style={{ '--grow': grow }} />
            <ol style={{ '--n': stages.length }}>{stages.map((s, i) => <Stage key={i} stage={s} at={i / stages.length} grow={grow} />)}</ol>
          </div>
        </>}
        {partners.length > 0 && <div className="partners">
          <h3 className="sub">{t.partnersTitle}</h3>
          <ul>
            {partners.map((p, i) => {
              const face = p.logo ? <img src={asset(p.logo)} alt="" loading="lazy" /> : null;
              return (
                <motion.li key={i} className={p.dark ? 'dark' : ''} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.3 }} transition={{ duration: 0.5, delay: i * 0.07 }}>
                  {p.url ? <a href={p.url} target="_blank" rel="noreferrer"><i>{face}</i>{l(p.name)}</a> : <div><i>{face}</i>{l(p.name)}</div>}
                </motion.li>
              );
            })}
          </ul>
        </div>}
      </div>
    </section>
  );
}
