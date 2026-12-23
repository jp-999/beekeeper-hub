// Content and link checks: npm test
// Builds the hub, then checks that every page, section link, anchor, picture and video it uses exists.
import { test } from 'node:test';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const { data, warnings, claudeMissing, MEDIA_BASE, MOVED, PAGE_IDS } = await import('../scripts/build.mjs');

/* Every page, and the Start menu's "Outlier platform", which opens Onboarding. */
const PAGES = [...PAGE_IDS, 'platform'];
const ids = (html) => new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
const G = (n) => data.guidelines.filter((g) => g.n === n)[0];

/* Does "#route" lead somewhere, and does its section exist? */
function resolves(route, anchor) {
  const sl = /^([\w-]+)\/(.+)$/.exec(route);
  if (sl && !anchor) [route, anchor] = [sl[1], sl[2]];
  const g = /^g(\d{1,2})(?:-(.+))?$/.exec(route);
  if (g) {
    const sec = G(+g[1]);
    if (!sec) return `no guidelines section ${g[1]}`;
    const a = g[2] || anchor;
    if (a && !ids(sec.html).has(a)) return `no "${a}" in section ${g[1]}`;
    return null;
  }
  if (PAGES.indexOf(route) < 0) return `no page "${route}"`;
  if (anchor) {
    const html = { 'common-errors': data.md.commonErrors, help: data.md.help }[route];
    /* Get help draws its QM list, office hours and threads itself. */
    if (html && !ids(html).has(anchor) && !(route === 'help' && /^(qms|office-hours|threads)$/.test(anchor))) return `no "${anchor}" on ${route}`;
    const st = /^step-(\d+)$/.exec(anchor);
    if (st && data.guides[route] && (+st[1] < 1 || +st[1] > data.guides[route].steps.length)) return `no step ${st[1]} in ${route}`;
    if (route === 'start' && !data.start.journey.some((j) => 'j-' + j.id === anchor)) return `no "${anchor}" on start`;
    /* A section a page draws itself (Onboarding, the Troubleshooting fixes) is in the hub's search, with its anchor. */
    const drawn = { onboarding: 1, troubleshooting: 1, accounts: 1, questions: 1, 'link-pdf': 1, reset: 1 };
    if (drawn[route] && !data.search.some((x) => x.r === route && x.a === anchor)) return `no "${anchor}" on ${route}`;
  }
  return null;
}

test('the build has no warnings', () => {
  assert.deepEqual(warnings, []);
});

test('all 14 guideline sections are there, with their sub-sections', () => {
  assert.equal(data.guidelines.length, 14);
  data.guidelines.forEach((g, i) => { assert.equal(g.n, i + 1); assert.ok(g.html.length > 500, `section ${g.n} is short`); });
  assert.ok(G(6).subs.length >= 4 && G(12).subs.length >= 6);
});

test('every guide step has a title and words, and every “full rule” link resolves', () => {
  for (const g of Object.values(data.guides)) {
    assert.ok(g.title && g.summary && g.steps.length, g.id);
    for (const [i, s] of g.steps.entries()) {
      assert.ok(s.title && (s.text || s.list || s.visual), `${g.id} step ${i + 1}`);
      if (s.more) assert.equal(resolves(s.more.route), null, `${g.id} step ${i + 1}: ${s.more.route}`);
      if (s.see) assert.equal(resolves(s.see.route), null, `${g.id} step ${i + 1}: ${s.see.route}`);
      if (s.visual && s.visual.kind === 'image') assert.ok(existsSync(join(ROOT, s.visual.src)), s.visual.src);
      if (s.visual && s.visual.kind === 'video') assert.ok(data.site.videos.some((v) => v.id === s.visual.video), s.visual.video);
    }
    if (g.next) assert.equal(resolves(g.next.route), null, `${g.id} next: ${g.next.route}`);
    if (g.video) assert.ok(data.site.videos.some((v) => v.id === g.video), g.video);
  }
});

test('the Start now journey: every step has words, and its videos and links exist', () => {
  const st = data.start;
  assert.ok(st.journey.length === 4 && st.ready && resolves(st.ready.route) === null && data.onboarding.models.length === 3);
  assert.deepEqual(st.journey.map((j) => j.id), ['webinar', 'phone', 'watch', 'first'], 'the first-task path; the platform and accounts are in Onboarding');
  for (const j of st.journey) {
    assert.ok(j.id && j.icon && j.title && j.text, j.id);
    if (j.video) assert.ok(data.site.videos.some((v) => v.id === j.video), `${j.id}: ${j.video}`);
    for (const l of j.links || []) assert.equal(resolves(l.route), null, `${j.id}: ${l.route}`);
  }
});

test('the decision helpers always reach an answer', () => {
  for (const g of Object.values(data.guides)) {
    if (!g.flow) continue;
    const nodes = g.flow.nodes;
    assert.ok(nodes[g.flow.start], `${g.id}: start node`);
    for (const [id, node] of Object.entries(nodes)) {
      if (node.result) { assert.ok(node.result.value && node.result.text, `${g.id}.${id}`); continue; }
      assert.ok(node.q && node.options.length >= 2, `${g.id}.${id}`);
      for (const o of node.options) assert.ok(nodes[o.to], `${g.id}.${id} → ${o.to}`);
    }
  }
});

