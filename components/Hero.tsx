import Link from 'next/link';
import BeeField from './BeeField';
import { m } from '@/lib/messages';

/* The apiary: three hives on a meadow, one per agent, with lavender and daisies. */
const lav = (x: number, y: number, s = 1) => `<use href="#bk-lav" transform="translate(${x} ${y}) scale(${s})"/>`;
const dz = (x: number, y: number, s = 1) => `<use href="#bk-dz" transform="translate(${x} ${y}) scale(${s})"/>`;
const gt = (x: number, y: number, s = 1) => `<use href="#bk-gt" transform="translate(${x} ${y}) scale(${s})"/>`;
const hive = (x: number, k: string) => `<use href="#bk-hive" x="${x}" y="306" style="--hv:var(--ag-${k});--hvs:var(--ag-${k}-s)"/>`;
const pill = (x: number, w: number, k: string, name: string) =>
  `<g class="nm ${k}"><rect x="${x - w / 2}" y="320" width="${w}" height="28" rx="14"/><text x="${x}" y="334.5">${name}</text></g>`;

const SCENE = (label: string) =>
  `<svg class="scene" viewBox="0 0 460 360" preserveAspectRatio="xMidYMax slice" role="img" aria-label="${label}">` +
  '<defs>' +
  '<g id="bk-hive">' +
  '<ellipse cx="5" cy="0" rx="52" ry="6" style="fill:var(--shade)"/>' +
  '<rect x="45" y="-19" width="5" height="15" style="fill:var(--wood-d)" opacity=".7"/>' +
  '<rect x="-35" y="-17" width="6" height="17" rx="1" style="fill:var(--wood-d)"/><rect x="29" y="-17" width="6" height="17" rx="1" style="fill:var(--wood-d)"/>' +
  '<path d="M41 -23l8 -5v6l-8 5z" style="fill:var(--wood-d)"/><rect x="-41" y="-23" width="82" height="6" rx="1.5" style="fill:var(--wood)"/>' +
  '<rect x="-37" y="-56" width="74" height="33" rx="1.5" style="fill:var(--hv)"/><path d="M37 -56l8 -5v33l-8 5z" style="fill:var(--hvs)"/>' +
  '<rect x="-37" y="-89" width="74" height="33" rx="1.5" style="fill:var(--hv)"/><path d="M37 -89l8 -5v33l-8 5z" style="fill:var(--hvs)"/>' +
  '<rect x="-37" y="-57" width="74" height="2.2" fill="rgba(0,0,0,.13)"/>' +
  '<rect x="-11" y="-78" width="22" height="5" rx="2.5" fill="rgba(30,20,10,.26)"/><rect x="-11" y="-45" width="22" height="5" rx="2.5" fill="rgba(30,20,10,.26)"/>' +
  '<rect x="-15" y="-29" width="30" height="4" rx="2" style="fill:var(--slot)"/>' +
  '<g style="stroke:var(--roof-line)" stroke-width="1" stroke-linejoin="round">' +
  '<rect x="-42" y="-102" width="84" height="13" rx="2" style="fill:var(--roof)"/>' +
  '<path d="M-42 -102l9 -6h84l-9 6z" style="fill:var(--roof-t)"/><path d="M42 -102l9 -6v13l-9 6z" style="fill:var(--roof-s)"/>' +
  '</g>' +
  '</g>' +
  '<g id="bk-lav">' +
  '<path d="M0 0C-1 -10 -3 -17 -6 -25M0 0C0 -11 1 -19 2 -29M0 0C2 -8 5 -15 9 -21" fill="none" style="stroke:var(--grass)" stroke-width="1.5" stroke-linecap="round"/>' +
  '<g style="fill:var(--lav)"><ellipse cx="-6.4" cy="-27" rx="2.1" ry="3.3"/><ellipse cx="-7.4" cy="-35.6" rx="1.9" ry="3"/><ellipse cx="2.1" cy="-31" rx="2.1" ry="3.3"/><ellipse cx="2.5" cy="-40" rx="1.9" ry="3"/><ellipse cx="9.6" cy="-23" rx="2" ry="3.2"/><ellipse cx="11.2" cy="-31.4" rx="1.8" ry="2.8"/></g>' +
  '<g style="fill:var(--lav-2)"><ellipse cx="-6.9" cy="-31.3" rx="2" ry="3.1"/><ellipse cx="-7.8" cy="-39.6" rx="1.6" ry="2.5"/><ellipse cx="2.3" cy="-35.5" rx="2" ry="3.1"/><ellipse cx="2.7" cy="-44" rx="1.6" ry="2.5"/><ellipse cx="10.4" cy="-27.2" rx="1.9" ry="3"/></g>' +
  '</g>' +
  '<g id="bk-dz">' +
  '<path d="M0 0V10" style="stroke:var(--grass)" stroke-width="1.4" stroke-linecap="round"/>' +
  '<g style="fill:var(--petal);stroke:var(--petal-s)" stroke-width=".6">' +
  [0, 60, 120, 180, 240, 300].map((a) => `<ellipse cx="0" cy="-4" rx="1.9" ry="3.4" transform="rotate(${a})"/>`).join('') +
  '</g>' +
  '<circle r="2.3" style="fill:var(--disc)"/>' +
  '</g>' +
  '<g id="bk-gt"><path d="M-6 0Q-5 -7 -8 -12M0 0Q0 -9 1 -14M6 0Q6 -7 10 -10" fill="none" style="stroke:var(--grass)" stroke-width="1.7" stroke-linecap="round"/></g>' +
  '</defs>' +
  '<path d="M-10 238C60 208 140 214 220 228C300 242 380 206 470 216V360H-10Z" style="fill:var(--hill-b)"/>' +
  '<path d="M-10 284C80 264 170 278 250 272C330 266 400 254 470 264V360H-10Z" style="fill:var(--hill-f)"/>' +
  gt(28, 268, 0.8) + gt(208, 262, 0.8) + gt(430, 252, 0.8) +
  dz(18, 296, 0.9) + dz(178, 298, 0.8) + dz(452, 288, 0.9) + dz(306, 296, 0.75) +
  hive(105, 'g') + hive(237, 'm') + hive(369, 'd') +
  lav(36, 314, 1.05) + lav(174, 314, 0.95) + lav(306, 316, 0.95) + lav(440, 314, 1.05) +
  gt(64, 307, 0.9) + gt(146, 309, 0.9) + gt(196, 308, 0.85) + gt(278, 309, 0.9) + gt(330, 308, 0.85) + gt(412, 309, 0.9) +
  dz(150, 316, 0.8) + dz(286, 318, 0.75) + dz(16, 334, 0.85) + dz(446, 338, 0.85) + dz(188, 340, 0.7) + dz(318, 342, 0.7) +
  pill(105, 128, 'g', 'Agent Gemini') + pill(237, 72, 'm', 'Muse') + pill(369, 66, 'd', 'Dots') +
  '</svg>';

