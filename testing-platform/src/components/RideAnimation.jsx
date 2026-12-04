/* Intro animation: a rider on an e-scooter in daytime city traffic, then a zoom onto the handlebar display,
   where the battery runs down (speed steady), the scooter stops, and the charger is connected. No sound, so it
   never plays a study sound before the test. The street keeps moving with CSS; a small timeline drives the
   zoom and the display. People who ask for reduced motion get a still frame. */
import { useEffect, useRef, useState } from 'react';
import StateIcon from './StateIcon.jsx';

/* ms from the start of each loop */
const TIMELINE = [
  [0, 'street'],
  [3000, 'zoom'],
  [4350, 'high'],
  [6500, 'draining'],
  [8500, 'low'],
  [10500, 'out'],
  [13000, 'charging'],
  [15600, 'unzoom'],
];
const LOOP_MS = 17400;
const SPEED = 18;
const DASH = ['high', 'draining', 'low', 'out', 'charging'];

/* Zoom target: the little display on the scooter's stem, in viewBox units (400 × 300). */
const TARGET = { x: 195.5, y: 218.5 };

/* Skyline tile (400 wide, drawn twice so it can scroll seamlessly). [x, width, height, colour] */
const FAR = [
  [0, 46, 112, '#c3cedd'], [50, 34, 84, '#b4c1d3'], [88, 58, 128, '#cbd5e2'], [150, 40, 96, '#b9c5d6'],
  [194, 52, 140, '#c6d0de'], [250, 36, 88, '#b2bfd1'], [290, 62, 118, '#ccd5e1'], [356, 40, 100, '#b8c4d5'],
];
const WIN = '#e6ecf4';

function Building({ x, w, h, c }) {
  const top = 196 - h;
  const cols = Math.max(2, Math.floor((w - 8) / 10));
  const rows = Math.floor((h - 16) / 14);
  const wins = [];
  for (let r = 0; r < rows; r++) {
    for (let k = 0; k < cols; k++) {
      wins.push(<rect key={`${r}-${k}`} x={x + 6 + k * ((w - 12) / cols)} y={top + 10 + r * 14} width={4} height={6} rx={1} fill={WIN} />);
    }
  }
  return <g><rect x={x} y={top} width={w} height={h} fill={c} />{wins}</g>;
}

function Tree({ x }) {
  return (
    <g>
      <rect x={x - 2} y={176} width={4} height={22} fill="#8a7259" />
      <circle cx={x} cy={168} r={14} fill="#8fbf8a" />
      <circle cx={x - 9} cy={175} r={9} fill="#7fb37a" />
      <circle cx={x + 9} cy={174} r={10} fill="#9ac995" />
    </g>
  );
}

function Lamp({ x }) {
  return (
    <g stroke="#7b818b" strokeWidth={2} fill="none" strokeLinecap="round">
      <line x1={x} y1={198} x2={x} y2={142} />
      <path d={`M${x} 144 q0 -6 9 -6`} />
      <rect x={x + 7} y={137} width={8} height={3} rx={1.5} fill="#7b818b" stroke="none" />
    </g>
  );
}

function Walker({ x, coat, delay }) {
  return (
    <g className="ra-walker" style={{ animationDelay: delay }}>
      <circle cx={x} cy={178} r={3.6} fill="#e8c4a6" />
      <rect x={x - 3.4} y={182} width={6.8} height={10} rx={2.5} fill={coat} />
      <g className="ra-legs" style={{ transformOrigin: `${x}px 192px` }}>
        <line x1={x - 1.5} y1={191} x2={x - 3} y2={199} stroke="#3a3e46" strokeWidth={2} strokeLinecap="round" />
        <line x1={x + 1.5} y1={191} x2={x + 3} y2={199} stroke="#3a3e46" strokeWidth={2} strokeLinecap="round" />
      </g>
    </g>
  );
}

/* Street-side tile: trees, lamps and pedestrians (moves with the pavement). */
function Near({ dx }) {
  return (
    <g transform={`translate(${dx} 0)`}>
      <Tree x={30} /><Lamp x={95} /><Tree x={170} /><Lamp x={245} /><Tree x={320} /><Lamp x={390} />
      <Walker x={60} coat="#d9774a" delay="0s" />
      <Walker x={210} coat="#5a8f7b" delay="-.3s" />
      <Walker x={286} coat="#8a6cc2" delay="-.15s" />
    </g>
  );
}

