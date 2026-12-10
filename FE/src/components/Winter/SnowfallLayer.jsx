import { useEffect, useRef } from 'react';

const LAYERS = [
  { depth: 0.35, count: 0.000016, size: [2, 4], speed: [14, 26], opacity: 0.45 },
  { depth: 0.65, count: 0.00001, size: [4, 7], speed: [26, 44], opacity: 0.7 },
  { depth: 1, count: 0.000005, size: [7, 11], speed: [44, 70], opacity: 0.9 },
];

const MAX_FLAKE_FACTOR = 0.000018;
const DPR_CAP = 2;

function rand(min, max) {
  return min + Math.random() * (max - min);
}

/**
 * Pre-renders a soft six-armed flake once per layer so the frame loop only
 * issues rotated drawImage calls instead of re-tracing paths.
 */
function createFlakeSprite(radius, opacity) {
  const pad = 3;
  const size = Math.ceil((radius + pad) * 2);
  const sprite = document.createElement('canvas');
  sprite.width = size;
  sprite.height = size;
  const ctx = sprite.getContext('2d');
  const c = size / 2;

  ctx.translate(c, c);
  ctx.lineCap = 'round';

  const arms = () => {
    for (let arm = 0; arm < 6; arm += 1) {
      ctx.rotate(Math.PI / 3);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -radius);
      const branch = radius * 0.55;
      ctx.moveTo(0, -branch);
      ctx.lineTo(radius * 0.34, -branch - radius * 0.26);
      ctx.moveTo(0, -branch);
      ctx.lineTo(-radius * 0.34, -branch - radius * 0.26);
      ctx.stroke();
    }
  };

  // Blue-gray shadow pass first so white flakes stay readable on the
  // icy Winter Edition background (and on dark section bands).
  ctx.save();
  ctx.translate(0.8, 1);
  ctx.strokeStyle = `rgba(74, 96, 112, ${Math.min(opacity * 0.55, 0.5)})`;
  ctx.lineWidth = Math.max(radius * 0.34, 1.1);
  arms();
  ctx.restore();

  ctx.strokeStyle = `rgba(255, 255, 255, ${opacity})`;
  ctx.lineWidth = Math.max(radius * 0.24, 0.8);
  arms();

  return { sprite, half: c };
}

export function SnowfallLayer() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const reduceMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let flakes = [];
    let sprites = [];
    let rafId = 0;
    let lastTime = 0;
    let windPhase = Math.random() * Math.PI * 2;
    let running = false;

    const buildFlakes = () => {
      const area = width * height;
      const isMobile = width < 720;
      const density = isMobile ? 0.55 : 1;

      flakes = [];
      sprites = [];

      LAYERS.forEach((layer, index) => {
        if (sprites.length <= index) {
          const radius = (layer.size[0] + layer.size[1]) / 2;
          sprites.push(createFlakeSprite(radius, layer.opacity));
        }
        const raw = Math.round(area * layer.count * density);
        const count = Math.min(
          raw,
          Math.round(area * MAX_FLAKE_FACTOR * layer.depth)
        );

        for (let i = 0; i < count; i += 1) {
          flakes.push({
            layer,
            x: Math.random() * width,
            y: Math.random() * height,
            scale: rand(layer.size[0], layer.size[1]) / ((layer.size[0] + layer.size[1]) / 2),
            speed: rand(layer.speed[0], layer.speed[1]) * (isMobile ? 0.8 : 1),
            sway: rand(0.4, 1.2) * layer.depth,
            phase: Math.random() * Math.PI * 2,
            spin: rand(-1.2, 1.2),
            rotation: Math.random() * Math.PI * 2,
          });
        }
      });
    };

    const draw = (animate) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      for (const flake of flakes) {
        const sprite = sprites[LAYERS.indexOf(flake.layer)];
        if (!sprite) continue;
        const r = sprite.half * flake.scale;
        ctx.save();
        ctx.translate(flake.x, flake.y);
        ctx.rotate(flake.rotation);
        ctx.globalAlpha = flake.layer.opacity;
        ctx.drawImage(sprite.sprite, -r, -r, r * 2, r * 2);
        ctx.restore();
        if (!animate) break;
      }
    };

    const step = (time) => {
      if (!running) return;
      const dt = Math.min((time - lastTime) / 1000, 0.05);
      lastTime = time;

      windPhase += dt * 0.12;
      const wind = Math.sin(windPhase) * 14 + Math.sin(windPhase * 2.7) * 5;

      for (const flake of flakes) {
        flake.phase += dt * flake.layer.depth;
        flake.y += flake.speed * dt;
        flake.x += (wind * flake.layer.depth + Math.sin(flake.phase) * 12 * flake.sway) * dt;
        flake.rotation += flake.spin * dt;

        if (flake.y > height + 16) {
          flake.y = -16;
          flake.x = Math.random() * width;
        } else if (flake.x > width + 16) {
          flake.x = -16;
        } else if (flake.x < -16) {
          flake.x = width + 16;
        }
      }

      draw(true);
      rafId = requestAnimationFrame(step);
    };

    const start = () => {
      if (running || reduceMotion) return;
      running = true;
      lastTime = performance.now();
      rafId = requestAnimationFrame(step);
    };

    const stop = () => {
      running = false;
      cancelAnimationFrame(rafId);
    };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, DPR_CAP);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      buildFlakes();
      if (reduceMotion) draw(false);
      else if (!running) start();
    };

    const onVisibility = () => {
      if (document.hidden) stop();
      else start();
    };

    resize();
    if (!reduceMotion) {
      window.addEventListener('resize', resize);
      document.addEventListener('visibilitychange', onVisibility);
    }

    return () => {
      stop();
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return <canvas ref={canvasRef} className="snowfall-layer" aria-hidden="true" />;
}
