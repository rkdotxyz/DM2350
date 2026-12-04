import { useState } from 'react';
import { PaperPlaneRight } from '@phosphor-icons/react';
import { Chips } from '../components/ui.jsx';

export default function Feedback({ session, update, onSubmit }) {
  const { feedback, contact } = session;
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [tried, setTried] = useState(false);
  const emailOk = !contact.email || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email.trim());
  const needsContact = contact.interview === 'Yes' && !contact.email.trim();
  const ready = emailOk && !needsContact && !sending;

  const submit = async (e) => {
    e.preventDefault();
    setTried(true);
    if (!ready) return;
    setSending(true);
    setError('');
    try { await onSubmit(); } catch { setError('Could not send your answers. They are saved on this device; check your connection and press Submit again.'); setSending(false); }
  };

  const status = error || (!tried ? '' : !emailOk ? 'Check the email address.' : needsContact ? 'Add an email so we can reach you for the follow-up.' : '');

  return (
    <form className="stack" style={{ gap: 18 }} onSubmit={submit}>
      <section className="card">
        <div className="card-head">
          <div className="eyebrow">Almost Done</div>
          <h1>Anything Else You’d Like to Tell Us?</h1>
        </div>
        <div className="stack" style={{ gap: 16 }}>
          <label className="fld">Suggestions or Input
            <textarea value={feedback.suggestions} placeholder="What made a sound easy or hard to understand? Anything you’d change?"
              onChange={(e) => update((s) => { s.feedback.suggestions = e.target.value; })} />
          </label>
          <label className="fld">Questions for Us
            <textarea value={feedback.queries} placeholder="Anything about the study you’d like to ask"
              onChange={(e) => update((s) => { s.feedback.queries = e.target.value; })} />
          </label>
        </div>
      </section>

      <section className="card">
        <div className="card-head">
          <h2>Contact Details</h2>
          <p className="mut sm">Leave your details if you’re happy to be contacted about a follow-up or if you asked a question. They’re used only to contact you.</p>
        </div>
        <div className="q">
          <div className="q-label">Would you join a 20-minute follow-up conversation?</div>
          <Chips name="iv" label="Follow-up interview" value={contact.interview} options={[['Yes', 'Yes'], ['No', 'No']]}
            onChange={(v) => update((s) => { s.contact.interview = v; })} />
        </div>
        <div className="fields" style={{ marginTop: 12 }}>
          <label className="fld">Name
            <input type="text" autoComplete="name" value={contact.name} onChange={(e) => update((s) => { s.contact.name = e.target.value; })} />
          </label>
          <label className="fld">Email{contact.interview === 'Yes' ? '' : ' (Optional)'}
            <input type="email" autoComplete="email" value={contact.email} aria-invalid={!emailOk}
              onChange={(e) => update((s) => { s.contact.email = e.target.value; })} />
          </label>
        </div>
        <div className="actions next">
          <button className="btn pri" type="submit" disabled={sending}>
            {sending ? 'Sending…' : 'Submit Answers'} <PaperPlaneRight size={16} weight="bold" />
          </button>
          {status && <span className="warn-msg" role="alert">{status}</span>}
        </div>
      </section>
    </form>
  );
}
