'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { beeMarkup } from './Icons';

export interface EnhanceStrings {
  copy: string; copied: string; checklistClear: string; checklistTitle: string;
  tagsShown: string; tagsAll: string;
}

const reduce = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function copyText(text: string, done: (ok: boolean) => void) {
  const fallback = () => {
    const ta = document.createElement('textarea');
    ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch { /* ignore */ }
    ta.remove(); done(ok);
  };
  try {
    if (navigator.clipboard?.writeText) navigator.clipboard.writeText(text).then(() => done(true), fallback);
    else fallback();
  } catch { fallback(); }
}

function celebrate(host: HTMLElement) {
  if (reduce()) return;
  const layer = document.createElement('span');
  layer.className = 'burst';
  for (let i = 0; i < 7; i++) {
    const s = document.createElement('span');
    s.className = 'bb';
    s.style.setProperty('--dx', Math.round(Math.random() * 260 - 130) + 'px');
    s.style.setProperty('--dy', Math.round(-50 - Math.random() * 90) + 'px');
    s.style.setProperty('--rot', Math.round(Math.random() * 40 - 20) + 'deg');
    s.style.animationDelay = i * 70 + 'ms';
    s.innerHTML = beeMarkup();
    layer.appendChild(s);
  }
  host.appendChild(layer);
  setTimeout(() => layer.remove(), 2400);
}

/** A checklist's title: the nearest heading before it, or else the page title. */
function headingBefore(el: Element): string {
  let n: Element | null = el;
  while (n && !n.classList.contains('doc-body')) {
    let p: Element | null = n.previousElementSibling;
    while (p) {
      if (/^H[2-4]$/.test(p.tagName)) return p.textContent?.trim() || '';
      p = p.previousElementSibling;
    }
    n = n.parentElement;
  }
  return document.querySelector('main h1')?.textContent?.trim() || '';
}

/**
 * Makes the server-rendered page interactive: copy buttons, tickable checklists
 * (saved in this browser), the tag filter, and the jump from a search result.
 */
