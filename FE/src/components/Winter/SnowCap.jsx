import { useWinter } from './winterContext';

const BASE = 1200;

/**
 * Deterministic pseudo-random so every mount renders the same drift —
 * the cap must never grow or shift between renders.
 */
function wobble(seed) {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function noise1D(t, seed, octaves = 3) {
  let value = 0;
  let amp = 1;
  let norm = 0;
  for (let o = 0; o < octaves; o += 1) {
    const freq = 2 ** o;
    const x = t * freq;
    const i = Math.floor(x);
    const f = x - i;
    const smooth = f * f * (3 - 2 * f);
    const a = wobble(seed + i * 13.7 + o * 101);
    const b = wobble(seed + (i + 1) * 13.7 + o * 101);
    value += (a + (b - a) * smooth) * amp;
    norm += amp;
    amp *= 0.55;
  }
  return value / norm;
}

function smoothThrough(points) {
  let d = `M${points[0][0].toFixed(1)} ${points[0][1].toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[Math.max(i - 1, 0)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(i + 2, points.length - 1)];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d;
}

function driftPath(w, h, seed, samples = 24) {
  const points = [];
  for (let i = 0; i <= samples; i += 1) {
    const t = i / samples;
    const edge = Math.min(1, Math.min(t, 1 - t) * 7);
    const depth = 0.34 + 0.66 * noise1D(t * 3.2, seed);
    points.push([t * w, h - h * depth * edge]);
  }
  return `${smoothThrough(points)} L${w} ${h} L0 ${h} Z`;
}

function iciclePath(w, base, len, seed, samples = 14) {
  const points = [];
  for (let i = 0; i <= samples; i += 1) {
    const t = i / samples;
    const drip = noise1D(t * 5.3 + 20, seed);
    const edge = Math.min(1, Math.min(t, 1 - t) * 8);
    points.push([t * w, base + len * drip * drip * edge]);
  }
  return `${smoothThrough(points)} L${w} ${base} L0 ${base} Z`;
}

/**
 * A static, irregular snow drift resting on the top edge of its
 * relatively-positioned parent. Purely decorative: never affects layout,
 * always pointer-events: none, and unmounted entirely outside December.
 */
export function SnowCap({ className = '', height = 18, seed = 3, dips = false }) {
  const { isActive } = useWinter();

  if (!isActive) return null;

  // The drift's flat base sits exactly on the parent's top edge (the span's
  // bottom); icicles drape a few pixels below the edge onto the surface.
  const dripLen = dips ? Math.round(height * 0.7) : 0;
  const drift = driftPath(BASE, height, seed);
  const icicles = dripLen ? iciclePath(BASE, height, dripLen, seed + 55) : null;

  return (
    <span
      className={`snow-cap ${className}`.trim()}
      aria-hidden="true"
      style={{ height: `${height}px` }}
    >
      <svg
        viewBox={`0 0 ${BASE} ${height + dripLen}`}
        preserveAspectRatio="none"
        style={{ height: `${height + dripLen}px` }}
        xmlns="http://www.w3.org/2000/svg"
      >
        <path d={drift} fill="#a9c2dd" transform="translate(0 1.8)" />
        {icicles && <path d={icicles} fill="#a9c2dd" transform="translate(0 1.4)" />}
        {icicles && <path d={icicles} fill="#dcebf7" />}
        <path d={drift} fill="#e9f2fb" />
      </svg>
    </span>
  );
}