export default function Hero({ ctas }: { ctas: { href: string; label: string }[] }) {
  const h = m.hero;
  return (
    <section className="hero" aria-label={h.eyebrow}>
      {/* Hexagon outlines and rising pollen (decorative) */}
      <svg className="hero-hex one" viewBox="0 0 120 140" aria-hidden="true"><polygon points="60,10 110,35 110,85 60,110 10,85 10,35" /></svg>
      <svg className="hero-hex two" viewBox="0 0 80 92" aria-hidden="true"><polygon points="40,6 73,24 73,60 40,78 7,60 7,24" /></svg>
      <span className="hero-pollen" aria-hidden="true" style={{ left: '58%', bottom: '12%', animationDelay: '0s' }} />
      <span className="hero-pollen" aria-hidden="true" style={{ left: '76%', bottom: '6%', animationDelay: '2.4s' }} />
      <span className="hero-pollen" aria-hidden="true" style={{ left: '90%', bottom: '16%', animationDelay: '4.6s' }} />

      <div className="hero-copy">
        <p className="hero-eyebrow">{h.eyebrow}</p>
        <h1 className="hero-title">{h.titleStart}<span>{h.titleEnd}</span></h1>
        <p className="hero-intro">{h.intro}</p>
        <div className="hero-ctas">
          {ctas.map((c, i) => (
            <Link key={c.href} className={'cta' + (i === 0 ? ' pri' : '')} href={c.href}>{c.label}</Link>
          ))}
        </div>
      </div>

      <div className="hero-art">
        <div style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: SCENE(h.sceneLabel) }} />
        <BeeField n={3} bounds={[0.1, 0.04, 0.92, 0.4]} size={30} />
      </div>
    </section>
  );
}
