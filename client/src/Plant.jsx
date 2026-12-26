import { useEffect, useMemo, useState } from 'react';
import { useSpring } from 'motion/react';

const SOIL = 400;
const LEAVES = [[0.2, 1], [0.27, -1], [0.38, 1], [0.46, -1], [0.56, 1], [0.64, -1], [0.74, 1], [0.81, -1], [0.9, 1], [0.95, -1]];
const mix = (a, b, k) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(',')})`;

function buildRoots() {
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const roots = []; const hairs = []; const tips = [];
  const branch = (x, y, angle, len, width, depth) => {
    const x2 = x + Math.cos(angle) * len;
    const y2 = Math.min(548, y + Math.sin(angle) * len);
    const bend = (rnd() - 0.5) * 16;
    roots.push({ d: `M${x} ${y}Q${(x + x2) / 2 + bend} ${(y + y2) / 2} ${x2} ${y2}`, w: width });
    if (depth === 0) {
      tips.push([x2 + (rnd() - 0.5) * 22, y2 + (rnd() - 0.5) * 16, rnd() * 180]);
      for (let i = 0; i < 3; i++) {
        const a = angle + (rnd() - 0.5) * 2;
        hairs.push(`M${x2} ${y2}q${Math.cos(a) * 14} ${Math.sin(a) * 9} ${Math.cos(a) * 26 + (rnd() - 0.5) * 12} ${Math.sin(a) * 20}`);
      }
      return;
    }
    const kids = depth > 2 ? 3 : 2;
    for (let i = 0; i < kids; i++) branch(x2, y2, angle + (i - (kids - 1) / 2) * 0.72 + (rnd() - 0.5) * 0.35, len * 0.74, width * 0.62, depth - 1);
  };
  [0.55, 1.57, 2.6].forEach((a) => branch(200, SOIL, a, 48, 5, 3));
  return { roots, hairs, tips };
}

/** Plante vivante. droop : 0 = bien arrosée, 1 = flétrie. amended : compost et laitier visibles. microbes : hyphes (AMF) et bactéries (PGPR). */
export default function Plant({ droop = 0, amended = true, microbes = amended, zone, label, children }) {
  const spring = useSpring(droop, { stiffness: 60, damping: 13 });
  const [d, setD] = useState(droop);
  useEffect(() => { spring.set(droop); }, [droop, spring]);
  useEffect(() => spring.on('change', setD), [spring]);
  const { roots, hairs, tips } = useMemo(buildRoots, []);

  const tip = { x: 200 + d * 74, y: 78 + d * 62 };
  const ctrl = { x: 200 - d * 26, y: 210 };
  const at = (k) => ({
    x: (1 - k) ** 2 * 200 + 2 * (1 - k) * k * ctrl.x + k * k * tip.x,
    y: (1 - k) ** 2 * SOIL + 2 * (1 - k) * k * ctrl.y + k * k * tip.y,
  });
  const dry = Math.max(0, Math.min(1, d));
  const dim = (...ids) => ({ opacity: !zone || ids.includes(zone) ? 1 : 0.28, transition: 'opacity .35s' });

  return (
    <svg className="plant" viewBox="0 0 400 560" role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <g style={dim('sol')}>
        <path d={`M0 ${SOIL}q50-9 100-2t100 0 100-2 100 4V544q0 16-16 16H16q-16 0-16-16Z`} fill="#2b5f45" />
        <path d="M0 470q100-14 200 0t200-4v78q0 16-16 16H16q-16 0-16-16Z" fill="#1f4c37" />
        {[[60, 440], [330, 430], [110, 500], [290, 505], [350, 480], [40, 520], [240, 535], [150, 450]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={7 + (i % 3) * 2} ry="4.5" fill="#3f7a5b" />)}
        <g style={{ opacity: amended ? 1 : 0, transition: 'opacity .5s' }}>
          {[[85, 425], [130, 418], [270, 420], [315, 455], [70, 475], [345, 520], [120, 535], [255, 480], [165, 430], [230, 428]].map(([x, y], i) => (
            i % 2 ? <circle key={i} cx={x} cy={y} r="4.5" fill="#b5de6a" /> : <rect key={i} x={x} y={y} width="9" height="8" rx="2" transform={`rotate(${i * 23} ${x} ${y})`} fill="#c9d6ca" />
          ))}
        </g>
      </g>
      <g fill="none" strokeLinecap="round" style={dim('racine')}>
        {roots.map((r, i) => <path key={i} d={r.d} stroke="#dbe8c8" strokeWidth={r.w} />)}
        <g style={{ opacity: microbes ? 1 : 0, transition: 'opacity .6s' }}>
          {hairs.map((h, i) => <path key={i} d={h} stroke="#b5de6a" strokeWidth="1.2" />)}
          {tips.map(([x, y, a], i) => <rect key={i} x={x - 3.5} y={y - 1.7} width="7" height="3.4" rx="1.7" transform={`rotate(${a} ${x} ${y})`} fill="#f3cf62" />)}
        </g>
      </g>
      <path style={dim('tige')} d={`M200 ${SOIL + 2}Q${ctrl.x} ${ctrl.y} ${tip.x} ${tip.y}`} fill="none" stroke={mix([58, 138, 76], [142, 143, 72], dry)} strokeWidth="8" strokeLinecap="round" />
      <g style={dim('feuille')}>
        {LEAVES.map(([k, side], i) => {
          const p = at(k);
          const len = 118 - k * 58;
          const wide = (len * 0.3) * (1 - dry * 0.45);
          const angle = -32 + d * (88 + (i % 3) * 7);
          return (
            <g key={i} transform={`translate(${p.x} ${p.y}) scale(${side} 1) rotate(${angle})`}>
              <path d={`M0 0C${len * 0.22} ${-wide * 1.3} ${len * 0.72} ${-wide} ${len} 0C${len * 0.72} ${wide} ${len * 0.22} ${wide * 1.1} 0 0Z`}
                fill={mix(i % 2 ? [47, 143, 78] : [74, 168, 90], [168, 158, 78], dry * 0.85)} />
              <path d={`M0 0Q${len * 0.5} ${-wide * 0.12} ${len * 0.94} 0M${len * 0.3} -1l${len * 0.14} ${-wide * 0.55}M${len * 0.52} -1l${len * 0.13} ${-wide * 0.48}M${len * 0.36} 1l${len * 0.14} ${wide * 0.5}M${len * 0.58} 1l${len * 0.12} ${wide * 0.4}`}
                fill="none" stroke="#e2f0c8" strokeOpacity=".55" strokeWidth="1.3" strokeLinecap="round" />
            </g>
          );
        })}
      </g>
      {children}
    </svg>
  );
}
