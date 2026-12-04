import 'server-only';
import fs from 'node:fs';
import path from 'node:path';
import GithubSlugger from 'github-slugger';
import { render, renderGuide, type GuidePart } from './markdown';
import { FEATURED } from '@/lib/sections';
import { m } from '@/lib/messages';
import type { LinkContext, SectionRef } from './types';

const SRC = path.join(process.cwd(), 'content', 'source');

export function readSource(file: string): string {
  return fs.readFileSync(path.join(SRC, file), 'utf8');
}

export interface GuideSection extends GuidePart {
  n: number;
  /** The title without its number, e.g. "The issue taxonomy". */
  title: string;
}

export interface Guide {
  title: string;
  introHtml: string;
  sections: GuideSection[];
  ctx: Omit<LinkContext, 'file' | 'current'>;
}

/** Split Markdown at "## " headings, ignoring fenced code blocks. */
function splitH2(md: string) {
  const lines = md.split('\n');
  const preamble: string[] = [];
  const parts: { heading: string; body: string[] }[] = [];
  let fence = false;
  for (const line of lines) {
    if (/^\s*(```|~~~)/.test(line)) fence = !fence;
    if (!fence && /^## (?!#)/.test(line)) {
      parts.push({ heading: line.slice(3).trim(), body: [] });
      continue;
    }
    (parts.length ? parts[parts.length - 1].body : preamble).push(line);
  }
  return { preamble: preamble.join('\n'), parts: parts.map((p) => ({ heading: p.heading, body: p.body.join('\n') })) };
}

const numbered = (text: string, i: number) => {
  const mh = /^(\d+)\.\s+(.+)$/.exec(text);
  return { n: mh ? Number(mh[1]) : i + 1, title: (mh ? mh[2] : text).trim() };
};

let cache: Guide | null = null;

/**
 * content/source/guidelines.md: the whole task guide. Every "## N." heading is one
 * section (one card on the guide page). Sections 6, 12, 13 and 14 also have their own
 * page (see FEATURED in lib/sections.ts).
 */
export function getGuide(): Guide {
  if (cache) return cache;
  const md = readSource('guidelines.md');

  // Pass 1: the structure (section numbers, heading ids, tags) without links.
  const first = renderGuide(md, null);
  const sections = new Map<number, SectionRef>();
  const subsections: LinkContext['subsections'] = new Map();
  first.parts.forEach((p, i) => {
    const { n, title } = numbered(p.text, i);
    if (sections.has(n)) console.warn(`[guidelines] Two sections are numbered ${n}.`);
    sections.set(n, { n, id: p.id, title, anchors: p.anchors });
    for (const t of p.toc) if (!subsections.has(t.text.toLowerCase())) subsections.set(t.text.toLowerCase(), { section: n, anchor: t.id });
  });
  const tags = new Set(first.tagCells.map((t) => t.toLowerCase()));
  const featuredHref = new Map<number, string>(Object.values(FEATURED).map((f) => [f.section, f.href]));
  const href = (n: number, anchor?: string) => {
    const s = sections.get(n);
    if (!s) return null;
    if (!anchor && featuredHref.has(n)) return featuredHref.get(n)!;
    return `/guidelines/#${anchor || s.id}`;
  };
  const ctx = { sections, subsections, tags, href, notPublished: m.contact.notPublished.toLowerCase() };

  // Pass 2: the full render, with links, callouts, tags and checklists.
  const full = renderGuide(md, { ...ctx, file: 'guidelines.md', current: null });
  cache = {
    title: full.title || 'Guidelines',
    introHtml: full.introHtml,
    sections: full.parts.map((p, i) => ({ ...p, ...numbered(p.text, i) })),
    ctx,
  };
  return cache;
}

export function getSection(n: number): GuideSection | undefined {
  return getGuide().sections.find((s) => s.n === n);
}

/** One section on its own page: its "###" headings become the page's headings. */
export function renderSection(n: number) {
  const g = getGuide();
  const part = splitH2(readSource('guidelines.md')).parts.find((p, i) => numbered(p.heading, i).n === n);
  if (!part) throw new Error(`[guidelines] No section ${n} in content/source/guidelines.md`);
  return render(part.body, { ...g.ctx, file: `guidelines.md (section ${n})`, current: n }, true);
}

/** Render one of the hub's own Markdown pages (start, help). */
export function renderPage(file: string) {
  const g = getGuide();
  return render(readSource(file), { ...g.ctx, file, current: null });
}

/** "section:6#anchor" → the page and heading it points to; other links unchanged. */
export function resolveHref(href: string): string {
  if (!href.startsWith('section:')) return href;
  const [num, anchor] = href.slice(8).split('#');
  const url = getGuide().ctx.href(Number(num), anchor);
  if (!url) { console.warn(`[content] Link to unknown section ${num}`); return '/guidelines/'; }
  return url;
}

export interface Update {
  id: string;
  date: string;
  title: string;
  html: string;
  /** The first sentence or so, for the home page. */
  excerpt: string;
}

/** content/source/updates.md, split at "## date · title" headings (newest first). */
export function getUpdates(): Update[] {
  const g = getGuide();
  const { parts } = splitH2(readSource('updates.md'));
  const slugs = new GithubSlugger();
  return parts.map((p) => {
    const [date, ...rest] = p.heading.split(/\s+·\s+/);
    const title = rest.join(' · ') || p.heading;
    const html = render(p.body, { ...g.ctx, file: 'updates.md', current: null }).html;
    const firstP = /<p>([\s\S]*?)<\/p>/.exec(html);
    const text = firstP ? firstP[1].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim() : '';
    const sentence = /^(.{40,160}?[.!?])(\s|$)/.exec(text);
    return {
      id: slugs.slug(p.heading),
      date: rest.length ? date.trim() : '',
      title: title.trim(),
      html,
      excerpt: sentence ? sentence[1] : text.length > 160 ? text.slice(0, 157).replace(/\s+\S*$/, '') + '…' : text,
    };
  });
}
