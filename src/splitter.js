/* Beekeeper Hub · Video splitter. One big recording goes in; parts small enough for the task come out, each under the file
   name its model needs (screen_recording_a_part1…). There are two ways:
     Same quality   takes a moment: each part is the recording's own bytes.
     Smaller file   the browser makes a lighter copy first, then cuts that too if it has to.
   The recording never leaves the device. The work on the files themselves is in src/mp4.js. */
(function (root) {
  'use strict';
  const BH = root.BH, esc = BH.esc, I = BH.icon, D = BH.data, E = BH.mp4, P = BH.PAGES, doc = root.document, nav = root.navigator || {};
  if (!E || !D.fixes) return;

  /* limits: the upload limits to choose from, in MB. It starts on `usual`, then on the one chosen last.
     limit: the most one part may weigh for it, in bytes: just under it, however a computer counts.
     small: what a smaller copy keeps: its short side in pixels, its pictures a second, and the bits a second for a
     picture of 1080 × 1920 (other sizes in step). The words on a phone's screen stay sharp. */
  const cfg = BH.splitter = { limits: [500, 1000, 2000, 5000], usual: 1000, limit: 0, small: { side: 1080, fps: 30, bits: 3.5e6 } };
  let upTo = 0;
  const limitTo = (mb) => { upTo = cfg.limits.indexOf(mb) >= 0 ? mb : cfg.usual; cfg.limit = upTo * 0.99e6; };
  const label = (mb) => (mb < 1000 ? `${mb} MB` : `${mb / 1000} GB`), under = () => `under ${label(upTo)}`;
  limitTo(BH.state.pref.upTo);
  const MODELS = D.fixes.reset.models.map((m) => ({ id: m.letter.toLowerCase(), letter: m.letter, name: m.name, tone: m.tone }));
  const CLAUDE = BH.variant === 'artifact', COPY = 'splitter-copy-', DAY = 864e5;

  /* The recording being split. It lives here, not in the page: the rest of the hub can be used meanwhile, and coming
     back shows it as it was. same and small are the two ways to save it: { movie, parts, min, ok }. */
  const fresh = (model) => ({ file: null, url: '', movie: null, err: '', note: '', opening: false, model: model || '', go: false, mode: 'same', same: null, small: null, can: null, why: '', job: null, film: null, cheered: false });
  let S = fresh(), host = null, busy = false;
  const here = () => (host && host.isConnected ? host : null);
  const now = () => S[S.mode];
  const model = () => MODELS.filter((m) => m.id === S.model)[0];

  /* ---------- words ---------- */
  const size = (bytes) => {
    const mb = bytes / 1e6;
    if (mb >= 999.5) return `${(mb / 1000).toFixed(2)} GB`;
    return `${mb < 9.95 ? Math.max(mb, 0.1).toFixed(1) : Math.round(mb)} MB`;
  };
  const two = (n) => (n < 10 ? '0' : '') + n;
  const time = (s) => {
    const sec = Math.round(s), min = (sec - sec % 60) / 60;
    return (min < 60 ? [min, two(sec % 60)] : [(min - min % 60) / 60, two(min % 60), two(sec % 60)]).join(':');
  };
  const wait = (s) => (!s ? 'Getting ready…' : s < 50 ? 'Less than a minute left.' : `About ${Math.round(s / 60) || 1} min left.`);
  const many = (n) => (n === 1 ? 'one piece' : `${n} parts`);
  /* The names the guidelines ask for. One piece has no part number. */
  const name = (k, n, type) => ['screen_recording', S.model, ...(n > 1 ? [`part${k + 1}`] : [])].join('_') + '.' + type;
  const say = (t) => { const el = here() && BH.$('#vs-say', host); if (el) el.textContent = t; };
  const SAY = {
    'not-video': ['This isn’t an MP4 or MOV video', 'Choose the recording itself: the video file your phone saved.'],
    'cut-short': ['This file isn’t complete', 'Its end is missing, so it wouldn’t play either. Usually the copy from the phone stopped halfway. Copy the recording again, then choose it here.'],
    'no-picture': ['There’s only sound in this file', 'Choose the screen recording itself.'],
    gone: ['The hub can’t open this file any more', 'It may have been moved or renamed, or it is still downloading. Choose it again.'],
    odd: ['This video can’t be split here', 'It’s stored in an unusual way, which often means another app changed it. Choose the file exactly as your phone saved it. Still stuck? Ask a QM in the War Room.']
  };
  /* Why there is no smaller copy, and what to do. The last words are for a recording that "Same quality" can split. */
  const CANT = {
    tools: ['Making it smaller needs Chrome or Edge', 'Open the hub there, on a computer.', ' Or use “Same quality”: it works here.'],
    picture: ['It can’t be made smaller on this device', 'Another computer, with Chrome or Edge, may be able to do it.', ' Or use “Same quality”: it works here.'],
    space: ['There isn’t enough room on this device', 'Free some space, then try again.', ' Or use “Same quality”: it needs room only for the parts you save.'],
    broke: ['It stopped before the end', 'Keep the hub open and on screen while it works, then try again.', ' Or use “Same quality”: it works here.']
  };
  const cant = (code) => { const [title, text, or] = CANT[code] || CANT.broke; return [title, text + (S.same.parts ? or : '')]; };
  const GOOD = [
    ['quality', 'Does splitting change the quality?', 'No. With “Same quality” each part is the recording’s own picture and sound, copied as they are. Nothing is converted and nothing is cut out: played one after the other, the parts are the whole recording.'],
    ['private', 'Where does my recording go?', 'Nowhere. This page reads it and splits it on your device. It leaves your device only when you upload the parts to your task yourself.'],
    ['limit', 'Which upload limit do I choose?', `Keep ${label(cfg.usual)} unless your task shows another one: parts that small also go through where bigger files are allowed. If an upload says the file is too big, choose ${label(cfg.limits[0])}. The hub remembers your choice.`],
    ['uneven', 'Why do some parts last longer than others?', 'The recording is cut by size, because size is what stops an upload. A minute of scrolling weighs more than a minute of waiting for a reply.'],
    ['smaller', 'What does “Smaller file” change?', 'It makes a new copy, at most 1080 pixels on its short side and 30 pictures a second, so it uploads faster. The words stay readable and the sound isn’t touched. It takes a few minutes, and works best in Chrome or Edge on a computer.'],
    ['failing', 'An upload still fails. What now?', 'Choose a smaller upload limit, or “Smaller file”. Upload one part at a time, and wait until each one has finished. Still stuck? Ask a QM in the War Room.']
  ];

  /* ---------- the work ---------- */
  /* Cuts one version of the recording into n parts, or into as few as fit, and checks them against it. */
  async function cut(x, n) {
    const parts = n ? E.split(x.movie, n) : E.fewest(x.movie, cfg.limit);
    if (!parts || parts.some((p) => p.size > cfg.limit)) return false;
    const ok = await E.check(x.movie, parts);
    forget(x);
    x.parts = parts.map((p) => ({ ...p, url: URL.createObjectURL(p.blob), saved: false }));
    x.ok = ok; x.min = x.min || parts.length; x.where = '';
    return true;
  }
  /* What the upload limit means for this recording: as few parts as fit it, or nothing to do. */
  async function measure(s) {
    const lim = cfg.limit, again = async (x) => { x.min = 0; x.full = false; if (await cut(x)) return true; forget(x); x.parts = null; return false; };
    const fits = await again(s.same);
    if (s.small && !(await again(s.small))) { if (s.small.movie.name) toss(s.small.movie.name); s.small = null; }
    /* Too few places to cut it small enough as it is: a new copy has more of them, even if it isn't much smaller. */
    s.can = await E.able(s.same.movie, { ...cfg.small, any: !fits });
    if (lim !== cfg.limit) { await measure(s); return; }
    s.go = s.file.size > lim || !!(s.job || s.small);
    if (!fits) s.mode = 'small'; else if (!s.job && !s.small) s.mode = 'same';
  }
  /* A download may still be reading an address when the page is done with it, so it goes a minute later. */
  const forget = (x) => { const urls = ((x && x.parts) || []).map((p) => p.url); if (urls.length) setTimeout(() => urls.forEach((u) => URL.revokeObjectURL(u)), 6e4); };

  async function take(file, note) {
    letGo();
    const s = S = Object.assign(fresh(S.movie ? '' : S.model), { file, note: note || '', opening: true });
    paint();
    try {
      const m = await E.open(file);
      if (S !== s) return;
      s.url = URL.createObjectURL(file);
      s.same = { movie: m };
      await measure(s);
      if (S !== s) return;
      s.movie = m;
    } catch (e) {
      if (S !== s) return;
      s.err = /^Not(Readable|Found)Error$/.test(e && e.name) ? 'gone' : SAY[e && e.code] ? e.code : 'odd';
      s.file = null;
    }
    s.opening = false;
    paint(true);
    if (s.err) return;
    const h = here() && BH.$('#vs-rec h2', host); if (h) h.focus({ preventScroll: true });
    if (here()) show(BH.$('#vs-rec', host), 0);
    say(s.go && s.same.parts ? `The recording is split into ${many(s.same.parts.length)}. ${s.model ? 'Save them below.' : 'Now choose the model.'}` : 'The recording is open.');
    film(s);
  }

  /* Lets go of a recording: its parts, the work on it, and the smaller copy the browser kept for it. */
  function letGo() {
    const s = S;
    if (s.job) s.job.end();
    forget(s.same); forget(s.small);
    if (s.url) setTimeout(() => URL.revokeObjectURL(s.url), 6e4);
    if (s.small && s.small.movie.name) setTimeout(() => toss(s.small.movie.name), s.small.parts.some((p) => p.saved) ? 6e5 : 0);
  }
  const toss = (id) => { try { nav.storage.getDirectory().then((store) => store.removeEntry(id)).catch(() => null); } catch (e) { /* this browser keeps no copies */ } };
  /* A closed tab can leave its smaller copy behind. Each one is named for the moment it was made: after a day it goes. */
  async function sweep() {
    try {
      const store = await nav.storage.getDirectory(), old = [];
      for await (const id of store.keys()) if (id.startsWith(COPY) && Date.now() - Number(id.slice(COPY.length)) > DAY) old.push(id);
      old.forEach(toss);
    } catch (e) { /* this browser keeps no copies */ }
  }

  /* The smaller copy, in a worker, so the page stays quick. Where a page may not start one, in the page. */
  function shrink() {
    const s = S, o = { ...cfg.small, name: COPY + Date.now() }, t0 = Date.now();
    let quit = () => {};
    const job = s.job = { p: 0, left: 0, end() { s.job = null; quit(); awake(false); toss(o.name); } };
    const step = (p) => {
      if (s.job !== job) return;
      /* What is left follows from how long the work took so far. The first moments say too little. */
      const spent = (Date.now() - t0) / 1000;
      job.p = p; job.left = p < 0.02 ? 0 : spent / p - spent;
      gauge();
    };
    const fail = (code) => { if (s.job !== job) return; job.end(); s.why = CANT[code] ? code : 'broke'; if (S === s) { steps(); say(CANT[s.why][0]); } };
    const done = async (m) => {
      if (s.job !== job) return;
      const x = { movie: m };
      try { if (Math.abs(m.end - s.movie.end) > 0.5 || !(await cut(x)) || !x.ok) { fail('broke'); return; } } catch (e) { fail('broke'); return; }
      if (s.job !== job) return;
      s.job = null; s.small = x; awake(false);
      if (S !== s) return;
      if (!here()) ready();
      steps(true); titled();
      say(`The smaller copy is ready: ${size(x.parts.reduce((n, p) => n + p.size, 0))}, ${many(x.parts.length)}.`);
      const li = here() && S.mode === 'small' && BH.$('.vs-part', host); if (li) BH.burst(li, 14);
    };
    const inPage = () => { let off = false; quit = () => { off = true; }; E.shrink(s.movie, { ...o, on: step, stopped: () => off }).then(done, (e) => fail(e && e.code)); };
    s.why = '';
    awake(true);
    try {
      const src = URL.createObjectURL(new Blob([`(${E.source})().serve(self)`], { type: 'text/javascript' })), w = new root.Worker(src);
      let up = false;
      quit = () => w.terminate();
      w.onerror = (e) => { e.preventDefault(); w.terminate(); URL.revokeObjectURL(src); if (up) fail('broke'); else inPage(); };
      w.onmessage = ({ data }) => {
        if (data.ready) { up = true; URL.revokeObjectURL(src); w.postMessage({ file: s.file, o }); }
        else if (data.p !== undefined) step(data.p);
        else { w.terminate(); if (data.done) done(data.done); else fail(data.fail); }
      };
    } catch (e) { inPage(); }
  }
  /* It is ready, and the CB is on another page of the hub: a bee says so, and leads back. */
  function ready() {
    const el = BH.h(`<a class="vs-ready" href="#splitter" role="status">${BH.art.bee()}<span><b>Your smaller recording is ready</b><small>Open the Video splitter to save it</small></span>${I('arrow', 18)}</a>`), gone = () => { root.removeEventListener('hashchange', gone); el.remove(); };
    doc.body.appendChild(el);
    root.addEventListener('hashchange', gone);
  }
  /* Phones switch off their screen, and stop the page with it: not while it works. */
  let glow = null, working = false;
  async function awake(on) {
    working = on;
    if (glow) { glow.release().catch(() => null); glow = null; }
    if (!on || !nav.wakeLock) return;
    let held = null;
    try { held = await nav.wakeLock.request('screen'); } catch (e) { /* it may go dark: the work goes on when the page is back */ }
    if (held && working && !glow) glow = held; else if (held) held.release().catch(() => null);
  }

  /* A strip of pictures from the recording, so the cuts are easy to picture. Only for looks: where the browser can't play
     this kind of video, the honeycomb under it stays. */
  async function film(s) {
    const box = here() && BH.$('.vs-frames', host);
    if (!box || s.film) return;
    const m = s.movie, wide = (m.turned ? m.h / m.w : m.w / m.h) || 0.5, n = Math.max(4, Math.min(26, Math.round(box.clientWidth / (box.clientHeight * wide))));
    s.film = { n, list: [] };
    slots(s);
    const v = doc.createElement('video');
    v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = s.url;
    const until = (type, ms) => new Promise((ok, no) => {
      const over = (f) => () => { clearTimeout(t); v.removeEventListener(type, good); v.removeEventListener('error', bad); f(); }, good = over(ok), bad = over(no), t = setTimeout(bad, ms);
      v.addEventListener(type, good); v.addEventListener('error', bad);
    });
    try {
      await until('loadeddata', 12000);
      const keys = (m.starts || []).map((x) => x.t);
      let was = 0;
      for (let k = 0; k < n && S === s; k++) {
        const want = m.end * (k + 0.5) / n; let at = 0;
        for (const t of keys) if (t <= want) at = t;
        if (at !== was) { was = at; v.currentTime = at + 0.01; await until('seeked', 5000); }
        const c = doc.createElement('canvas');
        c.height = 168; c.width = Math.max(1, Math.round(168 * wide));
        c.getContext('2d').drawImage(v, 0, 0, c.width, c.height);
        s.film.list[k] = c;
        slots(s);
      }
    } catch (e) { /* the honeycomb stays */ }
    v.removeAttribute('src'); v.load();
  }
  function slots(s) {
    const box = here() && S === s && s.film && BH.$('.vs-frames', host);
    if (!box) return;
    if (box.children.length !== s.film.n) box.innerHTML = '<i></i>'.repeat(s.film.n);
    s.film.list.forEach((c, k) => { if (c && c.parentNode !== box.children[k]) box.children[k].appendChild(c); });
  }

  /* ---------- what it looks like ---------- */
  const no = (k) => `<span class="fx-n sm">${k}</span>`;
  const callout = (kind, [title, text]) => `<div class="callout ${kind}" role="${kind === 'err' ? 'alert' : 'note'}"><h3>${esc(title)}</h3><p>${esc(text)}</p></div>`;
  /* The button someone just pressed keeps the keyboard's place when its section is drawn again. */
  function put(id, html) {
    const el = here() && BH.$('#' + id, host);
    if (!el) return null;
    const on = el.contains(doc.activeElement) ? doc.activeElement.getAttribute('data-vs') : '';
    el.innerHTML = html; el.hidden = !html;
    const twin = { less: 'more', more: 'less', shrink: 'stop', stop: 'shrink' }[on];
    const b = on && (BH.$(`[data-vs="${on}"]:not([disabled])`, el) || (twin && BH.$(`[data-vs="${twin}"]:not([disabled])`, el)));
    if (b) b.focus({ preventScroll: true });
    return el;
  }
  /* Brings the next step into view when it is below the fold. */
  function show(el, edge) {
    if (!el || el.hidden) return;
    const r = el.getBoundingClientRect(), low = root.innerHeight * (edge === 0 ? 1 : 0.7);
    if (r.top > low || r.top < 0) el.scrollIntoView({ block: 'start', behavior: BH.reduced() ? 'auto' : 'smooth' });
  }

  /* The jar the recording goes into: a strip of film dips in and out while a bee looks on. */
  const holes = [9, 18, 27, 36, 45, 54].map((y) => `<rect x="45" y="${y}" width="4" height="5" rx="1"/><rect x="71" y="${y}" width="4" height="5" rx="1"/>`).join('');
  const art = () => `<span class="vs-art" aria-hidden="true"><svg viewBox="0 0 120 106" focusable="false"><g class="vs-strip"><rect class="vs-tape" x="42" y="4" width="36" height="64" rx="5"/><g class="vs-holes">${holes}</g><rect class="vs-shot" x="52" y="9" width="16" height="23" rx="2.5"/><rect class="vs-shot two" x="52" y="36" width="16" height="23" rx="2.5"/></g><path class="vs-honey" d="M24 74c8-6 16 4 24 0s16-4 24 0 16 4 24 0v14a13 13 0 0 1-13 13H37a13 13 0 0 1-13-13z"/><path class="vs-glass" d="M31 51h58a7 7 0 0 1 7 7v30a13 13 0 0 1-13 13H37a13 13 0 0 1-13-13V58a7 7 0 0 1 7-7z"/><path class="vs-shine" d="M33 62v20"/><rect class="vs-rim" x="27" y="43" width="66" height="10" rx="5"/></svg><span class="vs-abee">${BH.art.bee()}</span></span>`;

  /* The upload limit, where it can be changed at any time. */
  const limits = () => `<div class="vs-limit"><b id="vs-ll">${I('up', 18)} Upload limit</b><div class="seg" role="group" aria-labelledby="vs-ll">${cfg.limits.map((mb) => `<button type="button" data-vs="limit:${mb}" aria-pressed="${mb === upTo}">${label(mb)}</button>`).join('')}</div><small>Not sure? Keep ${label(cfg.usual)}.</small></div>`;

  const empty = () => {
    const m = model();
    return `${S.err ? callout('err', SAY[S.err]) : ''}
      <label class="vs-drop${S.opening ? ' busy' : ''}"><input class="sr-only" type="file" accept=".mp4,.mov,.m4v,video/*" data-vs-file aria-label="Choose your screen recording, an MP4 or MOV video"${S.opening ? ' disabled' : ''}>
        ${art()}
        <b>${S.opening ? 'Opening the recording…' : m ? `Now the ${esc(m.name)} recording` : 'Choose your screen recording'}</b>
        <span class="vs-sub">The MP4 or MOV video from your phone, any size.</span>
        <span class="btn pri big">${I('record', 20)} Choose the recording</span>
        <small class="vs-or">or drop it here</small>
      </label>
      ${limits()}
      <ul class="vs-why"><li>${I('lock', 17)} Stays on your device</li><li>${I('clock', 17)} Ready in seconds</li><li>${I('ok', 17)} Same quality, nothing cut out</li></ul>`;
  };

  const card = () => {
    const m = S.movie, up = m.turned ? [m.h, m.w] : [m.w, m.h];
    return `<h2 class="sec-h vs-h" tabindex="-1">${no(1)} Your recording</h2>
      <div class="vs-file">
        <div class="vs-fh"><span class="ob-tic">${I('record', 22)}</span><div class="vs-ft"><b>${esc(S.file.name)}</b><small><span>${size(S.file.size)} ·</span> <span>${time(m.end)} ·</span> <span>${up[0]} × ${up[1]}</span></small></div><button type="button" class="btn sm" data-vs="other" aria-label="Change the recording">${I('redo', 15)} Change</button></div>
        <div class="vs-film" aria-hidden="true"><div class="vs-frames"></div><div class="vs-cuts"></div></div>
        <div class="vs-marks" aria-hidden="true"></div>
        <div class="vs-verdict"></div>
        ${S.note ? `<p class="vs-note">${I('bulb', 16)}<span>${esc(S.note)}</span></p>` : ''}
        ${limits()}
      </div>`;
  };

  /* Where the cuts fall on the strip, and what comes of it, in one line. */
  function verdict(anim) {
    const el = here() && BH.$('.vs-verdict', host);
    if (!el) return;
    const x = now(), parts = (x && x.parts) || [], n = parts.length, end = S.movie.end, big = S.file.size > cfg.limit, light = S.can && S.can.why !== 'small';
    const other = BH.$('[data-vs="other"]', host); if (other) other.hidden = !!S.job;
    if (!S.go) {
      el.innerHTML = `<div class="vs-fits">${BH.art.bee()}<div><b>It already fits. Upload it as it is.</b><p>${size(S.file.size)} is ${under()}, so there’s nothing to do here. If the upload still won’t go through, split it or make it smaller.</p><div class="row"><button type="button" class="btn sm" data-vs="split">${I('scissors', 16)} Split it anyway</button>${light ? `<button type="button" class="btn sm" data-vs="lighter">${I('jar', 16)} Make it smaller</button>` : ''}</div></div></div>`;
    } else {
      const chip = (tone, icon, t) => `<span class="chip ${tone}">${I(icon, 14)} ${t}</span>`, all = parts.reduce((a, p) => a + p.size, 0);
      el.innerHTML = S.mode === 'small' && S.small ? `${chip('vs-good', 'ok', `${size(S.file.size)} → ${size(all)}`)}<span>The smaller copy is <b>${many(n)}</b>${n > 1 ? ', each' : ','} ${under()}.</span>`
        : `${big ? chip('amber', 'scissors', 'Too big for one upload') : chip('vs-good', 'ok', 'Fits in one upload')}<span>${n > 1 ? `${big ? 'It splits' : 'Split'} into <b>${n} parts</b>${big ? `, each ${under()}` : ''}.` : n ? 'In one piece, it’s your own file: upload it as it is.' : S.mode === 'same' ? 'It can’t be cut small enough as it is. Make it smaller instead.' : S.can && S.can.ok ? `A smaller copy would be about <b>${size(S.can.bytes)}</b>.` : 'A smaller copy can’t be made in this browser.'}</span>`;
    }
    const box = BH.$('.vs-cuts', host), marks = BH.$('.vs-marks', host), on = S.go && n > 1, room = marks.clientWidth / 100;
    const close = parts.some((p, k) => k && k < n - 1 && (p.to - p.from) / end * 100 * room < 40);
    box.className = 'vs-cuts' + (anim ? ' anim' : '') + (n > 7 || close ? ' tight' : '');
    box.innerHTML = on ? parts.slice(1).map((p) => { const at = p.from / end; return `<span class="vs-cut" style="--x:${(at * 100).toFixed(2)}%;--d:${Math.round(at * 1000)}ms"><i>${I('scissors', 16)}</i></span>`; }).join('') + (anim ? `<span class="vs-fly">${BH.art.bee()}</span>` : '') : '';
    marks.innerHTML = on ? parts.map((p, k) => { const w = (p.to - p.from) / end * 100; return `<span style="left:${(p.from / end * 100).toFixed(2)}%;width:${w.toFixed(2)}%">${w * room > 100 ? `Part ${k + 1} · ${time(p.to - p.from)}` : w * room > 46 ? `Part ${k + 1}` : w * room > 14 ? k + 1 : ''}</span>`; }).join('') : `<span style="left:0;width:50%;text-align:left">0:00</span><span style="left:50%;width:50%;text-align:right">${time(end)}</span>`;
  }

  const models = () => `<h2 class="sec-h vs-h">${no(2)} Which model did you record?</h2>
    <div class="vs-models${S.model ? '' : ' ask'}" role="group" aria-label="Which model did you record?">${MODELS.map((m) => `<button type="button" class="vs-model ${esc(m.tone)}" data-vs="model:${m.id}" aria-pressed="${m.id === S.model}"><span class="mb ${esc(m.tone)}">${esc(m.letter)}</span><b>${esc(m.name)}</b><span class="vs-tick" aria-hidden="true">${I('ok', 20)}</span></button>`).join('')}</div>
    ${S.model ? '' : `<p class="fx-lead vs-hint">It decides the file names, so they’re right for your task.</p>`}`;

  /* How full a jar is: to the brim at the upload limit. */
  const full = (bytes) => Math.min(1, Math.max(0.08, bytes / cfg.limit)).toFixed(3);
  const item = (p, k, n) => {
    const f = name(k, n, p.type), label = n > 1 ? `part ${k + 1}` : 'the smaller copy', cls = `btn ${p.saved ? '' : 'pri'}`, inner = p.saved ? `${I('ok', 18)} Saved` : `${I('down', 18)} Download`;
    return `<li class="vs-part${p.saved ? ' saved' : ''}" style="--i:${Math.min(k, 9)};--lv:${full(p.size)}">
      <span class="vs-jar" aria-hidden="true"><i></i><b>${n > 1 ? k + 1 : esc(model().letter)}</b></span>
      <div class="vs-pt"><b>${n > 1 ? `Part ${k + 1}` : 'One piece'}</b><code>${esc(f)}</code><small>${size(p.size)} · ${time(p.from)} to ${time(p.to)}</small></div>
      <div class="vs-pa"><button type="button" class="btn ghost" data-vs="play:${k}" aria-expanded="false" aria-label="Play ${label}">${I('play', 18)} <span>Play</span></button>${CLAUDE ? `<button type="button" class="${cls}" data-vs="save:${k}" aria-label="Download ${label}">${inner}</button>` : `<a class="${cls}" href="${p.url}" download="${esc(f)}" data-vs="save:${k}" aria-label="Download ${label}">${inner}</a>`}</div>
    </li>`;
  };
  const EVERY = 'Save every part to a folder', folder = () => !CLAUDE && typeof root.showDirectoryPicker === 'function' && root.self === root.top;

  function save() {
    const x = now(), can = S.can, n = x && x.parts ? x.parts.length : 0, light = can && can.why !== 'small', job = S.job;
    const seg = light ? `<div class="seg" role="group" aria-label="How to save it"><button type="button" data-vs="mode:same" aria-pressed="${S.mode === 'same'}"${S.same.parts ? '' : ' disabled'}>Same quality</button><button type="button" data-vs="mode:small" aria-pressed="${S.mode === 'small'}">Smaller file${S.small ? I('ok', 15) : ''}<span class="vs-sp"></span></button></div>` : '';
    const count = n ? `<div class="vs-count" role="group" aria-label="How many parts"><span>Parts</span><button type="button" data-vs="less" aria-label="One part fewer"${n <= x.min ? ` disabled title="${n > 1 ? `${n} is the fewest that keeps each part ${under()}` : 'It’s in one piece'}"` : ''}>−</button><b aria-live="polite">${n}</b><button type="button" data-vs="more" aria-label="One part more"${x.full ? ' disabled' : ''}>+</button></div>` : '';
    let body = '';
    if (S.mode === 'small' && !S.small) {
      const stop = S.why || (can && !can.ok ? can.why : '');
      body = job ? `<div class="vs-work"><div class="prog"><div class="barw"><div class="bar" role="progressbar" aria-label="Making the smaller copy" aria-valuemin="0" aria-valuemax="100"><i></i></div><span class="bar-bee">${BH.art.bee()}</span></div><span class="vs-pc"></span></div>
          <div class="vs-wf"><p><b class="vs-left"></b> Leave the hub open, and don’t switch your screen off. You can use its other pages meanwhile.</p><button type="button" class="btn sm" data-vs="stop">${I('x', 16)} Stop</button></div></div>`
        : `${stop ? callout(stop === 'broke' || stop === 'space' ? 'err' : 'warn', cant(stop)) : ''}${can && can.ok ? `<div class="vs-offer"><span class="vs-jar" style="--lv:${full(can.bytes)}" aria-hidden="true"><i></i></span><div><b>About ${size(can.bytes)} instead of ${size(S.file.size)}</b><p>A lighter copy uploads faster. The words stay readable and the sound isn’t touched. Making it takes a few minutes, here on your device.</p></div><button type="button" class="btn pri" data-vs="shrink">${I('jar', 18)} ${S.why ? 'Try again' : 'Make it smaller'}</button></div>` : ''}`;
    } else if (!x.ok) body = callout('err', ['The parts didn’t add up', 'So they aren’t offered here. Choose the recording again. If it happens twice, ask a QM in the War Room.']);
    else if (n === 1 && S.mode === 'same') body = `<p class="vs-own">${I('ok', 18)}<span>In one piece, it’s the file you already have. Press + to split it.</span></p>`;
    else body = `<ol class="vs-parts">${x.parts.map((p, k) => item(p, k, n)).join('')}</ol>
      <div class="vs-foot"><p class="vs-ok">${I('ok', 17)}<span>Checked: ${n > 1 ? 'the parts add up to' : 'it has'} the whole recording, ${time(x.movie.end)}, with nothing missing.</span></p>${n > 1 && folder() && !x.parts.every((p) => p.saved) ? `<button type="button" class="btn" data-vs="all">${I('folder', 18)} <span>${EVERY}</span></button>` : ''}</div>
      <p class="vs-note" id="vs-saved" role="status"${x.where ? '' : ' hidden'}>${x.where ? `They’re in a new folder, <b>${esc(x.where)}</b>, inside the one you chose.` : ''}</p>`;
    return `<h2 class="sec-h vs-h">${no(3)} ${n > 1 ? 'Save the parts' : n && S.mode === 'same' ? 'Nothing to save' : 'Save it'}</h2>${seg || count ? `<div class="vs-opts">${seg}${count}</div>` : ''}${body}`;
  }

  /* What to do with them: a picture of that model's Screen Recording field, filling as the parts are saved. */
  const upload = () => {
    const x = now(), m = model(), n = x.parts.length, own = n === 1 && S.mode === 'same';
    return `<h2 class="sec-h vs-h">${no(4)} ${n > 1 ? 'Upload every part, in order' : 'Upload it'}</h2>
      <div class="vs-up"><article class="fx-field ${esc(m.tone)}"><header><span class="mb">${esc(m.letter)}</span><div><b>Rate Model ${esc(m.letter)}</b><small>${esc(m.name)}</small></div></header>
          <div class="fx-input"><small>Screen Recording</small><ol class="vs-slots">${x.parts.map((p, k) => `<li class="${p.saved || own ? 'on' : ''}">${I(p.saved || own ? 'ok' : 'file', 15)} <code>${esc(own ? S.file.name : name(k, n, p.type))}</code></li>`).join('')}</ol></div></article>
        <div class="vs-ut"><p>In your task, open <b>Rate Model ${esc(m.letter)}</b> and add ${n > 1 ? 'the parts to its <b>Screen Recording</b> field, part 1 first' : 'it to the <b>Screen Recording</b> field'}.</p>${n > 1 ? `<p class="vs-never">${I('alert', 18)}<span><b>Leave none out.</b> A missing part makes the recording incomplete.</span></p>` : ''}
          <p class="more">${I('arrow', 16)} <a href="#record/step-6">What else to upload for each model</a></p></div></div>`;
  };
  const again = () => `<div class="next-card vs-next"><span><b>Another recording to split?</b> Choose its model, then the file.</span><span class="row">${MODELS.filter((m) => m.id !== S.model).map((m) => `<button type="button" class="btn" data-vs="next:${m.id}"><span class="mb ${esc(m.tone)}">${esc(m.letter)}</span> ${esc(m.name)}</button>`).join('')}</span></div>`;

  function steps(anim) {
    if (!here() || !S.movie) return;
    const ready = S.go && S.model, x = now(), list = ready && x && x.parts && x.ok;
    verdict(anim);
    put('vs-model', S.go ? models() : '');
    const el = put('vs-save', ready ? save() : '');
    if (el) el.classList.toggle('anim', !!anim);
    put('vs-upload', list ? upload() : '');
    put('vs-again', list ? again() : '');
    if (S.job) gauge();
  }
  function paint(anim) {
    if (!here()) return;
    put('vs-rec', S.movie ? card() : empty());
    BH.$('#how', host).hidden = !!S.movie;
    if (S.movie) { slots(S); steps(anim); } else ['vs-model', 'vs-save', 'vs-upload', 'vs-again'].forEach((id) => put(id, ''));
  }
  /* How far the smaller copy is, without drawing the step again. */
  function gauge() {
    const j = S.job, w = here() && j && BH.$('.vs-work', host), p = j ? Math.floor(j.p * 100) : 0, sp = here() && BH.$('.vs-sp', host);
    titled();
    if (sp) sp.textContent = j ? ` · ${p}%` : '';
    if (!w) return;
    BH.$('.bar', w).setAttribute('aria-valuenow', p); BH.$('.bar i', w).style.width = p + '%';
    BH.$('.bar-bee', w).style.setProperty('--p', p);
    BH.$('.vs-pc', w).textContent = p + '%'; BH.$('.vs-left', w).textContent = wait(j.left);
  }
  /* The browser tab shows how far it is, for someone waiting in another one. */
  const titled = () => { if (here()) doc.title = `${S.job ? Math.floor(S.job.p * 100) + '% · ' : ''}${P.splitter.title} · Beekeeper Hub`; };

  /* ---------- pressing things ---------- */
  function saved(k) {
    const x = now(), p = x.parts[k];
    if (!p || p.saved) return;
    p.saved = true;
    const all = x.parts.every((q) => q.saved);
    /* After the click has done its work: a download starts from the very link that was pressed. */
    setTimeout(() => {
      steps();
      if (!all || S.cheered) return;
      S.cheered = true;
      say('All saved. Upload every part, in order.');
      const up = here() && BH.$('#vs-upload', host);
      if (up) { up.classList.add('lit'); BH.burst(BH.$('.fx-field', up), 16); show(up); }
      BH.beeParade();
    }, 80);
  }
  const note = (t) => { const el = here() && BH.$('#vs-saved', host); if (el) { el.textContent = t; el.hidden = !t; } };
  /* In Claude a page can't start a download itself: Claude saves the file, and asks the CB first. */
  let saver = null;
  const SAVER = {
    off: 'Claude can’t save files here. Open the hub’s web version, or its one-file version, to save this.',
    rate_limited: 'Claude is still busy with the last file. Answer its question, or wait a moment, then try again.',
    too_large: 'This is too big for the Claude app. Press + for smaller parts, or open the hub on a computer.'
  };
  async function inClaude(k) {
    const x = now(), p = x.parts[k];
    let d = null;
    note('');
    try { saver = saver || root.claude.use('downloads'); d = await Promise.race([saver, new Promise((ok) => setTimeout(ok, 15000, null))]); } catch (e) { d = null; }
    /* It takes no MOV files from a page. */
    if (!d || p.type === 'mov') { note(SAVER.off); return; }
    try { await d.save({ filename: name(k, x.parts.length, p.type), data: p.blob }); saved(k); }
    catch (e) { const c = e && e.code; if (c !== 'declined') note(SAVER[c] || SAVER.off); }
  }
  /* Into a new folder of their own, so nothing already on the computer is replaced. */
  async function all(btn) {
    const x = now(), n = x.parts.length, label = BH.$('span', btn), base = 'screen_recording_' + S.model;
    let top;
    note('');
    try { top = await root.showDirectoryPicker({ mode: 'readwrite' }); } catch (e) { if (e.name !== 'AbortError') note('This browser can’t save to a folder here. Download the parts one by one.'); return; }
    btn.disabled = true;
    try {
      let dir = base;
      for (let k = 2; ; k++) { try { await top.getDirectoryHandle(dir); } catch (e) { if (e.name === 'NotFoundError') break; if (e.name !== 'TypeMismatchError') throw e; } dir = `${base} (${k})`; }
      const to = await top.getDirectoryHandle(dir, { create: true });
      for (let k = 0; k < n; k++) {
        label.textContent = `Saving ${k + 1} of ${n}…`;
        await x.parts[k].blob.stream().pipeTo(await (await to.getFileHandle(name(k, n, x.parts[k].type), { create: true })).createWritable());
      }
      if (now() !== x) return;
      x.where = dir;
      x.parts.forEach((p, k) => { if (k < n - 1) p.saved = true; });
      saved(n - 1);
    } catch (e) {
      btn.disabled = false; label.textContent = EVERY;
      note('That didn’t work. The disk may be full, or the folder is protected. Try another folder, or download the parts one by one.');
    }
  }
  function play(k, btn) {
    const li = btn.closest('.vs-part'), old = BH.$('video, .vs-noplay', li);
    BH.$$('.vs-part', host).forEach((x) => { const v = BH.$('video, .vs-noplay', x); if (v) v.remove(); const b = BH.$('[data-vs^="play:"]', x); b.setAttribute('aria-expanded', 'false'); b.innerHTML = `${I('play', 18)} <span>Play</span>`; });
    if (old) return;
    const v = doc.createElement('video');
    v.controls = true; v.playsInline = true; v.src = now().parts[k].url;
    v.addEventListener('error', () => { if (v.isConnected) v.replaceWith(BH.h('<p class="vs-noplay">This browser can’t play this kind of video, but the part itself is fine: download it and open it on your device.</p>')); });
    li.appendChild(v);
    btn.setAttribute('aria-expanded', 'true'); btn.innerHTML = `${I('x', 18)} <span>Close</span>`;
    const p = v.play(); if (p && p.catch) p.catch(() => {});
  }
  /* One part more or fewer. A count that can't be made (too few places to cut) is passed over. */
  async function count(d) {
    const x = now(); let n = x.parts.length + d;
    for (let tries = 0; tries < 5 && n >= x.min; tries++, n += d) if (await cut(x, n)) { x.full = false; steps(true); say(`Now ${many(n)}.`); return; }
    if (d > 0) { x.full = true; steps(); }
  }
  const DO = {
    other() { letGo(); S = fresh(); paint(); const i = BH.$('[data-vs-file]', host); if (i) i.focus({ preventScroll: true }); show(host, 0); },
    next(id) { letGo(); S = fresh(id); paint(); show(host, 0); const i = BH.$('[data-vs-file]', host); if (i) { i.focus({ preventScroll: true }); i.click(); } },
    model(id) { const first = !S.model; S.model = id; steps(first); if (first) show(BH.$('#vs-save', host)); },
    async split() { S.go = true; S.mode = 'same'; if (S.same.parts && S.same.parts.length < 2) { S.same.min = 1; await cut(S.same, 2).catch(() => {}); } steps(true); show(BH.$('#vs-model', host)); },
    lighter() { S.go = true; S.mode = 'small'; steps(true); show(BH.$('#vs-model', host)); },
    mode(id) { if (S.mode === id) return; S.mode = id; steps(true); },
    /* Another upload limit: the recording is cut again to fit it, and the next one starts with it. */
    async limit(mb) {
      if (+mb === upTo) return;
      limitTo(+mb); BH.state.pref.upTo = upTo; BH.save();
      BH.$$('[data-vs^="limit:"]', host).forEach((b) => b.setAttribute('aria-pressed', String(b.getAttribute('data-vs') === 'limit:' + upTo)));
      const s = S;
      if (!s.movie) { say(`Upload limit: ${label(upTo)}.`); return; }
      await measure(s);
      if (S !== s) return;
      steps(true);
      const n = ((now() || {}).parts || []).length;
      say(!s.go ? `It fits: nothing to split ${under()}.` : n ? `Now ${many(n)}, ${n > 1 ? 'each ' : ''}${under()}.` : 'It can’t be cut that small as it is. Make it smaller instead.');
    },
    async less() { await count(-1); },
    async more() { await count(1); },
    shrink() { shrink(); steps(); },
    stop() { if (S.job) S.job.end(); steps(); titled(); },
    play(k, btn) { play(+k, btn); },
    save(k) { if (CLAUDE) return inClaude(+k); saved(+k); },
    all(_, btn) { return all(btn); }
  };
  async function press(e) {
    const b = e.target.closest('[data-vs]');
    if (!b || b.disabled) return;
    const [what, arg] = b.getAttribute('data-vs').split(':');
    if (busy) { e.preventDefault(); return; }
    const r = DO[what] && DO[what](arg, b);
    if (r && r.then) { busy = true; try { await r; } catch (x) { S = Object.assign(fresh(), { err: 'gone' }); paint(); } finally { busy = false; } }
  }
  /* A video dropped anywhere on this page is taken, and never opened over the hub. */
  const files = (e) => here() && e.dataTransfer && Array.prototype.indexOf.call(e.dataTransfer.types || [], 'Files') >= 0;
  const over = (on) => { const d = here() && BH.$('.vs-drop', host); if (d) d.classList.toggle('over', on); };
  doc.addEventListener('dragover', (e) => { if (files(e)) { e.preventDefault(); over(true); } });
  doc.addEventListener('dragleave', (e) => { if (files(e) && !e.relatedTarget) over(false); });
  doc.addEventListener('drop', (e) => {
    if (!files(e)) return;
    e.preventDefault(); over(false);
    const f = e.dataTransfer.files, n = f.length;
    if (n && !S.opening && !S.job && !busy) take(f[0], n > 1 ? `You dropped ${n} files. This is the first one: split the others after it.` : '');
  });
  doc.addEventListener('visibilitychange', () => { if (S.job && doc.visibilityState === 'visible') awake(true); });
  root.addEventListener('beforeunload', (e) => { if (S.job || (S.small && S.small.parts.some((p) => !p.saved) && S.mode === 'small')) { e.preventDefault(); e.returnValue = ''; } });
  setTimeout(sweep, 4000);

  P.splitter = {
    title: 'Video splitter', nav: 'Video splitter', group: 'task', icon: 'scissors',
    summary: 'Cuts a big screen recording into parts your task accepts, with the right file names. Every second stays in, and it all happens on your own device.',
    render(el) {
      host = el;
      const flow = [['folder', 'Open the recording', 'MP4 or MOV, any size'], ['chat', 'Pick its model', 'Agent Gemini, Muse or Dots'], ['jar', 'Save the parts', 'One jar, one part, already named'], ['up', 'Add them to your task', 'Part 1 first, none left out']];
      el.innerHTML = `<header class="ph"><span class="ph-ic">${I(this.icon, 28)}</span><div><h1>${esc(this.title)}</h1><p>${esc(this.summary)}</p></div></header>
        <p class="sr-only" id="vs-say" role="status"></p>
        <section id="vs-rec"></section><section id="vs-model" hidden></section><section id="vs-save" hidden></section><section id="vs-upload" hidden></section><section id="vs-again" hidden></section>
        <section id="how"><h2 class="sec-h">The four steps</h2><div class="fx-flow vs-flow reveal">${flow.map(([ic, t, s], i) => `${i ? `<span class="fx-arr" aria-hidden="true">${I('arrow', 20)}</span>` : ''}<div class="fx-fstep"><span class="fx-fic">${I(ic, 26)}</span><b>${esc(t)}</b><small>${esc(s)}</small></div>`).join('')}</div></section>
        <section id="good-to-know"><h2 class="sec-h">Good to know</h2><div class="ob-qa">${GOOD.map(([id, q, a], i) => `<details class="ob-q reveal" id="${id}" style="--i:${i}"><summary><span class="ob-qic">${I('help', 19)}</span><span class="ob-qq">${esc(q)}</span><span class="ob-qchev">${I('chev', 16)}</span></summary><div class="ob-qa-a"><p>${esc(a)}</p></div></details>`).join('')}</div></section>`;
      paint();
      if (S.movie && !S.film) root.requestAnimationFrame(() => film(S));
      if (S.job) root.requestAnimationFrame(titled);
      el.addEventListener('click', press);
      el.addEventListener('change', (e) => { const f = e.target.matches('[data-vs-file]') && e.target.files[0]; if (f) take(f); });
    }
  };
})(window);
