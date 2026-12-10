import { useEffect } from 'react';
import { useWinterSeason } from '../../utils/winterSeason';
import { SnowfallLayer } from './SnowfallLayer';
import { WinterContext } from './winterContext';
import './winter.css';

/**
 * Single owner of the seasonal winter layer: flips html[data-winter] (which
 * gates every accumulated-snow style), mounts the falling-snow canvas, and
 * exposes the flag for components that want custom decorations.
 */
export function WinterEffectProvider({ children }) {
  const isActive = useWinterSeason();

  useEffect(() => {
    const root = document.documentElement;
    if (isActive) root.setAttribute('data-winter', 'on');
    else root.removeAttribute('data-winter');

    return () => root.removeAttribute('data-winter');
  }, [isActive]);

  return (
    <WinterContext.Provider value={{ isActive }}>
      {children}
      {isActive && <SnowfallLayer />}
    </WinterContext.Provider>
  );
}
