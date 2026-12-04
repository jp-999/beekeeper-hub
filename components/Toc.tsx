'use client';

import { useEffect, useState } from 'react';

export interface TocEntry { id: string; text: string; depth: 2 | 3 }

/** "Page contents": a sticky list on the left, with the part you are reading highlighted. */
export default function Toc({ items, label }: { items: TocEntry[]; label: string }) {
  const [on, setOn] = useState(0);

  useEffect(() => {
    let queued = false;
    const spy = () => {
      queued = false;
      let idx = 0;
      items.forEach((it, i) => {
        const h = document.getElementById(it.id);
        if (h && !h.closest('[hidden]') && h.getBoundingClientRect().top < 120) idx = i;
      });
      setOn(idx);
    };
    const onScroll = () => { if (!queued) { queued = true; requestAnimationFrame(spy); } };
    window.addEventListener('scroll', onScroll, { passive: true });
    spy();
    return () => window.removeEventListener('scroll', onScroll);
  }, [items]);

  return (
    <nav className="toc" aria-label={label}>
      <p className="toc-t">{label}</p>
      <ul className="toc-list">
        {items.map((it, i) => (
          <li key={it.id}>
            <a href={`#${it.id}`} className={(it.depth === 3 ? 'd3' : 'd2') + (i === on ? ' on' : '')}>{it.text}</a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** The same list on phones and tablets: a collapsible box above the content. */
export function TocMobile({ items, label }: { items: TocEntry[]; label: string }) {
  return (
    <details className="toc-mobile">
      <summary>{label}</summary>
      <ul className="toc-list">
        {items.map((it) => (
          <li key={it.id}><a href={`#${it.id}`} className={it.depth === 3 ? 'd3' : 'd2'}>{it.text}</a></li>
        ))}
      </ul>
    </details>
  );
}
