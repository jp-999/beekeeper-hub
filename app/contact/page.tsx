import type { Metadata } from 'next';
import Enhance from '@/components/Enhance';
import { enhanceStrings, PageHeader, Prose } from '@/components/Page';
import { renderPage } from '@/lib/content/guidelines';
import { m } from '@/lib/messages';
import { siteConfig, type LinkKey } from '@/site.config';

export const metadata: Metadata = { title: m.sections.contact.title };

export default function ContactPage() {
  const body = renderPage('help.md');
  const c = m.contact;
  return (
    <>
      <PageHeader crumbs={[{ label: m.nav.home, href: '/' }, { label: m.sections.contact.title }]} title={m.sections.contact.title} lead={m.pages.contact.lead} />

      <h2 className="sec-k" id="where-to-ask"><span aria-hidden="true">📍</span> {c.channelsHeading}</h2>
      <div className="channels">
        {c.channels.map((ch) => {
          const link = siteConfig.links[ch.key as LinkKey];
          const ready = link?.status === 'ready';
          const inner = (
            <>
              <div className="ch-ic" aria-hidden="true">{ch.icon}</div>
              <h3>{ch.title}{ready && <span aria-hidden="true"> ↗</span>}</h3>
              <p>{ch.text}</p>
              {!ready && <span className="ph" title={link?.status === 'placeholder' ? link.note : undefined}>{c.notPublished}</span>}
            </>
          );
          return ready
            ? <a key={ch.key} className="card" href={link.value} target="_blank" rel="noopener noreferrer">{inner}</a>
            : <div key={ch.key} className="card off">{inner}</div>;
        })}
      </div>

      <h2 className="sec-k" id="your-qms"><span aria-hidden="true">🙋</span> {c.qmsHeading}</h2>
      {siteConfig.qms.length ? (
        <>
          <p className="sec-note">{c.qmsNote}</p>
          <div className="qms">
            {siteConfig.qms.map((q) => (
              <div className="card off qm" key={q.name}>
                <div className="qm-i" aria-hidden="true">{q.name.split(/\s+/).map((w) => w[0]).slice(0, 2).join('')}</div>
                <h3>{q.name}</h3>
                {q.role && <p>{q.role}</p>}
                {q.hours && <p>🕒 {q.hours}</p>}
                {q.contact && <p>🗣️ {q.contactUrl ? <a href={q.contactUrl} target="_blank" rel="noopener noreferrer">{q.contact} ↗</a> : q.contact}</p>}
              </div>
            ))}
          </div>
        </>
      ) : (
        <div className="notice-box">{c.qmsEmpty}</div>
      )}

      <section className="doc-card narrow-card"><Prose html={body.html} /></section>
      <Enhance strings={enhanceStrings} />
    </>
  );
}
