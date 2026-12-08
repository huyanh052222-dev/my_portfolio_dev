import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

export function createInitialAnimationState(reducedMotion = false) {
  if (reducedMotion) {
    return {
      lidOpen: 1,
      laptopX: 1.25,
      laptopY: -0.42,
      laptopZ: 0.28,
      laptopRotX: 0,
      laptopRotY: -0.22,
      laptopRotZ: 0,
      laptopScale: 0.92,
      camX: 0,
      camY: 1.45,
      camZ: 5.05,
      lookX: 0.2,
      lookY: 0.48,
      lookZ: 0,
      screenProgress: 0.72,
      edgeLightProgress: 1,
      viewportFrameIntensity: 0.48,
      viewportFrameSpread: 1,
      paintProgress: 0,
      overallProgress: 0,
      laptopVisible: true,
    };
  }

  return {
    // Phase 1 Initial: Oryzo.ai overhead industrial-design workbench perspective
    // Centered slightly left-of-midpoint so mid-right editorial copy sits in clean green mat space
    lidOpen: 0,
    laptopX: -0.58,
    laptopY: -0.06,
    laptopZ: 0.04,
    laptopRotX: 0,
    laptopRotY: 0.092,
    laptopRotZ: 0,
    laptopScale: 0.72,
    camX: 0,
    camY: 6.55,
    camZ: 0.98,
    lookX: 0,
    lookY: 0,
    lookZ: 0.04,
    screenProgress: 0,
    edgeLightProgress: 0,
    viewportFrameIntensity: 0,
    viewportFrameSpread: 0,
    paintProgress: 0,
    overallProgress: 0,
    laptopVisible: true,
  };
}

/**
 * Single centralized GSAP ScrollTrigger master timeline coordinating:
 * - Phase 1 (0 -> 22): Closed top-down MacBook -> Hinge opening + white hinge backlight spread
 * - Phase 2A (22 -> 42): MacBook moves RIGHT -> Left side editorial About Me intro & philosophy
 * - Phase 2B (42 -> 61): MacBook glides LEFT -> Right side editorial Interests, Focus & Learning Journey
 * - Phase 3 (61 -> 80): MacBook returns RIGHT spotlight -> Scrolling Browser Simulation & telemetry
 * - Phase 4 (80 -> 100): MacBook exits LEFT + organic GLSL black-to-white paint wipe -> Production
 */
