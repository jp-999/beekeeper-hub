// Checks for the CB support script (support/cb-support.gs), outside Google: node support/test-support.mjs
// Needs the hub's knowledge file: run `node scripts/build.mjs` first (it writes dist/kb.json).
// Google's services are replaced by small fakes; the Claude API is never called.
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import { test } from 'node:test';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const kb = JSON.parse(readFileSync(join(ROOT, 'dist/kb.json'), 'utf8'));
const code = readFileSync(join(ROOT, 'support/cb-support.gs'), 'utf8');

function load(fakes = {}) {
  const ctx = vm.createContext({ console, JSON, Math, Date, String, Number, Array, Object, RegExp, ...fakes });
  vm.runInContext(code, ctx);
  // Top-level consts live in the script's scope, as in Apps Script; expose them to the checks.
  vm.runInContext('Object.assign(globalThis, { CFG, ACTION, STATUS, Q, KIND, STEPS, ISSUES, COLS, ARCHIVE_COLS, ANSWER_SCHEMA })', ctx);
  return ctx;
}
const S = load();
const top = (q, n = 3) => S.retrieve(kb.entries, q, n).map((e) => e.url.replace(kb.hub, ''));

test('finds the right hub sections for real CB questions', () => {
  const cases = [
    ['There is no share button in Gemini, what do I put in the conversation link field?', /no-share-option|getting-the-conversation-link/],
    ['My old chats from yesterday are still above my Turn 1 in Gemini. Typing start fresh did nothing.', /nothing-of-yours-above-turn-1|resetting-an-agent/],
    ['My screen recording split into two videos, how do I upload them?', /record\/step-8|g3-fields-in-each-rate-model-step|record-the-whole-run|screen/],
    ['What are the QM hours? I am in Sydney', /help\/qms/],
    ["I can't see Agent Gemini in the sidebar of the Gemini app", /troubleshooting\/cant-see-or-open-agent-gemini|opening-agent-gemini|j-models/],
    ['How do I name the files the model made in turn 2 and turn 4?', /upload-every-file|generated|record\/step-8/],
    ['Do I count the message where I ask Muse for the shareable link as a turn?', /muse|getting-the-conversation-link/],
    ['The header shows Flash, is that the right Gemini?', /open-the-right-model|use-the-right-app|opening-agent-gemini|record\/step-2/]
  ];
  for (const [q, want] of cases) {
    const got = top(q);
    assert.ok(got.some((u) => want.test(u)), `"${q.slice(0, 50)}…" → ${got.join(' | ')}`);
  }
});

test('priority and colour follow the rules', () => {
  const t = (o) => Object.assign({ tab: 'task', blocking: 'No', step: '', issue: '' }, o);
  assert.equal(S.priorityFor(t({ blocking: 'Yes' })), 'P1');
  assert.equal(S.priorityFor(t({ step: S.STEPS[2] })), 'P2');
  assert.equal(S.priorityFor(t({ step: S.STEPS[4] })), 'P3');
  assert.equal(S.priorityFor(t({ tab: 'other', issue: S.ISSUES.disabled })), 'P1');
  assert.equal(S.priorityFor(t({ tab: 'other', issue: S.ISSUES.payment })), 'P2');
  assert.equal(S.priorityFor(t({ tab: 'other', issue: S.ISSUES.other })), 'P3');
  const ok = { ok: true, needsAdmin: false, needsQm: false };
  assert.equal(S.actionFor(t({}), ok), S.ACTION.copy);
  assert.equal(S.actionFor(t({}), { ...ok, needsQm: true }), S.ACTION.qm);
  assert.equal(S.actionFor(t({}), { ...ok, needsAdmin: true }), S.ACTION.admin);
  assert.equal(S.actionFor(t({}), { ok: false }), S.ACTION.qm, 'no AI answer: a QM checks');
  assert.equal(S.actionFor(t({ tab: 'other', issue: S.ISSUES.disabled }), ok), S.ACTION.admin, 'account problems always need an admin');
});

