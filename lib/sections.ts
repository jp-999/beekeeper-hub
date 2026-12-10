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
  | 'start' | 'onboarding' | 'updates' | 'guide' | 'taxonomy' | 'taskSimulation' | 'examples' | 'easyFixes' | 'commonErrors' | 'qcGuide' | 'checklist' | 'troubleshooting' | 'contact';

export const PAGE_HREF: Record<PageKey, `/${string}`> = {
  start: '/start/',
  onboarding: '/onboarding/',
  updates: '/updates/',
  guide: '/guidelines/',
  taxonomy: FEATURED.taxonomy.href,
  taskSimulation: '/task-simulation/',
  examples: FEATURED.examples.href,
  easyFixes: FEATURED.easyFixes.href,
  commonErrors: '/common-errors/',
  qcGuide: '/qc-guide/',
  checklist: FEATURED.checklist.href,
  troubleshooting: '/troubleshooting/',
  contact: '/contact/',
};

/** The dropdown menus in the top navigation, in order. */
export const NAV_GROUPS: { id: 'start' | 'task' | 'quality' | 'help'; items: PageKey[] }[] = [
  { id: 'start', items: ['start', 'onboarding', 'updates'] },
  { id: 'task', items: ['guide', 'taxonomy', 'taskSimulation'] },
  { id: 'quality', items: ['examples', 'easyFixes', 'commonErrors', 'qcGuide', 'checklist', 'troubleshooting'] },
  { id: 'help', items: ['contact'] },
];

/** The cards on the home page ("Hub sections"), in order, with their icons. */
export const HOME_CARDS: { key: PageKey | 'warRoom' | 'hiveTool'; icon: string }[] = [
  { key: 'hiveTool', icon: '🐝' },
  { key: 'start', icon: '🚀' },
  { key: 'onboarding', icon: '🎓' },
  { key: 'guide', icon: '📋' },
  { key: 'taxonomy', icon: '🏷️' },
  { key: 'taskSimulation', icon: '🧭' },
  { key: 'examples', icon: '📝' },
  { key: 'easyFixes', icon: '🛠️' },
  { key: 'commonErrors', icon: '⚠️' },
  { key: 'qcGuide', icon: '🔍' },
  { key: 'checklist', icon: '✅' },
  { key: 'troubleshooting', icon: '🧰' },
  { key: 'updates', icon: '📣' },
  { key: 'warRoom', icon: '🚨' },
  { key: 'contact', icon: '📬' },
];

/** The three buttons in the home page hero. */
export const HERO_CTAS: PageKey[] = ['guide', 'taxonomy', 'examples'];

/** Shown when the search box is empty. */
export const POPULAR: PageKey[] = ['start', 'onboarding', 'guide', 'taxonomy', 'taskSimulation', 'examples', 'easyFixes', 'commonErrors', 'qcGuide', 'checklist', 'troubleshooting', 'contact'];
