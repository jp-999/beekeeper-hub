'use client';

import { useEffect, useMemo, useState } from 'react';
import { Prose } from './Page';
import { qcAnchor } from '@/lib/qc-anchor';

type Kind = 'fail' | 'nonfail' | 'ok';

export interface QcOption { kind: Kind; score: string; tag: string; html: string }
export interface QcChip { kind: Kind; label: string }
export interface QcCard { name: string; chips: QcChip[]; bodyHtml: string; options: QcOption[] }
export interface QcGroup { id: string; title: string; cards: QcCard[] }
export interface QcGuideData {
  title: string;
  lead: string;
  tags: string[];
  steps: string[];
  scoreBoxes: { kind: Kind | 'un'; n: string; label: string; text: string }[];
  footer: string;
  groups: QcGroup[];
}
export interface QcGuideStrings {
  howToRead: string;
  searchPlaceholder: string;
  openAll: string;
  closeAll: string;
  noMatch: string;
  reviewerChecks: string;
  jumpTo: string;
}

const stripHtml = (s: string) => s.replace(/<[^>]*>/g, ' ');

/**
 * The Beekeeper QC Guide: one collapsible card per QC check, with a search box.
 * A card opens when it matches the search or when you arrive on its #anchor.
 */
export default function QcGuide({ data, strings }: { data: QcGuideData; strings: QcGuideStrings }) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const q = query.trim().toLowerCase();

  const text = useMemo(() => {
    const t: Record<string, string> = {};
    for (const g of data.groups) {
      for (const c of g.cards) {
        t[qcAnchor(c.name)] = (c.name + ' ' + stripHtml(c.bodyHtml) + ' ' + c.options.map((o) => o.tag + ' ' + stripHtml(o.html)).join(' ')).toLowerCase();
      }
    }
    return t;
  }, [data]);

  // Arriving on /qc-guide/#some-check (for example from search): open that check.
  useEffect(() => {
    const open1 = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (!id.startsWith('qc-')) return;
      setOpen((p) => ({ ...p, [id]: true }));
      window.setTimeout(() => document.getElementById(id)?.scrollIntoView({ block: 'start' }), 60);
    };
    open1();
    window.addEventListener('hashchange', open1);
    return () => window.removeEventListener('hashchange', open1);
  }, []);

  const groups = data.groups
    .map((g) => ({ ...g, cards: g.cards.filter((c) => !q || text[qcAnchor(c.name)].includes(q)) }))
    .filter((g) => g.cards.length > 0);

  const setAll = (v: boolean) => {
    const next: Record<string, boolean> = {};
    for (const g of groups) for (const c of g.cards) next[qcAnchor(c.name)] = v;
    setOpen(next);
  };

  return (
    <div className="qcg">
      <div className="qcg-tags">
        {data.tags.map((t) => <span key={t} className="qcg-tag">{t}</span>)}
      </div>

      <section className="qcg-read" aria-labelledby="qcg-how">
        <h2 id="qcg-how">{strings.howToRead}</h2>
        <ol>
          {data.steps.map((s, i) => <li key={i}><Prose html={s} /></li>)}
        </ol>
        <div className="qcg-scores">
          {data.scoreBoxes.map((b) => (
            <div key={b.label} className={`qcg-sbox ${b.kind}`}>
              <div className="qcg-n">{b.n}</div>
              <b>{b.label}</b>
              <p>{b.text}</p>
            </div>
          ))}
        </div>
      </section>

      <nav className="qcg-jump" aria-label={strings.jumpTo}>
        {data.groups.map((g) => <a key={g.id} href={`#qcg-${g.id}`}>{g.title}</a>)}
      </nav>

      <div className="qcg-tools">
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={strings.searchPlaceholder} aria-label={strings.searchPlaceholder} />
        <button type="button" onClick={() => setAll(true)}>{strings.openAll}</button>
        <button type="button" onClick={() => setAll(false)}>{strings.closeAll}</button>
      </div>

      {groups.length === 0 && <p className="qcg-none">{strings.noMatch}</p>}

      {groups.map((g) => (
        <section key={g.id} id={`qcg-${g.id}`} className="qcg-group">
          <h2>{g.title}</h2>
          {g.cards.map((c) => {
            const id = qcAnchor(c.name);
            return (
              <details
                key={id}
                id={id}
                className="qcg-card"
                open={q ? true : !!open[id]}
                onToggle={(e) => {
                  const v = (e.currentTarget as HTMLDetailsElement).open;
                  setOpen((p) => (p[id] === v ? p : { ...p, [id]: v }));
                }}
              >
                <summary>
                  <span className="qcg-nm">{c.name}</span>
                  <span className="qcg-chips">
                    {c.chips.map((ch) => <span key={ch.label} className={`qcg-chip ${ch.kind}`}>{ch.label}</span>)}
                  </span>
                </summary>
                <div className="qcg-body">
                  <div className="qcg-how">{strings.reviewerChecks}</div>
                  <Prose html={c.bodyHtml} />
                  <div className="qcg-opts">
                    {c.options.map((o) => (
                      <div key={o.tag} className={`qcg-opt ${o.kind}`}>
                        <div className="qcg-sc">{o.score}</div>
                        <div>
                          <span className="qcg-tagline">{o.tag}</span>
                          <Prose html={o.html} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </details>
            );
          })}
        </section>
      ))}

      <p className="qcg-foot">{data.footer}</p>
    </div>
  );
}
