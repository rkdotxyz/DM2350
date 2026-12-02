/* Sound loading: a real recording if public/sounds/manifest.json lists one, otherwise the browser placeholder. */
import { renderPlaceholder, normalise, SR } from './synth.js';

const BASE = `${import.meta.env.BASE_URL}sounds/`;
const cache = new Map();
let manifest = null;

/* manifest.json is an array of paths like "normal/tonal/concrete/high.wav" (mapping/family/version/state.ext). */
async function getManifest() {
  if (!manifest) {
    manifest = fetch(`${BASE}manifest.json`, { cache: 'no-cache' })
      .then((r) => (r.ok ? r.json() : []))
      .then((list) => {
        const m = new Map();
        for (const p of Array.isArray(list) ? list : []) m.set(p.replace(/\.[a-z0-9]+$/i, ''), p);
        return m;
      })
      .catch(() => new Map());
  }
  return manifest;
}

async function loadFile(path) {
  const res = await fetch(BASE + path);
  if (!res.ok) throw new Error(`Missing ${path}`);
  const decoded = await new OfflineAudioContext(1, 1, SR).decodeAudioData(await res.arrayBuffer());
  /* mix down to mono, then loudness-match like the placeholders */
  const off = new OfflineAudioContext(1, decoded.length, decoded.sampleRate);
  const src = off.createBufferSource();
  src.buffer = decoded;
  src.connect(off.destination);
  src.start();
  return normalise(await off.startRendering());
}

export const soundKey = (state, family, version, mapping) => `${mapping}/${family}/${version}/${state}`;

export function getSound(state, family, version, mapping) {
  const key = soundKey(state, family, version, mapping);
  if (!cache.has(key)) {
    cache.set(key, (async () => {
      const file = (await getManifest()).get(key);
      if (file) {
        try { return await loadFile(file); } catch (err) { console.warn(err); }
      }
      return renderPlaceholder(state, family, version, mapping);
    })());
  }
  return cache.get(key);
}
