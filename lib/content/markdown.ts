import 'server-only';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import remarkRehype from 'remark-rehype';
import rehypeRaw from 'rehype-raw';
import rehypeSlug from 'rehype-slug';
import rehypeStringify from 'rehype-stringify';
import { visit, SKIP } from 'unist-util-visit';
import { toString as hastToString } from 'hast-util-to-string';
import type { Root, Element, ElementContent, Text, Parent } from 'hast';
import { siteConfig, type LinkKey } from '@/site.config';
import type { LinkContext, SearchChunk, TocItem } from './types';

const BASE = process.env.PAGES_BASE_PATH || '';

// ── small hast helpers ────────────────────────────────────────────────
const el = (tagName: string, properties: Element['properties'], children: ElementContent[] = []): Element =>
  ({ type: 'element', tagName, properties: properties || {}, children });
const tx = (value: string): Text => ({ type: 'text', value });
const isEl = (n: unknown, tag?: string): n is Element =>
  !!n && (n as Element).type === 'element' && (!tag || (n as Element).tagName === tag);
const classOf = (e: Element): string[] => {
  const c = e.properties?.className;
  return Array.isArray(c) ? c.map(String) : typeof c === 'string' ? c.split(/\s+/) : [];
};
const addClass = (e: Element, ...cls: string[]) => {
  e.properties = e.properties || {};
  e.properties.className = [...classOf(e), ...cls];
};

/** Tags whose text must not be touched by the auto-link and tag passes. */
const NO_TOUCH = new Set(['a', 'code', 'pre', 'button', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'script', 'style']);

/**
 * Replace text nodes, skipping protected elements. `fn` returns null to keep the
 * text, or the nodes that replace it.
 */
function mapText(tree: Root, fn: (value: string) => ElementContent[] | null) {
  const walk = (parent: Root | Element) => {
    const out: (ElementContent | Root['children'][number])[] = [];
    let changed = false;
    for (const child of parent.children) {
      if (child.type === 'text') {
        const rep = fn(child.value);
        if (rep) { out.push(...rep); changed = true; continue; }
      } else if (isEl(child) && !NO_TOUCH.has(child.tagName) && !classOf(child).includes('nolink')) {
        walk(child);
      }
      out.push(child);
    }
    if (changed) (parent as Parent).children = out as never;
  };
  walk(tree);
}

// ── 0. promote headings: on a section page "###" becomes the page's h2 ──
function rehypePromote() {
  return (tree: Root) => {
    visit(tree, 'element', (node: Element) => {
      const lv = /^h([3-6])$/.exec(node.tagName);
      if (lv) node.tagName = 'h' + (Number(lv[1]) - 1);
    });
  };
}

// ── 1. strip HTML comments (notes for editors) ────────────────────────
function rehypeStripComments() {
  return (tree: Root) => {
    visit(tree, 'comment', (_node, index, parent) => {
      if (parent && typeof index === 'number') {
        parent.children.splice(index, 1);
        return [SKIP, index];
      }
    });
  };
}

// ── 2. GitHub alerts ( > [!NOTE] ) → callout boxes ─────────────────────
const ALERTS: Record<string, string> = { NOTE: 'info', TIP: 'ok', IMPORTANT: 'ws', WARNING: 'warn', CAUTION: 'stop' };

function rehypeCallouts() {
  return (tree: Root) => {
    visit(tree, 'element', (node: Element, index, parent) => {
      if (node.tagName !== 'blockquote' || !parent || typeof index !== 'number') return;
      const blocks = node.children.filter((c) => !(c.type === 'text' && !c.value.trim()));
      const first = blocks[0];
      if (!isEl(first, 'p') || first.children[0]?.type !== 'text') return;
      const lead = first.children[0] as Text;
      const mk = /^\s*\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*/i.exec(lead.value);
      if (!mk) return;
      lead.value = lead.value.slice(mk[0].length);
      if (!lead.value) first.children.shift();
      // A bold first line becomes the title.
      let title: ElementContent[] | null = null;
      // (re-read: the array may have changed above)
      const head = first.children[0] as ElementContent | undefined;
      const after = first.children[1] as ElementContent | undefined;
      if (isEl(head, 'strong') && (!after || (after.type === 'text' && /^\s*\n/.test(after.value)))) {
        title = head.children;
        first.children.shift();
        if (after && after.type === 'text') after.value = after.value.replace(/^\s*\n\s*/, '');
        if (first.children[0]?.type === 'text' && !(first.children[0] as Text).value) first.children.shift();
      }
      const rest = blocks.filter((b) => b !== first || first.children.length > 0);
      const box = el('div', { className: ['co', ALERTS[mk[1].toUpperCase()]], role: 'note' }, [
        ...(title ? [el('p', { className: ['co-t'] }, title)] : []),
        ...rest,
      ]);
      parent.children[index] = box;
    });
  };
}

