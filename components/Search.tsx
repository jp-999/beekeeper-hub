'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { SearchIcon } from './Icons';

export interface SearchStrings {
  button: string; label: string; placeholder: string; close: string; popular: string;
  noResults: string; footMove: string; footOpen: string; footAll: string;
}
/** One search entry (see lib/content/types.ts SearchEntry). */
export interface Suggestion { t: string; p: string; u: string; w: string }
interface Entry extends Suggestion { x: string }
interface Indexed { e: Entry; lt: string; lt2: string }

const BASE = process.env.NEXT_PUBLIC_BASE_PATH || '';
let cache: Promise<Indexed[]> | null = null;
function loadIndex(): Promise<Indexed[]> {
  if (!cache) {
    cache = fetch(`${BASE}/search.json`)
      .then((r) => r.json() as Promise<Entry[]>)
      .then((list) => list.map((e) => ({ e, lt: (e.t + ' ' + e.x).toLowerCase(), lt2: (e.t + ' ' + e.p).toLowerCase() })))
      .catch(() => { cache = null; return []; });
  }
  return cache;
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
function count(s: string, t: string) { let n = 0, i = 0; while ((i = s.indexOf(t, i)) >= 0 && n < 8) { n++; i += t.length; } return n; }

function search(index: Indexed[], q: string): Indexed[] {
  const ql = q.toLowerCase().trim();
  const terms = ql.split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  const out: { r: Indexed; score: number }[] = [];
  for (const r of index) {
    let score = 0, ok = true;
    for (const t of terms) {
      const inT = r.lt2.includes(t), inB = r.lt.includes(t);
      if (!inT && !inB) { ok = false; break; }
      if (inT) score += 12;
      score += count(r.lt, t);
    }
    if (!ok) continue;
    if (r.lt2.includes(ql)) score += 25;
    // An exact phrase (such as a tag name) beats many scattered single words.
    if (terms.length > 1 && r.lt.includes(ql)) score += 40;
    out.push({ r, score });
  }
  return out.sort((a, b) => b.score - a.score).slice(0, 40).map((o) => o.r);
}

function snippet(e: Entry, q: string): string {
  const text = e.x;
  const lt = text.toLowerCase();
  const ql = q.toLowerCase().trim();
  const terms = ql.split(/\s+/).filter(Boolean);
  let at = lt.indexOf(ql);
  if (at < 0) at = lt.indexOf(terms[0]);
  if (at < 0) return esc(text.slice(0, 150)) + (text.length > 150 ? '…' : '');
  const s = Math.max(0, at - 70);
  const raw = text.slice(s, at + 130);
  const re = new RegExp('(' + terms.map((t) => esc(t).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')', 'gi');
  return (s > 0 ? '…' : '') + esc(raw).replace(re, '<mark>$1</mark>') + (at + 130 < text.length ? '…' : '');
}

/** Search across every section and page. The index (search.json) is built with the site. */
export default function Search({ open, onClose, strings, suggestions }: {
  open: boolean; onClose: () => void; strings: SearchStrings; suggestions: Suggestion[];
}) {
  const router = useRouter();
  const [q, setQ] = useState('');
  const [index, setIndex] = useState<Indexed[] | null>(null);
  const [sel, setSel] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const lastFocus = useRef<Element | null>(null);

  useEffect(() => {
    if (!open) return;
    lastFocus.current = document.activeElement;
    setQ('');
    setSel(0);
    loadIndex().then(setIndex);
    setTimeout(() => input.current?.focus(), 0);
    return () => { (lastFocus.current as HTMLElement | null)?.focus?.(); };
  }, [open]);

  const results: { e: Suggestion & { x?: string }; sug: boolean }[] = useMemo(() => {
    if (!q.trim()) return suggestions.map((e) => ({ e, sug: true }));
    return search(index || [], q).map((r) => ({ e: r.e, sug: false }));
  }, [q, index, suggestions]);

  useEffect(() => { setSel(0); }, [q]);
  useEffect(() => {
    list.current?.querySelector(`#sr${sel}`)?.scrollIntoView({ block: 'nearest' });
  }, [sel]);

  const go = (i: number) => {
    const r = results[i];
    if (!r) return;
    try { if (q.trim()) sessionStorage.setItem('bk:jump', q.trim()); } catch { /* ignore */ }
    onClose();
    router.push(r.e.u);
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setSel((s) => (results.length ? (s + 1) % results.length : 0)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setSel((s) => (results.length ? (s - 1 + results.length) % results.length : 0)); }
    else if (e.key === 'Enter') { e.preventDefault(); go(sel); }
    else if (e.key === 'Escape') { e.preventDefault(); onClose(); }
  };

  if (!open) return null;
  return (
    <div className="smodal" role="dialog" aria-modal="true" aria-label={strings.label} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="sm-box">
        <div className="sm-top">
          <SearchIcon size={18} />
          <input ref={input} className="sm-in" type="text" placeholder={strings.placeholder} autoComplete="off" spellCheck={false}
            aria-label={strings.label} aria-controls="smRes" aria-activedescendant={results.length ? `sr${sel}` : undefined}
            value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={onKey} />
          <button className="btn sm" type="button" onClick={onClose}>{strings.close}</button>
        </div>
        <div className="sm-res" id="smRes" role="listbox" aria-label="Results" ref={list}>
          {!results.length && q.trim() && index !== null && (
            <p className="sm-empty">{strings.noResults.replace('{q}', q)}</p>
          )}
          {!q.trim() && <p className="sm-empty" style={{ padding: '8px 12px 4px' }}>{strings.popular}</p>}
          {results.map((r, i) => (
            <a key={r.e.u + i} className="sr" id={`sr${i}`} role="option" aria-selected={i === sel} data-ws={r.e.w}
              href={BASE + r.e.u} onMouseMove={() => setSel(i)} onClick={(ev) => { ev.preventDefault(); go(i); }}>
              <div className="sr-p"><i className="hx" />{r.e.p}</div>
              <div className="sr-t">{r.e.t}</div>
              {!r.sug && r.e.x && <div className="sr-s" dangerouslySetInnerHTML={{ __html: snippet(r.e as Entry, q) }} />}
            </a>
          ))}
        </div>
        <div className="sm-foot">
          <span><kbd>↑</kbd> <kbd>↓</kbd> {strings.footMove}</span>
          <span><kbd>Enter</kbd> {strings.footOpen}</span>
          <span>{strings.footAll}</span>
        </div>
      </div>
    </div>
  );
}
