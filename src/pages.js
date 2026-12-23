/* Beekeeper Hub · pages. Each page is a title, a group, an icon and a render function. */
(function (root) {
  'use strict';
  const BH = root.BH, esc = BH.esc, I = BH.icon, D = BH.data;
  const G = (n) => D.guidelines.filter((g) => g.n === n)[0];
  const guide = (id) => D.guides[id];

  /* The hub's sections, in order. Onboarding and Troubleshooting always stay open; the others fold into menus.
     A section's first page is where its name leads. */
  const FX = D.fixes || {};
  BH.GROUPS = [
    { id: 'home', label: 'Home', icon: 'home', pages: ['home'], solo: true },
    { id: 'onboarding', label: 'Onboarding', icon: 'flag', pages: ['onboarding', ...(D.onboarding ? D.onboarding.pages.map((x) => x.id) : [])], open: true, badge: 'New here?' },
    { id: 'start', label: 'Start', icon: 'rocket', pages: ['updates', 'start', 'platform', 'videos'] },
    { id: 'task', label: 'Task', icon: 'task', pages: ['task', 'role', 'record', 'splitter'] },
    { id: 'rate', label: 'Rate', icon: 'star', pages: ['satisfaction', 'rubric', 'country-fit', 'ranking', 'tags'] },
    { id: 'quality', label: 'Quality', icon: 'check', pages: ['hive-tool', 'common-errors', 'checklist', 'examples', 'qc'] },
    { id: 'troubleshooting', label: 'Troubleshooting', icon: 'tool', pages: ['troubleshooting', ...[FX.gemini, FX.reset, FX.link].filter(Boolean).map((x) => x.id)], open: true },
    { id: 'help', label: 'Help', icon: 'help', pages: ['help', ...(D.ask ? ['ask'] : []), 'guidelines', 'feedback'] }
  ];

  const head = (p, extra) => `<header class="ph"><span class="ph-ic">${I(p.icon, 28)}</span><div><h1>${esc(p.title)}</h1>${p.summary ? `<p>${esc(p.summary)}</p>` : ''}${extra ? `<div class="meta">${extra}</div>` : ''}</div></header>`;
  const short = (items) => items && items.length ? `<section class="short"><h2>In short</h2><ul>${items.map((x) => `<li>${BH.rich(x)}</li>`).join('')}</ul></section>` : '';
  const nextCard = (n) => n ? `<div class="next-card"><span><b>Next:</b> ${esc(n.label)}</span><a class="btn pri" href="#${esc(n.route)}">Go ${I('arrow', 18)}</a></div>` : '';
  const md = (html) => `<div class="md">${html}</div>`;
  /* A long page as cards: the text before the first section, then one card per "## " section. */
  /* "Untick all" for one page's checklist: its ticks share a prefix, such as g14:. */
  const untick = (host, prefix) => host.addEventListener('click', (e) => {
    if (!e.target.closest('[data-clear-chk]')) return;
    Object.keys(BH.state.chk).forEach((k) => { if (k.indexOf(prefix + ':') === 0) delete BH.state.chk[k]; });
    BH.save(); BH.$$(`input[data-chk^="${prefix}:"]`, host).forEach((c) => { c.checked = false; }); BH.$$('[data-chk-count]').forEach(BH.count);
  });
  const plainText = (html) => { const t = root.document.createElement('textarea'); t.innerHTML = String(html).replace(/<[^>]+>/g, ''); return t.value; };
  /* Common errors as a checklist: one row per error, its title on the left and the fix beside it. */
  const ceRows = (html) => {
    const parts = html.split(/(?=<h2 id=")/);
    return md(parts[0]) + `<ol class="ce-list">${parts.slice(1).map((p) => {
      const m = /^<h2 id="([^"]*)">([\s\S]*?)<\/h2>/.exec(p.trim());
      if (!m) return '';
      const inner = m[2].replace(/^(?:\p{Extended_Pictographic}\uFE0F?\s*)+/u, '').trim();
      const n = /^(\d+)\.\s*/.exec(inner), name = n ? inner.slice(n[0].length) : inner, body = p.trim().slice(m[0].length);
      if (!n) {
        const lead = /^\s*(<p>[\s\S]*?<\/p>)([\s\S]*)$/.exec(body) || ['', '', body];
        return `<li class="ce-watch" id="${esc(m[1])}"><div class="ce-wt"><h2>${I('play', 18)} ${name}</h2>${lead[1]}</div><div class="ce-wv">${lead[2]}</div></li>`;
      }
      return `<li class="ce-row" id="${esc(m[1])}"><div class="ce-h"><input type="checkbox" data-chk="ce:${esc(m[1])}" aria-label="Checked: ${esc(plainText(name))}"><span class="ce-n">${n ? n[1] : I('play', 15)}</span> <h2>${name}</h2></div><div class="ce-b md">${p.trim().slice(m[0].length)}</div></li>`;
    }).join('')}</ol>`;
  };
  const cards = (html) => {
    const parts = html.split(/(?=<h2 id=")/);
    return md(parts[0]) + `<div class="mdcards">${parts.slice(1).map((p, i) => `<section class="mdcard reveal" style="--i:${i % 4}">${md(p.replace(/(<h2 id="[^"]*">)\s*(?:\p{Extended_Pictographic}\uFE0F?\s*)+/u, '$1'))}</section>`).join('')}</div>`;
  };

  /* ---------- guide pages ---------- */
  function guidePage(id) {
    const g = guide(id);
    return {
      title: g.title, nav: { role: 'Play the user', record: 'Record the conversation', satisfaction: 'Satisfaction & issues', rubric: 'Rubric', 'country-fit': 'Country fit', ranking: 'Ranking & SxS', 'hive-tool': 'Hive Tool' }[id],
      group: g.group, icon: g.icon, summary: g.summary, wide: id === 'role',
      render(host) {
        host.innerHTML = head(this, `${id === 'role' ? '' : `<span class="chip amber">${I('list', 14)} ${g.steps.length} steps</span>`}<span class="chip">${I('clock', 14)} ${g.minutes} min</span>`) + short(g.inShort);
        if (g.flow) BH.flow(host, id, g.flow);
        if (id === 'role') {
          /* One page, no Next or Back: the explanation, then the game. The way on appears once the game is won. */
          const won = () => !!(BH.state.won || {})[id];
          host.insertAdjacentHTML('beforeend', `<div class="solo">${g.steps.map((s, i) => BH.stepHtml(s, i, g.steps.length, !!s.bare)).join('')}<div class="solo-next"></div></div>`);
          /* The way on is there but cannot be pressed by mistake: Go works once the game is won, or after "Skip the game". */
          const gate = () => { BH.$('.solo-next', host).innerHTML = won()
            ? nextCard(g.next)
            : `<div class="next-card locked"><span><b>Next:</b> ${esc(g.next.label)}<small>Finish the game to continue.</small></span><span class="solo-acts"><button type="button" class="solo-skip" data-skip>Skip the game</button><button type="button" class="btn pri" disabled>Go ${I('arrow', 18)}</button></span></div>`; };
          const open = () => { BH.state.won = BH.state.won || {}; BH.state.won[id] = true; BH.save(); gate(); };
          gate();
          host.addEventListener('click', (e) => { if (e.target.closest('[data-skip]')) { open(); const go = BH.$('.solo-next a.btn', host); if (go) go.focus(); } });
          BH.enhance(host);
          host.addEventListener('bh:won', open);
          const j = BH.jump; BH.jump = null;
          if (j > 0) root.requestAnimationFrame(() => { const el = BH.$(`.solo [data-step="${j}"]`, host); if (el) el.scrollIntoView({ block: 'start' }); });
        }
        else BH.stepper(host, id, g.steps, BH.stepHtml);
        if (g.video) host.insertAdjacentHTML('beforeend', `<h2 class="sec-h">Watch it</h2>${BH.video(BH.videoById(g.video))}`);
        if (id === 'hive-tool') {
          const l = BH.link('hiveTool');
          host.insertAdjacentHTML('beforeend', `<div class="next-card"><span><b>Open Hive Tool</b> · it runs in your browser and keeps your drafts there.</span>${l ? BH.ext(l.url, `Open Hive Tool ${I('ext', 16)}`, 'btn pri') : ''}</div>`);
        }
        if (id !== 'role') host.insertAdjacentHTML('beforeend', nextCard(g.next));
      }
    };
  }

  const P = BH.PAGES = {};

  P.home = {
    title: 'Home', group: 'start', icon: 'home',
    render(host) {
      const wr = BH.link('warRoom'), oc = BH.link('threadsHub'), ht = BH.link('hiveTool');
      const flow = [
        ['task', 'task', 'Read the task', 'Market, phone, user goal, Turn 1 and the next steps.'],
        ['phone', 'role', 'Chat and record', 'Play the user: Turn 1, then every next step. One recording per model.'],
        ['star', 'satisfaction', 'Rate each model', 'Overall Satisfaction, issues, country fit.'],
        ['rubric', 'rubric', 'Score the rubric', 'Yes, No or N/R on the final state, with the turns.'],
        ['ranking', 'ranking', 'Rank, or the SxS', 'Satisfaction first, then the tie-breakers.']
      ];
      const benefits = [
        ['record', 'record', 'Know exactly what to record', 'What goes in each recording, and what waits until you stop.'],
        ['bulb', 'rubric', 'Pick the right answer fast', 'Answer two or three questions and see what to select and what to write.'],
        ['play', 'videos', 'Every video in one place', 'Webinar, walkthroughs and one clip per model, for your phone.'],
        ['hive', 'hive-tool', 'Catch mistakes before QC', 'Hive Tool checks every field, step by step, with pass or fail.'],
        ['tags', 'tags', 'Find any tag in plain words', 'Describe the problem, get the exact L3 tag.'],
        ['meet', 'help', 'Help when you’re stuck', 'The War Room, QM hours and the OC threads.']
      ];
      const facts = [['3', 'models', 'Agent Gemini, Muse and Dots'], ['CA · AU · UK', 'markets', 'UK tasks: Agent Gemini vs Muse'], ['iOS + Android', 'phones', 'Native apps only, your own phone'], ['1', 'recording per model', 'Home screen to the last reply']];
      host.innerHTML = `
        <section class="hero2">
          <div class="h-copy">
            <h1>Your Beekeeper task, one clear step at a time.</h1>
            <p>Set up, run the chats on your phone, rate, and check, with a video, a picture or an example at every step.</p>
            <div class="row h-cta"><a class="btn pri big" href="#start">${I('rocket', 20)} Start now</a><a class="btn big" href="#task">${I('task', 20)} I’m doing a task</a>${D.ask ? `<a class="btn big h-ask" href="#ask">${I('flag', 20)} Ask the QM team</a>` : ''}${D.faq && D.faq.entries.length ? `<a class="btn big h-self" href="#troubleshooting" data-faq-open aria-label="Quick-Self Help: FAQ & troubleshooting" title="FAQ & troubleshooting: type your problem, get the answer"><span class="h-self-shine" aria-hidden="true"></span>${I('faq', 21)}<span>Quick-Self Help</span><span class="h-spark" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span class="h-bees" aria-hidden="true"><span class="h-bee b1">${BH.art.bee()}</span><span class="h-bee b2">${BH.art.bee()}</span></span></a>` : ''}${ht ? `<a class="btn big h-hive" href="${esc(ht.url)}" target="_blank" rel="noopener noreferrer" title="Hive Tool: check every field of your task before you submit"><span class="h-hive-ic">${I('hive', 21)}</span><span>Hive Tool</span>${I('ext', 15)}<span class="sr-only"> (opens in a new tab)</span></a>` : ''}${P.splitter ? `<a class="btn big h-hive h-cut" href="#splitter" title="Video splitter: a recording too big to upload becomes parts that fit"><span class="h-hive-ic">${I('scissors', 21)}</span><span>Video splitter</span>${BH.news.tag('splitter')}</a>` : ''}</div>
            <p class="h-sub">${D.faq && D.faq.entries.length ? `<a href="#troubleshooting">${I('search', 16)} Got a problem? Type it, get the answer</a>` : ''}${wr ? BH.ext(wr.url, `${I('meet', 16)} Stuck? Ask a QM live in the War Room`) : ''}</p>
          </div>
          <div class="h-art">${BH.art.hero()}</div>
        </section>
        ${BH.obCard ? BH.obCard() : ''}

        <section class="sec reveal">
          <h2 class="sec-h">How a task works</h2>
          <ol class="flow5">${flow.map(([icon, route, t, d], i) => `<li style="--i:${i}"><a href="#${route}"><span class="f-ic">${I(icon, 26)}<i>${i + 1}</i></span><b>${esc(t)}</b><small>${esc(d)}</small></a></li>`).join('')}
            <li class="f-end" style="--i:5"><a href="#hive-tool"><span class="f-ic">${I('ok', 26)}</span><b>Check, then submit</b><small>Hive Tool says pass or fail, field by field.</small></a></li></ol>
        </section>

        <section class="sec reveal">
          <div class="sec-row"><h2 class="sec-h">Watch first</h2><a href="#videos">All videos ${I('arrow', 14)}</a></div>
          <div class="watch">${BH.video(BH.videoById('webinar'), { big: true })}<div class="watch-side">${BH.video(BH.videoById('walkthrough'))}${BH.video(BH.videoById('common-errors'))}</div></div>
        </section>

        <section class="sec reveal">
          <h2 class="sec-h">What you get here</h2>
          <div class="benefits">${benefits.map(([icon, route, t, d], i) => `<a class="ben" href="#${route}" style="--i:${i}"><span class="b-ic">${I(icon, 24)}</span><b>${esc(t)}</b><small>${esc(d)}</small></a>`).join('')}</div>
        </section>

        <section class="sec reveal">
          <h2 class="sec-h">At a glance</h2>
          <div class="facts">${facts.map(([big, unit, d]) => `<div class="fact"><b>${esc(big)}</b><span>${esc(unit)}</span><small>${esc(d)}</small></div>`).join('')}</div>
        </section>

        <section class="sec reveal">
          <h2 class="sec-h">Live help</h2>
          <div class="help-strip">
            ${wr ? BH.ext(wr.url, `${I('meet', 24)}<span><b>War Room</b><small>Ask a QM live</small></span>`, 'hs') : ''}
            <a class="hs" href="#help" data-anchor="qms">${I('clock', 24)}<span><b>QM hours</b><small>Who’s online when</small></span></a>
            ${oc ? BH.ext(oc.url, `${I('chat', 24)}<span><b>Threads on OC</b><small>News and answers</small></span>`, 'hs') : ''}
            ${ht ? BH.ext(ht.url, `${I('hive', 24)}<span><b>Hive Tool</b><small>Check your task</small></span>`, 'hs') : ''}
          </div>
        </section>

        <section class="sec reveal">
          <div class="sec-row"><h2 class="sec-h">What’s new</h2><a href="#updates">All updates ${I('arrow', 14)}</a></div>
          <div class="upd">${D.updates.slice(0, 3).map((u, i) => `<a href="#updates" data-anchor="u-${i}"><time>${esc(u.date)}</time><span>${esc(u.title)}</span></a>`).join('')}</div>
        </section>`;
      BH.art.play(BH.$('.hero-art', host));
      if (BH.selfBees) BH.selfBees(BH.$('.h-self', host));
    }
  };

  /* Start now remembers what it showed last, so a tick can animate: the bar and its bee move on,
     the step pops with a burst of honey, the bee flies to the next step, and bees cross the screen
     when all are done. A repaint after a tick doesn't replay the scroll-in. */
  let startShown = null, startJust = '', startTick = false;
  P.start = {
    title: 'Start now', group: 'start', icon: 'rocket', summary: 'New to Beekeeper? Six steps from zero to your first task.',
    render(host) {
      const st = D.start, done = (id) => !!BH.state.chk['start:' + id], n = st.journey.length;
      const count = st.journey.filter((j) => done(j.id)).length, tick = startTick && startShown !== null, from = tick ? startShown : count;
      const pct = (c) => (c / n) * 100, rv = tick ? 'reveal in' : 'reveal', next = st.journey.filter((j) => !done(j.id))[0];
      host.innerHTML = `<header class="ph start-h"><span class="ph-ic">${I('rocket', 28)}</span><div><h1>Start now</h1><p>${esc(st.summary)}</p>
          <div class="jprog"><div class="barw"><div class="bar"><i style="width:${pct(from)}%"></i></div><span class="bar-bee${from > count ? ' back' : ''}" style="--p:${pct(from)}">${BH.art.bee()}</span></div><span>${count} of ${n} done</span></div></div></header>
        <ol class="journey">${st.journey.map((j, i) => `
          <li class="jstep ${rv}${done(j.id) ? ' done' : ''}${j.id === startJust ? ' just' : ''}" id="j-${esc(j.id)}">
            <div class="jrail"><span class="jn">${done(j.id) ? I('ok', 22) : i + 1}</span>${next && j.id === next.id ? `<span class="jbee${tick && startJust ? ' arrive' : ''}" title="Next up">${BH.art.bee()}</span>` : ''}</div>
            <div class="jcard">
              <div class="jhead"><span class="jic">${I(j.icon, 22)}</span><div><h2>${esc(j.title)}</h2><p>${esc(j.text)}</p></div></div>
              ${j.video ? BH.video(BH.videoById(j.video), { big: true }) : ''}
              ${j.visualTitle ? `<h3 class="jsub">${esc(j.visualTitle)}</h3>` : ''}${BH.visual(j.visual)}
              ${j.warn ? BH.callout({ kind: 'warn', text: j.warn }) : ''}
              ${j.linksTitle ? `<h3 class="jsub">${esc(j.linksTitle)}</h3>` : ''}${j.links ? `<div class="jlinks">${j.links.map((l) => `<a class="btn" href="#${esc(l.route)}">${I(l.icon, 18)} ${esc(l.label)}</a>`).join('')}</div>` : ''}
              <label class="jdone"><input type="checkbox" data-step-done="${esc(j.id)}"${done(j.id) ? ' checked' : ''}> Done</label>
            </div>
          </li>`).join('')}</ol>
        ${st.ready ? `<a class="card ready-go ${rv}" href="#${esc(st.ready.route)}"><span class="ph-ic">${I('check', 24)}</span><span><b>${esc(st.ready.title)}</b><small>${esc(st.ready.text)}</small></span>${I('arrow', 20)}</a>` : ''}`;
      if (from !== count) {
        root.requestAnimationFrame(() => root.requestAnimationFrame(() => {
          const fill = BH.$('.jprog .bar i', host), bee = BH.$('.jprog .bar-bee', host);
          if (fill) fill.style.width = pct(count) + '%';
          if (bee) { bee.style.setProperty('--p', pct(count)); bee.classList.add('flying'); setTimeout(() => bee.classList.remove('flying', 'back'), 760); }
        }));
      }
      if (startJust && count > from) {
        const jn = BH.$('#j-' + startJust + ' .jn', host);
        setTimeout(() => BH.burst(jn, 12), 140);
        if (count === n) setTimeout(() => { BH.beeParade(); BH.burst(BH.$('.jprog', host), 18); }, 520);
      }
      startShown = count; startJust = ''; startTick = false;
      host.addEventListener('change', (e) => {
        const c = e.target.closest('[data-step-done]'); if (!c) return;
        const id = c.getAttribute('data-step-done');
        BH.state.chk['start:' + id] = c.checked; BH.save(); startJust = c.checked ? id : ''; startTick = true; BH.route(true);
      });
    }
  };

  P.videos = {
    title: 'Videos', group: 'start', icon: 'play', summary: 'Every walkthrough, right here. Watch the one for your model and phone.',
    render(host) {
      const vs = D.site.videos;
      const os = BH.state.pref.os || 'Android';
      const card = (v) => `<div id="v-${esc(v.id)}">${BH.video(v)}</div>`;
      host.innerHTML = head(this) + `
        <h2 class="sec-h">Start here</h2><div class="vgrid">${vs.filter((v) => v.group === 'Start here').map(card).join('')}</div>
        <div class="sec-row"><h2 class="sec-h">Each model, on your phone</h2><div class="seg" role="group" aria-label="My phone">${['Android', 'iOS'].map((o) => `<button type="button" data-os2="${o}" aria-pressed="${o === os}">${o}</button>`).join('')}</div></div>
        <div class="vgrid three" id="per-model">${vs.filter((v) => v.group === 'Per model' && v.os === os).map(card).join('')}</div>
        <h2 class="sec-h">Short clips</h2><div class="vgrid">${vs.filter((v) => v.group === 'Short clips').map(card).join('')}</div>`;
    }
  };

  /* What's new: the newest five open, older updates folded under one line. A link to an older one opens it. */
  const UPD_SHOWN = 5;
  P.updates = {
    title: 'What’s new', group: 'start', icon: 'news', summary: 'Project updates, newest first.',
    render(host) {
      const card = (u, i) => `<article class="card upd-card${i < UPD_SHOWN ? ' reveal' : ''}" id="u-${i}" style="--i:${Math.min(i, 4)}"><span class="chip amber">${esc(u.date)}</span><h2 style="margin-top:8px">${esc(u.title)}</h2>${md(u.html)}</article>`;
      const old = D.updates.slice(UPD_SHOWN), want = /^u-(\d+)$/.exec(BH.anchor || '');
      host.innerHTML = head(this) + D.updates.slice(0, UPD_SHOWN).map(card).join('') +
        (old.length ? `<details class="ex-d upd-old" id="older"${want && +want[1] >= UPD_SHOWN ? ' open' : ''}><summary>Older updates <span class="chip">${old.length}</span></summary>${old.map((u, k) => card(u, k + UPD_SHOWN)).join('')}</details>` : '');
    }
  };

  P.task = {
    title: 'The task, step by step', nav: 'The task, step by step', group: 'task', icon: 'task', summary: 'Every screen of the task, in order: what you see and what to do.',
    render(host) {
      const sim = D.sim;
      const loc = BH.state.pref.loc || '';
      host.innerHTML = head(this) + `<p><b>${esc(sim.prompt)}</b></p><p class="muted" style="margin-top:-6px">${esc(sim.promptHelp)}</p>
        <div class="pick" role="group" aria-label="Your locale">${sim.locales.map((l) => `<button type="button" data-loc="${esc(l.id)}" aria-pressed="${l.id === loc}">${esc(l.label)}</button>`).join('')}</div><div id="track"></div>`;
      const show = () => {
        const id = BH.state.pref.loc;
        const t = BH.$('#track', host);
        const l = sim.locales.filter((x) => x.id === id)[0];
        if (!l) { t.innerHTML = BH.callout({ kind: 'note', text: 'Pick your locale to see your exact flow.' }); return; }
        const tr = sim.tracks[l.track];
        t.innerHTML = `<div class="card" style="margin-bottom:16px"><h2>${esc(tr.title)}</h2><p style="margin:0">${esc(tr.summary)}</p></div>`;
        BH.stepper(t, 'task-' + l.track, tr.steps, simStep);
      };
      host.addEventListener('click', (e) => {
        const b = e.target.closest('[data-loc]'); if (!b) return;
        BH.state.pref.loc = b.getAttribute('data-loc'); BH.save();
        BH.$$('[data-loc]', host).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        show();
      });
      show();
    }
  };
  /* The step that runs the conversations (the one with each model's videos) ends with the Link & PDF flow chart,
     the team's from pull request #7: what to do once the conversation is finished. A track without Dots gets the
     chart without the Dots column. */
  function simFlow(s) {
    const L = D.fixes && D.fixes.link;
    if (!s.models || !L) return '';
    const chart = s.models.some((m) => /\bdots?\b/i.test(m.name)) ? L.flowHtml : L.flowHtml2;
    return chart ? `<div class="sim-flow"><h3>${I('link', 16)} Then the link and the PDF, agent by agent</h3>${chart}</div>` : '';
  }
  /* The task simulation's text comes from the team's JSON, written with <b> and <code>. */
  function simStep(s, i) {
    const os = BH.state.pref.os || 'Android';
    const vids = s.models ? `<p class="muted">${esc(s.videosLabel || 'Watch a full run:')}</p><div class="row" style="margin-bottom:8px"><span class="muted">My phone:</span><div class="seg" role="group" aria-label="My phone">${['Android', 'iOS'].map((o) => `<button type="button" data-os2="${o}" aria-pressed="${o === os}">${o}</button>`).join('')}</div></div><div class="vgrid">${s.models.map((m) => `<div class="vcard"><h3>${esc(m.name)}</h3>${BH.video(Object.assign({}, BH.videoBySrc(os === 'iOS' ? m.ios : m.android) || {}, { src: os === 'iOS' ? m.ios : m.android, title: m.name + ' · ' + os, note: '' }))}</div>`).join('')}</div>` : '';
    return `<article class="step" data-step="${i}">
      <div class="step-h"><span class="num">${i + 1}</span><div>${s.tag ? `<span class="tag ${esc(s.tag)}">${esc({ phone: 'On your phone', rate: 'Rate', reference: 'Reference', finish: 'Finish' }[s.tag] || s.tag)}</span>` : ''}<h2>${esc(s.name)}</h2></div></div>
      <div class="step-body">
        ${s.see ? `<div class="see"><h3>You’ll see</h3><div>${s.see}</div></div>` : ''}
        ${s.do ? `<div class="todo"><h3>Do this</h3>${Array.isArray(s.do) ? (s.do.length > 1 ? `<ol class="todo-n">${s.do.map((x) => `<li>${x}</li>`).join('')}</ol>` : `<div>${s.do[0]}</div>`) : `<div>${s.do}</div>`}</div>` : ''}
        ${s.artifacts && D.fixes ? `<div class="callout tip art-note"><h3>${I('file', 16)} Required artifacts</h3><p>${esc(D.fixes.artifacts)}</p></div>` : ''}
        ${s.fields ? `<ul class="fieldlist">${s.fields.map((f) => `<li>${f}</li>`).join('')}</ul>` : ''}
        ${s.notes ? `<div class="dd one"><div class="do" style="background:var(--warn-bg);border-color:color-mix(in srgb,var(--warn) 35%,transparent)"><h3 style="color:var(--warn)">${I('alert', 16)} Watch out</h3><ul>${s.notes.map((n) => `<li>${n}</li>`).join('')}</ul></div></div>` : ''}
        ${vids}
        ${simFlow(s)}
        ${s.links && s.links.length ? `<p class="ob-links">${s.links.map((l) => `<a class="ob-link" href="#${esc(l.route)}${l.anchor && /^step-\d+$/.test(l.anchor) ? '/' + esc(l.anchor) : ''}"${l.anchor && !/^step-\d+$/.test(l.anchor) ? ` data-anchor="${esc(l.anchor)}"` : ''}>${I('arrow', 14)} ${esc(l.label)}</a>`).join('')}</p>` : ''}
      </div></article>`;
  }
  root.document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-os2]'); if (!b) return;
    BH.state.pref.os = b.getAttribute('data-os2'); BH.save(); BH.route(true);
  });

  for (const id of ['role', 'record', 'satisfaction', 'rubric', 'country-fit', 'ranking', 'hive-tool']) P[id] = guidePage(id);

  P.tags = {
    title: 'Tag finder', group: 'rate', icon: 'tags', summary: 'Every L2 and its exact [L3] tags. Type a word to filter, tap a tag to copy it.',
    render(host) {
      const s6 = G(6), s7 = G(7);
      host.innerHTML = head(this) + `<div class="filter">${I('search', 20)}<input id="tag-q" type="search" placeholder="Describe the problem: wrong currency, forgot, fake booking…" aria-label="Filter the tags" autocomplete="off"></div><p class="muted" id="tag-n" aria-live="polite"></p>
        <div class="md" id="tax">${s6.html}</div><h2 class="sec-h">When two tags overlap</h2><div class="md">${s7.html}</div>`;
      const tax = BH.$('#tax', host);
      /* Each L2 (h4) with its description and table becomes one block. */
      let block = null;
      Array.from(tax.children).forEach((el) => {
        if (el.tagName === 'H4') { block = root.document.createElement('div'); block.className = 'l2'; el.before(block); }
        else if (el.tagName === 'H3') block = null;
        if (block && el !== block) block.appendChild(el);
      });
      BH.$$('tbody tr', tax).forEach((tr) => {
        const td = tr.cells[0]; if (!td) return;
        const tag = td.textContent.trim();
        if (/^\[.*\]$/.test(tag)) td.innerHTML = `<button class="btn sm ghost" type="button" data-copy="${esc(tag)}" title="Copy the tag" style="font:600 .86rem/1.3 var(--mono);color:var(--k-tag);text-align:left;white-space:normal">${esc(tag)}</button>`;
      });
      const q = BH.$('#tag-q', host), n = BH.$('#tag-n', host);
      q.addEventListener('input', () => {
        const words = q.value.toLowerCase().split(/\s+/).filter(Boolean);
        let shown = 0;
        BH.$$('.l2', tax).forEach((b) => {
          const name = (b.querySelector('h4') || {}).textContent || '';
          const nameHit = words.length && words.every((w) => name.toLowerCase().indexOf(w) >= 0);
          let any = false;
          BH.$$('tbody tr', b).forEach((tr) => {
            const hit = !words.length || nameHit || words.every((w) => tr.textContent.toLowerCase().indexOf(w) >= 0);
            tr.hidden = !hit; if (hit) { any = true; shown++; }
          });
          b.hidden = !any;
        });
        BH.$$('h3', tax).forEach((h) => {
          let el = h.nextElementSibling, vis = false;
          while (el && el.tagName !== 'H3') { if (el.classList.contains('l2') && !el.hidden) vis = true; el = el.nextElementSibling; }
          h.hidden = !vis;
          let p = h.nextElementSibling; while (p && p.tagName === 'P') { p.hidden = !vis; p = p.nextElementSibling; }
        });
        n.textContent = words.length ? (shown ? `${shown} tag${shown === 1 ? '' : 's'} match` : 'No tag matches. Try other words, or check “When two tags overlap” below.') : '';
      });
    }
  };

  P['common-errors'] = {
    title: 'Common errors', group: 'quality', icon: 'alert', summary: 'Almost every send-back comes from these few problems. Run this list before your next attempt.',
    render(host) {
      host.innerHTML = head(this, `<span class="chip amber" data-chk-count="ce"></span><button class="btn sm ghost" type="button" data-clear-chk>${I('redo', 14)} Untick all</button>`) + ceRows(D.md.commonErrors).replace(/<p><strong>How to fix:<\/strong>/g, `<p class="ce-fix"><strong>${I('tool', 15)} How to fix:</strong>`);
      untick(host, 'ce');
    }
  };

  P.checklist = {
    title: 'Before you submit', nav: 'Checklist', group: 'quality', icon: 'check', summary: 'One line per check, each with a link to the rule. Tick each one before you submit.',
    render(host) {
      host.innerHTML = head(this, `<span class="chip amber" data-chk-count="checklist"></span><button class="btn sm ghost" type="button" data-clear-chk>${I('redo', 14)} Untick all</button>`) + `<div class="md short-check">${D.md.checklist}</div>`;
      untick(host, 'checklist');
    }
  };

  P.examples = {
    title: 'Rated examples', group: 'quality', icon: 'book', summary: 'The templates, five rated examples and a full task rated end to end. Open one at a time.',
    render(host) {
      const parts = G(12).html.split(/(?=<h3 id=")/);
      host.innerHTML = head(this) + md(parts[0]) + parts.slice(1).map((p, i) => {
        const m = /^<h3 id="([^"]+)">([\s\S]*?)<\/h3>/.exec(p);
        return `<details class="ex-d" id="${m ? m[1] : 'ex-' + i}"${i === 0 ? '' : ''}><summary>${m ? m[2] : 'Example'}</summary>${md(p.replace(/^<h3[\s\S]*?<\/h3>/, ''))}</details>`;
      }).join('');
    }
  };

  /* How QC reviews: every check, by check or by score. Pick a score to see only what earns it;
     "By score" lists every outcome, worst or best first. */
  const QC_SCORE = { 1: { k: 'un', label: 'Unauditable' }, 2: { k: 'fail', label: 'Fail' }, 3: { k: 'nonfail', label: 'Non-Fail' }, 5: { k: 'ok', label: 'No issues' } };
  const tagsOff = (h) => String(h).replace(/<[^>]+>/g, ' ');
  P.qc = {
    title: 'How QC reviews', group: 'quality', icon: 'qc', summary: 'Every check a reviewer runs on your task, and what earns each score. Sort them by score.',
    render(host) {
      const q = D.qc, pref = BH.state.pref;
      if (BH.anchor && /^qc-/.test(BH.anchor)) { pref.qcView = 'check'; pref.qcScore = 0; }
      const outs = [];
      q.groups.forEach((g, gi) => g.cards.forEach((c) => c.options.forEach((o) => outs.push({ g, gi, c, o, s: +o.score, text: (c.name + ' ' + g.title + ' ' + o.tag + ' ' + tagsOff(o.html)).toLowerCase() }))));
      const cardText = (c) => (c.name + ' ' + tagsOff(c.bodyHtml) + ' ' + c.options.map((o) => o.tag + ' ' + tagsOff(o.html)).join(' ')).toLowerCase();
      const kind = (s) => (QC_SCORE[s] || QC_SCORE[5]).k;
      const scores = [1, 2, 3, 5].filter((s) => outs.some((x) => x.s === s));
      const checks = q.groups.reduce((n, g) => n + g.cards.length, 0);
      host.innerHTML = head(this) + `<p>${q.lead}</p>
        <div class="qc-scores" role="group" aria-label="Show what earns a score">
          <button type="button" data-qs="0"><span class="qs-n">${I('list', 17)}</span><span><b>All</b><small>${checks} checks</small></span></button>
          ${scores.map((s) => { const k = outs.filter((x) => x.s === s).length; return `<button type="button" class="qs-${kind(s)}" data-qs="${s}"><span class="qs-n">${s}</span><span><b>${QC_SCORE[s].label}</b><small>${k} ${s === 5 ? 'checks' : k === 1 ? 'issue type' : 'issue types'}</small></span></button>`; }).join('')}
        </div>
        <div class="qc-tools">
          <label class="qc-find">${I('search', 18)}<input type="search" id="qc-q" placeholder="Search the checks" aria-label="Search the QC checks" autocomplete="off"></label>
          <div class="seg" role="group" aria-label="Show the checks"><button type="button" data-qv="check">By check</button><button type="button" data-qv="score">By score</button></div>
          <button class="btn sm ghost" type="button" data-qsort></button><button class="btn sm ghost" type="button" data-qopen></button>
        </div>
        <details class="ex-d"><summary>How to read a check</summary><div class="md"><ol>${q.steps.map((s) => `<li>${s}</li>`).join('')}</ol></div></details>
        <div id="qc-view"></div>
        <p class="muted" style="margin-top:18px">${esc(q.footer)}</p>`;
      const view = BH.$('#qc-view', host), input = BH.$('#qc-q', host);
      let openAll = null;
      const outcome = (o) => `<div class="qo qo-${kind(+o.score)}"><span class="qs-n">${esc(o.score)}</span><div><b>${esc(o.tag)}</b>${o.html}</div></div>`;
      const paint = () => {
        const s = +(pref.qcScore || 0), v = pref.qcView === 'score' ? 'score' : 'check', worst = pref.qcSort !== 'best';
        const ws = input.value.toLowerCase().split(/\s+/).filter(Boolean), has = (t) => ws.every((w) => t.includes(w));
        BH.$$('[data-qs]', host).forEach((b) => b.setAttribute('aria-pressed', String(+b.getAttribute('data-qs') === s)));
        BH.$$('[data-qv]', host).forEach((b) => b.setAttribute('aria-pressed', String(b.getAttribute('data-qv') === v)));
        const sortB = BH.$('[data-qsort]', host), openB = BH.$('[data-qopen]', host);
        sortB.hidden = v !== 'score'; openB.hidden = v !== 'check';
        sortB.innerHTML = `${I('ranking', 15)} ${worst ? 'Worst score first' : 'Best score first'}`;
        let html = '';
        if (v === 'score') {
          const list = outs.filter((x) => (!s || x.s === s) && has(x.text)).sort((a, b) => (worst ? a.s - b.s : b.s - a.s) || a.gi - b.gi);
          html = [...new Set(list.map((x) => x.s))].map((sc) => { const rows = list.filter((x) => x.s === sc); return `<section class="qs-sec"><h2 class="qs-h qs-${kind(sc)}"><span class="qs-n">${sc}</span>${QC_SCORE[sc].label}<small>${rows.length}</small></h2>${rows.map((x) => `<article class="qrow qo-${kind(sc)}"><div class="qrow-h"><b>${esc(x.o.tag)}</b><a href="#qc" data-qcard="${esc(x.c.id)}">${esc(x.c.name)} <small>· ${esc(x.g.title)}</small></a></div><div class="qrow-b">${x.o.html}</div></article>`).join('')}</section>`; }).join('');
        } else {
          html = q.groups.map((g) => {
            const cs = g.cards.filter((c) => (!s || c.options.some((o) => +o.score === s)) && has(cardText(c)));
            return cs.length ? `<section class="qcg"><h3 id="qcg-${esc(g.id)}">${esc(g.title)}</h3>${cs.map((c) => `<details class="qcc" id="${esc(c.id)}"${openAll === true || ((s || ws.length) && openAll !== false) ? ' open' : ''}><summary><span class="qcc-n">${esc(c.name)}</span><span class="qcc-sc">${c.options.map((o) => `<i class="qs-${kind(+o.score)}${s && +o.score !== s ? ' dim' : ''}" title="${esc(o.tag)}">${esc(o.score)}</i>`).join('')}</span></summary><div class="o">${s ? `<details class="qcc-more"><summary>What the reviewer checks</summary><div class="md">${c.bodyHtml}</div></details>` : `<div class="md">${c.bodyHtml}</div>`}${c.options.filter((o) => !s || +o.score === s).map(outcome).join('')}</div></details>`).join('')}</section>` : '';
          }).join('');
          openB.innerHTML = `${I(openAll ? 'x' : 'list', 15)} ${openAll ? 'Close all' : 'Open all'}`;
        }
        view.innerHTML = html || `<p class="muted">Nothing matches${ws.length ? ` “${esc(input.value)}”` : ''}. Try other words or another score.</p>`;
      };
      host.addEventListener('click', (e) => {
        const qs = e.target.closest('[data-qs]'), qv = e.target.closest('[data-qv]'), card = e.target.closest('[data-qcard]');
        if (qs) { pref.qcScore = +qs.getAttribute('data-qs') || 0; BH.save(); paint(); }
        else if (qv) { pref.qcView = qv.getAttribute('data-qv'); BH.save(); paint(); }
        else if (e.target.closest('[data-qsort]')) { pref.qcSort = pref.qcSort === 'best' ? 'worst' : 'best'; BH.save(); paint(); }
        else if (e.target.closest('[data-qopen]')) { openAll = !openAll; paint(); }
        else if (card) {
          e.preventDefault(); pref.qcView = 'check'; pref.qcScore = 0; input.value = ''; openAll = null; BH.save(); paint();
          const d = BH.$('#' + root.CSS.escape(card.getAttribute('data-qcard')), host);
          if (d) { d.open = true; d.scrollIntoView({ block: 'start', behavior: BH.reduced() ? 'auto' : 'smooth' }); d.classList.add('flash'); setTimeout(() => d.classList.remove('flash'), 1700); }
        }
      });
      input.addEventListener('input', paint);
      paint();
    }
  };

  /* Send feedback: the CB types and presses Send feedback here, in the hub, and it goes to the team's private sheet
     (src/track.js): anonymous, with the page, what it is about, a rating and the words, common identifiers masked.
     The page says what really happened: sent, or not sent (offline, a failed request, or the Claude version's sandbox)
     with the words kept. They are also kept in this browser tab until they are sent, so leaving the page loses nothing. */
  const RATES = ['Not useful', 'A little', 'OK', 'Useful', 'Very useful'];
  const FB_DRAFT = 'bh-fb-draft';
  const FB_SAY = {
    offline: 'You’re offline, so nothing was sent. Your feedback is still here: press Send feedback again once you’re back online.',
    failed: 'It couldn’t be sent this time. Your feedback is still here: check your connection and press Send feedback again.',
    blocked: 'This copy of the hub runs inside Claude, and Claude doesn’t let pages send anything to other sites, so your feedback was not sent. Your words are still here: send them from the hub website or the one-file HTML version.',
    off: 'This copy of the hub isn’t set up to send feedback, so nothing was sent. Your words are still here.'
  };
  const fbDraft = {
    get() { try { return JSON.parse(root.sessionStorage.getItem(FB_DRAFT) || 'null'); } catch (e) { return null; } },
    set(d) { try { root.sessionStorage.setItem(FB_DRAFT, JSON.stringify(d)); } catch (e) { /* storage off: the words stay in the box */ } },
    drop() { try { root.sessionStorage.removeItem(FB_DRAFT); } catch (e) { /* nothing kept */ } }
  };
  P.feedback = {
    title: 'Send feedback', nav: 'Send feedback', group: 'help', icon: 'bulb', summary: 'Something unclear, wrong or missing in the hub? Tell us. It helps the next CB.',
    render(host) {
      const pages = BH.GROUPS.reduce((a, g) => a.concat(g.pages), []).filter((id) => P[id] && !P[id].go && id !== 'feedback');
      const kept = fbDraft.get() || {};
      const from = typeof kept.page === 'string' && (kept.page === 'hive-tool-app' || pages.indexOf(kept.page) >= 0) ? kept.page : pages.indexOf(BH.prevPage) >= 0 ? BH.prevPage : '';
      const kinds = ['Something is unclear', 'Something is wrong or out of date', 'Something is missing', 'An idea'];
      const hexN = (n) => `<span class="hx"><svg viewBox="0 0 40 44" aria-hidden="true"><path d="M20 1.8 37.6 12v20L20 42.2 2.4 32V12z"/></svg><b>${n}</b></span>`;
      let k = kept.k >= 0 && kept.k < kinds.length ? kept.k | 0 : 0, rate = kept.rate >= 1 && kept.rate <= 5 ? kept.rate | 0 : 0;
      host.innerHTML = head(this) + `
        <section class="fb">
          <div class="fb-row"><h2>What is it about?</h2><div class="fb-kinds" role="group" aria-label="What is it about">${kinds.map((x, i) => `<button type="button" data-fbk="${i}" aria-pressed="${i === k}">${esc(x)}</button>`).join('')}</div></div>
          <div class="fb-row"><h2><label for="fb-page">Which page?</label></h2><select id="fb-page"><option value="">The hub in general</option>${pages.map((id) => `<option value="${id}"${id === from ? ' selected' : ''}>${esc(P[id].nav || P[id].title)}</option>`).join('')}<option value="hive-tool-app"${from === 'hive-tool-app' ? ' selected' : ''}>Hive Tool (the tool itself)</option></select></div>
          <div class="fb-row"><h2 id="fb-rate-h">How useful is this part of the hub? <span class="muted">(optional)</span></h2><div class="fb-rate" role="radiogroup" aria-labelledby="fb-rate-h">${RATES.map((t, i) => `<button type="button" role="radio" aria-checked="${i + 1 === rate}" data-rate="${i + 1}" class="${rate && i + 1 <= rate ? 'lit' : ''}" style="--i:${i}">${hexN(i + 1)}<small>${esc(t)}</small></button>`).join('')}</div></div>
          <div class="fb-row"><h2><label for="fb-text">Your feedback</label></h2><div class="fb-field"><textarea id="fb-text" rows="5" maxlength="1000" placeholder="What did you expect to find, and what would help?"></textarea><p class="muted fb-priv">${I('lock', 14)} Anonymous: no account or ID is sent. Please leave out names, emails and IDs. Emails, links, @handles, IDs and long numbers are masked, but other words are kept as you type them.</p></div></div>
          <div class="fb-acts"><button class="btn pri big" type="button" data-fb-send>${I('arrow', 18)} Send feedback</button>
            <p class="fb-status" id="fb-status" role="status" aria-live="polite" hidden></p>
            ${BH.variant === 'artifact' ? '<p class="muted fb-note">Inside Claude, pages may not be allowed to send to other sites. If sending is blocked, this page says so and keeps your words.</p>' : ''}</div>
          <div class="fb-sent" hidden aria-live="polite"><span class="fb-bee">${BH.art.bee()}</span><div><h2>Thank you!</h2><p>Your feedback was sent.</p></div><button class="btn" type="button" data-fb-again>${I('redo', 16)} Send more</button></div>
        </section>`;
      const sel = BH.$('#fb-page', host), ta = BH.$('#fb-text', host), say = BH.$('#fb-status', host), go = BH.$('[data-fb-send]', host);
      if (typeof kept.text === 'string') ta.value = kept.text.slice(0, 1000);
      const keep = () => { if (ta.value.trim() || rate) fbDraft.set({ k, page: sel.value, rate, text: ta.value }); else fbDraft.drop(); };
      const status = (t) => { say.textContent = t || ''; say.hidden = !t; };
      host.addEventListener('click', (e) => {
        const b = e.target.closest('[data-fbk]');
        if (b) { k = +b.getAttribute('data-fbk'); BH.$$('[data-fbk]', host).forEach((x) => x.setAttribute('aria-pressed', String(x === b))); keep(); }
        const r = e.target.closest('[data-rate]');
        if (r) { const n = +r.getAttribute('data-rate'); rate = rate === n ? 0 : n; BH.$$('[data-rate]', host).forEach((x) => { const v = +x.getAttribute('data-rate'); x.setAttribute('aria-checked', String(v === rate)); x.classList.toggle('lit', !!rate && v <= rate); }); if (rate === 5) BH.burst(r, 10); keep(); }
        if (e.target.closest('[data-fb-send]')) {
          if (go.disabled) return;
          const text = ta.value.trim();
          if (!text && !rate) { ta.classList.toggle('nudge', false); void ta.offsetWidth; ta.classList.add('nudge'); ta.focus(); return; }
          const page = sel.value === 'hive-tool-app' ? 'hive-tool-app' : sel.value || 'general';
          const grp = BH.GROUPS.filter((g) => g.pages.indexOf(sel.value) >= 0)[0];
          keep(); status(''); go.disabled = true; go.setAttribute('aria-busy', 'true'); go.innerHTML = `${I('arrow', 18)} Sending…`;
          BH.sendFeedback({ source: 'form', kind: kinds[k], page, section: grp ? grp.id : '', rating: rate || '', text }).then((res) => {
            go.disabled = false; go.setAttribute('aria-busy', 'false'); go.innerHTML = `${I('arrow', 18)} Send feedback`;
            if (res !== 'sent') { status(FB_SAY[res] || FB_SAY.failed); return; }
            fbDraft.drop();
            BH.$('.fb', host).classList.add('done');
            const sent = BH.$('.fb-sent', host); sent.hidden = false; sent.scrollIntoView({ block: 'center', behavior: BH.reduced() ? 'auto' : 'smooth' });
            BH.burst(BH.$('.fb-bee', sent), 14);
          });
        }
        if (e.target.closest('[data-fb-again]')) {
          ta.value = ''; rate = 0; BH.$$('[data-rate]', host).forEach((x) => { x.setAttribute('aria-checked', 'false'); x.classList.toggle('lit', false); });
          fbDraft.drop(); status('');
          BH.$('.fb', host).classList.toggle('done', false); BH.$('.fb-sent', host).hidden = true; ta.focus();
        }
      });
      host.addEventListener('keydown', (e) => {
        const r = e.target.closest('[data-rate]');
        if (!r || (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft')) return;
        e.preventDefault(); const n = Math.max(1, Math.min(5, +r.getAttribute('data-rate') + (e.key === 'ArrowRight' ? 1 : -1))); BH.$(`[data-rate="${n}"]`, host).focus();
      });
      sel.addEventListener('change', keep); ta.addEventListener('input', keep);
    }
  };

  /* QM hours: as posted (Pacific time, Mon–Fri), the same hours in the reader's own time zone, and
     who is on right now. Only the browser's own clock and time zone are used. */
  const QMT = (() => {
    const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const mins = (s) => { const [h, m] = String(s).split(':').map(Number); return h * 60 + m; };
    const wall = (tz, d) => {
      const v = {};
      new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', weekday: 'short', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }).formatToParts(d).forEach((x) => { v[x.type] = x.value; });
      return { y: +v.year, mo: +v.month, d: +v.day, wd: DAYS.indexOf(v.weekday), min: (+v.hour % 24) * 60 + +v.minute };
    };
    /* The moment the clock in tz shows that date at m minutes past midnight. */
    const at = (tz, y, mo, d, m) => { const want = Date.UTC(y, mo - 1, d, 0, m); let t = want; for (let i = 0; i < 3; i++) { const w = wall(tz, new Date(t)); t += want - Date.UTC(w.y, w.mo - 1, w.d, 0, w.min); } return new Date(t); };
    const shift = (q, y, mo, d) => { const a = at(q.tz, y, mo, d, mins(q.from)); const len = ((mins(q.to) - mins(q.from) + 1440) % 1440) || 1440; return { a, b: new Date(a.getTime() + len * 60000) }; };
    const day = (y, mo, d, k) => { const t = new Date(Date.UTC(y, mo - 1, d + k)); return [t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate()]; };
    const working = (wd) => wd >= 1 && wd <= 5;
    return {
      /* On now: today's shift, or yesterday's if it runs past midnight. */
      online(q, now) {
        if (!q.tz || !q.from) return false;
        const w = wall(q.tz, now);
        return [0, -1].some((k) => { const [y, mo, d] = day(w.y, w.mo, w.d, k); const s = shift(q, y, mo, d); return working(wall(q.tz, s.a).wd) && now >= s.a && now < s.b; });
      },
      /* The same hours on the reader's clock, with the days moved if the shift starts on another day there. */
      local(q, now) {
        if (!q.tz || !q.from) return '';
        const w = wall(q.tz, now);
        let [y, mo, d] = [w.y, w.mo, w.d];
        for (let k = 0; k < 7 && !working(wall(q.tz, at(q.tz, y, mo, d, 720)).wd); k++) [y, mo, d] = day(y, mo, d, 1);
        const s = shift(q, y, mo, d), fmt = (t) => t.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
        const move = (s.a.getDay() - wall(q.tz, s.a).wd + 7) % 7, days = `${DAYS[(1 + move) % 7]}–${DAYS[(5 + move) % 7]}`;
        const next = s.b.toDateString() !== s.a.toDateString();
        return `${days} · ${fmt(s.a)} – ${fmt(s.b)}${next ? ' (next day)' : ''}`;
      },
      /* Is the reader's clock on Pacific time already? Then there is nothing to convert. */
      same(q, now) { if (!q.tz) return true; const w = wall(q.tz, now); const ahead = (Date.UTC(w.y, w.mo - 1, w.d, 0, w.min) - Math.floor(now.getTime() / 60000) * 60000) / 60000; return ahead === -now.getTimezoneOffset(); },
      zone(now) { const z = new Intl.DateTimeFormat(undefined, { timeZoneName: 'short' }).formatToParts(now).filter((x) => x.type === 'timeZoneName')[0]; return z ? z.value : ''; }
    };
  })();
  BH.qmTime = QMT;

  P.help = {
    title: 'Get help', group: 'help', icon: 'help', summary: 'Ask a QM live, see who’s online when, and find the right thread.',
    render(host) {
      const s = D.site, wr = BH.link('warRoom');
      const oh = s.officeHours || {};
      host.innerHTML = head(this) + `
        ${D.ask ? `<section class="wr ask-card"><span class="ic">${I('flag', 28)}</span><div><h2>Ask the QM team</h2><p>A problem the hub doesn’t solve, or a feedback dispute? Here’s how to report it.</p></div><a class="btn pri" href="#ask">Ask the QM team</a></section>` : ''}
        ${wr ? `<section class="wr"><span class="ic">${I('meet', 28)}</span><div><h2>War Room</h2><p>Ask a QM live. Bring your Conversation ID.</p></div>${BH.ext(wr.url, `Join ${I('ext', 16)}`, 'btn pri')}</section>` : ''}
        <h2 class="sec-h" id="office-hours">Office hours</h2>
        ${oh.sessions && oh.sessions.length ? `<div class="qms">${oh.sessions.map((x) => `<div class="qm"><b>${esc(x.title || 'Office hours')}</b><div class="hrs">${I('clock', 16)}<span>${esc(x.when)}</span></div>${x.url ? BH.ext(x.url, `Join ${I('ext', 14)}`) : ''}</div>`).join('')}</div>` : `<p>${esc(oh.note || '')} ${BH.link('threadsHub') ? BH.ext(BH.link('threadsHub').url, 'See the Beekeeper threads ' + I('ext', 14)) : ''}</p>`}
        <div class="sec-row"><h2 class="sec-h" id="qms">QMs and their hours</h2>${s.qmsAsOf ? `<span class="chip">${I('clock', 13)} As of ${esc(new Date(s.qmsAsOf + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }))}</span>` : ''}</div>
        ${(() => {
          const now = new Date(), on = s.qms.filter((q) => QMT.online(q, now)), zone = QMT.zone(now);
          return `<p class="qm-now">${on.length ? `<span class="qm-live"><i></i>${on.length} online now</span> ${on.map((q) => esc(q.name)).join(', ')}` : `${I('clock', 16)} No QM is on shift right now. The War Room and the Beekeeper channel are still the place to ask.`}</p>
            <p class="muted qm-note">Hours as posted by the QM team, in Pacific time (PST).${zone ? ` “Your time” is the same hours on your clock (${esc(zone)}).` : ''}</p>
            <div class="qms">${s.qms.map((q) => { const live = QMT.online(q, now), mine = QMT.same(q, now) ? '' : QMT.local(q, now);
              return `<div class="qm${live ? ' on' : ''}${q.from ? '' : ' tbc'}"><div class="qm-top"><b>${esc(q.name)}</b>${live ? '<span class="qm-live"><i></i>Online now</span>' : ''}</div><span class="muted">${esc(q.role || '')}</span><div class="hrs">${I('clock', 16)}<span>${esc(q.hours || '')}</span></div>${mine ? `<div class="hrs you">${I('users', 16)}<span>Your time: ${esc(mine)}</span></div>` : ''}${q.url ? BH.ext(q.url, esc(q.contact) + ' ' + I('ext', 13)) : esc(q.contact || '')}</div>`; }).join('')}</div>`;
        })()}
        <h2 class="sec-h" id="threads">Threads on OC</h2>
        <div class="links">${s.threads.map((t) => { const l = BH.link(t.link); return l ? BH.ext(l.url, `${I('chat', 22)}<span><b>${esc(t.title)}</b><small>${esc(t.note)}</small></span>`) : `<div class="soonbox">${I('chat', 22)}<span><b>${esc(t.title)}</b><small>${esc(t.note)} Link not published yet.</small></span></div>`; }).join('')}</div>
        ${md(D.md.help)}`;
    }
  };

  /* The Outlier platform: its pages are Onboarding's now. The Start menu keeps the name, and it opens Onboarding. */
  P.platform = { title: 'The Outlier platform', nav: 'Outlier platform', group: 'start', icon: 'users', go: 'onboarding', hint: 'Onboarding', render(host) { P.onboarding.render(host); } };

  /* ---------- Ask the QM team: how to report a problem through the support form ---------- */
  /* Switched off (site.json → features.askForm): no page, and its old address opens Get help. */
  BH.ALIAS = D.moved || (D.ask ? {} : { ask: 'help' });
  if (D.ask) P.ask = {
    title: 'Ask the QM team', group: 'help', icon: 'flag', summary: D.ask.summary,
    render(host) {
      const a = D.ask, rich = BH.rich;
      const cta = (end) => `<div class="ask-cta${end ? ' end' : ''}">
          <a class="btn pri big ask-go" href="${esc(a.formUrl)}" target="_blank" rel="noopener noreferrer">${esc(a.cta)}<span class="sr-only"> (opens in a new tab)</span></a>
          <p class="ask-note">${esc(a.ctaNote)}</p>
        </div>`;
      const field = (f) => `<li class="af">
          <p class="af-q">${esc(f.q)}</p>
          ${f.hint ? `<p class="af-hint">${esc(f.hint)}</p>` : ''}
          ${f.options ? `<ul class="af-opts">${f.options.map((o) => `<li>${esc(o)}</li>`).join('')}</ul>` : ''}
          ${f.tip ? `<p class="af-tip">${I('bulb', 16)}<span>${rich(f.tip)}</span></p>` : ''}
        </li>`;
      const fig = (s) => `<figure class="ask-shot">
          <button type="button" class="ask-zoom" data-zoom aria-label="Enlarge the screenshot: ${esc(s.caption)}"><img src="${esc(s.src)}" alt="${esc(s.alt)}" width="${s.w}" height="${s.h}" loading="lazy" decoding="async"></button>
          <figcaption>${esc(s.caption)} <span class="ask-tap">· Tap to enlarge</span></figcaption>
        </figure>`;
      const example = (e) => `<div class="ask-ex"><p class="ask-ex-h">${I('chat', 16)} ${esc(e.title)}</p><dl>${e.lines.map((l) => `<dt>${esc(l[0])}</dt><dd>${esc(l[1])}</dd>`).join('')}</dl></div>`;
      const rules = (list) => `<ul class="ask-rules">${list.map((r) => `<li>${I(r.icon, 20)}<span>${rich(r.text)}</span></li>`).join('')}</ul>`;
      host.innerHTML = head(this) + cta(false) + `
        <section class="ask-sec" id="${a.when.id}">
          <h2 class="sec-h">${esc(a.when.title)}</h2>
          <p class="ask-lead">${rich(a.when.text)}</p>
          ${rules(a.when.rules)}
        </section>
        <section class="ask-sec">
          <h2 class="sec-h">In the form</h2>
          ${a.steps.map((st, i) => `<div class="ask-step" id="${st.id}">
            <h3><span class="ask-n">${i + 1}</span> ${esc(st.title)}</h3>
            <ul class="af-list">${st.fields.map(field).join('')}</ul>
            ${fig(st.shot)}
          </div>`).join('')}
        </section>
        ${a.routes.map((r) => `<section class="ask-route" id="${r.id}">
          <p class="ask-route-label">${esc(r.label)}</p>
          <h2 class="sec-h">${esc(r.title)}</h2>
          <p class="ask-lead">${esc(r.lead)}</p>
          ${r.parts.map((pt) => `<ul class="af-list">${pt.fields.map(field).join('')}</ul>${fig(pt.shot)}`).join('')}
          ${r.dispute ? `<div class="ask-dispute"><h3>${I('flag', 18)} A feedback dispute?</h3><p>${rich(r.dispute)}</p></div>` : ''}
          ${r.examples.map(example).join('')}
        </section>`).join('')}
        <section class="ask-sec" id="${a.after.id}">
          <h2 class="sec-h">${esc(a.after.title)}</h2>
          ${rules(a.after.items)}
        </section>
        ${cta(true)}`;
    }
  };

  /* Quick-Self Help: type a problem, get the answer. The Troubleshooting section's first page, also on Home and Ctrl+F.
     The examples under the box (content/faq.json → examples) fill it when tapped. */
  P.troubleshooting = {
    title: 'Quick-Self Help', nav: 'Quick-Self Help', group: 'troubleshooting', icon: 'sparkle', summary: 'Type your problem, and the answer shows as you type. Or open a step-by-step fix below.',
    render(host) {
      const ex = (BH.faqWidget && D.faq && D.faq.examples) || [];
      host.innerHTML = head(this) + (BH.faqWidget ? '<div class="faq-host"></div>' : '') +
        (ex.length ? `<p class="faq-try"><b>Try one:</b>${ex.map((x) => `<button type="button" class="faq-t" data-faq-try="${esc(x)}">${esc(x)}</button>`).join('')}</p>` : '') +
        (BH.fxCards ? `<h2 class="sec-h" id="fixes">Step-by-step fixes</h2><div class="fx-cards">${BH.fxCards()}</div>` : '') +
        (D.fixes ? `<h2 class="sec-h" id="artifacts">Good to know</h2><div class="callout tip art-note"><h3>${I('file', 16)} Required artifacts</h3><p>${esc(D.fixes.artifacts)}</p></div>` : '');
      if (BH.faqWidget) BH.faqWidget(BH.$('.faq-host', host));
      const tries = BH.$('.faq-try', host);
      if (tries) tries.addEventListener('click', (e) => {
        const b = e.target.closest('[data-faq-try]'), q = BH.$('#faq-q', host);
        if (!b || !q) return;
        q.value = b.getAttribute('data-faq-try');
        q.dispatchEvent(new Event('input', { bubbles: true }));
        q.focus({ preventScroll: true });
        BH.$('.faq-box', host).scrollIntoView({ block: 'start', behavior: BH.reduced() ? 'auto' : 'smooth' });
      });
    }
  };
  P.guidelines = {
    title: 'Full guidelines', group: 'help', icon: 'book', summary: 'All 14 sections, as in the official guidelines. Use them when a step needs the full rule.',
    render(host) {
      const l = BH.link('guidelines');
      host.innerHTML = head(this) + `${BH.callout({ kind: 'note', text: 'The official guidelines in the task are the source of truth. This hub restates them section by section.' })}
        ${l ? `<p>${BH.ext(l.url, 'Open the official guidelines ' + I('ext', 14))}</p>` : ''}
        <div class="toc">${D.guidelines.map((g) => `<a href="#g${g.n}"><b>${g.n}</b>${esc(g.title)}</a>`).join('')}</div>${md(D.intro)}`;
    }
  };
  for (const g of D.guidelines) {
    P['g' + g.n] = {
      title: `${g.n}. ${g.title}`, group: 'help', icon: 'book', navAs: 'guidelines',
      render(host) {
        const prev = G(g.n - 1), next = G(g.n + 1);
        host.innerHTML = `<p class="crumb"><a href="#guidelines">Full guidelines</a> › Section ${g.n}</p><header class="ph"><span class="ph-ic"><b style="font-size:1.3rem">${g.n}</b></span><div><h1>${esc(g.title)}</h1></div></header>
          ${g.subs.length ? `<nav class="subnav" aria-label="In this section">${g.subs.map((s) => `<a href="#g${g.n}" data-anchor="${esc(s.slug)}">${esc(s.title)}</a>`).join('')}</nav>` : ''}
          ${md(g.html)}
          <nav class="pager" aria-label="Sections">${prev ? `<a class="btn" href="#g${prev.n}">${I('back', 16)} ${prev.n}. ${esc(prev.title)}</a>` : '<span></span>'}${next ? `<a class="btn" href="#g${next.n}">${next.n}. ${esc(next.title)} ${I('arrow', 16)}</a>` : '<span></span>'}</nav>`;
      }
    };
  }
})(window);
