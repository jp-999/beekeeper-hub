// Checks for the hub's private usage and feedback collector (support/hub-collector.gs), outside Google:
//   node support/test-collector.mjs
// Google's services are replaced by small fakes. The hub's own cleaning (src/track.js) is checked against it.
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import { test } from 'node:test';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const code = readFileSync(join(ROOT, 'support/hub-collector.gs'), 'utf8');

/* A fake Sheet: tabs that remember the rows written to them. */
function fakes() {
  const tabs = {};
  const tab = (name) => tabs[name] || (tabs[name] = { rows: [], getLastRow() { return this.rows.length + 1; }, getRange(r, c, nr, nc) { const t = this; return { setValues(v) { assert.equal(v.length, nr); assert.ok(v.every((row) => row.length === nc)); t.rows.push(...v); } }; } });
  const ss = { getSheetByName: tab, getId: () => 'sheet-1' };
  const cache = new Map();
  return {
    tabs,
    SpreadsheetApp: { getActiveSpreadsheet: () => ss, openById: () => ss },
    PropertiesService: { getScriptProperties: () => ({ getProperty: () => 'sheet-1', setProperty() {} }) },
    CacheService: { getScriptCache: () => ({ get: (k) => cache.get(k) || null, put: (k, v) => cache.set(k, v) }) },
    LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock() {} }) },
    ContentService: { MimeType: { TEXT: 'text' }, createTextOutput: (t) => ({ text: t, getContent() { return t; }, setMimeType() { return this; } }) }
  };
}
function load() {
  const f = fakes();
  const ctx = vm.createContext({ console, JSON, Math, Date, String, Number, Array, Object, RegExp, isFinite, ...f });
  vm.runInContext(code, ctx);
  vm.runInContext('Object.assign(globalThis, { HC })', ctx);
  return { ctx, tabs: f.tabs };
}
const post = (S, body) => S.ctx.doPost({ postData: { contents: typeof body === 'string' ? body : JSON.stringify(body) } }).text;

test('a batch from the hub becomes rows: events and feedback, stamped by the collector', () => {
  const S = load();
  const r = post(S, { hub: 'beekeeper', v: 'web', events: [
    { t: 'page', d: 'phone', section: 'troubleshooting', page: 'link-pdf', part: 'muse' },
    { t: 'section', d: 'desktop', section: 'rate' },
    { t: 'qsh_open', d: 'desktop', via: 'ctrl-f' },
    { t: 'qsh_search', d: 'desktop', q: 'Gemini link', n: 4, top: 'e-gemini-link', via: 'ctrl-f' },
    { t: 'qsh_answer', d: 'desktop', answer: 'e-gemini-link', via: 'ctrl-f' },
    { t: 'feedback', d: 'desktop', source: 'form', kind: 'Something is missing', page: 'rubric', section: 'rate', rating: 4, text: 'More examples, please.' },
    { t: 'feedback', d: 'phone', source: 'page', page: 'reset', section: 'troubleshooting', rating: 'helpful' }
  ] });
  assert.equal(r, 'ok');
  const ev = S.tabs.Events.rows, fb = S.tabs.Feedback.rows;
  assert.equal(ev.length, 5); assert.equal(fb.length, 2);
  assert.ok(ev.every((row) => row[0] instanceof Date && row.length === S.ctx.HC.EVENT_COLS.length));
  const cells = (row) => Array.from(row).slice(1);
  assert.deepEqual(cells(ev[0]), ['page', 'troubleshooting', 'link-pdf', 'muse', '', '', '', '', '', 'phone', 'web']);
  assert.deepEqual(cells(ev[3]), ['qsh_search', '', '', '', 'ctrl-f', 'gemini link', 4, 'e-gemini-link', '', 'desktop', 'web']);
  assert.deepEqual(cells(fb[0]), ['form', 'rate', 'rubric', 'Something is missing', 4, '', 'More examples, please.', 'desktop', 'web']);
  assert.deepEqual(cells(fb[1]), ['page', 'troubleshooting', 'reset', '', '', 'helpful', '', 'phone', 'web']);
});

test('nothing personal is kept: emails, links, handles, IDs and long numbers are replaced, text is cut to size', () => {
  const S = load();
  post(S, { hub: 'beekeeper', v: 'web', events: [
    { t: 'qsh_search', q: 'my email is jane.doe+x@example.com and task 5f2b0c9e8d7a6b5c4d3e2f10 broke', n: 0 },
    { t: 'qsh_search', q: 'call me on +1 (555) 123-4567 @Sam.T-QM see https://muse.ai/s/abc?x=1', n: 2 },
    { t: 'feedback', source: 'form', text: 'x'.repeat(5000) + ' end' },
    { t: 'qsh_search', q: 'model_a_turn1_file1 naming', n: 3 }
  ] });
  const q = S.tabs.Events.rows.map((r) => r[6]);
  assert.equal(q[0], 'my email is [email] and task [id] broke');
  assert.equal(q[1], 'call me on [number] [name] see [link]');
  assert.equal(q[2], 'model_a_turn1_file1 naming', 'file names stay readable');
  assert.ok(q.every((t) => t.length <= 80));
  assert.ok(S.tabs.Feedback.rows[0][7].length <= 1000);
});

test('junk is ignored, never written: wrong hub, unknown types, bad ids, broken JSON, oversize bodies', () => {
  const S = load();
  assert.equal(post(S, '{not json'), 'ignored');
  assert.equal(post(S, { hub: 'other', events: [{ t: 'page', page: 'home' }] }), 'ignored');
  assert.equal(post(S, 'x'.repeat(70000)), 'ignored');
  assert.equal(post(S, { hub: 'beekeeper', events: [{ t: 'drop_table' }, { t: 'qsh_search', q: '   ' }, { t: 'feedback' }] }), 'ignored');
  post(S, { hub: 'beekeeper', v: 'evil', events: [{ t: 'page', page: '<script>alert(1)</script>', section: 'Rate', part: 'x'.repeat(80) }] });
  assert.deepEqual(Array.from(S.tabs.Events.rows[0]).slice(1), ['page', '', '', '', '', '', '', '', '', '', 'other']);
  assert.equal(S.ctx.doPost(undefined).text, 'ignored');
});

