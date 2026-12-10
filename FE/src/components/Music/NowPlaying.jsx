/**
 * Status line: a seamless scrolling marquee while audio plays, a static
 * "Music paused" otherwise. Purely decorative text (screen readers get the
 * state from the play button's label).
 */
const MESSAGE = '♪ Now Playing — Enjoy the atmosphere';

export function NowPlaying({ isPlaying }) {
  return (
    <div className="music-marquee" aria-hidden="true">
      {isPlaying ? (
        <div className="music-marquee__track">
          <span className="music-marquee__text">{MESSAGE}</span>
          <span className="music-marquee__text">{MESSAGE}</span>
        </div>
      ) : (
        <span className="music-marquee__static">Music paused</span>
      )}
    </div>
  );
}