function Wheel({ cx, cy }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={9} fill="#1d2026" />
      <circle cx={cx} cy={cy} r={5.5} fill="#5b616b" />
      <g className="ra-spin" style={{ transformOrigin: `${cx}px ${cy}px` }}>
        <line x1={cx - 5} y1={cy} x2={cx + 5} y2={cy} stroke="#c9cdd3" strokeWidth={1.2} />
        <line x1={cx} y1={cy - 5} x2={cx} y2={cy + 5} stroke="#c9cdd3" strokeWidth={1.2} />
      </g>
    </g>
  );
}

function Car({ color, cls }) {
  return (
    <g className={cls}>
      <rect x={0} y={226} width={88} height={16} rx={6} fill={color} />
      <path d="M18 227 l10 -11 h34 l12 11 z" fill={color} />
      <path d="M31 218 h13 v8 h-20 z M48 218 h12 l8 8 h-20 z" fill="#d7e6f3" />
      <circle cx={20} cy={243} r={6} fill="#1d2026" /><circle cx={70} cy={243} r={6} fill="#1d2026" />
      <circle cx={20} cy={243} r={2.5} fill="#8c929b" /><circle cx={70} cy={243} r={2.5} fill="#8c929b" />
      <rect x={84} y={230} width={4} height={4} rx={1} fill="#ffe08a" />
    </g>
  );
}

function Cyclist() {
  return (
    <g className="ra-cyclist">
      <circle cx={0} cy={260} r={9} fill="none" stroke="#2a2d33" strokeWidth={2} />
      <circle cx={34} cy={260} r={9} fill="none" stroke="#2a2d33" strokeWidth={2} />
      <path d="M0 260 l12 -16 h14 l8 16 M12 244 l8 16 l6 -16" fill="none" stroke="#3a7d5c" strokeWidth={2} strokeLinejoin="round" />
      <line x1={26} y1={244} x2={28} y2={238} stroke="#2a2d33" strokeWidth={2} />
      <path d="M14 241 l6 -16 l10 10" fill="none" stroke="#e7b33a" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={21} cy={220} r={4.5} fill="#e8c4a6" />
      <path d="M16.5 219 a4.6 4.6 0 0 1 9 0 z" fill="#2f5bff" />
    </g>
  );
}

/* Rider on an e-scooter, side view, heading right. The small display sits on the stem below the handlebar. */
function Rider() {
  return (
    <g className="ra-bob">
      <Wheel cx={128} cy={281} />
      <Wheel cx={198} cy={281} />
      <rect x={124} y={268} width={66} height={6} rx={3} fill="#2a2d33" />
      <line x1={190} y1={272} x2={198} y2={281} stroke="#2a2d33" strokeWidth={3} strokeLinecap="round" />
      <line x1={188} y1={272} x2={199} y2={196} stroke="#3b4048" strokeWidth={4} strokeLinecap="round" />
      <line x1={195} y1={196} x2={206} y2={195} stroke="#2a2d33" strokeWidth={3.5} strokeLinecap="round" />
      {/* handlebar display */}
      <rect x={189} y={214} width={13} height={9} rx={2} fill="#101215" stroke="#5b616b" strokeWidth={0.8} />
      <rect x={191.5} y={216.5} width={5} height={1.4} rx={0.7} fill="#e9ecef" />
      <rect x={191.5} y={219.3} width={8} height={1.2} rx={0.6} fill="#4fd18b" />
      {/* rider */}
      <line x1={150} y1={269} x2={156} y2={240} stroke="#2a2d33" strokeWidth={6} strokeLinecap="round" />
      <line x1={164} y1={269} x2={160} y2={240} stroke="#353942" strokeWidth={6} strokeLinecap="round" />
      <rect x={146} y={265} width={11} height={5} rx={2} fill="#f2f3f5" />
      <rect x={160} y={265} width={11} height={5} rx={2} fill="#f2f3f5" />
      <path d="M152 242 l6 -36 q2 -6 9 -4 l3 1 q5 2 4 8 l-6 33 z" fill="#2f5bff" />
      <rect x={142} y={210} width={11} height={20} rx={3} fill="#24324f" />
      <path d="M168 212 q14 -6 28 -15" fill="none" stroke="#2f5bff" strokeWidth={5} strokeLinecap="round" />
      <circle cx={198} cy={197} r={2.8} fill="#e8c4a6" />
      <circle cx={170} cy={193} r={8} fill="#e8c4a6" />
      <path d="M161 192 a9.5 9.5 0 0 1 19 -1 l1 2 h-20 z" fill="#f6f7f9" stroke="#c9cdd3" strokeWidth={0.8} />
      <line x1={177} y1={188} x2={181} y2={190} stroke="#2a2d33" strokeWidth={1.6} strokeLinecap="round" />
    </g>
  );
}

