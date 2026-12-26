import { useState } from 'react';
import { motion } from 'motion/react';
import Plant from '../Plant.jsx';
import { useLang } from '../i18n.js';

export default function Research({ axes }) {
  const { t, l, lang } = useLang();
  const [water, setWater] = useState(100);
  const [amended, setAmended] = useState(false);
  const [microbes, setMicrobes] = useState(false);
  const stress = ((100 - water) / 70) * (amended ? 0.72 : 1) * (microbes ? 0.72 : 1);
  const state = t.simStates[stress < 0.12 ? 0 : stress < 0.42 ? 1 : stress < 0.75 ? 2 : 3];
  const pct = lang === 'fr' ? `${water} % ETc` : `${water}% ETc`;
  return (
    <section id="research" className="research">
      <div className="wrap">
        <h2>{t.researchTitle}</h2>
        <div className="research-grid">
          <ul className="axes">
            {axes.map((a, i) => (
              <motion.li key={i} initial={{ opacity: 0, x: -24 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, amount: 0.4 }} transition={{ duration: 0.6 }}>
                <h3>{l(a.title)}</h3><p>{l(a.text)}</p>
              </motion.li>
            ))}
          </ul>
          <div className="sim">
            <h3>{t.simTitle}</h3>
            <Plant droop={stress} amended={amended} microbes={microbes} label={state} />
            <div className="sim-controls">
              <label htmlFor="water"><span>{t.simWater}</span><output htmlFor="water">{pct}</output></label>
              <input id="water" type="range" min="30" max="100" step="5" value={water} aria-valuetext={pct} style={{ '--fill': `${((water - 30) / 70) * 100}%` }} onChange={(e) => setWater(+e.target.value)} />
              <fieldset>
                <legend>{t.simAdd}</legend>
                <label className="switch"><input type="checkbox" role="switch" checked={amended} onChange={(e) => setAmended(e.target.checked)} /><i aria-hidden="true" />{t.simAmend}</label>
                <label className="switch"><input type="checkbox" role="switch" checked={microbes} onChange={(e) => setMicrobes(e.target.checked)} /><i aria-hidden="true" />{t.simMicrobes}</label>
              </fieldset>
              <p className="sim-state" aria-live="polite">{state}</p>
            </div>
            <p className="fine">{t.simNote}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
