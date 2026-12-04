/**
 * How the hub is organized: the top navigation, the cards on the home page and the
 * pages that show one section of the guidelines on its own. Labels and descriptions
 * live in messages/en.json; page text lives in content/source/*.md.
 */

/** Pages that show one section of content/source/guidelines.md on its own. */
export const FEATURED = {
  taxonomy: { section: 6, href: '/taxonomy/' },
  examples: { section: 12, href: '/examples/' },
  easyFixes: { section: 13, href: '/easy-fixes/' },
  checklist: { section: 14, href: '/checklist/' },
} as const;

export type PageKey =
  | 'start' | 'updates' | 'guide' | 'taxonomy' | 'examples' | 'easyFixes' | 'checklist' | 'contact';

export const PAGE_HREF: Record<PageKey, `/${string}`> = {
  start: '/start/',
  updates: '/updates/',
  guide: '/guidelines/',
  taxonomy: FEATURED.taxonomy.href,
  examples: FEATURED.examples.href,
  easyFixes: FEATURED.easyFixes.href,
  checklist: FEATURED.checklist.href,
  contact: '/contact/',
};

/** The dropdown menus in the top navigation, in order. */
export const NAV_GROUPS: { id: 'start' | 'task' | 'quality' | 'help'; items: PageKey[] }[] = [
  { id: 'start', items: ['start', 'updates'] },
  { id: 'task', items: ['guide', 'taxonomy'] },
  { id: 'quality', items: ['examples', 'easyFixes', 'checklist'] },
  { id: 'help', items: ['contact'] },
];

/** The cards on the home page ("Hub sections"), in order, with their icons. */
export const HOME_CARDS: { key: PageKey | 'warRoom'; icon: string }[] = [
  { key: 'start', icon: '🚀' },
  { key: 'guide', icon: '📋' },
  { key: 'taxonomy', icon: '🏷️' },
  { key: 'examples', icon: '📝' },
  { key: 'easyFixes', icon: '🛠️' },
  { key: 'checklist', icon: '✅' },
  { key: 'updates', icon: '📣' },
  { key: 'warRoom', icon: '🚨' },
  { key: 'contact', icon: '📬' },
];

/** The three buttons in the home page hero. */
export const HERO_CTAS: PageKey[] = ['guide', 'taxonomy', 'examples'];

/** Shown when the search box is empty. */
export const POPULAR: PageKey[] = ['start', 'guide', 'taxonomy', 'examples', 'easyFixes', 'checklist', 'contact'];
