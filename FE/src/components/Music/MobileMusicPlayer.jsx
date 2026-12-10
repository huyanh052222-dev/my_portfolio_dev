import { useState } from 'react';
import { NowPlaying } from './NowPlaying';
import { formatTime } from './formatTime';
import { CloseIcon, MusicNoteIcon, PauseIcon, PlayIcon, VolumeIcon, VolumeMuteIcon } from './icons';

export function MobileMusicPlayer({ track, player }) {
  const [open, setOpen] = useState(false);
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
    <div className="music-player music-player--mobile" data-open={open ? 'true' : 'false'}>
      <button
        type="button"
        className="music-fab"
        onClick={() => setOpen(true)}
        aria-label={isPlaying ? 'Open music player — playing' : 'Open music player'}
        aria-expanded={open}
      >
        {isPlaying ? <PauseIcon /> : <MusicNoteIcon />}
      </button>

      <div
        className="music-sheet"
        role="region"
        aria-label="Music player"
        aria-hidden={!open}
        inert={!open ? '' : undefined}
      >
        <div className="music-sheet__head">
          <p className="music-player__title">{track.title}</p>
          <button
            type="button"
            className="music-sheet__close"
            onClick={() => setOpen(false)}
            aria-label="Close music player"
            tabIndex={open ? 0 : -1}
          >
            <CloseIcon />
          </button>
        </div>

        <div className="music-sheet__body">
          <button
            type="button"
            className="music-player__toggle"
            onClick={toggle}
            aria-label={isPlaying ? 'Pause music' : 'Play music'}
            tabIndex={open ? 0 : -1}
          >
            {isPlaying ? <PauseIcon /> : <PlayIcon />}
          </button>

          <div className="music-player__body">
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
                tabIndex={open ? 0 : -1}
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
                tabIndex={open ? 0 : -1}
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
                tabIndex={open ? 0 : -1}
              />
              <NowPlaying isPlaying={isPlaying} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default MobileMusicPlayer;
