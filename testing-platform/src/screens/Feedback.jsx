import { useState } from 'react';
import { PaperPlaneRight } from '@phosphor-icons/react';

export default function Feedback({ session, update, onSubmit }) {
  const { feedback } = session;
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    if (sending) return;
    setSending(true);
    setError('');
    try { await onSubmit(); } catch { setError('Could not send your answers. They are saved on this device; check your connection and press Submit again.'); setSending(false); }
  };

  return (
    <form className="card" onSubmit={submit}>
      <div className="card-head">
        <div className="eyebrow">Almost Done</div>
        <h1>Anything Else You’d Like to Tell Us?</h1>
        <p className="mut sm">Both boxes are optional.</p>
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
      <div className="actions next">
        <button className="btn pri" type="submit" disabled={sending}>
          {sending ? 'Sending…' : 'Submit Answers'} <PaperPlaneRight size={16} weight="bold" />
        </button>
        {error && <span className="warn-msg" role="alert">{error}</span>}
      </div>
    </form>
  );
}
