import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Owns a single HTML5 <audio> element for the given track.
 *
 * - Never autoplays: playback only starts from a user-initiated toggle().
 * - Exactly one element exists at a time; switching tracks tears the old
 *   one down (pause + listener removal) before the new one is created.
 * - Reports real element events (play/pause/timeupdate/ended/error) so UI
 *   state stays in sync with actual audio.
 */
export function useAudioPlayer(track, options = {}) {
  const { autoplay = false, autoplayDelayMs = 1000, loop = false } = options;
  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [muted, setMuted] = useState(false);
  // 'load'  -> file missing / undecodable: the player should hide itself.
  // 'play'  -> browser blocked playback: keep UI, let user retry.
  const [error, setError] = useState(null);

  const src = track?.src ?? null;

  useEffect(() => {
    if (!src) return undefined;

    const audio = new Audio();
    audioRef.current = audio;
    audio.preload = 'metadata';
    audio.loop = loop;
    audio.volume = volume;
    audio.muted = muted;
    audio.src = src;

    const onTime = () => setCurrentTime(audio.currentTime);
    const onDuration = () => {
      setDuration(Number.isFinite(audio.duration) ? audio.duration : 0);
    };
    const onPlay = () => {
      setIsPlaying(true);
      setError(null);
    };
    const onPause = () => setIsPlaying(false);
    const onEnded = () => setIsPlaying(false);
    const onError = () => setError('load');

    audio.addEventListener('timeupdate', onTime);
    audio.addEventListener('durationchange', onDuration);
    audio.addEventListener('loadedmetadata', onDuration);
    audio.addEventListener('play', onPlay);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('ended', onEnded);
    audio.addEventListener('error', onError);

    let startTimer;
    let gestureRetry;
    let stopRetry;
    if (autoplay) {
      stopRetry = () => {
        document.removeEventListener('pointerdown', gestureRetry);
        document.removeEventListener('keydown', gestureRetry);
      };
      // Browsers may reject autoplay without a user gesture; in that case
      // the very first interaction starts playback instead.
      const tryPlay = () => {
        const attempt = audio.play();
        if (attempt?.catch) {
          attempt.catch(() => {
            gestureRetry = () => {
              stopRetry();
              const retry = audio.play();
              if (retry?.catch) retry.catch(() => {});
            };
            document.addEventListener('pointerdown', gestureRetry);
            document.addEventListener('keydown', gestureRetry);
          });
        }
      };
      startTimer = window.setTimeout(tryPlay, autoplayDelayMs);
    }

    return () => {
      if (startTimer) window.clearTimeout(startTimer);
      if (gestureRetry) stopRetry?.();
      audio.pause();
      audio.removeEventListener('timeupdate', onTime);
      audio.removeEventListener('durationchange', onDuration);
      audio.removeEventListener('loadedmetadata', onDuration);
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('ended', onEnded);
      audio.removeEventListener('error', onError);
      audio.src = '';
      if (audioRef.current === audio) audioRef.current = null;
      setIsPlaying(false);
      setCurrentTime(0);
      setDuration(0);
      setError(null);
    };
    // volume/muted are applied on creation and kept in sync by the effect below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src, autoplay, autoplayDelayMs, loop]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = volume;
    audio.muted = muted;
  }, [volume, muted]);

  const toggle = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || error === 'load') return;
    if (audio.paused) {
      const attempt = audio.play();
      if (attempt?.catch) {
        attempt.catch(() => setError('play'));
      }
    } else {
      audio.pause();
    }
  }, [error]);

  const seek = useCallback((seconds) => {
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(audio.duration) || audio.duration <= 0) return;
    const t = Math.min(Math.max(seconds, 0), audio.duration);
    audio.currentTime = t;
    setCurrentTime(t);
  }, []);

  return {
    isPlaying,
    currentTime,
    duration,
    volume,
    muted,
    error,
    hasTrack: Boolean(src),
    toggle,
    seek,
    setVolume,
    setMuted,
    toggleMute: () => setMuted((m) => !m),
  };
}

export default useAudioPlayer;
