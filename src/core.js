/* Beekeeper Hub · core: data, small helpers, saved state and icons. */
(function (root) {
  'use strict';
  const doc = root.document;
  const BH = root.BH = {};
  BH.data = JSON.parse(doc.getElementById('hub-data').textContent);
  BH.variant = doc.documentElement.getAttribute('data-variant') || 'web';
  BH.$ = (s, el) => (el || doc).querySelector(s);
  BH.$$ = (s, el) => Array.from((el || doc).querySelectorAll(s));
  BH.esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  BH.h = (html) => { const t = doc.createElement('template'); t.innerHTML = String(html).trim(); return t.content.firstElementChild; };
  /* Guide text may hold **bold** and `code`; everything else is plain text. */
  BH.rich = (s) => BH.esc(s).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/`([^`]+)`/g, '<code>$1</code>');
  BH.reduced = () => root.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Saved in this browser only: ticked checklists, guide positions, choices. */
  const KEY = 'beekeeper-hub:v1';
  let S = {};
  try { S = JSON.parse(root.localStorage.getItem(KEY) || '{}') || {}; } catch (e) { S = {}; }
  S.chk = S.chk || {}; S.pos = S.pos || {}; S.pref = S.pref || {};
  BH.state = S;
  let t = 0;
  BH.save = () => { clearTimeout(t); t = setTimeout(() => { try { root.localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* storage blocked: keep going */ } }, 120); };

  /* Light or dark. A choice made with the switch is saved; without one the page follows the device,
     or the viewer it is shown in, which may set data-theme itself. */
  const lightMq = root.matchMedia ? root.matchMedia('(prefers-color-scheme: light)') : { matches: false };
  BH.theme = () => { const t = doc.documentElement.getAttribute('data-theme'); return t === 'light' || t === 'dark' ? t : (lightMq.matches ? 'light' : 'dark'); };
  BH.applyTheme = () => {
    if (S.pref.theme === 'light' || S.pref.theme === 'dark') doc.documentElement.setAttribute('data-theme', S.pref.theme);
    const m = doc.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute('content', BH.theme() === 'light' ? '#FFFCF4' : '#171108');
  };
  BH.applyTheme();
  if (lightMq.addEventListener) lightMq.addEventListener('change', BH.applyTheme);

  /* Links from content/site.json; a link without an address is shown as "not published yet". */
  BH.link = (key) => { const l = BH.data.site.links[key]; return l && l.url ? l : null; };
  BH.ext = (url, inner, cls) => `<a href="${BH.esc(url)}" target="_blank" rel="noopener noreferrer"${cls ? ` class="${cls}"` : ''}>${inner}</a>`;

  BH.copy = (text, btn) => {
    const done = (ok) => { if (!btn) return; const old = btn.innerHTML; btn.innerHTML = ok ? BH.icon('ok', 16) + ' Copied' : 'Select and copy'; setTimeout(() => { btn.innerHTML = old; }, 1500); };
    try {
      if (root.navigator.clipboard && root.navigator.clipboard.writeText) { root.navigator.clipboard.writeText(text).then(() => done(true), () => fallback()); return; }
    } catch (e) { /* fall through */ }
    fallback();
    function fallback() {
      const ta = doc.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0'; doc.body.appendChild(ta); ta.select();
      let ok = false; try { ok = doc.execCommand('copy'); } catch (e) { ok = false; }
      ta.remove(); done(ok);
    }
  };

  const P = {
    home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    rocket: '<path d="M5 15c-1.5 1.3-2 4-2 6 2 0 4.7-.5 6-2"/><path d="M9 15 15 9"/><path d="M14.5 4.5c2.6-1.4 5-1.6 6-1.5.1 1-.1 3.4-1.5 6l-6.5 6.5-4.5-4.5z"/><path d="M9 10.5 5.5 10l-2 2 4.5 1.5"/><path d="m13.5 15 .5 3.5-2 2L10.5 16"/>',
    play: '<circle cx="12" cy="12" r="9"/><polygon points="10,8.5 16.5,12 10,15.5" fill="currentColor" stroke="none"/>',
    news: '<path d="M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/>',
    task: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
    record: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4" fill="currentColor" stroke="none"/>',
    star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
    rubric: '<path d="M11 6h9M11 12h9M11 18h9"/><path d="m3.5 6 1.5 1.5L8 4.5"/><path d="m3.5 12 1.5 1.5L8 10.5"/><path d="m3.5 18 1.5 1.5L8 16.5"/>',
    fit: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3c2.6 2.6 3.8 5.6 3.8 9s-1.2 6.4-3.8 9c-2.6-2.6-3.8-5.6-3.8-9S9.4 5.6 12 3z"/>',
    ranking: '<rect x="9" y="4.5" width="6" height="16.5" rx="1.2"/><rect x="2.5" y="10" width="6.5" height="11" rx="1.2"/><rect x="15" y="13" width="6.5" height="8" rx="1.2"/>',
    tags: '<path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.6"/>',
    hive: '<path d="M12 2.5 20.2 7.2v9.6L12 21.5 3.8 16.8V7.2z"/><path d="m8.5 15.5 7-7"/><path d="M15.5 8.5c1.1-1.1 2.8-.8 3.1.5"/>',
    alert: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4.5"/><path d="M12 17.2h.01"/>',
    check: '<path d="M14 3H6.5A1.5 1.5 0 0 0 5 4.5v15A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5V8z"/><path d="M14 3v5h5"/><path d="m9 14.5 2 2 4.2-4.5"/>',
    book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/>',
    qc: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/><path d="m8 11 2 2 4-4"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.6 9.3a2.5 2.5 0 0 1 4.8 1c0 1.7-2.4 2.2-2.4 3.7"/><path d="M12 17.2h.01"/>',
    tool: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4l-6 6a1.8 1.8 0 0 0 2.6 2.6l6-6a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.6-.5-.5-2.6z"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.4 3.2-5.5 6.5-5.5s5.9 2.1 6.5 5.5"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8"/><path d="M18 14.8c1.9.7 3.1 2.5 3.5 5.2"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    chat: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9.5h8M8 12.5h5"/>',
    faq: '<path d="M4 4.5h16v11.5H9.5l-5.5 4z"/><path d="M9.8 8.6a2.3 2.3 0 0 1 4.4.9c0 1.5-2.2 1.9-2.2 3.3"/><path d="M12 15.4h.01"/>',
    meet: '<rect x="2.5" y="6" width="13" height="12" rx="2"/><path d="m15.5 10.5 6-3.5v10l-6-3.5"/>',
    ext: '<path d="M14 4h6v6"/><path d="M10 14 20 4"/><path d="M18 13v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h5"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    back: '<path d="M19 12H5M11 18l-6-6 6-6"/>',
    copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4.5A1.5 1.5 0 0 1 3 13.5v-9A1.5 1.5 0 0 1 4.5 3h9A1.5 1.5 0 0 1 15 4.5V5"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    ok: '<circle cx="12" cy="12" r="9"/><path d="m8 12.2 2.8 2.8L16.2 9"/>',
    no: '<circle cx="12" cy="12" r="9"/><path d="m9 9 6 6M15 9l-6 6"/>',
    flag: '<path d="M5 21V4"/><path d="M5 4h11l-2 4 2 4H5"/>',
    phone: '<rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
    bulb: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.4 1.1 2.2h5c0-.8.4-1.6 1.1-2.2A6 6 0 0 0 12 3z"/>',
    list: '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>',
    redo: '<path d="M3.5 12a8.5 8.5 0 0 1 14.6-5.9L20.5 8.5"/><path d="M20.5 3.5v5h-5"/>',
    sun: '<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6"/>',
    moon: '<path d="M20.2 14.6A8.4 8.4 0 0 1 9.4 3.8a8.4 8.4 0 1 0 10.8 10.8z"/>',
    store: '<path d="M4 9.5 5.6 4h12.8L20 9.5"/><path d="M4 9.5a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0 2.7 2.7 0 0 0 5.3 0"/><path d="M5.5 11.5V20h13v-8.5"/><path d="M10 20v-5h4v5"/>',
    coin: '<circle cx="12" cy="12" r="9"/><path d="M14.8 9.2c-.5-.9-1.5-1.4-2.8-1.4-1.6 0-2.8.8-2.8 2.1 0 3 5.8 1.5 5.8 4.3 0 1.3-1.3 2.1-3 2.1-1.4 0-2.5-.6-3-1.6"/><path d="M12 6v1.8M12 16.3V18"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/>',
    pause: '<circle cx="12" cy="12" r="9"/><path d="M10 9v6M14 9v6"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.8 6.5 8.2 6 8.2-6"/>',
    lock: '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>',
    receipt: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6M9 16h3"/>',
    monitor: '<rect x="2.5" y="4" width="19" height="12.5" rx="2"/><path d="M8.5 20.5h7M12 16.5v4"/>',
    link: '<path d="M10 14a4.5 4.5 0 0 0 6.4.2l3-3a4.5 4.5 0 0 0-6.4-6.4l-1.2 1.2"/><path d="M14 10a4.5 4.5 0 0 0-6.4-.2l-3 3a4.5 4.5 0 0 0 6.4 6.4l1.2-1.2"/>',
    chev: '<path d="m9 6 6 6-6 6"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    sparkle: '<path d="M12 3.5c.6 3.9 2.6 5.9 6.5 6.5-3.9.6-5.9 2.6-6.5 6.5-.6-3.9-2.6-5.9-6.5-6.5 3.9-.6 5.9-2.6 6.5-6.5z"/><path d="M18.5 15.5c.3 1.6 1 2.3 2.5 2.5-1.5.2-2.2.9-2.5 2.5-.3-1.6-1-2.3-2.5-2.5 1.5-.2 2.2-.9 2.5-2.5z"/>',
    scissors: '<circle cx="6" cy="6.5" r="2.8"/><circle cx="6" cy="17.5" r="2.8"/><path d="M8.3 8.2 20 18M8.3 15.8 20 6"/>',
    down: '<path d="M12 4v11M7 10.5l5 5 5-5"/><path d="M4.5 20h15"/>',
    up: '<path d="M12 15.5v-11M7 9l5-5 5 5"/><path d="M4.5 20h15"/>',
    jar: '<path d="M7 3.5h10"/><path d="M8 3.5v2.2C6 6.6 5 8 5 10v8.5A2.5 2.5 0 0 0 7.5 21h9a2.5 2.5 0 0 0 2.5-2.5V10c0-2-1-3.4-3-4.3V3.5"/><path d="M5 13.5c2.3-1.5 4.7 1.5 7 0s4.7-1.5 7 0"/>',
    folder: '<path d="M3 6.5A1.5 1.5 0 0 1 4.5 5H9l2.2 2.5h8.3A1.5 1.5 0 0 1 21 9v9.5a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18.5z"/>',
    file: '<path d="M14 3H6.5A1.5 1.5 0 0 0 5 4.5v15A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5V8z"/><path d="M14 3v5h5"/><path d="M8.5 13h7M8.5 16.5h5"/>'
  };
  BH.icon = (name, size) => `<svg viewBox="0 0 24 24" width="${size || 20}" height="${size || 20}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${P[name] || ''}</svg>`;
  BH.logo = () => '<svg viewBox="0 0 48 48" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M24 3.2 42.1 13.6v20.8L24 44.8 5.9 34.4V13.6z" fill="currentColor" fill-opacity=".16" stroke="currentColor" stroke-width="2.6"/><ellipse cx="24" cy="27" rx="8" ry="6.5" fill="currentColor"/><path d="M20.5 21.5c-1 1.7-1.2 3.6-.7 5.4M25.5 21c-1 1.9-1.2 4-.6 6" stroke="#1A1205" stroke-width="2.2"/><path d="M19 19.5c-2.6-3.4-6.4-3.6-7.6-1.6-1 1.8 1.6 3.6 5.6 3.3M29 19.5c2.6-3.4 6.4-3.6 7.6-1.6 1 1.8-1.6 3.6-5.6 3.3" stroke="currentColor" stroke-width="2"/></svg>';
})(window);
