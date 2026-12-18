/**
 * Beekeeper Hub · private usage counts and feedback, for the hub's admins only.
 *
 * The hub (src/track.js) sends small anonymous batches here once content/site.json → analytics.endpoint holds this
 * script's web-app address. This script checks every field again, redacts common identifiers, and writes
 * the rows to this Google Sheet. Only people the Sheet is shared with can see them: the Sheet is the admin view.
 *
 *   Events     one row per page or menu opened, Quick-Self Help opened, search (once the typing pauses), answer opened
 *   Feedback   the Send feedback form (rating 1 to 5, what it's about, the words) and "Was this page helpful?"
 *   Summary    live tables: most opened pages and sections, how Quick-Self Help is opened, top searches, searches
 *              with no results, answers opened, and feedback per page
 *
 * No user account or IP fields are stored. The server records when each batch arrives.
 * Text is shortened and common identifiers are masked. Free text can still contain personal information.
 *
 * Set up (5 minutes): see support/README.md, "Private usage counts and feedback".
 */

const HC = {
  TABS: { events: 'Events', feedback: 'Feedback', summary: 'Summary' },
  EVENT_COLS: ['When', 'Type', 'Section', 'Page', 'Part of the page', 'How', 'Searched for', 'Results', 'Top answer', 'Answer opened', 'Device', 'Version'],
  FEEDBACK_COLS: ['When', 'From', 'Section', 'Page', 'About', 'Rating (1 to 5)', 'Helpful?', 'Feedback', 'Device', 'Version'],
  TYPES: ['page', 'section', 'qsh_open', 'qsh_search', 'qsh_answer', 'feedback'],
  KINDS: ['Something is unclear', 'Something is wrong or out of date', 'Something is missing', 'An idea'],
  WIDTHS: { events: [140, 90, 110, 130, 150, 80, 260, 70, 160, 160, 80, 70], feedback: [140, 70, 110, 130, 200, 110, 100, 420, 80, 70] },
  MAX_BODY: 64000, MAX_BATCH: 40, MAX_PER_MINUTE: 900, SEARCH: 80, TEXT: 1000
};

/* ---------- the web app ---------- */
function doPost(e) {
  try {
    const raw = e && e.postData && typeof e.postData.contents === 'string' ? e.postData.contents : '';
    if (!raw || raw.length > HC.MAX_BODY) return reply_('ignored');
    let body;
    try { body = JSON.parse(raw); } catch (err) { return reply_('ignored'); }
    if (!body || body.hub !== 'beekeeper' || !Array.isArray(body.events)) return reply_('ignored');
    const events = body.events.slice(0, HC.MAX_BATCH);
    const out = rowsFor(body, events, new Date());
    if (!out.events.length && !out.feedback.length) return reply_('ignored');
    const lock = LockService.getScriptLock();
    if (!lock.tryLock(10000)) return reply_('busy');
    try {
      if (!underLimit_(events.length)) return reply_('busy');
      const ss = sheet_();
      if (out.events.length) append_(tabOf_(ss, 'events'), out.events);
      if (out.feedback.length) append_(tabOf_(ss, 'feedback'), out.feedback);
    } finally { lock.releaseLock(); }
    return reply_('ok');
  } catch (err) {
    return reply_('error');
  }
}

/* Opening the address in a browser only says it works: it never shows any data. */
function doGet() { return reply_('Beekeeper Hub collector: working'); }

function reply_(t) { return ContentService.createTextOutput(String(t)).setMimeType(ContentService.MimeType.TEXT); }

