import { useState } from 'react';
import { Play, Stop, ArrowRight } from '@phosphor-icons/react';
import { usePlayingKey } from '../audio/player.js';

/* Plain Next button at the end of a page. If something is unanswered it says so and scrolls to the first [data-missing]. */
export function NextButton({ complete, onNext, message, children, type = 'button' }) {
  const [tried, setTried] = useState(false);
  const click = (e) => {
    if (complete) { if (type !== 'submit') onNext?.(); return; }
    e.preventDefault();
    setTried(true);
    document.querySelector('[data-missing]')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };
  return (
    <div className="actions next">
      <button type={type} className="btn pri" onClick={click}>{children} <ArrowRight size={16} weight="bold" /></button>
      {tried && !complete && <span className="warn-msg" role="alert">{message}</span>}
    </div>
  );
}

/* Round play/stop button; shows "stop" while its own key is the one playing. */
export function PlayButton({ playKey, onClick, label, disabled, large }) {
  const on = usePlayingKey() === playKey;
  const size = large ? 30 : 18;
  return (
    <button type="button" className={`play${on ? ' on' : ''}${large ? ' lg' : ''}`} onClick={onClick}
      aria-label={on ? `Stop ${label}` : label} disabled={disabled}>
      {on ? <Stop size={size} weight="fill" /> : <Play size={size} weight="fill" style={{ marginLeft: 2 }} />}
    </button>
  );
}

/* Pill radio group. options: [value, label][] */
export function Chips({ name, options, value, onChange, label }) {
  return (
    <div className="chips" role="radiogroup" aria-label={label}>
      {options.map(([v, l]) => (
        <label className="chip" key={v}>
          <input type="radio" name={name} value={v} checked={value === v} onChange={() => onChange(v)} />
          <span>{l}</span>
        </label>
      ))}
    </div>
  );
}

/* 1–7 rating scale with end labels. */
export function Scale({ name, value, onChange, label, ends }) {
  return (
    <div className="scale-wrap">
      <div className="scale" role="radiogroup" aria-label={label}>
        {[1, 2, 3, 4, 5, 6, 7].map((v) => (
          <label key={v}>
            <input type="radio" name={name} value={v} checked={value === v} onChange={() => onChange(v)} />
            <span>{v}</span>
          </label>
        ))}
      </div>
      <div className="ends"><span>{ends[0]}</span><span>{ends[1]}</span></div>
    </div>
  );
}
