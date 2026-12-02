import { BatteryFull, BatteryCharging, BatteryMedium, BatteryLow, BatteryEmpty, ArrowDown } from '@phosphor-icons/react';

/* Phosphor battery icons per state. "Draining fast" adds a small down-arrow badge. */
const ICONS = {
  high: [BatteryFull, 'ok'],
  charging: [BatteryCharging, 'acc'],
  draining: [BatteryMedium, 'warn'],
  low: [BatteryLow, 'warn'],
  out: [BatteryEmpty, 'bad'],
};

export default function StateIcon({ state, size = 28, weight = 'regular', tone = true }) {
  const [Icon, t] = ICONS[state];
  return (
    <span className={`si${tone ? ` t-${t}` : ''}`} style={{ '--s': `${size}px` }} aria-hidden="true">
      <Icon size={size} weight={weight} />
      {state === 'draining' && (
        <span className="si-badge"><ArrowDown size={Math.round(size * 0.32)} weight="bold" /></span>
      )}
    </span>
  );
}
