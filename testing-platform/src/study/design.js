/* Study design: battery states, sound families, versions and the shared pitch/rhythm score. */

export const STATES = [
  { id: 'high', name: 'High battery', screen: 'Battery high' },
  { id: 'charging', name: 'Charging', screen: 'Charging' },
  { id: 'draining', name: 'Draining fast', screen: 'Draining fast' },
  { id: 'low', name: 'Low battery', screen: 'Battery low' },
  { id: 'out', name: 'Out of battery', screen: 'Battery empty' },
];
export const STATE_IDS = STATES.map((s) => s.id);
export const stateById = (id) => STATES.find((s) => s.id === id);

/* Participants never see these names: families are shown as "Family 1–4" in the order heard. */
export const FAMILIES = [
  { id: 'tonal', name: 'Tonal', concrete: 'Marimba', synth: '8-bit synth beeps' },
  { id: 'living', name: 'Living', concrete: 'Heartbeat + monitor beeps', synth: 'Synth heartbeat' },
  { id: 'vessel', name: 'Vessel', concrete: 'Water / bubbles', synth: 'Synth bubbles' },
  { id: 'insects', name: 'Insects', concrete: 'Cricket chirps', synth: 'Synth plucks' },
];

export const VERSIONS = ['concrete', 'synth'];
export const MAPPINGS = ['normal', 'inverted'];

/* Every family plays the same events per state; only the timbre changes. t = start (s), f = Hz, d = duration (s), f2 = glide target. */
export const SCORE = {
  high: [{ t: 0, f: 392, d: 0.18 }, { t: 0.22, f: 523, d: 0.18 }, { t: 0.44, f: 784, d: 0.42 }],
  charging: [{ t: 0, f: 523, d: 0.32 }, { t: 0.7, f: 523, d: 0.32 }, { t: 1.4, f: 523, d: 0.32 }],
  draining: [0, 1, 2, 3, 4, 5, 6].map((i) => ({ t: i * 0.15, f: 440, d: 0.08 })),
  low: [{ t: 0, f: 247, d: 0.24 }, { t: 0.45, f: 220, d: 0.24 }, { t: 0.9, f: 196, d: 0.36 }],
  out: [{ t: 0, f: 440, f2: 110, d: 1.3 }],
};

/* Inverted mapping (RQ3): every pitch mirrored around 330 Hz; rhythm and timbre unchanged. */
export const REF_HZ = 330;
export const mirror = (f) => (REF_HZ * REF_HZ) / f;
