import { Check } from '@phosphor-icons/react';

export default function ThankYou({ reference }) {
  return (
    <section className="card done-card">
      <div className="done-icon"><Check size={34} weight="bold" /></div>
      <h1>Thank you for taking part.</h1>
      <p className="mut">
        Your answers have been saved. There were no right or wrong answers: what you heard and preferred is exactly what we
        wanted to learn.
      </p>
      {reference && (
        <div className="ref-box">
          <span className="mut sm">Your reference code</span>
          <b>{reference}</b>
          <span className="mut sm">Keep it if you may want to see or delete your answers later: email it to <a href="mailto:rkbehera@kth.se">rkbehera@kth.se</a>.</span>
        </div>
      )}
      <p className="mut sm">You can close this page now. Please don’t share details of the sounds with others who may take the test.</p>
    </section>
  );
}
