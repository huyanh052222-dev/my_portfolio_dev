import { useEffect, useRef } from 'react';
import './PaintTransition.css';

const VERTEX_SHADER = `
  attribute vec2 aPosition;
  varying vec2 vUv;
  void main() {
    vUv = aPosition * 0.5 + 0.5;
    gl_Position = vec4(aPosition, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision highp float;

  varying vec2 vUv;
  uniform float uProgress;
  uniform vec2 uResolution;

  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);

    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));

    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float amp = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 4; i++) {
      v += amp * noise(p);
      p = rot * p * 2.02 + vec2(1.7, 9.2);
      amp *= 0.5;
    }
    return v;
  }

  void main() {
    float t = clamp(uProgress, 0.0, 1.0);
    if (t <= 0.001) {
      discard;
    }

    float aspect = uResolution.x / max(uResolution.y, 1.0);
    vec2 uv = vUv;
    vec2 p = vec2((uv.x - 0.5) * aspect, uv.y - 0.5);

    // Smooth S-curve scroll progression
    float easeT = t * t * (3.0 - 2.0 * t);

    // Paint emerges near middle-right and sweeps left trailing the departing MacBook
    float startX = 0.28 * aspect;
    float endX = -0.95 * aspect;
    float headX = mix(startX, endX, easeT);

    // Horizontal liquid stroke segment from origin to advancing head
    float segX = clamp(p.x, min(startX, headX), max(startX, headX));
    vec2 delta = vec2(p.x - segX, (p.y - 0.02) * 0.84);
    float distToStroke = length(delta);

    // Domain-warped organic paint boundary (bounded strictly so no dark pockets form inside)
    vec2 warpUv = vec2(p.x * 2.0 + easeT * 1.25, p.y * 3.1);
    float q = fbm(warpUv);
    float n = fbm(warpUv * 1.55 + vec2(q * 1.2, -q * 0.85));

    // Monotonic expansion radius that guarantees complete viewport coverage before t = 0.94
    float baseRadius = mix(0.0, 1.65 * max(aspect, 1.15), pow(easeT, 1.12));
    float organicWave = (n - 0.45) * 0.42 * sin(clamp(easeT, 0.0, 1.0) * 3.14159);
    float field = (baseRadius + organicWave) - distToStroke;

    // Guarantee 100% solid pure-white coverage with zero residual dark fragments by t >= 0.94
    float fullCover = smoothstep(0.84, 0.94, t);
    float paintMask = clamp(max(smoothstep(-0.018, 0.014, field), fullCover), 0.0, 1.0);

    // Subtle tactile white paint texture strictly near the active liquid edge (never darkens)
    float edgeHighlight = smoothstep(-0.015, 0.015, field) * (1.0 - smoothstep(0.02, 0.11, field));
    float microTexture = (fbm(uv * vec2(14.0 * aspect, 14.0)) - 0.5) * 0.014 * (1.0 - fullCover);

    // Pure white (#FFFFFF) finish matching the Production section exactly
    vec3 paintColor = clamp(vec3(1.0) + vec3(microTexture) + vec3(0.015 * edgeHighlight), vec3(0.985), vec3(1.0));

    // Crisp black technical blueprint grid emerging cleanly inside the painted white surface
    float gridReveal = smoothstep(0.72, 0.95, t);
    if (gridReveal > 0.001) {
      vec2 px = vec2(uv.x * uResolution.x, (1.0 - uv.y) * uResolution.y);
      float minorX = step(mod(px.x, 48.0), 1.0);
      float minorY = step(mod(px.y, 48.0), 1.0);
      float majorX = step(mod(px.x, 192.0), 1.0);
      float majorY = step(mod(px.y, 192.0), 1.0);
      float gridAlpha = max(max(minorX, minorY) * 0.08, max(majorX, majorY) * 0.165);
      paintColor = mix(paintColor, vec3(0.043, 0.051, 0.067), gridAlpha * gridReveal);
    }

    // Standard premultiplied alpha output — eliminates dark halo fringes at semi-transparent edges
    gl_FragColor = vec4(paintColor * paintMask, paintMask);
  }
`;

function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

/**
 * Scroll-scrubbed GLSL fragment shader rendering an organic liquid white paint wipe.
 * Uses premultiplied alpha compositing and guarantees a clean #FFFFFF final state.
 */
