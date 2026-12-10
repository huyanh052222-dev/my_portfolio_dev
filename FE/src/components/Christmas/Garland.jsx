import { useChristmasSeason } from '../Winter/winterContext';
import './christmas.css';

/**
 * Christmas string lights hanging along the top edge of the host section.
 * Pure decoration: pointer-events none, zero layout impact (absolutely
 * positioned), unmounted entirely outside December.
 */

const W = 1200; // viewBox width; preserveAspectRatio="none" stretches the wire
const BULB_COUNT = 16;
const COLORS = ['#d1424c', '#2f8f52', '#e8c400', '#3f7fd0', '#8b54c9'];

// Wire: ends at y=2, quadratic control at y=32 -> centre sag ≈ 15px.
// y(t) = 2 + 60·t·(1−t)
const yAt = (t) => 2 + 60 * t * (1 - t);

export function Garland({ seed = 0 }) {
  const isChristmas = useChristmasSeason();
  if (!isChristmas) return null;

  const bulbs = Array.from({ length: BULB_COUNT }, (_, i) => {
    const t = (i + 0.5) / BULB_COUNT;
    const color = COLORS[(i + seed) % COLORS.length];
    const duration = 1.5 + ((i * 7 + seed) % 5) * 0.35;
    const delay = ((i * 13 + seed * 5) % 10) * 0.21;
    return { t, color, duration, delay, key: i };
  });

  return (
    <div className="xmas-garland" aria-hidden="true">
      <svg
        className="xmas-garland__wire"
        viewBox={`0 0 ${W} 30`}
        preserveAspectRatio="none"
      >
        <path d={`M0 2 Q${W / 2} 32 ${W} 2`} fill="none" stroke="var(--xmas-wire)" strokeWidth="2" />
      </svg>
      {bulbs.map((b) => (
        <span
          key={b.key}
          className="xmas-bulb"
          style={{
            left: `${b.t * 100}%`,
            top: `${yAt(b.t)}px`,
            '--bulb': b.color,
            animationDuration: `${b.duration}s`,
            animationDelay: `${b.delay}s`,
          }}
        />
      ))}
    </div>
  );
}

export default Garland;
