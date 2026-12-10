import { useEffect, useState } from 'react';

const WINTER_MONTH = 11; // December, 0-indexed

/**
 * Strict Christmas window: December 1 00:00 - December 31 23:59:59
 * (days 1-31 of month 11), evaluated against the viewer's local device
 * time (Asia/Ho_Chi_Minh for users in Vietnam). Single source of truth
 * for every Christmas decoration and seasonal feature.
 */
export function isChristmasSeason(now = new Date()) {
  return now.getMonth() === WINTER_MONTH && now.getDate() >= 1 && now.getDate() <= 31;
}

/**
 * True only during the December 1 00:00 - December 31 23:59:59 window,
 * evaluated against the viewer's local device time.
 */
export function isWinterSeason(now = new Date()) {
  return isChristmasSeason(now);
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
    const recheck = () => {
      const next = isWinterSeason();
      setIsActive(next);
      if (next === isActive) {
        // State unchanged means the effect won't re-run; keep the daily
        // midnight heartbeat alive so the season can flip while open.
        timerId = setTimeout(recheck, msUntilNextLocalMidnight());
      }
    };

    let timerId = setTimeout(recheck, msUntilNextLocalMidnight());
    const onFocus = () => recheck();

    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onFocus);

    return () => {
      clearTimeout(timerId);
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onFocus);
    };
  }, [isActive]);

  return isActive;
}