export function PaintTransition({ animationStateRef, isVisible = true }) {
  const canvasRef = useRef(null);
  const fallbackRef = useRef(null);
  const isVisibleRef = useRef(isVisible);

  useEffect(() => {
    isVisibleRef.current = isVisible;
  }, [isVisible]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const gl = canvas.getContext('webgl', {
      alpha: true,
      antialias: false,
      premultipliedAlpha: true,
      powerPreference: 'high-performance',
    });

    let rafId = null;
    let lastRenderedProgress = -1;
    let lastW = 0;
    let lastH = 0;

    if (!gl) {
      const renderCssFallback = () => {
        if (fallbackRef.current && animationStateRef?.current) {
          const p = animationStateRef.current.paintProgress ?? 0;
          if (Math.abs(p - lastRenderedProgress) > 0.001) {
            lastRenderedProgress = p;
            fallbackRef.current.style.opacity = p > 0.01 ? '1' : '0';
            fallbackRef.current.style.clipPath =
              p >= 0.94
                ? 'none'
                : `circle(${Math.round(p * 160)}% at ${Math.round(76 - p * 46)}% 50%)`;
          }
        }
        rafId = requestAnimationFrame(renderCssFallback);
      };
      rafId = requestAnimationFrame(renderCssFallback);
      return () => {
        if (rafId) cancelAnimationFrame(rafId);
      };
    }

    const vert = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    const frag = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vert || !frag) return undefined;

    const program = gl.createProgram();
    gl.attachShader(program, vert);
    gl.attachShader(program, frag);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      gl.deleteShader(vert);
      gl.deleteShader(frag);
      return undefined;
    }

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW
    );

    const aPosition = gl.getAttribLocation(program, 'aPosition');
    const uProgress = gl.getUniformLocation(program, 'uProgress');
    const uResolution = gl.getUniformLocation(program, 'uResolution');

    gl.useProgram(program);
    gl.enableVertexAttribArray(aPosition);
    gl.vertexAttribPointer(aPosition, 2, gl.FLOAT, false, 0, 0);
    gl.clearColor(0, 0, 0, 0);

    const syncSize = () => {
      // Smooth liquid paint wipe is crisp at 1x CSS pixels while cutting VRAM by >55%
      const dpr = Math.min(window.devicePixelRatio || 1, 1.0);
      const w = Math.max(1, Math.floor(canvas.clientWidth * dpr));
      const h = Math.max(1, Math.floor(canvas.clientHeight * dpr));
      if (w !== lastW || h !== lastH) {
        lastW = w;
        lastH = h;
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
        lastRenderedProgress = -1;
      }
    };

    syncSize();
    window.addEventListener('resize', syncSize, { passive: true });

    let idleTimerId = 0;

    const renderFrame = () => {
      rafId = 0;
      if (document.hidden) return;

      let activeTransition = false;
      if (animationStateRef?.current) {
        const progress = animationStateRef.current.paintProgress ?? 0;
        activeTransition =
          isVisibleRef.current && progress > 0.001 && progress < 0.995;

        const needsFinalSnap =
          (progress >= 0.99 && lastRenderedProgress < 0.99) ||
          (progress <= 0.002 && lastRenderedProgress > 0.002);

        if (
          (isVisibleRef.current &&
            Math.abs(progress - lastRenderedProgress) > 0.0012) ||
          needsFinalSnap
        ) {
          lastRenderedProgress = progress;
          gl.clear(gl.COLOR_BUFFER_BIT);
          if (progress > 0.001) {
            gl.uniform1f(uProgress, progress);
            gl.uniform2f(uResolution, lastW, lastH);
            gl.drawArrays(gl.TRIANGLES, 0, 3);
          }
        }
      }

      if (activeTransition) {
        rafId = requestAnimationFrame(renderFrame);
      } else {
        idleTimerId = window.setTimeout(() => {
          idleTimerId = 0;
          if (!document.hidden) {
            rafId = requestAnimationFrame(renderFrame);
          }
        }, 120);
      }
    };

    const onVisibilityChange = () => {
      if (!document.hidden && !rafId && !idleTimerId) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    document.addEventListener('visibilitychange', onVisibilityChange);
    rafId = requestAnimationFrame(renderFrame);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      if (idleTimerId) window.clearTimeout(idleTimerId);
      window.removeEventListener('resize', syncSize);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vert);
      gl.deleteShader(frag);
    };
  }, [animationStateRef]);

  return (
    <div className="paint-transition" aria-hidden="true">
      <canvas ref={canvasRef} className="paint-transition__canvas" />
      <div ref={fallbackRef} className="paint-transition__fallback" />
    </div>
  );
}
