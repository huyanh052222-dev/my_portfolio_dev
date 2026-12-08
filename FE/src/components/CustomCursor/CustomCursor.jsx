import { useEffect, useRef, useState } from 'react';
import './CustomCursor.css';

const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], select, summary, .project-card, .featured-card';
const TEXT_INPUT_SELECTOR =
  'input[type="text"], input[type="search"], input[type="email"], textarea, [contenteditable="true"]';

/**
 * Minimal, luminous white triangular desktop cursor with a separate soft
 * blurred glow layer. Automatically disables on touch devices, keyboard Tab
 * navigation, and prefers-reduced-motion. Never blocks clicks or text selection.
 */
export function CustomCursor() {
  const [enabled, setEnabled] = useState(false);
  const pointerElRef = useRef(null);
  const glowElRef = useRef(null);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    const finePointerMq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reducedMotionMq = window.matchMedia('(prefers-reduced-motion: reduce)');

    const evaluate = () => {
      const shouldEnable = finePointerMq.matches && !reducedMotionMq.matches;
      setEnabled(shouldEnable);
    };

    evaluate();
    finePointerMq.addEventListener('change', evaluate);
    reducedMotionMq.addEventListener('change', evaluate);

    return () => {
      finePointerMq.removeEventListener('change', evaluate);
      reducedMotionMq.removeEventListener('change', evaluate);
    };
  }, []);

  useEffect(() => {
    if (!enabled) {
      document.documentElement.classList.remove('has-custom-cursor');
      return undefined;
    }

    const pointerEl = pointerElRef.current;
    const glowEl = glowElRef.current;
    if (!pointerEl || !glowEl) return undefined;

    const root = document.documentElement;
    let targetX = -100;
    let targetY = -100;
    let glowX = -100;
    let glowY = -100;
    let visible = false;
    let rafId = null;

    const setCursorMode = (mode) => {
      pointerEl.dataset.mode = mode;
      glowEl.dataset.mode = mode;
    };

    const showCursor = () => {
      if (!visible) {
        visible = true;
        root.classList.add('has-custom-cursor');
        pointerEl.dataset.visible = 'true';
        glowEl.dataset.visible = 'true';
      }
    };

    const hideCursor = () => {
      if (visible) {
        visible = false;
        root.classList.remove('has-custom-cursor');
        pointerEl.dataset.visible = 'false';
        glowEl.dataset.visible = 'false';
      }
    };

    const onPointerMove = (event) => {
      if (event.pointerType && event.pointerType !== 'mouse') {
        hideCursor();
        return;
      }

      targetX = event.clientX;
      targetY = event.clientY;

      if (!visible) {
        glowX = targetX;
        glowY = targetY;
        showCursor();
      }

      // Snap pointer immediately to true pointer coordinates (zero sluggish lag)
      pointerEl.style.transform = `translate3d(${targetX}px, ${targetY}px, 0)`;

      const target = event.target instanceof Element ? event.target : null;
      if (target?.closest(TEXT_INPUT_SELECTOR)) {
        setCursorMode('text');
      } else if (target?.closest(INTERACTIVE_SELECTOR)) {
        setCursorMode('hover');
      } else {
        setCursorMode('default');
      }
    };

    const onPointerDown = () => {
      pointerEl.dataset.pressed = 'true';
      glowEl.dataset.pressed = 'true';
    };

    const onPointerUp = () => {
      pointerEl.dataset.pressed = 'false';
      glowEl.dataset.pressed = 'false';
    };

    const onKeyDown = (event) => {
      // Restore normal keyboard focus ergonomics when user tabs through page
      if (event.key === 'Tab') {
        hideCursor();
      }
    };

    const animateGlow = () => {
      if (visible) {
        glowX += (targetX - glowX) * 0.24;
        glowY += (targetY - glowY) * 0.24;
        glowEl.style.transform = `translate3d(${glowX}px, ${glowY}px, 0)`;
      }
      rafId = requestAnimationFrame(animateGlow);
    };

    rafId = requestAnimationFrame(animateGlow);

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    window.addEventListener('keydown', onKeyDown, { passive: true });
    document.documentElement.addEventListener('pointerleave', hideCursor);
    window.addEventListener('blur', hideCursor);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      root.classList.remove('has-custom-cursor');
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('keydown', onKeyDown);
      document.documentElement.removeEventListener('pointerleave', hideCursor);
      window.removeEventListener('blur', hideCursor);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <>
      {/* Separate soft blurred glow layer (strictly pointer-events: none) */}
      <div
        ref={glowElRef}
        className="devatlas-cursor-glow"
        data-visible="false"
        data-mode="default"
        data-pressed="false"
        aria-hidden="true"
      />

      {/* Minimal luminous rounded triangular pointer */}
      <div
        ref={pointerElRef}
        className="devatlas-cursor"
        data-visible="false"
        data-mode="default"
        data-pressed="false"
        aria-hidden="true"
      >
        <svg
          className="devatlas-cursor__svg"
          width="17"
          height="17"
          viewBox="0 0 20 20"
          fill="none"
        >
          <path
            d="M3.2 2.4L16.4 8.2C17.4 8.65 17.28 10.12 16.22 10.4L10.35 11.95L8.2 17.35C7.8 18.35 6.35 18.22 6.13 17.16L2.25 3.55C2.02 2.75 2.48 2.08 3.2 2.4Z"
            fill="currentColor"
            stroke="currentColor"
            strokeWidth="1.15"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </>
  );
}
