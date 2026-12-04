import type { Metadata } from 'next';
import Enhance from '@/components/Enhance';
import Toc, { TocMobile, type TocEntry } from '@/components/Toc';
import { enhanceStrings, HelpCard, PageHeader, Prose } from '@/components/Page';
import { renderPage } from '@/lib/content/guidelines';
import { m } from '@/lib/messages';

export const metadata: Metadata = { title: m.sections.commonErrors.title };

export default function CommonErrorsPage() {
  const page = renderPage('common-errors.md');
  const toc: TocEntry[] = page.toc.map((t) => ({ id: t.id, text: t.text, depth: 2 }));
  return (
    <>
      <PageHeader crumbs={[{ label: m.nav.home, href: '/' }, { label: m.sections.commonErrors.title }]} title={m.sections.commonErrors.title} lead={m.pages.commonErrors.lead} />
      <TocMobile items={toc} label={m.pages.guide.contents} />
      <div className="with-toc">
        <aside className="toc-col"><Toc items={toc} label={m.pages.guide.contents} /></aside>
        <div className="toc-main">
          <section className="doc-card"><Prose html={page.html} /></section>
          <HelpCard />
        </div>
      </div>
      <Enhance strings={enhanceStrings} />
    </>
  );
}
