import { useEffect, useRef, useState } from 'react';

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

/**
 * Animates a numeric counter from 0 to `targetValue` when the observed container
 * enters the viewport. Never restarts from 0 on subsequent re-renders.
 */
export function useCounter(targetValue, { duration = 1100, enabled = true } = {}) {
  const containerRef = useRef(null);
  const [inView, setInView] = useState(false);
  const [displayValue, setDisplayValue] = useState(0);

  const currentDisplayRef = useRef(0);
  const hasAnimatedInitialRef = useRef(false);

  // Observe viewport entry once (or activate immediately if already above/inside viewport)
  useEffect(() => {
    const node = containerRef.current;
    if (!node || inView) return undefined;

    if (typeof window !== 'undefined') {
      const rect = node.getBoundingClientRect();
      if (rect.top < window.innerHeight) {
        setInView(true);
        return undefined;
      }
    }

    if (typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.05 }
    );

    observer.observe(node);

    return () => observer.disconnect();
  }, [inView]);

  // Animate smoothly when both in view and numeric target is available
  useEffect(() => {
    if (!inView || !enabled) return undefined;
    if (targetValue === null || targetValue === undefined || Number.isNaN(Number(targetValue))) {
      return undefined;
    }

    const numericTarget = Math.max(0, Math.round(Number(targetValue)));
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      currentDisplayRef.current = numericTarget;
      setDisplayValue(numericTarget);
      hasAnimatedInitialRef.current = true;
      return undefined;
    }

    const startValue = hasAnimatedInitialRef.current
      ? currentDisplayRef.current
      : 0;

    if (startValue === numericTarget && hasAnimatedInitialRef.current) {
      return undefined;
    }

    let rafId = null;
    const startTime = performance.now();
    const animDuration = hasAnimatedInitialRef.current ? 450 : duration;

    const tick = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / animDuration, 1);
      const eased = easeOutCubic(progress);
      const nextValue = Math.round(
        startValue + (numericTarget - startValue) * eased
      );

      currentDisplayRef.current = nextValue;
      setDisplayValue(nextValue);

      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        hasAnimatedInitialRef.current = true;
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
      }
    };
  }, [inView, enabled, targetValue, duration]);

  return { containerRef, displayValue };
}
