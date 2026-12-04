import { ArrowUp, ArrowDown } from '@phosphor-icons/react';
import { PlayButton, NextButton } from '../components/ui.jsx';
import { toggle } from '../audio/player.js';
import { getSound } from '../audio/sounds.js';
import { mappingOf } from '../lib/session.js';

export default function General({ session, update, onNext }) {
  const n = session.blocks.length;
  /* Families are named by the order the participant heard them, never by design name. */
  const heardAs = (fam) => session.blocks.findIndex((b) => b.family === fam) + 1;
  const example = (fam) => {
    const B = session.blocks.find((b) => b.family === fam);
    const version = B.prefer === 'A' || B.prefer === 'B' ? B.sets['AB'.indexOf(B.prefer)].version : B.sets[0].version;
    return () => getSound('low', fam, version, mappingOf(session, B));
  };
  const move = (i, d) => update((s) => { const r = s.ranking; [r[i], r[i + d]] = [r[i + d], r[i]]; });

  return (
    <>
      <section className="card">
        <div className="card-head">
          <div className="eyebrow">General Questions</div>
          <h1>Which Sound Family Would You Want on Your Scooter?</h1>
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
        <NextButton complete onNext={onNext}>Continue</NextButton>
      </section>
    </>
  );
}
