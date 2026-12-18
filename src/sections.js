/* Beekeeper Hub · the Onboarding section (the team's Platform Quick Guidelines, one page per section) and the
   Troubleshooting fixes (Can't open Gemini, Reset an agent, Link & PDF). Their words are in content/guides/
   onboarding.mjs and fixes.mjs; this file draws them: honey steps, pictures, model tabs and small animations. */
(function (root) {
  'use strict';
  const BH = root.BH, esc = BH.esc, I = BH.icon, D = BH.data, doc = root.document, rich = BH.rich;
  const P = BH.PAGES, OB = D.onboarding, FX = D.fixes;
  if (!OB || !FX) return;

  /* A link to a hub page (with a section), or to an address from site.json. */
  const hubA = (l, cls, inner) => {
    if (!l) return '';
    if (l.config) { const c = BH.link(l.config); return c ? BH.ext(c.url, inner || `${esc(l.label)} ${I('ext', 14)}`, cls) : ''; }
    if (/^step-\d+$/.test(l.anchor || '')) return `<a${cls ? ` class="${cls}"` : ''} href="#${esc(l.route)}/${esc(l.anchor)}">${inner || esc(l.label)}</a>`;
    return `<a${cls ? ` class="${cls}"` : ''} href="#${esc(l.route)}"${l.anchor ? ` data-anchor="${esc(l.anchor)}"` : ''}>${inner || esc(l.label)}</a>`;
  };
  const linkRow = (links) => links && links.length ? `<p class="ob-links">${links.map((l) => hubA(l, 'ob-link', `${I('arrow', 14)} ${esc(l.label)}`)).join('')}</p>` : '';
  const hex = (inner, cls) => `<span class="hx${cls ? ' ' + cls : ''}"><svg viewBox="0 0 40 44" aria-hidden="true"><path d="M20 1.8 37.6 12v20L20 42.2 2.4 32V12z"/></svg><b>${inner}</b></span>`;
  const seen = (id) => !!BH.state.chk['ob-seen:' + id];
  const steps = OB.pages;
  const stepNo = (id) => steps.findIndex((p) => p.id === id);
  const fig = (s, i) => `<figure class="shot ob-shot${s.narrow ? ' narrow' : ''}"${i !== undefined ? ` style="--i:${i}"` : ''}><button type="button" class="ob-zoom" data-zoom aria-label="Enlarge the screenshot: ${esc(s.caption || s.alt)}"><img src="${esc(s.src)}" alt="${esc(s.alt)}" loading="lazy" decoding="async"></button>${s.caption ? `<figcaption>${esc(s.caption)} <span class="ob-tap">· Tap to enlarge</span></figcaption>` : ''}${s.legend ? `<ol class="ob-legend">${s.legend.map((x) => `<li>${esc(x)}</li>`).join('')}</ol>` : ''}</figure>`;

  /* ---------- the pieces of an Onboarding page ---------- */
  const qmNow = () => {
    const t = BH.qmTime, now = new Date();
    if (!t) return '';
    const on = D.site.qms.filter((q) => t.online(q, now));
    return on.length ? `<span class="qm-live"><i></i>${on.length} QM${on.length === 1 ? '' : 's'} on shift now</span> <span class="muted">${on.map((q) => esc(q.name)).join(', ')}</span>` : `<span class="muted">${I('clock', 15)} No QM is on shift right now: the War Room schedule is on the OC.</span>`;
  };
  const B = {
    lead: (b) => `<p class="ob-lead">${rich(b.text)}</p>`,
    tiles: (b) => `<section class="ob-sec"><h2 class="sec-h">${esc(b.title)}</h2><div class="ob-tiles">${b.items.map((x, i) => `<div class="ob-tile reveal" style="--i:${i}"><span class="ob-tic">${I(x.icon, 22)}</span><div><b>${esc(x.name)}${x.mark ? ` <i class="ob-mark" title="Number ${x.mark} in the screenshots">${x.mark}</i>` : ''}</b><p>${rich(x.text)}</p></div></div>`).join('')}</div></section>`,
    shots: (b) => `<div class="ob-shots">${b.items.map(fig).join('')}</div>`,
    steps: (b) => `<section class="ob-sec"><h2 class="sec-h">${esc(b.title)}</h2><ol class="ob-steps">${b.items.map((x, i) => `<li class="reveal" style="--i:${i}"><span class="ob-n">${i + 1}</span><p>${rich(x)}</p></li>`).join('')}</ol></section>`,
    list: (b) => `<section class="ob-sec"><h2 class="sec-h">${esc(b.title)}</h2><ul class="ob-list">${b.items.map((x, i) => `<li class="reveal" style="--i:${i % 6}">${I('ok', 18)}<span>${rich(x)}</span></li>`).join('')}</ul>${b.link ? `<p>${hubA(b.link, 'btn', `${I('chat', 17)} ${esc(b.link.label)} ${I('ext', 14)}`)}</p>` : ''}</section>`,
    where: (b) => `<section class="ob-sec"><h2 class="sec-h">${esc(b.title)}</h2><div class="ob-where">${b.items.map((x, i) => `<div class="ob-w reveal" style="--i:${i}"><span class="ob-tic">${I(x.icon, 22)}</span><b>${esc(x.name)}</b><p>${rich(x.text)}</p></div>`).join('')}</div></section>`,
    callout: (b) => `<div class="callout ${esc(b.tone || 'note')} ob-call">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<p>${rich(b.text)}${b.link ? ` ${hubA(b.link)}` : ''}</p></div>`,
    live: (b) => {
      const wr = BH.link('warRoom');
      return `<section class="ob-live reveal"><span class="ob-live-ic">${I('meet', 30)}</span><div><h2>Join the War Room</h2><p>${esc(b.text)}</p><p class="ob-now">${qmNow()}</p></div><div class="ob-live-go">${wr ? BH.ext(wr.url, `${I('meet', 18)} Join now ${I('ext', 14)}`, 'btn pri') : ''}<a class="btn" href="#help" data-anchor="qms">${I('clock', 17)} QM hours</a></div></section>`;
    },
    models: () => `<div id="models">${BH.art.models(OB.models)}</div>`,
    rules: (b) => `<section class="ob-sec"><h2 class="sec-h">${esc(b.title)}</h2><ul class="ob-rules">${b.items.map((x, i) => `<li class="reveal" style="--i:${i}"><span class="ob-ric">${I(x.icon, 19)}</span><span>${rich(x.text)}</span></li>`).join('')}</ul></section>`,
    money: (b) => `<section class="ob-sec"><h2 class="sec-h">${esc(b.title)}</h2><ol class="ob-money">${b.items.map((x, i) => `<li class="reveal" style="--i:${i}"><span class="ob-tic">${I(x.icon, 22)}</span><b>${esc(x.name)}</b><p>${rich(x.text)}</p></li>`).join('')}</ol></section>`,
    qa: (b) => `<div class="ob-qa">${b.items.map((x, i) => `<details class="ob-q reveal" id="q-${esc(x.id)}" style="--i:${i % 5}"><summary><span class="ob-qic">${I('help', 19)}</span><span class="ob-qq">${esc(x.q)}</span><span class="ob-qchev">${I('chev', 16)}</span></summary><div class="ob-qa-a">
        <p>${rich(x.a)}</p>
        ${x.clocks ? `<ol class="ob-clocks">${x.clocks.map((c, k) => `<li style="--i:${k}"><span class="ob-tic">${I(c.icon, 20)}</span><b>${esc(c.name)}</b><p>${rich(c.text)}</p></li>`).join('')}</ol>` : ''}
        ${x.steps ? `<ol class="ob-steps tight">${x.steps.map((s, k) => `<li><span class="ob-n">${k + 1}</span><p>${rich(s)}</p></li>`).join('')}</ol>` : ''}
        ${linkRow(x.links)}
      </div></details>`).join('')}</div>`,
    checklist: (b) => `<section class="ob-sec ob-check"><div class="sec-row"><h2 class="sec-h">Tick them off</h2><span class="chip amber" data-chk-count="${esc(b.key)}"></span></div><ul class="ob-ticks">${b.items.map((x, i) => `<li class="reveal" style="--i:${i % 6}"><label><input type="checkbox" data-chk="${esc(b.key)}:${i}"><span class="ob-box">${I('ok', 18)}</span><span class="ob-tt"><b class="ob-num">${i + 1}.</b> ${rich(x.text)}</span></label>${x.link ? hubA(x.link, 'ob-link', `${I('arrow', 14)} ${esc(x.link.label)}`) : ''}</li>`).join('')}</ul></section>`,
    finish: (b) => `<section class="ob-finish reveal" id="ob-ready"><span class="ob-fin-bee">${BH.art.bee()}</span><div><h2>${esc(b.title)}</h2><p>${esc(b.text)}</p></div>${hubA(b.cta, 'btn pri big', `${I('rocket', 19)} ${esc(b.cta.label)} ${I('arrow', 17)}`)}</section>`
  };
  const blocks = (list) => list.map((b) => (B[b.kind] ? B[b.kind](b) : '')).join('');

  /* The six steps as a honeycomb trail: done ones ticked, the current one lit, and a bee that flies to it. */
  let lastStep = -1;
  const trail = (at) => {
    const n = steps.length, pos = (i) => (n > 1 ? (i / (n - 1)) * 100 : 0);
    const from = lastStep >= 0 && lastStep !== at && at >= 0 ? lastStep : at;
    const f = (i) => (n > 1 ? Math.max(i, 0) / (n - 1) : 0);
    return `<nav class="ob-trail" aria-label="Onboarding steps" style="--from:${pos(Math.max(from, 0))}%;--to:${pos(Math.max(at, 0))}%;--f0:${f(from).toFixed(4)};--f1:${f(at).toFixed(4)}">
      <div class="ob-line"><i></i></div>
      ${at >= 0 ? `<span class="ob-tbee${from !== at ? ' fly' : ''}${from > at ? ' back' : ''}" aria-hidden="true">${BH.art.bee()}</span>` : ''}
      <ol>${steps.map((p, i) => `<li style="--x:${pos(i)}%"><a href="#${esc(p.id)}" class="${i === at ? 'cur' : ''}${seen(p.id) && i !== at ? ' seen' : ''}"${i === at ? ' aria-current="step"' : ''} aria-label="Step ${i + 1}: ${esc(p.title)}${seen(p.id) ? ' (read)' : ''}">${hex(seen(p.id) && i !== at ? I('ok', 16) : i + 1)}<small>${esc(p.nav || p.title)}</small></a></li>`).join('')}</ol>
    </nav>`;
  };
  const playTrail = (host) => {
    const t = BH.$('.ob-trail', host);
    if (!t) return;
    root.requestAnimationFrame(() => root.requestAnimationFrame(() => t.classList.add('go')));
  };

  /* ---------- Onboarding: the overview ---------- */
  P.onboarding = {
    title: 'Onboarding', nav: 'Overview', group: 'onboarding', icon: 'flag', summary: OB.summary,
    render(host) {
      const read = steps.filter((p) => seen(p.id)).length, next = steps.filter((p) => !seen(p.id))[0] || steps[0];
      host.innerHTML = `
        <section class="ob-hero">
          <div class="ob-hero-copy">
            <span class="ob-kick">${I('flag', 15)} Onboarding · ${esc(OB.tagline)}</span>
            <h1>${esc(OB.heading)}</h1>
            <p>${esc(OB.welcome)}</p>
            <p class="ob-calm">${I('bulb', 16)}<span>${esc(OB.calm)}</span></p>
            <div class="row"><a class="btn pri big" href="#${esc(next.id)}">${I('rocket', 19)} ${read ? (read === steps.length ? 'Read it again' : 'Continue: ' + esc(next.nav || next.title)) : 'Start step 1'} ${I('arrow', 17)}</a><span class="chip amber ob-read">${read} of ${steps.length} read</span></div>
          </div>
          <div class="ob-hero-art" aria-hidden="true">${BH.art.hero()}</div>
        </section>
        ${trail(-1)}
        <ol class="ob-cards">${steps.map((p, i) => `<li class="reveal" style="--i:${i}"><a href="#${esc(p.id)}" class="ob-card${seen(p.id) ? ' seen' : ''}">${hex(seen(p.id) ? I('ok', 16) : i + 1, 'big')}<span class="ob-card-t"><b>${esc(p.title)}</b><small>${esc(p.short)}</small></span><span class="ob-card-ic">${I(p.icon, 22)}</span></a></li>`).join('')}</ol>
        <section class="ob-hub reveal" id="hub">
          <div class="ob-hub-h"><span class="ob-tic">${BH.logo()}</span><div><h2>${esc(OB.hub.title)}</h2><p>${esc(OB.hub.text)}</p></div></div>
          <div class="ob-hub-grid">${OB.hub.items.map((x, i) => `<a href="#${esc(x.route)}" class="ob-hub-a" style="--i:${i}">${I(x.icon, 20)}<span><b>${esc(x.label)}</b><small>${esc(x.where)}</small></span></a>`).join('')}</div>
          <p class="ob-hub-tip">${I('bulb', 16)}<span>${esc(OB.hub.tip)} Press <b>/</b> to search it, or <b>Ctrl+F</b> for Quick-Self Help.</span></p>
        </section>`;
      BH.art.play(BH.$('.hero-art', host));
      lastStep = -1;
    }
  };

  /* ---------- Onboarding: one page per section of the doc ---------- */
  steps.forEach((pg, i) => {
    P[pg.id] = {
      title: pg.title, nav: pg.nav || pg.title, group: 'onboarding', icon: pg.icon, summary: pg.summary, step: i + 1,
      render(host) {
        const prev = steps[i - 1], next = steps[i + 1];
        host.innerHTML = `
          <p class="crumb"><a href="#onboarding">Onboarding</a> › Step ${i + 1} of ${steps.length}</p>
          ${trail(i)}
          <header class="ob-title">${hex(i + 1, 'xl')}<div><h1>${esc(pg.title)}</h1><p>${esc(pg.summary)}</p>${pg.access ? `<p class="ob-access">${BH.ext(pg.access.url, `${I('ext', 15)} ${esc(pg.access.label)}`, 'ob-pill')}</p>` : ''}</div></header>
          <div class="ob-body">${blocks(pg.blocks)}</div>
          <nav class="ob-pager" aria-label="Onboarding steps">${prev ? `<a class="btn" href="#${esc(prev.id)}">${I('back', 17)} ${i}. ${esc(prev.nav || prev.title)}</a>` : `<a class="btn" href="#onboarding">${I('back', 17)} Overview</a>`}${next ? `<a class="btn pri big ob-next" href="#${esc(next.id)}">Next: ${esc(next.nav || next.title)} ${I('arrow', 18)}</a>` : `<a class="btn pri big ob-next" href="#start">${I('rocket', 18)} Go to Start now ${I('arrow', 18)}</a>`}</nav>`;
        playTrail(host);
        if (!seen(pg.id)) { BH.state.chk['ob-seen:' + pg.id] = true; BH.save(); }
        lastStep = i;
        /* The last step's checklist: when every box is ticked, a little celebration. */
        const fin = BH.$('#ob-ready', host);
        host.addEventListener('change', (e) => {
          if (!e.target.matches('input[data-chk^="ob:"]')) return;
          const all = BH.$$('input[data-chk^="ob:"]', host);
          if (e.target.checked) BH.burst(e.target.closest('label').querySelector('.ob-box'), 8);
          if (all.every((c) => c.checked) && fin) { fin.classList.add('lit'); BH.burst(BH.$('.ob-fin-bee', fin), 18); setTimeout(BH.beeParade, 380); }
        });
        if (fin && BH.$$('input[data-chk^="ob:"]', host).length) setTimeout(() => { if (BH.$$('input[data-chk^="ob:"]', host).every((c) => c.checked)) fin.classList.add('lit'); }, 0);
      }
    };
  });

  /* The Home page's Onboarding card: the six steps, with a bee hopping along them. */
  BH.obCard = () => {
    const read = steps.filter((p) => seen(p.id)).length;
    return `<section class="obh reveal" aria-labelledby="obh-t">
      <div class="obh-copy">
        <span class="obh-kick">${I('sparkle', 15)} New here?</span>
        <h2 id="obh-t">Start with Onboarding</h2>
        <p>${esc(OB.summary)}</p>
        <div class="row"><a class="btn pri obh-go" href="#onboarding">${I('flag', 18)} ${read ? (read === steps.length ? 'Open Onboarding' : 'Continue Onboarding') : 'Start Onboarding'} ${I('arrow', 17)}</a>${read ? `<span class="chip amber">${read} of ${steps.length} read</span>` : ''}</div>
      </div>
      <ol class="obh-steps">${steps.map((p, i) => `<li style="--i:${i}"><a href="#${esc(p.id)}"${seen(p.id) ? ' class="seen"' : ''}>${hex(seen(p.id) ? I('ok', 15) : i + 1)}<span>${esc(p.nav || p.title)}</span></a></li>`).join('')}<span class="obh-bee" aria-hidden="true">${BH.art.bee()}</span></ol>
    </section>`;
  };

  /* ---------- Troubleshooting: Can't open Agent Gemini ----------
     The right place to look first, then the team's fixes to try in order (ticked ones are remembered), then the survey
     and what to send a QM. */
  const G = FX.gemini;
  P[G.id] = {
    title: G.title, nav: G.nav, group: 'troubleshooting', icon: G.icon, summary: G.summary,
    render(host) {
      const F = G.first, T = G.tell;
      host.innerHTML = fxHead(this) + `
        <div class="callout note"><h3>${esc(G.note.title)}</h3><p>${rich(G.note.text)}</p></div>
        <section class="fx-sec" id="first">
          <h2 class="sec-h"><span class="fx-n sm">1</span> ${esc(F.title)}</h2>
          <div class="fx-c"><p>${rich(F.text)}</p>
            <div class="fx-media"><figure class="phonefig">${BH.art.phone(F.phone)}<figcaption>The sidebar, then Gemini (New)</figcaption></figure>${BH.video(BH.videoById(F.video))}</div>
            <p class="fx-wrong">${I('alert', 17)}<span>${rich(F.wrong)}</span></p>
          </div>
        </section>
        <section class="fx-sec" id="try">
          <div class="sec-row"><h2 class="sec-h"><span class="fx-n sm">2</span> ${esc(G.tryTitle)}</h2><span class="chip amber" data-chk-count="gem"></span></div>
          <p class="fx-lead">${rich(G.tryText)}</p>
          <ol class="ob-ticks fx-tries">${G.tries.map((t, i) => `<li class="reveal" style="--i:${i % 6}"><label><input type="checkbox" data-chk="gem:${i}"><span class="ob-box">${I('ok', 18)}</span><span class="ob-tt"><b class="ob-num">${i + 1}.</b> <span class="fx-on ${t.on === 'Android' ? 'and' : t.on === 'Last resort' ? 'last' : ''}">${esc(t.on)}</span> ${rich(t.text)}</span></label>${t.link ? hubA(t.link, 'ob-link', `${I('arrow', 14)} ${esc(t.link.label)}`) : ''}</li>`).join('')}</ol>
          <button class="btn sm ghost" type="button" data-clear-gem>${I('redo', 14)} Untick all</button>
        </section>
        <section class="fx-sec" id="tell-us">
          <h2 class="sec-h"><span class="fx-n sm">3</span> ${esc(T.title)}</h2>
          <div class="fx-c"><p>${rich(T.text)}</p>
            <p>${hubA(T.link, 'btn pri', `${I('flag', 17)} ${esc(T.link.label)} ${I('ext', 14)}`)}</p>
            <h3 class="fx-h3">When you ask a QM, send:</h3>
            <ul class="ob-list fx-send">${T.send.map((x) => `<li>${I('ok', 18)}<span>${esc(x)}</span></li>`).join('')}</ul>
          </div>
        </section>` + fxStuck(G.more);
      host.addEventListener('click', (e) => {
        if (!e.target.closest('[data-clear-gem]')) return;
        Object.keys(BH.state.chk).forEach((k) => { if (k.indexOf('gem:') === 0) delete BH.state.chk[k]; });
        BH.save(); BH.$$('input[data-chk^="gem:"]', host).forEach((c) => { c.checked = false; }); BH.$$('[data-chk-count]').forEach(BH.count);
      });
      host.addEventListener('change', (e) => { if (e.target.matches('input[data-chk^="gem:"]') && e.target.checked) BH.burst(e.target.closest('label').querySelector('.ob-box'), 6); });
    }
  };

  /* ---------- Troubleshooting: Reset an agent ---------- */
  const R = FX.reset;
  P[R.id] = {
    title: R.title, nav: R.title, group: 'troubleshooting', icon: R.icon, summary: R.summary,
    render(host) {
      const want = /^reset-(\w+)$/.exec(BH.anchor || ''), pref = BH.state.pref;
      let cur = (want && R.models.some((m) => m.id === want[1]) && want[1]) || (R.models.some((m) => m.id === pref.resetModel) ? pref.resetModel : R.models[0].id);
      host.innerHTML = fxHead(this) + `
        <div class="fx-flow reveal" aria-label="Where you reset">${R.flow.map((f, i) => `${i ? `<span class="fx-arr" aria-hidden="true">${I('arrow', 20)}</span>` : ''}<div class="fx-fstep" style="--i:${i}"><span class="fx-fic">${I(f.icon, 26)}</span><b>${esc(f.label)}</b><small>${esc(f.small)}</small></div>`).join('')}</div>
        <p class="fx-why">${I('bulb', 17)}<span>${esc(R.why)}</span></p>
        <h2 class="sec-h">Pick the agent</h2>
        <div class="fx-tabs" role="tablist" aria-label="Agent">${R.models.map((m) => `<button type="button" role="tab" class="fx-tab ${esc(m.tone)}" data-rm="${esc(m.id)}" id="rt-${esc(m.id)}" aria-controls="reset-${esc(m.id)}" aria-selected="${m.id === cur}"><span class="mb">${esc(m.letter)}</span>${esc(m.name)}</button>`).join('')}<span class="fx-tab-ink" aria-hidden="true"></span></div>
        ${R.models.map((m) => `<section class="fx-panel ${esc(m.tone)}" role="tabpanel" id="reset-${esc(m.id)}" aria-labelledby="rt-${esc(m.id)}"${m.id === cur ? '' : ' hidden'}>
          <ol class="ob-steps">${m.steps.map((s, k) => `<li style="--i:${k}"><span class="ob-n">${k + 1}</span><p>${rich(s)}</p></li>`).join('')}</ol>
          ${fig({ src: m.shot.src, alt: m.shot.alt, caption: m.name + ': where to click' })}
        </section>`).join('')}
        <section class="ob-sec"><h2 class="sec-h">${esc(R.after.title)}</h2><ul class="ob-rules">${R.after.items.map((x, i) => `<li class="reveal" style="--i:${i}"><span class="ob-ric">${I(x.icon, 19)}</span><span>${rich(x.text)}</span></li>`).join('')}</ul></section>` + fxStuck(R.more);
      const tabs = BH.$('.fx-tabs', host), ink = BH.$('.fx-tab-ink', host);
      const inkTo = () => { const b = BH.$('[aria-selected="true"]', tabs); if (b && ink) { ink.style.width = b.offsetWidth + 'px'; ink.style.transform = `translateX(${b.offsetLeft}px)`; ink.className = 'fx-tab-ink ' + (R.models.filter((m) => m.id === cur)[0] || {}).tone; } };
      const pick = (id, focus) => {
        cur = id; pref.resetModel = id; BH.save();
        BH.$$('[data-rm]', host).forEach((b) => { const on = b.getAttribute('data-rm') === id; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; if (on && focus) b.focus(); });
        BH.$$('.fx-panel', host).forEach((p) => { const on = p.id === 'reset-' + id; p.hidden = !on; if (on && !BH.reduced()) { p.classList.remove('in'); void p.offsetWidth; p.classList.add('in'); } });
        inkTo();
      };
      tabs.addEventListener('click', (e) => { const b = e.target.closest('[data-rm]'); if (b) pick(b.getAttribute('data-rm')); });
      tabs.addEventListener('keydown', (e) => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        const ids = R.models.map((m) => m.id), k = ids.indexOf(cur);
        e.preventDefault(); pick(ids[(k + (e.key === 'ArrowRight' ? 1 : ids.length - 1)) % ids.length], true);
      });
      BH.$$('[data-rm]', host).forEach((b) => { b.tabIndex = b.getAttribute('data-rm') === cur ? 0 : -1; });
      root.requestAnimationFrame(inkTo);
      if ('ResizeObserver' in root) new root.ResizeObserver(inkTo).observe(tabs);
    }
  };

  /* ---------- Troubleshooting: Link & PDF ----------
     Is it really finished? Then the team's flow chart (find your agent), the 1:1 check, what goes in each field, the
     common questions, Muse's shareable page and the trajectory PDF. */
  const L = FX.link;
  P[L.id] = {
    title: L.title, nav: L.title, group: 'troubleshooting', icon: L.icon, summary: L.summary, wide: true,
    render(host) {
      const M = L.muse, F = L.pdf, C = M.compare;
      host.innerHTML = fxHead(this) + `
        <div class="callout warn"><h3>${esc(L.finished.title)}</h3><p>${rich(L.finished.text)} ${hubA(L.finished.link)}</p></div>
        <section id="flow" class="fx-sec">
          <h2 class="sec-h">${I('link', 20)} Find your agent</h2>
          ${L.flowHtml || ''}
        </section>
        <div class="callout important"><h3>${esc(L.exact.title)}</h3><p>${rich(L.exact.text)}</p></div>

        <section id="field" class="fx-sec">
          <h2 class="sec-h">${I('copy', 20)} The ${esc(L.field)} field, per model</h2>
          <div class="fx-fields">${L.models.map((m, i) => `<article class="fx-field ${esc(m.tone)} reveal" id="link-${esc(m.id)}" style="--i:${i}">
            <header><span class="mb">${esc(m.letter)}</span><div><b>${esc(m.name)}</b><small>${esc(m.has)}</small></div></header>
            <div class="fx-input" aria-label="${esc(L.field)}: ${esc(m.value)}"><small>${esc(L.field)}</small><span class="fx-typed" data-type="${esc(m.value)}">${esc(m.value)}</span><i class="fx-caret" aria-hidden="true"></i></div>
            <p>${rich(m.how)}</p>
            ${m.also ? `<p class="fx-also">${I('record', 15)}<span>${rich(m.also)}</span></p>` : ''}
            <div class="fx-acts">${m.copy ? `<button class="btn sm pri" type="button" data-copy="${esc(m.value)}">${I('copy', 15)} Copy</button>` : ''}${m.jump ? `<a class="btn sm" href="#${esc(L.id)}" data-anchor="${esc(m.jump.anchor)}">${I('arrow', 15)} ${esc(m.jump.label)}</a>` : ''}</div>
          </article>`).join('')}</div>
          <p class="fx-never">${I('no', 17)}<span>${esc(L.never)}</span></p>
        </section>

        <section id="questions" class="fx-sec">
          <h2 class="sec-h">${I('help', 20)} Common questions</h2>
          ${L.questions.map((x, i) => `<div class="cq reveal" id="question-${i + 1}" style="--i:${i}"><b class="cq-n" aria-hidden="true">${i + 1}</b><dl><dt><span>Question:</span> ${rich(x.q)}</dt><dd><span>Answer:</span> ${rich(x.a)}</dd></dl></div>`).join('')}
        </section>

        <section id="muse" class="fx-sec fx-muse">
          <h2 class="sec-h"><span class="mb gold">B</span> ${esc(M.title)}</h2>
          ${BH.callout({ kind: 'important', title: 'When', text: M.when })}
          <div class="fx-split">
            <ol class="ob-steps">${M.steps.map((st, k) => `<li class="reveal" style="--i:${k}"><span class="ob-n">${k + 1}</span><div><p><b>${esc(st.title)}.</b> ${rich(st.text)}</p>${st.prompt ? `<div class="fx-prompt"><q>${esc(st.prompt)}</q><button class="btn sm" type="button" data-copy="${esc(st.prompt)}">${I('copy', 15)} Copy</button></div>` : ''}</div></li>`).join('')}</ol>
            <div>${fig({ src: M.shot.src, alt: M.shot.alt, caption: 'Muse’s reply about the publish step' })}<p class="fx-ex">${I('link', 15)} A finished page looks like: ${BH.ext(M.example.url, esc(M.example.label))}</p></div>
          </div>
          <h3 class="fx-h3" id="muse-compare">${esc(C.title)}</h3>
          <p>${rich(C.lead)}</p>
          <div class="tbl"><table class="fx-compare"><thead><tr>${C.head.map((h, i) => `<th${i === 1 ? ' class="ok"' : i === 2 ? ' class="no"' : ''}>${esc(h)}</th>`).join('')}</tr></thead><tbody>${C.rows.map((r) => `<tr><td><b>${esc(r[0])}</b></td><td class="ok">${rich(r[1])}</td><td class="no">${rich(r[2])}</td></tr>`).join('')}</tbody></table></div>
          <div class="fx-tips two">${M.tips.map((t) => BH.callout({ kind: t.tone, title: t.title, text: t.text })).join('')}</div>
        </section>

        <section id="pdf" class="fx-sec">
          <h2 class="sec-h">${I('file', 20)} ${esc(F.title)}</h2>
          <p>${esc(F.text)}</p>
          <div class="fx-names">${F.names.map(([l, tone, name, who]) => `<span class="fx-name ${esc(tone)}"><span class="mb">${esc(l)}</span><code>${esc(name)}</code><small>${esc(who)}</small></span>`).join('')}</div>
          <ol class="ob-steps">${F.steps.map((st, k) => `<li class="reveal" style="--i:${k}"><span class="ob-n">${k + 1}</span><div><p><b>${esc(st.title)}.</b> ${rich(st.text)}</p>${st.prompt ? `<div class="fx-prompt big"><q>${esc(F.prompt)}</q><button class="btn sm pri" type="button" data-copy="${esc(F.prompt)}">${I('copy', 15)} Copy the prompt</button></div>` : ''}</div></li>`).join('')}</ol>
          ${BH.callout({ kind: 'tip', text: F.muse })}
          <p class="more">${I('book', 16)} Full rule: ${hubA(F.more)}</p>
        </section>` + fxStuck(null);
      typeFields(host);
    }
  };

  /* The values in the Link field cards type themselves in when they come into view. */
  function typeFields(host) {
    const els = BH.$$('.fx-typed', host);
    if (BH.reduced() || !('IntersectionObserver' in root)) return;
    const run = (el) => {
      const full = el.getAttribute('data-type'), card = el.closest('.fx-input');
      let k = 0; el.textContent = ''; card.classList.add('typing');
      const t = setInterval(() => { k++; el.textContent = full.slice(0, k); if (k >= full.length) { clearInterval(t); card.classList.remove('typing'); card.classList.add('typed'); } }, Math.max(22, Math.min(55, 900 / full.length)));
    };
    const io = new root.IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { io.unobserve(e.target); setTimeout(() => run(e.target), 160 + 140 * els.indexOf(e.target)); } }), { rootMargin: '0px 0px -12% 0px' });
    els.forEach((el) => { el.textContent = ''; io.observe(el); });
  }

  /* Each Troubleshooting page: the same header, and the same way out when it's still not solved. */
  function fxHead(p) {
    return `<header class="ph fx-ph"><span class="ph-ic">${I(p.icon, 28)}</span><div><p class="crumb fx-crumb"><a href="#troubleshooting">Troubleshooting</a> › ${esc(p.nav || p.title)}</p><h1>${esc(p.title)}</h1><p>${esc(p.summary)}</p></div></header>`;
  }
  function fxStuck(more) {
    const wr = BH.link('warRoom');
    return `${more ? `<p class="more">${I('book', 16)} More: ${hubA(more)}</p>` : ''}
      <section class="fx-stuck"><span class="ph-ic">${I('help', 24)}</span><div><h2>Still stuck?</h2><p>Type your problem in Quick-Self Help, or ask a QM live in the War Room. Bring your Conversation ID.</p></div><div class="fx-stuck-go"><a class="btn" href="#troubleshooting" data-faq-open>${I('search', 17)} Quick-Self Help</a>${wr ? BH.ext(wr.url, `${I('meet', 17)} War Room`, 'btn pri') : ''}</div></section>`;
  }
  BH.fxCards = () => [G, R, L].map((x, i) => `<a class="fx-card reveal" href="#${esc(x.id)}" style="--i:${i}"><span class="ob-tic">${I(x.icon, 24)}</span><span><b>${esc(x.nav || x.title)}</b><small>${esc(x.summary)}</small></span>${I('arrow', 18)}</a>`).join('');
})(window);