test('a form submission becomes a record', () => {
  const answers = {
    [S.Q.username]: ['jane.doe'], [S.Q.outlierId]: ['OID-77'], [S.Q.locale]: ['Canada'], [S.Q.os]: ['Android'],
    [S.Q.device]: ['Pixel 8, Android 15'], [S.Q.blocking]: ["Yes, I can't go on"], [S.Q.kind]: [S.KIND.task],
    [S.Q.taskId]: ['T-123'], [S.Q.step]: [S.STEPS[2]], [S.Q.model]: ['Muse'], [S.Q.taskProblem]: ['The PDF is cut off'],
    [S.Q.looked]: ['The Beekeeper Hub'], [S.Q.taskLink]: ['']
  };
  const v = (k) => (answers[k] || ['']).join(', ');
  const r = S.recordFrom_(v, 12);
  assert.equal(r.tab, 'task'); assert.equal(r.priority, 'P1'); assert.equal(r.device, 'Android · Pixel 8, Android 15');
  assert.equal(r.taskId, 'T-123'); assert.equal(r.problem, 'The PDF is cut off'); assert.match(r.ref, /^r12-janedoe/);
  const o = S.recordFrom_((k) => ({ [S.Q.kind]: S.KIND.other, [S.Q.issue]: S.ISSUES.disabled, [S.Q.otherProblem]: 'Disabled', [S.Q.blocking]: 'No, I can keep working' }[k] || ''), 13);
  assert.equal(o.tab, 'other'); assert.equal(o.priority, 'P1'); assert.equal(o.problem, 'Disabled'); assert.equal(o.blocking, 'No');
});

test('the request to Claude: the right model and format, and no personal details', () => {
  const rec = { tab: 'task', username: '@jane.doe', outlierId: 'OID-77', taskId: 'T-123', locale: 'Canada', device: 'Android · Pixel 8',
    blocking: 'No', step: S.STEPS[2], model: 'Agent Gemini', problem: 'No share button in Gemini?', issue: '', since: '' };
  const hits = S.retrieve(kb.entries, S.queryFor(rec), 8);
  const body = S.buildRequest(rec, hits, kb.links, 'claude-opus-5-5', 'low');
  assert.equal(body.model, 'claude-opus-5-5');
  assert.equal(body.output_config.effort, 'low');
  assert.equal(body.output_config.format.type, 'json_schema');
  assert.equal(body.output_config.format.schema.additionalProperties, false);
  assert.equal(body.fallbacks, 'default');
  assert.ok(!('thinking' in body) && !('temperature' in body), 'nothing the model rejects');
  const all = JSON.stringify(body);
  for (const secret of ['jane.doe', 'OID-77', 'T-123']) assert.ok(!all.includes(secret), `${secret} stays in the sheet`);
  assert.ok(all.includes('No share button in Gemini?') && hits.every((h) => all.includes(h.url)), 'the problem and the excerpts go in');
});

test("reading Claude's answer: links it wasn't given are removed, and the CB's name goes in", () => {
  const allowed = { 'https://jp-999.github.io/beekeeper-hub/#troubleshooting/agent-gemini-and-dots-no-share-option': 'No share option' };
  const msg = (obj, extra = {}) => ({ stop_reason: 'end_turn', content: [{ type: 'thinking', thinking: '' }, { type: 'text', text: JSON.stringify(obj) }], ...extra });
  const a = S.readAnswer(msg({
    reply: 'Hi {{USER}}, Gemini has no share option, so write N/A. See [No share option](https://jp-999.github.io/beekeeper-hub/#troubleshooting/agent-gemini-and-dots-no-share-option) and [this](https://example.com/made-up).',
    needs_admin: false, needs_qm: false, team_note: '', links: [{ title: 'Made up', url: 'https://example.com/made-up' }]
  }), allowed, 'jane.doe');
  assert.ok(a.ok && a.reply.startsWith('Hi @jane.doe,'));
  assert.ok(!a.reply.includes('example.com') && a.reply.includes('and this.'), 'the invented link is gone, its words stay');
  assert.equal(a.links.map((l) => l.url).join(' '), Object.keys(allowed).join(' '), 'only the links it was given');
  assert.equal(S.readAnswer(msg({}, { stop_reason: 'refusal' }), allowed, 'x'), null);
  assert.equal(S.readAnswer({ stop_reason: 'end_turn', content: [{ type: 'text', text: 'not json' }] }, allowed, 'x'), null);
});

test('calling Claude: retries when busy, explains a bad key, survives a dropped connection', () => {
  const run = (responses) => {
    const calls = [];
    const ctx = load({
      UrlFetchApp: { fetch: (url, opts) => { calls.push({ url, opts }); const r = responses.shift(); if (r instanceof Error) throw r; return r; } },
      Utilities: { sleep: () => {} }
    });
    return { res: ctx.callClaude_('sk-ant-test', { model: 'claude-opus-5-5' }), calls };
  };
  const http = (code, body, headers = {}) => ({ getResponseCode: () => code, getContentText: () => JSON.stringify(body), getHeaders: () => headers });
  let r = run([http(429, { error: { message: 'slow down' } }, { 'retry-after': '1' }), http(200, { content: [] })]);
  assert.ok(r.res.ok && r.calls.length === 2, 'a rate limit is retried');
  assert.equal(r.calls[0].url, 'https://api.anthropic.com/v1/messages');
  const h = r.calls[0].opts.headers;
  assert.equal(h['x-api-key'], 'sk-ant-test'); assert.equal(h['anthropic-version'], '2026-10-21'); assert.equal(h['anthropic-beta'], 'server-side-fallback-2026-07-01');
  r = run([http(401, { error: { message: 'invalid x-api-key' } })]);
  assert.ok(!r.res.ok && /API key was rejected/.test(r.res.error) && r.calls.length === 1, 'a bad key is not retried');
  r = run([new Error('Timeout'), http(200, { content: [] })]);
  assert.ok(r.res.ok && r.calls.length === 2, 'a dropped connection is retried');
  r = run([http(529, {}), http(529, {}), http(529, {})]);
  assert.ok(!r.res.ok && r.calls.length === 3, 'it gives up after three tries');
});

