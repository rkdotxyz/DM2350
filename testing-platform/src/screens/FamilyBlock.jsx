import { useState } from 'react';
import StateIcon from '../components/StateIcon.jsx';
import { PlayButton, Chips, Scale, NextButton } from '../components/ui.jsx';
import { STATES } from '../study/design.js';
import { toggle } from '../audio/player.js';
import { getSound } from '../audio/sounds.js';
import { emptyRow, mappingOf } from '../lib/session.js';

export const RATINGS = [
  ['pleasant', 'How pleasant is each set?', ['Unpleasant', 'Pleasant']],
  ['annoying', 'How annoying would each set be to people nearby?', ['Not at all', 'Very']],
  ['fit', 'How well does each set suit a scooter?', ['Not at all', 'Very well']],
];

/* Both sets are open at once; play counts and timings are recorded but never shown. */
export default function FamilyBlock({ session, update, onNext }) {
  const bi = session.blockIndex;
  const B = session.blocks[bi];
  const n = session.blocks.length;
  const [active, setActive] = useState(null);
  const key = (k, st) => `b${bi}-${k}-${st}`;
  const row = (s, k, st) => {
    const rows = s.blocks[bi].sets[k].rows;
    return rows[st] || (rows[st] = emptyRow());
  };

  const onPlay = async (k, st) => {
    const X = B.sets[k];
    const started = await toggle(key(k, st), () => getSound(st, B.family, X.version, mappingOf(session, B)));
    if (!started) return;
    setActive(`${k}-${st}`);
    update((s) => {
      const r = row(s, k, st);
      r.plays++;
      if (!r.firstPlayAt) r.firstPlayAt = Date.now();
    });
  };

  const onAnswer = (k, st, value) => {
    setActive(`${k}-${st}`);
    update((s) => {
      const r = row(s, k, st);
      if (r.response && r.response !== value) r.changes++;
      r.response = value;
      r.rtMs = r.firstPlayAt ? Date.now() - r.firstPlayAt : 0;
    });
  };

  const complete = B.sets.every((X) => X.order.every((st) => X.rows[st]?.response)) &&
    B.prefer && B.easier && RATINGS.every(([k]) => B.ratings.A[k] && B.ratings.B[k]);

  const setCard = (k) => {
    const X = B.sets[k];
    return (
      <section className="set" key={k} aria-label={`Set ${X.label}`}>
        <div className="set-head"><span className="set-tag"><i>{X.label}</i>Set {X.label}</span></div>
        {X.order.map((st, i) => {
          const r = X.rows[st];
          const name = `${X.label}${i + 1}`;
          return (
            <div className={`snd${active === `${k}-${st}` ? ' act' : ''}`} key={st} data-missing={!r?.response || undefined}>
              <div className="snd-top">
                <PlayButton playKey={key(k, st)} onClick={() => onPlay(k, st)} label={`Play sound ${name}`} />
                <div className="snd-name"><b>Sound {name}</b></div>
              </div>
              <div className="opts" role="radiogroup" aria-label={`Battery state for sound ${name}`}>
                {STATES.map((s) => (
                  <label className="opt" key={s.id}>
                    <input type="radio" name={`r-${bi}-${k}-${st}`} value={s.id} checked={r?.response === s.id}
                      onChange={() => onAnswer(k, st, s.id)} />
                    <span><StateIcon state={s.id} size={30} />{s.name}</span>
                  </label>
                ))}
              </div>
            </div>
          );
        })}
      </section>
    );
  };

  return (
    <>
      <div className="block-head">
        <div className="eyebrow">Sound Family {bi + 1} of {n}</div>
        <h1>Match Each Sound to a Battery State</h1>
        <p className="mut">
          Both sets belong to the same family and cover the same five states, in a different order. Play a sound, then pick
          what you think it means. Replay as often as you like.
        </p>
      </div>

      <div className="sets">{setCard(0)}{setCard(1)}</div>

      <section className="card">
        <div className="card-head">
          <h2>Set A or Set B?</h2>
          <p className="mut sm">Replay both sets above if you like, then answer.</p>
        </div>
        <div className="q" data-missing={!B.prefer || undefined}>
          <div className="q-label">Which set would you rather hear on your scooter?</div>
          <Chips name={`pref-${bi}`} label="Preferred set" value={B.prefer}
            options={[['A', 'Set A'], ['B', 'Set B'], ['none', 'No preference']]}
            onChange={(v) => update((s) => { s.blocks[bi].prefer = v; })} />
        </div>
        <div className="q" data-missing={!B.easier || undefined}>
          <div className="q-label">Which set was easier to understand?</div>
          <Chips name={`easy-${bi}`} label="Easier set" value={B.easier}
            options={[['A', 'Set A'], ['B', 'Set B'], ['same', 'About the same']]}
            onChange={(v) => update((s) => { s.blocks[bi].easier = v; })} />
        </div>
        {RATINGS.map(([rk, q, ends]) => (
          <div className="q q-rate" key={rk} data-missing={!(B.ratings.A[rk] && B.ratings.B[rk]) || undefined}>
            <div className="q-label">{q}</div>
            {['A', 'B'].map((L) => (
              <div key={L}>
                <div className="sub">Set {L}</div>
                <Scale name={`q-${bi}-${L}-${rk}`} label={`${q} Set ${L}`} ends={ends} value={B.ratings[L][rk]}
                  onChange={(v) => update((s) => { s.blocks[bi].ratings[L][rk] = v; })} />
              </div>
            ))}
          </div>
        ))}
        <NextButton complete={complete} onNext={onNext}
          message="Please match every sound and answer every question before continuing.">
          {bi + 1 < n ? 'Next Family' : 'Continue'}
        </NextButton>
      </section>
    </>
  );
}
