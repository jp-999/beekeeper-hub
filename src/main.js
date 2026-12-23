/* Beekeeper Hub · layout, navigation (a rail of sections on a computer, a bottom bar and a menu sheet on a phone),
   routes (#page or #page with a section), search. */
(function (root) {
  'use strict';
  const BH = root.BH, esc = BH.esc, I = BH.icon, D = BH.data, doc = root.document;
  const P = BH.PAGES;
  const groupOf = (id) => BH.GROUPS.filter((g) => g.pages.indexOf(id) >= 0 || (P[id] && P[id].group === g.id))[0] || BH.GROUPS[0];
  const navName = (id) => (P[id] && (P[id].nav || P[id].title)) || id;
  /* A menu item that stands for another page (the Start menu's "Outlier platform" opens Onboarding). */
  const hrefOf = (id) => '#' + ((P[id] && P[id].go) || id);

  /* ---------- the frame ---------- */
  const app = BH.$('#app');
  const ht = BH.link('hiveTool'), wr = BH.link('warRoom');
  app.innerHTML = `
    <header class="top"><div class="top-in">
      <a class="brand" href="#home" aria-label="Beekeeper Hub, home">${BH.logo()}<span>Beekeeper Hub</span></a>
      <div class="top-search" role="search">${I('search', 20)}<input id="q" type="search" placeholder="Search the hub" aria-label="Search the hub" autocomplete="off" aria-controls="sr" aria-expanded="false"><kbd>/</kbd><div class="sr" id="sr" role="listbox" hidden></div></div>
      ${D.faq && D.faq.entries.length ? `<a class="btn pri top-faq" href="#troubleshooting" data-faq-open title="FAQ: type your problem, get the answer (or press Ctrl+F on any page)" aria-label="FAQ: type your problem and get the answer">${I('faq', 19)}<span>FAQ</span></a>` : ''}
      <nav class="top-links" aria-label="Quick links">${ht ? BH.ext(ht.url, `${I('hive', 18)}<span>Hive Tool</span>`, 'btn ghost') : ''}${P.splitter ? `<a class="btn ghost" href="#splitter" title="Video splitter: a recording too big to upload becomes parts that fit" aria-label="Video splitter">${I('scissors', 18)}<span>Video splitter</span></a>` : ''}${wr ? BH.ext(wr.url, `${I('meet', 18)}<span>War Room</span>`, 'btn') : ''}</nav>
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
  const track = (type, info) => { if (BH.track) BH.track(type, info); };
  function fmtDate(s) { const d = new Date(s + 'T12:00:00'); return isNaN(d) ? s : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); }

  /* ---------- the sections ----------
     Home, then Onboarding and Troubleshooting always open and lit; Start, Task, Rate, Quality and Help are menus that
     slide open, one at a time. The section of the page you are on opens by itself. The same tree is the phone's menu. */
  const item = (g, id, k) => {
    const p = P[id];
    if (!p) return '';
    const lead = g.id === 'onboarding' ? `<span class="nav-n">${k}</span>` : id === 'troubleshooting' ? `<span class="nav-spark">${I('sparkle', 18)}</span>` : I(p.icon, 19);
    return `<a class="nav-a${p.go ? ' nav-go' : ''}" href="${hrefOf(id)}" data-page="${id}" style="--k:${k}">${lead}<span>${esc(navName(id))}</span>${BH.news.tag(id)}${p.go ? `<small class="nav-hint" title="Opens ${esc(navName(p.go))}">${I('arrow', 13)}<span class="sr-only">Opens ${esc(navName(p.go))}</span></small>` : ''}</a>`;
  };
  const tree = (where) => BH.GROUPS.map((g) => {
    if (g.solo) return `<a class="nav-a nav-solo" href="#${g.pages[0]}" data-page="${g.pages[0]}">${I(g.icon, 19)}<span>${esc(g.label)}</span></a>`;
    const list = g.pages.filter((id) => !(g.open && id === g.id && g.id === 'onboarding'));
    const items = list.map((id, k) => item(g, id, k + 1)).join('');
    if (g.open) return `<section class="nav-open nav-${g.id}" data-group="${g.id}"><a class="nav-oh" href="#${g.pages[0]}"${g.id === 'onboarding' ? ' data-page="onboarding"' : ''}>${I(g.icon, 18)}<span>${esc(g.label)}</span>${g.badge ? `<em>${esc(g.badge)}</em>` : ''}</a><div class="nav-list">${items}</div></section>`;
    return `<section class="nav-g" data-group="${g.id}"><button type="button" class="nav-gh" aria-expanded="false" aria-controls="${where}-${g.id}">${I(g.icon, 19)}<span>${esc(g.label)}</span>${list.map(BH.news.tag).join('')}<span class="nav-count" aria-label="${list.length} pages">${list.length}</span><i class="nav-chev" aria-hidden="true">${I('chev', 16)}</i></button><div class="nav-sub" id="${where}-${g.id}" inert><div class="nav-sub-in">${items}</div></div></section>`;
  }).join('');
  const rail = BH.$('#rail');
  rail.innerHTML = tree('rail') + `<p class="rail-foot">${I('bulb', 14)} Press <b>/</b> to search the whole hub${D.faq && D.faq.entries.length ? ', or <b>Ctrl+F</b> for Quick-Self Help' : ''}.</p>`;
  /* One menu open at a time: opening one folds the others. */
  const setOpen = (box, gid) => BH.$$('.nav-g', box).forEach((sec) => {
    const on = sec.getAttribute('data-group') === gid, sub = BH.$('.nav-sub', sec);
    BH.$('.nav-gh', sec).setAttribute('aria-expanded', String(on));
    sec.classList.toggle('open', on);
    if (on) sub.removeAttribute('inert'); else sub.setAttribute('inert', '');
  });
  const menus = (box) => box.addEventListener('click', (e) => {
    const b = e.target.closest('.nav-gh');
    if (!b) return;
    const gid = b.closest('.nav-g').getAttribute('data-group'), opening = b.getAttribute('aria-expanded') !== 'true';
    setOpen(box, opening ? gid : '');
    if (opening) track('section', { section: gid });
  });
  menus(rail);

  /* ---------- the phone's menu: every section, sliding up from the bottom bar ---------- */
  const sheet = doc.createElement('dialog');
  sheet.id = 'menu'; sheet.className = 'menu-sheet'; sheet.setAttribute('aria-label', 'Menu');
  sheet.innerHTML = `<div class="ms-panel"><div class="ms-grab" aria-hidden="true"></div>
    <div class="ms-h"><span class="ms-brand">${BH.logo()}<b>Beekeeper Hub</b></span><button type="button" class="ms-x" aria-label="Close the menu">${I('x', 20)}</button></div>
    <nav class="ms-nav" aria-label="Hub sections">${tree('sheet')}</nav>
    <div class="ms-quick">${ht ? BH.ext(ht.url, `${I('hive', 18)}<span>Hive Tool</span>`, 'btn') : ''}${P.splitter ? `<a class="btn" href="#splitter">${I('scissors', 18)}<span>Video splitter</span></a>` : ''}${wr ? BH.ext(wr.url, `${I('meet', 18)}<span>War Room</span>`, 'btn') : ''}</div></div>`;
  doc.body.appendChild(sheet);
  const sheetNav = BH.$('.ms-nav', sheet);
  menus(sheetNav);
  let sheetT = 0;
  const closeSheet = () => {
    if (!sheet.open) return;
    sheet.classList.remove('open');
    clearTimeout(sheetT);
    sheetT = setTimeout(() => { sheet.close(); const m = BH.$('#tabs [data-tab="menu"]'); if (m && !doc.activeElement.closest('#view')) m.focus({ preventScroll: true }); }, BH.reduced() ? 0 : 260);
  };
  const openSheet = () => {
    clearTimeout(sheetT);
    setOpen(sheetNav, curGroup && !curGroup.open && !curGroup.solo ? curGroup.id : '');
    if (!sheet.open) sheet.showModal();
    root.requestAnimationFrame(() => root.requestAnimationFrame(() => sheet.classList.add('open')));
    const cur = BH.$('[aria-current="page"]', sheetNav);
    if (cur) cur.scrollIntoView({ block: 'center' });
    track('section', { section: 'menu' });
  };
  BH.menu = { open: openSheet, close: closeSheet, isOpen: () => sheet.open };
  sheet.addEventListener('cancel', (e) => { e.preventDefault(); closeSheet(); });
  sheet.addEventListener('click', (e) => {
    if (e.target === sheet || e.target.closest('.ms-x')) { closeSheet(); return; }
    if (e.target.closest('a[href^="#"]')) setTimeout(closeSheet, 10);
  });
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

  /* The phone's bottom bar: Home, Onboarding, Quick-Self Help, and the menu with everything else. */
  BH.$('#tabs').innerHTML = `<a href="#home" data-tab="home">${I('home', 22)}<span>Home</span></a>
    <a href="#onboarding" data-tab="onboarding">${I('flag', 22)}<span>Onboarding</span></a>
    ${D.faq && D.faq.entries.length ? `<a href="#troubleshooting" data-tab="troubleshooting" data-faq-open class="tab-qh"><span class="tab-qh-ic">${I('sparkle', 22)}</span><span>Quick help</span></a>` : `<a href="#troubleshooting" data-tab="troubleshooting">${I('tool', 22)}<span>Troubleshooting</span></a>`}
    <button type="button" data-tab="menu" aria-haspopup="dialog" aria-controls="menu">${I('menu', 22)}<span>Menu</span></button>`;
  BH.$('#tabs [data-tab="menu"]').addEventListener('click', () => (sheet.open ? closeSheet() : openSheet()));

  /* ---------- routes ---------- */
  function parse() {
    let h = decodeURIComponent((root.location.hash || '').replace(/^#\/?/, ''));
    /* Quick-Self Help lives at #troubleshooting: #faq and #faq/faq-<id> (another name for it) open it there. */
    const fq = /^faq(?:\/(.+))?$/.exec(h);
    if (fq) { h = 'troubleshooting' + (fq[1] ? '/' + fq[1] : ''); try { root.history.replaceState(null, '', '#' + h); } catch (e) { /* keep going */ } }
    /* An address that moved (the Dec 2026 reorganisation, or a page switched off) opens its new place, and the
       address bar shows the new address. */
    const mv = D.moved || BH.ALIAS || {}, pg = h.split('/')[0];
    const to = Object.prototype.hasOwnProperty.call(mv, h) ? mv[h] : Object.prototype.hasOwnProperty.call(mv, pg) ? mv[pg] : '';
    if (to) { h = to; try { root.history.replaceState(null, '', '#' + to); } catch (e) { /* a sandboxed frame: keep going */ } }
    const g = /^g(\d{1,2})(?:-(.+))?$/.exec(h);
    if (g && P['g' + g[1]]) return { id: 'g' + g[1], anchor: g[2] || '' };
    if (P[h]) return { id: h, anchor: '' };
    /* A link to a part of a page: #link-pdf/muse, or #record/step-6 for a guide's step. */
    const s = /^([\w-]+)\/(.+)$/.exec(h);
    if (s && P[s[1]]) return { id: s[1], anchor: s[2] };
    return { id: 'home', anchor: '' };
  }
  let pendingAnchor = '', last = '', curGroup = null;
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
    if (BH.track && BH.track.votes && !/^(home|feedback)$/.test(r.id)) host.insertAdjacentHTML('beforeend', helpful());
    BH.enhance(host);
    BH.$$('[data-chk-count]', host).forEach(BH.count);
    doc.title = r.id === 'home' ? 'Beekeeper Hub' : `${page.title} · Beekeeper Hub`;
    const navId = page.navAs || r.id, grp = groupOf(navId);
    curGroup = grp;
    BH.$$('#rail [data-page], #menu [data-page]').forEach((a) => { if (a.getAttribute('data-page') === navId) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    BH.$$('#rail .nav-open, #menu .nav-open').forEach((sec) => sec.classList.toggle('here', sec.getAttribute('data-group') === grp.id));
    if (!grp.open && !grp.solo) { setOpen(rail, grp.id); setOpen(sheetNav, grp.id); }
    const tab = grp.solo || grp.open ? grp.id : 'menu';
    BH.$$('#tabs [data-tab]').forEach((a) => a.setAttribute('aria-current', String(a.getAttribute('data-tab') === tab)));
    /* On a phone, the pages of this section sit in a row of chips at the top (Home has none). */
    const chips = grp.solo ? '' : grp.pages.map((id, k) => `<a href="${hrefOf(id)}"${id === navId ? ' aria-current="page"' : ''}>${grp.id === 'onboarding' && k ? `<b>${k}</b> ` : ''}${esc(navName(id))}</a>`).join('');
    BH.$('#chips').innerHTML = chips;
    doc.documentElement.classList.toggle('no-chips', !chips);
    const cur = BH.$('#chips [aria-current]'); if (cur) cur.scrollIntoView({ block: 'nearest', inline: 'center' });
    const railCur = BH.$('#rail [aria-current="page"]');
    if (railCur) { const rr = rail.getBoundingClientRect(), ar = railCur.getBoundingClientRect(); if (ar.top < rr.top || ar.bottom > rr.bottom) railCur.scrollIntoView({ block: 'nearest' }); }
    if (r.id !== last || r.anchor) track('page', { section: grp.id, page: r.id, part: r.anchor || '' });
    BH.news.page(r.id);
    const anchor = r.anchor || pendingAnchor; pendingAnchor = '';
    if (anchor) setTimeout(() => goAnchor(host, anchor), 30);
    else if (keepScroll) root.scrollTo(0, y);
    else if (last !== r.id) root.scrollTo(0, 0);
    last = r.id;
  };
  /* "Was this page helpful?": only where the hub can really send it (the team's private sheet, nothing else), so not
     in the Claude version. A vote or a comment that doesn't go says so, and the words stay. */
  const HF_SAY = { offline: 'You’re offline, so nothing was sent. Try again once you’re back online.', failed: 'That didn’t go through. Please try again.' };
  function helpful() {
    return `<aside class="helpful" aria-label="Was this page helpful?"><span class="hf-q">Was this page helpful?</span>
      <span class="hf-b"><button type="button" class="btn sm" data-hf="helpful">${I('ok', 16)} Yes</button><button type="button" class="btn sm" data-hf="not helpful">${I('no', 16)} Not really</button></span>
      <div class="hf-more" hidden><label for="hf-t">What was missing or unclear? <span class="muted">(optional, no names, emails or IDs)</span></label><textarea id="hf-t" rows="2" maxlength="1000"></textarea><button type="button" class="btn sm pri" data-hf-send>${I('arrow', 15)} Send</button></div>
      <p class="hf-note" role="status" aria-live="polite" hidden></p>
      <p class="hf-ok" hidden aria-live="polite">${I('ok', 16)} <span>Thanks!</span></p></aside>`;
  }
  doc.addEventListener('click', (e) => {
    const b = e.target.closest('[data-hf], [data-hf-send]');
    if (!b) return;
    const box = b.closest('.helpful'), r = parse(), page = (P[r.id] && (P[r.id].navAs || r.id)) || r.id, section = groupOf(page).id;
    const note = (t) => { const n = BH.$('.hf-note', box); n.textContent = t || ''; n.hidden = !t; };
    if (b.disabled) return;
    if (b.hasAttribute('data-hf')) {
      const v = b.getAttribute('data-hf'), votes = BH.$$('[data-hf]', box);
      votes.forEach((x) => { x.disabled = true; }); note('');
      BH.sendFeedback({ source: 'page', page, section, rating: v }).then((res) => {
        votes.forEach((x) => { x.disabled = false; });
        if (res !== 'sent') { note(HF_SAY[res] || HF_SAY.failed); return; }
        BH.$('.hf-b', box).hidden = true; BH.$('.hf-q', box).textContent = v === 'helpful' ? 'Glad it helped.' : 'Thanks for telling us.';
        BH.$('.hf-more', box).hidden = false;
        if (v === 'helpful') BH.burst(b, 8);
      });
    } else {
      const t = BH.$('#hf-t', box).value.trim();
      const close = (said) => { BH.$('.hf-more', box).hidden = true; BH.$('.hf-ok span', box).textContent = said; BH.$('.hf-ok', box).hidden = false; note(''); };
      if (!t) { close('Thanks!'); return; }
      b.disabled = true; note('');
      BH.sendFeedback({ source: 'page', page, section, text: t }).then((res) => {
        b.disabled = false;
        if (res !== 'sent') { note(HF_SAY[res] || HF_SAY.failed); return; }
        close('Thanks, it was sent.');
      });
    }
  });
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
  /* A narrow phone, or a small tablet with the quick links, has room for one word in the box. */
  if (root.matchMedia && root.matchMedia('(max-width: 420px), (min-width: 641px) and (max-width: 780px)').matches) q.placeholder = 'Search';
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
    const answers = fa ? fa.items.map((e) => ({ r: 'troubleshooting', a: 'faq-' + e.id, t: e.q, x: e.x, p: 'Answer · ' + topicOf(e), faq: e })) : [];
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
  BH.openFaq = (via) => {
    track('qsh_open', { via: via || 'link' });
    if (parse().id === 'troubleshooting' && BH.$('#faq-q')) {
      const box = BH.$('.faq-box');
      if (box) box.scrollIntoView({ block: 'center', behavior: BH.reduced() ? 'auto' : 'smooth' });
      BH.$('#faq-q').focus({ preventScroll: true });
      return;
    }
    BH.faqFocus = true;
    root.location.hash = 'troubleshooting';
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
    BH.openFaq(a.classList.contains('top-faq') ? 'header' : a.classList.contains('h-self') ? 'home' : a.closest('#tabs') ? 'tab' : 'link');
  });
  doc.addEventListener('keydown', (e) => {
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test((doc.activeElement || {}).tagName || '');
    if (e.key === '/' && !typing && !e.ctrlKey && !e.metaKey) { e.preventDefault(); q.focus(); }
    if (e.key === '?' && !typing && !e.ctrlKey && !e.metaKey && BH.faqWidget) { e.preventDefault(); BH.openFaq('key'); }
    /* Ctrl+F or ⌘F: Quick-Self Help over the page, in place of the browser's find. Pressed again while it is open, the
       window closes and the browser's own find opens as usual. */
    if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && (e.key === 'f' || e.key === 'F') && BH.faqSpot) {
      if (BH.faqSpot.isOpen()) { BH.faqSpot.close(); return; }
      e.preventDefault();
      sr.hidden = true;
      BH.faqSpot.open();
    }
  });

  BH.route(false);
})(window);
