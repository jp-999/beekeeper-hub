/* Beekeeper Hub · layout, routes (#page or #page with a section), search. */
(function (root) {
  'use strict';
  const BH = root.BH, esc = BH.esc, I = BH.icon, D = BH.data, doc = root.document;
  const P = BH.PAGES;
  const groupOf = (id) => BH.GROUPS.filter((g) => g.pages.indexOf(id) >= 0 || (P[id] && P[id].group === g.id))[0] || BH.GROUPS[0];
  const navName = (id) => (P[id] && (P[id].nav || P[id].title)) || id;

  /* ---------- the frame ---------- */
  const app = BH.$('#app');
  const ht = BH.link('hiveTool'), wr = BH.link('warRoom');
  app.innerHTML = `
    <header class="top"><div class="top-in">
      <a class="brand" href="#home" aria-label="Beekeeper Hub, home">${BH.logo()}<span>Beekeeper Hub</span></a>
      <div class="top-search" role="search">${I('search', 20)}<input id="q" type="search" placeholder="Search the hub" aria-label="Search the hub" autocomplete="off" aria-controls="sr" aria-expanded="false"><kbd>/</kbd><div class="sr" id="sr" role="listbox" hidden></div></div>
      ${D.faq && D.faq.entries.length ? `<a class="btn pri top-faq" href="#faq" data-faq-open title="FAQ: type your problem, get the answer (press ?)" aria-label="FAQ: type your problem and get the answer">${I('faq', 19)}<span>FAQ</span></a>` : ''}
      <nav class="top-links" aria-label="Quick links">${ht ? BH.ext(ht.url, `${I('hive', 18)}<span>Hive Tool</span>`, 'btn ghost') : ''}${wr ? BH.ext(wr.url, `${I('meet', 18)}<span>War Room</span>`, 'btn') : ''}</nav>
      <button class="theme-btn" id="theme" type="button">${I('moon', 20).replace('<svg ', '<svg class="ic-moon" ')}${I('sun', 20).replace('<svg ', '<svg class="ic-sun" ')}</button>
    </div></header>
    <nav class="chips" id="chips" aria-label="Pages in this section"></nav>
    <div class="shell">
      <nav class="rail" id="rail" aria-label="Hub sections"></nav>
      <main class="main" id="main-content" tabindex="-1"><div id="view"></div>
        <footer class="foot"><span>Beekeeper Hub · updated ${esc(fmtDate(D.site.updated))}</span><span>The official guidelines are the source of truth. ${BH.link('guidelines') ? BH.ext(BH.link('guidelines').url, 'Open them') : ''}</span><a class="foot-fb" href="#feedback">${I('bulb', 15)} Something unclear? Send feedback</a></footer>
      </main>
    </div>
    <nav class="tabs" id="tabs" aria-label="Sections"></nav>`;
  function fmtDate(s) { const d = new Date(s + 'T12:00:00'); return isNaN(d) ? s : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); }

  BH.$('#rail').innerHTML = BH.GROUPS.map((g) => `<div class="rail-h">${esc(g.label)}</div>` + g.pages.map((id) => `<a class="nav-a" href="#${id}" data-page="${id}">${I(P[id].icon, 19)}<span>${esc(navName(id))}</span></a>`).join('')).join('') +
    `<p class="rail-foot">${I('bulb', 14)} Press <b>/</b> to search the whole hub${D.faq && D.faq.entries.length ? ', or <b>?</b> to ask the FAQ' : ''}.</p>`;
  /* ---------- light and dark ---------- */
  const tb = BH.$('#theme');
  const paintTheme = () => {
    const t = BH.theme(), other = t === 'dark' ? 'light' : 'dark';
    tb.setAttribute('data-mode', t);
    tb.setAttribute('aria-label', `${t === 'dark' ? 'Dark' : 'Light'} theme. Switch to ${other}`);
    tb.title = `Switch to the ${other} theme`;
  };
  paintTheme();
  new root.MutationObserver(paintTheme).observe(doc.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  root.matchMedia('(prefers-color-scheme: light)').addEventListener?.('change', paintTheme);
  tb.addEventListener('click', () => {
    const next = BH.theme() === 'dark' ? 'light' : 'dark';
    const flip = () => { BH.state.pref.theme = next; BH.save(); BH.applyTheme(); paintTheme(); };
    if (!doc.startViewTransition || BH.reduced()) { flip(); return; }
    /* The new theme spreads out in a circle from the switch. */
    const r = tb.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    const end = Math.hypot(Math.max(x, root.innerWidth - x), Math.max(y, root.innerHeight - y));
    const vt = doc.startViewTransition(flip);
    vt.ready.then(() => doc.documentElement.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${end}px at ${x}px ${y}px)`] },
      { duration: 560, easing: 'cubic-bezier(.2, .8, .2, 1)', pseudoElement: '::view-transition-new(root)' })).catch(() => {});
  });

  BH.$('#tabs').innerHTML = BH.GROUPS.map((g) => `<a href="#${g.pages[0]}" data-group="${g.id}">${I(g.icon, 22)}<span>${esc(g.tab || g.label)}</span></a>`).join('');

  /* ---------- routes ---------- */
  function parse() {
    const h = decodeURIComponent((root.location.hash || '').replace(/^#\/?/, ''));
    const g = /^g(\d{1,2})(?:-(.+))?$/.exec(h);
    if (g && P['g' + g[1]]) return { id: 'g' + g[1], anchor: g[2] || '' };
    if (P[h]) return { id: h, anchor: '' };
    /* An address that moved: a page switched off opens the page that replaces it. */
    const al = BH.ALIAS && BH.ALIAS[h.split('/')[0]];
    if (al && P[al]) return { id: al, anchor: '' };
    /* A link to a part of a page: #troubleshooting/-resetting-an-agent, or #record/step-6 for a guide's step. */
    /* A troubleshooting issue is a page of its own, so a part of it is one level deeper: #troubleshooting/resetting-an-agent/muse. */
    /* A link to one FAQ answer from before Quick-Self Help had its own page: #troubleshooting/faq-<id>. */
    const fq = /^troubleshooting\/(faq-.+)$/.exec(h);
    if (fq && P.faq) return { id: 'faq', anchor: fq[1] };
    const t = /^(troubleshooting\/[\w-]+)\/(.+)$/.exec(h);
    if (t && P[t[1]]) return { id: t[1], anchor: t[2] };
    const moved = /^troubleshooting\/([\w-]+)$/.exec(h);
    if (moved && BH.TS_PART[moved[1]]) return BH.TS_PART[moved[1]];
    const s = /^([\w-]+)\/(.+)$/.exec(h);
    if (s && P[s[1]]) return { id: s[1], anchor: s[2] };
    return { id: 'home', anchor: '' };
  }
  let pendingAnchor = '', last = '';
  BH.route = (keepScroll) => {
    const r = parse();
    const page = P[r.id];
    const st = /^step-(\d+)$/.exec(r.anchor), gd = D.guides[r.id];
    if (st && gd && gd.steps) { BH.jump = Math.min(gd.steps.length, +st[1]) - 1; BH.state.pos[r.id] = Math.min(gd.steps.length, +st[1]) - 1; BH.state.pref.all = false; BH.save(); r.anchor = ''; }
    const view = BH.$('#view');
    const host = doc.createElement('div');
    host.className = 'page' + (page.wide || /^(home|videos|qc|tags|common-errors)$/.test(r.id) ? ' wide' : '');
    view.replaceChildren(host);
    const y = root.scrollY;
    BH.anchor = r.anchor || pendingAnchor;
    if (last && last !== r.id) BH.prevPage = last;
    page.render(host);
    BH.enhance(host);
    BH.$$('[data-chk-count]', host).forEach(BH.count);
    doc.title = r.id === 'home' ? 'Beekeeper Hub' : `${page.title} · Beekeeper Hub`;
    const navId = page.navAs || r.id, grp = groupOf(navId);
    BH.$$('#rail [data-page]').forEach((a) => { if (a.getAttribute('data-page') === navId) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    BH.$$('#tabs [data-group]').forEach((a) => a.setAttribute('aria-current', String(a.getAttribute('data-group') === grp.id)));
    BH.$('#chips').innerHTML = grp.pages.map((id) => `<a href="#${id}"${id === navId ? ' aria-current="page"' : ''}>${esc(navName(id))}</a>`).join('');
    const cur = BH.$('#chips [aria-current]'); if (cur) cur.scrollIntoView({ block: 'nearest', inline: 'center' });
    const anchor = r.anchor || pendingAnchor; pendingAnchor = '';
    if (anchor) setTimeout(() => goAnchor(host, anchor), 30);
    else if (keepScroll) root.scrollTo(0, y);
    else if (last !== r.id) root.scrollTo(0, 0);
    last = r.id;
  };
  function goAnchor(host, a) {
    const el = host.querySelector('#' + CSS.escape(a));
    if (!el) return;
    if (el.tagName === 'DETAILS') el.open = true;
    el.scrollIntoView({ block: 'start', behavior: 'auto' });
    el.classList.add('flash'); setTimeout(() => el.classList.remove('flash'), 1700);
  }
  doc.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-anchor]');
    if (!a) return;
    const target = (a.getAttribute('href') || '').replace(/^#/, '');
    if (target === parse().id || target === '') { e.preventDefault(); goAnchor(BH.$('#view .page'), a.getAttribute('data-anchor')); }
    else pendingAnchor = a.getAttribute('data-anchor');
  });
  root.addEventListener('hashchange', () => BH.route(false));

  /* ---------- search ---------- */
  const q = BH.$('#q'), sr = BH.$('#sr');
  /* A narrow phone has room for one word in the box, beside the FAQ button. */
  if (root.matchMedia && root.matchMedia('(max-width: 420px)').matches) q.placeholder = 'Search';
  const norm = (s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const IDX = D.search.map((e) => Object.assign({}, e, { nt: norm(e.t), nx: norm(e.x), np: norm(e.p || '') }));
  let hits = [], sel = -1;
  function find(text) {
    const words = norm(text).split(/[^\p{L}\p{N}/]+/u).filter((w) => w.length > 1 || /\d/.test(w));
    if (!words.length) return [];
    return IDX.map((e) => {
      let s = 0;
      for (const w of words) {
        const inT = e.nt.indexOf(w), inX = e.nx.indexOf(w), inP = e.np.indexOf(w);
        if (inT < 0 && inX < 0 && inP < 0) return null;
        s += (inT >= 0 ? (inT === 0 || /\W/.test(e.nt[inT - 1]) ? 8 : 5) : 0) + (inX >= 0 ? 1 : 0) + (inP >= 0 ? 1 : 0);
      }
      return { e, s };
    }).filter(Boolean).sort((a, b) => b.s - a.s).slice(0, 12).map((x) => x.e);
  }
  const mark = (s, words) => { let out = esc(s); for (const w of words) { if (w.length < 2) continue; out = out.replace(new RegExp(`(${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'ig'), '<mark>$1</mark>'); } return out; };
  function snippet(x, words) {
    const i = norm(x).indexOf(words[0] || '');
    const from = Math.max(0, i - 50);
    return (from ? '…' : '') + x.slice(from, from + 150) + (x.length > from + 150 ? '…' : '');
  }
  /* The FAQ's answers come first, then the hub's pages. Both forgive typos and filler words when the FAQ
     script is there; without it, the plain word search above. */
  const topicOf = (e) => ((D.faq && D.faq.topics.filter((t) => t.id === e.topic)[0]) || {}).label || '';
  function show() {
    const text = q.value.trim();
    const words = norm(text).split(/\s+/).filter(Boolean);
    if (!text) { hits = []; sel = -1; sr.hidden = true; q.setAttribute('aria-expanded', 'false'); return; }
    const fa = BH.faqTop ? BH.faqTop(text, 3) : null;
    const pr = BH.faq ? BH.faq.hub(text) : null;
    const answers = fa ? fa.items.map((e) => ({ r: 'faq', a: 'faq-' + e.id, t: e.q, x: e.x, p: 'Answer · ' + topicOf(e), faq: e })) : [];
    const pages = pr ? (pr.mode === 'none' ? [] : pr.items) : find(text);
    hits = answers.concat(pages.slice(0, 12 - answers.length)); sel = -1;
    const hl = (s, e) => (e.faq && fa ? BH.faq.mark(s, fa.r.means) : pr ? BH.faq.mark(s, pr.means) : mark(s, words));
    sr.innerHTML = hits.length ? hits.map((e, i) => `<a href="#${esc(e.r)}" role="option" data-i="${i}"${e.a ? ` data-anchor="${esc(e.a)}"` : ''}${e.faq ? ' class="sr-faq"' : ''}><b>${hl(e.t, e)}</b><small>${e.faq ? I('bulb', 12) + ' ' : ''}${esc(e.p || navName(e.r))}</small>${e.x ? `<span>${e.faq ? esc(e.x.slice(0, 150)) + (e.x.length > 150 ? '…' : '') : mark(snippet(e.x, words), words)}</span>` : ''}</a>`).join('') : `<p>Nothing found for “${esc(text)}”. Try fewer or other words.</p>`;
    sr.hidden = false; q.setAttribute('aria-expanded', 'true');
  }
  function open(i) {
    const e = hits[i]; if (!e) return;
    if (e.faq && BH.faqMemo) { BH.faqMemo.pin = e.faq.id; BH.faqMemo.q = ''; BH.faqMemo.topic = ''; }
    if (typeof e.s === 'number') { BH.state.pos[e.r] = e.s; BH.state.pref.all = false; BH.save(); }
    if (e.a) pendingAnchor = e.a;
    close();
    if (parse().id === e.r) BH.route(false); else root.location.hash = e.r;
  }
  function close() { sr.hidden = true; q.setAttribute('aria-expanded', 'false'); q.value = ''; q.blur(); }
  q.addEventListener('input', show);
  q.addEventListener('focus', () => { if (q.value) show(); });
  q.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault(); if (!hits.length) return;
      sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + hits.length) % hits.length;
      BH.$$('a', sr).forEach((a, i) => a.setAttribute('aria-selected', String(i === sel)));
      const a = BH.$(`a[data-i="${sel}"]`, sr); if (a) a.scrollIntoView({ block: 'nearest' });
    }
    if (e.key === 'Enter') { e.preventDefault(); open(sel >= 0 ? sel : 0); }
    if (e.key === 'Escape') close();
  });
  sr.addEventListener('click', (e) => { const a = e.target.closest('a[data-i]'); if (!a) return; e.preventDefault(); e.stopPropagation(); open(+a.getAttribute('data-i')); });
  doc.addEventListener('click', (e) => { if (!e.target.closest('.top-search')) sr.hidden = true; });
  /* A screenshot in a page opens full size on a click, so its small print can be read. Esc or a click closes it. */
  doc.addEventListener('click', (e) => {
    const zb = e.target.closest && e.target.closest('[data-zoom]');
    const img = zb ? zb.querySelector('img') : e.target.closest && e.target.closest('.md img, figure.shot img');
    if (!img || img.closest('a')) return;
    let d = doc.getElementById('zoom');
    if (!d) { d = doc.createElement('dialog'); d.id = 'zoom'; d.className = 'zoom'; d.addEventListener('click', () => d.close()); doc.body.appendChild(d); }
    d.innerHTML = `<img src="${esc(img.currentSrc || img.src)}" alt="${esc(img.alt)}"><button type="button" class="zoom-x" aria-label="Close">${I('x', 20)}</button>`;
    d.showModal();
  });

  /* The FAQ button (and the ? key): open the FAQ with its search box ready to type in. */
  BH.openFaq = () => {
    if (parse().id === 'faq' && BH.$('#faq-q')) {
      const box = BH.$('.faq-box');
      if (box) box.scrollIntoView({ block: 'center', behavior: BH.reduced() ? 'auto' : 'smooth' });
      BH.$('#faq-q').focus({ preventScroll: true });
      return;
    }
    BH.faqFocus = true;
    root.location.hash = 'faq';
  };
  /* Play the user: the game's buttons. */
  doc.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('.game [data-g]');
    if (b && !b.disabled) BH.gamePick(b.closest('.game'), b.getAttribute('data-g'));
  });
  doc.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('[data-faq-open]');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
    e.preventDefault();
    BH.openFaq();
  });
  doc.addEventListener('keydown', (e) => {
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test((doc.activeElement || {}).tagName || '');
    if (e.key === '/' && !typing && !e.ctrlKey && !e.metaKey) { e.preventDefault(); q.focus(); }
    if (e.key === '?' && !typing && !e.ctrlKey && !e.metaKey && BH.faqWidget) { e.preventDefault(); BH.openFaq(); }
  });

  BH.route(false);
})(window);
