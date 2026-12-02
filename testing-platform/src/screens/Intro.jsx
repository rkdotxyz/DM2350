import { useState } from 'react';
import { Clock, Headphones, Lightning } from '@phosphor-icons/react';
import StateIcon from '../components/StateIcon.jsx';
import { STATES } from '../study/design.js';

const DEVICES = ['Laptop', 'Desktop', 'Phone', 'Tablet'];
const LISTENING = ['Over-ear headphones', 'Earbuds / in-ear', 'Laptop or phone speaker', 'External speakers'];

/* The scooter's handlebar display, the thing sound replaces. */
function Device() {
  return (
    <div className="device" aria-hidden="true">
      <div className="device-screen">
        <div className="device-top"><span>Ride mode</span><span>12:40</span></div>
        <div className="device-mid">
          <div className="device-spd">18<small>km/h</small></div>
        </div>
        <div className="device-bot"><StateIcon state="low" size={22} /> Battery low</div>
      </div>
    </div>
  );
}

export default function Intro({ onBegin, resumable, onResume }) {
  /* A link like ?pid=P07 pre-fills the participant ID. */
  const [pid, setPid] = useState(() => new URLSearchParams(location.search).get('pid') || '');
  const [device, setDevice] = useState('');
  const [listening, setListening] = useState('');
  const [consent, setConsent] = useState(false);
  const [starting, setStarting] = useState(false);
  const ready = pid.trim() && device && listening && consent;
  const begin = async (e) => {
    e.preventDefault();
    if (!ready || starting) return;
    setStarting(true);
    try { await onBegin({ participantId: pid, device, listening }); } finally { setStarting(false); }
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
          <div className="eyebrow">KTH DM2350 · Listening study</div>
          <h1>What is your scooter telling you?</h1>
          <p className="mut">
            Imagine riding an e-scooter in traffic. Your eyes stay on the road, so instead of showing its battery on the
            screen, the scooter plays a short sound. You’ll hear four families of sounds, match each one to the battery
            state you think it means, and tell us which version you prefer.
          </p>
          <p className="mut">There are no right or wrong answers.</p>
          <div className="meta">
            <span className="pill"><Clock size={15} /> About 12 minutes</span>
            <span className="pill"><Headphones size={15} /> Headphones recommended</span>
            <span className="pill"><Lightning size={15} /> 40 short sounds</span>
          </div>
        </div>
        <Device />
      </section>

      <section className="card">
        <div className="card-head">
          <h2>The five battery states</h2>
          <p className="mut sm">Every sound you hear means one of these.</p>
        </div>
        <div className="legend">
          {STATES.map((s) => <div key={s.id}><StateIcon state={s.id} size={34} />{s.name}</div>)}
        </div>
      </section>

      <form className="card" onSubmit={begin}>
        <div className="card-head"><h2>Before you start</h2></div>
        <div className="fields">
          <label className="fld">Participant ID
            <input type="text" value={pid} onChange={(e) => setPid(e.target.value)} placeholder="e.g. P07" autoComplete="off" />
          </label>
          <label className="fld">Device
            <select value={device} onChange={(e) => setDevice(e.target.value)}>
              <option value="">Choose…</option>
              {DEVICES.map((d) => <option key={d}>{d}</option>)}
            </select>
          </label>
          <label className="fld">Listening with
            <select value={listening} onChange={(e) => setListening(e.target.value)}>
              <option value="">Choose…</option>
              {LISTENING.map((d) => <option key={d}>{d}</option>)}
            </select>
          </label>
        </div>
        <label className="consent">
          <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
          <span>I agree to take part, and my answers can be used for this KTH DM2350 course project. I can stop at any time.</span>
        </label>
        <div className="actions">
          <button className="btn pri" type="submit" disabled={!ready || starting}>{starting ? 'Starting…' : 'Begin'}</button>
          {!ready && <span className="mut sm">Fill in all fields and agree to continue.</span>}
        </div>
      </form>
    </>
  );
}