/* ---------- checking what arrives ---------- */
/* The same cleaning as the hub's: no emails, links, handles, long numbers or IDs; no control characters; cut to size. */
function clean(s, max) {
  let t = String(s == null ? '' : s);
  try { t = t.normalize('NFKC'); } catch (err) { /* keep as is */ }
  t = t.replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff]/g, ' ')
    .replace(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, '[email]')
    .replace(/\b(?:https?:\/\/|www\.)\S+/gi, '[link]')
    .replace(/(^|\s)@[\w.-]{2,}/g, '$1[name]')
    .replace(/\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/gi, '[id]')
    .replace(/\b(?=[0-9a-f]*\d)[0-9a-f]{16,}\b/gi, '[id]')
    .replace(/\b(?=[a-z0-9]*\d)(?=[a-z0-9]*[a-z])[a-z0-9]{20,}\b/gi, '[id]')
    .replace(/\+?\d[\d\s().-]{6,}\d/g, '[number]')
    .replace(/\b\d{5,}\b/g, '[number]')
    .replace(/\s+/g, ' ').trim();
  const m = max || HC.TEXT;
  if (t.length > m) { t = t.slice(0, m); const sp = t.lastIndexOf(' '); if (sp > m * 0.6) t = t.slice(0, sp); }
  /* A cell that starts with = + - or @ would be read as a formula: keep it as text. */
  return /^[=+\-@]/.test(t) ? "'" + t : t;
}
function id_(s) { s = String(s == null ? '' : s); return /^[a-z0-9][a-z0-9-]{0,59}$/.test(s) ? s : ''; }
function oneOf_(s, list) { return list.indexOf(s) >= 0 ? s : ''; }

/* The rows to write, from one batch. Anything unknown or malformed is left out. */
function rowsFor(body, events, now) {
  const v = oneOf_(String(body.v || ''), ['web', 'file']) || 'other';
  const out = { events: [], feedback: [] };
  for (const ev of events) {
    if (!ev || typeof ev !== 'object') continue;
    const type = oneOf_(String(ev.t || ''), HC.TYPES);
    if (!type) continue;
    const d = oneOf_(String(ev.d || ''), ['phone', 'desktop']);
    if (type === 'feedback') {
      const r = String(ev.rating == null ? '' : ev.rating);
      const rating = /^[1-5]$/.test(r) ? +r : '';
      const helpful = oneOf_(r, ['helpful', 'not helpful']);
      const text = clean(ev.text, HC.TEXT);
      if (!text && rating === '' && !helpful) continue;
      out.feedback.push([now, oneOf_(String(ev.source || ''), ['form', 'page']) || 'form', id_(ev.section), id_(ev.page) || 'general', oneOf_(String(ev.kind || ''), HC.KINDS), rating, helpful, text, d, v]);
      continue;
    }
    const q = type === 'qsh_search' ? clean(ev.q, HC.SEARCH).toLowerCase() : '';
    if (type === 'qsh_search' && !q) continue;
    const n = typeof ev.n === 'number' && isFinite(ev.n) ? Math.max(0, Math.min(999, Math.floor(ev.n))) : '';
    out.events.push([now, type, id_(ev.section), id_(ev.page), id_(ev.part), id_(ev.via), q, type === 'qsh_search' ? n : '', id_(ev.top), id_(ev.answer), d, v]);
  }
  return out;
}

/* A little protection against a flood: at most HC.MAX_PER_MINUTE events a minute, across everyone. */
function underLimit_(n) {
  const cache = CacheService.getScriptCache(), key = 'n' + Math.floor(Date.now() / 60000);
  const used = +(cache.get(key) || 0);
  if (used + n > HC.MAX_PER_MINUTE) return false;
  cache.put(key, String(used + n), 120);
  return true;
}

