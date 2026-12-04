import type { Metadata } from 'next';
import Link from 'next/link';
import Enhance from '@/components/Enhance';
import Toc, { TocMobile, type TocEntry } from '@/components/Toc';
import { enhanceStrings, HelpCard, PageHeader, Prose } from '@/components/Page';
import { getGuide } from '@/lib/content/guidelines';
import { PAGE_HREF } from '@/lib/sections';
import { m } from '@/lib/messages';
import { linkHref } from '@/site.config';

export const metadata: Metadata = { title: m.sections.guide.title };

export default function GuidePage() {
  const g = getGuide();
  const official = linkHref('guidelines');
  const toc: TocEntry[] = g.sections.flatMap((s) => [
    { id: s.id, text: s.text, depth: 2 as const },
    ...s.toc.map((t) => ({ id: t.id, text: t.text, depth: 3 as const })),
  ]);
  const p = m.pages.guide;

  return (
    <>
      <PageHeader crumbs={[{ label: m.nav.home, href: '/' }, { label: m.sections.guide.title }]} eyebrow={p.eyebrow} title={g.title} lead={p.lead}>
        <div className="quicklinks">
          <Link className="qlink" href={PAGE_HREF.taxonomy}>🏷️ {m.sections.taxonomy.title}</Link>
          <Link className="qlink" href={PAGE_HREF.examples}>📝 {m.sections.examples.title}</Link>
          <Link className="qlink" href={PAGE_HREF.checklist}>✅ {m.sections.checklist.title}</Link>
          {official && <a className="qlink" href={official} target="_blank" rel="noopener noreferrer">📘 {p.official} ↗</a>}
        </div>
      </PageHeader>

      <TocMobile items={toc} label={p.contents} />
      <div className="with-toc">
        <aside className="toc-col"><Toc items={toc} label={p.contents} /></aside>
        <div className="toc-main">
          {g.introHtml.trim() && <section className="doc-card"><Prose html={g.introHtml} /></section>}
          {g.sections.map((s) => (
            <section className="doc-card" key={s.id}><Prose html={s.html} /></section>
          ))}
          <HelpCard />
        </div>
      </div>
      <Enhance strings={enhanceStrings} />
    </>
  );
}
