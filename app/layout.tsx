import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import Nav, { type NavGroup } from '@/components/Nav';
import HoneyLoader from '@/components/HoneyLoader';
import PostHogProvider from '@/components/PostHogProvider';
import { Footer } from '@/components/Page';
import { resolveHref } from '@/lib/content/guidelines';
import { searchSuggestions } from '@/lib/content/search';
import { NAV_GROUPS, PAGE_HREF } from '@/lib/sections';
import { m, fmtDate } from '@/lib/messages';
import { linkHref, siteConfig } from '@/site.config';
import './globals.css';

export const metadata: Metadata = {
  title: { default: m.site.name, template: `%s · ${m.site.name}` },
  description: m.site.description,
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#171108',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  const groups: NavGroup[] = NAV_GROUPS.map((g) => ({
    id: g.id,
    label: m.nav.groups[g.id],
    items: g.items.map((k) => ({ href: PAGE_HREF[k], label: m.sections[k].title })),
  }));
  const hiveTool = linkHref('hiveTool');
  const war = linkHref('warRoom');
  const updated = fmtDate(siteConfig.updated);

  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400..800&family=JetBrains+Mono:wght@400..600&display=swap" />
      </head>
      <body>
        <PostHogProvider>
          <HoneyLoader />
          <a href="#main" className="skip-link">{m.nav.skip}</a>
          <Nav
            groups={groups}
            pageLink={{ href: PAGE_HREF.taskSimulation, label: m.sections.taskSimulation.title }}
            hiveTool={hiveTool ? { label: m.nav.hiveTool, href: hiveTool } : null}
            warRoom={war ? { label: m.nav.warRoom, href: war } : null}
            suggestions={searchSuggestions()}
            strings={{
              brand: m.site.brand,
              home: m.nav.home,
              openMenu: m.nav.openMenu,
              closeMenu: m.nav.closeMenu,
              newTab: m.nav.newTab,
              batchLabel: m.site.batchLabel,
              batch: m.site.batch,
              batchTitle: m.site.batchTitle,
              batchHref: resolveHref('section:1'),
              search: m.search,
            }}
          />
          <main id="main" className="page">{children}</main>
          <Footer updated={updated} />
        </PostHogProvider>
      </body>
    </html>
  );
}
