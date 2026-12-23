/* Beekeeper Hub · the "New" window. It opens on Home, once, says what is new and leads there. Closed, a bee flies to where
   the new thing lives and lights it up, so it is easy to find next time.
   What it says is `announce` in content/site.json. A new `id` shows it to everyone again; after `until` it stops, and so
   do the small "New" tags. What was seen is remembered in this browser only. */
(function (root) {
  'use strict';
  const BH = root.BH, esc = BH.esc, I = BH.icon, P = BH.PAGES, doc = root.document, N = BH.data.site.announce, KEY = 'beekeeper-hub:news';

  /* The id once the window was closed, and "used" once the new page was opened. */
  let mem = '';
  const had = () => { try { return root.localStorage.getItem(KEY) || mem; } catch (e) { return mem; } };
  const keep = (v) => { mem = v; try { root.localStorage.setItem(KEY, v); } catch (e) { /* storage off: for this visit only */ } };
  const live = () => !!N && !!P[N.route] && new Date().toISOString().slice(0, 10) <= N.until;
  const told = () => had().split(' ')[0] === N.id, used = () => had() === N.id + ' used';

  /* The Video splitter at work: a strip of film, cut where the bee flies, and each piece drops into a jar of its own. */
  const piece = (k) => {
    const shape = ['M8 0H96V46H8a8 8 0 0 1-8-8V8a8 8 0 0 1 8-8z', 'M0 0H96V46H0z', 'M0 0H88a8 8 0 0 1 8 8V38a8 8 0 0 1-8 8H0z'][k];
    const holes = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => `M${4 + i * 12} 3.5h5v4h-5zM${4 + i * 12} 38.5h5v4h-5z`).join('');
    const shot = (x, two) => `<rect class="vs-shot${two ? ' two' : ''}" x="${x}" y="11" width="39" height="24" rx="3"/><path class="nw-chat" d="M${x + 6} 18h15M${x + 17} 27h16"/>`;
    return `<g transform="translate(${36 + k * 96} 26)"><g class="nw-piece" style="--k:${k}"><path class="nw-tape" d="${shape}"/><path class="vs-holes" d="${holes}"/>${shot(6, k % 2)}${shot(51, !(k % 2))}</g></g>`;
  };
  const jar = (k) => `<g transform="translate(${58 + k * 96} 112)"><g style="--k:${k}">
      <g clip-path="url(#nw-in)"><rect class="nw-air" y="12" width="52" height="48"/><path class="nw-honey" d="M0 27c9-5 17 4 26 0s17-5 26 0v36H0z"/></g>
      <rect class="nw-glass" x="1.5" y="12" width="49" height="48" rx="12"/><path class="nw-shine" d="M10 25v13"/><rect class="nw-lid" x="6" y="3" width="40" height="10" rx="5"/>
      <rect class="nw-no" x="16" y="31" width="20" height="19" rx="5.5"/><text x="26" y="45.2">${k + 1}</text>
      <g class="nw-ok"><circle cx="48" cy="15" r="9.5"/><path d="m43.8 15.3 2.9 2.9 5-5.7"/></g></g></g>`;
  const snip = (k) => `<g transform="translate(${132 + k * 96} 49)"><g class="nw-snip" style="--k:${k}"><circle r="15"/>${I('scissors', 18).replace('<svg ', '<svg x="-9" y="-9" ')}</g></g>`;
  const SCENE = {
    splitter: () => `<svg class="nw-scene" viewBox="0 0 360 180" focusable="false"><clipPath id="nw-in"><rect x="1.5" y="12" width="49" height="48" rx="12"/></clipPath>${[0, 1, 2].map(jar).join('')}${[0, 1, 2].map(piece).join('')}${[0, 1].map(snip).join('')}</svg>`
  };
  /* Anything else that is new: its own icon in a cell of the honeycomb. */
  const cell = () => `<span class="nw-cell"><svg viewBox="0 0 100 112" focusable="false"><path d="M50 4 95 30v52L50 108 5 82V30z"/></svg>${I(P[N.route].icon, 44)}</span>`;

  let d = null, t = 0;
  function open() {
    d = BH.h(`<dialog class="news" aria-labelledby="nw-t" aria-describedby="nw-d"><div class="nw" tabindex="-1">
        <div class="nw-art" aria-hidden="true">${(SCENE[N.route] || cell)()}<span class="nw-bee">${BH.art.bee()}</span></div>
        <span class="nw-tag">${I('sparkle', 16)} New</span>
        <button type="button" class="nw-x" data-nw aria-label="Close">${I('x', 20)}</button>
        <div class="nw-b"><h2 id="nw-t">${esc(N.title)}</h2><p id="nw-d">${BH.rich(N.text)}</p>
          <div class="nw-go"><a class="btn pri big" href="#${esc(N.route)}">${I(P[N.route].icon, 20)} ${esc(N.button)}</a><button type="button" class="btn big" data-nw>Got it</button></div>
          <small>${esc(N.where)}</small></div></div></dialog>`);
    doc.body.appendChild(d);
    d.addEventListener('cancel', (e) => { e.preventDefault(); close(true); });
    d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('[data-nw]')) close(true); else if (e.target.closest('a')) close(false); });
    d.showModal();
    BH.$('.nw', d).focus({ preventScroll: true });
  }
  function close(show) {
    const x = d;
    if (!x) return;
    d = null;
    if (!told()) keep(N.id);
    const from = BH.$('.nw-bee', x).getBoundingClientRect();
    x.classList.add('closing');
    setTimeout(() => { x.close(); x.remove(); if (show) lead(from); }, BH.reduced() ? 0 : 170);
  }

  /* The bee flies from the window to its button: the top bar's, or on a phone Home's own, brought fully into view if it
     is just past the edge. */
  function lead(from) {
    const to = BH.$$(`.top-links a[href="#${N.route}"], .h-cta a[href="#${N.route}"]`).filter((a) => a.offsetWidth)[0];
    if (!to) return;
    const past = () => { const r = to.getBoundingClientRect(), bar = BH.$('#tabs'), end = root.innerHeight - (bar ? bar.offsetHeight : 0); return r.top < 0 ? r.top : Math.max(0, r.bottom + 14 - end); };
    if (Math.abs(past()) > root.innerHeight * 0.6) return;
    if (past()) root.scrollBy(0, past());
    const glow = () => { to.classList.add('nw-lit'); setTimeout(() => to.classList.remove('nw-lit'), 3400); };
    const b = to.getBoundingClientRect(), size = 46, high = b.top < 60;
    const x0 = from.left, y0 = from.top, x1 = b.left + b.width / 2 - size / 2, y1 = high ? b.bottom - 8 : b.top - size * 0.7, side = x1 < x0 ? -1 : 1;
    const bee = BH.h(`<span class="nw-fly" aria-hidden="true">${BH.art.bee()}</span>`);
    if (BH.reduced() || !bee.animate) { glow(); return; }
    doc.body.appendChild(bee);
    const at = (x, y, o, k) => ({ transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scaleX(${side})`, opacity: o, offset: k });
    const way = [];
    for (let i = 0; i <= 30; i++) {
      const p = i / 30, e = p < 0.5 ? 2 * p * p : 1 - 2 * (1 - p) * (1 - p), up = Math.sin(e * Math.PI);
      way.push(at(x0 + (x1 - x0) * e, y0 + (y1 - y0) * e - up * (high ? -56 : 56) + Math.sin(p * Math.PI * 7) * 7 * (1 - p), 1, p * 0.42));
    }
    for (let i = 1; i <= 8; i++) way.push(at(x1, y1 + (i % 2 ? 3 : 0), 1, 0.42 + i * 0.055));
    way.push(at(x1 + side * 130, y1 + (high ? 90 : -90), 0, 1));
    const f = bee.animate(way, { duration: 3400, easing: 'linear', fill: 'both' });
    f.onfinish = f.oncancel = () => bee.remove();
    setTimeout(() => { if (!to.isConnected) return; glow(); BH.burst(to, 12); }, 3400 * 0.42);
  }

  BH.news = {
    /* The small "New" beside its name in a menu or on Home, until the page was opened. */
    tag: (id) => (live() && id === N.route && !used() ? '<em class="tag-new">New</em>' : ''),
    /* Every page the hub opens passes here (src/main.js). On Home the window waits a moment, and never opens over another
       window or while someone types. */
    page(id) {
      clearTimeout(t);
      if (!live()) return;
      if (d && id !== 'home') close(false);
      if (id === N.route && !used()) { keep(N.id + ' used'); BH.$$('.tag-new').forEach((x) => x.remove()); }
      if (id !== 'home' || told()) return;
      t = setTimeout(() => { if (!d && !doc.querySelector('dialog[open]') && !/^(INPUT|TEXTAREA|SELECT)$/.test((doc.activeElement || {}).tagName || '')) open(); }, 900);
    }
  };
})(window);