/* ---------- the Sheet ---------- */
function sheet_() {
  const id = PropertiesService.getScriptProperties().getProperty('SHEET_ID');
  return id ? SpreadsheetApp.openById(id) : SpreadsheetApp.getActiveSpreadsheet();
}
/* The tab the rows go to. If setup was never run, it is made on the spot, so nothing the hub sends is lost. */
function tabOf_(ss, which) {
  const name = HC.TABS[which];
  return ss.getSheetByName(name) || makeTab_(ss, name, which === 'events' ? HC.EVENT_COLS : HC.FEEDBACK_COLS, HC.WIDTHS[which]);
}
/* A tab with its bold honey header row. Safe to run on a tab that is already there. */
function makeTab_(ss, name, cols, width) {
  const sh = ss.getSheetByName(name) || ss.insertSheet(name);
  sh.getRange(1, 1, 1, cols.length).setValues([cols]).setFontWeight('bold').setBackground('#F59E0B').setFontColor('#1A1205');
  sh.setFrozenRows(1);
  sh.getRange('A:A').setNumberFormat('yyyy-mm-dd hh:mm');
  (width || []).forEach((w, i) => { if (w) sh.setColumnWidth(i + 1, w); });
  return sh;
}
function append_(sh, rows) {
  if (!sh || !rows.length) return;
  sh.getRange(sh.getLastRow() + 1, 1, rows.length, rows[0].length).setValues(rows);
}

/* Run once from the Apps Script editor: makes the tabs, their headers and the live summary. Safe to run again. */
function setup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  PropertiesService.getScriptProperties().setProperty('SHEET_ID', ss.getId());
  makeTab_(ss, HC.TABS.events, HC.EVENT_COLS, HC.WIDTHS.events);
  makeTab_(ss, HC.TABS.feedback, HC.FEEDBACK_COLS, HC.WIDTHS.feedback);
  const sum = ss.getSheetByName(HC.TABS.summary) || ss.insertSheet(HC.TABS.summary, 0);
  const colsNeeded = 35;
  const width = sum.getMaxColumns();
  if (width < colsNeeded) sum.insertColumnsAfter(width, colsNeeded - width);
  const locale = ss.getSpreadsheetLocale().replace('_', '-');
  const sep = (1.1).toLocaleString(locale).includes(',') ? ';' : ',';
  const E = `${HC.TABS.events}!A:L`, F = `${HC.TABS.feedback}!A:J`;
  const blocks = [
    ['Pages opened', `=QUERY(${E}, "select D, count(D) where B = 'page' and D <> '' group by D order by count(D) desc label D 'Page', count(D) 'Opens'", 1)`],
    ['Sections (by page opens)', `=QUERY(${E}, "select C, count(C) where B = 'page' and C <> '' group by C order by count(C) desc label C 'Section', count(C) 'Opens'", 1)`],
    ['Menus opened', `=QUERY(${E}, "select C, count(C) where B = 'section' and C <> '' group by C order by count(C) desc label C 'Menu', count(C) 'Opens'", 1)`],
    ['Quick-Self Help: how it is opened', `=QUERY(${E}, "select F, count(F) where B = 'qsh_open' group by F order by count(F) desc label F 'How', count(F) 'Times'", 1)`],
    ['Quick-Self Help: top searches', `=QUERY(${E}, "select G, count(G), avg(H) where B = 'qsh_search' group by G order by count(G) desc limit 100 label G 'Searched for', count(G) 'Times', avg(H) 'Results (avg)'", 1)`],
    ['Searches with no results (gaps to fill)', `=QUERY(${E}, "select G, count(G) where B = 'qsh_search' and H = 0 group by G order by count(G) desc limit 100 label G 'Searched for', count(G) 'Times'", 1)`],
    ['Answers opened', `=QUERY(${E}, "select J, count(J) where B = 'qsh_answer' and J <> '' group by J order by count(J) desc limit 100 label J 'Answer', count(J) 'Opens'", 1)`],
    ['Feedback: average rating per page', `=QUERY(${F}, "select D, avg(F), count(F) where B = 'form' and F is not null group by D order by count(F) desc label D 'Page', avg(F) 'Rating (avg)', count(F) 'Ratings'", 1)`],
    ['Was this page helpful?', `=QUERY(${F}, "select D, G, count(G) where B = 'page' and G <> '' group by D, G order by D label D 'Page', G 'Answer', count(G) 'Times'", 1)`]
  ];
  const banner = sum.getRange(1, 1, 1, 3).merge();
  banner.setValue('Beekeeper Hub  ·  Usage and feedback').setFontSize(15).setFontColor('#FFFFFF').setFontWeight('bold').setBackground('#28221C').setVerticalAlignment('middle');
  sum.getRange(2, 1, 1, 3).merge().setValue('Updates automatically from Events and Feedback. Scroll right for all nine tables.').setFontSize(10).setFontColor('#665948');
  sum.setRowHeight(1, 40);
  sum.setRowHeight(2, 28);
  sum.setRowHeight(3, 32);
  sum.setRowHeight(4, 25);
  sum.setHiddenGridlines(true);
  blocks.forEach(([title, formula], i) => {
    const col = 1 + i * 4;
    const query = formula.slice(1).replace(', "', sep + ' "').replace('", 1)', '"' + sep + ' 1)');
    sum.getRange(3, col, 1, 3).merge().setValue(title).setFontWeight('bold').setFontColor('#271A09').setBackground('#F7B740').setVerticalAlignment('middle');
    sum.getRange(4, col, 1, 3).setFontWeight('bold').setBackground('#FFF2D6').setVerticalAlignment('middle');
    sum.getRange(4, col).setFormula('=IFERROR(' + query + sep + ' "No data yet")');
    sum.setColumnWidth(col, 255);
    sum.setColumnWidth(col + 1, 115);
    sum.setColumnWidth(col + 2, 118);
    if (i < blocks.length - 1) sum.setColumnWidth(col + 3, 18);
  });
  sum.setFrozenRows(3);
  SpreadsheetApp.flush();
  console.log('Tracker ready. Locale ' + locale + ', ' + blocks.length + ' summary tables.');
}

