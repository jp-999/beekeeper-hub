/**
 * Links and contacts for the Beekeeper Hub. This is the one place to update them.
 *
 * A value the team hasn't supplied yet is a 'placeholder': the hub shows its name as
 * plain text with a "not published yet" note, never a broken link. When the real
 * value is known, change it to { status: 'ready', value: 'https://…' }.
 *
 * In any Markdown file, [link text](config:warRoom) links to the matching entry below.
 */

/** A value the team hasn't supplied yet. A 'placeholder' can never become a link. */
export type Placeholder<T> =
  | { status: 'placeholder'; note: string }
  | { status: 'ready'; value: T };

export interface QM {
  name: string;
  /** For example "QM · Canada tasks". */
  role?: string;
  /** For example "Mon–Fri 9 AM – 5 PM ET". */
  hours?: string;
  /** Where to reach them, as shown (for example a community handle). */
  contact?: string;
  /** Optional link for `contact`. */
  contactUrl?: string;
}

export type LinkKey =
  | 'guidelines'
  | 'launchThread'
  | 'threadsHub'
  | 'warRoom'
  | 'community'
  | 'reimbursementForm';

interface SiteConfig {
  name: string;
  /** Shown in the footer as "Updated 4 Dec 2026". Use YYYY-MM-DD. */
  updated: string;
  links: Record<LinkKey, Placeholder<string>>;
  /** Your QMs, shown on the Help & contacts page. Leave empty until known. */
  qms: QM[];
}

export const siteConfig: SiteConfig = {
  name: 'Beekeeper Hub',
  updated: '2026-12-04',
  links: {
    guidelines: {
      status: 'ready',
      value: 'https://app.outlier.ai/projects/6b1060cf9664f0af4cb0c447/guidelines',
    },
    launchThread: {
      status: 'placeholder',
      note: 'Launch thread: “Welcome to Beekeeper! Your guide to the first mobile batch”',
    },
    threadsHub: { status: 'placeholder', note: 'Beekeeper threads hub' },
    warRoom: { status: 'placeholder', note: 'War room' },
    community: { status: 'placeholder', note: 'Community' },
    reimbursementForm: { status: 'placeholder', note: 'Reimbursement form or channel' },
  },
  qms: [
    // { name: 'First Last', role: 'QM · Canada tasks', hours: 'Mon–Fri 9 AM – 5 PM ET', contact: '@handle', contactUrl: 'https://…' },
  ],
};

/** The address for a link key, or null while it is a placeholder. */
export function linkHref(key: LinkKey): string | null {
  const l = siteConfig.links[key];
  return l && l.status === 'ready' ? l.value : null;
}
