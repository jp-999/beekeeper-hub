/** Small inline icons used by the top bar and menus. */

export function SearchIcon({ size = 17 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-3.5-3.5" />
    </svg>
  );
}

/** The hive logo in the top bar. */
export function HiveLogo() {
  return (
    <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true">
      <g fill="currentColor">
        <path className="cell" d="M4.6 10.6 8.4 5.4h15.2l3.8 5.2z" />
        <rect className="cell" x="6" y="12" width="20" height="7" rx="1.4" opacity=".55" />
        <rect className="cell" x="6" y="20.2" width="20" height="7" rx="1.4" opacity=".85" />
        <rect x="12.6" y="24.6" width="6.8" height="1.6" rx=".8" fill="var(--panel)" />
        <rect x="7" y="28.4" width="18" height="1.8" rx=".9" opacity=".45" />
      </g>
    </svg>
  );
}

/** One bee, drawn with CSS classes so it follows the theme. Wings flap via CSS. */
export function Bee({ id, slow = false }: { id: string; slow?: boolean }) {
  const flap = slow ? 'bz-flap slow' : 'bz-flap';
  return (
    <svg className="bz" viewBox="-30 -30 64 50" aria-hidden="true" focusable="false">
      <g className={flap}><ellipse className="bz-w" cx="-3" cy="-13" rx="9" ry="13" transform="rotate(-24 -3 -13)" /></g>
      <g className={flap}><ellipse className="bz-w" cx="7" cy="-12" rx="7.5" ry="11" transform="rotate(18 7 -12)" /></g>
      <path className="bz-st" d="M-19 2.5 L-27 5 L-19 7.5 Z" />
      <clipPath id={id}><ellipse cx="0" cy="4" rx="19.5" ry="13" /></clipPath>
      <ellipse className="bz-b" cx="0" cy="4" rx="19.5" ry="13" />
      <g clipPath={`url(#${id})`}>
        <rect className="bz-s" x="-11" y="-12" width="5.5" height="32" />
        <rect className="bz-s" x="-0.5" y="-12" width="5.5" height="32" />
        <rect className="bz-s" x="10" y="-12" width="5" height="32" />
      </g>
      <circle className="bz-h" cx="20" cy="1" r="9" />
      <circle className="bz-e" cx="23.6" cy="-1.2" r="2.3" />
      <path className="bz-a" d="M22.5 -7 C 24.5 -15, 29 -18, 32 -16.5" />
      <path className="bz-a" d="M17.5 -8 C 16.5 -17, 20 -22, 24 -22.5" />
    </svg>
  );
}

/** The same bee as an HTML string, for bees added from scripts (celebrations). */
let beeN = 0;
export function beeMarkup(): string {
  const id = 'bzx' + ++beeN;
  return (
    '<svg class="bz" viewBox="-30 -30 64 50" aria-hidden="true" focusable="false">' +
    '<g class="bz-flap"><ellipse class="bz-w" cx="-3" cy="-13" rx="9" ry="13" transform="rotate(-24 -3 -13)"/></g>' +
    '<g class="bz-flap"><ellipse class="bz-w" cx="7" cy="-12" rx="7.5" ry="11" transform="rotate(18 7 -12)"/></g>' +
    '<path class="bz-st" d="M-19 2.5 L-27 5 L-19 7.5 Z"/>' +
    `<clipPath id="${id}"><ellipse cx="0" cy="4" rx="19.5" ry="13"/></clipPath>` +
    '<ellipse class="bz-b" cx="0" cy="4" rx="19.5" ry="13"/>' +
    `<g clip-path="url(#${id})"><rect class="bz-s" x="-11" y="-12" width="5.5" height="32"/><rect class="bz-s" x="-0.5" y="-12" width="5.5" height="32"/><rect class="bz-s" x="10" y="-12" width="5" height="32"/></g>` +
    '<circle class="bz-h" cx="20" cy="1" r="9"/><circle class="bz-e" cx="23.6" cy="-1.2" r="2.3"/>' +
    '<path class="bz-a" d="M22.5 -7 C 24.5 -15, 29 -18, 32 -16.5"/><path class="bz-a" d="M17.5 -8 C 16.5 -17, 20 -22, 24 -22.5"/>' +
    '</svg>'
  );
}
