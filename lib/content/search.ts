import 'server-only';
import { getGuide, getUpdates, renderPage } from './guidelines';
import { m } from '@/lib/messages';
import { PAGE_HREF, POPULAR, type PageKey } from '@/lib/sections';
import { siteConfig } from '@/site.config';
import type { SearchEntry } from './types';
import qcGuide from '@/content/qc-guide/beekeeper-qc-guide.json';
import { qcAnchor } from '@/lib/qc-anchor';

const title = (k: PageKey) => m.sections[k].title;

/** Everything searchable: every part of the task guide, the hub pages and the updates. */
export function buildSearchIndex(): SearchEntry[] {
  const g = getGuide();
  const out: SearchEntry[] = [];
  // One entry per page, so pages can be found by name.
  for (const k of Object.keys(PAGE_HREF) as PageKey[]) {
    out.push({ t: title(k), p: m.site.brand, u: PAGE_HREF[k], x: m.sections[k].description, w: 'page' });
  }
  // The task guide, heading by heading.
  for (const s of g.sections) {
    for (const c of s.chunks) {
      const isSection = c.anchor === s.id;
      out.push({
        t: isSection ? `${s.n}. ${s.title}` : c.title,
        p: isSection ? title('guide') : `${title('guide')} · ${s.n}. ${s.title}`,
        u: `/guidelines/#${c.anchor}`,
        x: c.text,
        w: 'guide',
      });
    }
  }
  const page = (file: string, key: PageKey) => {
    for (const c of renderPage(file).chunks) {
      if (!c.text) continue;
      out.push({ t: c.title || title(key), p: title(key), u: PAGE_HREF[key] + (c.anchor ? '#' + c.anchor : ''), x: c.text, w: 'page' });
    }
  };
  page('start.md', 'start');
  page('onboarding.md', 'onboarding');
  page('help.md', 'contact');
  page('troubleshooting.md', 'troubleshooting');
  page('common-errors.md', 'commonErrors');
  // The QC guide, check by check.
  const plain = (h: string) => h.replace(/<[^>]+>/g, ' ').replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&#x27;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim();
  for (const grp of qcGuide.groups) {
    for (const c of grp.cards) {
      out.push({
        t: c.name, p: `${title('qcGuide')} · ${grp.title}`, u: `${PAGE_HREF.qcGuide}#${qcAnchor(c.name)}`, w: 'page',
        x: plain(c.bodyHtml + ' ' + c.options.map((o) => `${o.tag}. ${o.html}`).join(' ')),
      });
    }
  }
  out.push({
    t: m.contact.channelsHeading, p: title('contact'), u: PAGE_HREF.contact, w: 'page',
    x: [...m.contact.channels.map((c) => `${c.title}: ${c.text}`), ...siteConfig.qms.map((q) => [q.name, q.role, q.hours, q.contact].filter(Boolean).join(' '))].join(' '),
  });
  for (const u of getUpdates()) {
    out.push({ t: u.title, p: `${title('updates')}${u.date ? ' · ' + u.date : ''}`, u: `/updates/#${u.id}`, x: u.html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(), w: 'page' });
  }
  return out;
}

/** Shown when the search box is empty. */
export function searchSuggestions() {
  return POPULAR.map((k) => ({ t: title(k), p: m.site.brand, u: PAGE_HREF[k], w: 'page' }));
}
