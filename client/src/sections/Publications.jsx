import { useId, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useLang } from '../i18n.js';
import { useWidth } from '../hooks.js';

function YearChart({ items, citations }) {
  const { t } = useLang();
  const [mode, setMode] = useState('cites');
  const [ref, width] = useWidth(480);
  const [hover, setHover] = useState(null);
  const series = useMemo(() => {
    if (mode === 'cites') return citations;
    const by = {};
    items.forEach((p) => { by[p.year] = (by[p.year] || 0) + 1; });
    return Object.entries(by).map(([year, value]) => ({ year: +year, value }));
  }, [mode, items, citations]);
  const h = 250; const base = h - 30;
  const max = Math.max(1, ...series.map((d) => d.value));
  const band = width / Math.max(1, series.length);
  const title = `${mode === 'cites' ? t.chartCites : t.chartPubs} ${t.perYear}`;
  return (
    <figure className="chart" ref={ref}>
      <figcaption>
        <h3>{title}</h3>
        <div className="seg" role="group" aria-label={title}>
          <button type="button" aria-pressed={mode === 'cites'} onClick={() => setMode('cites')}>{t.chartCites}</button>
          <button type="button" aria-pressed={mode === 'pubs'} onClick={() => setMode('pubs')}>{t.chartPubs}</button>
        </div>
      </figcaption>
      <svg width={width} height={h} role="img" aria-label={`${title}: ${series.map((d) => `${d.year}, ${d.value}`).join('; ')}`}>
        <line x1="0" x2={width} y1={base + 0.5} y2={base + 0.5} stroke="#c3d5bd" />
        {series.map((d, i) => {
          const bh = (d.value / max) * (base - 34);
          const cx = band * (i + 0.5);
          return (
            <g key={d.year} onPointerEnter={() => setHover(d.year)} onPointerLeave={() => setHover(null)} opacity={hover && hover !== d.year ? 0.45 : 1} style={{ transition: 'opacity .2s' }}>
              <rect x={cx - band / 2} y="0" width={band} height={h} fill="transparent" />
              <motion.path initial={{ scaleY: 0 }} whileInView={{ scaleY: 1 }} viewport={{ once: true }} transition={{ type: 'spring', stiffness: 70, damping: 14, delay: i * 0.08 }} style={{ originY: 1 }}
                key={`${mode}${d.year}`} d={bh > 4 ? `M${cx - 12} ${base}V${base - bh + 4}q0-4 4-4h16q4 0 4 4V${base}Z` : `M${cx - 12} ${base}v${-bh}h24v${bh}Z`} fill="#2f8f4e" />
              <text x={cx} y={base - bh - 10} textAnchor="middle" className="val">{d.value}</text>
              <text x={cx} y={h - 8} textAnchor="middle" className="tick">{d.year}</text>
            </g>
          );
        })}
      </svg>
    </figure>
  );
}

function RootMap({ items, tags, tag, setTag }) {
  const { t, l, lang } = useLang();
  const [ref, width] = useWidth(900);
  const [hoverTag, setHoverTag] = useState(null);
  const [paper, setPaper] = useState(null);
  const crops = [...new Set(items.flatMap((p) => p.crops))];
  const themes = [...new Set(items.flatMap((p) => p.themes))];
  const small = width < 560;
  const gap = small ? 25 : 30;
  const h = items.length * gap + 40;
  const left = small ? 78 : 150; const right = small ? 112 : 190;
  const mid = left + (width - left - right) / 2;
  const py = (i) => 34 + i * gap;
  const ty = (list, i) => 24 + (h - 24) * ((i + 0.5) / list.length);
  const active = hoverTag || tag;
  const on = (p, name) => (paper ? paper === p.id : active ? name === active : false);
  const muted = Boolean(paper || active);
  const link = (x1, y1, x2, y2) => `M${x1} ${y1}C${(x1 + x2) / 2} ${y1} ${(x1 + x2) / 2} ${y2} ${x2} ${y2}`;
  const shown = items.find((p) => p.id === paper);
  const name = (x) => l(tags[x]) || x;
  const tagButton = (x, i, list, side) => (
    <button key={x} type="button" className={`map-tag ${side}`} aria-pressed={tag === x} style={{ top: ty(list, i), width: side === 'l' ? left : right }}
      onPointerEnter={(e) => e.pointerType === 'mouse' && setHoverTag(x)} onPointerLeave={() => setHoverTag(null)} onClick={() => setTag(tag === x ? null : x)}>{name(x)}</button>
  );
  return (
    <div className="map">
      <h3>{t.mapTitle}</h3>
      <p>{t.mapHint}</p>
      <div className="map-area" ref={ref} style={{ height: h }}>
        <svg width={width} height={h} role="img" aria-label={t.mapAlt}>
          <text x="0" y="12" className="tick">{t.crops}</text>
          <text x={width} y="12" textAnchor="end" className="tick">{t.themes}</text>
          {items.flatMap((p, i) => [
            ...p.crops.map((c) => ({ k: `${p.id}c${c}`, d: link(left, ty(crops, crops.indexOf(c)), mid, py(i)), hot: on(p, c) })),
            ...p.themes.map((c) => ({ k: `${p.id}t${c}`, d: link(mid, py(i), width - right, ty(themes, themes.indexOf(c))), hot: on(p, c) })),
          ]).sort((a, b) => a.hot - b.hot).map((x) => (
            <motion.path key={x.k} d={x.d} fill="none" stroke={x.hot ? '#2f8f4e' : '#7fb489'} strokeWidth={x.hot ? 2.5 : 1.3} strokeOpacity={x.hot ? 1 : muted ? 0.18 : 0.6}
              initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true, amount: 0 }} transition={{ duration: 1.3, ease: 'easeInOut' }} />
          ))}
          {items.map((p, i) => {
            const hot = paper === p.id || (active && !paper && (p.crops.includes(active) || p.themes.includes(active)));
            return (
              <g key={p.id} onPointerEnter={() => setPaper(p.id)} onPointerLeave={(e) => e.pointerType === 'mouse' && setPaper(null)}>
                <circle cx={mid} cy={py(i)} r="14" fill="transparent" />
                <circle cx={mid} cy={py(i)} r={4.5 + Math.sqrt(p.citations) * 1.1} fill={hot || !muted ? '#14402d' : '#9bb8a0'} stroke="#e6f0db" strokeWidth="2" style={{ transition: 'fill .2s' }} />
                {(i === 0 || items[i - 1].year !== p.year) && <text x={mid + (small ? 14 : 20)} y={py(i) - (small ? 7 : 5)} className="tick year">{p.year}</text>}
              </g>
            );
          })}
        </svg>
        {crops.map((x, i) => tagButton(x, i, crops, 'l'))}
        {themes.map((x, i) => tagButton(x, i, themes, 'r'))}
      </div>
      <p className="map-caption">{shown ? <><strong lang="en">{shown.title}</strong> {shown.year}, {shown.citations.toLocaleString(lang)} {t.cites(shown.citations).replace(/^\d+ /, '')}</> : ' '}</p>
    </div>
  );
}

