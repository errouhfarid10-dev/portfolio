import { useEffect, useRef } from 'react';
import { reducedMotion } from './hooks.js';

// Nervation d'une feuille : colonisation d'espace. Des points d'auxine attirent les nervures,
// qui poussent vers eux et les consomment. Le pointeur en dépose de nouveaux.
const REACH = 90;
const EAT = 11;
const STEP = 5;
const MAX_NODES = 7000;

export default function Veins({ sourceRef }) {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const host = canvas.parentElement;
    const ctx = canvas.getContext('2d');
    const still = reducedMotion();
    let nodes = []; let grid = new Map(); let auxin = []; let frame = 0; let visible = true; let w = 0; let h = 0;

    const cellKey = (cx, cy) => (cx + 500) * 4096 + cy + 500;
    const key = (x, y) => cellKey(Math.floor(x / REACH), Math.floor(y / REACH));
    const add = (x, y, depth, live) => {
      const n = { x, y, depth, live, dx: 0, dy: 0, pull: 0 };
      nodes.push(n);
      const k = key(x, y);
      if (grid.has(k)) grid.get(k).push(n); else grid.set(k, [n]);
      return n;
    };
    const nearest = (a) => {
      let best = null; let bd = REACH * REACH;
      const cx = Math.floor(a.x / REACH); const cy = Math.floor(a.y / REACH);
      for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
        const cell = grid.get(cellKey(cx + i, cy + j));
        if (cell) for (const n of cell) {
          const d = (n.x - a.x) ** 2 + (n.y - a.y) ** 2;
          if (d < bd) { bd = d; best = n; }
        }
      }
      return best && { n: best, d: Math.sqrt(bd) };
    };

    const grow = () => {
      const pulled = new Set();
      auxin = auxin.filter((a) => {
        const hit = nearest(a);
        if (!hit) return true;
        if (hit.d < EAT) return false;
        hit.n.dx += (a.x - hit.n.x) / hit.d;
        hit.n.dy += (a.y - hit.n.y) / hit.d;
        hit.n.live = hit.n.live || a.live;
        pulled.add(hit.n);
        return true;
      });
      for (const n of pulled) {
        const len = Math.hypot(n.dx, n.dy);
        const { dx, dy } = n;
        n.dx = 0; n.dy = 0;
        // Un nœud tiré entre deux points opposés cesse de pousser au lieu d'osciller.
        if (len < 0.05 || ++n.pull > 6 || nodes.length > MAX_NODES) continue;
        const c = add(n.x + (dx / len) * STEP, n.y + (dy / len) * STEP, n.depth + 1, n.live);
        ctx.beginPath();
        ctx.moveTo(n.x, n.y);
        ctx.lineTo(c.x, c.y);
        ctx.lineWidth = Math.max(0.7, 3 - c.depth * 0.026);
        ctx.strokeStyle = c.live ? 'rgba(181,222,106,.85)' : `rgba(111,184,120,${Math.max(0.28, 0.8 - c.depth * 0.005)})`;
        ctx.stroke();
      }
      return pulled.size;
    };

    const loop = () => {
      frame = 0;
      if (!visible) return;
      if (grow() && nodes.length <= MAX_NODES) frame = requestAnimationFrame(loop);
    };
    const wake = () => { if (!frame && visible) frame = requestAnimationFrame(loop); };

    const start = () => {
      const box = host.getBoundingClientRect();
      if (Math.round(box.width) === w && Math.abs(box.height - h) < 90) return; // la barre d'adresse mobile change la hauteur
      w = Math.round(box.width); h = box.height;
      const dpr = Math.min(devicePixelRatio || 1, 1.5);
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.lineCap = 'round';
      nodes = []; grid = new Map(); auxin = [];
      const s = sourceRef.current?.getBoundingClientRect();
      const cx = s ? s.left - box.left + s.width / 2 : w * 0.7;
      const cy = s ? s.top - box.top + s.height / 2 : h * 0.5;
      const rx = s ? s.width * 0.42 : 100;
      const ry = s ? s.height * 0.42 : 100;
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        add(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, 0, false);
      }
      const count = Math.min(850, Math.round((w * h) / 1500));
      for (let i = 0; i < count; i++) auxin.push({ x: Math.random() * w, y: Math.random() * h, live: false });
      cancelAnimationFrame(frame); frame = 0;
      if (still) { for (let i = 0; i < 400 && grow(); i++); } else wake();
    };

    let last = 0;
    const move = (e) => {
      if (still || e.timeStamp - last < 40 || nodes.length > MAX_NODES) return;
      last = e.timeStamp;
      const box = canvas.getBoundingClientRect();
      for (let i = 0; i < 3; i++) auxin.push({ x: e.clientX - box.left + (Math.random() - 0.5) * 80, y: e.clientY - box.top + (Math.random() - 0.5) * 80, live: true });
      wake();
    };

    start();
    const ro = new ResizeObserver(start);
    ro.observe(host);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) wake(); });
    io.observe(canvas);
    host.addEventListener('pointermove', move);
    return () => { cancelAnimationFrame(frame); ro.disconnect(); io.disconnect(); host.removeEventListener('pointermove', move); };
  }, [sourceRef]);

  return <canvas ref={ref} className="veins" aria-hidden="true" />;
}
