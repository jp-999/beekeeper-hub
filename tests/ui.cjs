// The hub in a browser: npm run test:ui (needs Playwright and Chromium). Build first: npm run build.
const { chromium } = require('playwright');
const path = require('path');
let fails = 0;
const ok = (cond, msg, extra) => { console.log((cond ? 'PASS ' : 'FAIL ') + msg + (extra !== undefined ? '  ' + JSON.stringify(extra) : '')); if (!cond) fails++; };
/* Videos stream from hosts a test machine may not reach: their load errors are not page errors. */
const isMedia = (t) => /Failed to load resource/.test(t);

(async () => {
  const b = await chromium.launch();
  const errs = [];
  for (const file of ['index.html', 'beekeeper-hub.html', 'claude/index.html']) {
    const URL0 = 'file://' + path.resolve(__dirname, '../dist/' + file);
    for (const vp of [{ width: 1366, height: 900, name: 'desktop' }, { width: 390, height: 844, name: 'phone', mobile: true }]) {
      if (file !== 'index.html' && vp.name === 'phone') continue;
      const ctx = await b.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: !!vp.mobile, hasTouch: !!vp.mobile });
      const p = await ctx.newPage();
      p.on('pageerror', (e) => errs.push(`${file} ${vp.name}: ${e.message}`));
      p.on('console', (m) => { if (m.type() === 'error' && !isMedia(m.text())) errs.push(`${file} ${vp.name}: ${m.text()}`); });
      const L = `${file} ${vp.name}: `;
      await p.goto(URL0); await p.waitForTimeout(400);

      /* every page renders, with nothing wider than the screen */
      const pages = await p.evaluate(() => Object.keys(BH.PAGES));
      const bad = [];
      for (const id of pages) {
        await p.evaluate((id) => { location.hash = id; }, id); await p.waitForTimeout(80);
        const r = await p.evaluate(() => ({ len: document.querySelector('#view').textContent.trim().length, over: document.documentElement.scrollWidth - document.documentElement.clientWidth }));
        if (r.len < 200 || r.over > 1) bad.push(`${id}: ${r.len} chars, ${r.over}px too wide`);
      }
      ok(pages.length >= 36 && !bad.length, L + `all ${pages.length} pages render and fit`, bad.length ? bad : undefined);
      if (file !== 'index.html') { await ctx.close(); continue; }

      /* the home page: the hero picture plays, and Start now walks a newcomer through */
      await p.evaluate(() => { localStorage.clear(); location.hash = 'home'; }); await p.reload(); await p.waitForTimeout(2200);
      ok(/\bs2\b/.test(await p.getAttribute('.hero-art', 'class')), L + 'the hero picture plays, one beat at a time');
      ok(await p.locator('#view video').count() >= 3 && await p.locator('#view .vlink').count() === 0, L + 'the home page plays its videos right there');
      await p.evaluate(() => { location.hash = 'start'; }); await p.waitForTimeout(300);
      const nj = await p.locator('.journey .jstep').count();
      ok(nj >= 5 && /0 of \d+ done/.test(await p.textContent('.jprog')), L + `Start now: ${nj} steps, none done yet`);
      await p.click('.jstep >> nth=0 >> [data-step-done]'); await p.waitForTimeout(300);
      ok(new RegExp(`1 of ${nj} done`).test(await p.textContent('.jprog')) && await p.locator('.jstep.done').count() === 1, L + 'Start now: ticking Done moves the progress bar');
      ok(await p.locator('.journey video').count() >= 1 && await p.locator('.journey .models, .journey .match').count() >= 1, L + 'Start now: videos and pictures, not just text');

      ok((await p.textContent('.journey .jstep h2')) === 'Watch the onboarding webinar' && await p.locator('#j-first .match').count() === 1, L + 'Start now: the webinar first; checking the task is yours comes with the first task');

      /* the light and dark switch: it flips the theme, says what it does, and is remembered */
      const theme0 = await p.evaluate(() => getComputedStyle(document.body).backgroundColor);
      const mode0 = await p.getAttribute('#theme', 'data-mode');
      await p.click('#theme'); await p.waitForTimeout(800);
      const mode1 = await p.getAttribute('#theme', 'data-mode'), theme1 = await p.evaluate(() => getComputedStyle(document.body).backgroundColor);
      ok(mode1 !== mode0 && theme1 !== theme0 && (await p.getAttribute('html', 'data-theme')) === mode1 && new RegExp(`Switch to ${mode0}`).test(await p.getAttribute('#theme', 'aria-label')), L + `the theme switch goes from ${mode0} to ${mode1}`);
      await p.reload(); await p.waitForTimeout(400);
      ok((await p.getAttribute('html', 'data-theme')) === mode1, L + 'the chosen theme is remembered');
      await p.click('#theme'); await p.waitForTimeout(800);

      /* Play the user: one conversation, built up a turn at a time */
      await p.evaluate(() => { location.hash = 'role'; }); await p.waitForTimeout(300);
      const ing = await p.evaluate(() => ({ short: document.querySelectorAll('#view .short').length, race: [...document.querySelectorAll('.step .race-fig svg.race')].filter((x) => getComputedStyle(x).display !== 'none').length, on: document.querySelectorAll('.step .race-why li:not(.opt) svg.ri').length, opt: document.querySelectorAll('.step .race-why li.opt svg.ri').length, kinds: new Set([...document.querySelectorAll('.step .race-why svg.ri')].map((x) => x.getAttribute('class'))).size }));
      const led = await p.evaluate(() => ({ sw: document.querySelectorAll('#view .mode, #view .prog, #view .dots').length, first: (document.querySelector('.stepper .step > :first-child') || {}).className || '', w: Math.round((document.querySelector('.step-pic') || document.body).getBoundingClientRect().width), col: Math.round(document.querySelector('#view .page').getBoundingClientRect().width) }));
      ok(await p.locator('#view .next-card').count() === 0 && led.sw === 0 && led.first === 'step-pic' && led.w >= Math.min(900, led.col - 4), L + `Play the user: no switch, bar or dots; the picture comes first, ${led.w}px wide`, led);
      ok(/Step 1 of 14/.test(await p.textContent('.step-count')) && ing.short === 0 && ing.race === 1 && ing.on === 4 && ing.opt === 3 && ing.kinds === 7, L + 'Play the user opens on the race: one picture of the course, 7 icons each with its why (4 always, 3 only in some tasks), and no "In short"', ing);
      await p.click('.nav-steps .btn.pri'); await p.waitForTimeout(250);
      const plan = await p.evaluate(() => { const svg = [...document.querySelectorAll('.step .smap svg.sm-wide, .step .smap svg.sm-tall')].filter((x) => getComputedStyle(x).display !== 'none')[0]; return { ghosts: svg.querySelectorAll('.sm-ghost').length, labels: svg.querySelectorAll('.sm-l').length, plain: document.querySelectorAll('.step .plain li').length, flags: svg.querySelectorAll('.sm-flag').length, ahead: svg.querySelectorAll('.sm-flag.ahead').length }; });
      ok(plan.ghosts >= 7 && plan.labels >= 9 && plan.plain === 4 && plan.flags === 5 && plan.ahead === 4, L + 'Play the user step 2: the road to plan, Turn 1 placed and the rest empty but labelled, with the start flag, 3 milestone flags and the goal flag', plan);
      await p.click('.nav-steps .btn.pri'); await p.waitForTimeout(250);
      ok(await p.locator('.step .two .two-row').count() === 3 && /Push back/.test(await p.textContent('.step .two')) && /Reinforce/.test(await p.textContent('.step .two')), L + 'Play the user step 3: the two-step, with push back and reinforce');
      await p.click('.nav-steps .btn.pri'); await p.waitForTimeout(250);
      const ghosts2 = await p.evaluate(() => [...document.querySelectorAll('.step .smap svg.sm-wide, .step .smap svg.sm-tall')].filter((x) => getComputedStyle(x).display !== 'none')[0].querySelectorAll('.sm-ghost').length);
      ok(/Turn 1 is copied exactly/.test(await p.textContent('.step .sm-rule')) && ghosts2 > 0, L + 'Play the user step 4: Turn 1, its rule in red, the road ahead still empty', ghosts2);
      for (let k = 0; k < 6; k++) { await p.click('.nav-steps .btn.pri'); await p.waitForTimeout(80); }
      await p.waitForTimeout(200);
      const drifts = await p.evaluate(() => [...document.querySelectorAll('.step .smap svg')].filter((x) => getComputedStyle(x).display !== 'none')[0].querySelectorAll('.sm-k-off').length);
      ok(/Reinforce/.test(await p.textContent('.step h2')) && /Reinforce:/.test(await p.textContent('.step .two-line')) && drifts === 1, L + 'Play the user step 10: one drift, one push back, then a reinforce', drifts);
      for (let k = 0; k < 4; k++) { await p.click('.nav-steps .btn.pri'); await p.waitForTimeout(80); }
      await p.waitForTimeout(300);
      ok(/Step 14 of 14/.test(await p.textContent('.step-count')) && await p.locator('#view .next-card').count() === 1 && /Record the conversation/.test(await p.textContent('#view .next-card')) && await p.locator('.step .sm-done span').count() === 4 && /Muse/.test(await p.textContent('.step .callout')), L + 'Play the user step 14: four checks, and the Muse share-link note');
      await p.evaluate(() => { localStorage.clear(); location.hash = 'record'; }); await p.reload(); await p.waitForTimeout(300);
      await p.click('[data-mode="all"]'); await p.waitForTimeout(250);
      ok(await p.locator('.all a[href="#role"]').count() >= 1, L + 'Record links to Play the user');
      await p.click('[data-mode="one"]'); await p.waitForTimeout(150);

      /* a guide: one step at a time, then all steps */
      await p.evaluate(() => { localStorage.clear(); location.hash = 'record'; }); await p.reload(); await p.waitForTimeout(300);
      ok(/Step 1 of 8/.test(await p.textContent('.prog')), L + 'a guide opens at step 1 of 8');
      await p.click('.nav-steps .btn.pri'); await p.waitForTimeout(250);
      ok(/Step 2 of 8/.test(await p.textContent('.prog')) && /Open the right model/.test(await p.textContent('.step h2')), L + 'Next moves to step 2');
      await p.reload(); await p.waitForTimeout(300);
      ok(/Step 2 of 8/.test(await p.textContent('.prog')), L + 'the step is remembered');
      await p.click('[data-mode="all"]'); await p.waitForTimeout(200);
      ok(await p.locator('.all .step').count() === 8, L + '“All steps” shows the 8 steps');
      await p.click('[data-mode="one"]'); await p.waitForTimeout(150);

      /* the rubric helper reaches an answer */
      await p.evaluate(() => { location.hash = 'rubric'; }); await p.waitForTimeout(250);
      await p.click('.flow .opts button >> nth=0'); await p.waitForTimeout(120);
      await p.click('.flow .opts button >> nth=1'); await p.waitForTimeout(120);
      await p.click('.flow .opts button >> nth=1'); await p.waitForTimeout(150);
      const res = await p.textContent('.flow .res');
      ok(/No, with a flag/.test(res) && /\[FLAG: Contradicts prompt\]/.test(res), L + 'rubric helper: a missed, broken criterion → No with a flag', res.slice(0, 80));
      await p.click('.flow [data-restart]'); await p.waitForTimeout(120);
      ok(await p.locator('.flow .opts button').count() === 2, L + 'Start over goes back to the first question');

      /* country fit: logging Language & locale fit rules out 1 */
      await p.evaluate(() => { location.hash = 'country-fit'; }); await p.waitForTimeout(250);
      await p.click('.flow .opts button >> nth=0'); await p.waitForTimeout(120);
      ok(!/Fully tailored|it felt written/i.test(await p.textContent('.flow .qa')), L + 'with Language & locale fit, “fully tailored” is not offered');

      /* search */
      await p.fill('#q', 'tie breaker'); await p.waitForTimeout(200);
      const hits = await p.$$eval('#sr a', (x) => x.map((a) => a.textContent));
      ok(hits.length > 0, L + 'search finds the tie-breakers', hits.slice(0, 3));
      await p.keyboard.press('Enter'); await p.waitForTimeout(400);
      ok(await p.evaluate(() => location.hash.length > 1), L + 'Enter opens the first result', await p.evaluate(() => location.hash));

      /* a link to a guidelines sub-section scrolls to it */
      await p.evaluate(() => { location.hash = 'g2-evidence-rules'; }); await p.waitForTimeout(600);
      const top = await p.evaluate(() => document.getElementById('evidence-rules').getBoundingClientRect().top);
      ok(top > -5 && top < 300, L + 'a section link lands on its sub-section', top);

      /* the tag finder filters */
      await p.evaluate(() => { location.hash = 'tags'; }); await p.waitForTimeout(250);
      await p.fill('#tag-q', 'currency'); await p.waitForTimeout(200);
      const vis = await p.$$eval('#tax tbody tr', (r) => r.filter((x) => !x.hidden).map((x) => x.textContent));
      ok(vis.length >= 1 && vis.every((t) => /currency/i.test(t)), L + 'the tag finder filters by words', vis.length);

      /* checklists remember their ticks */
      await p.evaluate(() => { location.hash = 'checklist'; }); await p.waitForTimeout(250);
      await p.click('input[data-chk="g14:0"]'); await p.waitForTimeout(250);
      await p.reload(); await p.waitForTimeout(300);
      ok(await p.isChecked('input[data-chk="g14:0"]') && /1 of 20 ticked/.test(await p.textContent('[data-chk-count]')), L + 'a ticked line stays ticked');

      /* The Outlier platform: three cards with their screenshots, and a screenshot opens full size */
      await p.evaluate(() => { location.hash = 'platform'; }); await p.waitForTimeout(400);
      const shots = await p.$$eval('.mdcard .md img', (im) => im.map((x) => x.complete && x.naturalWidth > 0));
      ok(await p.locator('.mdcards.one .mdcard').count() === 3 && shots.length === 3 && shots.every(Boolean), L + `The Outlier platform: 3 cards, ${shots.filter(Boolean).length} of 3 screenshots shown`);
      await p.locator('.mdcard .md img').last().click(); await p.waitForTimeout(250);
      const zoomed = await p.evaluate(() => { const d = document.getElementById('zoom'); return !!(d && d.open && d.querySelector('img').naturalWidth > 1000); });
      await p.keyboard.press('Escape'); await p.waitForTimeout(150);
      ok(zoomed && !(await p.evaluate(() => document.getElementById('zoom').open)), L + 'The Outlier platform: a screenshot opens full size, and Esc closes it');

      /* Links to part of a page, as the CB support sheet writes them: a guide's step, a page's section */
      await p.evaluate(() => { location.hash = 'record/step-6'; }); await p.waitForTimeout(500);
      const stepTitle = await p.evaluate(() => { const st = document.querySelector('.stepper .step'); return st ? (st.querySelector('h2, h3') || {}).textContent || '' : ''; });
      await p.evaluate(() => { location.hash = 'troubleshooting/resetting-an-agent'; }); await p.waitForTimeout(700);
      const sec = await p.evaluate(() => { const el = document.getElementById('resetting-an-agent'); if (!el) return 'missing'; const t = el.getBoundingClientRect().top; return t > -5 && t < innerHeight * 0.6 ? 'in view' : 'off screen (' + Math.round(t) + ')'; });
      ok(/Finish, stop/.test(stepTitle) && sec === 'in view', L + `section links: #record/step-6 opens "${stepTitle.trim().slice(0, 28)}", the reset section is ${sec}`);
      /* Troubleshooting: an issue has its own page and menu entry, and its screenshots are large */
      const ts = await p.evaluate(() => ({ cur: (document.querySelector('#rail [aria-current="page"], #chips [aria-current="page"]') || {}).textContent || '', issues: BH.GROUPS.filter((g) => g.id === 'fix')[0].pages.length, shots: [...document.querySelectorAll('.ts .md img')].map((im) => Math.round(im.getBoundingClientRect().width)), col: Math.round(document.querySelector('.ts').getBoundingClientRect().width) }));
      ok(/Reset an agent/.test(ts.cur) && ts.issues >= 3 && ts.shots.length === 3 && ts.shots.every((w) => w >= Math.min(700, ts.col - 2)), L + `Troubleshooting: ${ts.issues} issues in the menu, the reset page shows ${ts.shots.length} screenshots at ${ts.shots.join(', ')}px`);
      await p.locator('.ts .md img').first().click(); await p.waitForTimeout(250);
      const tsZoom = await p.evaluate(() => { const d = document.getElementById('zoom'); return !!(d && d.open && d.querySelector('img').naturalWidth >= 1000); });
      await p.keyboard.press('Escape'); await p.waitForTimeout(150);
      await p.evaluate(() => { location.hash = 'troubleshooting/resetting-an-agent/muse'; }); await p.waitForTimeout(500);
      const sub = await p.evaluate(() => { const el = document.querySelector('.ts #muse'); if (!el) return 'missing'; const t = el.getBoundingClientRect().top; return t > -5 && t < innerHeight * 0.6 ? 'in view' : 'off screen'; });
      ok(tsZoom && sub === 'in view', L + `Troubleshooting: a screenshot opens full size, and #troubleshooting/resetting-an-agent/muse is ${sub}`);
      /* Can't open Agent Gemini: a numbered list of things to try, each with a tick box and a phone tag */
      await p.evaluate(() => { location.hash = 'troubleshooting/can-39-t-see-or-open-agent-gemini'; }); await p.waitForTimeout(400);
      const fix = await p.evaluate(() => ({ n: document.querySelectorAll('.ts ol > li.chk').length, tags: [...document.querySelectorAll('.ts ol > li.chk .chk-l')].map((x) => x.textContent.trim()).filter((x) => /^(Any phone|Android|iPhone|Last resort)$/.test(x)).length, android: [...document.querySelectorAll('.ts ol > li.chk .chk-l')].filter((x) => x.textContent.trim() === 'Android').length, reset: !!document.querySelector('.ts ol a[href="#troubleshooting/resetting-an-agent"]'), open: !!document.querySelector('.ts a[href="#g2-opening-agent-gemini-gemini-new"]'), survey: !!document.querySelector('.ts a[href*="docs.google.com/forms"]') }));
      ok(fix.n === 12 && fix.tags === 12 && fix.android === 2 && fix.reset && fix.open && fix.survey, L + `Can't open Agent Gemini: ${fix.n} things to try with a phone tag each, links to the reset page and to opening Agent Gemini, and the survey`, fix);
      /* The Link and PDF flow chart: a column per agent with its own Yes and No, one PDF step, the 1:1 check, the end */
      await p.evaluate(() => { location.hash = 'troubleshooting/conversation-link-and-pdf'; }); await p.waitForTimeout(500);
      const fc = await p.evaluate(() => { const q = (s) => document.querySelectorAll('.fc ' + s).length; return { lanes: q('.fc-lane'), yn: [...document.querySelectorAll('.fc-lane')].map((l) => l.querySelectorAll('.fc-yes').length + '' + l.querySelectorAll('.fc-no').length).join(' '), copy: (document.querySelector('.fc-step [data-copy]') || { getAttribute: () => '' }).getAttribute('data-copy') === (document.querySelector('.fc-prompt') || {}).textContent, stop: q('.fc-stop'), stopOnNo: q('.fc-lane:nth-child(2) .fc-no .fc-stop'), step: q('.fc-step'), asks: q('.fc-ask'), end: q('.fc-end'), loop: q('.fc-loop'), over: document.documentElement.scrollWidth - document.documentElement.clientWidth }; });
      const lp = await p.evaluate(() => ({ first: (document.querySelector('.ts .md > :first-child') || {}).className || '', warn: (document.querySelector('.ts .callout.warn a') || { getAttribute: () => '' }).getAttribute('href'), qa: [...document.querySelectorAll('.ts .qa-n')].map((x) => x.textContent).join(','), title: getComputedStyle(document.querySelector('#common-questions')).backgroundColor, muse: document.querySelectorAll('.ts .md > ol > li').length }));
      ok(/callout warn/.test(lp.first) && lp.warn === '#role/step-14' && lp.qa === '1,2,3' && /rgba\(0, 0, 0, 0\)|transparent/.test(lp.title) && lp.muse === 4, L + `Link and PDF: the "finished?" warning comes first and opens Play the user's last step, ${lp.qa.split(',').length} numbered questions with no box, ${lp.muse} Muse steps`, lp);
      await p.click('.fc-lane .fc-ask a'); await p.waitForTimeout(400);
      const fcLink = await p.evaluate(() => { const el = document.querySelector('.ts #muse-get-a-shareable-link'); if (!el) return 'missing'; const t = el.getBoundingClientRect().top; return t > -5 && t < innerHeight * 0.6 ? 'in view' : 'off screen'; });
      ok(fc.lanes === 3 && fc.yn === '11 11 01' && fc.copy && fc.stop === 1 && fc.stopOnNo === 1 && fc.step === 1 && fc.asks === 3 && fc.end === 1 && fc.loop === 1 && fc.over <= 1 && fcLink === 'in view', L + `Link and PDF flow chart: ${fc.lanes} agents (Dots goes straight to No), ${fc.step} PDF step with its prompt and a Copy button, the Muse link is ${fcLink}`, fc);
      await p.evaluate(() => { location.hash = 'record'; }); await p.waitForTimeout(200);
      await p.evaluate(() => { BH.state.pos.record = 0; BH.save(); });

      /* Ask the QM team: the home and Help buttons open the guide, whose first action is the support form */
      const FORM = 'https://docs.google.com/forms/d/e/1FAIpQLSfYu3n2uqVEV6b4ev-2yfLgqFAjzPxu8y4i0NQ-cXuBiV2i9Q/viewform';
      await p.evaluate(() => { location.hash = 'home'; }); await p.waitForTimeout(300);
      const shotsOnHome = await p.evaluate(() => document.querySelectorAll('img[src*="media/ask/"]').length + performance.getEntriesByType('resource').filter((r) => /media\/ask\//.test(r.name)).length);
      await p.click('.h-cta a[href="#ask"]'); await p.waitForTimeout(400);
      const ask = await p.evaluate(() => {
        const page = document.querySelector('#view .page'), go = [...page.querySelectorAll('a.ask-go')], r = go[0].getBoundingClientRect();
        const first = page.querySelector('header.ph ~ * a, header.ph ~ * button, header.ph ~ a, header.ph ~ button');
        return { hash: location.hash, h1: page.querySelector('h1').textContent, n: go.length, first: first === go[0], href: go[0].getAttribute('href'),
          last: go[go.length - 1].getAttribute('href'), target: go[0].target, rel: go[0].rel, bottom: Math.round(r.bottom), vh: innerHeight,
          noGlyph: go.every((x) => !/[\u2197\u2196\u2198\u2199]/.test(x.textContent)), newTab: go.every((x) => /\(opens in a new tab\)/.test(x.textContent)),
          noQC: !/\bQC\b/.test(document.querySelector('#view').innerText), label: document.querySelector('#view').innerText.includes('Task feedback or a send-back'),
          blur: (document.querySelector('#view').innerText.match(/crop or blur/gi) || []).length, gemini: document.querySelector('#view').innerText.includes('Gemini (New) is missing from the sidebar') };
      });
      ok(shotsOnHome === 0 && ask.hash === '#ask' && ask.h1 === 'Ask the QM team', L + 'Ask the QM team: the home button opens the guide; the home page loads none of its screenshots', shotsOnHome);
      ok(ask.noGlyph && ask.newTab && ask.noQC && ask.label, L + 'Ask the QM team: no arrow glyph on the form buttons (new-tab text kept), the form\'s label "Task feedback or a send-back", and no QC', ask);
      ok(ask.blur === 1 && ask.gemini, L + 'Ask the QM team: one privacy sentence for screenshots, and the Agent Gemini demo-account example', { blur: ask.blur, gemini: ask.gemini });
      ok(ask.first && ask.n === 2 && ask.href === FORM && ask.last === FORM && ask.target === '_blank' && /noopener/.test(ask.rel) && /noreferrer/.test(ask.rel) && ask.bottom <= ask.vh,
        L + `Ask the QM team: the first action is the support form, in a new tab, safely, above the fold (bottom ${ask.bottom}px of ${ask.vh}), and again at the end`, ask);
      await p.goBack(); await p.waitForTimeout(400);
      ok(await p.evaluate(() => !!document.querySelector('#view .hero2') && /^#?(home)?$/.test(location.hash)), L + 'Ask the QM team: Back returns to the home page');
      await p.evaluate(() => { location.hash = 'help'; }); await p.waitForTimeout(300);
      await p.click('.ask-card a[href="#ask"]'); await p.waitForTimeout(400);
      ok((await p.evaluate(() => location.hash)) === '#ask', L + 'Ask the QM team: the Help card opens the guide');
      const figs = await p.evaluate(async () => {
        for (let y = 0; y < document.body.scrollHeight; y += 400) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 50)); }
        await new Promise((r) => setTimeout(r, 400));
        return [...document.querySelectorAll('.ask-shot img')].map((i) => ({ lazy: i.loading === 'lazy', w: i.naturalWidth, alt: i.alt.length, fit: i.getBoundingClientRect().width <= innerWidth }));
      });
      ok(figs.length === 6 && figs.every((f) => f.lazy && f.w === 660 && f.alt > 60 && f.fit), L + 'Ask the QM team: six real form screenshots, lazy-loaded, with alt text, inside the screen', figs);
      await p.locator('.ask-zoom').first().click(); await p.waitForTimeout(250);
      const zoomW = await p.evaluate(() => { const d = document.getElementById('zoom'); return d && d.open ? d.querySelector('img').naturalWidth : 0; });
      await p.keyboard.press('Escape'); await p.waitForTimeout(150);
      ok(zoomW === 660 && !(await p.evaluate(() => document.getElementById('zoom').open)), L + 'Ask the QM team: a screenshot opens full size, and Esc closes it');
      await p.evaluate(() => { location.hash = 'home'; }); await p.waitForTimeout(250);
      await p.fill('#q', 'support form'); await p.waitForTimeout(250);
      const hitText = await p.evaluate(() => [...document.querySelectorAll('#sr a')].slice(0, 3).map((a) => a.textContent).join(' | '));
      await p.locator('#sr a', { hasText: 'Ask the QM team' }).first().click(); await p.waitForTimeout(400);
      ok(/Ask the QM team/.test(hitText) && /^#ask/.test(await p.evaluate(() => location.hash)), L + 'Ask the QM team: search finds it and opens the guide', hitText.slice(0, 120));

      /* Common errors: one tickable row per error, like the checklist */
      await p.evaluate(() => { location.hash = 'common-errors'; }); await p.waitForTimeout(300);
      ok(await p.locator('.ce-row').count() === 12 && await p.locator('.ce-row input[data-chk]').count() === 12 && await p.locator('.ce-watch video').count() === 1, L + 'Common errors: 12 rows to tick, and the walkthrough above them');
      await p.click('.ce-row >> nth=1 >> input'); await p.waitForTimeout(200);
      ok(/1 of 12 ticked/.test(await p.textContent('[data-chk-count="ce"]')), L + 'Common errors: a tick is counted');
      await p.click('[data-clear-chk]'); await p.waitForTimeout(200);
      ok(/0 of 12 ticked/.test(await p.textContent('[data-chk-count="ce"]')), L + 'Common errors: Untick all clears them');

      /* the checklist: every lead-in sits beside its text, never on top of it */
      await p.evaluate(() => { location.hash = 'checklist'; }); await p.waitForTimeout(300);
      const clash = await p.evaluate(() => [...document.querySelectorAll('li.chk')].filter((li) => { const l = li.querySelector('.chk-l'), t = li.querySelector('.chk-t'); if (!l || !t) return false; const a = l.getBoundingClientRect(), b = t.getBoundingClientRect(); return a.right > b.left + 1 && a.bottom > b.top + 1 && b.bottom > a.top + 1; }).length);
      ok(clash === 0 && await p.locator('li.chk .chk-l').count() >= 10, L + 'the checklist: lead-ins and text never overlap', clash);

      /* How QC reviews: pick a score, sort by score, search, and jump to a check */
      await p.evaluate(() => { location.hash = 'qc'; }); await p.waitForTimeout(300);
      await p.click('[data-qv="check"]'); await p.click('[data-qs="2"]'); await p.waitForTimeout(200);
      const shownScores = await p.$$eval('#qc-view .qo .qs-n', (x) => [...new Set(x.map((e) => e.textContent.trim()))]);
      ok(shownScores.length === 1 && shownScores[0] === '2' && await p.locator('#qc-view details.qcc[open]').count() === 12, L + 'QC: picking Fail shows the 12 checks with a Fail, and only their Fail outcome', shownScores);
      await p.click('[data-qs="0"]'); await p.click('[data-qv="score"]'); await p.waitForTimeout(200);
      const order = await p.$$eval('#qc-view .qs-h .qs-n', (x) => x.map((e) => +e.textContent));
      ok(order.join(',') === '1,2,3,5' && await p.locator('#qc-view .qrow').count() === 38, L + 'QC by score: every outcome, worst first', order);
      await p.click('[data-qsort]'); await p.waitForTimeout(200);
      ok((await p.$$eval('#qc-view .qs-h .qs-n', (x) => x.map((e) => +e.textContent))).join(',') === '5,3,2,1', L + 'QC by score: best first on request');
      await p.click('[data-qsort]');
      await p.fill('#qc-q', 'screen recording'); await p.waitForTimeout(200);
      const hitRows = await p.locator('#qc-view .qrow').count();
      ok(hitRows >= 2 && hitRows < 10, L + 'QC: search narrows the outcomes', hitRows);
      await p.click('#qc-view [data-qcard] >> nth=0'); await p.waitForTimeout(500);
      ok(await p.locator('#qc-view details.qcc[open]').count() >= 1 && (await p.getAttribute('[data-qv="check"]', 'aria-pressed')) === 'true', L + 'QC: a row opens its check');

      /* Send feedback: the message names the page you came from */
      await p.evaluate(() => { location.hash = 'rubric'; }); await p.waitForTimeout(250);
      await p.evaluate(() => { location.hash = 'feedback'; }); await p.waitForTimeout(250);
      await p.fill('#fb-text', 'More examples, please.'); await p.click('[data-fbk="2"]'); await p.waitForTimeout(100);
      const fb = await p.textContent('#fb-out');
      ok(/Something is missing/.test(fb) && /Page: Rubric/.test(fb) && /More examples, please\./.test(fb) && await p.locator('.fb-acts a[href*="community.outlier.ai"]').count() === 1, L + 'feedback: the message is written for you, with the page you came from', fb);

      /* the task, step by step, for the UK */
      await p.evaluate(() => { location.hash = 'task'; }); await p.waitForTimeout(250);
      await p.click('[data-loc="uk"]'); await p.waitForTimeout(250);
      ok(/Two models/.test(await p.textContent('#track')) && /Step 1 of 12/.test(await p.textContent('#track .prog')), L + 'UK: two models, 12 steps');

      if (vp.mobile) {
        ok(await p.locator('.tabs a').count() === 6 && await p.isVisible('.tabs'), L + 'phone: six tabs at the bottom');
        await p.click('.tabs a[data-group="rate"]'); await p.waitForTimeout(250);
        ok(await p.evaluate(() => location.hash) === '#satisfaction' && await p.locator('.chips a').count() === 5, L + 'phone: a tab opens its section, with its pages as chips');
      }
      await ctx.close();
    }
  }
  /* QM hours: as posted in Pacific time, on the reader's clock, and who is online now */
  const qc2 = await b.newContext({ viewport: { width: 1280, height: 800 }, timezoneId: 'Europe/London', locale: 'en-US' });
  const qp = await qc2.newPage();
  await qp.clock.setFixedTime(new Date('2026-12-15T16:00:00Z'));
  await qp.goto('file://' + path.resolve(__dirname, '../dist/index.html') + '#help'); await qp.waitForTimeout(300);
  const qm = await qp.evaluate(() => ({ n: document.querySelectorAll('.qm').length, tbc: document.querySelectorAll('.qm.tbc').length, on: [...document.querySelectorAll('.qm.on b')].map((b) => b.textContent), andy: [...document.querySelectorAll('.qm')].filter((c) => /Andy/.test(c.textContent))[0].querySelector('.hrs.you').textContent }));
  ok(qm.n === 8 && qm.tbc === 3 && qm.on.join() === 'Andy Diep,Huan Francischinelli' && /3:00 PM – 11:00 PM/.test(qm.andy), 'QMs: 8 listed, 3 without posted hours; at 8 AM Pacific on a Tuesday, Andy and Huan are online, and Andy\'s hours show on a London clock', qm);
  await qc2.close();

  /* less motion: everything is shown at once, nothing hidden waiting for an animation */
  const rm = await b.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' });
  const q = await rm.newPage();
  await q.goto('file://' + path.resolve(__dirname, '../dist/index.html') + '#role'); await q.waitForTimeout(300);
  for (let k = 0; k < 5; k++) { await q.click('.nav-steps .btn.pri'); await q.waitForTimeout(60); }
  const shown = await q.evaluate(() => { const svg = [...document.querySelectorAll('.step .smap svg.sm-wide')][0]; return [...svg.querySelectorAll('.sm-road, .sm-in')].every((x) => getComputedStyle(x).strokeDashoffset === '0px' || getComputedStyle(x).strokeDasharray === 'none') && !svg.querySelector('animateMotion'); });
  ok(shown, 'less motion: the story map is drawn in full, and its bee keeps still');
  await rm.close();

  /* every version plays its videos in the page; the Claude version plays its own copies */
  const c = await b.newContext({ viewport: { width: 1280, height: 800 } });
  const p = await c.newPage();
  for (const file of ['index.html', 'beekeeper-hub.html', 'claude/index.html']) {
    await p.goto('file://' + path.resolve(__dirname, '../dist/' + file) + '#videos'); await p.waitForTimeout(400);
    const vids = await p.$$eval('video', (v) => v.map((x) => ({ src: x.getAttribute('src'), poster: x.getAttribute('poster') })));
    ok(vids.length >= 8 && vids.every((v) => v.src && v.poster) && await p.locator('.vlink').count() === 0, `${file}: every video is a player with a poster`, vids.length);
    if (file === 'claude/index.html') ok(vids.every((v) => /^media\//.test(v.src) && /^media\//.test(v.poster)), 'Claude version: videos and posters come from its own files', vids.filter((v) => !/^media\//.test(v.src)).map((v) => v.src));
  }
  await c.close();

  console.log('\nERRORS:', errs.length ? [...new Set(errs)].join('\n') : 'none');
  console.log(fails ? `\n${fails} FAILED` : '\nALL PASSED');
  process.exitCode = fails || errs.length ? 1 : 0;
  await b.close();
})();
