export interface TocItem {
  id: string;
  text: string;
}

/** A piece of a page for search: the text under one h3 heading. */
export interface SearchChunk {
  title: string;
  anchor: string;
  text: string;
}

export interface SectionRef {
  n: number;
  /** The id of the section's heading in the task guide. */
  id: string;
  title: string;
  /** Every heading id in the section. */
  anchors: Set<string>;
}

/** What the Markdown renderer needs to turn section:/config: links and tags into the right markup. */
export interface LinkContext {
  /** File being rendered, for warnings. */
  file: string;
  /** Guideline section being rendered, or null for hub pages. */
  current: number | null;
  sections: Map<number, SectionRef>;
  /** Lower-cased sub-section title → where it lives. */
  subsections: Map<string, { section: number; anchor: string }>;
  /** Lower-cased tag names (without brackets) from the taxonomy and category tables. */
  tags: Set<string>;
  notPublished: string;
  /** Where section n (or one of its headings) lives, without the base path. */
  href: (n: number, anchor?: string) => string | null;
}

/** One entry of the search index (kept short: it is shipped to the browser). */
export interface SearchEntry {
  /** Title */
  t: string;
  /** Where it lives, e.g. "§6 The issue taxonomy" */
  p: string;
  /** URL path, without the base path */
  u: string;
  /** Plain text */
  x: string;
  /** Accent: run, rate, rank or hub */
  w: string;
}
