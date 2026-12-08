import Link from 'next/link';
import Hero from '@/components/Hero';
import { getUpdates } from '@/lib/content/guidelines';
import { HERO_CTAS, HOME_CARDS, PAGE_HREF } from '@/lib/sections';
import { m } from '@/lib/messages';
import { siteConfig } from '@/site.config';

export default function HomePage() {
  const latest = getUpdates()[0];
  const war = siteConfig.links.warRoom;
  const hiveTool = siteConfig.links.hiveTool;
  const ctaLabels = m.hero.ctas as Record<string, string>;

  return (
    <div className="home">
      <Hero ctas={HERO_CTAS.map((k) => ({ href: PAGE_HREF[k], label: ctaLabels[k] ?? m.sections[k].title }))} />

      {latest && (
        <p className="notice">
          <span aria-hidden="true">📣</span>
          {latest.date && <span className="notice-d">{latest.date}</span>}
          <Link href={`/updates/#${latest.id}`}>{latest.title}</Link>
          <Link className="notice-all" href="/updates/">{m.home.updatesLink}</Link>
        </p>
      )}

      <section aria-labelledby="cards-heading">
        <h2 id="cards-heading" className="home-h">{m.home.cardsHeading}</h2>
        <ul className="cards">
          {HOME_CARDS.map((c) => {
            const s = m.sections[c.key];
            const inner = (ext: boolean, note?: string) => (
              <>
                <div className="card-icon" aria-hidden="true">{c.icon}</div>
                <h3>{s.title}{ext && <span aria-hidden="true"> ↗</span>}</h3>
                <p>{s.description}</p>
                {note && <span className="ph" title={note}>{m.contact.notPublished}</span>}
              </>
            );
            if (c.key === 'warRoom' || c.key === 'hiveTool') {
              const cfg = c.key === 'warRoom' ? war : hiveTool;
              return (
                <li key={c.key}>
                  {cfg.status === 'ready'
                    ? <a className="card" href={cfg.value} target="_blank" rel="noopener noreferrer">{inner(true)}</a>
                    : <div className="card off">{inner(false, cfg.note)}</div>}
                </li>
              );
            }
            return <li key={c.key}><Link className="card" href={PAGE_HREF[c.key]}>{inner(false)}</Link></li>;
          })}
        </ul>
      </section>
    </div>
  );
}
