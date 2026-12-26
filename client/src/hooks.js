import { useLayoutEffect, useRef, useState } from 'react';

export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function useWidth(initial = 800) {
  const ref = useRef(null);
  const [width, setWidth] = useState(initial);
  // Mesurer avant le premier affichage évite un graphe trop large pendant un instant.
  useLayoutEffect(() => {
    setWidth(Math.round(ref.current.clientWidth));
    const ro = new ResizeObserver(([e]) => setWidth(Math.round(e.contentRect.width)));
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);
  return [ref, width];
}
