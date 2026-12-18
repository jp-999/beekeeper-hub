/* Beekeeper Hub · private usage counts and feedback, for the hub's admins only.
   One way out: a URL-encoded POST of the hub's JSON envelope { hub: 'beekeeper', v: 'web' or 'file', events: [...] }
   to the team's Google Form, under its one field (content/site.json → analytics: the form's public formResponse
   address and the field's entry key, nothing else). The form only carries the JSON into the private tracker sheet,
   where support/hub-collector.gs (onHubFormSubmit) checks every field again and writes the rows. CBs never see the
   form: they type and press Send feedback in the hub. What can be sent:
     page        a page (and its section) was opened
     section     a menu was opened
     qsh_open    Quick-Self Help was opened, and how (header button, home button, Ctrl+F, the ? key, the phone tab)
     qsh_search  what was typed in Quick-Self Help, once the typing pauses: trimmed, cut to 80 characters, with
                 anything that looks like an email, a link, a handle, a long number or an ID masked
     qsh_answer  which answer was opened
     feedback    the Send feedback form, and "Was this page helpful?"
   No account, cookie, stored ID, device fingerprint or time of day from the device is sent (the sheet stamps the
   time), and requests go without credentials or referrer. Free text is cleaned, but it can still hold personal
   details a CB types, such as a name in a sentence.
   Usage counts are queued and sent in small batches every few seconds and when the page is hidden: never from the
   Claude version, nor from browsers that ask not to be tracked. They are best effort: kept while offline, dropped if
   a request fails. Feedback is what a CB chooses to send: it goes at once, in its own request, and the page is told
   what happened. Google's answer can't be read (no-cors), so the hub only ever says it was sent, never received. */
