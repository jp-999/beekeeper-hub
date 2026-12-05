'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Bee } from './Icons';

/**
 * Beekeeper's page-transition loader: the screen fades to black and a beekeeper swings a
 * net at a buzzing bee while the next page loads, with a thin honey progress bar on top.
 * Starts on an internal link click and clears once the route changes, after a short
 * minimum so the transition reads. Animations stop for prefers-reduced-motion (globals.css).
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
      <div className="hloader__scene">
        <svg className="hloader__art" viewBox="0 0 240 200" role="img" aria-label="A beekeeper catching a bee">
          {/* suit / shoulders */}
          <path d="M60 120 Q56 154 52 182 L128 182 Q124 154 120 120 Z" fill="#EDE6D6" stroke="#C98A1C" strokeWidth="2" />
          {/* veil */}
          <path d="M58 72 L122 72 L116 122 L64 122 Z" fill="#F3ECD9" stroke="#C98A1C" strokeWidth="2" />
          <g stroke="#C98A1C" strokeWidth="1" opacity="0.3">
            <line x1="72" y1="74" x2="70" y2="120" />
            <line x1="86" y1="74" x2="85" y2="121" />
            <line x1="100" y1="74" x2="100" y2="121" />
            <line x1="114" y1="74" x2="115" y2="121" />
            <line x1="60" y1="90" x2="120" y2="90" />
            <line x1="61" y1="106" x2="119" y2="106" />
          </g>
          <circle cx="85" cy="98" r="3" fill="#C98A1C" opacity="0.55" />
          <circle cx="105" cy="98" r="3" fill="#C98A1C" opacity="0.55" />
          {/* hat */}
          <ellipse cx="90" cy="72" rx="52" ry="12" fill="#F3ECD9" stroke="#C98A1C" strokeWidth="2" />
          <ellipse cx="90" cy="52" rx="30" ry="24" fill="#F3ECD9" stroke="#C98A1C" strokeWidth="2" />
          <path d="M62 62 Q90 72 118 62" stroke="#F59E0B" strokeWidth="5" fill="none" strokeLinecap="round" />
          {/* arm + hand */}
          <path d="M118 130 Q140 122 150 110" stroke="#EDE6D6" strokeWidth="9" fill="none" strokeLinecap="round" />
          <circle cx="150" cy="109" r="6" fill="#EDE6D6" stroke="#C98A1C" strokeWidth="1.5" />
          {/* net (swings) */}
          <g className="hloader__net">
            <line x1="150" y1="108" x2="196" y2="66" stroke="#B45309" strokeWidth="4" strokeLinecap="round" />
            <ellipse cx="202" cy="58" rx="19" ry="23" fill="rgba(245,158,11,0.10)" stroke="#F59E0B" strokeWidth="3" transform="rotate(40 202 58)" />
            <path d="M188 50 Q202 58 214 72 M196 44 Q204 60 210 78" stroke="#F59E0B" strokeWidth="1" opacity="0.4" fill="none" />
          </g>
        </svg>
        <div className="hloader__bee"><Bee id="hloaderbee" /></div>
        <p className="hloader__label">Catching the bees…</p>
      </div>
    </div>
  );
}