const fold = (s) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

export default function Publications({ items, citations, tags }) {
  const { t, l } = useLang();
  const id = useId();
  const [tag, setTag] = useState(null);
  const [query, setQuery] = useState('');
  const [type, setType] = useState('all');
  const [sort, setSort] = useState('recent');
  const [all, setAll] = useState(false);
  const types = ['article', 'chapter', 'proceedings'].filter((x) => items.some((p) => p.type === x));

  const found = useMemo(() => {
    const q = fold(query).split(/\s+/).filter(Boolean);
    const list = items.filter((p) => (type === 'all' || p.type === type)
      && (!tag || p.crops.includes(tag) || p.themes.includes(tag))
      && q.every((w) => fold(`${p.title} ${p.authors} ${p.venue} ${p.year} ${[...p.crops, ...p.themes].map((x) => `${x} ${tags[x]?.fr ?? ''}`).join(' ')}`).includes(w)));
    return sort === 'cited' ? [...list].sort((a, b) => b.citations - a.citations) : list;
  }, [items, tags, query, type, tag, sort]);
  const filtered = Boolean(tag || query || type !== 'all');
  const visible = all ? found : found.slice(0, 5);
  const clear = () => { setTag(null); setQuery(''); setType('all'); };

  return (
    <section id="publications" className="publications">
      <div className="wrap">
        <div className="pub-top">
          <div><h2>{t.pubTitle}</h2><p className="lead">{t.pubLead(items.length)}</p></div>
          <YearChart items={items} citations={citations} />
        </div>
        <RootMap items={items} tags={tags} tag={tag} setTag={setTag} />
        <div className="filters">
          <input type="search" value={query} placeholder={t.search} aria-label={t.search} onChange={(e) => setQuery(e.target.value)} />
          <select value={type} aria-label={t.all} onChange={(e) => setType(e.target.value)}><option value="all">{t.all}</option>{types.map((x) => <option key={x} value={x}>{t.types[x]}</option>)}</select>
          <select value={sort} aria-label={t.sort} onChange={(e) => setSort(e.target.value)}><option value="recent">{t.recent}</option><option value="cited">{t.cited}</option></select>
        </div>
        <div className="filter-state">
          <p role="status">{t.results(found.length)}{tag && <> · <strong>{l(tags[tag]) || tag}</strong></>}</p>
          {filtered && <button type="button" className="link" onClick={clear}>{t.clear}</button>}
        </div>
        <ul className="pubs" id={id}>
          <AnimatePresence initial={false} mode="popLayout">
            {visible.map((p) => (
              <motion.li key={p.id} layout initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }}>
                <span className="pub-year">{p.year}</span>
                <div>
                  <h3 lang="en">{p.url ? <a href={p.url} target="_blank" rel="noreferrer">{p.title}</a> : p.title}</h3>
                  <p className="pub-authors">{p.authors.split(/(Errouh F\.)/).map((s, i) => (i % 2 ? <strong key={i}>{s}</strong> : s))}</p>
                  <p className="pub-meta"><em>{p.venue}</em><span>{t.types[p.type]}</span>{p.quartile && <span className="q">{p.quartile}</span>}{p.citations > 0 && <span>{t.cites(p.citations)}</span>}</p>
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
        {!found.length && <p className="empty">{t.none}</p>}
        {found.length > 5 && <button type="button" className="btn btn-dark" aria-expanded={all} aria-controls={id} onClick={() => setAll(!all)}>{all ? t.showLess : t.showAll(found.length)}</button>}
      </div>
    </section>
  );
}
