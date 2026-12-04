import { useCallback, useEffect, useState } from 'react';
import { Scooter } from '@phosphor-icons/react';
import Intro from './screens/Intro.jsx';
import SpeakerCheck from './screens/SpeakerCheck.jsx';
import FamilyBlock from './screens/FamilyBlock.jsx';
import General from './screens/General.jsx';
import Feedback from './screens/Feedback.jsx';
import ThankYou from './screens/ThankYou.jsx';
import { createSession, loadSaved, saveProgress, uid, refCode } from './lib/session.js';
import { submitSession, assignInversion, flushPending } from './lib/api.js';
import { stop } from './audio/player.js';

/* Stages: intro → speaker → block (×4) → general → feedback → done */
function stepInfo(s) {
  if (!s) return { label: 'Welcome', at: 0 };
  const n = s.blocks.length, total = n + 4;
  switch (s.stage) {
    case 'speaker': return { label: 'Sound Check', at: 1, total };
    case 'block': return { label: `Family ${s.blockIndex + 1} of ${n}`, at: 2 + s.blockIndex, total };
    case 'general': return { label: 'General Questions', at: n + 2, total };
    case 'feedback': return { label: 'Feedback', at: n + 3, total };
    default: return { label: 'Done', at: total, total };
  }
}

export default function App() {
  const [saved] = useState(loadSaved);
  const [session, setSession] = useState(null);

  /* update(s => { s.x = 1 }) — mutate a copy, never the current state */
  const update = useCallback((fn) => setSession((s) => { const n = structuredClone(s); fn(n); return n; }), []);
  const go = (stage) => { stop(); update((s) => { s.stage = stage; }); };

  useEffect(() => { flushPending(); }, []); /* resend anything that failed to send last time */
  useEffect(() => { if (session) saveProgress(session); }, [session]);
  const stageKey = session ? `${session.stage}-${session.blockIndex}` : 'intro';
  useEffect(() => { window.scrollTo(0, 0); }, [stageKey]);

  let view;
  if (!session) {
    view = <Intro resumable={!!saved} onResume={() => setSession(saved)} onBegin={async (info) => {
      const sessionId = uid();
      const { inverted, source } = await assignInversion(sessionId, info.participantId.trim());
      setSession(createSession({ ...info, sessionId, inverted, assignmentSource: source }));
    }} />;
  } else if (session.stage === 'speaker') {
    view = <SpeakerCheck session={session} update={update} onDone={() => go('block')} />;
  } else if (session.stage === 'block') {
    view = <FamilyBlock key={session.blockIndex} session={session} update={update}
      onNext={() => {
        stop();
        update((s) => { if (s.blockIndex + 1 < s.blocks.length) s.blockIndex++; else s.stage = 'general'; });
      }} />;
  } else if (session.stage === 'general') {
    view = <General session={session} update={update} onNext={() => go('feedback')} />;
  } else if (session.stage === 'feedback') {
    view = <Feedback session={session} update={update} onSubmit={async () => {
      const done = { ...session, finishedAt: new Date().toISOString(), stage: 'done' };
      await submitSession(done);
      setSession(done);
    }} />;
  } else {
    view = <ThankYou reference={refCode(session.sessionId)} />;
  }

  const step = stepInfo(session);
  return (
    <>
      <header className="top">
        <div className="top-in">
          <div className="brand"><span className="brand-mark"><Scooter size={18} weight="bold" /></span>Scooter Sound Test</div>
          {step.total && (
            <div className="top-step"><b>{step.label}</b><span> · Step {Math.min(step.at, step.total)} of {step.total}</span></div>
          )}
        </div>
        <div className="bar"><i style={{ width: `${step.total ? (step.at / step.total) * 100 : 0}%` }} /></div>
      </header>
      <main>{view}</main>
    </>
  );
}
