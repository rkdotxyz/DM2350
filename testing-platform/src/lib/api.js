/* Where finished sessions go. For now: a local backup in the browser.
   Backend step: replace the body of submitSession with a POST to the database API. */
import { toRows } from './results.js';

const LOCAL = 'dm2350-scooter-results';

export async function submitSession(session) {
  const payload = { session, rows: toRows(session) };
  try {
    const all = JSON.parse(localStorage.getItem(LOCAL) || '[]');
    all.push(payload);
    localStorage.setItem(LOCAL, JSON.stringify(all));
  } catch { /* storage blocked */ }
  console.info('[scooter-test] session finished', payload);
  return { ok: true };
}
