# Scooter sound test — testing platform

Participant-facing listening test for KTH DM2350. React + Vite.

## Run

```bash
npm install
npm run dev      # local dev server
npm run build    # static build in dist/, deployable to any static host
```

Send participants a link. Add `?pid=P07` to pre-fill their participant ID.

## Flow

1. **Intro**: participant ID, device, listening with (headphones/earbuds/speaker), consent
2. **Speaker check**: play a sound, confirm "I can hear it" (or get troubleshooting tips)
3. **4 sound families**: each shows Set A and Set B side by side; match each sound to a battery state, then preference + 1–7 ratings
4. **General questions**: rank the 4 families, e-scooter use, musical training
5. **Feedback**: suggestions, questions, follow-up interview, contact details (email required only if they say yes to the interview)
6. **Thank you**: no score; there are no right answers

Progress is saved in the browser, so a reload offers "Resume".

## Randomization (per participant, stored with the answers)

| What | How |
|---|---|
| Family order | Tonal, Living, Vessel, Insects shuffled |
| Set A / Set B | Which of concrete / synthesized is Set A is random per family |
| Sound order | The 5 battery states are shuffled separately within every set |
| Pitch mapping (RQ3) | Each participant randomly gets `normal` or `inverted` (pitches mirrored around 330 Hz) |

Participants only see "Family 1–4" (order heard), never the family names.

## Sounds

Placeholders are generated in the browser from `src/audio/synth.js`. To use real recordings, put files in `public/sounds/` as

```
public/sounds/<mapping>/<family>/<version>/<state>.wav   (or .mp3)
  mapping: normal | inverted
  family:  tonal | living | vessel | insects
  version: concrete | synth
  state:   high | charging | draining | low | out
```

and list each path in `public/sounds/manifest.json`, e.g. `["normal/tonal/concrete/high.wav"]`. Listed files replace the placeholder; anything not listed still uses it. All sounds are loudness-matched automatically.

## Code map

| Path | Purpose |
|---|---|
| `src/study/design.js` | States, families, the shared pitch/rhythm score |
| `src/lib/session.js` | Creates a randomized session; saves progress locally |
| `src/lib/results.js` | Flattens a session into 40 rows (one per sound) |
| `src/lib/api.js` | `submitSession()` — **the backend hook**; currently stores to localStorage |
| `src/audio/` | Placeholder synthesis, file loading, single-sound player |
| `src/screens/` | One component per step |

## Data per sound row

`session_id, participant_id, mapping, device, listening, family_position, family, set, version, sound_position, designed_state, response, matches_design, plays, rt_ms, changes, pleasant, annoying, fit, preferred, easier, family_rank`

Session-level data (speaker check, about-you answers, feedback, contact) is in the full session object sent alongside the rows. Contact details should be stored apart from answers when the backend is added.

## Next: backend

Replace the body of `submitSession` in `src/lib/api.js` with a POST to the database.
