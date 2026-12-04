/**
 * DM2350 scooter sound test: backend for the "DM2350 Testing Database" Google Sheet.
 *
 * Paste this whole file into the Sheet's Extensions → Apps Script editor, then
 * Deploy → New deployment → Web app (Execute as: Me, Who has access: Anyone).
 *
 * The app sends two kinds of POST request:
 *   { action: "assign", key, sessionId, participantId }  → { ok, pattern }
 *   { action: "submit", key, session, rows, fields }      → { ok }
 *
 * `fields` holds extra Sessions columns by header name (background questions, reference code…).
 * Any of them whose column exists in the Sessions tab is written, so a new question only needs a
 * new column in the sheet, not a script change.
 *
 * Inversion counter: every participant hears two of the four families inverted. PATTERNS lists the
 * six ways to pick those two, in complementary pairs. Each new participant gets the least-used
 * pattern (earliest in the list on a tie), so patterns go out in order 1, 2, 3, 4, 5, 6, 1, …
 * and after every two finished participants each family has one normal and one inverted response.
 * Finished participants always count; someone who started in the last PENDING_MINUTES and hasn't
 * finished yet also counts, so two people opening the link at the same time get different patterns.
 */

/* Shared with the app (VITE_BACKEND_KEY). It ships inside the public web page, so it only
   keeps out random traffic; the payload checks below do the rest. */
const SHARED_KEY = 'dm2350-yf-ulLfNlKSb2XaQs8uhBFNZ';
const PENDING_MINUTES = 60;
const SOUNDS_PER_PARTICIPANT = 40;
const MAPPINGS = ['normal', 'inverted'];
/* Keep identical to INVERSION_PATTERNS in src/study/design.js. */
const PATTERNS = [
  'tonal+living', 'vessel+insects',
  'tonal+vessel', 'living+insects',
  'tonal+insects', 'living+vessel',
];

function doGet() {
  return json({ ok: true, service: 'DM2350 scooter sound test' });
}

function doPost(e) {
  let body;
  try {
    body = JSON.parse(e.postData.contents);
  } catch (err) {
    return json({ ok: false, error: 'Invalid JSON' });
  }
  if (body.key !== SHARED_KEY) return json({ ok: false, error: 'Unauthorised' });

  const lock = LockService.getScriptLock();
  lock.waitLock(20000); /* one request at a time, so the counter never double-counts */
  try {
    if (body.action === 'assign') return json({ ok: true, pattern: assign(body) });
    if (body.action === 'submit') return json({ ok: true, duplicate: submit(body) });
    return json({ ok: false, error: 'Unknown action' });
  } catch (err) {
    return json({ ok: false, error: String(err && err.message || err) });
  } finally {
    lock.releaseLock();
  }
}

/* ---------- inversion counter ---------- */

function assign(b) {
  if (!b.sessionId) throw new Error('Missing sessionId');
  const sh = tab('Assignments');
  const rows = readObjects(sh);

  const existing = rows.find((r) => r.session_id === b.sessionId);
  if (existing) return existing.inverted_families; /* same session asking again (e.g. a retry) */

  const now = Date.now();
  const counts = {};
  PATTERNS.forEach((p) => { counts[p] = 0; });
  rows.forEach((r) => {
    if (!(r.inverted_families in counts)) return;
    const recent = now - new Date(r.assigned_at).getTime() < PENDING_MINUTES * 60000;
    if (r.status === 'finished' || (r.status === 'assigned' && recent)) counts[r.inverted_families]++;
  });

  let pattern = PATTERNS[0];
  PATTERNS.forEach((p) => { if (counts[p] < counts[pattern]) pattern = p; });

  appendObjects(sh, [{
    assigned_at: new Date(),
    session_id: b.sessionId,
    participant_id: b.participantId || '',
    inverted_families: pattern,
    status: 'assigned',
    finished_at: '',
  }]);
  return pattern;
}

/* ---------- finished session ---------- */