// ── 3. tables: scroll wrapper, width class ────────────────────────────
function rehypeTables() {
  return (tree: Root) => {
    visit(tree, 'element', (node: Element, index, parent) => {
      if (node.tagName !== 'table' || !parent || typeof index !== 'number') return;
      if (isEl(parent) && classOf(parent).includes('tw')) return;
      const headRow = node.children.find((c) => isEl(c, 'thead')) as Element | undefined;
      const cols = headRow ? ((headRow.children.find((c) => isEl(c, 'tr')) as Element)?.children.filter((c) => isEl(c)).length || 0) : 0;
      if (cols >= 4) addClass(node, 'wide');
      else if (cols === 3) addClass(node, 'mid');
      parent.children[index] = el('div', { className: ['tw'] }, [node]);
      return SKIP;
    });
  };
}

// ── 4. links: config:, section:, root-relative, external ───────────────
function rehypeLinks(ctx: LinkContext) {
  return (tree: Root) => {
    visit(tree, 'element', (node: Element, index, parent) => {
      if (node.tagName !== 'a' || !parent || typeof index !== 'number') return;
      const href = String(node.properties?.href ?? '');
      if (href.startsWith('config:')) {
        const key = href.slice(7) as LinkKey;
        const link = siteConfig.links[key];
        if (!link) console.warn(`[content] Unknown config link "${key}" in ${ctx.file}`);
        if (link && link.status === 'ready') {
          node.properties = { ...node.properties, href: link.value, target: '_blank', rel: 'noopener noreferrer' };
          addClass(node, 'ext');
          return;
        }
        // Placeholder: plain text plus a small "not published yet" badge.
        parent.children.splice(index, 1,
          el('span', { className: ['nolink'] }, node.children),
          tx(' '),
          el('span', { className: ['ph'], title: link ? link.note : key }, [tx(ctx.notPublished)]));
        return [SKIP, index + 3];
      }
      if (href.startsWith('section:')) {
        const [num, anchor] = href.slice(8).split('#');
        const target = ctx.sections.get(Number(num));
        const url = target ? ctx.href(Number(num), anchor) : null;
        if (!target || !url) {
          console.warn(`[content] Link to unknown section "${num}" in ${ctx.file}`);
          parent.children[index] = el('span', {}, node.children);
          return;
        }
        if (anchor && !target.anchors.has(anchor)) console.warn(`[content] Unknown anchor "#${anchor}" for section ${num} in ${ctx.file}`);
        node.properties = { ...node.properties, href: BASE + url };
        return;
      }
      if (/^https?:\/\//i.test(href)) {
        node.properties = { ...node.properties, target: '_blank', rel: 'noopener noreferrer' };
        addClass(node, 'ext');
      } else if (href.startsWith('/') && !href.startsWith('//') && BASE && !href.startsWith(BASE + '/')) {
        node.properties = { ...node.properties, href: BASE + href };
      }
    });
  };
}

