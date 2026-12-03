/* Researcher view: every sound in the study on one page, in sheet order
   (family → concrete/synth → normal/inverted → the five states). Not linked from the participant test. */
import { DownloadSimple, Scooter } from '@phosphor-icons/react';
import { PlayButton } from '../components/ui.jsx';
import StateIcon from '../components/StateIcon.jsx';
import { FAMILIES, STATES, VERSIONS, MAPPINGS } from '../study/design.js';
import { getSound, soundKey, SOUND_BASE } from '../audio/sounds.js';
import { toggle } from '../audio/player.js';
import catalog from '../study/catalog.json';

const find = (f, v, m, s) => catalog.find((c) => c.family === f && c.version === v && c.mapping === m && c.state === s);
const recorded = catalog.filter((c) => c.file).length;

function Cell({ family, version, mapping, state }) {
  const c = find(family, version, mapping, state);
  const key = soundKey(state, family, version, mapping);
  const stateName = STATES.find((s) => s.id === state).name;
  return (
    <div className={`g-cell${c?.file ? '' : ' ph'}`}>
      <span className="g-state"><StateIcon state={state} size={16} /> {stateName}</span>
      <div className="g-cell-top">
        <PlayButton playKey={key} label={`Play #${c?.id ?? ''} ${family} ${version} ${mapping} ${stateName}`}
          onClick={() => toggle(key, () => getSound(state, family, version, mapping))} />
        <b className="g-id">#{c?.id ?? '–'}</b>
      </div>
      {c?.idea && <p className="g-idea">{c.idea}</p>}
      {c?.file
        ? <a className="g-file" href={SOUND_BASE + c.file} download><DownloadSimple size={13} /> {c.file.split('/').pop()}</a>
        : <span className="g-tag">Placeholder (no recording yet)</span>}
    </div>
  );
}

export default function Gallery() {
  return (
    <>
      <header className="top g-top">
        <div className="top-in">
          <div className="brand"><span className="brand-mark"><Scooter size={18} weight="bold" /></span>Sound gallery</div>
          <div className="top-step"><b>{recorded} of {catalog.length}</b><span> recorded</span></div>
        </div>
      </header>
      <main className="gallery">
        <section className="card">
          <div className="card-head" style={{ marginBottom: 12 }}>
            <div className="eyebrow">For researchers · not shown to participants</div>
            <h1>All study sounds</h1>
            <p className="mut">
              Every sound as participants hear it (mono, loudness-matched), in the order of the allocation sheet.
              Numbers match the sheet’s ID column. Sounds without a recording play the browser placeholder.
            </p>
          </div>
          <nav className="g-jump" aria-label="Families">
            {FAMILIES.map((f) => <a key={f.id} className="pill" href={`#${f.id}`}>{f.name}</a>)}
          </nav>
        </section>

        {FAMILIES.map((f) => {
          const owner = catalog.find((c) => c.family === f.id)?.owner;
          return (
            <section className="card g-fam" id={f.id} key={f.id}>
              <div className="g-fam-head">
                <h2>{f.name}</h2>
                <span className="mut sm">Concrete: {f.concrete} · Synth: {f.synth}{owner ? ` · ${owner}` : ''}</span>
              </div>
              {VERSIONS.map((v) => MAPPINGS.map((m) => (
                <div className="g-row" key={v + m}>
                  <div className="g-row-label">
                    <b>{v === 'concrete' ? 'Concrete' : 'Synthesized'}</b>
                    <span className={`g-map ${m}`}>{m === 'normal' ? 'Normal' : 'Inverted'}</span>
                  </div>
                  <div className="g-cells">
                    {STATES.map((s) => <Cell key={s.id} family={f.id} version={v} mapping={m} state={s.id} />)}
                  </div>
                </div>
              )))}
            </section>
          );
        })}

        <p className="mut sm g-credit">
          Insects (concrete) uses a field-cricket recording from the ESC-50 dataset (K. J. Piczak, 2015), clip 5-216216-A,
          originally from Freesound, licence CC BY-NC 3.0.
        </p>
      </main>
    </>
  );
}
