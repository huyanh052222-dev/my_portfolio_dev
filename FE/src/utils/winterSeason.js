import { useEffect, useState } from 'react';

const WINTER_MONTH = 11; // December, 0-indexed

/**
 * True only during the December 1 00:00 - December 31 23:59:59 window,
 * evaluated against the viewer's local device time.
 */
export function isWinterSeason(now = new Date()) {
  return now.getMonth() === WINTER_MONTH;
}

/**
 * Local time until the next midnight, when the December window can open or close.
 * The one-minute buffer keeps the timer from landing exactly on the boundary.
 */
export function msUntilNextLocalMidnight(now = new Date()) {
  const next = new Date(now);
  next.setHours(24, 0, 0, 0);
  return Math.max(next.getTime() - now.getTime(), 0) + 60_000;
}

/**
 * Re-evaluates the seasonal flag at every local midnight and whenever the tab
 * regains focus, so the effects switch on/off without a manual reload.
 */
export function useWinterSeason() {
  const [isActive, setIsActive] = useState(() => isWinterSeason());

  useEffect(() => {
    if (!isActive) return undefined;

    const recheck = () => setIsActive(isWinterSeason());
    const timerId = setTimeout(recheck, msUntilNextLocalMidnight());
    const onFocus = () => recheck();

    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onFocus);

    return () => {
      clearTimeout(timerId);
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onFocus);
    };
  }, [isActive]);

  useEffect(() => {
    if (isActive) return undefined;

    const recheck = () => setIsActive(isWinterSeason());
    const timerId = setTimeout(recheck, msUntilNextLocalMidnight());

    return () => clearTimeout(timerId);
  }, [isActive]);

  return isActive;
}
