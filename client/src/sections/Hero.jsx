import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import Veins from '../Veins.jsx';
import { useLang } from '../i18n.js';
import { asset } from '../site.js';

export default function Hero({ profile }) {
  const { t, l } = useLang();
  const leaf = useRef(null);
  const section = useRef(null);
  const { scrollYProgress } = useScroll({ target: section, offset: ['start start', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], [0, 90]);
  const rise = (delay) => ({ initial: { opacity: 0, y: 26 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.8, delay, ease: [0.2, 0.7, 0.2, 1] } });
  return (
    <section className="hero" ref={section}>
      <Veins sourceRef={leaf} />
      <div className="wrap hero-grid">
        <div className="hero-text">
          <motion.h1 {...rise(0.05)}>{l(profile.title)} {profile.name}</motion.h1>
          <motion.p className="hero-job" {...rise(0.15)}>{l(profile.job)}</motion.p>
          {l(profile.post) && <motion.p className="hero-post" {...rise(0.2)}>{l(profile.post)}</motion.p>}
          <motion.p className="hero-hook" {...rise(0.25)}>{l(profile.hook)}</motion.p>
          <motion.p className="hero-intro" {...rise(0.35)}>{l(profile.intro)}</motion.p>
          <motion.div className="actions" {...rise(0.45)}>
            <a className="btn btn-sprout" href="#publications">{t.heroCta}</a>
            <a className="btn btn-line" href="#contact">{t.heroContact}</a>
          </motion.div>
        </div>
        <motion.div className="portrait-wrap" style={{ y }}>
          <motion.div ref={leaf} className="portrait" initial={{ scale: 0.7, rotate: -14, opacity: 0 }} animate={{ scale: 1, rotate: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 60, damping: 13, delay: 0.1 }}>
            <img src={asset(profile.photo)} alt={`${t.portrait} ${profile.name}`} width="600" height="600" />
          </motion.div>
          <p className="hero-hint">{t.heroHint}</p>
        </motion.div>
      </div>
    </section>
  );
}