// ── 5. automatic links: "section 4", (see "Task attachments") ─────────
function rehypeAutoRefs(ctx: LinkContext) {
  const SECTION_RE = /\b(sections?)\s+(\d{1,2})(?:(\s*(?:–|-|to|and)\s*)(\d{1,2}))?\b/g;
  const titles = [...ctx.subsections.keys()].sort((a, b) => b.length - a.length);
  const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const QUOTE_RE = titles.length
    ? new RegExp(`(["“])(${titles.map(esc).join('|')})(["”])`, 'gi')
    : null;
  const link = (href: string, text: string) => el('a', { href, className: ['xref'] }, [tx(text)]);
  return (tree: Root) => {
    mapText(tree, (value) => {
      type Hit = { start: number; end: number; node: Element };
      const hits: Hit[] = [];
      let m: RegExpExecArray | null;
      SECTION_RE.lastIndex = 0;
      while ((m = SECTION_RE.exec(value))) {
        const n = Number(m[2]);
        const url = ctx.sections.has(n) && n !== ctx.current ? ctx.href(n) : null;
        if (!url) continue;
        hits.push({ start: m.index, end: m.index + m[0].length, node: link(BASE + url, m[0]) });
      }
      if (QUOTE_RE) {
        QUOTE_RE.lastIndex = 0;
        while ((m = QUOTE_RE.exec(value))) {
          const sub = ctx.subsections.get(m[2].toLowerCase());
          if (!sub) continue;
          const href = sub.section === ctx.current ? `#${sub.anchor}` : BASE + (ctx.href(sub.section, sub.anchor) || '');
          const s = m.index + m[1].length;
          hits.push({ start: s, end: s + m[2].length, node: link(href, m[2]) });
        }
      }
      if (!hits.length) return null;
      hits.sort((a, b) => a.start - b.start);
      const out: ElementContent[] = [];
      let pos = 0;
      for (const h of hits) {
        if (h.start < pos) continue;
        if (h.start > pos) out.push(tx(value.slice(pos, h.start)));
        out.push(h.node);
        pos = h.end;
      }
      if (pos < value.length) out.push(tx(value.slice(pos)));
      return out;
    });
  };
}

// ── 6. tags: copy buttons in tables, chips in text ─────────────────────
function rehypeTags(ctx: LinkContext) {
  const TAG_RE = /\[([^\]\n]{2,80})\]/g;
  return (tree: Root) => {
    // A table cell that holds nothing but a known tag becomes a copy button.
    visit(tree, 'element', (node: Element) => {
      if (node.tagName !== 'td') return;
      const text = hastToString(node).trim();
      const mt = /^\[([^\]]+)\]$/.exec(text);
      if (!mt || !ctx.tags.has(mt[1].toLowerCase())) return;
      node.children = [el('button', { type: 'button', className: ['tgb'], dataCopy: text, title: 'Copy' }, [tx(text)])];
      addClass(node, 'tgc');
      return SKIP;
    });
    // A known tag inside a sentence gets a subtle chip.
    mapText(tree, (value) => {
      if (!value.includes('[')) return null;
      const out: ElementContent[] = [];
      let pos = 0;
      let m: RegExpExecArray | null;
      TAG_RE.lastIndex = 0;
      while ((m = TAG_RE.exec(value))) {
        if (!ctx.tags.has(m[1].toLowerCase())) continue;
        if (m.index > pos) out.push(tx(value.slice(pos, m.index)));
        out.push(el('span', { className: ['tag-ref'] }, [tx(m[0])]));
        pos = m.index + m[0].length;
      }
      if (!out.length) return null;
      if (pos < value.length) out.push(tx(value.slice(pos)));
      return out;
    });
  };
}