export default function Enhance({ strings }: { strings: EnhanceStrings }) {
  const pathname = usePathname();

  useEffect(() => {
    const roots = Array.from(document.querySelectorAll<HTMLElement>('.doc-body'));
    if (!roots.length) return;
    const inPage = (el: Element) => roots.some((r) => r.contains(el));
    const cleanups: (() => void)[] = [];

    // Copy buttons: tags (data-copy) and templates (data-copy-pre).
    const onClick = (e: MouseEvent) => {
      const b = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-copy],[data-copy-pre]');
      if (!b || !inPage(b)) return;
      const text = b.hasAttribute('data-copy')
        ? b.getAttribute('data-copy') || ''
        : b.closest('.pblock')?.querySelector('pre')?.textContent || '';
      const isTag = b.classList.contains('tgb');
      const label = b.dataset.label || b.textContent || '';
      b.dataset.label = label;
      copyText(text, (ok) => {
        if (isTag) { b.classList.toggle('copied', ok); b.setAttribute('aria-label', ok ? strings.copied : label); }
        else b.textContent = ok ? strings.copied : label;
        setTimeout(() => { if (isTag) { b.classList.remove('copied'); b.removeAttribute('aria-label'); } else b.textContent = label; }, 1500);
      });
    };
    document.addEventListener('click', onClick);
    cleanups.push(() => document.removeEventListener('click', onClick));

    // Checklists.
    roots.flatMap((r) => Array.from(r.querySelectorAll<HTMLElement>('.chk'))).forEach((box, bi) => {
      if (box.dataset.ready) return;
      box.dataset.ready = '1';
      // Keyed by the checklist's own text, so the same list shares its ticks on every page.
      const sig = Array.from(box.querySelectorAll(':scope > ul > li')).map((li) => li.textContent || '').join('|');
      let h = 0;
      for (let i = 0; i < sig.length; i++) h = (h * 31 + sig.charCodeAt(i)) | 0;
      const key = `bk:chk:${(h >>> 0).toString(36)}`;
      let state: Record<string, boolean> = {};
      try { state = JSON.parse(localStorage.getItem(key) || '{}'); } catch { /* ignore */ }
      const items = Array.from(box.querySelectorAll<HTMLLIElement>(':scope > ul > li'));
      items.forEach((li, i) => {
        const id = `chk-${bi}-${i}`;
        const label = document.createElement('label');
        label.htmlFor = id;
        const cb = document.createElement('input');
        cb.type = 'checkbox'; cb.id = id; cb.checked = !!state[i];
        const span = document.createElement('span');
        while (li.firstChild) span.appendChild(li.firstChild);
        label.append(cb, span);
        li.appendChild(label);
        li.classList.toggle('done', cb.checked);
        cb.addEventListener('change', () => {
          state[i] = cb.checked;
          try { localStorage.setItem(key, JSON.stringify(state)); } catch { /* ignore */ }
          li.classList.toggle('done', cb.checked);
          update(true);
        });
      });
      const head = document.createElement('div');
      head.className = 'chk-h';
      head.innerHTML = '<div class="chk-title"></div><div class="chk-meta"><span class="chk-n"></span><button class="btn sm" type="button"></button></div><div class="chk-bar"><i></i></div>';
      head.querySelector('.chk-title')!.textContent = headingBefore(box) || strings.checklistTitle;
      const clear = head.querySelector('button')!;
      clear.textContent = strings.checklistClear;
      clear.addEventListener('click', () => {
        state = {};
        try { localStorage.removeItem(key); } catch { /* ignore */ }
        items.forEach((li) => { li.querySelector('input')!.checked = false; li.classList.remove('done'); });
        update(false);
      });
      box.insertBefore(head, box.firstChild);
      function update(byUser: boolean) {
        const n = items.filter((li) => li.querySelector('input')!.checked).length;
        head.querySelector('.chk-n')!.textContent = `${n} / ${items.length}`;
        (head.querySelector('.chk-bar i') as HTMLElement).style.width = (items.length ? (n / items.length) * 100 : 0) + '%';
        const done = items.length > 0 && n === items.length;
        const was = head.classList.contains('done');
        head.classList.toggle('done', done);
        if (done && !was && byUser) celebrate(head);
      }
      update(false);
    });

    // Tag filter: hide taxonomy rows, tables and headings that don't match.
    const bar = document.querySelector<HTMLElement>('[data-tag-filter]');
    const input = bar?.querySelector('input');
    const root = roots.find((r) => r.querySelector('.tgb'));
    if (bar && input && root && !bar.dataset.ready) {
      bar.dataset.ready = '1';
      const count = bar.querySelector<HTMLElement>('.txcount')!;
      const none = bar.querySelector<HTMLElement>('.txnone')!;
      const norm = (s: string) => s.toLowerCase().replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, ' ').trim();
      const tables = Array.from(root.querySelectorAll<HTMLElement>('.tw')).filter((t) => t.querySelector('.tgb'));
      const total = tables.reduce((a, t) => a + Array.from(t.querySelectorAll('.tgb')).filter((b) => b.textContent !== '[Other]').length, 0);
      const run = () => {
        const q = norm(input.value);
        let shown = 0, visible = 0;
        // Everything between headings belongs to the heading above it.
        const blocks = Array.from(root.children) as HTMLElement[];
        let h2: HTMLElement | null = null, h2Any = false;
        let h3: HTMLElement | null = null, h3Head = '', h3Any = false;
        let pending: HTMLElement[] = [];
        const closeH3 = () => { if (h3) { const hide = !!q && !h3Any; h3.hidden = hide; pending.forEach((p) => { p.hidden = hide; }); } pending = []; };
        const closeH2 = () => { if (h2) h2.hidden = !!q && !h2Any; };
        for (const b of blocks) {
          if (b === bar) continue;
          if (b.tagName === 'H2') { closeH3(); closeH2(); h2 = b; h2Any = false; h3 = null; continue; }
          if (b.tagName === 'H3') {
            closeH3();
            h3 = b; h3Head = norm(b.textContent || ''); h3Any = false;
            const desc = b.nextElementSibling;
            if (desc && desc.tagName === 'P') h3Head += ' ' + norm(desc.textContent || '');
            continue;
          }
          if (b.classList.contains('tw') && tables.includes(b)) {
            let any = false;
            b.querySelectorAll<HTMLTableRowElement>('tbody tr').forEach((tr) => {
              const m = !q || h3Head.includes(q) || norm(tr.textContent || '').includes(q);
              tr.hidden = !m;
              if (m) { any = true; visible++; if (tr.querySelector('.tgb')?.textContent !== '[Other]') shown++; }
            });
            b.hidden = !any;
            if (any) { h3Any = true; h2Any = true; }
            continue;
          }
          if (h3 && q) pending.push(b); else if (h3) { b.hidden = false; }
        }
        closeH3(); closeH2();
        count.textContent = q ? strings.tagsShown.replace('{n}', String(shown)).replace('{total}', String(total)) : strings.tagsAll.replace('{total}', String(total));
        none.hidden = visible > 0;
      };
      input.addEventListener('input', run);
      cleanups.push(() => input.removeEventListener('input', run));
      run();
    }

    // Jump from a search result: flash the first block that holds the term.
    let jump: string | null = null;
    try { jump = sessionStorage.getItem('bk:jump'); sessionStorage.removeItem('bk:jump'); } catch { /* ignore */ }
    if (jump) {
      const t = jump.toLowerCase();
      const first = t.split(/\s+/)[0];
      // Start looking at the heading the result points to, if any.
      const els = roots.flatMap((r) => Array.from(r.querySelectorAll<HTMLElement>('td, li, p, h2, h3, h4, .co')));
      const start = location.hash ? els.findIndex((e) => e.id === decodeURIComponent(location.hash.slice(1))) : 0;
      const pool = start > 0 ? els.slice(start) : els;
      // Prefer a table row or list item (a tag, a rule) over a paragraph.
      const has = (e: HTMLElement, s: string) => !e.closest('[hidden]') && (e.textContent || '').toLowerCase().includes(s);
      const hit = pool.find((e) => /^(TD|LI)$/.test(e.tagName) && has(e, t))
        || pool.find((e) => has(e, t))
        || pool.find((e) => has(e, first));
      if (hit) {
        setTimeout(() => {
          hit.scrollIntoView({ block: 'center', behavior: reduce() ? 'auto' : 'smooth' });
          hit.classList.remove('flash'); void hit.offsetWidth; hit.classList.add('flash');
        }, 60);
      }
    }

    return () => cleanups.forEach((f) => f());
  }, [pathname, strings]);

  return null;
}
