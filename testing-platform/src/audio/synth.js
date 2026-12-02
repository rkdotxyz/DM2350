/* Placeholder sounds rendered in the browser. Real recordings listed in public/sounds/manifest.json override these. */
import { SCORE, mirror } from '../study/design.js';

export const SR = 44100;

function envG(o, t, a, d, peak) {
  const g = o.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(peak, t + a);
  g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
  return g;
}
function tone(o, dest, type, f, t, d, peak, f2, a = 0.005) {
  const s = o.createOscillator();
  s.type = type;
  s.frequency.setValueAtTime(f, t);
  if (f2) s.frequency.exponentialRampToValueAtTime(f2, t + d);
  s.connect(envG(o, t, a, d, peak)).connect(dest);
  s.start(t);
  s.stop(t + a + d + 0.05);
  return s;
}
function noiseSrc(o, t, d) {
  const b = o.createBuffer(1, Math.ceil(SR * (d + 0.1)), SR);
  const x = b.getChannelData(0);
  for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1;
  const s = o.createBufferSource();
  s.buffer = b;
  s.start(t);
  return s;
}
function filt(o, type, f, q, dest) {
  const b = o.createBiquadFilter();
  b.type = type;
  b.frequency.value = f;
  b.Q.value = q;
  b.connect(dest);
  return b;
}
/* A glide becomes five strikes for percussive timbres. */
const strikes = (e) =>
  e.f2 ? [0, 1, 2, 3, 4].map((i) => ({ t: e.t + (i * e.d) / 5, f: e.f * Math.pow(e.f2 / e.f, i / 4), d: 0.18 })) : [e];

/* Amplitude-modulated sawtooth: the buzz of a wing. */
function buzz(o, dest, f, t, d, f2, rate) {
  const s = o.createOscillator();
  s.type = 'sawtooth';
  s.frequency.setValueAtTime(f, t);
  if (f2) s.frequency.exponentialRampToValueAtTime(f2, t + d);
  const bp = filt(o, 'bandpass', Math.min(f * 4, 4000), 1.2, dest);
  const am = o.createGain();
  am.gain.value = 0.5;
  const lfo = o.createOscillator();
  lfo.frequency.value = rate;
  const lg = o.createGain();
  lg.gain.value = 0.5;
  lfo.connect(lg).connect(am.gain);
  s.connect(am).connect(envG(o, t, 0.01, d, 0.6)).connect(bp);
  s.start(t);
  s.stop(t + d + 0.1);
  lfo.start(t);
  lfo.stop(t + d + 0.1);
}

