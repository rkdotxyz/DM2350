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

1. **Intro**: participant ID, device, listening with; optional background questions (age range, gender, the country they mostly grew up in,
   musical training, sound/audio work, e-scooter use, hearing difficulties); privacy notice; 18+ and consent tick boxes
2. **Speaker check**: play a sound, confirm "I can hear it" (or get troubleshooting tips)
3. **4 sound families**: each shows Set A and Set B side by side; match each sound to a battery state, then preference + 1–5 ratings
4. **General questions**: rank the 4 families
5. **Feedback**: suggestions and questions (both optional); no name or email is collected
6. **Thank you**: no score; shows a reference code participants can quote to see or delete their data

Progress is saved in the browser, so a reload offers "Resume".

## Randomization (per participant, stored with the answers)

| What | How |
|---|---|
| Family order | Tonal, Living, Vessel, Insects shuffled |
| Set A / Set B | Which of concrete / synthesized is Set A is random per family |
| Sound order | The 5 battery states are shuffled separately within every set |
| Pitch mapping (RQ3) | Each participant hears 2 families normal and 2 inverted (pitches mirrored around 330 Hz). A backend counter rotates through the 6 possible pairs so every family gets equal normal and inverted responses ([details](SETUP.md#how-the-inversion-counter-works)) |

Participants only see "Family 1–4" (order heard), never the family names.

## Sounds

The recordings come from the **sound families allocation** Google Sheet (one row per sound, with a Drive link).
To pull new or changed sounds:

```bash
npm run sync-sounds
```

It downloads every linked file to

```
public/sounds/<mapping>/<family>/<version>/<state>.<mp3|m4a|wav>
  mapping: normal | inverted
  family:  tonal | living | vessel | insects
  version: concrete | synth
  state:   high | charging | draining | low | out
```

and rewrites `public/sounds/manifest.json` (the files the test loads) and `src/study/catalog.json` (IDs and
descriptions for the gallery). Rows without a link keep the placeholder generated in the browser by
`src/audio/synth.js` (all 80 have recordings as of 4 December 2026). Everything is mixed to mono and loudness-matched when it loads.
The sheet and the Drive files must be shared as "anyone with the link can view".

### Sound gallery

All 80 sounds on one page, in sheet order, for checking: **https://rkdotxyz.github.io/DM2350/sound-gallery/**
(locally `/sound-gallery/`). It isn't linked from the test and is hidden from search engines.

Credit: Insects (concrete) uses a field-cricket recording from the ESC-50 dataset (K. J. Piczak, 2015), clip
5-216216-A, originally from Freesound, licence CC BY-NC 3.0.

## Code map

| Path | Purpose |
|---|---|
| `src/study/design.js` | States, families, the shared pitch/rhythm score |
| `src/lib/session.js` | Creates a randomized session; saves progress locally |
| `src/lib/results.js` | Flattens a session into 40 rows (one per sound), matching the Responses tab |
| `src/lib/api.js` | Backend calls: inversion counter and submitting results |
| `apps-script/Code.gs` | The backend: Google Apps Script attached to the results Sheet ([setup](SETUP.md)) |
| `src/audio/` | Placeholder synthesis, file loading, single-sound player |
| `src/screens/` | One component per step, plus `Gallery.jsx` (researcher sound gallery) |
| `scripts/sync-sounds.mjs` | Downloads the sounds listed in the allocation sheet |

## Backend and data

Results go to the **DM2350 Testing Database** Google Sheet: `Sessions` (one row per participant), `Responses`
(40 rows per participant; `mapping` says whether that family was normal or inverted), `Assignments` (the inversion counter),
and an `Overview` tab with live counts. Setup and the counter are explained in [SETUP.md](SETUP.md).

`VITE_BACKEND_URL` and `VITE_BACKEND_KEY` in `.env.production` point the app at the script. Without a URL (local dev),
results stay in the browser.

## Personal data (GDPR)

- Every background question is optional: the lists have "Prefer not to say" and the country field can be left blank. Age is a range, and the country they mostly grew up in replaces nationality.
- The hearing question is health data (special category); the form says answering it is consent to use it for this study.
- The privacy notice on the intro screen names the contact (rkbehera@kth.se), purpose, legal basis (consent), access
  (the 4 group members: Jean, Jose, Junge and RK), the deletion date (**12 January 2027**) and their rights.
  If any of that changes, update the text in `src/screens/Intro.jsx` and `PRIVACY_NOTICE` in `src/lib/session.js`
  (stored per participant as `privacy_notice`).
- No names or emails are collected; answers carry only the participant ID. A data request comes with the reference code
  from the thank-you screen; find it in the `reference_code` column of Sessions, then delete that session's rows in
  Sessions, Responses and Assignments.
- By 12 January 2027, delete the Sheet's data and any exports or copies.

## Hosting

Every push to `main` that touches `testing-platform/` builds and publishes the site with GitHub Pages
(`.github/workflows/deploy-testing-platform.yml`).
