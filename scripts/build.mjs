// Builds the Beekeeper Hub into one HTML page, in three versions:
//   dist/index.html                 the website (GitHub Pages): media files beside it in dist/media
//   dist/beekeeper-hub.html         one file to send around: pictures inside it, videos play from the web
//   dist/claude/                    the Claude artifact: index.html plus its own media files, videos included
//                                   (artifacts can't play videos from other sites). Run scripts/media.sh first
//                                   to make the smaller video copies it carries.
// Content lives in content/: site.json (links, QMs, videos), guides/*.mjs (the start journey and the
// step-by-step guides), source/*.md (pages and the full guidelines), task-simulation.json, qc-guide.json.
import { readFileSync, writeFileSync, mkdirSync, existsSync, copyFileSync, statSync, rmSync, cpSync } from 'node:fs';
import { dirname, join, extname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { Marked } from 'marked';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(ROOT, p), 'utf8');
/* Where the media/ videos are also published, for the one-file version. */
/* Where the one-file version streams the hub's own videos from: the live hub. */
const MEDIA_BASE = 'https://jp-999.github.io/beekeeper-hub/';
const warnings = [];

/* ---------- content ---------- */
const site = JSON.parse(read('content/site.json'));
const sim = JSON.parse(read('content/task-simulation.json'));
const qc = JSON.parse(read('content/qc-guide.json'));
const GUIDE_IDS = ['role', 'record', 'satisfaction', 'rubric', 'country-fit', 'ranking', 'hive-tool'];
const load = async (id) => (await import(pathToFileURL(join(ROOT, 'content/guides', id + '.mjs')).href)).default;
const guides = {};
for (const id of GUIDE_IDS) guides[id] = await load(id);
const start = await load('start');
const ask = await load('ask');
/* The support form (Ask the QM team) can be switched off in site.json → features.askForm: the guide, its menu entry,
   its buttons, its search entries and the FAQ answers that need it are then left out, and its address opens Get help. */
const ASK_ON = !(site.features && site.features.askForm === false);

/* Old hub addresses, as used in the Markdown, and the page each one is now. */
const PATHS = {
  '/': 'home', '/start/': 'start', '/onboarding/': 'videos', '/updates/': 'updates', '/guidelines/': 'guidelines',
  '/taxonomy/': 'tags', '/task-simulation/': 'task', '/examples/': 'examples', '/easy-fixes/': 'g13',
  '/common-errors/': 'common-errors', '/qc-guide/': 'qc', '/checklist/': 'checklist', '/troubleshooting/': 'troubleshooting', '/contact/': 'help', '/ask/': ASK_ON ? 'ask' : 'help',
  '/platform/': 'platform', '/role/': 'role'
};

