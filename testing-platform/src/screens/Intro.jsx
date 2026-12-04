import { useState } from 'react';
import { Clock, Headphones, Lightning, ShieldCheck } from '@phosphor-icons/react';
import StateIcon from '../components/StateIcon.jsx';
import { STATES } from '../study/design.js';
import { emptyAbout } from '../lib/session.js';

const DEVICES = ['Laptop', 'Desktop', 'Phone', 'Tablet'];
const LISTENING = ['Over-ear headphones', 'Earbuds / in-ear', 'Laptop or phone speaker', 'External speakers'];

/* Background questions. All optional; each list has "Prefer not to say", the country field can be left blank (GDPR data minimisation). */
const NOPE = 'Prefer not to say';
const ABOUT = [
  { key: 'age', label: 'Age', options: ['18–24', '25–34', '35–44', '45–54', '55–64', '65 or older', NOPE] },
  { key: 'gender', label: 'Gender', options: ['Woman', 'Man', 'Non-binary', 'Self-describe', NOPE] },
  { key: 'grewUp', label: 'Country You Mostly Grew Up In', text: true, placeholder: 'e.g. Sweden (leave blank if you’d rather not say)' },
  { key: 'music', label: 'Musical Training', options: ['None', 'Under 2 years', '2–5 years', 'Over 5 years', NOPE] },
  { key: 'soundWork', label: 'Work or Study with Sound or Audio', options: ['Yes', 'No', NOPE] },
  { key: 'scooterUse', label: 'How Often You Ride an E-Scooter', options: ['Never', 'A few times', 'Monthly', 'Weekly or more', NOPE] },
];
const HEARING = ['No', 'Yes', NOPE];

const Select = ({ label, value, options, onChange, hint }) => (
  <label className="fld">{label}
    <select value={value} onChange={(e) => onChange(e.target.value)}>
      <option value="">Choose…</option>
      {options.map((o) => <option key={o}>{o}</option>)}
    </select>
    {hint && <span className="fld-hint">{hint}</span>}
  </label>
);

/* The scooter's handlebar display, the thing sound replaces. */
function Device() {
  return (
    <div className="device" aria-hidden="true">
      <div className="device-screen">
        <div className="device-top"><span>Ride Mode</span><span>12:40</span></div>
        <div className="device-mid">
          <div className="device-spd">18<small>km/h</small></div>
        </div>
        <div className="device-bot"><StateIcon state="low" size={22} /> Low Battery</div>
      </div>
    </div>
  );
}

