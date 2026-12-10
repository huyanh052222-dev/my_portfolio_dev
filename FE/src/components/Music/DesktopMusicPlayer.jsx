import { NowPlaying } from './NowPlaying';
import { formatTime } from './formatTime';
import { PauseIcon, PlayIcon, VolumeIcon, VolumeMuteIcon } from './icons';

export function DesktopMusicPlayer({ track, player }) {
  const {
    isPlaying,
    currentTime,
    duration,
    volume,
    muted,
    toggle,
    seek,
    setVolume,
    toggleMute,
  } = player;

  const pct = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <aside className="music-player music-player--desktop" aria-label="Music player">
      <button
        type="button"
        className="music-player__toggle"
        onClick={toggle}
        aria-label={isPlaying ? 'Pause music' : 'Play music'}
      >
        {isPlaying ? <PauseIcon /> : <PlayIcon />}
      </button>

      <div className="music-player__body">
        <div className="music-player__head">
          <p className="music-player__title">{track.title}</p>
          <NowPlaying isPlaying={isPlaying} />
        </div>

        <div className="music-player__row">
          <input
            type="range"
            className="music-range music-range--progress"
            min={0}
            max={duration || 0}
            step={0.1}
            value={Math.min(currentTime, duration || 0)}
            onChange={(e) => seek(Number(e.target.value))}
            style={{ '--fill': `${pct}%` }}
            aria-label="Seek position"
            aria-valuetext={`${formatTime(currentTime)} of ${formatTime(duration)}`}
          />
          <span className="music-player__time">
            {formatTime(currentTime)} / {formatTime(duration)}
          </span>
        </div>

        <div className="music-player__row music-player__row--volume">
          <button
            type="button"
            className="music-player__mute"
            onClick={toggleMute}
            aria-label={muted || volume === 0 ? 'Unmute' : 'Mute'}
          >
            {muted || volume === 0 ? <VolumeMuteIcon /> : <VolumeIcon />}
          </button>
          <input
            type="range"
            className="music-range music-range--volume"
            min={0}
            max={1}
            step={0.01}
            value={muted ? 0 : volume}
            onChange={(e) => setVolume(Number(e.target.value))}
            style={{ '--fill': `${(muted ? 0 : volume) * 100}%` }}
            aria-label="Volume"
          />
        </div>
      </div>
    </aside>
  );
}

export default DesktopMusicPlayer;
