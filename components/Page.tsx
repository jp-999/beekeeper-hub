import Link from 'next/link';
import type { ReactNode } from 'react';
import { HiveLogo } from './Icons';
import { m } from '@/lib/messages';

/** Breadcrumbs, eyebrow, title and lead at the top of a page. */
export function PageHeader({ crumbs, eyebrow, title, lead, children }: {
  crumbs: { label: string; href?: string }[];
  eyebrow?: string;
  title: string;
  lead?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className="page-head">
      <nav aria-label="Breadcrumb" className="crumbs">
        {crumbs.map((c, i) => (
          <span key={i} className="crumb">
            {i > 0 && <span aria-hidden="true">›</span>}
            {c.href ? <Link href={c.href}>{c.label}</Link> : <span aria-current="page">{c.label}</span>}
          </span>
        ))}
      </nav>
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h1 className="page-title">{title}</h1>
      {lead && <p className="page-lead">{lead}</p>}
      {children}
    </header>
  );
}

/**
 * The single place where HTML rendered from content/source/*.md enters the page.
 * That Markdown is written by the project team and rendered at build time.
 */
export function Prose({ html }: { html: string }) {
  return <div className="doc-body prose" dangerouslySetInnerHTML={{ __html: html }} />;
}

export function DocCard({ children, id }: { children: ReactNode; id?: string }) {
  return <section className="doc-card" id={id}>{children}</section>;
}

/** "Still unsure?" card at the end of content pages. */
export function HelpCard() {
  return (
    <section className="doc-card help-card">
      <span className="help-ic" aria-hidden="true">🙋</span>
      <div>
        <p className="help-t">{m.page.helpTitle}</p>
        <p className="help-x">{m.page.helpText}</p>
      </div>
      <Link className="help-link" href="/contact/">{m.page.helpLink}</Link>
    </section>
  );
}

export function Footer({ updated }: { updated: string }) {
  return (
    <footer className="foot">
      <div className="foot-in">
        <div className="foot-l">
          <span className="foot-brand"><HiveLogo />{m.site.brand}</span>
          <span className="foot-copy">{m.site.copyright}</span>
        </div>
        <div className="foot-r">
          <span>{m.footer.note}</span>
          <span>{m.footer.updated} {updated}</span>
          <Link href="/contact/">{m.footer.contact}</Link>
        </div>
      </div>
    </footer>
  );
}

/** Strings the client-side page enhancer needs. */
export const enhanceStrings = {
  copy: m.page.copy,
  copied: m.page.copied,
  checklistClear: m.page.checklistClear,
  checklistTitle: m.page.checklistTitle,
  tagsShown: m.page.tagsShown,
  tagsAll: m.page.tagsAll,
};