test('every link inside the pages leads to a page or section that exists', () => {
  const all = [data.md.commonErrors, data.md.checklist, data.md.help, data.intro, ...data.guidelines.map((g) => g.html), ...data.updates.map((u) => u.html)].join('\n');
  const bad = [];
  for (const m of all.matchAll(/<a href="#([^"]+)"(?: data-anchor="([^"]+)")?/g)) {
    const why = resolves(m[1], m[2]); if (why) bad.push(`#${m[1]}${m[2] ? ' › ' + m[2] : ''}: ${why}`);
  }
  assert.deepEqual([...new Set(bad)], []);
  assert.ok(!/\((?:section|config):/.test(all), 'an unconverted section: or config: link');
});

test('links, videos and contacts are well formed', () => {
  for (const [k, l] of Object.entries(data.site.links)) assert.ok(l.url === null || /^https:\/\//.test(l.url), k);
  for (const v of data.site.videos) {
    assert.ok(v.id && v.title && v.src, v.id);
    assert.ok(v.poster && existsSync(join(ROOT, v.poster)), `${v.id}: its poster ${v.poster}`);
    if (!/^https:\/\//.test(v.src)) assert.ok(existsSync(join(ROOT, v.src)), v.src);
  }
  for (const t of data.site.threads) assert.ok(data.site.links[t.link], t.link);
  for (const q of data.site.qms) assert.ok(q.name && q.hours, q.name);
});

test('the three versions are built: the one file carries its pictures, the Claude folder its pictures and videos', () => {
  const web = readFileSync(join(ROOT, 'dist/index.html'), 'utf8');
  const file = readFileSync(join(ROOT, 'dist/beekeeper-hub.html'), 'utf8');
  const claude = readFileSync(join(ROOT, 'dist/claude/index.html'), 'utf8');
  assert.ok(web.includes('data-variant="web"') && file.includes('data-variant="file"') && claude.includes('data-variant="artifact"'));
  assert.ok(!/"media\/[^"]+\.(?:png|jpe?g|webp)"/.test(file), 'the one-file version uses data: pictures');
  assert.ok(!/"media\/[^"]+\.mp4"/.test(file), 'the one-file version streams videos from the web');
  assert.ok(/<meta name="claude:search"/.test(claude));
  /* Claude artifacts can't load files from other sites: every picture and video is in the folder. */
  assert.ok(!/https?:\/\/[^"\s]+\.(?:mp4|png|webp|jpe?g)/i.test(claude), 'the Claude version loads nothing from other sites');
  const files = JSON.parse(readFileSync(join(ROOT, 'dist/claude/files.json'), 'utf8'));
  const used = [...new Set(claude.match(/media\/[\w./-]+\.(?:png|jpe?g|webp|gif|svg|mp4)/gi) || [])];
  /* Without scripts/media.sh (on GitHub), the long videos' smaller copies are missing: that's allowed. */
  for (const p of used) if (!claudeMissing.includes(p)) assert.ok(files.includes(p) && existsSync(join(ROOT, 'dist/claude', p)), `the Claude folder has ${p}`);
  assert.ok(used.filter((p) => p.endsWith('.mp4')).length >= 11, 'the Claude version carries every video');
});

test('the knowledge file for the CB support sheet: every link opens a real place in the hub', () => {
  const kb = JSON.parse(readFileSync(join(ROOT, 'dist/kb.json'), 'utf8'));
  assert.ok(kb.entries.length >= 150 && kb.links.length >= 5, 'the hub and its key links are in it');
  const html = { 'common-errors': data.md.commonErrors, help: data.md.help };
  const pagesJs = readFileSync(join(ROOT, 'src/pages.js'), 'utf8');
  for (const e of kb.entries) {
    assert.ok(e.title && e.text.length > 10 && !/\*\*/.test(e.text) && !/^\p{Extended_Pictographic}/u.test(e.title), `${e.url} has a clean title and text`);
    assert.ok(e.url.startsWith(kb.hub + '#'), `${e.url} is a hub address`);
    const h = e.url.slice(kb.hub.length + 1), m = /^([\w-]+)\/(.+)$/.exec(h);
    if (!m) { assert.equal(resolves(h), null, `${e.url} opens a page`); continue; }
    if (m[1] === 'troubleshooting' && m[2] !== 'still-stuck') {
      const [issue, part] = m[2].split('/');
      assert.equal(resolves('troubleshooting/' + issue, part), null, `${e.url} opens an issue's page`); continue;
    }
    const [, page, a] = m;
    assert.equal(resolves(page), null, `${e.url}: no page ${page}`);
    const ok = page === 'help' && a === 'qms' ? pagesJs.includes('id="qms"')
      : html[page] ? ids(html[page]).has(a)
      : page === 'start' ? data.start.journey.some((j) => 'j-' + j.id === a)
      : data.guides[page] ? /^step-(\d+)$/.test(a) && +a.slice(5) >= 1 && +a.slice(5) <= data.guides[page].steps.length
      : page === 'qc' ? data.qc.groups.some((g) => g.cards.some((c) => c.id === a))
      : page === 'videos' ? data.site.videos.some((v) => 'v-' + v.id === a)
      : data.search.some((x) => x.r === page && x.a === a);
    assert.ok(ok, `${e.url} opens a real section`);
  }
});

/* The guide stays in content/guides/ask.mjs, ready for when the support form is back. */
const askGuide = (await import('../content/guides/ask.mjs')).default;
const ASK_ON = !(data.site.features && data.site.features.askForm === false);

test('Ask the QM team: the exact form link, the six real screenshots, the form\'s own wording, guidance only', () => {
  const a = askGuide;
  assert.equal(a.formUrl, 'https://docs.google.com/forms/d/e/1FAIpQLSfYu3n2uqVEV6b4ev-2yfLgqFAjzPxu8y4i0NQ-cXuBiV2i9Q/viewform');
  const shots = [...a.steps.map((s) => s.shot), ...a.routes.flatMap((r) => r.parts.map((x) => x.shot))];
  assert.equal(shots.length, 6, 'six screenshots');
  for (const s of shots) {
    assert.ok(existsSync(join(ROOT, s.src)) && existsSync(join(ROOT, 'dist', s.src)), `${s.src} is in the repo and the build`);
    assert.ok(s.alt.length > 60 && s.caption && s.w === 660 && s.h > 300, `${s.src} has alt text, a caption and its size`);
  }
  const qs = [...a.steps, ...a.routes.flatMap((r) => r.parts)].flatMap((x) => x.fields).map((f) => f.q);
  for (const q of ['Outlier Community username (Discourse)', 'Outlier ID', 'Locale', 'Phone', 'Phone model and system version', 'Is it stopping you from working right now?',
    'Screenshots (optional)', 'What is it about?', 'Task ID', 'Where in the task?', 'Which model?', "What's the problem?", 'Where did you look before asking?', 'What kind of problem?', 'Describe the problem'])
    assert.ok(qs.includes(q), `the form's question "${q}"`);
  assert.deepEqual(a.routes.map((r) => r.title), ["A task I'm working on", 'Something else: my account, access, payments or tools'], 'the two routes, as the form words them');
  const all = JSON.stringify(a);
  assert.ok(!/\b(sheet|spreadsheet|triage|claude|priority|admin queue)\b/i.test(all) && !/\bAI\b/.test(all), 'contributor actions and guidance only');
  const askSearch = JSON.stringify(data.search.filter((e) => e.r === 'ask'));
  for (const [where, text] of ASK_ON ? [['the guide', all], ['its search entries', askSearch], ['Get help', data.md.help]] : [['the guide', all]])
    assert.ok(text.includes('Task feedback or a send-back') && !/\bQC feedback\b/.test(text), `${where}: the form's label "Task feedback or a send-back"`);
  assert.ok(!/\bQC\b/.test(all + askSearch), 'the guide never says QC');
  assert.equal(a.routes[1].examples[0].lines.find((l) => l[0] === 'Describe the problem')[1],
    'Since this morning, Gemini (New) is missing from the sidebar in the Gemini app on my iPhone 15. I updated the app, restarted my phone and tried both assigned demo accounts. I still can’t start my task.', 'Route 2 example: the Agent Gemini demo account');
  const shotsField = a.steps.find((s) => s.id === 'ask-report').fields[0], privacy = shotsField.hint + ' ' + shotsField.tip;
  assert.ok((privacy.match(/crop or blur/gi) || []).length === 1 && /names, email addresses, notifications, login details and any other personal data/.test(shotsField.tip) && !/hide names/i.test(privacy), 'one privacy sentence for screenshots');
  if (ASK_ON) assert.ok(data.search.some((e) => e.r === 'ask' && e.t === 'Ask the QM team') && data.search.filter((e) => e.r === 'ask').length >= 6, 'the page and its sections are in search');
  const kb = JSON.parse(readFileSync(join(ROOT, 'dist/kb.json'), 'utf8'));
  assert.ok(!kb.entries.some((e) => /#ask\b/.test(e.url)) && !JSON.stringify(kb).includes(a.formUrl), 'the knowledge file is unchanged');
});

test('the support form switched off (site.json → features.askForm): the guide is out of the hub, and nothing points to the form', () => {
  if (ASK_ON) return;
  assert.equal(data.ask, null, 'no guide in the page');
  assert.ok(!data.search.some((e) => e.r === 'ask'), 'no search entries for it');
  assert.ok(!/\/ask\/|#ask|Ask the QM team|A task I'm working on|Task feedback or a send-back/.test(data.md.help), 'Get help sends CBs to a QM, not to the form');
  const src = JSON.parse(readFileSync(join(ROOT, 'content/faq.json'), 'utf8')).entries;
  const hidden = src.filter((e) => e.needs === 'askForm').map((e) => e.id);
  assert.ok(hidden.length >= 5 && hidden.every((id) => !data.faq.entries.some((e) => e.id === id)), 'the FAQ answers that need the form are left out');
  for (const e of data.faq.entries) {
    assert.ok(!e.links.some((l) => /^#ask\b/.test(l.h)), `${e.id}: no link to the form's guide`);
    assert.ok(!/Ask the QM team(?!\.)|support form|A task I'm working on|Task feedback or a send-back|Something else: my account/.test(e.html), `${e.id}: no step through the form`);
  }
  assert.ok(readFileSync(join(ROOT, 'dist/404.html'), 'utf8').includes('"ask":"help"'), 'the old /ask/ address opens Get help');
});

test('Muse\'s shareable link: step 2 sends the new prompt, its picture is in every build, and the old prompt is gone', () => {
  const M = data.fixes.link.muse, NEW = 'turn this full chat into a shareable page without changing anything';
  assert.equal(M.steps[1].prompt, NEW, 'step 2 sends the "shareable page" prompt (pull request #7)');
  assert.ok(data.fixes.link.flowHtml.includes(`data-copy="${NEW}"`), 'the flow chart has the same prompt with a Copy button');
  for (const f of ['dist/index.html', 'dist/kb.json']) assert.ok(!readFileSync(join(ROOT, f), 'utf8').includes('into a shareable link without changing'), `${f}: no trace of the previous prompt`);
  const pics = [M.shot.src];
  assert.deepEqual(pics, ['media/troubleshooting/muse-publish-step.png'], 'one picture: Muse\'s reply about the publish step');
  for (const p of pics) assert.ok(existsSync(join(ROOT, p)) && existsSync(join(ROOT, 'dist', p)) && existsSync(join(ROOT, 'dist/claude', p)), `${p} is in the repo and the builds`);
  for (const f of ['dist/index.html', 'dist/beekeeper-hub.html', 'dist/claude/index.html', 'dist/kb.json'])
    assert.ok(!readFileSync(join(ROOT, f), 'utf8').includes('pull together the full chat'), `${f}: no trace of the old prompt`);
  assert.ok(readFileSync(join(ROOT, 'dist/kb.json'), 'utf8').includes('turn this full chat into a shareable page without changing anything'), 'the knowledge file has the new prompt');
  for (const f of ['dist/index.html', 'dist/beekeeper-hub.html', 'dist/claude/index.html', 'dist/kb.json'])
    assert.ok(!readFileSync(join(ROOT, f), 'utf8').includes('into a shareable link without changing anything'), `${f}: no trace of the earlier "shareable link" prompt`);
});

/* The FAQ's search, run exactly as the page runs it (src/faq.js), on the real data. */
const faqWin = { BH: { data, esc: (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])), icon: () => '' } };
vm.runInNewContext(readFileSync(join(ROOT, 'src/faq.js'), 'utf8'), { window: faqWin });
const ENG = faqWin.BH.faqEngine, FAQ = faqWin.BH.faq;

test('Play the user: a real chat you play, one rule per level, and the game can be won', () => {
  const g = data.guides.role, kinds = g.steps.map((s) => s.visual.kind);
  assert.deepEqual(kinds, ['ingredients', 'game'], 'one page: what a task gives you, then the game');
  assert.deepEqual(g.steps[0].visual.always.map((x) => x[0]), ['start', 'step', 'goal', 'length'], 'explained in order: what you must do, where it ends, how long');
  const game = g.steps[1].visual, card = game.task;
  /* levels: numbered in order, each starts at a later turn, the first at turn 1; each move is unlocked by a level that exists */
  assert.deepEqual(game.levels.map((l) => l.n), game.levels.map((_, i) => i + 1));
  assert.ok(game.levels[0].from === 0 && game.levels.every((l, i) => l.title && l.rule && (!i || l.from > game.levels[i - 1].from) && l.from < game.rounds.length));
  const levelOf = (r) => game.levels.filter((l) => l.from <= r).pop().n;
  assert.ok(game.levels.find((l) => l.show === 'steps').n <= levelOf(game.rounds.findIndex((r) => r.block)), 'the next steps are revealed before the first one is inserted');
  assert.ok(card.turn1 && card.goal && card.artifact && card.steps.length === 3 && card.steps.every((s) => /^The user may /.test(s.as) && s.say && !/user/i.test(s.say)), 'steps are written about the user, and said as the user');
  assert.deepEqual(game.blocks.map((b) => b.say), card.steps.map((s) => s.say), 'the blocks are the card’s steps, in your words');
  const right = (r) => r.ways.filter((w) => w.ok);
  assert.deepEqual(right(game.rounds[0])[0].say, [card.turn1], 'Turn 1 is sent exactly as the card gives it');
  /* every turn is a real choice of messages: one right, each other with the reason it is wrong */
  for (const r of game.rounds) {
    assert.ok(r.name && r.why && (r.model || r.empty), `turn ${r.turn}: a model reply, and the reason shown after you send`);
    assert.ok(r.ways.length === 3 && right(r).length === 1 && r.ways.every((w) => w.say[0] && (w.ok || w.no)), `turn ${r.turn}: three messages, one right, the others say why not`);
    if (r.block) assert.equal(right(r)[0].say.length, 2, `turn ${r.turn}: a step is said as an answer, then the step`);
  }
  assert.ok(game.rounds.slice(1).every((r) => r.model.length > 40), 'the model replies read like real replies, not one-liners');
  assert.ok(game.rounds.some((r) => r.ways.some((w) => /^The user may /.test(w.say[0]) && w.kind === 'hard')), 'pasting the task wording is one of the wrong messages');
  assert.deepEqual(game.rounds.filter((r) => r.block).map((r) => r.block), game.blocks.map((b) => b.id), 'every step is inserted once, in order');
  assert.deepEqual(game.rounds.map((r) => r.turn), game.rounds.map((_, i) => i + 1));
  /* the last step is not the goal: the document is asked for in a turn of its own, after every step */
  const ask = game.rounds.findIndex((r) => r.name === 'Ask for the goal'), lastStep = game.rounds.map((r) => !!r.block).lastIndexOf(true);
  assert.ok(ask === lastStep + 1 && !game.rounds[ask].block && !/document|plan/i.test(card.steps.map((x) => x.as + x.say).join(' ')), 'no next step repeats the goal');
  /* the drift breaks two things, and the right push back names both */
  const drift = game.rounds.find((r) => r.name === 'Push back'), back = drift.ways.find((w) => w.ok).say.join(' ');
  assert.ok(/\$9\d\d/.test(drift.model) && /far/.test(back) && /\$600/.test(back) && drift.ways.some((w) => !w.ok && /budget/.test(w.no)), 'the push back answers the distance and the budget');
  for (const m of ['Push back', 'Reinforce', 'Close']) assert.ok(game.rounds.filter((r) => r.name === m).length === 1 && game.levels.some((l) => l.unlock === m), m);
  assert.ok(String(game.rounds.length) === card.turns && game.end.done.length === 4);
});

test('Quick-Self Help: first in Troubleshooting, and every example under the box finds an answer', () => {
  assert.ok(Array.isArray(data.faq.examples) && data.faq.examples.length >= 3, 'content/faq.json has examples for the "Try one" row');
  for (const x of data.faq.examples) {
    const r = FAQ.search(x);
    assert.ok((r.mode === 'all' || r.mode === 'closest') && r.items.length > 0, `the example "${x}" finds an answer`);
  }
  const pages = readFileSync(join(ROOT, 'src/pages.js'), 'utf8');
  assert.ok(/id: 'troubleshooting', label: 'Troubleshooting', icon: 'tool', pages: \['troubleshooting', /.test(pages), 'Quick-Self Help is the first page of the Troubleshooting menu');
  assert.ok(readFileSync(join(ROOT, 'src/main.js'), 'utf8').includes("/^faq(?:\\/(.+))?$/"), 'the team\'s #faq address (and #faq/faq-…) opens it');
});

test('the FAQ search: capitals, typos, filler words, plurals, word order and synonyms; it narrows as you type', () => {
  const docs = [
    { id: 'g', t: 'Where do I find the Agent Gemini share link?' }, { id: 'm', t: 'How do I get a shareable link from Muse?' },
    { id: 'p', t: 'My PDF is cut off. What do I do?' }, { id: 'r', t: 'When do I start the screen recording?' },
    { id: 'd', t: 'Where is the Dot tab in ChatGPT?' }, { id: 's', t: 'Gemini (New) is missing from the sidebar' },
    { id: 'x', t: 'How do I rank the models side by side?' }
  ];
  const ix = ENG.makeIndex(docs, (d, bag) => { bag(d.t, 3); return ENG.fold(d.t); });
  const run = (q) => ENG.find(ix, q);
  const ids = (q) => run(q).items.map((d) => d.id).sort().join(',');
  const top = (q) => (run(q).items[0] || {}).id;
  assert.equal(ids('Gemini'), 'g,s', 'only the Gemini questions');
  assert.equal(ids('gemini link'), 'g', 'a second word narrows the list');
  assert.equal(ids('GEMINI LINK'), 'g', 'capitals don’t matter');
  assert.equal(ids('link gemini'), 'g', 'word order doesn’t matter');
  assert.equal(top('Where can I find the Gemini share link please?'), 'g', 'a whole question finds it');
  assert.equal(ids('gemni lnk'), 'g', 'typos are forgiven');
  assert.equal(run('gemni lnk').fixes.map((f) => f[1]).join(' '), 'gemini link', 'and the search says what it used');
  assert.equal(ids('gem'), 'g,s', 'a word being typed already matches');
  assert.ok(ids('links').includes('g') && ids('links').includes('m'), 'plurals');
  assert.ok(ids('recorded').includes('r'), 'other forms of a word');
  assert.ok(ids('video').includes('r') && ids('url').includes('g'), 'synonyms from the data file');
  assert.equal(ids('pdf cutoff'), 'p', 'words written together or apart');
  assert.equal(ids('sxs'), 'x', 'a phrase and its short form');
  assert.equal(ids('dots tab'), 'd');
  assert.equal(run('xyzzy quux').mode, 'none', 'nothing found is said so');
  assert.equal(run('how do I').mode, 'empty', 'filler words alone are not a search');
  assert.ok(ENG.mark('Where is the Agent Gemini link?', run('gemni link').means).includes('<mark>Gemini</mark>'), 'matched words are highlighted, typos included');
});

test('the FAQ finds the right answer first for what CBs type, typos and all', () => {
  const top = (q) => (FAQ.search(q).items[0] || {}).id;
  for (const [q, id] of [
    ['gemini link', 'e-gemini-link'], ['Where can I find the Gemini agent link?', 'e-gemini-link'], ['gemni lnk', 'e-gemini-link'], ['GEMINI LINK', 'e-gemini-link'],
    ['muse link', 'e-muse-link-how'], ['how do i get the muse share link', 'e-muse-link-how'], ['how do i make the pdf', 'e-pdf-prompt'],
    ['how to reset agent gemini', 's-reset-agent-gemini'], ['can i retype turn 1', 'c-turn1-retype-dictate'], ['file naming', 'e-files-naming'],
    ['detail of issues format', 'r-detail-format'], ['sent back again', 'k-sent-back-same-problem'], ['who do i ask', 's-where-to-ask'],
    ['my video is too big to upload', 'e-upload-too-big'], ['how do i split my recording', 'e-upload-too-big'], ['compress video', 'e-upload-too-big'], ['recording too large', 'e-upload-too-big'], ['file over 1gb', 'e-upload-too-big'],
    ['split recording', 'e-record-split-upload'], ['my phone split the recording', 'e-record-split-upload']
  ]) assert.equal(top(q), id, `"${q}" finds ${id} first`);
  const gem = FAQ.search('Gemini').items;
  /* "Model A" is Agent Gemini: the data file's synonyms say so. */
  assert.ok(gem.length > 10 && gem.every((e) => /gemini|\bmodel[ _]a\b/i.test([e.q, ...e.ph, ...e.tags].join(' '))), 'typing "Gemini" shows only Gemini questions');
  const link = FAQ.search('Gemini link').items;
  assert.ok(link.length < gem.length && link.every((e) => gem.includes(e)), '"Gemini link" narrows the Gemini questions');
  assert.equal(FAQ.search('xyzzy quux').mode, 'none', 'no results is said so');
});

test('the FAQ data: every entry complete and linked, every Common error answered, contributor guidance only', () => {
  const F = data.faq;
  assert.ok(F.entries.length >= 350, `a large FAQ: ${F.entries.length} entries`);
  for (let n = 1; n <= 12; n++) assert.ok(F.entries.filter((e) => e.error === n).length >= 2, `Common error ${n} has at least two answers`);
  for (const t of F.topics) assert.ok(F.entries.filter((e) => e.topic === t.id).length >= 8, `topic ${t.id} has answers`);
  const topics = new Set(F.topics.map((t) => t.id));
  for (const e of F.entries) {
    assert.ok(topics.has(e.topic) && /\?$/.test(e.q) && e.ph.length >= 3 && e.tags.length >= 2 && e.html.length > 20 && e.links.length, `${e.id} is complete`);
    /* A place is real if the router finds it, or the hub's own search lists it (sections a page draws itself, such as Get help's QM list). */
    for (const l of e.links) { const m = /^#([\w-]+?)(?:\/(.+))?$/.exec(l.h); assert.ok(m && l.l && (!resolves(m[1], m[2]) || data.search.some((x) => x.r === m[1] && x.a === m[2])), `${e.id}: ${l.h} opens a real place`); }
    assert.ok(!/\b(spreadsheet|triage|claude|admin queue)\b/i.test(e.q + ' ' + e.html), `${e.id}: contributor guidance only`);
  }
  for (const id of F.popular) assert.ok(F.entries.some((e) => e.id === id), `popular: ${id}`);
  const kb = readFileSync(join(ROOT, 'dist/kb.json'), 'utf8');
  assert.ok(!kb.includes('faq-'), 'the knowledge file is unchanged');
});

test('the old hub\'s addresses still lead to the same page', () => {
  const html = readFileSync(join(ROOT, 'dist/404.html'), 'utf8');
  const pages = JSON.parse(/var pages = (\{[^;]*\});/.exec(html)[1]);
  assert.ok(Object.keys(pages).length >= 13, 'every old page has a new home');
  for (const [p, r] of Object.entries(pages)) assert.equal(resolves(r), null, `/${p}/ leads to ${r}`);
  assert.equal(pages.troubleshooting, 'troubleshooting'); assert.equal(pages.contact, 'help');
  assert.equal(pages.platform, 'onboarding'); assert.equal(pages.onboarding, 'onboarding');
});

test('addresses that moved in the reorganisation open their new place', () => {
  assert.ok(Object.keys(MOVED).length >= 15);
  for (const [from, to] of Object.entries(MOVED)) assert.equal(resolves(to), null, `#${from} opens #${to}`);
  for (const old of ['troubleshooting/resetting-an-agent', 'troubleshooting/sharing-your-chats-as-a-pdf', 'troubleshooting/muse-get-a-shareable-link', 'troubleshooting/agent-gemini-and-dots-no-share-option',
    'troubleshooting/can-39-t-see-or-open-agent-gemini', 'troubleshooting/still-stuck', 'platform/the-outlier-dashboard', 'platform/the-outlier-community-oc', 'platform/the-beekeeper-hub', 'start/j-models', 'start/j-tools', 'help/which-one'])
    assert.ok(MOVED[old], `the old knowledge-file address #${old} still opens a page`);
  assert.equal(data.moved, MOVED, 'the page gets the same list');
});

test('Onboarding: the doc\'s sections, in its order and with its names; every link opens a real place', () => {
  const O = data.onboarding;
  const doc = ['Outlier Dashboard', 'Outlier Community (OC)', 'War Room (WR)', 'Account Setup and Subscriptions', 'Common Issues or Questions (Q&A)', 'Before Starting Your First Task'];
  assert.deepEqual(O.pages.map((p) => p.title.toLowerCase()), doc.map((t) => t.toLowerCase()), 'six pages, the doc\'s own names and order ("Beekeeper Hub" is the overview\'s hub map)');
  assert.equal(O.hub.items.length, 7, 'what the hub includes, from the doc');
  const links = [];
  for (const pg of O.pages) {
    assert.ok(pg.summary && pg.blocks.length && pg.short, pg.id);
    for (const b of pg.blocks) {
      if (b.link && b.link.route) links.push(b.link);
      for (const x of b.items || []) { if (x.link && x.link.route) links.push(x.link); for (const l of x.links || []) links.push(l); }
      for (const x of b.items || []) if (x.src) assert.ok(existsSync(join(ROOT, x.src)), x.src);
      if (b.cta) links.push(b.cta);
    }
  }
  for (const x of O.hub.items) links.push({ route: x.route });
  for (const l of links) assert.equal(resolves(l.route, l.anchor), null, `${l.route}${l.anchor ? '/' + l.anchor : ''}`);
  const qa = O.pages.find((p) => p.id === 'questions').blocks[0].items;
  assert.ok(qa.some((x) => /two weeks after you start your first task/i.test(x.a)), 'reimbursement, as the doc words it');
  assert.ok(qa.find((x) => x.id === 'pausing').clocks.length === 4 && qa.find((x) => x.id === 'blocker').steps.length === 3, 'pausing and blockers, from the doc');
});

test('the new link rules: Agent Gemini "No share option in Gemini (New)", Muse always, Dots N/A', () => {
  const GEM = 'No share option in Gemini (New)';
  const L = data.fixes.link.models;
  assert.deepEqual(L.map((m) => [m.id, m.value]), [['gemini', GEM], ['muse', 'muse.ai/s/your-conversation…'], ['dots', 'N/A']]);
  const sim = JSON.stringify(data.sim), guides = JSON.stringify([data.guides.role, data.guides.record]), g2 = data.guidelines[1].html;
  for (const [where, t] of [['the task, step by step', sim], ['Full guidelines 2', g2], ['the FAQ', data.faq.entries.find((e) => e.id === 'e-gemini-link').html], ['the checklist', data.md.checklist]])
    assert.ok(t.includes(GEM), `${where} has the new wording`);
  assert.ok(!/Agent Gemini[^.]{0,40}N\/A|N\/A for Agent Gemini|Agent Gemini and Dots[^.]{0,30}N\/A/.test(sim + guides + data.md.checklist + data.md.commonErrors), 'no page says N/A for Agent Gemini');
  const everything = JSON.stringify({ ...data, updates: [] });
  assert.ok(!everything.includes('No share option in Muse'), 'Muse\'s link is always provided: no fallback wording');
});

test('the artifacts note is on the task pages, in Troubleshooting and in Quick-Self Help, word for word', () => {
  const NOTE = 'Some tasks come with required artifacts. If they are seeded in the task, you must use the seeded ones. If they are not seeded, you need to create them: you can make them yourself, with the help of AI, or search for them online. In every case, pay close attention to any PII.';
  assert.equal(data.fixes.artifacts, NOTE);
  for (const tr of Object.values(data.sim.tracks)) assert.deepEqual(tr.steps.filter((s) => s.artifacts).map((s) => s.name), ['Scenario Details', 'Attachments'], 'the task, step by step');
  assert.equal(data.guides.role.steps[0].callout.text, NOTE, 'Play the user: what the task gives you');
  assert.ok(data.faq.entries.some((e) => e.id === 'a-required-artifacts-seeded' && e.html.includes('If they are seeded in the task, you must use the seeded ones')), 'Quick-Self Help');
  assert.ok(data.search.some((x) => x.r === 'troubleshooting' && x.a === 'artifacts'), 'Troubleshooting');
});

test('the Video splitter: in the Task menu, the search, the recording guide, both walkthroughs and Quick-Self Help', () => {
  assert.ok(PAGE_IDS.includes('splitter') && data.search.some((x) => x.r === 'splitter'));
  assert.equal(data.guides.record.steps.filter((s) => s.see && s.see.route === 'splitter').length, 1);
  for (const [k, tr] of Object.entries(data.sim.tracks)) assert.match(JSON.stringify(tr), /href=\\"#splitter\\"/, k);
  const e = data.faq.entries.find((x) => x.id === 'e-upload-too-big');
  assert.equal(e.links[0].h, '#splitter');
  /* It works on the CB's own device: no library, no address, nothing sent. A worker runs the engine's own text. */
  for (const f of ['src/mp4.js', 'src/splitter.js']) assert.doesNotMatch(readFileSync(join(ROOT, f), 'utf8'), /https?:\/\/(?!www\.w3\.org)|\bfetch\(|XMLHttpRequest|sendBeacon|WebSocket|\bimport\b/, f);
});

test('the New window on Home (site.json → announce) says something short, leads to a real page and has a last day', () => {
  const n = data.site.announce;
  if (!n) return; /* nothing new to say: no window */
  for (const k of ['id', 'until', 'route', 'title', 'text', 'button', 'where']) assert.ok(typeof n[k] === 'string' && n[k].trim(), 'announce needs ' + k);
  assert.match(n.id, /^[a-z0-9-]+$/);
  assert.ok(/^\d{4}-\d\d-\d\d$/.test(n.until) && new Date(n.until + 'T00:00:00Z').toISOString().startsWith(n.until), 'until is a real date: ' + n.until);
  assert.equal(resolves(n.route), null);
  assert.ok(n.title.length <= 48 && n.text.length <= 170 && n.button.length <= 20 && n.where.length <= 70, 'it is a glance, not a page');
});

test('no em dashes anywhere in the hub\'s text', () => {
  const t = JSON.stringify(data);
  const at = t.indexOf('—');
  assert.equal(at, -1, at < 0 ? '' : t.slice(Math.max(0, at - 80), at + 40));
  for (const f of ['src/core.js', 'src/art.js', 'src/components.js', 'src/faq.js', 'src/pages.js', 'src/sections.js', 'src/mp4.js', 'src/splitter.js', 'src/news.js', 'src/main.js', 'src/index.html'])
    for (const line of readFileSync(join(ROOT, f), 'utf8').split('\n')) if (line.includes('—') && !/^\s*(\/\*|\/\/|\*)/.test(line)) assert.fail(`${f}: ${line.trim().slice(0, 100)}`);
});

test('the one file streams each video from the live hub, from a file the website publishes', () => {
  const file = readFileSync(join(ROOT, 'dist/beekeeper-hub.html'), 'utf8');
  const streamed = [...new Set([...file.matchAll(/https?:\/\/[^"\\\s)]+?\.mp4/gi)].map((m) => m[0]))].filter((u) => u.startsWith(MEDIA_BASE));
  const site = JSON.parse(readFileSync(join(ROOT, 'content/site.json'), 'utf8'));
  const own = site.videos.filter((v) => !v.file && !/^https?:/.test(v.src));
  assert.ok(own.length >= 7, 'the hub has its own videos');
  for (const v of own) assert.ok(streamed.includes(MEDIA_BASE + v.src), `${v.id} streams from the live hub`);
  for (const u of streamed) {
    const path = u.slice(MEDIA_BASE.length);
    assert.ok(!/^https?:/.test(path), `${u} has the hub's address once`);
    assert.ok(existsSync(join(ROOT, 'dist', decodeURIComponent(path))), `the website publishes ${path}`);
  }
});

test('pieces merged from the team\'s pull request use the hub\'s honey palette, and leave the shared look alone', () => {
  const css = readFileSync(join(ROOT, 'src/styles.css'), 'utf8');
  /* Play the user's race, two-step and game: amber and the hub's blue, no blue or violet of their own. */
  for (const c of ['#7AA7FF', '#B79CFF', '#6D28D9', '#1D4ED8', '#0A1530', '#1A0F38', '--qa']) assert.ok(!css.includes(c), 'a colour from outside the palette: ' + c);
  assert.match(css, /\.step \{ --ta: var\(--k-num\); --tb: var\(--k-tag\);/);
  assert.match(css, /\.ri-f \{ fill: var\(--amber-500\); \}/, 'the race\'s flags are amber, like the step numbers');
  assert.match(css, /\.cq-n \{[^}]*color: var\(--k-num\)/, 'Common questions: amber numbers');
  /* Every other guide keeps its Back and Next as they were on phones: those rules only touch the picture-led stepper. */
  assert.ok(!/^\s*\.nav-steps \{ flex-wrap: wrap; \}/m.test(css) && !/^\s*\.nav-steps \.btn\.pri \{ min-width: 120px; \}/m.test(css));
  assert.ok(!/^\.stepper \{ overflow-x: clip/m.test(css), 'the steps\' slide-in is not trimmed');
  /* The phone bar has four places: Home, Onboarding, Quick help, Menu. */
  assert.match(css, /\.tabs \{ grid-template-columns: repeat\(4, minmax\(0, 1fr\)\); \}/);
});

test('the task guide shows the team\'s Link & PDF flow chart: all three agents, and a two-agent chart for the UK track', () => {
  const L = data.fixes.link, lanes = (h) => (h.match(/class="fc-lane /g) || []).length;
  assert.equal(lanes(L.flowHtml), 3);
  assert.equal(lanes(L.flowHtml2), 2);
  assert.ok(!/Dots/.test(L.flowHtml2) && /Agent Gemini/.test(L.flowHtml2) && /Muse/.test(L.flowHtml2));
  assert.ok(/No share option in Gemini \(New\)/.test(L.flowHtml2) && /Create the PDF/.test(L.flowHtml2));
  /* Both tracks have the run step it hangs on: the one with each model's videos. */
  for (const t of Object.values(data.sim.tracks)) assert.equal(t.steps.filter((s) => s.models).length, 1);
});

test('feedback and usage counts go one way, in every build: the Google Form\'s public responder config, sent from the hub\'s own form', () => {
  const a = data.site.analytics;
  assert.deepEqual(Object.keys(a).sort(), ['about', 'field', 'form']);
  assert.match(a.form, /^https:\/\/docs\.google\.com\/forms\/d\/e\/[\w-]{20,}\/formResponse$/);
  assert.equal(a.field, 'entry.1946183020');
  for (const f of ['index.html', 'beekeeper-hub.html', 'claude/index.html']) {
    const html = readFileSync(join(ROOT, 'dist', f), 'utf8');
    assert.ok(html.includes(JSON.stringify(a.form)) && html.includes('"field":"entry.1946183020"'), f + ': the form config');
    /* one transport: no beacon, no web-app endpoint; Send feedback has no copy-and-post step and no link to a form */
    assert.ok(!/sendBeacon|"endpoint"|data-fb-copy|Post it in the Beekeeper channel|can’t send messages by itself|BH\.link\('feedbackForm'\)/.test(html), f);
    assert.ok(html.includes('data-fb-send') && html.includes('Your feedback was sent.'), f + ': the in-hub form');
  }
});

test('no spreadsheet ID, Apps Script or other private address anywhere in the repo\'s sources and docs', () => {
  const files = [];
  const walk = (d) => { for (const e of readdirSync(join(ROOT, d), { withFileTypes: true })) { const p = d + '/' + e.name; if (e.isDirectory()) walk(p); else if (/\.(js|mjs|cjs|gs|json|md|html|css)$/.test(e.name)) files.push(p); } };
  ['content', 'src', 'support', 'docs', 'scripts', 'tests'].forEach(walk);
  files.push('README.md');
  for (const f of files) {
    const t = readFileSync(join(ROOT, f), 'utf8');
    assert.ok(!/docs\.google\.com\/spreadsheets\/d\/[\w-]{20,}|script\.google(?:usercontent)?\.com\/macros\/s\/[\w-]{20,}/.test(t), f);
  }
});