// ── 7. checklists, step lists, copyable templates, media paths ───────
function rehypeBlocks() {
  return (tree: Root) => {
    visit(tree, 'element', (node: Element, index, parent) => {
      if (!parent || typeof index !== 'number') return;
      // "- [ ]" task lists → a checklist the client makes tickable.
      if (node.tagName === 'ul' && classOf(node).includes('contains-task-list')) {
        visit(node, 'element', (li: Element) => {
          if (li.tagName !== 'li') return;
          li.children = li.children.filter((c) => !isEl(c, 'input'));
          const t = li.children[0];
          if (t && t.type === 'text') t.value = t.value.replace(/^\s+/, '');
          li.properties = {};
        });
        node.properties = {};
        parent.children[index] = el('div', { className: ['chk'] }, [node]);
        return SKIP;
      }
      // Top-level numbered lists read as steps. A bold lead that ends in "." is the step's title.
      if (node.tagName === 'ol' && parent.type === 'root') {
        addClass(node, 'steps');
        for (const li of node.children) {
          if (!isEl(li, 'li')) continue;
          const lead = li.children.find((c) => !(c.type === 'text' && !c.value.trim()));
          const strong = isEl(lead, 'p') ? lead.children[0] : lead;
          if (isEl(strong, 'strong') && /\.\s*$/.test(hastToString(strong))) addClass(li, 'titled');
        }
      }
      // Code blocks are templates: give them a copy button.
      if (node.tagName === 'pre' && !(isEl(parent) && classOf(parent).includes('pblock'))) {
        parent.children[index] = el('div', { className: ['pblock'] }, [
          el('div', { className: ['pblock-h'] }, [
            el('span', {}, [tx('Template')]),
            el('button', { type: 'button', className: ['btn', 'sm'], dataCopyPre: '' }, [tx('Copy')]),
          ]),
          node,
        ]);
        return SKIP;
      }
      // Local images and videos live in public/media.
      if ((node.tagName === 'img' || node.tagName === 'video' || node.tagName === 'source') && typeof node.properties?.src === 'string') {
        const src = node.properties.src;
        if (!/^(https?:|data:|\/\/)/.test(src)) node.properties.src = BASE + (src.startsWith('/') ? src : '/' + src);
        if (node.tagName === 'img') node.properties.loading = 'lazy';
      }
    });
  };
}

// ── pipeline ──────────────────────────────────────────────────────────
export interface Rendered {
  html: string;
  toc: TocItem[];
  chunks: SearchChunk[];
  /** Heading text → id, for every h2–h4. */
  anchors: Map<string, string>;
  /** Text of first-column table cells that look like [Tag]. */
  tagCells: string[];
}

function hastFor(md: string, ctx: LinkContext | null, promote: boolean): Root {
  const proc = unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkRehype, { allowDangerousHtml: true })
    .use(rehypeRaw);
  if (promote) proc.use(rehypePromote);
  proc.use(rehypeSlug).use(rehypeStripComments);
  if (ctx) proc.use(rehypeCallouts).use(rehypeTables).use(rehypeLinks, ctx).use(rehypeAutoRefs, ctx).use(rehypeTags, ctx).use(rehypeBlocks);
  return proc.runSync(proc.parse(md)) as Root;
}

function collectTagCells(nodes: Root['children']): string[] {
  const out: string[] = [];
  const root: Root = { type: 'root', children: nodes };
  visit(root, 'element', (node: Element) => {
    if (node.tagName === 'tr') {
      const firstCell = node.children.find((c) => isEl(c, 'td'));
      if (firstCell) {
        const t = hastToString(firstCell).trim();
        if (/^\[[^\]]+\]$/.test(t)) out.push(t.slice(1, -1));
      }
    }
    // Bold bracketed terms, such as **[FLAG: Contradicts prompt]**, are tags too.
    if (node.tagName === 'strong') {
      const t = hastToString(node).trim();
      if (/^\[[^\]]+\]$/.test(t)) out.push(t.slice(1, -1));
    }
  });
  return out;
}

export interface GuidePart {
  /** The h2's id, e.g. "6-the-issue-taxonomy". */
  id: string;
  /** The h2's text, e.g. "6. The issue taxonomy". */
  text: string;
  html: string;
  /** The part's h3 headings. */
  toc: TocItem[];
  /** Every heading id in the part. */
  anchors: Set<string>;
  chunks: SearchChunk[];
}

/**
 * Render the whole guide as one document (heading ids unique across it), then split
 * it at each h2. Without a context it only collects the structure (first pass).
 */
