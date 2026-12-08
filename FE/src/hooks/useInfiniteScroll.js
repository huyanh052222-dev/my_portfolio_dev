import { useEffect, useRef } from 'react';

/**
 * Observes a sentinel element and invokes `onLoadMore` when it enters the viewport margin.
 * Properly disconnects the IntersectionObserver on unmount or when disabled.
 */
export function useInfiniteScroll({
  onLoadMore,
  enabled = true,
  rootMargin = '220px 0px',
  threshold = 0,
  resetKey = 0,
}) {
  const sentinelRef = useRef(null);
  const callbackRef = useRef(onLoadMore);

  useEffect(() => {
    callbackRef.current = onLoadMore;
  }, [onLoadMore]);

  useEffect(() => {
    const node = sentinelRef.current;
    if (!enabled || !node) return undefined;

    if (typeof IntersectionObserver === 'undefined') {
      return undefined;
    }

    let triggeredInCycle = false;

    const observer = new IntersectionObserver(
      (entries) => {
        const firstEntry = entries[0];
        if (firstEntry?.isIntersecting && !triggeredInCycle) {
          triggeredInCycle = true;
          callbackRef.current?.();
        }
      },
      {
        root: null,
        rootMargin,
        threshold,
      }
    );

    observer.observe(node);

    return () => {
      observer.disconnect();
    };
  }, [enabled, rootMargin, threshold, resetKey]);

  return sentinelRef;
}
