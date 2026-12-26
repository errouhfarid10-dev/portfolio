import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useLang } from '../i18n.js';
import { useWidth } from '../hooks.js';

export default function Path({ path, talks, extras }) {
  const { t, l, lang } = useLang();
  const [ref, width] = useWidth(1000);
  const [picked, setPicked] = useState(null);
  const [allTalks, setAllTalks] = useState(false);
  const last = path.length - 1;
  const found = path.findIndex((e) => e.id === picked);
  const index = found < 0 ? last : found;
  const step = path[index];

  const y0 = Math.floor(Math.min(...path.map((e) => e.start)) / 12);
  const y1 = Math.ceil((Math.max(...path.map((e) => e.end)) + 1) / 12);
  const x = (m) => ((m - y0 * 12) / ((y1 - y0) * 12)) * width;
  const every = width / (y1 - y0) < 44 ? 3 : 1;
  const lanes = { study: 64, field: 128 };
  const date = (m) => new Intl.DateTimeFormat(lang, { month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(Math.floor(m / 12), m % 12, 1)));

  return (
    <section id="path" className="path">
      <div className="wrap">
        <h2>{t.pathTitle}</h2>
        {step && <>
          <div className="gantt" ref={ref}>
            <svg width={width} height="190" role="group" aria-label={t.nav.path}>
              {Array.from({ length: y1 - y0 }, (_, i) => y0 + i).map((y, i) => i % every === 0 && (
                <g key={y}><line x1={x(y * 12) + 0.5} x2={x(y * 12) + 0.5} y1="26" y2="160" stroke="#2d5a43" /><text x={x(y * 12)} y="182" className="tick">{y}</text></g>
              ))}
              {['study', 'field'].map((k) => <text key={k} x="0" y={lanes[k] - 18} className="lane">{t[k]}</text>)}
              <motion.rect y="26" height="134" rx="4" fill="#b5de6a" fillOpacity=".13" initial={false} animate={{ x: x(step.start), width: Math.max(4, x(step.end) - x(step.start)) }} transition={{ type: 'spring', stiffness: 110, damping: 19 }} />
              {path.map((e, i) => {
                const w = Math.max(6, x(e.end) - x(e.start) - 2);
                return (
                  <g key={e.id} role="button" tabIndex="0" aria-pressed={i === index} aria-label={`${l(e.title)}, ${date(e.start)}, ${date(e.end)}`} className="bar"
                    onClick={() => setPicked(e.id)} onKeyDown={(ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); setPicked(e.id); } }}>
                    <rect x={x(e.start) + w / 2 - Math.max(w, 24) / 2} y={lanes[e.kind] - 12} width={Math.max(w, 24)} height="38" fill="transparent" />
                    <motion.rect x={x(e.start)} y={lanes[e.kind] - 6} height="20" rx="4" fill={i === index ? '#b5de6a' : '#5fae62'} initial={{ width: 0 }} whileInView={{ width: w }} viewport={{ once: true }} animate={{ width: w }} transition={{ duration: 0.7, delay: i * 0.06 }} />
                  </g>
                );
              })}
            </svg>
          </div>
          <div className="step">
            <div className="step-nav">
              <button type="button" disabled={index === 0} aria-label={t.prev} onClick={() => setPicked(path[index - 1].id)}>←</button>
              <button type="button" disabled={index === last} aria-label={t.next} onClick={() => setPicked(path[index + 1].id)}>→</button>
            </div>
            <div aria-live="polite">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={step.id} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.2 }}>
                  <p className="step-date">{t[step.kind]}, {date(step.start)} – {date(step.end)}{step.kind === 'field' && ` (${t.months(step.end - step.start)})`}</p>
                  <h3>{l(step.title)}</h3>
                  <p className="step-place">{l(step.place)}</p>
                  {l(step.text) && <p>{l(step.text)}</p>}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </>}
        <div className="more-grid">
          {talks.length > 0 && <div>
            <h3 className="sub">{t.talksTitle}</h3>
            <ul className="talks">{(allTalks ? talks : talks.slice(0, 4)).map((k, i) => (
              <li key={i}><span>{k.year}</span><div><strong lang="en">{k.title}</strong><p>{k.event}{k.place && k.place !== 'Online' ? `, ${k.place}` : ''}</p></div></li>
            ))}</ul>
            {talks.length > 4 && <button className="btn btn-line" type="button" aria-expanded={allTalks} onClick={() => setAllTalks(!allTalks)}>{allTalks ? t.showLess : t.showAll(talks.length)}</button>}
          </div>}
          {extras.length > 0 && <div>
            <h3 className="sub">{t.extrasTitle}</h3>
            <dl className="extras">{extras.map((e, i) => <div key={i}><dt>{l(e.title)}</dt><dd>{l(e.text)}</dd></div>)}</dl>
          </div>}
        </div>
      </div>
    </section>
  );
}
