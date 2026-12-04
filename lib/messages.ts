import en from '@/messages/en.json';

/** All interface text. Edit messages/en.json to change it. */
export const m = en;

/** Fill {name} slots: fmt('{n} of {total}', { n: 3, total: 9 }) → "3 of 9". */
export function fmt(s: string, vars: Record<string, string | number>): string {
  return s.replace(/\{(\w+)\}/g, (_, k: string) => (k in vars ? String(vars[k]) : `{${k}}`));
}

/** "2026-12-04" → "4 Dec 2026". */
export function fmtDate(iso: string): string {
  const d = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!d) return iso;
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${Number(d[3])} ${months[Number(d[2]) - 1]} ${d[1]}`;
}