export function renderGuide(md: string, ctx: LinkContext | null) {
  const tree = hastFor(md, ctx, false);
  const stringify = (nodes: Root['children']) => (ctx ? unified().use(rehypeStringify).stringify({ type: 'root', children: nodes }) : '');
  let title = '';
  const pre: Root['children'] = [];
  const parts: (GuidePart & { nodes: Root['children'] })[] = [];
  for (const node of tree.children) {
    if (node.type === 'element' && node.tagName === 'h1') { title = hastToString(node).trim(); continue; }
    if (node.type === 'element' && node.tagName === 'h2') {
      parts.push({ id: String(node.properties?.id ?? ''), text: hastToString(node).trim(), html: '', toc: [], anchors: new Set(), chunks: [], nodes: [node] });
      continue;
    }
    (parts.length ? parts[parts.length - 1].nodes : pre).push(node);
  }
  for (const p of parts) {
    let cur: SearchChunk = { title: p.text, anchor: p.id, text: '' };
    p.chunks.push(cur);
    for (const node of p.nodes) {
      if (node.type !== 'element' && node.type !== 'text') continue;
      if (node.type === 'element' && /^h[2-4]$/.test(node.tagName)) p.anchors.add(String(node.properties?.id ?? ''));
      if (node.type === 'element') visit(node, 'element', (h: Element) => { if (/^h[2-4]$/.test(h.tagName)) p.anchors.add(String(h.properties?.id ?? '')); });
      if (node.type === 'element' && node.tagName === 'h3') {
        const t = { id: String(node.properties?.id ?? ''), text: hastToString(node).trim() };
        p.toc.push(t);
        cur = { title: t.text, anchor: t.id, text: '' };
        p.chunks.push(cur);
        continue;
      }
      if (node.type === 'element' && node.tagName === 'h2') continue;
      cur.text += ' ' + hastToString(node);
    }
    for (const c of p.chunks) c.text = c.text.replace(/\s+/g, ' ').trim();
    p.html = stringify(p.nodes);
  }
  return {
    title,
    introHtml: stringify(pre),
    parts: parts.map(({ nodes: _n, ...rest }) => rest),
    tagCells: collectTagCells(tree.children),
  };
}

/**
 * Render Markdown to HTML. Without a context it only collects headings and tag
 * cells (the first pass used to build the link index).
 */
export function render(md: string, ctx: LinkContext | null, promote = false): Rendered {
  const tree = hastFor(md, ctx, promote);
  const toc: TocItem[] = [];
  const anchors = new Map<string, string>();
  const tagCells: string[] = [];
  visit(tree, 'element', (node: Element) => {
    if (/^h[2-4]$/.test(node.tagName)) {
      const id = String(node.properties?.id ?? '');
      const text = hastToString(node).trim();
      anchors.set(id, text);
      if (node.tagName === 'h2') toc.push({ id, text });
    }
    if (node.tagName === 'tr') {
      const firstCell = node.children.find((c) => isEl(c, 'td'));
      if (firstCell) {
        const t = hastToString(firstCell).trim();
        if (/^\[[^\]]+\]$/.test(t)) tagCells.push(t.slice(1, -1));
      }
    }
    // Bold bracketed terms, such as **[FLAG: Contradicts prompt]**, are tags too.
    if (node.tagName === 'strong') {
      const t = hastToString(node).trim();
      if (/^\[[^\]]+\]$/.test(t)) tagCells.push(t.slice(1, -1));
    }
  });
  // Search chunks: one per h2 (the text before the first h2 belongs to the page).
  const chunks: SearchChunk[] = [];
  let cur: SearchChunk = { title: '', anchor: '', text: '' };
  for (const node of tree.children) {
    if (node.type === 'element' && node.tagName === 'h2') {
      if (cur.text.trim() || cur.title) chunks.push(cur);
      cur = { title: hastToString(node).trim(), anchor: String(node.properties?.id ?? ''), text: '' };
      continue;
    }
    if (node.type === 'element' || node.type === 'text') cur.text += ' ' + hastToString(node);
  }
  chunks.push(cur);
  for (const c of chunks) c.text = c.text.replace(/\s+/g, ' ').trim();
  const html = ctx ? unified().use(rehypeStringify).stringify(tree) : '';
  return { html, toc, chunks: chunks.filter((c) => c.text || c.title), anchors, tagCells };
}