test('a cell never becomes a formula', () => {
  const S = load();
  post(S, { hub: 'beekeeper', events: [{ t: 'feedback', text: '=HYPERLINK("http://bad","click")' }, { t: 'qsh_search', q: '+cmd', n: 1 }, { t: 'feedback', text: '@here look' }] });
  assert.ok(S.tabs.Feedback.rows.every((r) => !/^[=+\-@]/.test(r[7])), S.tabs.Feedback.rows.map((r) => r[7]).join(' | '));
  assert.ok(!/^[=+\-@]/.test(S.tabs.Events.rows[0][6]));
});

test('a flood is cut off: at most HC.MAX_PER_MINUTE events a minute', () => {
  const S = load();
  const batch = { hub: 'beekeeper', events: Array.from({ length: 40 }, () => ({ t: 'page', page: 'home' })) };
  let busy = 0;
  for (let i = 0; i < 30; i++) if (post(S, batch) === 'busy') busy++;
  assert.ok(S.tabs.Events.rows.length <= S.ctx.HC.MAX_PER_MINUTE && busy > 0, `${S.tabs.Events.rows.length} rows, ${busy} refused`);
});

test('the hub and the collector clean text the same way', () => {
  const win = { BH: { data: { site: { analytics: {} } }, variant: 'web' }, navigator: {}, document: { addEventListener() {} }, addEventListener() {} };
  vm.runInNewContext(readFileSync(join(ROOT, 'src/track.js'), 'utf8'), { window: win });
  const S = load();
  for (const s of ['jane@example.org asked', 'see www.example.com/path now', 'ID 0123456789abcdef0123 here', 'phone 07700 900123', 'Turn 1 typo', 'pdf cut off at turn 4', '  lots   of   space  ', 'uuid 123e4567-e89b-12d3-a456-426614174000'])
    assert.equal(win.BH.clean(s, 80), S.ctx.clean(s, 80), s);
  assert.equal(win.BH.track.on, false, 'off while no form is set');
});

test('a Sheet where setup was never run still gets every row: the tabs are made on the spot, with their headers', () => {
  const made = {};
  const range = (sh, r) => ({ setValues(v) { if (r === 1) sh.header = v[0]; else sh.rows.push(...v); return this; }, setFontWeight() { return this; }, setBackground() { return this; }, setFontColor() { return this; }, setNumberFormat() { return this; } });
  const ss = {
    getSheetByName: (n) => made[n] || null,
    insertSheet: (n) => (made[n] = { rows: [], header: null, getLastRow() { return (this.header ? 1 : 0) + this.rows.length; }, getRange(r) { return range(this, r); }, setFrozenRows() {}, setColumnWidth() {} }),
    getId: () => 'sheet-2'
  };
  const cache = new Map();
  const ctx = vm.createContext({ console, JSON, Math, Date, String, Number, Array, Object, RegExp, isFinite,
    SpreadsheetApp: { getActiveSpreadsheet: () => ss, openById: () => ss },
    PropertiesService: { getScriptProperties: () => ({ getProperty: () => null, setProperty() {} }) },
    CacheService: { getScriptCache: () => ({ get: (k) => cache.get(k) || null, put: (k, v) => cache.set(k, v) }) },
    LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock() {} }) },
    ContentService: { MimeType: { TEXT: 'text' }, createTextOutput: (x) => ({ text: x, setMimeType() { return this; } }) } });
  vm.runInContext(code, ctx);
  const r = ctx.doPost({ postData: { contents: JSON.stringify({ hub: 'beekeeper', v: 'web', events: [
    { t: 'page', d: 'desktop', section: 'task', page: 'task' },
    { t: 'feedback', d: 'phone', source: 'form', kind: 'An idea', page: 'task', section: 'task', rating: 5, text: 'Love the flow chart.' }
  ] }) } }).text;
  assert.equal(r, 'ok');
  assert.deepEqual(Object.keys(made).sort(), ['Events', 'Feedback']);
  assert.equal(made.Events.header[0], 'When'); assert.equal(made.Feedback.header[7], 'Feedback');
  assert.equal(made.Events.rows.length, 1); assert.equal(made.Feedback.rows.length, 1);
  assert.equal(made.Feedback.rows[0][7], 'Love the flow chart.');
});

/* ---------- setup(), on a fuller fake of Google Sheets ----------
   Tabs start at 26 columns and 1000 rows, like a new Google Sheet. As in Google's, a range or a column width
   outside a tab throws, so setup() must widen the Summary before it writes there. */
