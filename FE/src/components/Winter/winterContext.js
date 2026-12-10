import { createContext, useContext } from 'react';

export const WinterContext = createContext({ isActive: false });

export function useWinter() {
  return useContext(WinterContext);
}

/**
 * Centralized Christmas gate for decoration components: true only during
 * December 1-31 (see isChristmasSeason). Fed by the single provider
 * heartbeat, so decorations unmount themselves at Jan 1 midnight even
 * when the page stays open.
 */
export function useChristmasSeason() {
  return useContext(WinterContext).isActive;
}
