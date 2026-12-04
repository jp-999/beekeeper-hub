import type { Metadata } from 'next';
import Enhance from '@/components/Enhance';
import { enhanceStrings, HelpCard, PageHeader } from '@/components/Page';
import { getUpdates } from '@/lib/content/guidelines';
import { m } from '@/lib/messages';

export const metadata: Metadata = { title: m.sections.updates.title };

export default function UpdatesPage() {
  const updates = getUpdates();
  return (
    <>
      <PageHeader crumbs={[{ label: m.nav.home, href: '/' }, { label: m.sections.updates.title }]} title={m.sections.updates.title} lead={m.pages.updates.lead} />
      <div className="narrow">
        {updates.map((u) => (
          <section className="doc-card upd" key={u.id}>
            <div className="doc-body prose">
              {u.date && <p className="upd-d">{u.date}</p>}
              <h2 id={u.id}>{u.title}</h2>
              <div dangerouslySetInnerHTML={{ __html: u.html }} />
            </div>
          </section>
        ))}
        <HelpCard />
      </div>
      <Enhance strings={enhanceStrings} />
    </>
  );
}
