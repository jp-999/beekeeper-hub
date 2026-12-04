import Link from 'next/link';
import Enhance from './Enhance';
import Toc, { TocMobile, type TocEntry } from './Toc';
import { enhanceStrings, HelpCard, PageHeader, Prose } from './Page';
import { getSection, renderSection } from '@/lib/content/guidelines';
import { FEATURED } from '@/lib/sections';
import { m, fmt } from '@/lib/messages';

/**
 * A page that shows one section of the guidelines on its own (taxonomy, examples,
 * easy fixes, checklist). The text comes from content/source/guidelines.md.
 */
export default function FeaturedPage({ k }: { k: keyof typeof FEATURED }) {
  const n = FEATURED[k].section;
  const s = getSection(n);
  const body = renderSection(n);
  const info = m.sections[k];
  const toc: TocEntry[] = body.toc.map((t) => ({ id: t.id, text: t.text, depth: 2 }));
  const filter = (body.html.match(/class="tgb"/g) || []).length >= 20;
  const withToc = toc.length >= 3;

  const content = (
    <>
      {filter && (
        <div className="txbar" data-tag-filter>
          <div className="txrow">
            <input type="search" placeholder={m.page.filterTags} aria-label={m.page.filterTags} autoComplete="off" />
            <span className="txcount" aria-live="polite" />
          </div>
          <p className="txnone" hidden>{m.page.noTags}</p>
        </div>
      )}
      <section className="doc-card"><Prose html={body.html} /></section>
      {s && <p className="in-guide"><Link href={`/guidelines/#${s.id}`}>{m.featured.inGuide}</Link></p>}
      <HelpCard />
    </>
  );

  return (
    <>
      <PageHeader
        crumbs={[{ label: m.nav.home, href: '/' }, { label: m.sections.guide.title, href: '/guidelines/' }, { label: info.title }]}
        eyebrow={fmt(m.featured.eyebrow, { n })}
        title={info.title}
        lead={info.description}
      />
      {withToc ? (
        <>
          <TocMobile items={toc} label={m.pages.guide.contents} />
          <div className="with-toc">
            <aside className="toc-col"><Toc items={toc} label={m.pages.guide.contents} /></aside>
            <div className="toc-main">{content}</div>
          </div>
        </>
      ) : (
        <div className="narrow">{content}</div>
      )}
      <Enhance strings={enhanceStrings} />
    </>
  );
}
