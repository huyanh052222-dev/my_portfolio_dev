import { useEffect, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { NowPlaying } from './NowPlaying';
import { formatTime } from './formatTime';
import { PauseIcon, PlayIcon, VolumeIcon, VolumeMuteIcon } from './icons';

const COLLAPSE_STORAGE_KEY = 'devatlas:music-collapsed';

function getInitialCollapsed() {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(COLLAPSE_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function DesktopMusicPlayer({ track, player }) {
  const [collapsed, setCollapsed] = useState(getInitialCollapsed);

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

  useEffect(() => {
    try {
      window.localStorage.setItem(COLLAPSE_STORAGE_KEY, String(collapsed));
    } catch {
      // Ignore storage errors
    }
  }, [collapsed]);

  const pct = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <aside
      className={`music-player music-player--desktop${
        collapsed ? ' music-player--collapsed' : ''
      }`}
      aria-label="Music player"
    >
      {collapsed ? (
        <div className="music-player__compact">
          <button
            type="button"
            className="music-player__toggle"
            onClick={toggle}
            aria-label={isPlaying ? 'Pause music' : 'Play music'}
          >
            {isPlaying ? <PauseIcon /> : <PlayIcon />}
          </button>
          <span className="music-player__title">{track.title}</span>
          <button
            type="button"
            className="music-player__collapse"
            onClick={() => setCollapsed(false)}
            aria-expanded={false}
            aria-label="Expand music player"
            title="Expand music player"
          >
            <ChevronUp size={14} aria-hidden="true" />
          </button>
        </div>
      ) : (
        <div className="music-player__body">
          <div className="music-player__head">
            <p className="music-player__title">{track.title}</p>
            <div className="music-player__head-right">
              <span className="music-player__time">
                {formatTime(currentTime)} / {formatTime(duration)}
              </span>
              <button
                type="button"
                className="music-player__collapse"
                onClick={() => setCollapsed(true)}
                aria-expanded={true}
                aria-label="Collapse music player"
                title="Collapse music player"
              >
                <ChevronDown size={14} aria-hidden="true" />
              </button>
            </div>
          </div>

          <NowPlaying isPlaying={isPlaying} />

          <div className="music-player__controls">
            <button
              type="button"
              className="music-player__toggle"
              onClick={toggle}
              aria-label={isPlaying ? 'Pause music' : 'Play music'}
            >
              {isPlaying ? <PauseIcon /> : <PlayIcon />}
            </button>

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

            <div className="music-player__volume">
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
        </div>
      )}
    </aside>
  );
}

export default DesktopMusicPlayer;
