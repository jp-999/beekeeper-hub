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
      const led = await p.evaluate(() => ({ sw: document.querySelectorAll('#view .mode, #view .prog, #view .dots, #view .nav-steps').length, steps: [...document.querySelectorAll('.solo > .step')].map((x) => x.querySelector('.game') ? 'game' : x.querySelector('.race-fig') ? 'race' : '?').join(','), why: [...document.querySelectorAll('.solo .race-why li:not(.opt) b')].map((x) => x.textContent).join('|') }));
      ok(led.sw === 0 && led.steps === 'race,game' && /^Turn 1.*Next steps.*User goal.*Reference Turn Count/.test(led.why), L + 'Play the user is one page with no Next or Back: the task explained (what to do, the goal, the turns), then the game', led);
      const ing = await p.evaluate(() => ({ race: [...document.querySelectorAll('.step .race-fig svg.race')].filter((x) => getComputedStyle(x).display !== 'none').length, on: document.querySelectorAll('.step .race-why li:not(.opt) svg.ri').length, opt: document.querySelectorAll('.step .race-why li.opt svg.ri').length }));
      ok(ing.race === 1 && ing.on === 4 && ing.opt === 3, L + 'Play the user: the race explains 7 ingredients (4 always, 3 only in some tasks)', ing);
      const puState = () => p.evaluate(() => { const g = document.querySelector('.game'), m = g.querySelector('.g-msg'), s = JSON.parse(g.getAttribute('data-s')); return { r: s.r, lv: s.lv, card: g.querySelectorAll('.g-card').length, ways: g.querySelectorAll('.g-ways button').length, rows: g.querySelectorAll('.g-chat .g-b').length, now: ([...g.querySelectorAll('.g-b.them p')].pop() || {}).textContent || '', steps: g.querySelectorAll('.inv-steps li').length, used: g.querySelectorAll('.inv-steps li.used').length, log: g.querySelectorAll('.g-inv .tc-row').length, msg: m ? m.className : '' }; });
      const puTap = async (a) => { await p.click(`.game [data-g="${a}"]`); await p.waitForTimeout(60); };
      const pu1 = await puState(); const puGate = () => p.evaluate(() => ({ next: document.querySelectorAll('.solo-next a.btn').length === 1, lock: document.querySelectorAll('.solo-next .btn[disabled]').length === 1 && document.querySelectorAll('.solo-next [data-skip]').length === 1 }));
      const puG0 = await puGate();
      ok(pu1.card === 1 && pu1.ways === 0 && pu1.log === 5 && pu1.steps === 3 && /Level 1 of 7/.test(await p.textContent('.game .g-lv')) && puG0.lock && !puG0.next, L + 'Play the user: the game opens on level 1 with every ingredient listed under it, and the way on is locked until it is won', { pu1, puG0 });
      /* the right message of each turn, by its place in the data: 1 1 1 1 1 1 2 1 1 */
      await puTap('go'); const puT1 = await puState(); await puTap('w:2'); const pu0 = await puState();
      await puTap('w:1'); const puC2 = await puState(); await puTap('go'); const pu2 = await puState();
      await puTap('w:1'); await puTap('go'); const pu3 = await puState();
      await puTap('w:0'); const puW = await puState();
      for (const a of ['w:1', 'w:1', 'go']) await puTap(a);
      const pu4 = await puState(); await puTap('w:0'); const pu4w = await puState(); await puTap('w:2'); const pu4h = await puState();
      await puTap('w:1'); await puTap('go'); const pu5 = await puState();
      for (const a of ['w:1', 'w:2', 'go']) await puTap(a);
      const pu7 = await puState(); for (const a of ['w:1', 'go', 'w:1']) await puTap(a);
      const puEnd = await p.evaluate(() => ({ done: document.querySelectorAll('.game .sm-done span').length, again: document.querySelectorAll('.game [data-g="again"]').length, ways: document.querySelectorAll('.game .g-ways button').length, rows: document.querySelectorAll('.game .g-scroll.full .g-b').length, on: document.querySelectorAll('.g-inv .inv-s.on').length }));
      ok(puT1.ways === 3 && puT1.rows === 0 && pu0.r === 0 && /hard/.test(pu0.msg) && puC2.card === 1 && pu2.ways === 3 && pu2.rows === 2 && /Where would you like to go/i.test(pu2.now), L + 'Play the user as a chat: three messages to choose from, a reworded Turn 1 is refused in red, then the model replies under your message', { puT1, pu0, pu2 });
      ok(pu3.used === 0 && puW.r === 2 && /soft/.test(puW.msg), L + 'Play the user level 3: a step said without answering the model is sent back', { pu3, puW });
      ok(pu4.r === 4 && pu4.used === 2 && pu4w.r === 4 && /hard/.test(pu4w.msg) && pu4h.r === 4 && /soft/.test(pu4h.msg) && pu5.r === 5 && pu7.r === 7 && pu7.used === 3 && /welcome dogs/.test(pu7.now), L + 'Play the user levels 4 to 6: a forced step is refused in red, half a push back (distance, not budget) is sent back, and the goal is asked for only after step 3', { pu4, pu4w, pu4h, pu5, pu7 });
      const puG1 = await puGate();
      ok(puEnd.done === 4 && puEnd.again === 1 && puEnd.ways === 0 && puEnd.rows === 18 && puEnd.on === 7 && puG1.next && !puG1.lock && /Record the conversation/.test(await p.textContent('.solo-next')), L + 'Play the user: the right path ends at the goal with four checks, the whole conversation on screen, every ingredient spent, and the way on unlocked', { puEnd, puG1 });
      await p.evaluate(() => { localStorage.clear(); }); await p.reload(); await p.waitForTimeout(300); await p.click('.solo-next [data-skip]'); await p.waitForTimeout(80); const puSkip = await puGate(); const puHere = await p.evaluate(() => location.hash);
      ok(puSkip.next && !puSkip.lock && puHere === '#role', L + 'Play the user: "Skip the game" only enables Go, it does not leave the page');
      for (const a of ['go', 'w:1']) await puTap(a); for (let k = 0; k < 40 && !(await p.locator('.game [data-g="again"]').count()); k++) { const g = await p.locator('.game [data-g="go"]').count(); if (g) await puTap('go'); else { const s = await puState(); await puTap('w:' + (s.r === 6 ? 2 : 1)); } }
      await puTap('again'); const puA = await puState(); ok(puA.r === 0 && puA.card === 0, L + 'Play the user: Play again starts over without the rule cards');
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
      const helperW = await p.evaluate(() => { const q = document.querySelector('.flow .qa'), f = document.querySelector('.flow'); return [Math.round(q.getBoundingClientRect().width), Math.round(f.getBoundingClientRect().width)]; });
      ok(helperW[0] > helperW[1] * 0.8, L + 'a decision helper\'s question fills its card', helperW);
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
      const fc = await p.evaluate(() => { const q = (s) => document.querySelectorAll('.fc ' + s).length; return { lanes: q('.fc-lane'), yn: [...document.querySelectorAll('.fc-lane')].map((l) => l.querySelectorAll('.fc-yes').length + '' + l.querySelectorAll('.fc-no').length).join(' '), copy: (document.querySelector('.fc-step [data-copy]') || { getAttribute: () => '' }).getAttribute('data-copy') === (document.querySelector('.fc-prompt') || {}).textContent, stop: q('.fc-stop'), stopOnNo: q('.fc-lane:nth-child(3) .fc-no .fc-stop'), step: q('.fc-step'), asks: q('.fc-ask'), end: q('.fc-end'), loop: q('.fc-loop'), letters: [...document.querySelectorAll('.fc-agent .fc-letter')].map((x) => x.textContent).join(''), back: q('.fc-lane:nth-child(3) .fc-back'), solo: q('.fc-lane:nth-child(3).fc-solo .fc-end'), joined: [...document.querySelectorAll('.fc-lane')].every((l) => { const out = l.querySelector('.fc-out'); if (getComputedStyle(out).display === 'none') return true; const c = out.getBoundingClientRect(); return [...l.querySelectorAll('.fc-yn > .fc-track')].length !== 1 || Math.abs(l.querySelector('.fc-yn > .fc-track > .fc-grow').getBoundingClientRect().x - c.x) < 2; }), over: document.documentElement.scrollWidth - document.documentElement.clientWidth }; });
      const lp = await p.evaluate(() => ({ first: (document.querySelector('.ts .md > :first-child') || {}).className || '', warn: (document.querySelector('.ts .callout.warn a') || { getAttribute: () => '' }).getAttribute('href'), qa: [...document.querySelectorAll('.ts .cq-n')].map((x) => x.textContent).join(','), title: getComputedStyle(document.querySelector('#common-questions')).backgroundColor, muse: document.querySelectorAll('.ts .md > ol > li').length }));
      ok(/callout warn/.test(lp.first) && lp.warn === '#role/step-2' && lp.qa === '1,2,3' && /rgba\(0, 0, 0, 0\)|transparent/.test(lp.title) && lp.muse === 4, L + `Link and PDF: the "finished?" warning comes first and opens Play the user's game, ${lp.qa.split(',').length} numbered questions with no box, ${lp.muse} Muse steps`, lp);
      await p.click('.fc-lane .fc-ask a'); await p.waitForTimeout(400);
      const fcLink = await p.evaluate(() => { const el = document.querySelector('.ts #muse-get-a-shareable-link'); if (!el) return 'missing'; const t = el.getBoundingClientRect().top; return t > -5 && t < innerHeight * 0.6 ? 'in view' : 'off screen'; });
      ok(fc.lanes === 3 && fc.joined && fc.yn === '01 01 11' && fc.copy && fc.stop === 1 && fc.stopOnNo === 1 && fc.step === 2 && fc.back === 1 && fc.solo === 1 && fc.letters === 'ACB' && fc.asks === 2 && fc.end === 2 && fc.loop === 1 && fc.over <= 1 && fcLink === 'in view', L + `Link and PDF flow chart: ${fc.lanes} agents (Agent Gemini and Dots go straight to No and on to the PDF; Muse stands apart on the right, with its own prompt, a loop back, and its end at pasting the link), ${fc.step} prompt boxes with a Copy button, the Muse link is ${fcLink}`, fc);
      await p.evaluate(() => { location.hash = 'record'; }); await p.waitForTimeout(200);
      await p.evaluate(() => { BH.state.pos.record = 0; BH.save(); });

      /* Ask the QM team: the home and Help buttons open the guide, whose first action is the support form.
         While the form is switched off (site.json → features.askForm), the guide is hidden everywhere. */
      const askOn = await p.evaluate(() => !!BH.data.ask);
      if (askOn) {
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
        await p.locator('#sr a:not(.sr-faq)', { hasText: 'Ask the QM team' }).first().click(); await p.waitForTimeout(400);
        ok(/Ask the QM team/.test(hitText) && /^#ask/.test(await p.evaluate(() => location.hash)), L + 'Ask the QM team: search finds it and opens the guide', hitText.slice(0, 120));
      } else {
        await p.evaluate(() => { location.hash = 'home'; }); await p.waitForTimeout(300);
        const off = await p.evaluate(() => ({ home: !!document.querySelector('.h-cta a[href="#ask"]'), menu: [...document.querySelectorAll('#rail a, #chips a, #tabs a')].some((a) => /#ask\b/.test(a.getAttribute('href') || '')) }));
        await p.evaluate(() => { location.hash = 'help'; }); await p.waitForTimeout(300);
        const help = await p.evaluate(() => ({ card: !!document.querySelector('.ask-card'), form: /Ask the QM team|A task I.m working on/.test(document.querySelector('#view').innerText) }));
        await p.evaluate(() => { location.hash = 'ask'; }); await p.waitForTimeout(350);
        const old = await p.evaluate(() => document.querySelector('#view h1').textContent);
        await p.evaluate(() => { location.hash = 'home'; }); await p.waitForTimeout(250);
        await p.fill('#q', 'support form'); await p.waitForTimeout(250);
        const hits = await p.evaluate(() => [...document.querySelectorAll('#sr a')].map((a) => a.getAttribute('href')));
        await p.fill('#q', ''); await p.keyboard.press('Escape');
        ok(!off.home && !off.menu && !help.card && !help.form && old === 'Get help' && !hits.includes('#ask'),
          L + 'support form switched off: no Ask the QM team button, menu entry, Help card or search result, and its old address opens Get help', { off, help, old });
      }

      /* Quick-Self Help (the typed FAQ): type a problem, the matching questions narrow as you type, the answer shows at once */
      await p.evaluate(() => { BH.faqMemo.q = ''; BH.faqMemo.pin = ''; BH.faqMemo.topic = ''; location.hash = 'faq'; }); await p.waitForTimeout(350);
      const f0 = await p.evaluate(() => { const r = document.querySelector('#faq-q').getBoundingClientRect(); return { box: r.bottom <= innerHeight, font: parseFloat(getComputedStyle(document.querySelector('#faq-q')).fontSize), popular: document.querySelectorAll('#faq-list li').length, topics: document.querySelectorAll('.faq-t').length, cap: document.querySelector('#faq-cap').textContent }; });
      ok(f0.box && f0.font >= 16 && f0.popular >= 3 && f0.topics === 11 && /^Most asked · \d+ answers in all$/.test(f0.cap), L + 'FAQ: the search box is on the first screen, with the most asked questions and 11 topics', f0);
      const about = (word) => (li) => { const e = BH.faq.byId(li.getAttribute('data-id')); const t = JSON.stringify([e.q, e.ph, e.tags]).toLowerCase(); return t.includes(word) || (word === 'gemini' && /\bmodel[ _]a\b/.test(t)); };
      const faqState = () => p.evaluate((src) => { const about = eval(src); const lis = [...document.querySelectorAll('#faq-list li')]; return { n: +((document.querySelector('.faq-n') || {}).textContent || 0), shown: lis.length, gem: lis.every(about('gemini')), link: lis.every(about('link')), top: lis[0] && lis[0].getAttribute('data-id'), ans: (document.querySelector('.faq-ans:not([hidden]) h3') || {}).textContent || '', status: document.querySelector('#faq-status').textContent, empty: !document.querySelector('.faq-empty').hidden }; }, about.toString());
      await p.click('#faq-q'); await p.keyboard.type('Gemini', { delay: 25 }); await p.waitForTimeout(250);
      const g1 = await faqState();
      await p.keyboard.type(' link', { delay: 25 }); await p.waitForTimeout(250);
      const g2 = await faqState();
      ok(g1.n > 0 && g1.gem && g2.n > 0 && g2.n < g1.n && g2.gem && g2.link, L + `FAQ: "Gemini" shows only Gemini questions (${g1.n}); "Gemini link" narrows them (${g2.n})`, { g1: g1.n, g2: g2.n });
      ok(g2.ans && g2.top && g2.ans === (await p.evaluate((id) => BH.faq.byId(id).q, g2.top)), L + 'FAQ: the best answer shows while typing, under the list', g2.ans);
      await p.fill('#faq-q', 'GEMNI LNK'); await p.waitForTimeout(250);
      const g3 = await faqState();
      ok(g3.top === g2.top && /Showing results for gemini link/.test(g3.status), L + 'FAQ: capitals and typos find the same answer, and the search says what it read', g3.status);
      await p.fill('#faq-q', 'where do i find the gemini share link?'); await p.waitForTimeout(250);
      ok((await faqState()).top === g2.top, L + 'FAQ: a whole question finds it too');
      await p.fill('#faq-q', 'xyzzy quux'); await p.waitForTimeout(250);
      const g4 = await faqState();
      ok(g4.empty && g4.shown === 0 && /No results found/.test(await p.textContent('.faq-empty')), L + 'FAQ: no match says "No results found"');
      await p.fill('#faq-q', 'recording'); await p.waitForTimeout(250);
      await p.keyboard.press('ArrowDown'); await p.waitForTimeout(120);
      const kb = await p.evaluate(() => ({ sel: document.querySelector('#faq-list li[aria-selected="true"]').getAttribute('data-i'), ans: document.querySelector('.faq-ans h3').textContent, q: document.querySelector('#faq-list li[aria-selected="true"] .faq-q').textContent }));
      ok(kb.sel === '1' && kb.ans === kb.q, L + 'FAQ: the arrow keys move through the questions and show each answer', kb);
      await p.locator('#faq-list li').nth(2).click(); await p.waitForTimeout(400);
      const picked = await p.evaluate(() => ({ hash: location.hash, ans: document.querySelector('.faq-ans h3').textContent, q: document.querySelector('#faq-list li[aria-selected="true"] .faq-q').textContent, inView: document.querySelector('.faq-ans').getBoundingClientRect().top < innerHeight - 80 }));
      ok(/^#faq\/faq-[a-z0-9-]+$/.test(picked.hash) && picked.ans === picked.q && picked.inView, L + 'FAQ: a click shows that answer, in view, with its own link', picked);
      const go = await p.evaluate(() => document.querySelector('.faq-go a').getAttribute('href'));
      await p.click('.faq-go a'); await p.waitForTimeout(450);
      const opened = await p.evaluate(() => location.hash);
      await p.goBack(); await p.waitForTimeout(500);
      const back = await p.evaluate(() => ({ hash: location.hash, q: document.querySelector('#faq-q').value, ans: (document.querySelector('.faq-ans:not([hidden]) h3') || {}).textContent }));
      ok(opened === go && back.q === 'recording' && back.ans === picked.ans && back.hash === picked.hash, L + 'FAQ: Open goes to the right page, and Back returns to the same search and answer', { go, opened, back });
      await p.evaluate((h) => { BH.faqMemo.q = ''; BH.faqMemo.pin = ''; location.hash = h; }, 'troubleshooting/faq-' + g2.top); await p.waitForTimeout(450);
      ok((await p.evaluate(() => (document.querySelector('.faq-ans:not([hidden]) h3') || {}).textContent)) === g2.ans, L + 'FAQ: a link to one answer opens it');
      const speed = await p.evaluate(() => { const qs = ['g', 'ge', 'gem', 'gemi', 'gemin', 'gemini', 'gemini l', 'gemini li', 'gemini lin', 'gemini link', 'recrding stopped', 'pdf cut off', 'turn 1 typo', 'how do i rank the models', 'sxs tie']; const t = performance.now(); for (let k = 0; k < 3; k++) qs.forEach((q) => BH.faq.search(q + (k ? ' ' : ''))); return (performance.now() - t) / (qs.length * 3); });
      ok(speed < 12, L + `FAQ: instant: ${speed.toFixed(2)} ms a keystroke on average`);
      await p.evaluate(() => { location.hash = 'home'; }); await p.waitForTimeout(250);
      await p.fill('#q', 'gemni link'); await p.waitForTimeout(250);
      const topHit = await p.evaluate(() => { const a = document.querySelector('#sr a'); return a ? { faq: a.classList.contains('sr-faq'), t: a.querySelector('b').textContent } : null; });
      await p.locator('#sr a.sr-faq').first().click(); await p.waitForTimeout(450);
      ok(topHit && topHit.faq && (await p.evaluate(() => (document.querySelector('.faq-ans:not([hidden]) h3') || {}).textContent)) === topHit.t, L + 'FAQ: the hub\'s top search shows answers first, typos and all, and opens them', topHit);
      ok(await p.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1), L + 'FAQ: nothing wider than the screen');
      /* The FAQ button in the header: on every page, labelled, and it opens the FAQ ready to type; so does the ? key */
      await p.evaluate(() => { BH.faqMemo.q = ''; BH.faqMemo.pin = ''; location.hash = 'rubric'; }); await p.waitForTimeout(250);
      const fbt = await p.evaluate(() => { const a = document.querySelector('.top-faq'), r = a.getBoundingClientRect(); return { shown: r.width > 0 && r.top >= 0 && r.right <= innerWidth, label: a.textContent.trim(), h: r.height }; });
      await p.click('.top-faq'); await p.waitForTimeout(450);
      const fo = await p.evaluate(() => ({ hash: location.hash, focus: (document.activeElement || {}).id }));
      await p.evaluate(() => { document.activeElement.blur(); location.hash = 'checklist'; }); await p.waitForTimeout(250);
      await p.keyboard.press('Shift+Slash'); await p.waitForTimeout(450);
      const fk = await p.evaluate(() => ({ hash: location.hash, focus: (document.activeElement || {}).id }));
      ok(fbt.shown && fbt.label === 'FAQ' && fbt.h >= 40 && fo.hash === '#faq' && fo.focus === 'faq-q' && fk.hash === '#faq' && fk.focus === 'faq-q',
        L + 'FAQ: a labelled FAQ button in the header on every page opens it ready to type, and so does the ? key', { fbt, fo, fk });
      ok(await p.evaluate(() => [...document.querySelectorAll('#rail a, #chips a')].some((a) => a.textContent.trim() === 'Quick-Self Help' && a.getAttribute('href') === '#faq')), L + 'FAQ: the menu names its page "Quick-Self Help"');
      /* The examples under the box fill it in, and an older link to one answer still opens it */
      await p.evaluate(() => { BH.faqMemo.q = ''; BH.faqMemo.pin = ''; location.hash = 'faq'; }); await p.waitForTimeout(350);
      await p.click('.faq-try [data-faq-try]'); await p.waitForTimeout(350);
      const tried = await p.evaluate(() => ({ q: document.querySelector('#faq-q').value, want: document.querySelector('.faq-try [data-faq-try]').getAttribute('data-faq-try'), ans: !!document.querySelector('.faq-ans:not([hidden]) h3'), stuck: /Still stuck/.test(document.querySelector('#main-content, main').textContent) }));
      await p.evaluate(() => { BH.faqMemo.q = ''; BH.faqMemo.pin = ''; location.hash = 'troubleshooting/faq-e-gemini-link'; }); await p.waitForTimeout(400);
      const oldLink = await p.evaluate(() => ({ box: !!document.querySelector('#faq-q'), ans: (document.querySelector('.faq-ans:not([hidden]) h3') || {}).textContent === BH.faq.byId('e-gemini-link').q }));
      await p.evaluate(() => { location.hash = 'troubleshooting'; }); await p.waitForTimeout(300);
      const tsPage = await p.evaluate(() => ({ box: !!document.querySelector('#faq-q'), link: !!document.querySelector('a[href="#faq"][data-faq-open]'), fixes: document.querySelectorAll('.ts-toc a').length }));
      ok(tried.q === tried.want && tried.ans && tried.stuck && oldLink.box && oldLink.ans && !tsPage.box && tsPage.link && tsPage.fixes >= 3, L + 'Quick-Self Help: an example fills the box and shows an answer, Still stuck is below, an older answer link opens here, and Troubleshooting keeps only the fixes with a link to it', { tried, oldLink, tsPage });
      /* Quick-Self Help on the home page: right after Ask the QM team, sparkling, and it opens the FAQ ready to type */
      await p.evaluate(() => { location.hash = 'home'; }); await p.waitForTimeout(350);
      const qs = await p.evaluate(() => { const a = document.querySelector('.h-cta .h-self'), prev = a && a.previousElementSibling; return a && { text: a.textContent.trim(), href: a.getAttribute('href'), afterAsk: !!prev && (BH.data.ask ? prev.classList.contains('h-ask') : prev.getAttribute('href') === '#task'), sparks: a.querySelectorAll('.h-spark i').length, shine: !!a.querySelector('.h-self-shine'), h: a.getBoundingClientRect().height, bees: a.querySelectorAll('.h-bees.flying .h-bee').length, flying: [...a.querySelectorAll('.h-bee')].every((x) => x.getAnimations().length > 0) }; });
      await p.click('.h-cta .h-self'); await p.waitForTimeout(450);
      const qo = await p.evaluate(() => ({ hash: location.hash, focus: (document.activeElement || {}).id }));
      ok(qs && qs.text === 'Quick-Self Help' && qs.href === '#faq' && qs.afterAsk && qs.sparks === 4 && qs.shine && qs.bees === 2 && qs.flying && qs.h >= 44 && qo.hash === '#faq' && qo.focus === 'faq-q',
        L + 'Quick-Self Help: on the home page after Ask the QM team (or I’m doing a task while the form is off), shining and sparkling with two bees buzzing round it, opens Quick-Self Help ready to type', { qs, qo });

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
  await q.goto('file://' + path.resolve(__dirname, '../dist/index.html') + '#role'); await q.waitForTimeout(400);
  await q.evaluate(() => { location.hash = 'home'; }); await q.waitForTimeout(400);
  const still = await q.evaluate(() => { const bs = [...document.querySelectorAll('.h-self .h-bee')].filter((x) => getComputedStyle(x).display !== 'none'); return { shown: bs.length, moving: bs.some((x) => x.getAnimations().length), flying: !!document.querySelector('.h-bees.flying') }; });
  ok(still.shown === 1 && !still.moving && !still.flying, 'less motion: one Quick-Self Help bee sits still on the corner', still);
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