export function useScrollTimeline({
  triggerRef,
  reducedMotion = false,
  onQuantizedScreenProgress,
  onPhaseChange,
  onNavbarThemeChange,
}) {
  const animationStateRef = useRef(createInitialAnimationState(reducedMotion));

  const callbacksRef = useRef({
    onQuantizedScreenProgress,
    onPhaseChange,
    onNavbarThemeChange,
  });

  useEffect(() => {
    callbacksRef.current = {
      onQuantizedScreenProgress,
      onPhaseChange,
      onNavbarThemeChange,
    };
  }, [onQuantizedScreenProgress, onPhaseChange, onNavbarThemeChange]);

  useEffect(() => {
    const triggerEl = triggerRef.current;
    if (!triggerEl) return undefined;

    if (reducedMotion) {
      animationStateRef.current = createInitialAnimationState(true);
      callbacksRef.current.onQuantizedScreenProgress?.(0.72);
      callbacksRef.current.onPhaseChange?.(2);
      return undefined;
    }

    const state = createInitialAnimationState(false);
    animationStateRef.current = state;

    let lastScreenStep = -1;
    let lastPhase = -1;
    let lastIsLight = false;

    const ctx = gsap.context(() => {
      // 1. Master 3D & Paint Timeline (single ScrollTrigger controlling the 3D scene)
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: triggerEl,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.65,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const p = self.progress;
            state.overallProgress = p;
            state.laptopVisible = p < 0.965;

            const screenStep = Math.round(state.screenProgress * 120);
            if (screenStep !== lastScreenStep) {
              lastScreenStep = screenStep;
              callbacksRef.current.onQuantizedScreenProgress?.(
                screenStep / 120
              );
            }

            const phase =
              p < 0.22 ? 0 : p < 0.6 ? 1 : p < 0.8 ? 2 : 3;
            if (phase !== lastPhase) {
              lastPhase = phase;
              callbacksRef.current.onPhaseChange?.(phase);
            }

            const isLight = p > 0.89;
            if (isLight !== lastIsLight) {
              lastIsLight = isLight;
              callbacksRef.current.onNavbarThemeChange?.(isLight);
            }

            // Dynamic dark-blur scrim on the opposite side of the MacBook for effortless text legibility:
            // - Phase 2A (MacBook RIGHT, p ~0.16..0.37) & Phase 3 (MacBook RIGHT, p ~0.60..0.79) -> LEFT blur scrim
            // - Phase 2B (MacBook LEFT, p ~0.38..0.58) -> RIGHT blur scrim
            // - Hero (p < 0.13) & White Paint Wipe (p > 0.82) -> 0 (bright sunlit desk / clean white Production)
            const leftPhase2A =
              smoothstep(0.14, 0.21, p) * (1 - smoothstep(0.35, 0.41, p));
            const leftPhase3 =
              smoothstep(0.57, 0.63, p) * (1 - smoothstep(0.75, 0.82, p));
            const leftScrim = Math.max(leftPhase2A, leftPhase3);

            const rightScrim =
              smoothstep(0.37, 0.43, p) * (1 - smoothstep(0.56, 0.62, p));

            triggerEl.style.setProperty('--scrim-left', leftScrim.toFixed(3));
            triggerEl.style.setProperty('--scrim-right', rightScrim.toFixed(3));

            // Disable inactive GPU backdrop-filter compositing buffers completely when hidden
            const activeScrim =
              leftScrim > 0.01 ? 'left' : rightScrim > 0.01 ? 'right' : 'none';
            if (triggerEl.dataset.scrim !== activeScrim) {
              triggerEl.dataset.scrim = activeScrim;
            }
          },
        },
      });

      // PHASE 1 (0 -> 20): Overhead workbench -> Eye-level opening via hinge
      tl.to(
        state,
        {
          lidOpen: 1,
          camY: 1.52,
          camZ: 5.4,
          lookY: 0.5,
          lookZ: 0,
          laptopX: 0,
          laptopY: -0.38,
          laptopZ: 0,
          laptopRotY: -0.05,
          laptopScale: 0.92,
          duration: 20,
          ease: 'power2.inOut',
        },
        0
      );

      // SIRI-INSPIRED LIQUID PERIMETER LIGHT (7 -> 42):
      // Ignites at bottom-center as lid opens and propagates continuously 360 deg around all 4 corners
      tl.to(
        state,
        {
          edgeLightProgress: 1,
          duration: 35,
          ease: 'none',
        },
        7
      );

      // APPLE INTELLIGENCE SIRI-INSPIRED VIEWPORT EDGE GLOW (GLSL shader in MacBookScene):
      // Phase B (5 -> 25): Luminous region emerges & spreads organically around all 4 viewport edges
      tl.to(
        state,
        {
          viewportFrameSpread: 1.0,
          viewportFrameIntensity: 0.85,
          duration: 20,
          ease: 'power2.out',
        },
        5
      );
      // Phase C (25 -> 35): Reaches full living illumination across About section
      tl.to(
        state,
        {
          viewportFrameIntensity: 1.0,
          duration: 10,
          ease: 'power1.inOut',
        },
        25
      );
      // Phase D1 (64 -> 75): Gradually softens approaching Production transition
      tl.to(
        state,
        {
          viewportFrameIntensity: 0.45,
          duration: 11,
          ease: 'power1.inOut',
        },
        64
      );
      // Phase D2 (75 -> 83): Dissolves completely into black-to-white paint wipe before white Production
      tl.to(
        state,
        {
          viewportFrameIntensity: 0,
          duration: 8,
          ease: 'power2.in',
        },
        75
      );

      // PHASE 2A (20 -> 34): About Left — MacBook moves cleanly to RIGHT opposite left editorial rail
      tl.to(
        state,
        {
          laptopX: 1.44,
          laptopY: -0.44,
          laptopZ: 0.02,
          laptopRotY: -0.26,
          laptopScale: 0.84,
          camX: 0.08,
          camY: 1.44,
          camZ: 5.45,
          lookX: 0.14,
          lookY: 0.45,
          screenProgress: 0.25,
          duration: 14,
          ease: 'power2.inOut',
        },
        20
      );

      // Hold Right during About Left reading (34 -> 36)
      tl.to(state, { screenProgress: 0.36, duration: 2 }, 34);

      // PHASE 2B (36 -> 47): MacBook glides cleanly across to LEFT with full uncropped bezel
      tl.to(
        state,
        {
          laptopX: -1.0,
          laptopY: -0.44,
          laptopZ: 0.06,
          laptopRotY: 0.18,
          laptopScale: 0.79,
          camX: -0.04,
          camY: 1.44,
          camZ: 5.62,
          lookX: -0.06,
          lookY: 0.45,
          screenProgress: 0.48,
          duration: 11,
          ease: 'power2.inOut',
        },
        36
      );

      // Hold Left during About Right reading (47 -> 59)
      tl.to(state, { screenProgress: 0.56, duration: 12 }, 47);

      // PHASE 3 (59 -> 78): Screen Experience Spotlight — MacBook glides back RIGHT, browser scrolls
      tl.to(
        state,
        {
          laptopX: 1.38,
          laptopY: -0.42,
          laptopZ: 0.2,
          laptopRotY: -0.2,
          laptopScale: 0.86,
          camX: 0.08,
          camY: 1.38,
          camZ: 5.18,
          lookX: 0.18,
          lookY: 0.48,
          screenProgress: 1.0,
          duration: 19,
          ease: 'power1.inOut',
        },
        59
      );

      // PHASE 4A (78 -> 95): MacBook sweeps across leftward & exits cleanly off-screen
      tl.to(
        state,
        {
          laptopX: -6.9,
          laptopY: -0.4,
          laptopZ: -0.35,
          laptopRotY: 0.42,
          laptopRotZ: 0.04,
          camX: -0.52,
          lookX: -0.42,
          duration: 17,
          ease: 'power2.inOut',
        },
        78
      );

      // PHASE 4B (79 -> 100): Organic liquid black-to-white paint wipe following the laptop leftward
      tl.to(
        state,
        {
          paintProgress: 1,
          duration: 21,
          ease: 'power1.inOut',
        },
        79
      );

      // 2. Choreographed Oryzo-style Hero overlay exit as lid starts opening
      const heroInner = triggerEl.querySelector('.oryzo-hero');
      if (heroInner) {
        gsap.to(heroInner, {
          opacity: 0,
          y: -24,
          ease: 'power1.in',
          scrollTrigger: {
            trigger: triggerEl,
            start: 'top top',
            end: '+=360',
            scrub: 0.4,
          },
        });
      }

      const sideTab = triggerEl.querySelector('.oryzo-hero__side-tab');
      if (sideTab) {
        gsap.to(sideTab, {
          x: 64,
          opacity: 0,
          ease: 'power2.in',
          scrollTrigger: {
            trigger: triggerEl,
            start: 'top top',
            end: '+=280',
            scrub: 0.4,
          },
        });
      }

      // 3. Progressive subtle editorial block reveals (reversible on scroll-up)
      const revealBlocks = triggerEl.querySelectorAll('.editorial-block');
      revealBlocks.forEach((block) => {
        gsap.fromTo(
          block,
          { opacity: 0, y: 26 },
          {
            opacity: 1,
            y: 0,
            duration: 0.65,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: block,
              start: 'top 84%',
              end: 'top 54%',
              scrub: 0.5,
            },
          }
        );
      });
    }, triggerEl);

    return () => {
      ctx.revert();
      callbacksRef.current.onNavbarThemeChange?.(false);
    };
  }, [triggerRef, reducedMotion]);

  return animationStateRef;
}
