import { useEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * Generates an exact, arc-length-parameterized closed rounded-rectangle ribbon
 * geometry tracing the physical MacBook display bezel.
 *
 * Origin (s = 0.0): bottom-center right above the hinge, sweeping counterclockwise:
 *   bottom-right -> right edge -> top-right -> top edge -> top-left -> left edge -> bottom-left -> origin
 *
 * Attributes:
 *   uv.x (s in [0, 1]) : true normalized arc-length distance along perimeter
 *   uv.y (r in [-1, 1]): radial cross-section (-1 inner edge, 0 bezel centerline, +1 outer halo)
 */
function createRoundedPerimeterRibbonGeometry({
  width,
  height,
  cornerRadius,
  innerExtent = 0.022,
  outerExtent = 0.095,
  cornerSegments = 18,
  straightSegments = 22,
}) {
  const hw = width / 2;
  const hh = height / 2;
  const r = Math.min(cornerRadius, hw * 0.45, hh * 0.45);

  const straightW = width - 2 * r;
  const straightH = height - 2 * r;

  // Build ordered perimeter sample points (x, y, nx, ny) starting at bottom-center (0, -hh)
  const samples = [];

  const pushStraight = (x0, y0, x1, y1, nx, ny, count, includeStart) => {
    const startIdx = includeStart ? 0 : 1;
    for (let i = startIdx; i <= count; i += 1) {
      const t = i / count;
      samples.push({
        x: x0 + (x1 - x0) * t,
        y: y0 + (y1 - y0) * t,
        nx,
        ny,
      });
    }
  };

  const pushArc = (cx, cy, a0, a1, count) => {
    for (let i = 1; i <= count; i += 1) {
      const t = i / count;
      const a = a0 + (a1 - a0) * t;
      const nx = Math.cos(a);
      const ny = Math.sin(a);
      samples.push({
        x: cx + nx * r,
        y: cy + ny * r,
        nx,
        ny,
      });
    }
  };

  const halfBottomSegs = Math.max(8, Math.round(straightSegments / 2));

  // 1. Bottom-center -> bottom-right corner start
  pushStraight(0, -hh, hw - r, -hh, 0, -1, halfBottomSegs, true);
  // 2. Bottom-right arc (-PI/2 -> 0)
  pushArc(hw - r, -hh + r, -Math.PI / 2, 0, cornerSegments);
  // 3. Right edge upward
  pushStraight(hw, -hh + r, hw, hh - r, 1, 0, straightSegments, false);
  // 4. Top-right arc (0 -> PI/2)
  pushArc(hw - r, hh - r, 0, Math.PI / 2, cornerSegments);
  // 5. Top edge leftward
  pushStraight(hw - r, hh, -hw + r, hh, 0, 1, straightSegments, false);
  // 6. Top-left arc (PI/2 -> PI)
  pushArc(-hw + r, hh - r, Math.PI / 2, Math.PI, cornerSegments);
  // 7. Left edge downward
  pushStraight(-hw, hh - r, -hw, -hh + r, -1, 0, straightSegments, false);
  // 8. Bottom-left arc (PI -> 3PI/2)
  pushArc(-hw + r, -hh + r, Math.PI, Math.PI * 1.5, cornerSegments);
  // 9. Bottom-left -> return to bottom-center origin
  pushStraight(-hw + r, -hh, 0, -hh, 0, -1, halfBottomSegs, false);

  // Compute exact cumulative arc lengths
  const arcLengths = new Float32Array(samples.length);
  let totalLength = 0;
  for (let i = 1; i < samples.length; i += 1) {
    const dx = samples[i].x - samples[i - 1].x;
    const dy = samples[i].y - samples[i - 1].y;
    totalLength += Math.hypot(dx, dy);
    arcLengths[i] = totalLength;
  }

  // Fallback theoretical length guard
  const safeTotal = Math.max(totalLength, 2 * straightW + 2 * straightH + 2 * Math.PI * r, 0.001);

  const count = samples.length;
  const positions = new Float32Array(count * 2 * 3);
  const uvs = new Float32Array(count * 2 * 2);
  const indices = [];

  for (let i = 0; i < count; i += 1) {
    const pt = samples[i];
    const s = arcLengths[i] / safeTotal;

    // Inner vertex (r = -1): hugs inner bezel lip without invading screen content
    const ix = pt.x - pt.nx * innerExtent;
    const iy = pt.y - pt.ny * innerExtent;

    // Outer vertex (r = +1): allows soft diffused glow outside the physical bezel
    const ox = pt.x + pt.nx * outerExtent;
    const oy = pt.y + pt.ny * outerExtent;

    const vIdx = i * 2;
    positions[vIdx * 3] = ix;
    positions[vIdx * 3 + 1] = iy;
    positions[vIdx * 3 + 2] = 0;

    positions[(vIdx + 1) * 3] = ox;
    positions[(vIdx + 1) * 3 + 1] = oy;
    positions[(vIdx + 1) * 3 + 2] = 0;

    uvs[vIdx * 2] = s;
    uvs[vIdx * 2 + 1] = -1.0;

    uvs[(vIdx + 1) * 2] = s;
    uvs[(vIdx + 1) * 2 + 1] = 1.0;

    if (i < count - 1) {
      const a = vIdx;
      const b = vIdx + 1;
      const c = vIdx + 2;
      const d = vIdx + 3;
      indices.push(a, b, c, b, d, c);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

const PERIMETER_VERTEX = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const PERIMETER_FRAGMENT = `
  precision highp float;

  varying vec2 vUv;
  uniform float uProgress;
  uniform float uFade;
  uniform float uAmbientPhase;

  // Siri-inspired liquid spectral palette: cyan -> electric blue -> violet -> magenta -> warm pink
  vec3 liquidPalette(float t) {
    vec3 cCyan    = vec3(0.16, 0.90, 1.00);
    vec3 cBlue    = vec3(0.28, 0.52, 1.00);
    vec3 cViolet  = vec3(0.64, 0.34, 1.00);
    vec3 cMagenta = vec3(0.95, 0.28, 0.78);
    vec3 cPink    = vec3(1.00, 0.54, 0.72);

    float x = fract(t) * 5.0;
    if (x < 1.0) return mix(cCyan, cBlue, smoothstep(0.0, 1.0, x));
    if (x < 2.0) return mix(cBlue, cViolet, smoothstep(0.0, 1.0, x - 1.0));
    if (x < 3.0) return mix(cViolet, cMagenta, smoothstep(0.0, 1.0, x - 2.0));
    if (x < 4.0) return mix(cMagenta, cPink, smoothstep(0.0, 1.0, x - 3.0));
    return mix(cPink, cCyan, smoothstep(0.0, 1.0, x - 4.0));
  }

  void main() {
    float p = clamp(uProgress, 0.0, 1.0);
    if (p <= 0.002 || uFade <= 0.004) {
      discard;
    }

    float s = vUv.x;   // [0..1] exact arc-length around rounded bezel
    float r = vUv.y;   // [-1..1] cross-section (-1 inner bezel, 0 centerline, +1 outer halo)

    // Centerline offset: keep sharp luminous core strictly on the bezel edge (r ~ -0.18)
    // and let diffused light bleed exclusively outward (r > 0) so screen content stays clean
    float centerDist = abs(r + 0.18);
    float innerGuard = smoothstep(-0.98, -0.32, r);
    float outerFalloff = smoothstep(1.0, -0.15, r);

    // Distance behind the moving luminous head along the perimeter
    float behindHead = p - s;

    // 0 -> 1 smoothly as propagation completes full 360-degree loop
    float completed = smoothstep(0.92, 1.0, p);

    // Mask strictly to traversed portion (s <= p) with soft micro-tip feather right at the head
    float headEdge = smoothstep(-0.016, 0.006, behindHead);

    // Layer 1: Bright concentrated leading head spark
    float headSpot = exp(-pow(behindHead / 0.042, 2.0)) * (1.0 - completed * 0.78);

    // Layer 2: Main luminous liquid ribbon tapering smoothly behind the head
    float tailDecay = exp(-max(behindHead, 0.0) * 4.8) * headEdge;
    float ribbonBody = clamp(tailDecay, 0.0, 1.0) * (1.0 - completed * 0.45);

    // Persistent subtle energized wake left behind the ribbon + settled full-loop ambient glow
    float wake = smoothstep(-0.01, 0.05, behindHead) * 0.34;
    float settledAmbient = completed * 0.44;
    float alongProfile = max(max(ribbonBody, wake), settledAmbient);

    // Smooth subtle organic liquid ripple along the traversed ribbon (no rapid flicker)
    float liquidWave = 0.88 + 0.12 * sin(s * 25.1327 - p * 12.5663 + uAmbientPhase);

    // Cross-section layer profiles
    // 1) Razor-sharp bright leading edge core
    float coreProfile = exp(-pow(centerDist / 0.14, 2.0)) * innerGuard;
    // 2) Medium-thickness main luminous ribbon
    float mainProfile = exp(-pow(centerDist / 0.30, 2.0)) * innerGuard;
    // 3) Wide translucent outer diffusion halo (bleeds outward from bezel, zero screen wash)
    float outerOnly = smoothstep(-0.22, 0.25, r) * outerFalloff;
    float haloProfile = exp(-pow(max(r + 0.1, 0.0) / 0.62, 2.0)) * outerOnly;

    // Color transitions flow organically along the ribbon & head
    float colorCoord = s * 1.45 - p * 1.15 + uAmbientPhase * 0.08;
    vec3 ribbonCol = liquidPalette(colorCoord);
    vec3 headCol = mix(liquidPalette(p * 1.6 + 0.05), vec3(0.94, 0.98, 1.0), 0.58);

    // Combine the 3 layers
    vec3 layerHead = headCol * headSpot * (coreProfile * 1.65 + haloProfile * 0.85);
    vec3 layerMain = ribbonCol * alongProfile * liquidWave * (coreProfile * 0.85 + mainProfile * 0.78);
    vec3 layerHalo = ribbonCol * (ribbonBody * 0.62 + headSpot * 0.45 + settledAmbient * 0.38) * haloProfile;

    // Smooth entry fade as the very first spark ignites at p = 0..0.04
    float ignition = smoothstep(0.0, 0.035, p);

    vec3 finalColor = (layerHead + layerMain + layerHalo) * ignition * uFade;
    float finalAlpha = clamp(
      (headSpot * (coreProfile * 1.35 + haloProfile * 0.65) +
        alongProfile * (mainProfile * 0.85 + haloProfile * 0.48)) *
        ignition *
        uFade,
      0.0,
      0.95
    );

    gl_FragColor = vec4(finalColor, finalAlpha);
  }
`;

/**
 * Physical 3D MacBook display bezel perimeter light.
 * Propagates a 3-layer Siri-inspired liquid luminous ribbon from bottom-center
 * around all four rounded corners strictly driven by `animationStateRef.current.edgeLightProgress`.
 */
export function DisplayPerimeterLight({
  width,
  height,
  cornerRadius,
  position = [0, 0, 0],
  animationStateRef,
}) {
  const geometry = useMemo(
    () =>
      createRoundedPerimeterRibbonGeometry({
        width,
        height,
        cornerRadius,
        innerExtent: 0.02,
        outerExtent: 0.092,
      }),
    [width, height, cornerRadius]
  );

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: PERIMETER_VERTEX,
        fragmentShader: PERIMETER_FRAGMENT,
        uniforms: {
          uProgress: { value: 0 },
          uFade: { value: 1 },
          uAmbientPhase: { value: 0 },
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.FrontSide,
      }),
    []
  );

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame(() => {
    const state = animationStateRef?.current;
    if (!state) return;

    const progress = THREE.MathUtils.clamp(state.edgeLightProgress ?? 0, 0, 1);
    const paintFade = THREE.MathUtils.clamp(
      1 - (state.paintProgress ?? 0) * 3.0,
      0,
      1
    );
    // Keep strictly dark while lid is nearly closed so nothing bleeds through outer lid
    const lidGuard = THREE.MathUtils.clamp(
      ((state.lidOpen ?? 0) - 0.05) / 0.12,
      0,
      1
    );

    material.uniforms.uProgress.value = progress;
    material.uniforms.uFade.value = paintFade * lidGuard;

    // Gentle ambient shimmer only once full loop has settled (paused mid-scroll stays 100% locked)
    const settled = THREE.MathUtils.smoothstep(progress, 0.96, 1.0);
    material.uniforms.uAmbientPhase.value =
      settled * 0;
  });

  return (
    <mesh
      name="display-perimeter-light"
      position={position}
      geometry={geometry}
      material={material}
      renderOrder={4}
    />
  );
}
