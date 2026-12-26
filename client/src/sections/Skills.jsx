import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import Plant from '../Plant.jsx';
import { useLang } from '../i18n.js';

const SPOTS = { ciel: [318, 46], feuille: [252, 212], tige: [200, 318], racine: [172, 462], sol: [330, 452], donnees: [78, 60] };

function Glyph({ id }) {
  if (id === 'ciel') return <g fill="none" stroke="#e2edd6" strokeWidth="3" strokeLinecap="round"><path d="M296 46h44M302 46v-9M334 46v-9M292 35h20M324 35h20" /><path d="M310 58 250 128M326 58l40 70" strokeWidth="1" strokeDasharray="3 5" /></g>;
  return <g fill="#e2edd6"><rect x="58" y="62" width="8" height="18" rx="2" /><rect x="71" y="50" width="8" height="30" rx="2" /><rect x="84" y="40" width="8" height="40" rx="2" /></g>;
}

export default function Skills({ skills }) {
  const { t, l } = useLang();
  const zones = Object.keys(SPOTS).filter((z) => skills.some((s) => s.zone === z));
  const [picked, setPicked] = useState('feuille');
  const zone = zones.includes(picked) ? picked : zones[0];
  if (!zone) return null;
  const [title, text] = t.zones[zone];
  const spot = SPOTS[zone];
  return (
    <section id="skills" className="skills">
      <div className="wrap skills-grid">
        <div className="atlas">
          <Plant zone={['ciel', 'donnees'].includes(zone) ? undefined : zone}>
            <Glyph id="ciel" /><Glyph id="donnees" />
            {zones.map((z) => <circle key={z} cx={SPOTS[z][0]} cy={SPOTS[z][1]} r="26" fill="transparent" style={{ cursor: 'pointer' }} onClick={() => setPicked(z)} />)}
            {zones.filter((z) => z !== 'ciel' && z !== 'donnees').map((z) => <circle key={z} cx={SPOTS[z][0]} cy={SPOTS[z][1]} r="6" fill="#f3f7ec" stroke="#0c2a1e" strokeWidth="2" pointerEvents="none" />)}
            <motion.circle r="17" fill="none" stroke="#b5de6a" strokeWidth="3" pointerEvents="none" initial={false} animate={{ cx: spot[0], cy: spot[1], r: zone === 'ciel' || zone === 'donnees' ? 36 : 17 }} transition={{ type: 'spring', stiffness: 120, damping: 17 }} />
          </Plant>
        </div>
        <div>
          <h2>{t.skillsTitle}</h2>
          <p className="lead">{t.skillsHint}</p>
          <div className="zone-tabs" role="group" aria-label={t.skillsHint}>
            {zones.map((z) => <button key={z} type="button" aria-pressed={z === zone} onClick={() => setPicked(z)}>{t.zones[z][0]}</button>)}
          </div>
          <div className="zone-panel" aria-live="polite">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={zone} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.22 }}>
                <h3>{title}</h3><p>{text}</p>
                <ul>{skills.filter((s) => s.zone === zone).map((s, i) => (
                  <motion.li key={i} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.05 * i }}>{l(s.name)}</motion.li>
                ))}</ul>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
