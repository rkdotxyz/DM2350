/* Talks to the Google Apps Script backend (see apps-script/Code.gs).
   Without VITE_BACKEND_URL (local dev) everything stays in the browser. */
import { toRows, sessionFields } from './results.js';
import { INVERSION_PATTERNS, patternFromKey } from '../study/design.js';

const URL = import.meta.env.VITE_BACKEND_URL || '';
const KEY = import.meta.env.VITE_BACKEND_KEY || '';
export const hasBackend = !!URL;

const BACKUP = 'dm2350-scooter-results';
const PENDING = 'dm2350-scooter-pending';

const readList = (k) => { try { return JSON.parse(localStorage.getItem(k) || '[]'); } catch { return []; } };
const writeList = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage blocked */ } };

/* text/plain keeps this a "simple" request, so the browser skips the CORS preflight Apps Script can't answer. */
async function post(body, timeoutMs = 20000) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ key: KEY, ...body }),
      signal: ctrl.signal,
    });
    const data = await res.json();
    if (!data.ok) throw new Error(data.error || 'Backend error');
    return data;
  } finally {
    clearTimeout(t);
  }
}

/* Asks the backend which two families this participant hears inverted (see INVERSION_PATTERNS).
   If the backend can't be reached, picks a pattern at random so the participant isn't blocked. */
export async function assignInversion(sessionId, participantId) {
  if (hasBackend) {
    try {
      const { pattern } = await post({ action: 'assign', sessionId, participantId }, 10000);
      const inverted = patternFromKey(pattern);
      if (inverted) return { inverted, source: 'counter' };
    } catch (err) {
      console.warn('[scooter-test] inversion counter unreachable, using random', err);
    }
  }
  const inverted = INVERSION_PATTERNS[Math.floor(Math.random() * INVERSION_PATTERNS.length)];
  return { inverted, source: hasBackend ? 'fallback' : 'local' };
}

/* Sends a finished session. Always keeps a local copy; if sending fails the session is queued
   and retried the next time the page opens, and the error is passed on to the screen. */
export async function submitSession(session) {
  const payload = { session, rows: toRows(session), fields: sessionFields(session) };
  writeList(BACKUP, [...readList(BACKUP), payload]);
  if (!hasBackend) {
    console.info('[scooter-test] no backend configured; saved locally', payload);
    return;
  }
  try {
    await post({ action: 'submit', ...payload });
  } catch (err) {
    const pending = readList(PENDING).filter((p) => p.session.sessionId !== session.sessionId);
    writeList(PENDING, [...pending, payload]);
    throw err;
  }
}

/* Retries sessions that failed to send earlier (called when the app opens). */
export async function flushPending() {
  if (!hasBackend) return;
  const pending = readList(PENDING);
  const left = [];
  for (const p of pending) {
    try { await post({ action: 'submit', ...p }); } catch { left.push(p); }
  }
  writeList(PENDING, left);
}