test('end to end: a problem gets a fix with links, or hub links when the AI is unavailable', () => {
  const answer = { reply: 'Hi {{USER}}, write N/A: see [Agent Gemini and Dots: no share option](' + kb.hub + '#troubleshooting/agent-gemini-and-dots-no-share-option).',
    needs_admin: false, needs_qm: false, team_note: '', links: [] };
  const fakes = (key, http) => ({
    PropertiesService: { getScriptProperties: () => ({ getProperty: () => key }) },
    CacheService: { getScriptCache: () => ({ get: () => null, getAll: () => ({}), putAll: () => {} }) },
    UrlFetchApp: { fetch: (url) => (url.endsWith('kb.json')
      ? { getResponseCode: () => 200, getContentText: () => JSON.stringify(kb) }
      : http) },
    Utilities: { sleep: () => {} }
  });
  const rec = { tab: 'task', username: 'sam', blocking: 'No', step: S.STEPS[2], model: 'Agent Gemini', problem: 'No share button in Gemini, what goes in the Conversation Link field?', issue: '', since: '', device: '', locale: '' };
  let ctx = load(fakes('sk-ant-test', { getResponseCode: () => 200, getHeaders: () => ({}), getContentText: () => JSON.stringify({ stop_reason: 'end_turn', content: [{ type: 'text', text: JSON.stringify(answer) }] }) }));
  ctx.setting_ = () => null;
  let fix = ctx.suggestFix(rec);
  assert.ok(fix.ok && fix.reply.startsWith('Hi @sam,') && fix.links.length === 1 && ctx.actionFor(rec, fix) === ctx.ACTION.copy, JSON.stringify(fix));
  ctx = load(fakes(null, null));
  ctx.setting_ = () => null;
  fix = ctx.suggestFix(rec);
  assert.ok(!fix.ok && /no Claude API key/.test(fix.note) && /\]\(https:\/\/jp-999/.test(fix.reply) && ctx.actionFor(rec, fix) === ctx.ACTION.qm, JSON.stringify(fix));
});

test('Done: ticking it finishes a problem, and the archive takes it after the set time', () => {
  const now = new Date('2026-12-15T12:00:00Z'), day = 24 * 3600 * 1000;
  let up = S.editUpdates('Done', true, 'New', now);
  assert.ok(up.Status === 'Done' && +up['Done at'] === +now, 'ticked: Done, with the time');
  up = S.editUpdates('Done', false, 'Done', now);
  assert.ok(up.Status === 'New' && up['Done at'] === '', 'unticked: open again');
  assert.equal(S.editUpdates('Status', 'Done', 'Done', now).Done, true, 'Status Done ticks the box');
  assert.equal(S.editUpdates('Status', 'Sent to CB', 'Sent to CB', now).Done, false);
  const cols = S.COLS.task;
  const row = (status, doneAt, ref) => cols.map((c) => (c === 'Status' ? status : c === 'Done at' ? doneAt : c === 'Ref' ? ref : c === 'Problem' ? 'p' : ''));
  const rows = [row('Done', new Date(+now - 3 * day), 'r1'), row('Done', new Date(+now - day), 'r2'), row('Done', '', 'r3'),
    row('New', new Date(+now - 9 * day), 'r4'), row('Done', new Date(+now - 9 * day), '')];
  const due = S.archiveDue(rows, cols, now, 2);
  assert.equal(due.move.join(), '0', 'only what was done 2+ days ago moves');
  assert.equal(due.stamp.join(), '2', 'Done without a date gets one, and waits');
  assert.equal(S.archiveDue(rows, cols, now, 0).move.join(), '0,1', '0 days: everything done moves at the next refresh');
  const a = S.toArchiveRow(rows[0], cols, 'Task problems', now);
  assert.ok(a.length === S.ARCHIVE_COLS.length && a[S.ARCHIVE_COLS.indexOf('From')] === 'Task problems' && a[S.ARCHIVE_COLS.indexOf('Ref')] === 'r1');
  for (const c of [...S.COLS.task, ...S.COLS.other]) if (!['Done', 'Order'].includes(c)) assert.ok(S.ARCHIVE_COLS.includes(c), `the archive keeps ${c}`);
});