function Street() {
  return (
    <svg className="ra-svg" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="ra-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#cfe2f6" /><stop offset="1" stopColor="#f3f1ea" />
        </linearGradient>
      </defs>
      <rect width="400" height="300" fill="url(#ra-sky)" />
      <circle cx="338" cy="46" r="20" fill="#fff1c2" />
      <circle cx="338" cy="46" r="13" fill="#ffe08a" />
      <g className="ra-far">
        {[0, 400].map((o) => <g key={o}>{FAR.map(([x, w, h, c]) => <Building key={x} x={x + o} w={w} h={h} c={c} />)}</g>)}
      </g>
      <rect y="196" width="400" height="20" fill="#dcd7cd" />
      <g className="ra-near"><Near dx={0} /><Near dx={400} /></g>
      <rect y="214" width="400" height="3" fill="#bfb9ae" />
      <rect y="217" width="400" height="83" fill="#4b5058" />
      <g className="ra-dash">
        {Array.from({ length: 14 }, (_, i) => <rect key={i} x={i * 60} y={251} width={30} height={3} rx={1.5} fill="#e9e6df" />)}
      </g>
      <Car color="#e0574f" cls="ra-car ra-car1" />
      <Car color="#3d6fd6" cls="ra-car ra-car2" />
      <Cyclist />
      <Rider />
    </svg>
  );
}

function Display({ state, speed }) {
  return (
    <div className="ra-display">
      <div className="ra-screen">
        <div className="ra-top"><span className="ra-dot" /><span>12:40</span></div>
        <div className={`ra-speed${speed === 0 ? ' stop' : ''}`}>{speed}<small>km/h</small></div>
        <div className="ra-batt" key={state}><StateIcon state={state} size={46} /></div>
      </div>
    </div>
  );
}

const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export default function RideAnimation() {
  const [phase, setPhase] = useState('street');
  const [speed, setSpeed] = useState(SPEED);
  const timers = useRef([]);

  useEffect(() => {
    if (reducedMotion()) return undefined;
    const clear = () => { timers.current.forEach(clearTimeout); timers.current.forEach(clearInterval); timers.current = []; };
    const run = () => {
      clear();
      setSpeed(SPEED);
      TIMELINE.forEach(([at, p]) => timers.current.push(setTimeout(() => setPhase(p), at)));
      /* out of battery: the speed rolls down to 0 */
      const [outAt] = TIMELINE.find(([, p]) => p === 'out');
      timers.current.push(setTimeout(() => {
        let v = SPEED;
        const id = setInterval(() => { v -= 1; setSpeed(Math.max(v, 0)); if (v <= 0) clearInterval(id); }, 55);
        timers.current.push(id);
      }, outAt + 250));
      timers.current.push(setTimeout(run, LOOP_MS));
    };
    /* Browsers pause CSS animation in a hidden tab but keep timers running, which would put the zoom and the
       display out of step. Stop while hidden and start again from the street when the page is visible. */
    const onVisibility = () => {
      clear();
      if (document.visibilityState === 'visible') { setPhase('street'); run(); }
    };
    document.addEventListener('visibilitychange', onVisibility);
    if (document.visibilityState === 'visible') run();
    return () => { clear(); document.removeEventListener('visibilitychange', onVisibility); };
  }, []);

  const zoomed = phase !== 'street' && phase !== 'unzoom';
  const showDash = DASH.includes(phase);
  /* while the display fades out (unzoom), keep showing the charger state instead of snapping back */
  const battery = showDash ? phase : phase === 'unzoom' ? 'charging' : 'high';
  const shownSpeed = ['out', 'charging', 'unzoom'].includes(phase) ? speed : SPEED;

  return (
    <div className="ride-anim" role="img"
      aria-label="Illustration: someone rides an e-scooter along a busy city street. The view zooms onto the handlebar display, where the battery runs down until the scooter stops, and then the charger is connected.">
      <div className={`ra-stage${zoomed ? ' zoomed' : ''}`} style={{ transformOrigin: `${(TARGET.x / 400) * 100}% ${(TARGET.y / 300) * 100}%` }}>
        <Street />
      </div>
      <div className={`ra-dash-wrap${showDash ? ' on' : ''}`}><Display state={battery} speed={shownSpeed} /></div>
    </div>
  );
}
