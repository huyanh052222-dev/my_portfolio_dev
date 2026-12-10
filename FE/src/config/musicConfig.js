/**
 * Central audio registry for the seasonal Music Player.
 *
 * Every playable file lives under /public/audio and is referenced ONLY
 * from this file — components never hardcode paths. Adding a song for a
 * future season is a matter of extending seasonalMusic / defaultMusic.
 */
export const musicConfig = {
  enabled: true,

  /** Special audio shown during its matching window. */
  seasonalMusic: {
    // December 1–31 (local time), handled by useWinterSeason().
    december: {
      id: 'merry-christmas',
      title: 'Merry Christmas',
      artist: 'DevAtlas Seasonal',
      src: '/audio/merry-christmas.m4a',
    },
  },

  /** Regular playlist for the rest of the year (currently none). */
  defaultMusic: [],

  /** Playback behaviour for whichever track is active. */
  playback: {
    autoplay: true,
    autoplayDelayMs: 1000,
    loop: true,
  },
};

/**
 * Resolve the track that should be playable right now.
 * @param {boolean} isDecember true while the winter season is active.
 * @returns {(typeof musicConfig.seasonalMusic.december)|null}
 */
export function resolveCurrentTrack(isDecember) {
  if (!musicConfig.enabled) return null;
  if (isDecember) return musicConfig.seasonalMusic.december ?? null;
  return musicConfig.defaultMusic[0] ?? null;
}
