import { PlayButton } from '../components/ui.jsx';
import { toggle } from '../audio/player.js';
import { getSound } from '../audio/sounds.js';

const KEY = 'speaker-check';

export default function SpeakerCheck({ session, update, onDone }) {
  const { plays, hadTrouble } = session.speakerCheck;

  const onPlay = async () => {
    const started = await toggle(KEY, () => getSound('high', 'tonal', 'synth', 'normal'));
    if (started) update((s) => { s.speakerCheck.plays++; });
  };

  return (
    <section className="card check-card">
      <div className="eyebrow">Sound Check</div>
      <h1>Can You Hear This?</h1>
      <p className="mut">Play the sound and set a comfortable volume. Keep the volume the same until the end of the test.</p>
      <div style={{ margin: '14px 0 4px' }}>
        <PlayButton playKey={KEY} onClick={onPlay} label="Play test sound" large />
      </div>
      <span className="mut sm">{plays ? 'Play again as often as you like' : 'Tap to play'}</span>
      {hadTrouble && (
        <div className="tips">
          <b>A Few Things to Try</b>
          <ul>
            <li>Turn up the volume and check your device isn’t muted.</li>
            <li>On a phone, turn off silent mode.</li>
            <li>Check your headphones are connected and selected as the output.</li>
          </ul>
        </div>
      )}
      <div className="actions">
        <button type="button" className="btn" disabled={!plays} onClick={() => update((s) => { s.speakerCheck.hadTrouble = true; })}>
          I Can’t Hear It
        </button>
        <button type="button" className="btn pri" disabled={!plays}
          onClick={() => { update((s) => { s.speakerCheck.heard = true; }); onDone(); }}>
          Yes, I Can Hear It
        </button>
      </div>
    </section>
  );
}
