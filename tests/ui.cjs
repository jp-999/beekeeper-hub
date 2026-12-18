// The hub in a browser: npm run test:ui (needs Playwright and Chromium). Build first: npm run build.
const { chromium } = require('playwright');
const path = require('path');
let fails = 0;
const ok = (cond, msg, extra) => { console.log((cond ? 'PASS ' : 'FAIL ') + msg + (extra !== undefined ? '  ' + JSON.stringify(extra) : '')); if (!cond) fails++; };
/* Videos stream from hosts a test machine may not reach: their load errors are not page errors. */
const isMedia = (t) => /Failed to load resource/.test(t);

(async () => {
  /* No test may send anything anywhere. Requests the routes below answer never touch the network; the rest go to a
     proxy that doesn't exist, so they fail on this machine. That covers what routes can't catch: the keepalive
     requests a page sends while it closes. (Videos and posters then don't load: their errors are ignored.) */
  const b = await chromium.launch({ proxy: { server: 'http://127.0.0.1:9' } });
  /* Nothing a test does may reach the team's real form, or any Google address: every browser context answers those
     requests itself and keeps what would have been sent in `posted`. `seen` and `caught` prove it at the end. */
  const FORM_URL = JSON.parse(require('fs').readFileSync(path.resolve(__dirname, '../content/site.json'), 'utf8')).analytics.form;
  const FORM_RE = /^https:\/\/(docs\.google\.com|script\.google\.com|script\.googleusercontent\.com)\//;
  const posted = [];
  const seenReq = new Set(), caughtReq = new Set();
  let seen = 0, caught = 0;
  const answered = (q) => { caught++; caughtReq.add(q); };
  const guard = (r) => { const q = r.request(); answered(q); posted.push({ url: q.url(), method: q.method(), body: q.postData() || '', headers: q.headers() }); return r.fulfill({ status: 200, contentType: 'text/html', body: '<!doctype html><p>test</p>' }); };
  const newContext = b.newContext.bind(b);
  b.newContext = async (o) => {
    const c = await newContext(o), close = c.close.bind(c);
    c.on('request', (q) => { if (FORM_RE.test(q.url())) { seen++; seenReq.add(q); } });
    await c.route(FORM_RE, guard);
    /* Send what is still queued while the routes answer, so closing has nothing left to send. */
    c.close = async () => { for (const pg of c.pages()) { try { await pg.evaluate(() => window.BH && BH.track && BH.track.flush()); } catch (e) { /* already gone */ } } await new Promise((r) => setTimeout(r, 300)); return close(); };
    return c;
  };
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
      ok(nj === 4 && /0 of \d+ done/.test(await p.textContent('.jprog')), L + `Start now: ${nj} steps, none done yet`);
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
      await p.click('input[data-chk="checklist:0"]'); await p.waitForTimeout(250);
      await p.reload(); await p.waitForTimeout(300);
      ok(await p.isChecked('input[data-chk="checklist:0"]') && /1 of 22 ticked/.test(await p.textContent('[data-chk-count]')), L + 'a ticked line stays ticked');

      /* Onboarding: the old platform page's address opens it; six steps from the doc, a trail with a bee, screenshots */
      await p.evaluate(() => { localStorage.clear(); location.hash = 'platform'; }); await p.reload(); await p.waitForTimeout(500);
      const ob = await p.evaluate(() => ({ hash: location.hash, h1: document.querySelector('#view h1').textContent, cards: document.querySelectorAll('.ob-cards .ob-card').length, read: document.querySelector('.ob-read').textContent }));
      ok(ob.hash === '#onboarding' && ob.h1 === 'Getting started with Beekeeper' && ob.cards === 6 && ob.read === '0 of 6 read', L + 'Onboarding: the old #platform address opens it, with its six steps', ob);
      await p.click('.ob-hero .btn.pri'); await p.waitForTimeout(500);
      const ob1 = await p.evaluate(async () => {
        for (let y = 0; y < document.body.scrollHeight; y += 400) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); }
        await new Promise((r) => setTimeout(r, 500));
        return { hash: location.hash, cur: document.querySelector('.ob-trail a.cur').textContent.trim(), bee: !!document.querySelector('.ob-trail .ob-tbee'), tiles: document.querySelectorAll('.ob-tile').length, shots: [...document.querySelectorAll('.ob-shot img')].map((x) => x.complete && x.naturalWidth > 0), steps: document.querySelectorAll('.ob-steps li').length };
      });
      ok(ob1.hash === '#dashboard' && /^1/.test(ob1.cur) && ob1.bee && ob1.tiles === 6 && ob1.shots.length === 2 && ob1.shots.every(Boolean) && ob1.steps === 4, L + 'Onboarding 1: the Outlier Dashboard, its six menu items, two screenshots and four steps to Beekeeper', ob1);
      await p.locator('.ob-shot .ob-zoom').first().click(); await p.waitForTimeout(250);
      const zoomed = await p.evaluate(() => { const d = document.getElementById('zoom'), src = document.querySelector('.ob-shot img').currentSrc; return !!(d && d.open && d.querySelector('img').src === src && d.querySelector('img').naturalWidth >= 1000); });
      await p.keyboard.press('Escape'); await p.waitForTimeout(150);
      ok(zoomed && !(await p.evaluate(() => document.getElementById('zoom').open)), L + 'Onboarding: a screenshot opens full size, and Esc closes it');
      await p.click('.ob-pager .ob-next'); await p.waitForTimeout(500);
      const ob2 = await p.evaluate(() => ({ hash: location.hash, seen: document.querySelectorAll('.ob-trail a.seen').length, h1: document.querySelector('#view h1').textContent }));
      ok(ob2.hash === '#community' && ob2.seen === 1 && ob2.h1 === 'Outlier Community (OC)', L + 'Onboarding: Next goes to step 2, and step 1 is ticked on the trail', ob2);
      await p.evaluate(() => { location.hash = 'questions/q-pausing'; }); await p.waitForTimeout(600);
      ok(await p.evaluate(() => document.getElementById('q-pausing').open && document.querySelectorAll('#q-pausing .ob-clocks li').length === 4), L + 'Onboarding: a link to one question opens it (pausing: four clocks)');
      await p.evaluate(() => { location.hash = 'first-task'; }); await p.waitForTimeout(500);
      for (let k = 0; k < 8; k++) { await p.locator('.ob-ticks label').nth(k).click(); await p.waitForTimeout(40); }
      await p.waitForTimeout(300);
      ok(await p.evaluate(() => /8 of 8 ticked/.test(document.querySelector('[data-chk-count="ob"]').textContent) && document.querySelector('.ob-finish').classList.contains('lit')), L + 'Onboarding: ticking the eight checks lights up "Welcome to Beekeeper!"');

      /* Troubleshooting: Reset an agent (tabs per agent, remembered), Link & PDF (each model's link field) */
      await p.evaluate(() => { location.hash = 'reset'; }); await p.waitForTimeout(400);
      await p.click('.fx-tab[data-rm="muse"]'); await p.waitForTimeout(450);
      const rs = await p.evaluate(() => ({ shown: [...document.querySelectorAll('.fx-panel')].filter((x) => !x.hidden).map((x) => x.id), sel: document.querySelector('.fx-tab[aria-selected="true"]').getAttribute('data-rm'), steps: document.querySelectorAll('#reset-muse .ob-steps li').length }));
      await p.reload(); await p.waitForTimeout(400);
      const rs2 = await p.evaluate(() => document.querySelector('.fx-tab[aria-selected="true"]').getAttribute('data-rm'));
      ok(rs.shown.join() === 'reset-muse' && rs.sel === 'muse' && rs.steps === 5 && rs2 === 'muse', L + 'Reset an agent: a tab per agent, Muse\'s five steps, and the choice is remembered', { rs, rs2 });
      await p.evaluate(() => { location.hash = 'link-pdf'; }); await p.waitForTimeout(300);
      for (const id of ['link-gemini', 'link-muse', 'link-dots']) { await p.evaluate((id) => document.getElementById(id).scrollIntoView({ block: 'center' }), id); await p.waitForTimeout(900); }
      await p.waitForTimeout(1200);
      const lk = await p.evaluate(() => ({ gem: document.querySelector('#link-gemini .fx-typed').textContent, gemCopy: document.querySelector('#link-gemini [data-copy]').getAttribute('data-copy'), dots: document.querySelector('#link-dots .fx-typed').textContent, muse: !!document.querySelector('#muse .fx-prompt'), pdf: !!document.querySelector('#pdf .fx-prompt.big') }));
      ok(lk.gem === 'No share option in Gemini (New)' && lk.gemCopy === lk.gem && lk.dots === 'N/A' && lk.muse && lk.pdf, L + 'Link & PDF: Agent Gemini "No share option in Gemini (New)" (copied as is), Dots N/A, the Muse and PDF prompts', lk);

      /* Links to part of a page, as the CB support sheet writes them: a guide's step, a page's section */
      await p.evaluate(() => { location.hash = 'record/step-6'; }); await p.waitForTimeout(500);
      const stepTitle = await p.evaluate(() => { const st = document.querySelector('.stepper .step'); return st ? (st.querySelector('h2, h3') || {}).textContent || '' : ''; });
      await p.evaluate(() => { location.hash = 'troubleshooting/sharing-your-chats-as-a-pdf'; }); await p.waitForTimeout(700);
      const sec = await p.evaluate(() => { const el = document.getElementById('pdf'); if (!el) return 'missing'; const t = el.getBoundingClientRect().top; return location.hash === '#link-pdf/pdf' && t > -5 && t < innerHeight * 0.6 ? 'in view' : 'off screen (' + Math.round(t) + ', ' + location.hash + ')'; });
      ok(/Finish, stop/.test(stepTitle) && sec === 'in view', L + `section links: #record/step-6 opens "${stepTitle.trim().slice(0, 28)}", and an old Troubleshooting section's address opens its new place: ${sec}`);
      const moved = [];
      for (const [from, to] of [['troubleshooting/resetting-an-agent', '#reset'], ['start/j-models', '#accounts'], ['platform/the-outlier-community-oc', '#community'], ['help/which-one', '#troubleshooting'], ['troubleshooting/muse', '#reset/reset-muse']]) {
        await p.evaluate((h) => { location.hash = h; }, from); await p.waitForTimeout(350);
        const r = await p.evaluate(() => ({ hash: location.hash, h1: (document.querySelector('#view h1') || {}).textContent }));
        if (r.hash !== to) moved.push(`#${from} → ${r.hash} (want ${to})`);
      }
      ok(!moved.length, L + 'moved addresses (old links, bookmarks, support answers) open their new place', moved);
      /* From the team's pull request #7: Quick-Self Help's "Try one" examples, the fixes to try for Agent Gemini, and the
         Link & PDF flow chart (a column per agent, the 1:1 check, the common questions) */
      await p.evaluate(() => { BH.faqMemo.q = ''; BH.faqMemo.pin = ''; location.hash = 'faq'; }); await p.waitForTimeout(400);
      const tryOne = await p.evaluate(() => ({ hash: location.hash, n: document.querySelectorAll('.faq-try [data-faq-try]').length }));
      await p.click('.faq-try [data-faq-try] >> nth=0'); await p.waitForTimeout(350);
      const tried = await p.evaluate(() => ({ q: document.querySelector('#faq-q').value, shown: document.querySelectorAll('#faq-list li').length, ans: !!document.querySelector('.faq-ans:not([hidden])') }));
      ok(tryOne.hash === '#troubleshooting' && tryOne.n === 4 && tried.q === 'Gemini share link' && tried.shown > 0 && tried.ans, L + 'Quick-Self Help: #faq opens it, and a "Try one" example fills the box and shows the answer', { tryOne, tried });
      await p.evaluate(() => { localStorage.clear(); location.hash = 'gemini-access'; }); await p.waitForTimeout(450);
      const gx = await p.evaluate(() => ({ n: document.querySelectorAll('#try .fx-tries > li').length, tags: document.querySelectorAll('#try .fx-on').length, android: document.querySelectorAll('#try .fx-on.and').length, reset: !!document.querySelector('#try a[href="#reset"]'), survey: !!document.querySelector('#tell-us a[href*="docs.google.com/forms"]'), send: document.querySelectorAll('#tell-us .fx-send li').length, video: !!document.querySelector('#first video') }));
      await p.locator('#try .fx-tries label').nth(0).click(); await p.waitForTimeout(200);
      const gTick = await p.evaluate(() => document.querySelector('[data-chk-count="gem"]').textContent);
      ok(gx.n === 12 && gx.tags === 12 && gx.android === 2 && gx.reset && gx.survey && gx.send === 6 && gx.video && /1 of 12 ticked/.test(gTick), L + 'Can\'t open Gemini: the right place first, 12 fixes to try in order (each tagged, ticks counted), then the survey and what to send a QM', { gx, gTick });
      await p.evaluate(() => { location.hash = 'link-pdf'; }); await p.waitForTimeout(600);
      const fc = await p.evaluate(() => { const q = (x) => document.querySelectorAll('#flow .fc ' + x).length; return { lanes: q('.fc-lane'), letters: [...document.querySelectorAll('#flow .fc-letter')].map((x) => x.textContent).join(''), copies: q('[data-copy]'), stop: q('.fc-stop'), gem: (document.querySelector('#flow .fc-lane') || {}).textContent || '', warn: (document.querySelector('#view .callout.warn a') || { getAttribute: () => '' }).getAttribute('href'), cq: document.querySelectorAll('#questions .cq').length, compare: document.querySelectorAll('#muse .fx-compare tbody tr').length }; });
      ok(fc.lanes === 3 && fc.letters === 'ACB' && fc.copies === 2 && fc.stop === 1 && /No share option in Gemini \(New\)/.test(fc.gem) && fc.warn === '#role/step-2' && fc.cq === 3 && fc.compare === 3,
        L + 'Link & PDF: the "finished?" warning, the flow chart (a column per agent, both prompts to copy, Gemini\'s new wording), three common questions and the page-or-PDF table', fc);
      await p.click('#flow .fc-ask a[href="#link-pdf"]'); await p.waitForTimeout(600);
      const toMuse = await p.evaluate(() => { const el = document.getElementById('muse'); const t = el.getBoundingClientRect().top; return t > -5 && t < innerHeight * 0.6 ? 'in view' : 'off screen (' + Math.round(t) + ')'; });
      ok(toMuse === 'in view', L + 'Link & PDF: the flow chart\'s "published page" link goes to Muse\'s steps', toMuse);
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
      const f0 = await p.evaluate(() => { const r = document.querySelector('#faq-q').getBoundingClientRect(); return { box: r.bottom <= innerHeight, font: parseFloat(getComputedStyle(document.querySelector('#faq-q')).fontSize), popular: document.querySelectorAll('#faq-list li').length, topics: document.querySelectorAll('.faq-t:not([data-faq-try])').length, cap: document.querySelector('#faq-cap').textContent }; });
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
      ok(/^#troubleshooting\/faq-[a-z0-9-]+$/.test(picked.hash) && picked.ans === picked.q && picked.inView, L + 'FAQ: a click shows that answer, in view, with its own link', picked);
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
      ok(fbt.shown && fbt.label === 'FAQ' && fbt.h >= 40 && fo.hash === '#troubleshooting' && fo.focus === 'faq-q' && fk.hash === '#troubleshooting' && fk.focus === 'faq-q',
        L + 'FAQ: a labelled FAQ button in the header on every page opens it ready to type, and so does the ? key', { fbt, fo, fk });
      ok(await p.evaluate(() => [...document.querySelectorAll('#rail a, #chips a')].some((a) => a.textContent.trim() === 'Quick-Self Help' && a.getAttribute('href') === '#troubleshooting')), L + 'FAQ: the menu names it "Quick-Self Help", first in Troubleshooting');
      /* Ctrl+F on any page: Quick-Self Help opens over the page, in place of the browser's find */
      if (vp.name === 'desktop') {
        await p.evaluate(() => { location.hash = 'rubric'; }); await p.waitForTimeout(250);
        await p.focus('body').catch(() => {});
        await p.keyboard.press('Control+f'); await p.waitForTimeout(350);
        const sp = await p.evaluate(() => { const d = document.querySelector('dialog.spot'); return { open: !!(d && d.open), focus: (document.activeElement || {}).id, hash: location.hash, pageInput: !!document.querySelector('#faq-q') }; });
        await p.keyboard.type('gemni lnk', { delay: 20 }); await p.waitForTimeout(300);
        const sa = await p.evaluate(() => ({ status: document.querySelector('#spot-status').textContent, ans: (document.querySelector('.spot .faq-ans:not([hidden]) h3') || {}).textContent }));
        await p.keyboard.press('Escape'); await p.waitForTimeout(300);
        const closed = await p.evaluate(() => ({ open: document.querySelector('dialog.spot').open, hash: location.hash }));
        await p.keyboard.press('Control+f'); await p.waitForTimeout(300);
        const again = await p.evaluate(() => ({ open: document.querySelector('dialog.spot').open, q: document.querySelector('#spot-q').value }));
        await p.keyboard.press('Control+f'); await p.waitForTimeout(300);
        const second = await p.evaluate(() => document.querySelector('dialog.spot').open);
        /* The browser's own find has the keyboard now: start again from a fresh page. */
        await p.reload(); await p.waitForTimeout(400);
        await p.keyboard.press('Control+f'); await p.waitForTimeout(350);
        await p.keyboard.type('pdf cut off', { delay: 15 }); await p.waitForTimeout(450);
        const go = await p.evaluate(() => document.querySelector('.spot .faq-go a').getAttribute('href'));
        await p.click('.spot .faq-go a'); await p.waitForTimeout(450);
        const went = await p.evaluate(() => ({ hash: location.hash, open: document.querySelector('dialog.spot').open }));
        ok(sp.open && sp.focus === 'spot-q' && sp.hash === '#rubric' && !sp.pageInput, L + 'Ctrl+F: Quick-Self Help opens over the page, ready to type, and the page stays where it was', sp);
        ok(/Showing results for gemini link/.test(sa.status) && /Agent Gemini/.test(sa.ans || ''), L + 'Ctrl+F: typos and all, the answer shows as you type', sa);
        ok(!closed.open && closed.hash === '#rubric' && again.open && again.q === '' && !second, L + 'Ctrl+F: Esc closes it, it opens fresh next time, and a second Ctrl+F gives way to the browser\'s own find', { closed, again, second });
        ok(went.hash === go && !went.open, L + 'Ctrl+F: an answer\'s Open button goes to the right page and the window gets out of the way', { go, went });
      }

      /* Quick-Self Help on the home page: right after Ask the QM team, sparkling, and it opens the FAQ ready to type */
      await p.evaluate(() => { location.hash = 'home'; }); await p.waitForTimeout(350);
      const qs = await p.evaluate(() => { const a = document.querySelector('.h-cta .h-self'), prev = a && a.previousElementSibling; return a && { text: a.textContent.trim(), href: a.getAttribute('href'), afterAsk: !!prev && (BH.data.ask ? prev.classList.contains('h-ask') : prev.getAttribute('href') === '#task'), sparks: a.querySelectorAll('.h-spark i').length, shine: !!a.querySelector('.h-self-shine'), h: a.getBoundingClientRect().height, bees: a.querySelectorAll('.h-bees.flying .h-bee').length, flying: [...a.querySelectorAll('.h-bee')].every((x) => x.getAnimations().length > 0) }; });
      await p.click('.h-cta .h-self'); await p.waitForTimeout(450);
      const qo = await p.evaluate(() => ({ hash: location.hash, focus: (document.activeElement || {}).id }));
      ok(qs && qs.text === 'Quick-Self Help' && qs.href === '#troubleshooting' && qs.afterAsk && qs.sparks === 4 && qs.shine && qs.bees === 2 && qs.flying && qs.h >= 44 && qo.hash === '#troubleshooting' && qo.focus === 'faq-q',
        L + 'Quick-Self Help: on the home page after Ask the QM team (or I’m doing a task while the form is off), shining and sparkling with two bees buzzing round it, opens FAQ & troubleshooting ready to type', { qs, qo });
      /* Home: the Hive Tool button right of Quick-Self Help, and the Onboarding card with its six steps */
      await p.evaluate(() => { location.hash = 'home'; }); await p.waitForTimeout(400);
      const hh = await p.evaluate(() => { const s = document.querySelector('.h-cta .h-self'), h = s && s.nextElementSibling, a = s.getBoundingClientRect(), b = h.getBoundingClientRect(); return { cls: h.className, href: h.getAttribute('href'), target: h.target, rel: h.rel, text: h.textContent.trim(), right: innerWidth < 700 ? b.top >= a.bottom - 2 : (Math.abs(a.top - b.top) < 4 && b.left > a.right), obh: document.querySelectorAll('.obh .obh-steps a').length, go: (document.querySelector('.obh-go') || {}).getAttribute && document.querySelector('.obh-go').getAttribute('href') }; });
      ok(/h-hive/.test(hh.cls) && /hive-tool/.test(hh.href) && hh.target === '_blank' && /noopener/.test(hh.rel) && /^Hive Tool/.test(hh.text) && hh.right && hh.obh === 6 && hh.go === '#onboarding', L + 'Home: Hive Tool right after Quick-Self Help (new tab), and the Onboarding card with its six steps', hh);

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

      /* Send feedback: the hub's own form, with the page you came from picked; no copy-and-post step, no link */
      await p.evaluate(() => { location.hash = 'rubric'; }); await p.waitForTimeout(250);
      await p.evaluate(() => { location.hash = 'feedback'; }); await p.waitForTimeout(250);
      const fbForm = await p.evaluate(() => ({ page: document.querySelector('#fb-page').value, send: !!document.querySelector('[data-fb-send]'), copy: !!document.querySelector('[data-fb-copy], #fb-out'), links: document.querySelectorAll('.fb a').length, priv: (document.querySelector('.fb-priv') || {}).textContent || '' }));
      ok(fbForm.page === 'rubric' && fbForm.send && !fbForm.copy && fbForm.links === 0 && /other words are kept as you type them/.test(fbForm.priv), L + 'Send feedback: the hub\'s own form, the page you came from picked, no copy-and-post step and no link', fbForm);

      /* the task, step by step, for the UK */
      await p.evaluate(() => { location.hash = 'task'; }); await p.waitForTimeout(250);
      await p.click('[data-loc="uk"]'); await p.waitForTimeout(250);
      ok(/Two models/.test(await p.textContent('#track')) && /Step 1 of 12/.test(await p.textContent('#track .prog')), L + 'UK: two models, 12 steps');
      /* The run step ends with the team's Link & PDF flow chart, in All steps too: two columns on the UK track, three on CA and AU. */
      await p.click('#track [data-mode="all"]'); await p.waitForTimeout(300);
      const tFlow = () => p.evaluate(() => { const f = document.querySelector('#track .sim-flow'); return { n: document.querySelectorAll('#track .sim-flow .fc').length, lanes: [...document.querySelectorAll('#track .sim-flow .fc-agent')].map((x) => x.textContent.replace(/^[A-C]/, '').trim()).join(), step: f ? f.closest('.step').querySelector('h2').textContent : '', copy: document.querySelectorAll('#track .sim-flow [data-copy]').length }; });
      const tfUk = await tFlow();
      await p.click('[data-loc="ca"]'); await p.waitForTimeout(300);
      const tfCa = await tFlow();
      ok(tfUk.n === 1 && tfUk.lanes === 'Agent Gemini,Muse' && /Run the two conversations/.test(tfUk.step) && tfCa.n === 1 && tfCa.lanes === 'Agent Gemini,Dots,Muse' && /Run the three conversations/.test(tfCa.step) && tfCa.copy === 2, L + 'the task, step by step: with All steps, the run step ends with the Link & PDF flow chart (two columns on the UK track, three on CA and AU)', { tfUk, tfCa });
      await p.click('#track [data-mode="one"]'); await p.click('[data-loc="uk"]'); await p.waitForTimeout(250);

      if (vp.mobile) {
        const tabs = await p.$$eval('.tabs [data-tab]', (x) => x.map((t) => t.textContent.trim()));
        ok(tabs.join() === 'Home,Onboarding,Quick help,Menu' && await p.isVisible('.tabs'), L + 'phone: Home, Onboarding, Quick help and Menu at the bottom', tabs);
        await p.click('.tabs [data-tab="menu"]'); await p.waitForTimeout(500);
        const sh = await p.evaluate(() => { const d = document.getElementById('menu'); return { open: d.open, cls: d.classList.contains('open'), groups: [...d.querySelectorAll('.ms-nav > *')].map((x) => x.getAttribute('data-group') || 'home'), y: Math.round(d.querySelector('.ms-panel').getBoundingClientRect().bottom) }; });
        ok(sh.open && sh.cls && sh.groups.join() === 'home,onboarding,start,task,rate,quality,troubleshooting,help' && sh.y <= 845, L + 'phone: Menu slides up a sheet with every section, in order', sh);
        await p.click('#menu .nav-g[data-group="rate"] .nav-gh'); await p.waitForTimeout(450);
        await p.click('#menu .nav-g[data-group="rate"] a[data-page="rubric"]'); await p.waitForTimeout(500);
        const after = await p.evaluate(() => ({ hash: location.hash, open: document.getElementById('menu').open, chips: document.querySelectorAll('.chips a').length, cur: document.querySelector('.tabs [aria-current="true"]').getAttribute('data-tab') }));
        ok(after.hash === '#rubric' && !after.open && after.chips === 5 && after.cur === 'menu', L + 'phone: a page in the menu opens it, the sheet slides away, and the section\'s pages sit as chips', after);
        await p.click('.tabs [data-tab="troubleshooting"]'); await p.waitForTimeout(500);
        ok(await p.evaluate(() => location.hash === '#troubleshooting' && document.activeElement.id === 'faq-q' && document.querySelector('.tabs [aria-current="true"]').getAttribute('data-tab') === 'troubleshooting'), L + 'phone: Quick help opens Quick-Self Help ready to type');
      } else {
        /* the rail: Onboarding and Troubleshooting always open; Start, Task, Rate, Quality and Help fold, one at a time */
        await p.evaluate(() => { location.hash = 'rubric'; }); await p.waitForTimeout(400);
        const rail = await p.evaluate(() => ({ order: [...document.querySelectorAll('#rail > a, #rail > section')].map((x) => x.getAttribute('data-group') || 'home'), open: [...document.querySelectorAll('#rail .nav-open')].map((x) => x.getAttribute('data-group')),
          menus: [...document.querySelectorAll('#rail .nav-g')].map((x) => x.getAttribute('data-group') + ':' + x.querySelector('.nav-gh').getAttribute('aria-expanded')), inert: [...document.querySelectorAll('#rail .nav-g:not(.open) .nav-sub')].every((x) => x.hasAttribute('inert')) }));
        ok(rail.order.join() === 'home,onboarding,start,task,rate,quality,troubleshooting,help' && rail.open.join() === 'onboarding,troubleshooting' && rail.menus.join() === 'start:false,task:false,rate:true,quality:false,help:false' && rail.inert,
          L + 'rail: eight sections in order, Onboarding and Troubleshooting open, the page\'s own menu (Rate) open and the rest folded', rail);
        await p.click('#rail .nav-g[data-group="quality"] .nav-gh'); await p.waitForTimeout(500);
        const q2 = await p.evaluate(() => ({ menus: [...document.querySelectorAll('#rail .nav-g')].filter((x) => x.classList.contains('open')).map((x) => x.getAttribute('data-group')), h: document.querySelector('#rail .nav-g[data-group="quality"] .nav-sub').getBoundingClientRect().height }));
        ok(q2.menus.join() === 'quality' && q2.h > 150, L + 'rail: opening Quality folds Rate: one menu at a time', q2);
        await p.click('#rail .nav-g[data-group="quality"] a[data-page="checklist"]'); await p.waitForTimeout(400);
        ok(await p.evaluate(() => location.hash === '#checklist' && document.querySelector('#rail [aria-current="page"]').getAttribute('data-page') === 'checklist'), L + 'rail: a page in a menu opens, and is marked as the current page');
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

  /* Usage counts and feedback: the hub posts its JSON envelope, URL-encoded, under the form's one field. Here every
     request to Google is answered by the test itself (see `guard` at the top): nothing reaches the real form. */
  {
    const field = (body) => new URLSearchParams(body).get('entry.1946183020');
    const envs = (list) => list.map((x) => { try { return JSON.parse(field(x.body)); } catch (e) { return { bad: x.body }; } });
    const events = (list) => envs(list).flatMap((e) => e.events || [e]);
    const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } });
    const pt = await ctx.newPage();
    pt.on('pageerror', (e) => errs.push('track: ' + e.message));
    const from = posted.length;
    await pt.goto('file://' + path.resolve(__dirname, '../dist/index.html') + '#rubric'); await pt.waitForTimeout(500);
    await pt.click('#rail .nav-g[data-group="quality"] .nav-gh'); await pt.waitForTimeout(200);
    await pt.evaluate(() => { location.hash = 'troubleshooting'; }); await pt.waitForTimeout(300);
    await pt.fill('#faq-q', 'Gemini LINK from jane@example.org'); await pt.waitForTimeout(1900);
    await pt.locator('#faq-list li').first().click(); await pt.waitForTimeout(200);
    await pt.evaluate(() => { location.hash = 'reset'; }); await pt.waitForTimeout(300);
    await pt.click('.helpful [data-hf="helpful"]'); await pt.waitForTimeout(300);
    const hfDone = await pt.evaluate(() => ({ q: document.querySelector('.helpful .hf-q').textContent, more: !document.querySelector('.helpful .hf-more').hidden }));
    await pt.evaluate(() => { location.hash = 'feedback'; }); await pt.waitForTimeout(300);
    await pt.click('[data-rate="4"]'); await pt.fill('#fb-text', 'More examples please, mail me at sam@example.com'); await pt.click('[data-fb-send]'); await pt.waitForTimeout(600);
    await pt.evaluate(() => BH.track.flush()); await pt.waitForTimeout(500);
    const got = posted.slice(from), ev = events(got);
    const types = ev.map((e) => e.t);
    const search = ev.find((e) => e.t === 'qsh_search') || {}, fb = ev.find((e) => e.t === 'feedback' && e.source === 'form') || {}, hf = ev.find((e) => e.t === 'feedback' && e.source === 'page') || {};
    const page = ev.find((e) => e.t === 'page' && e.page === 'reset') || {};
    const ui = await pt.evaluate(() => ({ sent: !document.querySelector('.fb-sent').hidden, draft: sessionStorage.getItem('bh-fb-draft'), status: document.querySelector('#fb-status').hidden }));
    ok(got.length >= 3 && got.every((x) => x.method === 'POST' && x.url === FORM_URL && /^application\/x-www-form-urlencoded/.test(x.headers['content-type'] || '') && !x.headers.cookie && !x.headers.referer),
      'feedback and usage: URL-encoded POSTs to the form\'s formResponse address, without cookies or referrer', got.map((x) => [x.method, x.url.slice(-30), x.headers['content-type']]));
    ok(envs(got).every((e) => e.hub === 'beekeeper' && e.v === 'web' && Array.isArray(e.events) && Object.keys(e).join() === 'hub,v,events') && got.every((x) => [...new URLSearchParams(x.body).keys()].join() === 'entry.1946183020'),
      'feedback and usage: one field, holding the envelope {hub, v, events}');
    ok(['page', 'section', 'qsh_search', 'qsh_answer', 'feedback'].every((t) => types.includes(t)) && page.section === 'troubleshooting' && search.q === 'gemini link from [email]' && search.n > 0 && search.via === 'page',
      'usage counts: pages, menus, Quick-Self Help searches (cleaned: "[email]") and answers are sent', { types, search, page });
    ok(fb.rating === '4' && fb.text === 'More examples please, mail me at [email]' && fb.page === 'reset' && hf.rating === 'helpful' && hf.page === 'reset' && ui.sent && ui.draft === null && ui.status && hfDone.q === 'Glad it helped.' && hfDone.more,
      'Send feedback (rating, words cleaned) and "Was this page helpful?" go in the hub; the page says "sent" and forgets the draft', { fb, hf, ui, hfDone });
    const keys = new Set(ev.flatMap((e) => Object.keys(e)));
    ok([...keys].every((k) => ['t', 'd', 'section', 'page', 'part', 'via', 'answer', 'top', 'n', 'q', 'source', 'kind', 'rating', 'text'].includes(k)) && !JSON.stringify(ev).match(/@|jane|sam@|localStorage|Mozilla/),
      'usage and feedback: only known, anonymous fields: nothing that could identify a CB', [...keys]);
    /* Each Send feedback is its own request, holding only the feedback. */
    const fbReq = envs(got).filter((e) => (e.events || []).some((x) => x.t === 'feedback'));
    ok(fbReq.length === 2 && fbReq.every((e) => e.events.length === 1), 'feedback goes at once, in its own request', fbReq.map((e) => e.events.length));

    /* Offline: nothing is tried, the words stay (in the box and in this tab), and it goes once the connection is back. */
    await pt.click('[data-fb-again]'); await pt.waitForTimeout(200);
    await ctx.setOffline(true);
    const before = posted.length;
    await pt.fill('#fb-text', 'Offline words, please keep them'); await pt.click('[data-fb-send]'); await pt.waitForTimeout(400);
    const off1 = await pt.evaluate(() => ({ status: document.querySelector('#fb-status').textContent, shown: !document.querySelector('#fb-status').hidden, text: document.querySelector('#fb-text').value, sent: !document.querySelector('.fb-sent').hidden, draft: JSON.parse(sessionStorage.getItem('bh-fb-draft') || '{}').text }));
    ok(off1.shown && /offline/i.test(off1.status) && /nothing was sent/.test(off1.status) && off1.text === 'Offline words, please keep them' && !off1.sent && off1.draft === off1.text && posted.length === before,
      'Send feedback offline: says nothing was sent, keeps the words, tries nothing', off1);
    /* leave the page and come back: the words are still there */
    await pt.evaluate(() => { location.hash = 'rubric'; }); await pt.waitForTimeout(250);
    await pt.evaluate(() => { location.hash = 'feedback'; }); await pt.waitForTimeout(300);
    const back = await pt.evaluate(() => document.querySelector('#fb-text').value);
    await ctx.setOffline(false);
    await pt.click('[data-fb-send]'); await pt.waitForTimeout(600);
    const on1 = await pt.evaluate(() => ({ sent: !document.querySelector('.fb-sent').hidden, draft: sessionStorage.getItem('bh-fb-draft') }));
    const resent = events(posted.slice(before)).filter((e) => e.t === 'feedback');
    ok(back === 'Offline words, please keep them' && on1.sent && on1.draft === null && resent.length === 1 && resent[0].text === 'Offline words, please keep them',
      'Send feedback: the words survive leaving the page, and go once, when the connection is back', { back, on1, resent: resent.length });

    /* A request that fails: honest, words kept, no retry behind the CB's back. */
    await pt.click('[data-fb-again]'); await pt.waitForTimeout(200);
    await pt.evaluate(() => BH.track.flush()); await pt.waitForTimeout(200);
    let failed = 0;
    const fail = (r) => { failed++; answered(r.request()); return r.abort('failed'); };
    await ctx.route(FORM_RE, fail);
    await pt.fill('#fb-text', 'This one will fail'); await pt.click('[data-fb-send]'); await pt.waitForTimeout(600);
    const f1 = await pt.evaluate(() => ({ status: document.querySelector('#fb-status').textContent, text: document.querySelector('#fb-text').value, sent: !document.querySelector('.fb-sent').hidden, busy: document.querySelector('[data-fb-send]').disabled }));
    ok(/couldn’t be sent/.test(f1.status) && f1.text === 'This one will fail' && !f1.sent && !f1.busy && failed === 1,
      'Send feedback that fails: says it couldn\'t be sent, keeps the words, one try only', { f1, failed });
    await ctx.unroute(FORM_RE, fail);
    /* The helpful line also says when a vote didn't go */
    await pt.evaluate(() => { location.hash = 'record'; }); await pt.waitForTimeout(300);
    await ctx.setOffline(true);
    await pt.click('.helpful [data-hf="not helpful"]'); await pt.waitForTimeout(300);
    const hfOff = await pt.evaluate(() => ({ note: document.querySelector('.helpful .hf-note').textContent, votes: !document.querySelector('.helpful .hf-b').hidden }));
    await ctx.setOffline(false);
    ok(/offline/.test(hfOff.note) && hfOff.votes, '"Was this page helpful?" offline: says nothing was sent, and the vote can be given again', hfOff);
    await ctx.close();
  }

  /* Browsers that ask not to be tracked: no usage counts, but the feedback a CB writes and sends still goes. */
  {
    const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } });
    await ctx.addInitScript(() => { Object.defineProperty(Navigator.prototype, 'globalPrivacyControl', { get: () => true }); });
    const pg = await ctx.newPage(), from = posted.length;
    await pg.goto('file://' + path.resolve(__dirname, '../dist/index.html') + '#rubric'); await pg.waitForTimeout(400);
    await pg.evaluate(() => { location.hash = 'reset'; }); await pg.waitForTimeout(300);
    await pg.evaluate(() => BH.track.flush()); await pg.waitForTimeout(300);
    const quiet = { on: await pg.evaluate(() => BH.track.on), n: posted.length - from, helpful: await pg.locator('.helpful').count() };
    await pg.evaluate(() => { location.hash = 'feedback'; }); await pg.waitForTimeout(300);
    await pg.fill('#fb-text', 'Explicit feedback with GPC on'); await pg.click('[data-fb-send]'); await pg.waitForTimeout(600);
    const after = posted.slice(from).map((x) => JSON.parse(new URLSearchParams(x.body).get('entry.1946183020')));
    ok(!quiet.on && quiet.n === 0 && quiet.helpful === 1 && after.length === 1 && after[0].events.length === 1 && after[0].events[0].t === 'feedback',
      'Global Privacy Control: no usage counts; the CB\'s own feedback and votes still go', { quiet, after: after.length });
    await ctx.close();
  }

  /* The Claude version: the same in-hub Send feedback. If Claude's sandbox stops the request, the page says so and
     keeps the words; it never claims it was sent. No usage counts and no helpful votes from there. */
  {
    const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } });
    let tried = 0;
    await ctx.route(FORM_RE, (r) => { tried++; answered(r.request()); return r.abort('blockedbyclient'); });
    const pc = await ctx.newPage();
    pc.on('pageerror', (e) => errs.push('claude feedback: ' + e.message));
    await pc.goto('file://' + path.resolve(__dirname, '../dist/claude/index.html') + '#reset'); await pc.waitForTimeout(400);
    const noVotes = await pc.locator('.helpful').count();
    await pc.evaluate(() => BH.track.flush()); await pc.waitForTimeout(200);
    const usage = tried;
    await pc.evaluate(() => { location.hash = 'feedback'; }); await pc.waitForTimeout(300);
    const form = await pc.evaluate(() => ({ send: !!document.querySelector('[data-fb-send]'), copy: !!document.querySelector('[data-fb-copy], #fb-out'), links: document.querySelectorAll('.fb a').length, note: (document.querySelector('.fb-note') || {}).textContent || '' }));
    await pc.click('[data-rate="5"]'); await pc.fill('#fb-text', 'Sent from the Claude version'); await pc.click('[data-fb-send]'); await pc.waitForTimeout(600);
    const res = await pc.evaluate(() => ({ status: document.querySelector('#fb-status').textContent, text: document.querySelector('#fb-text').value, sent: !document.querySelector('.fb-sent').hidden }));
    ok(form.send && !form.copy && form.links === 0 && /Inside Claude/.test(form.note) && noVotes === 0 && usage === 0,
      'Claude version: the same in-hub Send feedback (no copy-and-post, no link), no helpful votes, no usage counts', { form, noVotes, usage });
    ok(tried === 1 && /runs inside Claude/.test(res.status) && /was not sent/.test(res.status) && res.text === 'Sent from the Claude version' && !res.sent,
      'Claude version: when its sandbox blocks sending, the page says so plainly and keeps the words', { tried, res });
    await ctx.close();
  }

  const missed = [...seenReq].filter((q) => !caughtReq.has(q)).map((q) => q.url().slice(0, 60) + ' ' + (q.postData() || '').slice(0, 60));
  ok(caught > 0 && seen === caught && !missed.length, 'no request to Google left this machine: the tests answered every one', { seen, caught, missed });

  console.log('\nERRORS:', errs.length ? [...new Set(errs)].join('\n') : 'none');
  console.log(fails ? `\n${fails} FAILED` : '\nALL PASSED');
  process.exitCode = fails || errs.length ? 1 : 0;
  await b.close();
})();