(function (root) {
  'use strict';
  const BH = root.BH, D = BH.data, nav = root.navigator || {};
  const cfg = (D.site && D.site.analytics) || {};
  /* Only the form's public responder address and its field belong in the hub. */
  const FORM = typeof cfg.form === 'string' && /^https:\/\/docs\.google\.com\/forms\/d\/e\/[\w-]{20,}\/formResponse$/.test(cfg.form) ? cfg.form : '';
  const FIELD = typeof cfg.field === 'string' && /^entry\.\d{4,}$/.test(cfg.field) ? cfg.field : '';
  /* Feedback can be sent from this copy of the hub (inside Claude, its sandbox may still stop it). */
  const CAN = !!(FORM && FIELD);
  /* Usage counts: not in the Claude version (it can't reach other sites), and not for people whose browser asks
     not to be tracked. */
  const ON = CAN && BH.variant !== 'artifact' && nav.doNotTrack !== '1' && !nav.globalPrivacyControl;
  /* body: the most characters one encoded request may carry (a batch is split before it gets bigger);
     unload: the most requests sent while the page is closing. */
  const CAP = { search: 80, text: 1000, id: 60, batch: 40, perPage: 300, body: 16000, unload: 3, wait: 20000 };

  /* Text a CB typed, made safe to keep: no emails, links, handles, long numbers or IDs, no control characters. */
  const clean = BH.clean = (s, max) => {
    let t = String(s == null ? '' : s);
    try { t = t.normalize('NFKC'); } catch (e) { /* old browser: keep as is */ }
    t = t.replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff]/g, ' ')
      .replace(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, '[email]')
      .replace(/\b(?:https?:\/\/|www\.)\S+/gi, '[link]')
      .replace(/(^|\s)@[\w.-]{2,}/g, '$1[name]')
      .replace(/\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/gi, '[id]')
      .replace(/\b(?=[0-9a-f]*\d)[0-9a-f]{16,}\b/gi, '[id]')
      .replace(/\b(?=[a-z0-9]*\d)(?=[a-z0-9]*[a-z])[a-z0-9]{20,}\b/gi, '[id]')
      .replace(/\+?\d[\d\s().-]{6,}\d/g, '[number]')
      .replace(/\b\d{5,}\b/g, '[number]')
      .replace(/\s+/g, ' ').trim();
    const m = max || CAP.text;
    if (t.length > m) { t = t.slice(0, m); const sp = t.lastIndexOf(' '); if (sp > m * 0.6) t = t.slice(0, sp); }
    return t;
  };
  const id = (s) => (/^[a-z0-9][a-z0-9-]{0,59}$/.test(String(s || '')) ? String(s) : '');
  const device = () => (root.innerWidth && root.innerWidth < 1024 ? 'phone' : 'desktop');

  /* The one request: the envelope, as JSON, URL-encoded into the form's field. */
  const encode = (events) => FIELD + '=' + encodeURIComponent(JSON.stringify({ hub: 'beekeeper', v: BH.variant, events }));
  const post = (body, keepalive, signal) => root.fetch(FORM, {
    method: 'POST', mode: 'no-cors', credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store', keepalive: !!keepalive, signal,
    headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' }, body
  });
  /* Events in batches whose encoded request stays under CAP.body characters and CAP.batch events. */
  const pack = (events) => {
    const out = []; let cur = [];
    for (const ev of events) {
      const next = cur.concat([ev]);
      if (next.length <= CAP.batch && encode(next).length <= CAP.body) { cur = next; continue; }
      if (cur.length) out.push(encode(cur));
      cur = encode([ev]).length <= CAP.body ? [ev] : [];
    }
    if (cur.length) out.push(encode(cur));
    return out;
  };

  /* ---------- usage counts ---------- */
  let queue = [], used = 0, timer = 0, lastPage = '', lastPageAt = 0;
  const flush = (leaving) => {
    clearTimeout(timer); timer = 0;
    if (!ON || !queue.length) return;
    /* Offline: keep them for later (and send when the connection is back). */
    if (!leaving && nav.onLine === false) { timer = setTimeout(flush, 15000); return; }
    const bodies = pack(queue.splice(0, queue.length));
    (leaving ? bodies.slice(0, CAP.unload) : bodies).forEach((b) => {
      try { const r = post(b, leaving); if (r && r.catch) r.catch(() => {}); } catch (e) { /* never in the way */ }
    });
  };
  const later = () => { if (!timer) timer = setTimeout(flush, 6000); };

  /* One usage event: only known fields, each checked and cut to size. Feedback has its own way out (below). */
  const track = BH.track = (type, info) => {
    if (!ON || used >= CAP.perPage || type === 'feedback') return;
    try {
      const i = info || {}, ev = { t: type, d: device() };
      if (i.section) ev.section = id(i.section);
      if (i.page) ev.page = id(i.page);
      if (i.part) ev.part = id(i.part);
      if (i.via) ev.via = id(i.via);
      if (i.answer) ev.answer = id(i.answer);
      if (i.top) ev.top = id(i.top);
      if (typeof i.n === 'number') ev.n = Math.max(0, Math.min(999, i.n | 0));
      if (i.q) { ev.q = clean(i.q, CAP.search).toLowerCase(); if (!ev.q) return; }
      if (type === 'page') { const k = ev.page + '/' + (ev.part || ''), now = Date.now(); if (k === lastPage && now - lastPageAt < 2500) return; lastPage = k; lastPageAt = now; }
      queue.push(ev); used++;
      later();
    } catch (e) { /* never in the way */ }
  };
  track.on = ON;
  /* Send feedback works in this copy; "Was this page helpful?" is offered only where it can really go. */
  track.can = CAN;
  track.votes = CAN && BH.variant !== 'artifact';
  track.flush = () => flush(false);

  /* What someone typed in Quick-Self Help: kept once the typing pauses, or when they open an answer. */
  const pending = {};
  track.search = (q, n, top, where) => {
    if (!ON) return;
    const k = where || 'page', t = String(q || '').trim();
    clearTimeout(pending[k] && pending[k].t);
    if (t.length < 3) { delete pending[k]; return; }
    const go = () => { const p = pending[k]; delete pending[k]; if (p && p.q !== track['last' + k]) { track['last' + k] = p.q; track('qsh_search', { q: p.q, n: p.n, top: p.top, via: k }); } };
    pending[k] = { q: t, n, top, t: setTimeout(go, 1600), go };
  };
  track.searchNow = (where) => { const p = pending[where || 'page']; if (p) { clearTimeout(p.t); p.go(); } };

  /* ---------- feedback ----------
     One event, cleaned, in its own request, at once. Resolves to what happened, so the page can say it plainly:
       'sent'     the browser sent it (Google's answer can't be read: not a proof that it arrived)
       'offline'  the device is offline: nothing was tried
       'failed'   the request didn't go through
       'blocked'  the Claude version: its sandbox stops pages reaching other sites
       'off'      this copy of the hub has no form set
     Nothing is ever cleared here: the page keeps the CB's words until it is told 'sent'. */
  BH.sendFeedback = (f) => new Promise((done) => {
    if (!CAN) { done('off'); return; }
    if (nav.onLine === false) { done('offline'); return; }
    const i = f || {}, ev = { t: 'feedback', d: device(), source: id(i.source) || 'form' };
    if (i.section) ev.section = id(i.section);
    if (i.page) ev.page = id(i.page);
    if (i.kind) ev.kind = clean(i.kind, 60);
    if (i.rating !== undefined && i.rating !== null && i.rating !== '') ev.rating = String(i.rating).slice(0, 12);
    if (i.text) ev.text = clean(i.text, CAP.text);
    const why = () => (nav.onLine === false ? 'offline' : BH.variant === 'artifact' ? 'blocked' : 'failed');
    let ctl = null, t = 0;
    try { ctl = root.AbortController ? new root.AbortController() : null; } catch (e) { ctl = null; }
    if (ctl) t = setTimeout(() => ctl.abort(), CAP.wait);
    try {
      post(encode([ev]), false, ctl ? ctl.signal : undefined).then(() => { clearTimeout(t); done('sent'); }, () => { clearTimeout(t); done(why()); });
    } catch (e) { clearTimeout(t); done(why()); }
  });

  if (ON) {
    const leave = () => { Object.keys(pending).forEach((k) => track.searchNow(k)); flush(true); };
    root.addEventListener('pagehide', leave);
    root.document.addEventListener('visibilitychange', () => { if (root.document.visibilityState === 'hidden') leave(); });
    root.addEventListener('online', () => flush(false));
  }
})(window);