// Install on this spreadsheet as From spreadsheet > On form submit.
// Form data is private. Never log the payload or return it to the browser.
function onHubFormSubmit(e) {
  if (!e || !e.range || !e.namedValues || !Object.prototype.hasOwnProperty.call(e.namedValues, 'Hub submission')) return;
  const tab = e.range.getSheet();
  const row = e.range.getRow();
  if (row < 2 || tab.getParent().getId() !== PropertiesService.getScriptProperties().getProperty('SHEET_ID')) return;
  if (tab.getRange(1, 2).getValue() !== 'Hub submission') return;
  const cell = tab.getRange(row, 2);
  const lock = LockService.getDocumentLock();
  lock.waitLock(25000);
  try {
    if (cell.getNote() === 'Processed') return;
    const data = cell.getValue();
    if (cell.getFormula() || typeof data !== 'string' || !data.trim().startsWith('{') || data.length > HC.MAX_BODY) {
      cell.setNote('Ignored');
      return;
    }
    const result = doPost({postData: {contents: data}}).getContent();
    if (result === 'ok') cell.setNote('Processed');
    else if (result === 'ignored') cell.setNote('Ignored');
    else throw new Error('Hub intake did not complete for row ' + row + ' (' + result + ').');
    SpreadsheetApp.flush();
  } finally {
    lock.releaseLock();
  }
}

// One-time setup. Install a single submission trigger only for the bound tracker.
function enableHubIntake() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss || ss.getId() !== PropertiesService.getScriptProperties().getProperty('SHEET_ID')) throw new Error('Run setup in the tracker first.');
  const tab = ss.getSheetByName('Hub intake');
  if (!tab || tab.getRange('B1').getValue() !== 'Hub submission') throw new Error('Check the linked response tab.');
  const triggers = ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'onHubFormSubmit' && t.getTriggerSourceId() === ss.getId() && t.getEventType() === ScriptApp.EventType.ON_FORM_SUBMIT);
  if (triggers.length > 1) throw new Error('Duplicate submission triggers.');
  if (!triggers.length) ScriptApp.newTrigger('onHubFormSubmit').forSpreadsheet(ss).onFormSubmit().create();
  console.log('Hub intake is active for this tracker.');
}