/* A project trigger as ScriptApp lists it. */
const trigger = (fn, source, type) => ({ getHandlerFunction: () => fn, getTriggerSourceId: () => source, getEventType: () => type });
function fakeBook(locale, names) {
  const tabs = new Map(), log = { inserts: [], colInserts: [], props: {}, flushed: 0, said: [], waits: [], released: 0, scriptLockFree: true, triggers: [], created: 0 };
  const key = (r, c) => r + ',' + c;
  const mkTab = (name) => {
    const t = {
      name, cols: 26, rows: 1000, cells: new Map(), formulas: new Map(), notes: new Map(), merges: [], widths: new Map(), heights: new Map(), frozen: 0, gridHidden: false,
      getParent() { return book; },
      getMaxColumns() { return this.cols; },
      insertColumnsAfter(after, n) {
        assert.ok(after >= 1 && after <= this.cols && n > 0, `insertColumnsAfter(${after}, ${n}) on a ${this.cols}-column tab`);
        log.colInserts.push([name, after, n]); this.cols += n;
      },
      inside(r, c, nr, nc) { if (r < 1 || c < 1 || r + nr - 1 > this.rows || c + nc - 1 > this.cols) throw new Error(`The coordinates of the range are outside the dimensions of the sheet (${name}: row ${r}, column ${c}, ${nr}x${nc} on ${this.cols} columns).`); },
      getRange(r, c, nr, nc) {
        if (typeof r === 'string' && /^[A-Z]+\d+$/.test(r)) { const a1 = /^([A-Z]+)(\d+)$/.exec(r); c = [...a1[1]].reduce((n, ch) => n * 26 + ch.charCodeAt(0) - 64, 0); r = +a1[2]; nr = 1; nc = 1; }
        else if (typeof r === 'string') { assert.match(r, /^[A-Z]+:[A-Z]+$/); r = 1; c = 1; nr = this.rows; nc = 1; }
        nr = nr || 1; nc = nc || 1; this.inside(r, c, nr, nc);
        const tab = this, rng = {
          setValues(v) { assert.equal(v.length, nr); v.forEach((row, i) => { assert.equal(row.length, nc); row.forEach((x, j) => tab.cells.set(key(r + i, c + j), x)); }); return rng; },
          setValue(x) { tab.cells.set(key(r, c), x); return rng; },
          setFormula(f) { assert.equal(nr * nc, 1, 'one cell per formula'); tab.formulas.set(key(r, c), f); return rng; },
          merge() { tab.merges.push([r, c, nr, nc]); return rng; },
          getValue() { return tab.cells.has(key(r, c)) ? tab.cells.get(key(r, c)) : ''; },
          getFormula() { return tab.formulas.get(key(r, c)) || ''; },
          getNote() { return tab.notes.get(key(r, c)) || ''; },
          setNote(n) { tab.notes.set(key(r, c), n); return rng; }
        };
        for (const m of ['setFontWeight', 'setBackground', 'setFontColor', 'setFontSize', 'setVerticalAlignment', 'setNumberFormat']) rng[m] = () => rng;
        return rng;
      },
      setFrozenRows(n) { this.frozen = n; },
      setColumnWidth(c, w) { this.inside(1, c, 1, 1); this.widths.set(c, w); },
      setRowHeight(r, h) { this.inside(r, 1, 1, 1); this.heights.set(r, h); },
      setHiddenGridlines(b) { this.gridHidden = b; },
      getLastRow() { let last = 0; for (const k of [...this.cells.keys(), ...this.formulas.keys()]) last = Math.max(last, +k.split(',')[0]); return last; },
      row(r) { const out = []; for (let c = 1; c <= this.cols; c++) if (this.cells.has(key(r, c))) out[c - 1] = this.cells.get(key(r, c)); return out; }
    };
    tabs.set(name, t);
    return t;
  };
  (names || ['Foglio1']).forEach(mkTab);
  const book = {
    getId: () => 'book-1',
    getSpreadsheetLocale: () => locale,
    getSheetByName: (n) => tabs.get(n) || null,
    insertSheet: (n, index) => { assert.ok(!tabs.has(n), 'a tab is never made twice: ' + n); log.inserts.push([n, index]); return mkTab(n); }
  };
  const cache = new Map();
  const ctx = vm.createContext({
    console: { log: (m) => log.said.push(String(m)) }, JSON, Math, Date, String, Number, Array, Object, RegExp, isFinite,
    SpreadsheetApp: { getActiveSpreadsheet: () => book, openById: (id) => { assert.equal(id, 'book-1'); return book; }, flush: () => { log.flushed++; } },
    PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => log.props[k] || null, setProperty: (k, v) => { log.props[k] = v; } }) },
    CacheService: { getScriptCache: () => ({ get: (k) => cache.get(k) || null, put: (k, v) => cache.set(k, v) }) },
    LockService: { getScriptLock: () => ({ tryLock: () => log.scriptLockFree, releaseLock() {} }), getDocumentLock: () => ({ waitLock: (ms) => { log.waits.push(ms); }, releaseLock: () => { log.released++; } }) },
    ContentService: { MimeType: { TEXT: 'text' }, createTextOutput: (x) => ({ text: x, getContent() { return x; }, setMimeType() { return this; } }) },
    ScriptApp: {
      EventType: { ON_FORM_SUBMIT: 'ON_FORM_SUBMIT', ON_EDIT: 'ON_EDIT' },
      getProjectTriggers: () => log.triggers.slice(),
      newTrigger: (fn) => ({ forSpreadsheet: (ss) => ({ onFormSubmit: () => ({ create: () => { log.created++; log.triggers.push(trigger(fn, ss.getId(), 'ON_FORM_SUBMIT')); } }) }) })
    }
  });
  vm.runInContext(code, ctx);
  vm.runInContext('Object.assign(globalThis, { HC })', ctx);
  return { ctx, tabs, log, book, tab: (n) => tabs.get(n) };
}
/* The nine Summary formulas, left to right: the cell in row 4 of each block (columns 1, 5, 9 … 33). */
const summaryFormulas = (B) => Array.from({ length: 9 }, (_, i) => B.tab('Summary').formulas.get('4,' + (1 + i * 4)));
/* A formula as setup() writes it: IFERROR around QUERY, with the sheet's argument separator outside the quotes. */
const formulaShape = (sep) => new RegExp(`^=IFERROR\\(QUERY\\((Events!A:L|Feedback!A:J)${sep} "([^"]+)"${sep} 1\\)${sep} "No data yet"\\)$`);
const TITLES = ['Pages opened', 'Sections (by page opens)', 'Menus opened', 'Quick-Self Help: how it is opened', 'Quick-Self Help: top searches', 'Searches with no results (gaps to fill)', 'Answers opened', 'Feedback: average rating per page', 'Was this page helpful?'];

test('setup on a new sheet (26 columns, Italian locale): the Summary is widened to 35 columns before anything is written, and the tabs are made once', () => {
  const B = fakeBook('it_IT');
  B.ctx.setup();
  assert.deepEqual(B.log.inserts, [['Events', undefined], ['Feedback', undefined], ['Summary', 0]]);
  assert.deepEqual(B.log.colInserts, [['Summary', 26, 9]]);
  assert.equal(B.tab('Summary').cols, 35);
  assert.equal(B.tab('Events').cols, 26, 'Events and Feedback fit in 26 columns: no columns added');
  /* (Arrays made inside the script's sandbox are copied before comparing: they come from another realm.) */
  assert.deepEqual(B.tab('Events').row(1), [...B.ctx.HC.EVENT_COLS]);
  assert.deepEqual(B.tab('Feedback').row(1), [...B.ctx.HC.FEEDBACK_COLS]);
  assert.equal(B.tab('Events').frozen, 1);
  const S = B.tab('Summary');
  /* Every block: a title over 3 merged columns in row 3, its formula in row 4, then a narrow gap column. */
  TITLES.forEach((t, i) => { const col = 1 + i * 4; assert.equal(S.cells.get('3,' + col), t); assert.ok(S.merges.some((m) => m.join() === [3, col, 1, 3].join()), 'merged title ' + t); });
  assert.equal(S.cells.get('1,1'), 'Beekeeper Hub  ·  Usage and feedback');
  assert.ok(S.merges.some((m) => m.join() === '1,1,1,3') && S.merges.some((m) => m.join() === '2,1,1,3'));
  assert.equal(Math.max(...S.widths.keys()), 35, 'the last table ends on column 35');
  assert.equal(S.widths.get(33), 255); assert.equal(S.widths.get(34), 115); assert.equal(S.widths.get(35), 118); assert.equal(S.widths.get(32), 18);
  assert.equal(S.frozen, 3); assert.equal(S.gridHidden, true);
  assert.equal(B.tab('Foglio1').cells.size + B.tab('Foglio1').formulas.size, 0, 'the sheet\'s own first tab is left alone');
  assert.equal(B.log.props.SHEET_ID, 'book-1');
  assert.equal(B.log.flushed, 1);
  assert.deepEqual(B.log.said, ['Tracker ready. Locale it-IT, 9 summary tables.']);
});