export default function Intro({ onBegin, resumable, onResume }) {
  /* A link like ?pid=P07 pre-fills the participant ID. */
  const [pid, setPid] = useState(() => new URLSearchParams(location.search).get('pid') || '');
  const [device, setDevice] = useState('');
  const [listening, setListening] = useState('');
  const [about, setAbout] = useState(emptyAbout);
  const [adult, setAdult] = useState(false);
  const [consent, setConsent] = useState(false);
  const [starting, setStarting] = useState(false);
  const set = (key) => (v) => setAbout((a) => ({ ...a, [key]: v }));
  const ready = pid.trim() && device && listening && adult && consent;
  const begin = async (e) => {
    e.preventDefault();
    if (!ready || starting) return;
    setStarting(true);
    try { await onBegin({ participantId: pid, device, listening, about }); } finally { setStarting(false); }
  };

  return (
    <>
      {resumable && (
        <div className="card notice">
          <div><b>You have a test in progress.</b><div className="mut sm">Pick up where you left off, or start again below.</div></div>
          <button type="button" className="btn pri" onClick={onResume}>Resume</button>
        </div>
      )}

      <section className="card hero">
        <div className="stack">
          <div className="eyebrow">KTH DM2350 · Listening Study</div>
          <h1>What Is Your Scooter Telling You?</h1>
          <p className="mut">
            Imagine it’s daytime and you’re riding an e-scooter along a busy city street, with cars, cyclists and people
            crossing around you. Your eyes need to stay on the road, so instead of showing its battery on the screen, the
            scooter plays a short sound. You’ll hear four families of sounds, match each one to the battery state you
            think it means, and tell us which version you prefer.
          </p>
          <p className="mut">There are no right or wrong answers.</p>
          <div className="meta">
            <span className="pill"><Clock size={15} /> About 12 Minutes</span>
            <span className="pill"><Headphones size={15} /> Headphones Recommended</span>
            <span className="pill"><Lightning size={15} /> 40 Short Sounds</span>
          </div>
        </div>
        <Device />
      </section>

      <section className="card">
        <div className="card-head">
          <h2>The Five Battery States</h2>
          <p className="mut sm">Every sound you hear means one of these.</p>
        </div>
        <div className="legend">
          {STATES.map((s) => <div key={s.id}><StateIcon state={s.id} size={34} />{s.name}</div>)}
        </div>
      </section>

      <form className="stack" style={{ gap: 18 }} onSubmit={begin}>
        <section className="card">
          <div className="card-head"><h2>Before You Start</h2></div>
          <div className="fields">
            <label className="fld">Participant ID
              <input type="text" value={pid} onChange={(e) => setPid(e.target.value)} placeholder="e.g. P07" autoComplete="off" />
            </label>
            <Select label="Device" value={device} options={DEVICES} onChange={setDevice} />
            <Select label="Listening With" value={listening} options={LISTENING} onChange={setListening} />
          </div>
        </section>

        <section className="card">
          <div className="card-head">
            <h2>About You</h2>
            <p className="mut sm">Optional. These help us see whether background changes how sounds are understood.</p>
          </div>
          <div className="fields two">
            {ABOUT.map((q) => (
              <div key={q.key} className="stack" style={{ gap: 8 }}>
                {q.text ? (
                  <label className="fld">{q.label}
                    <input type="text" value={about[q.key]} placeholder={q.placeholder} autoComplete="off" maxLength={80}
                      onChange={(e) => set(q.key)(e.target.value)} />
                  </label>
                ) : (
                  <Select label={q.label} value={about[q.key]} options={q.options} onChange={set(q.key)} />
                )}
                {q.key === 'gender' && about.gender === 'Self-describe' && (
                  <input className="fld-extra" type="text" aria-label="Gender, in your own words" placeholder="In your own words"
                    value={about.genderSelf} onChange={(e) => set('genderSelf')(e.target.value)} />
                )}
              </div>
            ))}
            <div className="span-all"><Select label="Known Hearing Difficulties (e.g. Hearing Loss, Tinnitus)" value={about.hearing}
              options={HEARING} onChange={set('hearing')}
              hint="This counts as health information. If you answer, you agree that we use it for this study only." /></div>
          </div>
        </section>

        <section className="card">
          <div className="card-head">
            <h2><ShieldCheck size={22} style={{ verticalAlign: '-3px', marginRight: 6 }} />How We Handle Your Data</h2>
          </div>
          <ul className="privacy">
            <li><b>Who:</b> a student group in the KTH course DM2350. Contact: <a href="mailto:rkbehera@kth.se">rkbehera@kth.se</a>.</li>
            <li><b>What:</b> your answers, the background questions above, your device and browser type, and timings. No name or email unless you choose to leave them at the end.</li>
            <li><b>Why:</b> to learn how people understand scooter sounds, for a course project. We use your data on the basis of your consent.</li>
            <li><b>Who sees it:</b> only the four group members. It is stored in Google Sheets, and results are reported only as group totals, never per person.</li>
            <li><b>How long:</b> everything is deleted by 31 December 2026.</li>
            <li><b>Your rights:</b> you can stop at any time without giving a reason. You can see, correct or delete your answers, or withdraw your consent, by emailing us with the reference code shown at the end. You can also complain to the Swedish data protection authority (IMY).</li>
          </ul>
          <label className="consent">
            <input type="checkbox" checked={adult} onChange={(e) => setAdult(e.target.checked)} />
            <span>I am 18 or older.</span>
          </label>
          <label className="consent" style={{ marginTop: 10 }}>
            <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
            <span>I have read how my data is handled and agree to take part.</span>
          </label>
          <div className="actions">
            <button className="btn pri" type="submit" disabled={!ready || starting}>{starting ? 'Starting…' : 'Begin'}</button>
            {!ready && <span className="mut sm">Fill in your participant ID, device and listening setup, and tick both boxes to continue.</span>}
          </div>
        </section>
      </form>
    </>
  );
}
