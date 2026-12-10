import { useChristmasSeason } from '../Winter/winterContext';
import './christmas.css';

/**
 * Snow-dusted Christmas trees near the outer edges of the Hero Section.
 * Hidden entirely on compact screens; decorative inline SVG only.
 */

function Tree({ className = '', lights = true }) {
  return (
    <svg viewBox="0 0 100 148" className={`xmas-tree ${className}`} aria-hidden="true">
      <rect x="45" y="128" width="10" height="16" fill="#5a4632" />
      <path d="M50 8 L78 56 L22 56 Z" fill="#2f5d3f" />
      <path d="M50 38 L85 92 L15 92 Z" fill="#2a5438" />
      <path d="M50 70 L92 128 L8 128 Z" fill="#244a31" />

      {/* snow on the branch undersides */}
      <path d="M22 56 Q36 50 50 56 Q64 50 78 56 L78 56 Q64 62 50 58 Q36 62 22 56 Z" fill="#f2f7fc" opacity="0.92" />
      <path d="M15 92 Q32 85 50 92 Q68 85 85 92 Q68 99 50 95 Q32 99 15 92 Z" fill="#f2f7fc" opacity="0.92" />
      <path d="M8 128 Q28 120 50 128 Q72 120 92 128 Q72 135 50 131 Q28 135 8 128 Z" fill="#f2f7fc" opacity="0.92" />

      {/* star */}
      <path d="M50 2 L52.6 7.4 L58 8 L53.8 11.8 L55 17.4 L50 14.4 L45 17.4 L46.2 11.8 L42 8 L47.4 7.4 Z" fill="#d9b900" />

      {/* ornaments */}
      <g>
        <circle cx="42" cy="46" r="2.6" fill="#d1424c" />
        <circle cx="60" cy="50" r="2.4" fill="#e8c400" />
        <circle cx="34" cy="82" r="2.8" fill="#d1424c" />
        <circle cx="52" cy="86" r="2.4" fill="#f4f2ec" />
        <circle cx="68" cy="80" r="2.6" fill="#e8c400" />
        <circle cx="26" cy="118" r="2.8" fill="#e8c400" />
        <circle cx="50" cy="120" r="2.6" fill="#d1424c" />
        <circle cx="74" cy="116" r="2.8" fill="#d1424c" />
      </g>

      {/* warm lights */}
      {lights && (
        <g fill="#ffe9a8">
          <circle className="xmas-tree__light" cx="50" cy="30" r="1.7" />
          <circle className="xmas-tree__light" cx="44" cy="64" r="1.7" />
          <circle className="xmas-tree__light" cx="62" cy="68" r="1.7" />
          <circle className="xmas-tree__light" cx="30" cy="104" r="1.7" />
          <circle className="xmas-tree__light" cx="58" cy="106" r="1.7" />
          <circle className="xmas-tree__light" cx="82" cy="122" r="1.7" />
        </g>
      )}
    </svg>
  );
}

export function ChristmasTrees() {
  const isChristmas = useChristmasSeason();
  if (!isChristmas) return null;

  return (
    <div className="xmas-layer xmas-layer--trees" aria-hidden="true">
      <div className="xmas-tree-slot xmas-tree-slot--far-left">
        <Tree className="xmas-tree--sm" />
      </div>
      <div className="xmas-tree-slot xmas-tree-slot--left">
        <Tree className="xmas-tree--md" />
      </div>
      <div className="xmas-tree-slot xmas-tree-slot--right">
        <Tree className="xmas-tree--lg" />
      </div>
      <div className="xmas-tree-slot xmas-tree-slot--far-right">
        <Tree className="xmas-tree--sm" />
      </div>
    </div>
  );
}

export default ChristmasTrees;