const ENGINES = {
  tonal: {
    synth(o, out, e) {
      if (e.f2) return tone(o, out, 'sine', e.f, e.t, e.d, 0.5, e.f2, 0.02);
      tone(o, out, 'sine', e.f, e.t, e.d, 0.5);
      tone(o, out, 'sine', e.f * 2, e.t, e.d * 0.7, 0.12);
    },
    concrete(o, out, e) {
      for (const s of strikes(e))
        [[1, 0.5], [2.76, 0.22], [5.4, 0.1], [8.93, 0.05]].forEach(([m, g], k) =>
          tone(o, out, 'sine', s.f * m, s.t, 0.5 + s.d - k * 0.08, g, 0, 0.002));
    },
  },
  living: {
    synth(o, out, e) {
      if (e.f2) {
        const s = tone(o, out, 'triangle', e.f, e.t, e.d, 0.45, e.f2, 0.05);
        const l = o.createOscillator(), lg = o.createGain();
        l.frequency.value = 5;
        lg.gain.value = e.f * 0.02;
        l.connect(lg).connect(s.frequency);
        l.start(e.t);
        l.stop(e.t + e.d);
        return;
      }
      tone(o, out, 'sine', e.f, e.t, 0.09, 0.7, e.f * 0.7);
      tone(o, out, 'sine', e.f * 0.85, e.t + 0.13, 0.09, 0.45, e.f * 0.6);
    },
    concrete(o, out, e) {
      if (e.f2) {
        const bp = filt(o, 'bandpass', e.f * 2, 2, out);
        bp.frequency.setValueAtTime(e.f * 2, e.t);
        bp.frequency.exponentialRampToValueAtTime(e.f2 * 2, e.t + e.d);
        noiseSrc(o, e.t, e.d + 0.3).connect(envG(o, e.t, 0.25, e.d, 0.9)).connect(bp);
        return;
      }
      [[0, 0.8], [0.13, 0.55]].forEach(([dt, p]) => {
        const lp = filt(o, 'lowpass', e.f * 1.6, 3, out);
        noiseSrc(o, e.t + dt, 0.15).connect(envG(o, e.t + dt, 0.003, 0.08, p)).connect(lp);
        tone(o, out, 'sine', e.f * 0.9, e.t + dt, 0.08, p * 0.5, e.f * 0.6);
      });
    },
  },
  vessel: {
    synth(o, out, e, r) {
      const n = Math.max(2, Math.round(e.d * 14));
      for (let i = 0; i < n; i++) {
        const t = e.t + (i * e.d) / n;
        const f = (e.f2 ? e.f * Math.pow(e.f2 / e.f, i / (n - 1)) : e.f) * (1 + 0.06 * (r() - 0.5));
        tone(o, out, 'sine', f, t, 0.07, 0.45, f * 1.6, 0.003);
      }
    },
    concrete(o, out, e, r) {
      const lp = filt(o, 'lowpass', 700, 0.7, out);
      noiseSrc(o, e.t, e.d + 0.1).connect(envG(o, e.t, 0.03, e.d, 0.18)).connect(lp);
      const n = Math.max(3, Math.round(e.d * 20));
      for (let i = 0; i < n; i++) {
        const t = e.t + e.d * r();
        const f = (e.f2 ? e.f * Math.pow(e.f2 / e.f, (t - e.t) / e.d) : e.f) * (1 + 0.25 * (r() - 0.5));
        tone(o, out, 'sine', f, t, 0.05 + 0.04 * r(), 0.25 + 0.2 * r(), f * (1.4 + 0.5 * r()), 0.002);
      }
    },
  },
  insects: {
    /* Synth: a buzzing wing, pitch follows the score, glides for "out". */
    synth(o, out, e) {
      buzz(o, out, e.f, e.t, e.d, e.f2, e.f2 ? 38 : 55);
    },
    /* Concrete: cricket chirps, each strike a train of short high pulses. */
    concrete(o, out, e, r) {
      for (const s of strikes(e)) {
        const pulses = 4;
        for (let i = 0; i < pulses; i++) {
          const t = s.t + i * 0.032;
          const f = s.f * 9 * (1 + 0.01 * (r() - 0.5));
          tone(o, out, 'sine', f, t, 0.022, 0.45, 0, 0.002);
          tone(o, out, 'sine', f * 2, t, 0.015, 0.08, 0, 0.002);
        }
      }
    },
  },
};

/* Loudness-match every sound so families are compared on character, not volume. */
export function normalise(buffer) {
  const x = buffer.getChannelData(0);
  let s = 0, p = 0;
  for (const v of x) { s += v * v; p = Math.max(p, Math.abs(v)); }
  const rms = Math.sqrt(s / x.length) || 1;
  const k = Math.min(0.12 / rms, 0.95 / (p || 1));
  for (let i = 0; i < x.length; i++) x[i] *= k;
  return buffer;
}

const rng = (seed) => () => {
  seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

export async function renderPlaceholder(state, family, version, mapping) {
  const events = SCORE[state].map((e) =>
    mapping === 'inverted' ? { ...e, f: mirror(e.f), f2: e.f2 && mirror(e.f2) } : e);
  const o = new OfflineAudioContext(1, Math.ceil(SR * 2.4), SR);
  const out = o.createGain();
  out.connect(o.destination);
  const r = rng([state, family, version, mapping].join('|').length * 977 + state.length);
  for (const e of events) ENGINES[family][version](o, out, e, r);
  return normalise(await o.startRendering());
}
