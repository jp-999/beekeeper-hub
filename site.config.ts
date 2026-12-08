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
  | 'hiveTool'
  | 'hiveToolVideo';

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
  updated: '2026-12-08',
  links: {
    guidelines: {
      status: 'ready',
      value: 'https://app.outlier.ai/projects/6b1060cf9664f0af4cb0c447/guidelines',
    },
    launchThread: {
      status: 'placeholder',
      note: 'Launch thread: “Welcome to Beekeeper! Your guide to the first mobile batch”',
    },
    threadsHub: { status: 'ready', value: 'https://community.outlier.ai/c/beekeepers/19645' },
    warRoom: { status: 'ready', value: 'https://meet.google.com/nmj-vgss-ohb' },
    community: { status: 'ready', value: 'https://community.outlier.ai/chat/c/beekeeper-channel/961450' },
    hiveTool: { status: 'ready', value: 'https://jp-999.github.io/hive-tool/?project=beekeeper' },
    hiveToolVideo: { status: 'ready', value: 'https://static.remotasks.com/uploads/6b1060cf9664f0af4cb0c447/Screen%20Recording%202026-12-08%20at%2010.15.55.mov' },
  },
  qms: [
    // Carried over from the Beehive CBs hub (Hiro dropped). Roles kept generic for this
    // batch; tell me each QM's CA/AU focus and I'll refine. Handles should be re-checked.
    { name: 'Huan Francischinelli', role: 'QM', hours: '5 AM – 1 PM PST', contact: '@Huan_QM', contactUrl: 'https://community.outlier.ai/u/Huan_QM' },
    { name: 'Yash Attri', role: 'QM', hours: '2:30 AM – 10:30 AM PST (3 PM – 11 PM IST)', contact: '@yash_attri_qmo_code', contactUrl: 'https://community.outlier.ai/u/yash_attri_qmo_code' },
    { name: 'Jayanth Peddi', role: 'QM', hours: '12 PM – 8 PM IST', contact: '@Jayanth_Peddi_QM', contactUrl: 'https://community.outlier.ai/u/Jayanth_Peddi_QM' },
    { name: 'Davide Sell', role: 'QM', hours: 'Mon–Fri 10 AM – 7 PM KST (6 PM – 3 AM PST), some weekend hours', contact: '@Davide_QMO_IT', contactUrl: 'https://community.outlier.ai/u/Davide_QMO_IT' },
    { name: 'Anne Mulgrave', role: 'QM', hours: '8 AM – 4 PM EST', contact: '@anne_m-qm', contactUrl: 'https://community.outlier.ai/u/anne_m-qm' },
    { name: 'Andy Diep', role: 'QM', hours: '9 AM – 5 PM UTC-6 (roughly)', contact: '@andy.d-qm', contactUrl: 'https://community.outlier.ai/u/andy.d-qm' },
    // New Beekeeper QMs go here — see BEEKEEPER-HUB-NEEDS.md for the fields I need per QM.
  ],
};

/** The address for a link key, or null while it is a placeholder. */
export function linkHref(key: LinkKey): string | null {
  const l = siteConfig.links[key];
  return l && l.status === 'ready' ? l.value : null;
}
