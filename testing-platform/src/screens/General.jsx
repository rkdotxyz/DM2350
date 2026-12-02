import { ArrowUp, ArrowDown, ArrowRight } from '@phosphor-icons/react';
import { Chips, PlayButton } from '../components/ui.jsx';
import { toggle } from '../audio/player.js';
import { getSound } from '../audio/sounds.js';

const RIDE = ['Never', 'A few times', 'Monthly', 'Weekly or more'];
const MUSIC = ['None', 'Under 2 years', '2–5 years', 'Over 5 years'];

export default function General({ session, update, onNext }) {
  const n = session.blocks.length;
  /* Families are named by the order the participant heard them, never by design name. */
  const heardAs = (fam) => session.blocks.findIndex((b) => b.family === fam) + 1;
  const example = (fam) => {
    const B = session.blocks.find((b) => b.family === fam);
    const version = B.prefer === 'A' || B.prefer === 'B' ? B.sets['AB'.indexOf(B.prefer)].version : B.sets[0].version;
    return () => getSound('low', fam, version, session.mapping);
  };
  const move = (i, d) => update((s) => { const r = s.ranking; [r[i], r[i + d]] = [r[i + d], r[i]]; });
  const { scooterUse, music } = session.about;
  const ready = scooterUse && music;

  return (
    <>
      <section className="card">
        <div className="card-head">
          <div className="eyebrow">General questions</div>
          <h1>Which sound family would you want on your scooter?</h1>
          <p className="mut">One example from each family you heard. Order them from most to least preferred.</p>
        </div>
        <ol className="rank">
          {session.ranking.map((fam, i) => (
            <li key={fam}>
              <span className="n">{i + 1}</span>
              <PlayButton playKey={`rank-${fam}`} onClick={() => toggle(`rank-${fam}`, example(fam))} label={`Play example from family ${heardAs(fam)}`} />
              <span className="t">Family {heardAs(fam)}</span>
              <button type="button" className="mv" disabled={!i} onClick={() => move(i, -1)} aria-label={`Move family ${heardAs(fam)} up`}><ArrowUp size={16} /></button>
              <button type="button" className="mv" disabled={i === n - 1} onClick={() => move(i, 1)} aria-label={`Move family ${heardAs(fam)} down`}><ArrowDown size={16} /></button>
            </li>
          ))}
        </ol>
      </section>

      <section className="card">
        <div className="card-head"><h2>About you</h2></div>
        <div className="q">
          <div className="q-label">How often do you ride an e-scooter?</div>
          <Chips name="ride" label="E-scooter use" value={scooterUse} options={RIDE.map((v) => [v, v])}
            onChange={(v) => update((s) => { s.about.scooterUse = v; })} />
        </div>
        <div className="q">
          <div className="q-label">Musical training</div>
          <Chips name="music" label="Musical training" value={music} options={MUSIC.map((v) => [v, v])}
            onChange={(v) => update((s) => { s.about.music = v; })} />
        </div>
      </section>

      <div className={`actionbar${ready ? ' ready' : ''}`}>
        <span>{ready ? 'All answered' : 'Answer both questions about you to continue'}</span>
        <button type="button" className="btn pri" disabled={!ready} onClick={onNext}>Continue <ArrowRight size={16} weight="bold" /></button>
      </div>
    </>
  );
}
