import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import './ViewportSiriGlow.css';

const SIRI_EDGE_VERTEX = `
  attribute vec2 aPosition;
  varying vec2 vUv;
  void main() {
    vUv = aPosition * 0.5 + 0.5;
    gl_Position = vec4(aPosition, 0.0, 1.0);
  }
`;

const SIRI_EDGE_FRAGMENT = `
  precision highp float;

  varying vec2 vUv;

  uniform float uTime;
  uniform vec2 uResolution;
  uniform float uActivation;   // 0..1 overall scroll-driven visibility/intensity
  uniform float uSpread;       // 0..1 organic perimeter expansion during MacBook opening
  uniform float uReducedMotion;

  const float PI = 3.14159265359;
  const float TAU = 6.28318530718;

  float hash(vec2 p) {
    p = fract(p * vec2(127.1, 311.7));
    p += dot(p, p + 34.23);
    return fract(p.x * p.y);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 3; i++) {
      v += a * noise(p);
      p = rot * p * 2.02 + vec2(1.3, 4.7);
      a *= 0.5;
    }
    return v;
  }

  float roundedBoxSDF(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + vec2(r);
    return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
  }

  float angleDiff(float a, float b) {
    return mod(a - b + PI, TAU) - PI;
  }

  // Vivid Apple Intelligence Siri spectral palette:
  // cyan -> electric blue -> violet -> radiant magenta -> hot pink -> warm amber -> back to cyan
  vec3 siriPalette(float t) {
    vec3 cCyan    = vec3(0.06, 0.90, 1.00);
    vec3 cBlue    = vec3(0.18, 0.45, 1.00);
    vec3 cViolet  = vec3(0.58, 0.22, 1.00);
    vec3 cMagenta = vec3(0.98, 0.16, 0.74);
    vec3 cPink    = vec3(1.00, 0.34, 0.62);
    vec3 cWarm    = vec3(1.00, 0.56, 0.22);

    float s = fract(t) * 6.0;
    if (s < 1.0) return mix(cCyan, cBlue, smoothstep(0.0, 1.0, s));
    if (s < 2.0) return mix(cBlue, cViolet, smoothstep(0.0, 1.0, s - 1.0));
    if (s < 3.0) return mix(cViolet, cMagenta, smoothstep(0.0, 1.0, s - 2.0));
    if (s < 4.0) return mix(cMagenta, cPink, smoothstep(0.0, 1.0, s - 3.0));
    if (s < 5.0) return mix(cPink, cWarm, smoothstep(0.0, 1.0, s - 4.0));
    return mix(cWarm, cCyan, smoothstep(0.0, 1.0, s - 5.0));
  }

  void main() {
    if (uActivation <= 0.003 || uSpread <= 0.003) {
      discard;
    }

    float aspect = uResolution.x / max(uResolution.y, 1.0);
    vec2 p = vec2((vUv.x - 0.5) * aspect, vUv.y - 0.5);
    vec2 halfBounds = vec2(0.5 * aspect, 0.5);

    // Smooth rounded corners connecting all four viewport edges continuously
    float cornerR = 0.04;
    float sdf = roundedBoxSDF(p, halfBounds, cornerR);
    float edgeDist = max(0.0, -sdf);

    // Keep central workspace completely untouched and crisp
    if (edgeDist > 0.28) {
      discard;
    }

    // Seamless periodic angle evaluated on unit circle (zero seam at +-PI)
    vec2 normP = vec2(p.x / max(aspect, 0.001), p.y);
    float theta = atan(normP.y, normP.x);
    vec2 circleCoord = vec2(cos(theta), sin(theta));

    float t = uReducedMotion > 0.5 ? 2.4 : uTime;

    // Low-frequency organic noise evaluated strictly on (cos, sin) circleCoord -> 100% periodic
    float n1 = fbm(circleCoord * 2.0 + vec2(t * 0.28, -t * 0.22));
    float n2 = fbm(circleCoord * 3.3 + vec2(-t * 0.24, t * 0.32) + n1 * 0.8);

    // 1. Primary bright traveling energy wave (sharp leading edge + graceful fading tail)
    float head1 = mod(t * 0.62 + sin(t * 0.39) * 0.45, TAU) - PI;
    float d1 = angleDiff(theta, head1);
    float lobe1 = d1 < 0.0
      ? exp(-pow(d1 / 0.55, 2.0))
      : exp(-pow(d1 / 1.45, 2.0));

    // 2. Secondary counter-flowing luminous swell for rich overlapping liquid energy
    float head2 = mod(-t * 0.38 + cos(t * 0.31) * 0.55 + 2.2, TAU) - PI;
    float d2 = angleDiff(theta, head2);
    float lobe2 = exp(-pow(d2 / 1.15, 2.0)) * 0.85;

    // 3. Third slow harmonic swell ensuring all four edges stay evenly alive
    float head3 = mod(t * 0.21 + 4.1, TAU) - PI;
    float d3 = angleDiff(theta, head3);
    float lobe3 = exp(-pow(d3 / 1.35, 2.0)) * 0.62;

    // Scroll-driven progressive propagation starting near lower-right and wrapping all 4 edges
    float originAngle = -0.82;
    float distFromOrigin = abs(angleDiff(theta, originAngle)) / PI;
    float organicSpread = clamp(uSpread * 1.18 + (n1 - 0.5) * 0.16, 0.0, 1.2);
    float spreadMask = smoothstep(organicSpread + 0.08, organicSpread - 0.14, distFromOrigin);
    spreadMask = max(spreadMask, smoothstep(0.84, 0.96, uSpread));

    float waveEnergy = clamp(
      0.50 + lobe1 * 0.80 + lobe2 * 0.54 + lobe3 * 0.34 + (n2 - 0.5) * 0.26,
      0.36,
      1.62
    );

    // Proportional inward reach along all 4 edges (tighter on narrow mobile screens)
    float aspectReach = clamp(aspect * 1.15, 0.54, 1.0);
    float innerReach = (0.052 + 0.058 * waveEnergy + 0.018 * n1) * (0.72 + 0.28 * uActivation) * aspectReach;

    // Layer 1: Vivid luminous rim right at the viewport boundary
    float crispRim = exp(-edgeDist / ((0.0058 + 0.0038 * lobe1) * aspectReach)) * (0.82 + 0.40 * lobe1);

    // Layer 2: Saturated flowing liquid ribbon hugging all four edges
    float midRibbon = exp(-edgeDist / (innerReach * 0.46)) * (0.64 + 0.54 * waveEnergy);

    // Layer 3: Soft inward atmospheric color diffusion fading seamlessly into the center
    float softDiffusion = exp(-pow(edgeDist / innerReach, 1.38)) * (0.36 + 0.44 * waveEnergy);

    float centerGuard = smoothstep(0.26 * aspectReach, 0.02 * aspectReach, edgeDist);

    // STRICTLY integer multiple of (theta / TAU) so fract() wraps with C-infinity continuity
    // across +-PI (completely eliminating any horizontal color seam on the left edge).
    float colorPhase1 =
      (theta / TAU)
      - t * 0.085
      + (n1 - 0.5) * 0.36
      + edgeDist * 1.35;

    float colorPhase2 =
      (theta / TAU)
      + t * 0.055
      + (n2 - 0.5) * 0.32
      + 0.24;

    vec3 primaryCol = siriPalette(colorPhase1);
    vec3 overlapCol = siriPalette(colorPhase2);
    vec3 blendedCol = mix(primaryCol, overlapCol, 0.38 + 0.24 * lobe2);

    // Pearlescent luminous core on the leading bright wave peak
    vec3 rimCol = mix(blendedCol, vec3(0.96, 0.98, 1.0), 0.30 * lobe1);

    float env = spreadMask * uActivation * centerGuard;

    vec3 color = (
      rimCol * crispRim * 1.12 +
      blendedCol * midRibbon * 0.74 +
      primaryCol * softDiffusion * 0.52
    ) * env;

    // Clamp cleanly for premultiplied screen blending (pure 0 in center = 100% invisible)
    vec3 finalRgb = clamp(color, 0.0, 1.0);
    float finalAlpha = clamp(
      (crispRim * 0.88 + midRibbon * 0.60 + softDiffusion * 0.46) * env,
      0.0,
      0.95
    );

    gl_FragColor = vec4(finalRgb, finalAlpha);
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
 * Full-viewport Apple Intelligence Siri-inspired 4-sided edge glow overlay.
 * Portaled to document.body at z-index: 200 (ABOVE the sticky header) with
 * pointer-events: none and mix-blend-mode: screen so all four viewport edges
 * and corners glow continuously without ever being clipped or dimmed by the navbar.
 */
export function ViewportSiriGlow({
  animationStateRef,
  isVisible = true,
  reducedMotion = false,
}) {
  const canvasRef = useRef(null);
  const visibleRef = useRef(isVisible);
  const reducedMotionRef = useRef(reducedMotion);

  useEffect(() => {
    visibleRef.current = isVisible;
  }, [isVisible]);

  useEffect(() => {
    reducedMotionRef.current = reducedMotion;
  }, [reducedMotion]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const gl =
      canvas.getContext('webgl2', {
        alpha: true,
        antialias: false,
        depth: false,
        stencil: false,
        premultipliedAlpha: true,
        powerPreference: 'high-performance',
      }) ||
      canvas.getContext('webgl', {
        alpha: true,
        antialias: false,
        depth: false,
        stencil: false,
        premultipliedAlpha: true,
        powerPreference: 'high-performance',
      });

    if (!gl) return undefined;

    const vs = compileShader(gl, gl.VERTEX_SHADER, SIRI_EDGE_VERTEX);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, SIRI_EDGE_FRAGMENT);
    if (!vs || !fs) return undefined;

    const program = gl.createProgram();
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      return undefined;
    }

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const aPosition = gl.getAttribLocation(program, 'aPosition');
    const uTime = gl.getUniformLocation(program, 'uTime');
    const uResolution = gl.getUniformLocation(program, 'uResolution');
    const uActivation = gl.getUniformLocation(program, 'uActivation');
    const uSpread = gl.getUniformLocation(program, 'uSpread');
    const uReducedMotion = gl.getUniformLocation(program, 'uReducedMotion');

    let width = 1;
    let height = 1;
    let wasCleared = false;

    const resize = () => {
      // Soft atmospheric edge glow looks identical at 0.75x DPR while cutting GPU fill-rate by ~75%
      const dpr = Math.min(window.devicePixelRatio || 1, 0.75);
      width = Math.max(1, Math.floor(window.innerWidth * dpr));
      height = Math.max(1, Math.floor(window.innerHeight * dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        gl.viewport(0, 0, width, height);
      }
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    let rafId = 0;
    let idleTimerId = 0;
    const startTime = performance.now();

    const scheduleNext = (isActive) => {
      if (document.hidden) return;
      if (isActive) {
        rafId = window.requestAnimationFrame(render);
      } else {
        // When Siri glow is off (Hero / Production), sleep between lightweight 120ms checks
        idleTimerId = window.setTimeout(() => {
          idleTimerId = 0;
          if (!document.hidden) {
            rafId = window.requestAnimationFrame(render);
          }
        }, 120);
      }
    };

    const render = (now) => {
      rafId = 0;
      if (document.hidden) return;

      const state = animationStateRef?.current;
      const paintFade = Math.max(
        0,
        Math.min(1, 1 - (state?.paintProgress ?? 0) * 3.4)
      );
      const activation = visibleRef.current
        ? Math.max(0, Math.min(1, state?.viewportFrameIntensity ?? 0)) *
          paintFade
        : 0;
      const spread = Math.max(0, Math.min(1, state?.viewportFrameSpread ?? 0));

      if (activation <= 0.003 || spread <= 0.003) {
        if (!wasCleared) {
          gl.clearColor(0, 0, 0, 0);
          gl.clear(gl.COLOR_BUFFER_BIT);
          wasCleared = true;
        }
        scheduleNext(false);
        return;
      }

      wasCleared = false;
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);

      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.enableVertexAttribArray(aPosition);
      gl.vertexAttribPointer(aPosition, 2, gl.FLOAT, false, 0, 0);

      gl.uniform1f(uTime, (now - startTime) * 0.001);
      gl.uniform2f(uResolution, width, height);
      gl.uniform1f(uActivation, activation);
      gl.uniform1f(uSpread, spread);
      gl.uniform1f(uReducedMotion, reducedMotionRef.current ? 1.0 : 0.0);

      gl.drawArrays(gl.TRIANGLES, 0, 6);
      scheduleNext(true);
    };

    const onVisibilityChange = () => {
      if (!document.hidden && !rafId && !idleTimerId) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    document.addEventListener('visibilitychange', onVisibilityChange);
    rafId = window.requestAnimationFrame(render);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      if (idleTimerId) window.clearTimeout(idleTimerId);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [animationStateRef]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <div className="viewport-siri-glow" aria-hidden="true">
      <canvas ref={canvasRef} className="viewport-siri-glow__canvas" />
    </div>,
    document.body
  );
}