export const slug = (s) => String(s).toLowerCase()
  .replace(/<[^>]+>/g, '').replace(/&[a-z]+;/g, ' ')
  .replace(/[‘’'’]/g, '').replace(/[^\p{L}\p{N}\s-]/gu, ' ')
  .trim().replace(/[\s-]+/g, '-').replace(/^-+|-+$/g, '');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const text = (html) => html.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\s+/g, ' ').trim();

/* ---------- Markdown ---------- */
function linkTo(href, page) {
  const m = /^section:(\d+)(?:#(.+))?$/.exec(href);
  if (m) return { route: 'g' + m[1] + (m[2] ? '-' + slug(m[2]) : '') };
  const c = /^config:(\w+)$/.exec(href);
  if (c) {
    const l = site.links[c[1]];
    if (!l) { warnings.push(`${page}: unknown link config:${c[1]}`); return { missing: true }; }
    return l.url ? { url: l.url } : { missing: true };
  }
  const p = /^(\/[\w-]*\/?)(?:#(.*))?$/.exec(href);
  if (p) {
    const path = p[1].endsWith('/') ? p[1] : p[1] + '/';
    /* Each troubleshooting issue is a page of its own: /troubleshooting/#-resetting-an-agent opens it. */
    if (PATHS[path] === 'troubleshooting' && p[2] && slug(p[2]) !== 'still-stuck') {
      const [issue, part] = p[2].split('/');
      return { route: 'troubleshooting/' + slug(issue), anchor: part ? slug(part) : '' };
    }
    /* A guide's step: /role/#step-14 opens it there. */
    if (PATHS[path] && guides[PATHS[path]] && /^step-\d+$/.test(p[2] || '')) return { route: `${PATHS[path]}/${p[2]}` };
    if (PATHS[path]) return { route: PATHS[path], anchor: p[2] && PATHS[path] !== 'videos' ? slug(p[2]) : '' };
    warnings.push(`${page}: unknown hub path ${href}`);
    return { missing: true };
  }
  if (href.startsWith('#')) return { route: page, anchor: slug(href.slice(1)) };
  return { url: href };
}

/* The flow chart of a ```flow block, read from top to bottom: a start, one column per agent with its own
   Yes / No, then the steps every agent shares. One box per line: "start:", "agent Name" with its indented
   "ask:", "yes:", "no:" (and a "stop:" indented under one of them), then "step:", "ask:", "yes:", "no:".
   " | " starts a box's small second line; "no: … | back" loops back to the step. An agent can open with
   its own "do:" box and "prompt:" (shown with a Copy button); its "no: … | back" then loops back to that
   box and does not go on to the shared steps. "yes: … | end" ends that agent's column there: it stands
   apart and does not join the shared steps. "agent Name | B #2" shows the letter B in the
   column's header and keeps colour 2 wherever the column sits (1 blue, 2 gold, 3 green: the hub's model colours). */
function flowChart(src, inline, page) {
  const top = { agents: [] };
  let agent = null, last = null;
  for (const raw of src.split('\n')) {
    const line = raw.trim();
    if (!line) continue;
    const a = /^agent\s+(.+?)(?:\s+#([123]))?$/.exec(line);
    if (a) { const [nm, letter] = a[1].trim().split(/\s+\|\s+/); agent = { name: esc(nm), letter: letter ? esc(letter) : '', colour: a[2] }; top.agents.push(agent); last = null; continue; }
    const m = /^(start|do|ask|yes|no|step|stop|prompt):\s*(.+)$/.exec(line);
    if (!m) { warnings.push(`${page}: flow chart: cannot read the line "${line}"`); continue; }
    if (m[1] === 'prompt') { (agent && /^\s/.test(raw) ? agent : top).prompt = m[2]; continue; }
    const [main, sub] = m[2].split(/\s+\|\s+/);
    const node = { text: inline(main), sub: sub && sub !== 'back' && sub !== 'end' ? inline(sub) : '', back: sub === 'back', end: sub === 'end' };
    if (!/^\s/.test(raw)) agent = null;
    if (m[1] === 'stop') { if (last) last.stop = node; else warnings.push(`${page}: flow chart: "stop:" needs a "yes:" or "no:" above it`); continue; }
    (agent || top)[m[1]] = node;
    last = m[1] === 'yes' || m[1] === 'no' ? node : null;
  }
  const need = (o, keys, where) => keys.filter((k) => !o[k]).forEach((k) => warnings.push(`${page}: flow chart: ${where} has no "${k}:"`));
  need(top, ['start', 'step', 'ask', 'yes', 'no'], 'the chart');
  /* An agent with a question has both answers; one without goes straight to its "no:". */
  top.agents.forEach((g) => need(g, g.ask || g.yes ? ['ask', 'yes', 'no'] : ['no'], g.name));
  if (!top.agents.length) warnings.push(`${page}: flow chart: no "agent" columns`);
  if (warnings.some((w) => w.startsWith(`${page}: flow chart:`))) return '';
  const L = '<i class="fc-l"></i>', A = '<i class="fc-l fc-ar"></i>', G = '<i class="fc-l fc-grow"></i>';
  const ask = (n) => `<div class="fc-ask"><div><b>${n.text}</b>${n.sub ? `<small>${n.sub}</small>` : ''}</div></div>`;
  /* On a track that loops back, the warning comes first, so the loop leaves from the last box. */
  const track = (kind, n, box, end) => { const stop = n.stop ? `<div class="fc-stop"><b>${n.stop.text}</b>${n.stop.sub ? `<span>${n.stop.sub}</span>` : ''}</div>` : ''; return `<div class="fc-track fc-${kind}">${L}<span class="fc-tag">${kind === 'yes' ? 'Yes' : 'No'}</span>${A}${n.back && stop ? `${stop}${A}${box}` : `${box}${stop ? L + stop : ''}`}${end}</div>`; };
  const box = (n) => `<div class="fc-box${n.back ? ' fc-again' : ''}">${n.text}${n.sub ? `<small>${n.sub}</small>` : ''}${n.back ? '<small>Then check again</small>' : ''}</div>`;
  const prompt = (p) => p ? `<blockquote class="fc-prompt">${esc(p)}</blockquote><button class="btn sm pri" type="button" data-copy="${esc(p)}">Copy the prompt</button>` : '';
  const asked = (g) => `${g.do ? `<div class="fc-step fc-do"><b>${g.do.text}</b>${prompt(g.prompt)}</div>${A}` : ''}${ask(g.ask)}${L}<div class="fc-yn${g.yes.end ? ' fc-term' : g.no.back ? ' fc-nb' : ''}">${track('yes', g.yes, g.yes.end ? `<div class="fc-end">${g.yes.text}</div>` : box(g.yes), g.yes.end ? '' : G)}${track('no', g.no, box(g.no), g.no.back ? '' : G)}</div>`;
  const lanes = top.agents.map((g, i) => `<section class="fc-lane fc-c${g.colour || i % 3 + 1}${g.yes && g.yes.end ? ' fc-solo' : ''}" aria-label="${g.name}"><i class="fc-l fc-ar fc-in"></i><div class="fc-agent">${g.letter ? `<span class="fc-letter">${g.letter}</span>` : ''}<span>${g.name}</span></div>${g.ask ? `${A}${g.no.back ? `<div class="fc-rep">${asked(g)}<i class="fc-back"></i></div>` : asked(g)}` : `<div class="fc-yn fc-one"><div class="fc-track fc-no">${A}${box(g.no)}${G}</div></div>`}<i class="fc-l fc-out"></i></section>`).join('');
  return `<div class="fc" role="group" aria-label="Flow chart: ${esc(text(top.start.text))}">
<div class="fc-start">${top.start.text}</div>${L}${top.start.sub ? `<p class="fc-which">${top.start.sub}</p>${L}` : ''}
<div class="fc-lanes" style="--n:${top.agents.length}">${lanes}</div>${A}
<div class="fc-tail"><div class="fc-step"><b>${top.step.text}</b>${prompt(top.prompt)}</div>${A}${ask(top.ask)}${L}
<div class="fc-yn fc-fin">${track('yes', top.yes, `<div class="fc-end">${top.yes.text}</div>`, '')}${track('no', top.no, `<div class="fc-box fc-again">${top.no.text}${top.no.back ? `<small>Then check it again</small>` : ''}</div>`, '')}</div>${top.no.back ? '<i class="fc-loop"></i>' : ''}</div>
</div>\n`;
}

function renderMd(src, page) {
  const md = new Marked({ gfm: true });
  md.use({
    renderer: {
      heading({ tokens, depth }) {
        const inner = this.parser.parseInline(tokens);
        return `<h${depth} id="${slug(inner)}">${inner}</h${depth}>\n`;
      },
      link({ href, title, tokens }) {
        const inner = this.parser.parseInline(tokens);
        const t = linkTo(href, page);
        if (t.missing) return `<span class="soon" title="Link not published yet">${inner}</span>`;
        if (t.route) return `<a href="#${t.route}"${t.anchor ? ` data-anchor="${esc(t.anchor)}"` : ''}>${inner}</a>`;
        return `<a href="${esc(t.url)}" target="_blank" rel="noopener noreferrer"${title ? ` title="${esc(title)}"` : ''}>${inner}</a>`;
      },
      /* A ```flow block is a flow chart. */
      code({ text: body, lang }) {
        return lang === 'flow' ? flowChart(body, (x) => md.parseInline(x), page) : `<pre><code>${esc(body)}</code></pre>\n`;
      },
      image({ href, text: alt }) {
        return `<img src="${esc(href)}" alt="${esc(alt)}" loading="lazy">`;
      },
      table(token) {
        const head = token.header.map((c) => `<th>${this.parser.parseInline(c.tokens)}</th>`).join('');
        const body = token.rows.map((r) => `<tr>${r.map((c) => `<td>${this.parser.parseInline(c.tokens)}</td>`).join('')}</tr>`).join('\n');
        return `<div class="tbl"><table class="${token.header.length <= 4 ? 'stack' : ''}"><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>\n`;
      }
    }
  });
  let html = md.parse(src.replace(/<!--[\s\S]*?-->/g, ''));
  /* GitHub callouts: > [!NOTE] … */
  html = html.replace(/<blockquote>\s*<p>\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*(?:<br>)?\s*([\s\S]*?)<\/blockquote>/g, (m, kind, body) => {
    const k = { NOTE: 'note', TIP: 'tip', IMPORTANT: 'important', WARNING: 'warn', CAUTION: 'caution' }[kind];
    return `<div class="callout ${k}"><p>${body.trim()}</div>`;
  });
  /* Common questions: "**Question:** …" and "**Answer:** …" in one paragraph become a numbered question and its answer. */
  let qn = 0;
  html = html.replace(/(<h3 id="common-questions[^"]*">)|<p><strong>Question:<\/strong>\s*([\s\S]*?)\n<strong>Answer:<\/strong>\s*([\s\S]*?)<\/p>/g, (m, h, q, a) => {
    if (h) { qn = 0; return m; }
    return `<div class="cq"><b class="cq-n" aria-hidden="true">${++qn}</b><dl><dt><span>Question:</span> ${q.trim()}</dt><dd><span>Answer:</span> ${a.trim()}</dd></dl></div>`;
  });
  /* Videos become slots the page fills in with its player. */
  html = html.replace(/<video[\s\S]*?<source src="([^"]+)"[\s\S]*?<\/video>/g, (m, src) => `<div class="vslot" data-src="${esc(src)}"></div>`);
  /* Task lists become checklists people can tick. */
  let n = 0;
  html = html.replace(/<li><input (?:checked="" )?disabled="" type="checkbox">\s*/g, () => `<li class="chk"><input type="checkbox" data-chk="${page}:${n++}">`);
  /* A checklist line: its bold lead-in in one column and the rest beside it, so every line lines up. */
  html = html.replace(/(<li class="chk"><input [^>]*>)\s*(<strong>[\s\S]*?<\/strong>)?([\s\S]*?)(<\/li>)/g, (m, box, label, rest, end) =>
    label ? `${box}<span class="chk-l">${label}</span><span class="chk-t">${rest.trim()}</span>${end}` : `${box}<span class="chk-t wide">${rest.trim()}</span>${end}`);
  return html;
}

/* The guidelines, split into their 14 sections. */
const gl = read('content/source/guidelines.md').replace(/<!--[\s\S]*?-->/g, '');
const parts = gl.split(/^## (?=\d+\. )/m);
const guidelines = parts.slice(1).map((chunk) => {
  const nl = chunk.indexOf('\n');
  const title = chunk.slice(0, nl).trim();
  const n = +/^(\d+)\./.exec(title)[1];
  const body = chunk.slice(nl + 1);
  const html = renderMd(body, 'g' + n);
  const subs = [...body.matchAll(/^### (.+)$/gm)].map((x) => ({ title: x[1].replace(/\*\*/g, '').trim(), slug: slug(x[1].replace(/\*\*/g, '')) }));
  return { n, title: title.replace(/^\d+\.\s*/, ''), html, subs };
});
if (guidelines.length !== 14) warnings.push(`expected 14 guideline sections, found ${guidelines.length}`);
const intro = renderMd(parts[0].replace(/^# .*$/m, ''), 'guidelines');

/* Updates: one entry per "## date · title". */
const updates = read('content/source/updates.md').replace(/<!--[\s\S]*?-->/g, '').split(/^## /m).slice(1).map((chunk) => {
  const nl = chunk.indexOf('\n');
  const head = chunk.slice(0, nl).trim();
  const [date, ...rest] = head.split(' · ');
  return { date: date.trim(), title: rest.join(' · ').trim(), html: renderMd(chunk.slice(nl + 1), 'updates') };
});

const md = {
  commonErrors: renderMd(read('content/source/common-errors.md'), 'common-errors'),
  troubleshooting: renderMd(read('content/source/troubleshooting.md'), 'troubleshooting'),
  platform: renderMd(read('content/source/platform.md'), 'platform'),
  help: renderMd(read('content/source/help.md'), 'help')
};

/* Each QC check gets an id, for links into the QC page. */
for (const g of qc.groups) for (const c of g.cards) c.id = 'qc-' + slug(c.name);

/* ---------- search ---------- */
const search = [];
/* One troubleshooting issue ("## "): its opening words, and its parts ("### "). */
const tsParts = (piece) => {
  const h = /^<h2 id="[^"]+">([\s\S]*?)<\/h2>/.exec(piece), bits = piece.slice(h[0].length).split(/(?=<h3 id=")/);
  return { title: text(h[1]).replace(/^(?:\p{Extended_Pictographic}\uFE0F?\s*)+/u, ''), lead: bits[0], subs: bits.slice(1).map((b) => { const m = /^<h3 id="([^"]+)">([\s\S]*?)<\/h3>/.exec(b); return { id: m[1], title: text(m[2]), body: b.slice(m[0].length) }; }) };
};
const add = (route, title, body, extra) => search.push(Object.assign({ r: route, t: title, x: text(body || '').slice(0, 600) }, extra || {}));
add('start', start.title, start.summary + ' ' + start.journey.map((s) => s.title + '. ' + s.text).join(' '), { p: 'Start' });
for (const s of start.journey) add('start', s.title, [s.text, s.warn || ''].join(' '), { p: 'Start now', a: 'j-' + s.id });
/* Ask the QM team: the page, and each of its sections, words a contributor might search for included. */
const askFields = (fields) => fields.map((f) => [f.q, f.hint, ...(f.options || []), f.tip].filter(Boolean).join(' ')).join(' ');
if (ASK_ON) {
  add('ask', ask.title, [ask.summary, ask.when.text, 'Support form: report a problem, get help, escalate, feedback dispute, send-back, DM from a QM.'].join(' '), { p: 'Help' });
  add('ask', ask.when.title, [ask.when.text, ...ask.when.rules.map((r) => r.text)].join(' '), { p: ask.title, a: ask.when.id });
  for (const st of ask.steps) add('ask', st.title, askFields(st.fields), { p: ask.title, a: st.id });
  for (const r of ask.routes) add('ask', r.title, [r.lead, ...r.parts.map((x) => askFields(x.fields)), r.dispute || '', ...r.examples.map((e) => e.lines.map((l) => l.join(': ')).join(' '))].join(' '), { p: ask.title + ' · ' + r.label, a: r.id });
  add('ask', ask.after.title, ask.after.items.map((i) => i.text).join(' '), { p: ask.title, a: ask.after.id });
}
for (const m of start.models) add('start', m.name + ': what you need', [m.app, m.need, ...m.facts].join('. '), { p: 'Start now', a: 'j-models' });
for (const g of Object.values(guides)) {
  add(g.id, g.title, g.summary + ' ' + (g.inShort || []).join(' '));
  (g.steps || []).forEach((s, i) => add(g.id, s.title, [s.text, ...(s.do || []), ...(s.dont || [])].join(' '), { s: i, p: g.title }));
}
for (const g of guidelines) {
  const pieces = g.html.split(/(?=<h3 id=")/);
  add('g' + g.n, `${g.n}. ${g.title}`, pieces[0], { p: 'Guidelines' });
  for (const piece of pieces.slice(1)) {
    const id = /^<h3 id="([^"]+)">([\s\S]*?)<\/h3>/.exec(piece);
    if (id) add('g' + g.n, text(id[2]), piece.replace(/^<h3[\s\S]*?<\/h3>/, ''), { a: id[1], p: `Guidelines · ${g.n}. ${g.title}` });
  }
}
for (const [route, html, label] of [['common-errors', md.commonErrors, 'Common errors'], ['troubleshooting', md.troubleshooting, 'Troubleshooting'], ['help', md.help, 'Get help'], ['platform', md.platform, 'The Outlier platform']]) {
  for (const piece of html.split(/(?=<h2 id=")/)) {
    const id = /^<h2 id="([^"]+)">([\s\S]*?)<\/h2>/.exec(piece);
    if (!id) continue;
    if (route !== 'troubleshooting' || id[1] === 'still-stuck') { add(route, text(id[2]), piece.replace(/^<h2[\s\S]*?<\/h2>/, ''), { a: id[1], p: label }); continue; }
    /* A troubleshooting issue is its own page: its opening, then each of its parts. */
    const parts = tsParts(piece);
    add(`${route}/${id[1]}`, parts.title, parts.lead, { p: label });
    for (const s of parts.subs) add(`${route}/${id[1]}`, s.title, s.body, { a: s.id, p: `${label} · ${parts.title}` });
  }
}
for (const u of updates) add('updates', u.title, u.html, { p: 'What’s new · ' + u.date });
for (const v of site.videos) add('videos', v.title, v.note, { p: 'Videos', a: 'v-' + v.id });
for (const q of site.qms) add('help', q.name, `${q.role} ${q.hours} ${q.contact}`, { p: 'QMs', a: 'qms' });
for (const g of qc.groups) for (const c of g.cards) add('qc', c.name, c.bodyHtml + ' ' + c.options.map((o) => o.tag + ' ' + o.html).join(' '), { p: 'How QC reviews · ' + g.title, a: c.id });
add('feedback', 'Send feedback', 'Something unclear, wrong or missing in the hub? Suggest a change, an idea or a fix.', { p: 'Help' });
for (const [k, tr] of Object.entries(sim.tracks)) tr.steps.forEach((s) => add('task', s.name, [s.see, s.do, ...(s.notes || [])].join(' '), { p: k === 'uk' ? 'Task, step by step · UK' : 'Task, step by step · Canada & Australia' }));

/* ---------- the knowledge file (dist/kb.json) ----------
   Every part of the hub with its exact address and its full text, and the project's key links.
   The CB support sheet reads it to draft answers that point to the right place. */
const HUB_URL = 'https://jp-999.github.io/beekeeper-hub/';
const kb = [];
const kbAdd = (route, anchor, title, where, body) => {
  const clean = (s) => text(s).replace(/\*\*|__/g, '').replace(/\s+([,.;:!?)])/g, '$1').replace(/\s+/g, ' ').trim();
  const t = clean(Array.isArray(body) ? body.filter(Boolean).join(' ') : body || '');
  if (!t) return;
  const hash = /^g\d+$/.test(route) ? (route === 'g14' ? 'checklist' : anchor ? `${route}-${anchor}` : route) : anchor ? `${route}/${anchor}` : route;
  kb.push({ title: clean(title).replace(/^(?:\p{Extended_Pictographic}\uFE0F?\s*)+/u, ''), where, url: HUB_URL + '#' + hash, text: t });
};
for (const s of start.journey) kbAdd('start', 'j-' + s.id, s.title, 'Start now', [s.text, s.warn, s.visualTitle, s.linksTitle, ...(s.links || []).map((l) => l.label)]);
for (const m of start.models) kbAdd('start', 'j-models', m.name + ': what you need', 'Start now', [m.app, m.need, ...m.facts].join('. '));
for (const g of Object.values(guides)) {
  kbAdd(g.id, '', g.title, g.title, [g.summary, ...(g.inShort || [])]);
  (g.steps || []).forEach((s, i) => kbAdd(g.id, 'step-' + (i + 1), s.title, g.title, [s.text, ...(s.do || []), ...(s.dont || []).map((d) => 'Avoid: ' + d), s.callout && `${s.callout.title}: ${s.callout.text}`, s.see && s.see.text]));
}
for (const g of guidelines) {
  const pieces = g.html.split(/(?=<h3 id=")/);
  kbAdd('g' + g.n, '', `${g.n}. ${g.title}`, 'Guidelines', pieces[0]);
  for (const piece of pieces.slice(1)) {
    const id = /^<h3 id="([^"]+)">([\s\S]*?)<\/h3>/.exec(piece);
    if (id) kbAdd('g' + g.n, id[1], id[2], `Guidelines · ${g.n}. ${g.title}`, piece.replace(/^<h3[\s\S]*?<\/h3>/, ''));
  }
}
for (const [route, html, label] of [['common-errors', md.commonErrors, 'Common errors'], ['troubleshooting', md.troubleshooting, 'Troubleshooting'], ['help', md.help, 'Get help'], ['platform', md.platform, 'The Outlier platform']]) {
  for (const piece of html.split(/(?=<h2 id=")/)) {
    const id = /^<h2 id="([^"]+)">([\s\S]*?)<\/h2>/.exec(piece);
    if (!id) continue;
    if (route !== 'troubleshooting' || id[1] === 'still-stuck') { kbAdd(route, id[1], id[2], label, piece.replace(/^<h2[\s\S]*?<\/h2>/, '')); continue; }
    const parts = tsParts(piece);
    kbAdd(route, id[1], id[2], label, parts.lead);
    for (const s of parts.subs) kbAdd(route, `${id[1]}/${s.id}`, s.title, `${label} · ${parts.title}`, s.body);
  }
}
kbAdd('help', 'qms', 'The QM team and their working hours', 'Get help', site.qms.map((q) => `${q.name} (${q.contact} on the Outlier Community): ${q.hours}.`));
for (const u of updates.slice(0, 8)) kbAdd('updates', '', u.title, 'What’s new · ' + u.date, u.html);
for (const v of site.videos) kbAdd('videos', 'v-' + v.id, v.title, 'Videos', [v.note, v.model, v.os]);
for (const g of qc.groups) for (const c of g.cards) kbAdd('qc', c.id, c.name, 'How QC reviews · ' + g.title, [c.bodyHtml, ...c.options.map((o) => o.tag + ': ' + o.html)]);
for (const [k, tr] of Object.entries(sim.tracks)) tr.steps.forEach((s) => kbAdd('task', '', s.name, k === 'uk' ? 'The task, step by step · UK' : 'The task, step by step · Canada & Australia', [s.see, s.do, ...(s.notes || []), ...(s.fields || [])]));
const kbLinks = [
  ...Object.values(site.links).filter((l) => l.url).map((l) => ({ label: l.label, url: l.url })),
  { label: 'Outlier dashboard', url: 'https://app.outlier.ai/dashboard' },
  { label: 'Outlier Community', url: 'https://community.outlier.ai/' }
];
export const kbJson = { hub: HUB_URL, updated: site.updated, links: kbLinks, entries: kb };

/* ---------- the Troubleshooting FAQ (content/faq.json) ----------
   Questions and answers the team writes and keeps up to date. The build checks every entry, turns each answer
   into HTML and gives each link the title of the page or section it opens. */
const PAGE_TITLES = {
  home: 'Home', start: 'Start now', platform: 'The Outlier platform', videos: 'Videos', updates: 'What’s new', task: 'The task, step by step',
  tags: 'Tag finder', 'common-errors': 'Common errors', checklist: 'Pre-submission checklist', examples: 'Rated examples', qc: 'How QC reviews',
  help: 'Get help', ask: 'Ask the QM team', troubleshooting: 'Troubleshooting', guidelines: 'Full guidelines', feedback: 'Send feedback'
};
for (const g of Object.values(guides)) PAGE_TITLES[g.id] = g.title;
const noEmoji = (s) => text(s).replace(/^(?:\p{Extended_Pictographic}️?\s*)+/u, '').trim();
/* Every address an answer can open, with what the button says. */
const places = new Map(Object.entries(PAGE_TITLES));
for (const g of guidelines) {
  places.set('g' + g.n, `Guidelines ${g.n}: ${g.title}`);
  for (const sub of g.subs) places.set(`g${g.n}-${sub.slug}`, `Guidelines ${g.n}: ${noEmoji(sub.title)}`);
}
for (const g of Object.values(guides)) (g.steps || []).forEach((st, i) => places.set(`${g.id}/step-${i + 1}`, `${g.title}, step ${i + 1}: ${st.title}`));
for (const e of search) if (e.a && !/^g\d+$/.test(e.r)) { const k = `${e.r}/${e.a}`; if (!places.has(k)) places.set(k, `${PAGE_TITLES[e.r] || e.p || e.r}: ${noEmoji(e.t)}`); }

/* Troubleshooting: each issue is a page (troubleshooting/<issue>) and each of its parts a place on it
   (troubleshooting/<issue>/<part>). A part's old short address (troubleshooting/<part>) still opens it, and the
   two parts the Link and PDF flow chart replaced open that page (the same list is in src/pages.js). */
export const TS_RETIRED = ['agent-gemini-and-dots-no-share-option', 'sharing-your-chats-as-a-pdf'];
for (const piece of md.troubleshooting.split(/(?=<h2 id=")/)) {
  const id = /^<h2 id="([^"]+)">/.exec(piece);
  if (!id || id[1] === 'still-stuck') continue;
  const parts = tsParts(piece), where = `Troubleshooting: ${parts.title}`;
  places.set(`troubleshooting/${id[1]}`, where);
  for (const s of parts.subs) { places.set(`troubleshooting/${id[1]}/${s.id}`, `${where}, ${s.title}`); if (!places.has(`troubleshooting/${s.id}`)) places.set(`troubleshooting/${s.id}`, `${where}, ${s.title}`); }
  if (id[1] === 'conversation-link-and-pdf') for (const old of TS_RETIRED) places.set(`troubleshooting/${old}`, where);
}

const faqSrc = JSON.parse(read('content/faq.json'));
const faqWarn = (m) => warnings.push('content/faq.json: ' + m);
const faqTopics = new Set((faqSrc.topics || []).map((t) => t.id));
const ceAnchors = {};
for (const m of md.commonErrors.matchAll(/<h2 id="((\d+)-[^"]*)">/g)) ceAnchors[+m[2]] = m[1];
const faqIds = new Set();
const FEATURES = { askForm: ASK_ON };
const faqEntries = (faqSrc.entries || []).filter((e) => {
  if (!e || !e.needs) return true;
  if (!(e.needs in FEATURES)) { faqWarn(`${e.id}: "needs" must be one of ${Object.keys(FEATURES).join(', ')}`); return true; }
  return FEATURES[e.needs];
}).map((e, i) => {
  const at = `entry ${i + 1}${e && e.id ? ' (' + e.id + ')' : ''}`;
  if (!e || typeof e !== 'object') { faqWarn(`${at} is not an entry`); return null; }
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(e.id || '')) faqWarn(`${at}: the id must be lowercase words joined by hyphens`);
  if (faqIds.has(e.id)) faqWarn(`${at}: the id is used twice`);
  faqIds.add(e.id);
  if (!faqTopics.has(e.topic)) faqWarn(`${at}: unknown topic "${e.topic}"`);
  if (typeof e.question !== 'string' || !/\?\s*$/.test(e.question)) faqWarn(`${at}: the question must end with "?"`);
  if (!Array.isArray(e.phrasings) || !Array.isArray(e.tags)) faqWarn(`${at}: phrasings and tags must be lists`);
  if (typeof e.answer !== 'string' || !e.answer.trim()) faqWarn(`${at}: the answer is empty`);
  const links = (e.links || []).map((a) => { if (!places.has(a)) faqWarn(`${at}: no hub page or section at "${a}"`); return { h: '#' + a, l: places.get(a) || a }; });
  if (!links.length) faqWarn(`${at}: give at least one link`);
  if (e.error && !ceAnchors[e.error]) faqWarn(`${at}: there is no Common error ${e.error}`);
  const html = renderMd(String(e.answer || ''), 'troubleshooting');
  return { id: e.id, topic: e.topic, q: String(e.question || '').trim(), ph: e.phrasings || [], tags: e.tags || [], html, x: text(html).slice(0, 240), links, error: e.error || 0 };
}).filter(Boolean);
for (const id of faqSrc.popular || []) if (!faqIds.has(id)) faqWarn(`popular: no entry "${id}"`);
for (const g of faqSrc.synonyms || []) if (!Array.isArray(g) || g.length < 2 || g.some((x) => typeof x !== 'string' || !x.trim())) faqWarn(`synonyms: ${JSON.stringify(g)} must be a list of two or more words`);
const faq = { hubUrl: HUB_URL, topics: faqSrc.topics, popular: faqSrc.popular || [], examples: faqSrc.examples || [], synonyms: faqSrc.synonyms || [], errors: ceAnchors, entries: faqEntries };

/* ---------- assemble ---------- */
const data = { site, start, ask: ASK_ON ? ask : null, guides, guidelines, intro, updates, md, sim, qc, search, faq, built: site.updated };

const mime = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif', '.svg': 'image/svg+xml' };
const IMG = /media\/[\w./-]+\.(?:png|jpe?g|webp|gif|svg)/g;
function inlineImages(json) {
  return json.replace(IMG, (p) => {
    if (!existsSync(join(ROOT, p))) { warnings.push(`missing image ${p}`); return p; }
    return `data:${mime[extname(p)]};base64,${readFileSync(join(ROOT, p)).toString('base64')}`;
  });
}
/* Each video's address in a version. Content also names some videos by other addresses
   (the task simulation, the Markdown): those are rewritten to the same file. */
function videoUrl(v, variant) {
  if (variant === 'artifact') return v.claude || v.src;
  if (variant === 'file') return v.file || (/^https?:/.test(v.src) ? v.src : MEDIA_BASE + v.src);
  return v.src;
}
function videosFor(json, variant) {
  const map = new Map();
  for (const v of site.videos) {
    const to = JSON.stringify(videoUrl(v, variant)).slice(1, -1);
    for (const from of [v.src, v.file, ...(v.aliases || [])]) {
      const f = from && JSON.stringify(from).slice(1, -1);
      if (f && f !== to) map.set(f, to);
    }
  }
  if (!map.size) return json;
  /* One pass, longest address first: an address is never changed inside a longer one, nor inside
     an address this pass has just put in (a video's new address can hold its old one). */
  const esc = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp([...map.keys()].sort((a, b) => b.length - a.length).map(esc).join('|'), 'g');
  return json.replace(re, (m) => map.get(m));
}

const tpl = read('src/index.html');
const css = read('src/styles.css');
const js = ['src/core.js', 'src/art.js', 'src/components.js', 'src/faq.js', 'src/pages.js', 'src/main.js'].map(read).join('\n');
const build = (variant) => {
  /* The page needs each video's address in this version only: drop the other versions' fields. */
  const videos = site.videos.map(({ file, claude, aliases, ...v }) => v);
  let json = videosFor(JSON.stringify({ ...data, site: { ...site, videos } }), variant);
  if (variant === 'file') json = inlineImages(json);
  json = json.replace(/</g, '\\u003c');
  return tpl
    .replace('/*CSS*/', () => css)
    .replace('/*DATA*/', () => json)
    .replace('/*JS*/', () => js)
    .replace('%VARIANT%', variant)
    .replace(/%UPDATED%/g, site.updated);
};

mkdirSync(join(ROOT, 'dist'), { recursive: true });
writeFileSync(join(ROOT, 'dist/index.html'), build('web'));
cpSync(join(ROOT, 'media'), join(ROOT, 'dist/media'), { recursive: true });
writeFileSync(join(ROOT, 'dist/beekeeper-hub.html'), build('file'));
writeFileSync(join(ROOT, 'dist/kb.json'), JSON.stringify(kbJson));
/* GitHub Pages shows 404.html for any address that isn't a file. The old hub had its pages at
   addresses such as /beekeeper-hub/troubleshooting/: send those to the same page here. */
const oldPages = Object.fromEntries(Object.entries(PATHS).map(([p, r]) => [p.replace(/\//g, ''), r]).filter(([p]) => p));
writeFileSync(join(ROOT, 'dist/404.html'), `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>Beekeeper Hub</title>
<script>
(function () {
  var pages = ${JSON.stringify(oldPages)};
  var parts = location.pathname.split('/').filter(Boolean);
  var base = /\\.github\\.io$/.test(location.hostname) && parts.length ? '/' + parts.shift() + '/' : '/';
  var page = pages[parts[0]];
  location.replace(base + (page && page !== 'home' ? '#' + page : ''));
})();
</script></head>
<body><p>Opening the Beekeeper Hub…</p></body></html>
`);

/* The Claude version: the page and every file it uses, under dist/claude/. */
const claudeDir = join(ROOT, 'dist/claude');
rmSync(claudeDir, { recursive: true, force: true });
mkdirSync(claudeDir, { recursive: true });
const claudeHtml = build('artifact');
writeFileSync(join(claudeDir, 'index.html'), claudeHtml);
const used = [...new Set(claudeHtml.match(/media\/[\w./-]+\.(?:png|jpe?g|webp|gif|svg|mp4)/gi) || [])];
const claudeFiles = ['index.html'];
/* The smaller video copies are made on a computer with ffmpeg (scripts/media.sh), not on GitHub:
   without them dist/claude/ is incomplete, which is a note, not a broken hub. */
const claudeMissing = [];
for (const p of used) {
  const from = /^media\/v\//.test(p) ? join(ROOT, 'dist', 'media-claude', p.slice('media/v/'.length)) : join(ROOT, p);
  if (!existsSync(from)) {
    if (/^media\/v\//.test(p)) claudeMissing.push(p); else warnings.push(`the Claude version needs ${p}`);
    continue;
  }
  mkdirSync(dirname(join(claudeDir, p)), { recursive: true });
  copyFileSync(from, join(claudeDir, p));
  claudeFiles.push(p);
}
writeFileSync(join(claudeDir, 'files.json'), JSON.stringify(claudeFiles, null, 1));

/* Every picture and video file the website uses must exist. */
for (const p of new Set(JSON.stringify(data).match(/media\/[\w./-]+\.(?:png|jpe?g|webp|gif|svg|mp4)/gi) || [])) if (!/^media\/v\//.test(p) && !existsSync(join(ROOT, p))) warnings.push(`missing file ${p}`);

const size = (f) => (statSync(join(ROOT, 'dist', f)).size / 1024).toFixed(0) + ' KB';
const mb = claudeFiles.reduce((n, f) => n + statSync(join(claudeDir, f)).size, 0) / 1048576;
console.log(`wrote dist/index.html (${size('index.html')}), dist/beekeeper-hub.html (${size('beekeeper-hub.html')}), dist/claude/ (${claudeFiles.length} files, ${mb.toFixed(0)} MB)`);
if (claudeMissing.length) console.log(`\nNOTE: dist/claude/ has no copy of ${claudeMissing.length} video(s) yet: run scripts/media.sh, then build again.`);
if (warnings.length) { console.log('\nWARNINGS:\n- ' + [...new Set(warnings)].join('\n- ')); }
export { data, warnings, claudeMissing, MEDIA_BASE };
