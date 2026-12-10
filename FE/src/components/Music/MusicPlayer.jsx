import { useEffect, useMemo, useState } from 'react';
import { useWinterSeason } from '../../utils/winterSeason';
import { resolveCurrentTrack, musicConfig } from '../../config/musicConfig';
import { useAudioPlayer } from '../../hooks/useAudioPlayer';
import { DesktopMusicPlayer } from './DesktopMusicPlayer';
import { MobileMusicPlayer } from './MobileMusicPlayer';
import './MusicPlayer.css';

const COMPACT_QUERY = '(max-width: 720px)';

function useIsCompact() {
  const [compact, setCompact] = useState(
    () => window.matchMedia(COMPACT_QUERY).matches
  );

  useEffect(() => {
    const mq = window.matchMedia(COMPACT_QUERY);
    const onChange = (event) => setCompact(event.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return compact;
}

/**
 * Seasonal audio player. Renders nothing when no track resolves for the
 * current season (or the file fails to load), and never autoplays.
 */
export function MusicPlayer() {
  const isDecember = useWinterSeason();
  const track = useMemo(() => resolveCurrentTrack(isDecember), [isDecember]);
  const player = useAudioPlayer(track, musicConfig.playback);
  const compact = useIsCompact();

  if (!track || player.error === 'load') return null;

  return compact ? (
    <MobileMusicPlayer track={track} player={player} />
  ) : (
    <DesktopMusicPlayer track={track} player={player} />
  );
}

export default MusicPlayer;
