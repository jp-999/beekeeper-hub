'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';

/**
 * Beekeeper's page-transition loader: a honey progress bar across the top plus a trio of
 * honeycomb cells (one per agent: Gemini, Muse, Dots) that pulse while the next page loads.
 * It starts on an internal link click and clears once the route changes, after a short
 * minimum so the transition reads. Animations are disabled for prefers-reduced-motion
 * (see .hloader in globals.css). Distinct from the Beehive hub's single-bee bar.
 */
export default function HoneyLoader() {
  const pathname = usePathname();
  const [loading, setLoading] = useState(false);
  const startRef = useRef(0);

  // Start on internal link clicks.
  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const anchor = (e.target as HTMLElement | null)?.closest?.('a');
      if (!anchor) return;
      const target = anchor.getAttribute('target');
      if (target && target !== '_self') return;
      const href = anchor.getAttribute('href') || '';
      if (!href || href.startsWith('#') || href.startsWith('http://') || href.startsWith('https://') || href.startsWith('mailto:') || href.startsWith('tel:')) return;
      startRef.current = Date.now();
      setLoading(true);
    }
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, []);

  // Clear once the route has changed, after a short minimum so the transition reads.
  const MIN_VISIBLE_MS = 1200;
  useEffect(() => {
    if (!loading) return;
    const elapsed = Date.now() - startRef.current;
    const id = setTimeout(() => setLoading(false), Math.max(0, MIN_VISIBLE_MS - elapsed));
    return () => clearTimeout(id);
  }, [loading, pathname]);

  // Safety: never stick for more than 4s.
  useEffect(() => {
    if (!loading) return;
    const id = setTimeout(() => setLoading(false), 4000);
    return () => clearTimeout(id);
  }, [loading]);

  if (!loading) return null;

  return (
    <div className="hloader" role="status" aria-live="polite" aria-label="Loading">
      <div className="hloader__bar"><span /></div>
      <div className="hloader__comb" aria-hidden="true">
        <i className="hloader__cell g" />
        <i className="hloader__cell m" />
        <i className="hloader__cell d" />
      </div>
    </div>
  );
}
