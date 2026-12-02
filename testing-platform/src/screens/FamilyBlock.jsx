import { useState } from 'react';
import { CheckCircle, LockSimple, ArrowRight } from '@phosphor-icons/react';
import StateIcon from '../components/StateIcon.jsx';
import { PlayButton, Chips, Scale } from '../components/ui.jsx';
import { STATES } from '../study/design.js';
import { toggle } from '../audio/player.js';
import { getSound } from '../audio/sounds.js';
import { emptyRow } from '../lib/session.js';

export const RATINGS = [
  ['pleasant', 'How pleasant is each set?', ['Unpleasant', 'Pleasant']],
  ['annoying', 'How annoying would each set be to people nearby?', ['Not at all', 'Very']],
  ['fit', 'How well does each set suit a scooter?', ['Not at all', 'Very well']],
];

const setDone = (X) => X.order.every((st) => X.rows[st]?.response);
const plural = (c, w) => `${c} ${w}${c > 1 ? 's' : ''}`;

export default function FamilyBlock({ session, update, onNext }) {
  const bi = session.blockIndex;
  const B = session.blocks[bi];
  const n = session.blocks.length;
  const [active, setActive] = useState(null);

  const key = (k, st) => `b${bi}-${k}-${st}`;
  const aDone = setDone(B.sets[0]);
  const both = aDone && setDone(B.sets[1]);

  const onPlay = async (k, st) => {
    const X = B.sets[k];
    const started = await toggle(key(k, st), () => getSound(st, B.family, X.version, session.mapping));
    if (!started) return;
    setActive(`${k}-${st}`);
    update((s) => {
      const rows = s.blocks[bi].sets[k].rows;
      const r = rows[st] || (rows[st] = emptyRow());
      r.plays++;
      if (!r.firstPlayAt) r.firstPlayAt = Date.now();
    });
  };

  const onAnswer = (k, st, value) => {
    setActive(`${k}-${st}`);
    update((s) => {
      const r = s.blocks[bi].sets[k].rows[st];
      if (r.response && r.response !== value) r.changes++;
      r.response = value;
      r.rtMs = Date.now() - r.firstPlayAt;
    });
  };

  const left = B.sets.reduce((sum, X) => sum + X.order.filter((st) => !X.rows[st]?.response).length, 0);
  const qLeft = (B.prefer ? 0 : 1) + (B.easier ? 0 : 1) +
    RATINGS.reduce((sum, [k]) => sum + (B.ratings.A[k] ? 0 : 1) + (B.ratings.B[k] ? 0 : 1), 0);
  const remaining = [left && plural(left, 'sound'), qLeft && plural(qLeft, 'question')].filter(Boolean).join(' and ');

  const setCard = (k) => {
    const X = B.sets[k];
    const locked = k === 1 && !aDone;
    const done = setDone(X);
    return (
      <section className={`set${locked ? ' locked' : ''}`} key={k} aria-label={`Set ${X.label}`}>
        <div className="set-head">
          <span className="set-tag"><i>{X.label}</i>Set {X.label}</span>
          <span className={`status${done ? ' done' : ''}`}>
            {done ? <><CheckCircle size={16} weight="fill" /> All matched</> : locked ? 'Locked' : `${X.order.filter((st) => X.rows[st]?.response).length} / 5 matched`}
          </span>
        </div>
        {locked && (
          <div className="lock"><span><LockSimple size={20} /></span>Finish Set A to unlock</div>
        )}
        {X.order.map((st, i) => {
          const r = X.rows[st];
          const name = `${X.label}${i + 1}`;
          const sub = !r?.plays ? 'Play to answer' : r.response ? `Played ${r.plays}×` : 'Which state is it?';
          return (
            <div className={`snd${active === `${k}-${st}` ? ' act' : ''}`} key={st}>
              <div className="snd-top">
                <PlayButton playKey={key(k, st)} onClick={() => onPlay(k, st)} label={`Play sound ${name}`} disabled={locked} />
                <div className="snd-name"><b>Sound {name}</b><span>{sub}</span></div>
              </div>
              <div className="opts" role="radiogroup" aria-label={`Battery state for sound ${name}`}>
                {STATES.map((s) => (
                  <label className="opt" key={s.id}>
                    <input type="radio" name={`r-${bi}-${k}-${st}`} value={s.id} checked={r?.response === s.id}
                      disabled={!r?.plays || locked} onChange={() => onAnswer(k, st, s.id)} />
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
        <div className="eyebrow">Sound family {bi + 1} of {n}</div>
        <h1>Match each sound to a battery state</h1>
        <p className="mut">
          Both sets belong to the same family and cover the same five states, in a different order. Play a sound, then pick
          what you think it means. Finish Set A first, then Set B. Replay as often as you like.
        </p>
      </div>

      <div className="sets">{setCard(0)}{setCard(1)}</div>

      <section className="card">
        <div className="card-head">
          <h2>Set A or Set B?</h2>
          <p className="mut sm">{both ? 'Replay both sets above if you like, then answer.' : 'Unlocks once both sets are matched.'}</p>
        </div>
        <fieldset disabled={!both}>
          <div className="q">
            <div className="q-label">Which set would you rather hear on your scooter?</div>
            <Chips name={`pref-${bi}`} label="Preferred set" value={B.prefer}
              options={[['A', 'Set A'], ['B', 'Set B'], ['none', 'No preference']]}
              onChange={(v) => update((s) => { s.blocks[bi].prefer = v; })} />
          </div>
          <div className="q">
            <div className="q-label">Which set was easier to understand?</div>
            <Chips name={`easy-${bi}`} label="Easier set" value={B.easier}
              options={[['A', 'Set A'], ['B', 'Set B'], ['same', 'About the same']]}
              onChange={(v) => update((s) => { s.blocks[bi].easier = v; })} />
          </div>
          {RATINGS.map(([rk, q, ends]) => (
            <div className="q q-rate" key={rk}>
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
        </fieldset>
      </section>

      <div className={`actionbar${remaining ? '' : ' ready'}`}>
        <span>{remaining ? `${remaining} left` : <><CheckCircle size={18} weight="fill" /> Family {bi + 1} complete</>}</span>
        <button type="button" className="btn pri" disabled={!!remaining} onClick={onNext}>
          {bi + 1 < n ? 'Next family' : 'Continue'} <ArrowRight size={16} weight="bold" />
        </button>
      </div>
    </>
  );
}