test('setup writes Italian (it_IT) formulas with ";" and US (en_US) formulas with ",": the commas inside each QUERY never change', () => {
  const it = fakeBook('it_IT'), us = fakeBook('en_US');
  it.ctx.setup(); us.ctx.setup();
  const fi = summaryFormulas(it), fu = summaryFormulas(us);
  const qi = fi.map((f) => { const m = formulaShape(';').exec(f); assert.ok(m, 'it_IT: ' + f); return [m[1], m[2]]; });
  const qu = fu.map((f) => { const m = formulaShape(',').exec(f); assert.ok(m, 'en_US: ' + f); return [m[1], m[2]]; });
  assert.deepEqual(qi, qu, 'the same range and the same QUERY text in both locales');
  assert.ok(fu.every((f) => !f.includes(';')), 'no ";" anywhere in a US formula');
  assert.ok(qi.every(([, q]) => !q.includes(';')), 'no ";" ever goes inside a QUERY');
  /* Outside the quoted QUERY text, an Italian formula has no comma at all: exactly three ";" separators. */
  assert.ok(fi.every((f) => { const outside = f.replace(/"[^"]*"/g, '""'); return !outside.includes(',') && (outside.match(/;/g) || []).length === 3; }));
  /* The QUERY text keeps every one of its own commas (select lists, group by, labels). */
  assert.equal(qi[0][1], "select D, count(D) where B = 'page' and D <> '' group by D order by count(D) desc label D 'Page', count(D) 'Opens'");
  assert.equal(qi[4][1], "select G, count(G), avg(H) where B = 'qsh_search' group by G order by count(G) desc limit 100 label G 'Searched for', count(G) 'Times', avg(H) 'Results (avg)'");
  assert.equal(qi[8][1], "select D, G, count(G) where B = 'page' and G <> '' group by D, G order by D label D 'Page', G 'Answer', count(G) 'Times'");
  assert.deepEqual(qi.map(([r]) => r), [...Array(7).fill('Events!A:L'), 'Feedback!A:J', 'Feedback!A:J']);
  assert.equal(fi[0], "=IFERROR(QUERY(Events!A:L; \"select D, count(D) where B = 'page' and D <> '' group by D order by count(D) desc label D 'Page', count(D) 'Opens'\"; 1); \"No data yet\")");
  assert.equal(fu[0], "=IFERROR(QUERY(Events!A:L, \"select D, count(D) where B = 'page' and D <> '' group by D order by count(D) desc label D 'Page', count(D) 'Opens'\", 1), \"No data yet\")");
  assert.deepEqual(us.log.said, ['Tracker ready. Locale en-US, 9 summary tables.']);
  /* Other locales follow their decimal mark the same way. */
  for (const [loc, sep] of [['de_DE', ';'], ['fr_FR', ';'], ['en_GB', ',']]) {
    const B = fakeBook(loc); B.ctx.setup();
    assert.ok(summaryFormulas(B).every((f) => formulaShape(sep).test(f)), loc);
  }
});

test('setup is safe to run again, and widens a Summary tab that is already there', () => {
  const B = fakeBook('it_IT');
  B.ctx.setup();
  const first = summaryFormulas(B);
  B.ctx.setup();
  assert.deepEqual(B.log.colInserts, [['Summary', 26, 9]], 'no columns added the second time');
  assert.equal(B.tab('Summary').cols, 35);
  assert.deepEqual(summaryFormulas(B), first);
  assert.equal(B.log.inserts.length, 3, 'no tab made twice');
  /* A Summary tab someone already made (26 columns) is widened too, not replaced. */
  const C = fakeBook('en_US', ['Foglio1', 'Summary']);
  C.ctx.setup();
  assert.deepEqual(C.log.inserts, [['Events', undefined], ['Feedback', undefined]]);
  assert.deepEqual(C.log.colInserts, [['Summary', 26, 9]]);
  assert.ok(summaryFormulas(C).every((f) => formulaShape(',').test(f)));
});

test('after setup, the hub\'s rows land under the headers in Events and Feedback', () => {
  const B = fakeBook('it_IT');
  B.ctx.setup();
  const r = B.ctx.doPost({ postData: { contents: JSON.stringify({ hub: 'beekeeper', v: 'file', events: [
    { t: 'page', d: 'phone', section: 'task', page: 'task' },
    { t: 'feedback', d: 'phone', source: 'page', page: 'task', section: 'task', rating: 'helpful' }
  ] }) } }).text;
  assert.equal(r, 'ok');
  assert.deepEqual(B.tab('Events').row(2).slice(1), ['page', 'task', 'task', '', '', '', '', '', '', 'phone', 'file']);
  assert.deepEqual(B.tab('Feedback').row(2).slice(1), ['page', 'task', 'task', '', '', 'helpful', '', 'phone', 'file']);
  assert.ok(B.tab('Events').row(2)[0] instanceof Date, 'the collector stamps the time');
});

/* ---------- the hub (src/track.js), the Google Form and the collector, end to end ----------
   The hub posts its JSON envelope, URL-encoded, under the form's one field. Google Forms keeps the field's value in
   the "Hub submission" cell of the tracker's response tab, and the submit trigger (onHubFormSubmit) hands it to
   doPost. Nothing here reaches Google: fetch is a fake that keeps what would be sent. */
const SITE = JSON.parse(readFileSync(join(ROOT, 'content/site.json'), 'utf8'));
const FORM = SITE.analytics.form, FIELD = SITE.analytics.field;
const TRACK = readFileSync(join(ROOT, 'src/track.js'), 'utf8');

/* The hub's tracker in a fake browser. o.fetch decides what the network does; by default every request "goes"
   and gets an opaque answer, as a no-cors request does. */
function hubTracker(opts) {
  const o = opts || {}, sent = [], listeners = {}, timers = [];
  const nav = Object.assign({ onLine: true, sendBeacon: () => { throw new Error('sendBeacon must never be used'); } }, o.nav || {});
  const win = {
    BH: { data: { site: { analytics: o.cfg === undefined ? { form: FORM, field: FIELD } : o.cfg } }, variant: o.variant || 'web' },
    navigator: nav,
    fetch: (url, x) => { sent.push(Object.assign({ url }, x)); return o.fetch ? o.fetch(url, x) : Promise.resolve({ type: 'opaque', status: 0 }); },
    AbortController,
    document: { addEventListener: (t, f) => { listeners['doc:' + t] = f; }, visibilityState: 'visible' },
    addEventListener: (t, f) => { listeners[t] = f; },
    innerWidth: o.width || 1366
  };
  vm.runInNewContext(TRACK, { window: win, setTimeout: (f, ms) => { timers.push({ f, ms }); return timers.length; }, clearTimeout() {} });
  return { BH: win.BH, sent, listeners, timers, nav };
}
/* What Google Forms keeps from one request: the field's value, decoded as a server decodes a form. */
const fieldOf = (s) => { const p = new URLSearchParams(s.body); assert.deepEqual([...p.keys()], [FIELD], 'one field only'); return p.get(FIELD); };
const envelope = (s) => JSON.parse(fieldOf(s));
/* The tracker with its response tab, set up as on the live sheet: Italian locale, "Hub intake" linked to the form. */
function tracker() {
  const B = fakeBook('it_IT', ['Foglio1', 'Hub intake']);
  B.ctx.setup();
  const tab = B.tab('Hub intake');
  tab.cells.set('1,1', 'Informazioni cronologiche'); tab.cells.set('1,2', 'Hub submission');
  /* One form response: Google writes the row, then the trigger runs with the row's range and named values. */
  B.submit = (value, extra) => {
    const row = tab.getLastRow() + 1;
    tab.cells.set(row + ',1', new Date()); tab.cells.set(row + ',2', value);
    B.ctx.onHubFormSubmit(Object.assign({ range: { getSheet: () => tab, getRow: () => row }, namedValues: { 'Informazioni cronologiche': ['18/12/2026 10.00.00'], 'Hub submission': [value] } }, extra || {}));
    return row;
  };
  B.note = (row) => tab.notes.get(row + ',2') || '';
  B.rows = (name) => { const t = B.tab(name), out = []; for (let r = 2; r <= t.getLastRow(); r++) out.push(t.row(r)); return out; };
  return B;
}

test('the hub\'s only client config is the form\'s public responder address and its field', () => {
  assert.deepEqual(Object.keys(SITE.analytics).sort(), ['about', 'field', 'form']);
  assert.equal(FORM, 'https://docs.google.com/forms/d/e/1FAIpQLScJ3wYBFK1YSHdL4Mo50mlEo2eXxlFKGmqTAqBiJvT-9btdMg/formResponse');
  assert.equal(FIELD, 'entry.1946183020');
  assert.ok(!/spreadsheets|script\.google|macros|\/exec\b/.test(JSON.stringify(SITE)), 'no sheet, script or web-app address in the hub');
});

test('one way out: a URL-encoded POST of the envelope under the form\'s field, no credentials, no referrer, no beacon', () => {
  const H = hubTracker();
  assert.equal(H.BH.track.on, true); assert.equal(H.BH.track.can, true); assert.equal(H.BH.track.votes, true);
  H.BH.track('page', { section: 'troubleshooting', page: 'link-pdf' });
  H.BH.track.flush();
  assert.equal(H.sent.length, 1);
  const s = H.sent[0];
  assert.equal(s.url, FORM);
  assert.equal(s.method, 'POST'); assert.equal(s.mode, 'no-cors'); assert.equal(s.credentials, 'omit'); assert.equal(s.referrerPolicy, 'no-referrer');
  assert.equal(s.headers['Content-Type'], 'application/x-www-form-urlencoded;charset=UTF-8');
  assert.ok(s.body.startsWith(FIELD + '=') && !s.body.includes('+') && !/[\s"{}]/.test(s.body), 'percent-encoded, one field');
  const env = envelope(s);
  assert.deepEqual(Object.keys(env), ['hub', 'v', 'events']);
  assert.equal(env.hub, 'beekeeper'); assert.equal(env.v, 'web');
  assert.deepEqual(env.events, [{ t: 'page', d: 'desktop', section: 'troubleshooting', page: 'link-pdf' }]);
  /* The one-file HTML says so */
  const F = hubTracker({ variant: 'file' });
  F.BH.track('section', { section: 'rate' }); F.BH.track.flush();
  assert.equal(envelope(F.sent[0]).v, 'file');
});

test('end to end: the hub\'s requests go through the form row and the trigger into Events and Feedback, once each', async () => {
  const H = hubTracker(), B = tracker();
  H.BH.track('page', { section: 'troubleshooting', page: 'link-pdf', part: 'muse' });
  H.BH.track('section', { section: 'rate' });
  H.BH.track('qsh_open', { via: 'ctrl-f' });
  H.BH.track.search('My email is jane.doe@example.com, Gemini link broke', 4, 'e-gemini-link', 'ctrl-f');
  H.BH.track.searchNow('ctrl-f');
  H.BH.track('qsh_answer', { answer: 'e-gemini-link', via: 'ctrl-f' });
  H.BH.track.flush();
  /* Send feedback (src/pages.js: a rating, or '' when none is picked) and "Was this page helpful?" (src/main.js) */
  assert.equal(await H.BH.sendFeedback({ source: 'form', kind: 'Something is missing', page: 'rubric', section: 'rate', rating: 4, text: 'More examples please, mail me at jane@example.org or call +44 7700 900123' }), 'sent');
  assert.equal(await H.BH.sendFeedback({ source: 'form', kind: 'An idea', page: 'task', section: 'task', rating: '', text: '=HYPERLINK("http://bad","click") add a video' }), 'sent');
  assert.equal(await H.BH.sendFeedback({ source: 'page', page: 'reset', section: 'troubleshooting', rating: 'helpful' }), 'sent');
  assert.equal(await H.BH.sendFeedback({ source: 'page', page: 'reset', section: 'troubleshooting', rating: 'not helpful' }), 'sent');
  assert.equal(await H.BH.sendFeedback({ source: 'page', page: 'reset', section: 'troubleshooting', text: 'Missing the Dots steps, ask @Sam.T-QM' }), 'sent');
  assert.equal(H.sent.length, 6, 'one batch of usage counts, then each feedback in its own request');
  const rows = H.sent.map((s) => B.submit(fieldOf(s)));
  assert.ok(rows.every((r) => B.note(r) === 'Processed'));
  const cells = (row) => Array.from(row).slice(1);
  assert.deepEqual(B.rows('Events').map(cells), [
    ['page', 'troubleshooting', 'link-pdf', 'muse', '', '', '', '', '', 'desktop', 'web'],
    ['section', 'rate', '', '', '', '', '', '', '', 'desktop', 'web'],
    ['qsh_open', '', '', '', 'ctrl-f', '', '', '', '', 'desktop', 'web'],
    ['qsh_search', '', '', '', 'ctrl-f', 'my email is [email], gemini link broke', 4, 'e-gemini-link', '', 'desktop', 'web'],
    ['qsh_answer', '', '', '', 'ctrl-f', '', '', '', 'e-gemini-link', 'desktop', 'web']
  ]);
  assert.deepEqual(B.rows('Feedback').map(cells), [
    ['form', 'rate', 'rubric', 'Something is missing', 4, '', 'More examples please, mail me at [email] or call [number]', 'desktop', 'web'],
    ['form', 'task', 'task', 'An idea', '', '', '\'=HYPERLINK("[link] add a video', 'desktop', 'web'],
    ['page', 'troubleshooting', 'reset', '', '', 'helpful', '', 'desktop', 'web'],
    ['page', 'troubleshooting', 'reset', '', '', 'not helpful', '', 'desktop', 'web'],
    ['page', 'troubleshooting', 'reset', '', '', '', 'Missing the Dots steps, ask [name]', 'desktop', 'web']
  ]);
  /* Accents, emoji, quotes and backslashes survive the round trip exactly as cleaned. */
  const text = 'Ça marche très bien, grazie! Größe ünïcödé 😀 “quotes” "plain" \\back\\slash';
  await H.BH.sendFeedback({ source: 'form', kind: 'An idea', page: 'general', rating: 5, text });
  const last = H.sent[H.sent.length - 1];
  assert.equal(envelope(last).events[0].text, H.BH.clean(text));
  B.submit(fieldOf(last));
  assert.equal(B.rows('Feedback').pop()[7], H.BH.clean(text));
});

test('Send feedback says what happened, never more: sent, offline, failed, blocked (Claude version), off', async () => {
  const fb = { source: 'form', kind: 'An idea', page: 'general', rating: 5, text: 'Hello' };
  /* sent: one request, with the feedback alone (usage counts waiting in the queue are not mixed in) */
  const H = hubTracker();
  H.BH.track('page', { section: 'help', page: 'feedback' });
  assert.equal(await H.BH.sendFeedback(fb), 'sent');
  assert.equal(H.sent.length, 1);
  assert.deepEqual(envelope(H.sent[0]).events.map((e) => e.t), ['feedback']);
  /* offline: nothing is tried */
  const O = hubTracker({ nav: { onLine: false } });
  assert.equal(await O.BH.sendFeedback(fb), 'offline'); assert.equal(O.sent.length, 0);
  /* failed: one try, no retry behind the CB's back */
  const X = hubTracker({ fetch: () => Promise.reject(new TypeError('Failed to fetch')) });
  assert.equal(await X.BH.sendFeedback(fb), 'failed'); assert.equal(X.sent.length, 1);
  /* went offline during the request */
  const Y = hubTracker({ fetch: () => { Y.nav.onLine = false; return Promise.reject(new TypeError('Failed to fetch')); } });
  assert.equal(await Y.BH.sendFeedback(fb), 'offline');
  /* too slow: given up after 20 seconds, as a failure */
  const T = hubTracker({ fetch: (u, x) => new Promise((_, no) => x.signal.addEventListener('abort', () => no(new Error('aborted')))) });
  const slow = T.BH.sendFeedback(fb);
  const giveUp = T.timers.find((t) => t.ms === 20000);
  assert.ok(giveUp, 'a 20-second limit'); giveUp.f();
  assert.equal(await slow, 'failed');
  /* the Claude version: the same Send feedback, no usage counts, no helpful votes; a refused request is "blocked" */
  const C = hubTracker({ variant: 'artifact', fetch: () => Promise.reject(new TypeError('Refused to connect: Content Security Policy')) });
  assert.equal(C.BH.track.on, false); assert.equal(C.BH.track.can, true); assert.equal(C.BH.track.votes, false);
  C.BH.track('page', { section: 'home', page: 'home' }); C.BH.track.flush();
  assert.equal(C.sent.length, 0, 'no usage counts from the Claude version');
  assert.equal(await C.BH.sendFeedback(fb), 'blocked');
  /* … and if Claude lets it through, it is sent, marked as the Claude version */
  const C2 = hubTracker({ variant: 'artifact' });
  assert.equal(await C2.BH.sendFeedback(fb), 'sent'); assert.equal(envelope(C2.sent[0]).v, 'artifact');
  /* off: no form, or anything that is not the public formResponse address and an entry key */
  for (const cfg of [{}, { form: '', field: '' }, { form: FORM }, { field: FIELD }, { form: FORM.replace('formResponse', 'viewform'), field: FIELD },
    { form: FORM.replace('https:', 'http:'), field: FIELD }, { form: 'https://example.com/forms/d/e/1FAIpQLScJ3wYBFK1YSHdL4Mo50mlEo2eXxlFKGmqTAqBiJvT/formResponse', field: FIELD }, { form: FORM, field: 'entry.x' }, { endpoint: 'https://collector.test/exec' }]) {
    const Z = hubTracker({ cfg });
    assert.equal(await Z.BH.sendFeedback(fb), 'off', JSON.stringify(cfg));
    Z.BH.track('page', { section: 'home', page: 'home' }); Z.BH.track.flush();
    assert.equal(Z.sent.length, 0); assert.equal(Z.BH.track.can, false); assert.equal(Z.BH.track.votes, false);
  }
});

test('usage counts: bounded batches, kept while offline, sent once back online, never twice; browsers that ask not to be tracked send none', async () => {
  const HC = load().ctx.HC;
  /* 120 searches heavy to encode (quotes, accents, emoji): split so every request stays small */
  const H = hubTracker();
  for (let i = 0; i < 120; i++) H.BH.track('qsh_search', { q: `${'"'.repeat(68)}é😀 ${i}`, n: 1, via: 'page' });
  H.BH.track.flush();
  /* each quote encodes to 6 characters: the size limit, not the 40-event cap, splits these */
  assert.ok(H.sent.length >= 5, H.sent.length + ' requests');
  assert.ok(H.sent.some((s) => JSON.parse(fieldOf(s)).events.length < 40), 'split by size');
  const got = [];
  for (const s of H.sent) {
    assert.ok(s.body.length <= 16000, 'encoded body ' + s.body.length);
    const json = fieldOf(s);
    assert.ok(json.length <= HC.MAX_BODY && json.length < 50000, 'fits the collector and one sheet cell');
    const env = JSON.parse(json);
    assert.ok(env.events.length <= 40);
    got.push(...env.events.map((e) => e.q));
  }
  assert.equal(got.length, 120); assert.equal(new Set(got).size, 120, 'each event once');
  assert.ok(got.every((q, i) => q.endsWith(' ' + i)), 'in order');
  /* offline: nothing sent, kept; the connection comes back: all of it goes, once */
  const O = hubTracker({ nav: { onLine: false } });
  O.BH.track('page', { section: 'home', page: 'home' }); O.BH.track('section', { section: 'rate' });
  O.BH.track.flush();
  assert.equal(O.sent.length, 0);
  assert.ok(O.timers.some((t) => t.ms === 15000), 'tries again later');
  O.nav.onLine = true; O.listeners.online();
  assert.equal(O.sent.length, 1); assert.deepEqual(envelope(O.sent[0]).events.map((e) => e.t), ['page', 'section']);
  O.BH.track.flush(); O.listeners.online();
  assert.equal(O.sent.length, 1, 'never twice');
  /* the page is closing: at most 3 requests, kept alive */
  const U = hubTracker();
  for (let i = 0; i < 120; i++) U.BH.track('qsh_search', { q: `${'"'.repeat(68)}é😀 ${i}`, n: 1, via: 'page' });
  U.listeners.pagehide();
  assert.ok(U.sent.length >= 1 && U.sent.length <= 3); assert.ok(U.sent.every((s) => s.keepalive === true && s.credentials === 'omit'));
  /* Do Not Track or Global Privacy Control: no usage counts, but feedback a CB writes and sends still goes */
  for (const nav of [{ doNotTrack: '1' }, { globalPrivacyControl: true }]) {
    const D = hubTracker({ nav });
    assert.equal(D.BH.track.on, false); assert.equal(D.BH.track.votes, true);
    D.BH.track('page', { section: 'home', page: 'home' }); D.BH.track.flush();
    assert.equal(D.sent.length, 0);
    assert.equal(await D.BH.sendFeedback({ source: 'form', text: 'Explicit feedback' }), 'sent');
    assert.equal(D.sent.length, 1);
  }
});

test('the form adapter (onHubFormSubmit): each row once, junk marked Ignored, nothing logged, the lock always released', () => {
  const B = tracker(), env = (events) => JSON.stringify({ hub: 'beekeeper', v: 'web', events });
  const said = B.log.said.length;
  const ok = B.submit(env([{ t: 'feedback', d: 'phone', source: 'form', page: 'general', rating: 5, text: 'BK-adapter-check' }]));
  assert.equal(B.note(ok), 'Processed'); assert.equal(B.rows('Feedback').length, 1);
  /* the same row again (a trigger fired twice): not written twice */
  B.ctx.onHubFormSubmit({ range: { getSheet: () => B.tab('Hub intake'), getRow: () => ok }, namedValues: { 'Hub submission': ['x'] } });
  assert.equal(B.rows('Feedback').length, 1);
  /* junk: marked Ignored, nothing written */
  for (const junk of ['{oops', '{"hub":"other","events":[{"t":"page","page":"home"}]}', 'hello', '  ', '{' + 'x'.repeat(B.ctx.HC.MAX_BODY + 5) + '}', env([{ t: 'drop_table' }])]) {
    const r = B.submit(junk);
    assert.equal(B.note(r), 'Ignored', junk.slice(0, 30));
  }
  /* a cell holding a formula is never run through */
  const tab = B.tab('Hub intake'), fr = tab.getLastRow() + 1;
  tab.cells.set(fr + ',2', env([{ t: 'page', page: 'home' }])); tab.formulas.set(fr + ',2', '=IMPORTXML("http://bad")');
  B.ctx.onHubFormSubmit({ range: { getSheet: () => tab, getRow: () => fr }, namedValues: { 'Hub submission': ['x'] } });
  assert.equal(B.note(fr), 'Ignored');
  assert.equal(B.rows('Events').length, 0);
  /* not ours: another question, the header row, another spreadsheet, a tab whose B1 isn't "Hub submission" */
  const before = JSON.stringify([...tab.notes]);
  const row = B.submit(env([{ t: 'page', page: 'home' }]), { namedValues: { Other: ['x'] } });
  B.ctx.onHubFormSubmit({ range: { getSheet: () => tab, getRow: () => 1 }, namedValues: { 'Hub submission': ['x'] } });
  const other = { getParent: () => ({ getId: () => 'another-book' }), getRange: tab.getRange.bind(tab) };
  B.ctx.onHubFormSubmit({ range: { getSheet: () => other, getRow: () => row }, namedValues: { 'Hub submission': ['x'] } });
  assert.equal(JSON.stringify([...tab.notes]), before, 'left alone');
  tab.cells.set('1,2', 'Something else');
  B.ctx.onHubFormSubmit({ range: { getSheet: () => tab, getRow: () => row }, namedValues: { 'Hub submission': ['x'] } });
  assert.equal(B.note(row), ''); tab.cells.set('1,2', 'Hub submission');
  assert.equal(B.rows('Events').length, 0);
  /* busy (the per-minute limit or the script lock): it throws, leaves no note, and the row can be run again */
  B.log.scriptLockFree = false;
  const busy = B.tab('Hub intake').getLastRow() + 1;
  assert.throws(() => B.submit(env([{ t: 'page', page: 'home' }])), new RegExp(`row ${busy} \\(busy\\)`));
  assert.equal(B.note(busy), '');
  B.log.scriptLockFree = true;
  B.ctx.onHubFormSubmit({ range: { getSheet: () => tab, getRow: () => busy }, namedValues: { 'Hub submission': ['x'] } });
  assert.equal(B.note(busy), 'Processed'); assert.equal(B.rows('Events').length, 1);
  /* every run waited for the document lock (25 s) and let it go; nothing was logged */
  assert.ok(B.log.waits.length > 5 && B.log.waits.every((ms) => ms === 25000));
  assert.equal(B.log.released, B.log.waits.length);
  assert.equal(B.log.said.length, said, 'the adapter never logs');
});

test('enableHubIntake: one submission trigger for the bound tracker, never two', () => {
  const B = fakeBook('it_IT', ['Foglio1']);
  assert.throws(() => B.ctx.enableHubIntake(), /Run setup in the tracker first/);
  B.ctx.setup();
  assert.throws(() => B.ctx.enableHubIntake(), /Check the linked response tab/);
  const tab = B.book.insertSheet('Hub intake');
  tab.cells.set('1,2', 'Timestamp');
  assert.throws(() => B.ctx.enableHubIntake(), /Check the linked response tab/);
  tab.cells.set('1,2', 'Hub submission');
  /* other triggers don't count */
  B.log.triggers.push(trigger('onHubFormSubmit', 'another-book', 'ON_FORM_SUBMIT'), trigger('somethingElse', 'book-1', 'ON_FORM_SUBMIT'), trigger('onHubFormSubmit', 'book-1', 'ON_EDIT'));
  B.ctx.enableHubIntake();
  assert.equal(B.log.created, 1);
  assert.equal(B.log.said[B.log.said.length - 1], 'Hub intake is active for this tracker.');
  B.ctx.enableHubIntake();
  assert.equal(B.log.created, 1, 'already there: not made again');
  B.log.triggers.push(trigger('onHubFormSubmit', 'book-1', 'ON_FORM_SUBMIT'));
  assert.throws(() => B.ctx.enableHubIntake(), /Duplicate submission triggers/);
});

test('the hub\'s own feedback words, event types and ids are all ones the collector accepts', () => {
  const S = load(), HC = S.ctx.HC, src = (f) => readFileSync(join(ROOT, 'src', f), 'utf8');
  /* "What is it about?" on Send feedback */
  const kinds = [...(/const kinds = \[([^\]]+)\]/.exec(src('pages.js')) || [, ''])[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
  assert.deepEqual(kinds, [...HC.KINDS]);
  /* "Was this page helpful?" */
  const hf = [...src('main.js').matchAll(/data-hf="([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(hf, ['helpful', 'not helpful']);
  /* Every event type the hub sends */
  const types = new Set([...['main.js', 'faq.js', 'track.js'].map(src).join('\n').matchAll(/\btrack\('([a-z_]+)'/g)].map((m) => m[1]));
  types.add('feedback');
  assert.ok(types.size >= 6 && [...types].every((t) => HC.TYPES.includes(t)), [...types].join());
  /* How Quick-Self Help is opened, and the 409 answers' ids: all kept by the collector's id check */
  for (const via of ['header', 'home', 'tab', 'link', 'key', 'ctrl-f', 'page']) assert.equal(S.ctx.id_(via), via);
  const faq = JSON.parse(readFileSync(join(ROOT, 'content/faq.json'), 'utf8'));
  assert.ok(faq.entries.length > 400 && faq.entries.every((e) => S.ctx.id_(e.id) === e.id && S.ctx.id_('faq-' + e.id) === 'faq-' + e.id));
});

test('redaction: the collector gives the same text as the hub, cleaning twice changes nothing, and no cell becomes a formula', () => {
  const H = hubTracker({ cfg: {} }), S = load();
  const guard = (t) => (/^[=+\-@]/.test(t) ? "'" + t : t);
  const corpus = [
    'jane.doe+tag@mail.example.org wrote', 'see https://muse.ai/s/abc?x=1&y=2 and www.example.com/p', '@Sam.T-QM please help', 'hey @here',
    'uuid 123e4567-e89b-12d3-a456-426614174000 done', 'hex 0123456789abcdef0123 and 5f2b0c9e8d7a6b5c4d3e2f10', 'alnum ab12cd34ef56gh78ij90kl12 end',
    'phone +1 (555) 123-4567 or 07700 900123', 'order 123456 and 1234', 'fullwidth \uff11\uff12\uff13\uff14\uff15\uff16\uff17 digits',
    'zero\u200bwidth\u00a0space\u0007bell', 'model_a_turn1_file1 naming', '=SUM(A1:A9)', '+44 20 7946 0958', '-negative start',
    'x'.repeat(200) + ' tail', 'word '.repeat(300), '"quoted" and \\back\\slash'
  ];
  for (const s of corpus) for (const max of [80, 1000]) {
    const hub = H.BH.clean(s, max), col = S.ctx.clean(s, max);
    assert.equal(col, guard(hub), `${max}: ${s.slice(0, 40)}`);
    assert.equal(S.ctx.clean(hub, max), col, `twice: ${s.slice(0, 40)}`);
    assert.ok(!/^[=+\-@]/.test(col));
    assert.ok(col.length <= max + 1);
  }
  assert.equal(S.ctx.clean('fullwidth \uff11\uff12\uff13\uff14\uff15\uff16\uff17 digits'), 'fullwidth [number] digits');
  assert.equal(S.ctx.clean('zero\u200bwidth\u00a0space\u0007bell'), 'zero width space bell');
});