function submit(b) {
  const s = b.session;
  const rows = b.rows;
  if (!s || !s.sessionId || !Array.isArray(s.blocks) || !s.blocks.every((x) => MAPPINGS.indexOf(x.mapping) >= 0)) {
    throw new Error('Invalid session');
  }
  if (!Array.isArray(rows) || rows.length !== SOUNDS_PER_PARTICIPANT) throw new Error('Invalid rows');

  const sessions = tab('Sessions');
  if (readObjects(sessions).some((r) => r.session_id === s.sessionId)) return true; /* already saved */

  const now = new Date();
  appendObjects(tab('Responses'), rows.map((r) => Object.assign({ submitted_at: now }, r)));

  const started = new Date(s.startedAt);
  const finished = new Date(s.finishedAt || now);
  appendObjects(sessions, [Object.assign(extraFields(b.fields), {
    submitted_at: now,
    session_id: s.sessionId,
    participant_id: s.participantId,
    inverted_families: patternOf(s),
    assignment_source: s.assignmentSource || '',
    device: s.device,
    listening: s.listening,
    started_at: started,
    finished_at: finished,
    duration_min: Math.round((finished - started) / 6000) / 10,
    speaker_check_plays: s.speakerCheck ? s.speakerCheck.plays : '',
    speaker_check_trouble: s.speakerCheck ? (s.speakerCheck.hadTrouble ? 'yes' : 'no') : '',
    family_order: (s.blocks || []).map((x) => x.family).join(', '),
    rank_1: (s.ranking || [])[0] || '',
    rank_2: (s.ranking || [])[1] || '',
    rank_3: (s.ranking || [])[2] || '',
    rank_4: (s.ranking || [])[3] || '',
    scooter_use: s.about ? s.about.scooterUse : '',
    musical_training: s.about ? s.about.music : '',
    suggestions: s.feedback ? s.feedback.suggestions : '',
    queries: s.feedback ? s.feedback.queries : '',
    user_agent: s.userAgent || '',
  })]);

  markFinished(s, now);
  return false;
}

/* "tonal+living": the families this participant heard inverted, in PATTERNS spelling. */
function patternOf(s) {
  const inv = (s.blocks || []).filter((x) => x.mapping === 'inverted').map((x) => x.family);
  return PATTERNS.find((p) => p.split('+').every((f) => inv.indexOf(f) >= 0) && inv.length === 2) || inv.join('+');
}

/* Plain text/number values only, capped in length; the fixed columns above always win. */
function extraFields(f) {
  const out = {};
  if (!f || typeof f !== 'object') return out;
  Object.keys(f).forEach((k) => {
    const v = f[k];
    if (/^[a-z0-9_]{1,40}$/.test(k) && (typeof v === 'string' || typeof v === 'number')) out[k] = typeof v === 'string' ? v.slice(0, 500) : v;
  });
  return out;
}

function markFinished(s, now) {
  const sh = tab('Assignments');
  const values = sh.getDataRange().getValues();
  const head = values[0];
  const iId = head.indexOf('session_id');
  const iStatus = head.indexOf('status');
  const iDone = head.indexOf('finished_at');
  for (let i = 1; i < values.length; i++) {
    if (values[i][iId] === s.sessionId) {
      sh.getRange(i + 1, iStatus + 1).setValue('finished');
      sh.getRange(i + 1, iDone + 1).setValue(now);
      return;
    }
  }
  /* no assignment row: the app fell back to a random pattern (backend was unreachable at the start) */
  appendObjects(sh, [{
    assigned_at: new Date(s.startedAt),
    session_id: s.sessionId,
    participant_id: s.participantId,
    inverted_families: patternOf(s),
    status: 'finished',
    finished_at: now,
  }]);
}

/* ---------- sheet helpers ---------- */

function tab(name) {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(name);
  if (!sh) throw new Error('Missing tab: ' + name);
  return sh;
}

function readObjects(sh) {
  const values = sh.getDataRange().getValues();
  const head = values.shift() || [];
  return values.map((row) => {
    const o = {};
    head.forEach((h, i) => { o[h] = row[i]; });
    return o;
  });
}

/* Writes objects under the matching header names, so column order in the sheet doesn't matter. */
function appendObjects(sh, objects) {
  if (!objects.length) return;
  const head = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0];
  const data = objects.map((o) => head.map((h) => cell(o[h])));
  sh.getRange(sh.getLastRow() + 1, 1, data.length, head.length).setValues(data);
}

/* Text is stored as text: a leading apostrophe stops "007" becoming 7 and "=…" becoming a formula. */
function cell(v) {
  if (v === undefined || v === null) return '';
  if (typeof v === 'string') return v === '' ? '' : "'" + v;
  return v;
}

function json(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
