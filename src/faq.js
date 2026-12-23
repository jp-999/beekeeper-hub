/* Beekeeper Hub · the Troubleshooting FAQ: type a problem, see the matching questions and the answer as you type.
   Every question, answer and link is written by the team in content/faq.json: nothing here writes or guesses
   an answer. The search forgives what people type: capitals, typos, plurals, word order, words run together and
   filler words ("how do I", "where is the"). It also finds the hub's own pages, for anything the FAQ doesn't cover. */
(function (root) {
  'use strict';
  const BH = root.BH, D = BH.data, doc = root.document;
  const F = D.faq;
  const esc = BH.esc, I = BH.icon;

  /* ---------- words ---------- */
  /* Words that carry no meaning in a search. */
  const STOP = new Set(('a an the and or but if of to in on at by for from with about into onto over after before as ' +
    'i im ive id me my mine we us our you youre your it its they them their this that these those there here ' +
    'is are was were be been being am do does did doing done have has had having can could should would will shall may might must ' +
    'what whats which who whom whose when where wheres why how hows please pls plz hi hello hey thanks thank thx ' +
    'just also still even very really ok okay so then than too any some way').split(' '));
  /* Words people add to a question that help the ranking but must not hide an answer that lacks them. */
  const SOFT = new Set(('get gets got getting make makes made find finds found need needs want wants know use uses used using ' +
    'no not yes help problem problems issue issues error errors wrong question questions work works working ' +
    'doesnt dont didnt isnt arent wasnt cant cannot couldnt wont see seen show shows able unable happen happens happened ' +
    'mean means meaning say says said tell right correct ' +
    'something anything thing things should').split(' '));

  /* Lower case, no accents, no apostrophes; "N/A" and "N/R" kept as words, "turn1" read as "turn 1". */
  const fold = (s) => String(s == null ? '' : s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[’‘'`´]/g, '')
    .replace(/\bn\s*\/\s*a\b/g, ' na ').replace(/\bn\s*\/\s*r\b/g, ' nr ')
    .replace(/([a-z]{3,})(\d)/g, '$1 $2')
    .replace(/[^a-z0-9]+/g, ' ').trim();
  const words = (s) => { const f = fold(s); return f ? f.split(' ') : []; };

  /* The forms of a word that should find each other: link/links, record/recorded/recording, name/named. */
  function variants(w) {
    const out = [w];
    if (w.length < 4 || /\d/.test(w)) return out;
    if (/ies$/.test(w) && w.length > 4) out.push(w.slice(0, -3) + 'y');
    else if (/(ch|sh|x|ss|zz)es$/.test(w)) out.push(w.slice(0, -2));
    else if (/s$/.test(w) && !/(ss|us|is)$/.test(w)) out.push(w.slice(0, -1));
    const m = /^(.{3,}?)(ing|ed)$/.exec(w);
    if (m) {
      const b = m[1];
      out.push(b, b + 'e');
      if (/([b-df-hj-np-tv-z])\1$/.test(b) && !/(ll|ss|zz)$/.test(b)) out.push(b.slice(0, -1));
    }
    return out;
  }

  /* How many single-letter edits apart two words are (a swap of two letters counts as one), up to max. */
  function edits(a, b, max) {
    const la = a.length, lb = b.length;
    if (Math.abs(la - lb) > max) return max + 1;
    let p2 = null, p1 = [], c;
    for (let j = 0; j <= lb; j++) p1[j] = j;
    for (let i = 1; i <= la; i++) {
      c = [i];
      let low = i;
      for (let j = 1; j <= lb; j++) {
        let v = Math.min(p1[j] + 1, c[j - 1] + 1, p1[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, p2[j - 2] + 1);
        c[j] = v;
        if (v < low) low = v;
      }
      if (low > max) return max + 1;
      p2 = p1; p1 = c;
    }
    return p1[lb];
  }

  /* ---------- an index: one per list of things to find ---------- */
  /* Synonyms are groups of words or phrases that mean the same thing in a search (content/faq.json → synonyms).
     A phrase becomes one word, so "side by side" and "SxS" find each other. */
  const SYN = new Map(), PHRASES = [], CANON = new Set();
  for (const group of (F && F.synonyms) || []) {
    const forms = group.map(fold).filter(Boolean);
    const canon = forms[0].replace(/ /g, '');
    CANON.add(canon);
    const all = new Set();
    for (const f of forms) {
      const joined = f.replace(/ /g, '');
      all.add(joined);
      if (f.indexOf(' ') < 0) variants(f).forEach((v) => all.add(v));
      else PHRASES.push({ text: f, canon });
    }
    for (const w of all) { const s = SYN.get(w) || new Set(); all.forEach((x) => s.add(x)); SYN.set(w, s); }
  }
  PHRASES.sort((a, b) => b.text.length - a.text.length);
  /* In what people search, a phrase becomes its one word; in what we wrote, it is added beside the phrase. */
  const phrased = (f, gap) => { let s = ' ' + f + ' '; for (const p of PHRASES) if (s.indexOf(' ' + p.text + ' ') >= 0) s += (gap || '') + p.canon + ' '; return s.trim(); };
  const asWord = (f) => { let s = ' ' + f + ' '; for (const p of PHRASES) s = s.split(' ' + p.text + ' ').join(' ' + p.canon + ' '); return s.trim(); };

  function makeIndex(items, fill) {
    const DF = new Map();
    const docs = items.map((item) => {
      const map = new Map();
      const put = (w, wt) => { if (!(map.get(w) >= wt)) map.set(w, wt); };
      const bag = (text, wt) => {
        const ws = phrased(fold(text)).split(' ').filter(Boolean);
        ws.forEach((w, i) => {
          for (const v of variants(w)) put(v, wt);
          if (i && w.length + ws[i - 1].length > 3) put(ws[i - 1] + w, wt * 0.95);
        });
      };
      const flat = fill(item, bag);
      for (const w of map.keys()) DF.set(w, (DF.get(w) || 0) + 1);
      return { item, map, flat: ' ' + flat + ' ', core: ' ' + flat.split(' ').filter((w) => !STOP.has(w)).join(' ') + ' ' };
    });
    const vocab = [...DF.keys()].sort();
    return { docs, DF, vocab, N: docs.length, cache: new Map() };
  }

  /* The words of a query, without filler words. The last one may still be being typed. */
  function parse(q) {
    /* A phrase that became one word was typed in full: it is not a word still being typed. */
    const typing = !/[\s.,!?;:)]$/.test(String(q));
    const ws = asWord(fold(q)).split(' ').filter(Boolean);
    const seen = new Set(), terms = [];
    ws.forEach((w, i) => {
      if (STOP.has(w) || seen.has(w)) return;
      seen.add(w);
      terms.push({ w, soft: SOFT.has(w), typing: typing && i === ws.length - 1 && !CANON.has(w) });
    });
    if (terms.length && terms.every((t) => t.soft)) terms.forEach((t) => { t.soft = false; });
    return terms;
  }

  /* Every known word a query word can stand for, with how sure that is. A word nobody wrote is probably a
     typo: then the closest known words count, and the search says what it used instead. */
  function meaning(ix, t) {
    const key = t.w + (t.typing ? '…' : '');
    const hit = ix.cache.get(key);
    if (hit) return hit;
    const m = { set: new Map(), fix: null };
    const add = (w, q) => { if (ix.DF.has(w) && !(m.set.get(w) >= q)) m.set.set(w, q); };
    variants(t.w).forEach((v, i) => add(v, i ? 0.97 : 1));
    for (const v of variants(t.w)) for (const s of SYN.get(v) || []) add(s, 0.9);
    /* A synonym's own word ("modela" for "model a") matches only itself and its group: never the start of other words. */
    if (CANON.has(t.w)) { ix.cache.set(key, m); return m; }
    if (t.w.length >= (t.typing ? 1 : 3)) {
      let lo = 0, hi = ix.vocab.length;
      while (lo < hi) { const mid = (lo + hi) >> 1; if (ix.vocab[mid] < t.w) lo = mid + 1; else hi = mid; }
      for (let i = lo; i < ix.vocab.length && ix.vocab[i].startsWith(t.w); i++) add(ix.vocab[i], t.w.length >= 3 ? 0.9 : 0.8);
    }
    if (!m.set.size && t.w.length >= 3 && !/^\d+$/.test(t.w)) {
      const max = t.w.length <= 5 ? 1 : 2;
      let best = null;
      for (const [w, df] of ix.DF) {
        if (w.length < 3 || /\d/.test(w)) continue;
        let d = edits(t.w, w, max);
        if (d > max && t.typing && t.w.length >= 4 && w.length > t.w.length) d = edits(t.w, w.slice(0, t.w.length), 1) <= 1 ? max : max + 1;
        if (d > max) continue;
        m.set.set(w, d <= 1 ? 0.75 : 0.62);
        if (!best || d < best.d || (d === best.d && df > best.df)) best = { w, d, df };
      }
      if (best) m.fix = best.w;
    }
    ix.cache.set(key, m);
    if (ix.cache.size > 4000) ix.cache.clear();
    return m;
  }

  /* Every item that has every meaningful word of the query (in any form, or a typo of it), best first.
     If none has them all, the items with most of them, marked as closest. */
  function find(ix, q, opts) {
    const o = opts || {};
    const terms = parse(q);
    if (!terms.length) return { terms, means: [], items: [], mode: 'empty', fixes: [] };
    const means = terms.map((t) => meaning(ix, t));
    const need = terms.filter((t) => !t.soft).length;
    const phrase = ' ' + terms.filter((t) => !t.soft).map((t) => t.w).join(' ');
    /* The whole query as typed, and its meaningful words in order: a phrasing that says the same wins. */
    const whole = ' ' + fold(q) + ' ', core = ' ' + terms.map((t) => t.w).join(' ') + ' ';
    const idf = (w) => Math.log(1 + ix.N / (ix.DF.get(w) || ix.N));
    const scored = [];
    for (const d of ix.docs) {
      if (o.filter && !o.filter(d.item)) continue;
      let s = 0, hit = 0, inTitle = 0;
      for (let i = 0; i < terms.length; i++) {
        let best = 0, bw = '';
        for (const [w, qual] of means[i].set) { const wt = d.map.get(w); if (wt && wt * qual > best) { best = wt * qual; bw = w; } }
        if (!best) continue;
        s += best * idf(bw) * (terms[i].soft ? 0.3 : 1);
        if (!terms[i].soft) { hit++; if (best >= 2.6) inTitle++; }
      }
      if (!hit) continue;
      if (need > 1 && d.flat.indexOf(phrase + ' ') >= 0) s += 4;
      if (terms.length > 1 && d.core.indexOf(core) >= 0) s += 4;
      if (whole.length > 8 && d.flat.indexOf(whole) >= 0) s += 6;
      if (need && inTitle === need) s += 1.5;
      if (o.boost) s += o.boost(d.item);
      scored.push({ d, s, hit });
    }
    let list = scored.filter((r) => r.hit === need), mode = 'all';
    if (!list.length) { const min = Math.max(1, Math.ceil(need / 2)); list = scored.filter((r) => r.hit >= min); mode = list.length ? 'closest' : 'none'; }
    list.sort((a, b) => b.s - a.s || (o.tie ? o.tie(a.d.item, b.d.item) : 0));
    const fixes = terms.map((t, i) => (means[i].fix ? [t.w, means[i].fix] : null)).filter(Boolean);
    return { terms, means, items: list.map((r) => r.d.item), mode, fixes };
  }

  /* The words of a text that matched, highlighted. */
  function mark(text, means) {
    const keys = new Set();
    for (const m of means) for (const w of m.set.keys()) keys.add(w);
    if (!keys.size) return esc(text);
    return String(text).split(/(\s+)/).map((chunk) => {
      if (!chunk || /^\s+$/.test(chunk)) return chunk;
      const m = /^([^\p{L}\p{N}]*)([\s\S]*?)([^\p{L}\p{N}]*)$/u.exec(chunk);
      const ws = words(m[2]);
      const lit = ws.some((w) => variants(w).some((v) => keys.has(v))) || (ws.length > 1 && keys.has(ws.join('')));
      return esc(m[1]) + (lit ? `<mark>${esc(m[2])}</mark>` : esc(m[2])) + esc(m[3]);
    }).join('');
  }

  /* ---------- the two indexes ---------- */
  const engine = BH.faqEngine = { fold, words, variants, edits, parse, makeIndex, find, mark };
  if (!F || !F.entries || !F.entries.length) return;

  const TOPICS = new Map(F.topics.map((t) => [t.id, t]));
  const byId = new Map(F.entries.map((e) => [e.id, e]));
  const FAQ = makeIndex(F.entries, (e, bag) => {
    bag(e.q, 3);
    e.ph.forEach((p) => bag(p, 2.4));
    e.tags.forEach((t) => bag(t, 2.2));
    /* The gap keeps an added word from reading as the sentence's next one ("…if it isn't split" + "recording"). */
    return [e.q, ...e.ph].map((x) => phrased(fold(x), '| ')).join(' | ');
  });
  /* The main answers (the "Most asked" list) and the send-back reasons the QMs listed first rank a little higher;
     then shorter questions. */
  const MAIN = new Set(F.popular || []);
  const faqOpts = { boost: (e) => (MAIN.has(e.id) ? 1.2 : 0) + (e.error ? (e.error <= 8 ? 0.6 : 0.3) : 0), tie: (a, b) => a.q.length - b.q.length };
  let HUB = null;
  const hubIndex = () => HUB || (HUB = makeIndex(D.search, (e, bag) => { bag(e.t, 3); bag(e.p || '', 1.2); bag(e.x || '', 0.6); return fold(e.t); }));

  BH.faq = {
    search: (q, topic) => find(FAQ, q, Object.assign({ filter: topic ? (e) => e.topic === topic : null }, faqOpts)),
    hub: (q) => find(hubIndex(), q),
    byId: (id) => byId.get(id),
    topics: F.topics,
    mark
  };

  /* ---------- the widget ---------- */
  const reduced = () => BH.reduced();
  /* How many questions show before "Show all": fewer while typing on a phone, so the answer stays above the keyboard. */
  const phone = () => root.matchMedia('(max-width: 640px)').matches;
  const SHOW = (typing) => (phone() ? (typing ? 3 : 5) : (typing ? 5 : 8));
  const ease = 'cubic-bezier(.2, .8, .2, 1)';
  const PLACEHOLDER = 'e.g. Gemini share link, PDF cut off, Turn 1 typo';
  /* Remembered while the hub is open, so Back from a page an answer opened returns to the same answer. */
  const pageMemo = BH.faqMemo = BH.faqMemo || { q: '', topic: '', pin: '' };

  /* opts.id: the prefix of its element ids (two can be on screen at once). opts.overlay: the Ctrl+F window, which starts
     fresh each time and leaves the page's address and scroll alone. opts.bee: the bee that hops when answers change. */
  BH.faqWidget = (host, opts) => {
    const o = opts || {}, P = o.id || 'faq', overlay = !!o.overlay;
    const memo = overlay ? { q: '', topic: '', pin: '' } : pageMemo;
    const popular = (F.popular || []).map((id) => byId.get(id)).filter(Boolean);
    const count = (id) => F.entries.filter((e) => e.topic === id).length;
    host.innerHTML = `
      <section class="faq${overlay ? ' in-spot' : ''}" aria-label="Quick-Self Help">
        ${overlay ? '' : `<div class="faq-top">
          <span class="faq-bee" aria-hidden="true">${BH.art.bee()}</span>
          <div><h2 id="${P}-h">What’s the problem?</h2><p>Type it in your own words, typos and all. The answer shows as you type.</p></div>
        </div>`}
        <div class="faq-box">
          ${I('search', 22)}
          <span class="faq-in" hidden></span>
          <input id="${P}-q" type="search" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="${P}-list" aria-describedby="${P}-status" aria-label="Describe your problem"
            placeholder="${PLACEHOLDER}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="search" maxlength="160">
          <button type="button" class="faq-x" aria-label="Clear the search" hidden>${I('x', 18)}</button>
        </div>
        <p class="faq-status" id="${P}-status" role="status" aria-live="polite"></p>
        <div class="faq-topics" role="group" aria-label="Browse by topic">${F.topics.map((t) => `<button type="button" class="faq-t" data-topic="${esc(t.id)}" aria-pressed="false">${I(t.icon || 'list', 16)}<span>${esc(t.label)}</span><i>${count(t.id)}</i></button>`).join('')}</div>
        <p class="faq-cap" id="${P}-cap"></p>
        <ul class="faq-list" id="${P}-list" role="listbox" aria-label="Matching questions"></ul>
        <button type="button" class="faq-more btn sm" hidden></button>
        <div class="faq-empty" hidden></div>
        <article class="faq-ans" hidden tabindex="-1"></article>
        <div class="faq-hub" hidden></div>
      </section>`;
    const $ = (s) => BH.$(s, host);
    const input = $(`#${P}-q`), list = $(`#${P}-list`), ans = $('.faq-ans'), status = $(`#${P}-status`), cap = $(`#${P}-cap`);
    const more = $('.faq-more'), empty = $('.faq-empty'), hub = $('.faq-hub'), clear = $('.faq-x'), pill = $('.faq-in'), bee = o.bee || $('.faq-bee'), box = $('.faq');
    let topic = '', items = [], active = -1, all = false, shown = '', res = null, hubTimer = 0, lastN = -1;

    function setTopic(id) {
      topic = id && TOPICS.has(id) ? id : '';
      memo.topic = topic;
      BH.$$('.faq-t', host).forEach((b) => b.setAttribute('aria-pressed', String(b.getAttribute('data-topic') === topic)));
      pill.hidden = !topic;
      pill.innerHTML = topic ? `<span>${esc(TOPICS.get(topic).label)}</span><button type="button" aria-label="Search every topic">${I('x', 14)}</button>` : '';
      input.placeholder = topic ? `Search in ${TOPICS.get(topic).label}` : PLACEHOLDER;
    }

    /* Which row is highlighted: the one whose answer shows. */
    function select(i) {
      active = i;
      BH.$$('li[data-id]', list).forEach((li) => li.setAttribute('aria-selected', String(+li.getAttribute('data-i') === i)));
      if (i >= 0 && BH.$(`li[data-i="${i}"]`, list)) input.setAttribute('aria-activedescendant', `${P}-o-${i}`);
      else input.removeAttribute('aria-activedescendant');
    }

    /* The list, animated so it never jumps: rows that stay glide to their new place, new rows fade in. */
    function paintList() {
      const typing = !!(res && res.mode !== 'empty');
      const limit = all ? 80 : SHOW(typing);
      const view = items.slice(0, limit);
      const before = new Map();
      if (!reduced()) BH.$$('li[data-id]', list).forEach((li) => before.set(li.getAttribute('data-id'), li.getBoundingClientRect().top));
      list.innerHTML = view.map((e, i) => {
        const t = TOPICS.get(e.topic) || {};
        return `<li role="option" id="${P}-o-${i}" data-id="${esc(e.id)}" data-i="${i}" aria-selected="false">
          <span class="faq-q">${res && res.means ? mark(e.q, hl(res)) : esc(e.q)}</span>
          <span class="faq-meta">${e.error ? `<b>Common error ${e.error}</b>` : ''}<span>${esc(t.label || '')}</span></span>
        </li>`;
      }).join('');
      select(active < view.length ? active : -1);
      input.setAttribute('aria-expanded', String(view.length > 0));
      more.hidden = items.length <= SHOW(typing);
      more.textContent = all ? 'Show fewer' : `Show all ${items.length}`;
      if (reduced()) return;
      BH.$$('li[data-id]', list).forEach((li, i) => {
        const was = before.get(li.getAttribute('data-id'));
        if (was == null) li.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 200, delay: Math.min(i, 6) * 22, easing: ease, fill: 'backwards' });
        else {
          const dy = was - li.getBoundingClientRect().top;
          if (Math.abs(dy) > 1) li.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: 220, easing: ease });
        }
      });
    }

    /* The words to highlight: the meaningful ones ("Muse link", not "get"), unless the query is only such words. */
    const hl = (r) => { const m = r.means.filter((x, i) => !r.terms[i].soft); return m.length ? m : r.means; };
    const linkRow = (e) => e.links.map((l, i) => `<a class="btn${i ? '' : ' pri'}" href="${esc(l.h)}">${i ? '' : '<span>Open:</span>'}<span class="faq-lt">${esc(l.l)}</span>${I('arrow', 16)}</a>`).join('');
    /* The answer box. A new answer fades in piece by piece, and the box grows or shrinks smoothly to fit it. */
    function paintAnswer(e, pinned) {
      if (!e) { ans.hidden = true; shown = ''; ans.removeAttribute('id'); return; }
      const key = e.id + (pinned ? '+' : '');
      if (key === shown) return;
      const same = shown.replace('+', '') === e.id;
      shown = key;
      if (pinned && !overlay) ans.id = 'faq-' + e.id; else ans.removeAttribute('id');
      if (same) return;
      const h0 = ans.hidden ? 0 : ans.getBoundingClientRect().height;
      const t = TOPICS.get(e.topic) || {};
      ans.hidden = false;
      ans.innerHTML = `
        <header class="faq-ah"><span class="chip">${I(t.icon || 'list', 14)} ${esc(t.label || '')}</span>${e.error && F.errors[e.error] ? `<a class="chip amber" href="#common-errors/${esc(F.errors[e.error])}">${I('alert', 14)} Common error ${e.error}</a>` : ''}</header>
        <h3>${esc(e.q)}</h3>
        <div class="md faq-a">${e.html}</div>
        <div class="faq-go">${linkRow(e)}</div>
        <footer class="faq-af"><button type="button" class="btn sm ghost faq-copy">${I('copy', 16)} Copy a link to this answer</button>${D.ask ? `<a href="#ask">${I('flag', 16)} Still stuck? Ask the QM team</a>` : `<a href="#help">${I('meet', 16)} Still stuck? Get help from a QM</a>`}</footer>`;
      if (reduced()) return;
      const h1 = ans.getBoundingClientRect().height;
      if (h0 && Math.abs(h1 - h0) > 2) ans.animate([{ height: h0 + 'px' }, { height: h1 + 'px' }], { duration: 240, easing: ease });
      BH.$$(':scope > *', ans).forEach((el, i) => el.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 260, delay: 20 + i * 35, easing: ease, fill: 'backwards' }));
    }

    /* The bee gives a little hop when the answers change. */
    function hop() {
      if (reduced() || !bee || !bee.animate || bee.getAnimations().length) return;
      bee.animate([{ transform: 'none' }, { transform: 'translateY(-5px) rotate(-7deg)' }, { transform: 'none' }], { duration: 420, easing: ease });
    }

    /* The hub's own pages that match, when the FAQ has little or nothing for the words typed. */
    function paintHub(text) {
      clearTimeout(hubTimer);
      if (text.length < 3) { hub.hidden = true; return; }
      hubTimer = setTimeout(() => {
        const r = BH.faq.hub(text);
        const top = r.mode === 'none' ? [] : r.items.slice(0, 4);
        if (!top.length || (items.length >= 3 && res && res.mode === 'all')) { hub.hidden = true; return; }
        hub.innerHTML = `<p class="faq-hh">${I('book', 16)} In the hub’s pages</p>${top.map((x) => `<a href="#${esc(x.r)}"${x.a ? ` data-anchor="${esc(x.a)}"` : ''}><b>${mark(x.t.replace(/^(?:\p{Extended_Pictographic}️?\s*)+/u, ''), r.means)}</b><small>${esc(x.p || '')}</small></a>`).join('')}`;
        hub.hidden = false;
      }, 90);
    }

    function run(keep) {
      const text = input.value.trim();
      memo.q = input.value;
      clear.hidden = !input.value;
      res = text ? BH.faq.search(text, topic) : null;
      const browsing = !res || res.mode === 'empty';
      box.classList.toggle('typing', !browsing);
      if (browsing) {
        items = topic ? F.entries.filter((e) => e.topic === topic) : popular;
        cap.textContent = topic ? `${TOPICS.get(topic).label} · ${items.length} questions` : `Most asked · ${F.entries.length} answers in all`;
        cap.hidden = false;
        status.textContent = res ? 'Keep typing: add a word or two about the problem.' : '';
        empty.hidden = true;
        hub.hidden = true;
        lastN = -1;
        if (!keep) all = false;
        active = items.findIndex((e) => e.id === memo.pin);
        paintList();
        paintAnswer(memo.pin ? byId.get(memo.pin) : null, true);
        return;
      }
      cap.hidden = true;
      items = res.mode === 'none' ? [] : res.items;
      if (!keep) { all = false; memo.pin = ''; active = items.length ? 0 : -1; }
      const n = items.length;
      const used = res.terms.map((t) => { const f = res.fixes.filter((x) => x[0] === t.w)[0]; return f ? f[1] : t.w; }).join(' ');
      status.innerHTML = n
        ? `${res.fixes.length ? `Showing results for <b>${esc(used)}</b> · ` : ''}<span class="faq-n">${n}</span> ${n === 1 ? 'answer' : 'answers'}${res.mode === 'closest' ? ' that match most of your words' : ''}`
        : '';
      if (n && n !== lastN && !reduced()) { const c = BH.$('.faq-n', status); if (c) c.animate([{ transform: 'scale(.6)', opacity: 0.4 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.3, 1.5, .5, 1)' }); }
      lastN = n;
      empty.hidden = !!n;
      if (!n) empty.innerHTML = `<span class="faq-sad" aria-hidden="true">${BH.art.bee()}</span><div><b>No results found</b><p>Check the spelling, try fewer or other words${topic ? ', or search every topic' : ''}. Still stuck? ${D.ask ? '<a href="#ask">Ask the QM team</a>' : '<a href="#help">Get help from a QM</a>'}.</p></div>`;
      paintList();
      paintAnswer(items[active] || null, !!memo.pin);
      paintHub(text);
      /* Private counts (off until the team's collector is set): what was typed, once the typing pauses. */
      if (BH.track && !keep) BH.track.search(text, n, items[0] && items[0].id, overlay ? 'ctrl-f' : 'page');
    }

    function pick(i, how) {
      const e = items[i];
      if (!e) return;
      memo.pin = e.id;
      select(i);
      paintAnswer(e, true);
      if (BH.track && how !== 'restore') { BH.track.searchNow(overlay ? 'ctrl-f' : 'page'); BH.track('qsh_answer', { answer: e.id, via: overlay ? 'ctrl-f' : 'page' }); }
      if (overlay) { if (how !== 'restore') ans.scrollIntoView({ block: 'nearest', behavior: reduced() ? 'auto' : 'smooth' }); return; }
      try { root.history.replaceState(null, '', '#troubleshooting/faq-' + e.id); } catch (err) { /* not allowed here: the link still works */ }
      if (how === 'restore') return;
      const r = ans.getBoundingClientRect();
      if (r.top < 70 || r.top > root.innerHeight * 0.62) ans.scrollIntoView({ block: 'start', behavior: reduced() ? 'auto' : 'smooth' });
    }

    /* While typing, the box glides up once if the live answer would be out of sight below it. */
    let lifted = false;
    const keepInView = () => {
      if (overlay || lifted || ans.hidden || phone()) return;
      const a = ans.getBoundingClientRect(), b = $('.faq-box').getBoundingClientRect();
      if (a.top > root.innerHeight - 160 && b.top > 120) { lifted = true; $('.faq-box').scrollIntoView({ block: 'start', behavior: reduced() ? 'auto' : 'smooth' }); }
    };
    input.addEventListener('blur', () => { lifted = false; });
    input.addEventListener('input', () => { run(false); hop(); keepInView(); });
    /* On a phone the box moves up to the top of the screen, leaving room for the answers above the keyboard. */
    input.addEventListener('focus', () => { if (phone() && !overlay) setTimeout(() => $('.faq-box').scrollIntoView({ block: 'start', behavior: reduced() ? 'auto' : 'smooth' }), 60); });
    input.addEventListener('keydown', (e) => {
      const view = BH.$$('li[data-id]', list).length;
      if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && view) {
        e.preventDefault();
        const next = e.key === 'ArrowDown' ? (active + 1) % view : (active <= 0 ? view - 1 : active - 1);
        select(next);
        const li = BH.$(`li[data-i="${next}"]`, list);
        if (li) li.scrollIntoView({ block: 'nearest' });
        paintAnswer(items[next], false);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (items[Math.max(active, 0)]) {
          pick(Math.max(active, 0), 'enter');
          if (root.matchMedia('(pointer: coarse)').matches) input.blur();
        }
      } else if (e.key === 'Escape' && overlay) { e.preventDefault(); if (o.onEscape) o.onEscape(); }
      else if (e.key === 'Escape' && input.value) { e.preventDefault(); input.value = ''; memo.pin = ''; run(false); }
    });
    list.addEventListener('click', (e) => { const li = e.target.closest('li[data-id]'); if (li) pick(+li.getAttribute('data-i'), 'click'); });
    clear.addEventListener('click', () => { input.value = ''; memo.pin = ''; run(false); input.focus(); });
    more.addEventListener('click', () => { all = !all; paintList(); });
    pill.addEventListener('click', (e) => { if (e.target.closest('button')) { setTopic(''); run(false); input.focus(); } });
    $('.faq-topics').addEventListener('click', (e) => {
      const b = e.target.closest('[data-topic]');
      if (!b) return;
      const id = b.getAttribute('data-topic');
      setTopic(topic === id ? '' : id);
      memo.pin = '';
      run(false);
    });
    ans.addEventListener('click', (e) => {
      const c = e.target.closest('.faq-copy');
      const on = byId.get(shown.replace('+', ''));
      if (c && on) BH.copy(F.hubUrl + '#troubleshooting/faq-' + on.id, c);
    });

    /* Opened from a link to one answer (#troubleshooting/faq-…, or #faq/faq-…), or back from a page an answer opened. */
    const asked = overlay ? null : /^faq-(.+)$/.exec(BH.anchor || '');
    if (asked && byId.has(asked[1]) && asked[1] !== memo.pin) { memo.pin = asked[1]; memo.q = ''; }
    const pin = memo.pin;
    setTopic(memo.topic);
    input.value = memo.q;
    if (memo.q.trim()) {
      run(false);
      const at = pin ? items.findIndex((e) => e.id === pin) : -1;
      if (at >= 0) { if (at >= SHOW(true)) { all = true; paintList(); } pick(at, 'restore'); }
    } else run(true);
    /* Opened with the FAQ button or the ? key: ready to type. */
    if (BH.faqFocus && !overlay) { BH.faqFocus = false; setTimeout(() => input.focus({ preventScroll: !phone() }), 80); }
    return {
      focus: () => input.focus({ preventScroll: true }),
      reset: () => { input.value = ''; memo.pin = ''; setTopic(''); run(false); }
    };
  };

  /* ---------- Quick-Self Help, anywhere: Ctrl+F (⌘F on a Mac) opens it over the page, in place of the browser's find.
     Pressed again while it is open, it closes and lets the browser's own find open. ---------- */
  const nav = root.navigator || {};
  const MAC = /Mac|iPhone|iPad/.test(nav.platform || nav.userAgent || '');
  let spot = null;
  function spotMake() {
    if (spot) return spot;
    const d = doc.createElement('dialog');
    d.className = 'spot';
    d.setAttribute('aria-label', 'Quick-Self Help');
    d.innerHTML = `<div class="spot-panel">
        <header class="spot-h"><span class="spot-bee" aria-hidden="true">${BH.art.bee()}</span><div><b>Quick-Self Help</b><small>Type your problem: the answer shows as you type.</small></div><button type="button" class="spot-x" aria-label="Close">${I('x', 20)}</button></header>
        <div class="spot-body"></div>
        <footer class="spot-f"><span><kbd>↑</kbd><kbd>↓</kbd> choose</span><span><kbd>Enter</kbd> show the answer</span><span><kbd>Esc</kbd> close</span><span class="spot-again"><kbd>${MAC ? '⌘' : 'Ctrl'}</kbd><kbd>F</kbd> again: your browser’s own find</span></footer>
      </div>`;
    doc.body.appendChild(d);
    /* Esc closes the window straight away, even with words typed (a search box would only clear them). */
    const w = BH.faqWidget(BH.$('.spot-body', d), { id: 'spot', overlay: true, bee: BH.$('.spot-bee', d), onEscape: () => BH.faqSpot.close() });
    spot = { d, w, back: null, timer: 0 };
    d.addEventListener('cancel', (e) => { e.preventDefault(); BH.faqSpot.close(); });
    d.addEventListener('click', (e) => {
      if (e.target === d || e.target.closest('.spot-x')) { BH.faqSpot.close(); return; }
      /* A link to a page of the hub: go there, and the window gets out of the way. */
      const a = e.target.closest('a[href^="#"]');
      if (a) BH.faqSpot.close(true);
    });
    return spot;
  }
  BH.faqSpot = {
    isOpen: () => !!(spot && spot.d.open && !spot.d.classList.contains('closing')),
    open() {
      const s = spotMake();
      clearTimeout(s.timer);
      s.d.classList.remove('closing');
      if (!s.d.open) { s.back = doc.activeElement; s.w.reset(); s.d.showModal(); if (BH.track) BH.track('qsh_open', { via: 'ctrl-f' }); }
      setTimeout(() => s.w.focus(), 20);
    },
    close(navigating) {
      if (!spot || !spot.d.open) return;
      const s = spot, done = () => { s.d.classList.remove('closing'); if (s.d.open) s.d.close(); if (!navigating && s.back && s.back.focus) s.back.focus({ preventScroll: true }); };
      if (reduced()) { done(); return; }
      s.d.classList.add('closing');
      s.timer = setTimeout(done, 150);
    }
  };

  /* For the hub's top search: the best answers, ready to show first. */
  BH.faqTop = (q, n) => {
    if (!q || q.trim().length < 2) return null;
    const r = BH.faq.search(q.trim());
    return r.mode === 'all' || r.mode === 'closest' ? { r, items: r.items.slice(0, n || 3) } : null;
  };
})(window);
