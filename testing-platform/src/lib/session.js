/* A participant session: all randomization is decided once, here, and stored with the answers. */
import { FAMILIES, STATE_IDS } from '../study/design.js';

export const shuffle = (a) => {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
export const uid = () => (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`);

/* mapping comes from the backend counter (or its fallback), see lib/api.js */
export function createSession({ sessionId, participantId, device, listening, mapping, mappingSource }) {
  const familyOrder = shuffle(FAMILIES.map((f) => f.id));
  return {
    sessionId,
    participantId: participantId.trim(),
    device,
    listening,
    consent: true,
    mapping,
    mappingSource,
    startedAt: new Date().toISOString(),
    finishedAt: null,
    userAgent: navigator.userAgent,
    stage: 'speaker',
    speakerCheck: { plays: 0, heard: null, hadTrouble: false },
    blockIndex: 0,
    /* Family order random; within each family, which version is Set A is random; sound order random per set. */
    blocks: familyOrder.map((family) => {
      const versions = Math.random() < 0.5 ? ['concrete', 'synth'] : ['synth', 'concrete'];
      return {
        family,
        sets: versions.map((version, k) => ({
          label: 'AB'[k],
          version,
          order: shuffle(STATE_IDS),
          rows: {},
        })),
        prefer: '',
        easier: '',
        ratings: { A: {}, B: {} },
      };
    }),
    ranking: familyOrder.slice(),
    about: { scooterUse: '', music: '' },
    feedback: { suggestions: '', queries: '' },
    contact: { interview: '', name: '', email: '' },
  };
}

export const emptyRow = () => ({ plays: 0, firstPlayAt: 0, response: '', rtMs: 0, changes: 0 });

const KEY = 'dm2350-scooter-session';
export function loadSaved() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    return s && s.sessionId && s.stage !== 'done' ? s : null;
  } catch { return null; }
}
export function saveProgress(s) {
  try {
    if (!s || s.stage === 'done') localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, JSON.stringify(s));
  } catch { /* storage blocked: the test still works, it just can't resume after a reload */ }
}
