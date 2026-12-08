import { useEffect, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

const DUST_VERTEX = `
  attribute float aSize;
  attribute float aPhase;
  attribute float aBaseAlpha;

  uniform float uTime;
  uniform float uPixelRatio;
  uniform vec2 uCursorNdc;
  uniform float uCursorActive;
  uniform float uAspect;
  uniform float uInfluenceRadius;
  uniform float uGlobalFade;
  uniform float uReducedMotion;

  varying float vIllumination;
  varying float vBaseAlpha;

  void main() {
    vec3 pos = position;

    // Gentle organic floating drift (disabled under prefers-reduced-motion)
    if (uReducedMotion < 0.5) {
      float t = uTime * 0.24 + aPhase;
      pos.x += sin(t * 0.85 + pos.y * 0.7) * 0.085;
      pos.y += cos(t * 0.72 + pos.x * 0.6) * 0.075;
      pos.z += sin(t * 0.55 + aPhase * 1.7) * 0.05;
    }

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    vec4 clipPos = projectionMatrix * mvPos;
    vec2 ndc = clipPos.xy / max(clipPos.w, 0.0001);

    // Aspect-corrected screen-space radial distance from cursor to particle
    vec2 delta = vec2((ndc.x - uCursorNdc.x) * uAspect, ndc.y - uCursorNdc.y);
    float dist = length(delta);

    // Smooth radial illumination falloff around cursor
    float rawInfluence = smoothstep(uInfluenceRadius, 0.0, dist);
    float illumination = pow(rawInfluence, 1.65) * uCursorActive;

    // Subtle outward radial displacement pushing dust gently away from cursor
    if (illumination > 0.002 && dist > 0.001 && uReducedMotion < 0.5) {
      vec2 pushDir = normalize(delta);
      pos.x += pushDir.x * illumination * 0.22;
      pos.y += pushDir.y * illumination * 0.22;
      mvPos = modelViewMatrix * vec4(pos, 1.0);
      clipPos = projectionMatrix * mvPos;
    }

    vIllumination = illumination;
    vBaseAlpha = aBaseAlpha * uGlobalFade;

    // Keep dust particles genuinely tiny; expand subtly when illuminated for soft halo
    float perspectiveScale = 14.0 / max(-mvPos.z, 1.2);
    gl_PointSize = clamp(
      (aSize + illumination * 2.15) * perspectiveScale * uPixelRatio * 0.55,
      1.2,
      14.0
    );
    gl_Position = clipPos;
  }
`;

const DUST_FRAGMENT = `
  precision mediump float;

  varying float vIllumination;
  varying float vBaseAlpha;

  void main() {
    if (vBaseAlpha <= 0.004) discard;

    vec2 centered = gl_PointCoord - 0.5;
    float d = length(centered);
    if (d > 0.5) discard;

    // Crisp tiny core + delicate soft outer glow strictly when illuminated by cursor
    float core = smoothstep(0.32, 0.04, d);
    float halo = smoothstep(0.5, 0.05, d) * 0.52 * vIllumination;

    // Shimmering warm golden sunlit dust motes -> glowing champagne-white near cursor
    vec3 sunDust = vec3(1.0, 0.90, 0.68);
    vec3 litDust = vec3(1.0, 0.98, 0.92);
    vec3 color = mix(sunDust, litDust, clamp(vIllumination * 1.15, 0.0, 1.0));

    float alpha = clamp(
      (core * mix(vBaseAlpha * 1.35, 0.94, vIllumination)) + halo,
      0.0,
      0.95
    );

    gl_FragColor = vec4(color, alpha);
  }
`;

/**
 * Deterministic PRNG so dust distribution stays evenly organic without flicker.
 */
function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Subtle interactive 3D atmospheric dust particle field rendered inside the existing
 * Three.js WebGL context. Particles rest as tiny dark suspended motes and smoothly
 * illuminate into glowing white dust with gentle displacement near the desktop cursor.
 */
export function DustParticles({
  animationStateRef,
  pointerRef,
  isMobile = false,
  reducedMotion = false,
}) {
  const { size, gl } = useThree();
  const count = isMobile ? 64 : 160;

  const geometry = useMemo(() => {
    const rand = mulberry32(20260522);
    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const phases = new Float32Array(count);
    const baseAlphas = new Float32Array(count);

    for (let i = 0; i < count; i += 1) {
      // Evenly organic jittered volume behind and surrounding the MacBook stage
      const x = (rand() - 0.5) * 14.5;
      const y = (rand() - 0.5) * 8.2 + 0.35;
      // Keep dust mostly behind & framing the laptop so it never clutters the screen
      const z = -4.2 + rand() * 5.2;

      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;

      sizes[i] = 1.15 + rand() * 1.95;
      phases[i] = rand() * Math.PI * 2;
      baseAlphas[i] = 0.22 + rand() * 0.24;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    geo.setAttribute('aBaseAlpha', new THREE.BufferAttribute(baseAlphas, 1));
    return geo;
  }, [count]);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: DUST_VERTEX,
        fragmentShader: DUST_FRAGMENT,
        uniforms: {
          uTime: { value: 0 },
          uPixelRatio: { value: 1 },
          uCursorNdc: { value: new THREE.Vector2(99, 99) },
          uCursorActive: { value: 0 },
          uAspect: { value: 1.6 },
          uInfluenceRadius: { value: 0.36 },
          uGlobalFade: { value: 1 },
          uReducedMotion: { value: 0 },
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.NormalBlending,
      }),
    []
  );

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame((clockState, delta) => {
    const u = material.uniforms;
    const paintProgress = animationStateRef?.current?.paintProgress ?? 0;
    const fade = THREE.MathUtils.clamp(1 - paintProgress * 3.2, 0, 1);
    u.uGlobalFade.value = fade;
    if (fade <= 0.004) return;

    u.uTime.value = clockState.clock.elapsedTime;
    u.uPixelRatio.value = Math.min(gl.getPixelRatio(), 1.5);
    u.uAspect.value = size.width / Math.max(size.height, 1);
    u.uReducedMotion.value = reducedMotion ? 1 : 0;

    const ptr = pointerRef?.current;
    const damp = Math.min(1, delta * 7.5);
    const activeTarget = !isMobile && ptr?.active ? 1 : 0;

    u.uCursorActive.value = THREE.MathUtils.lerp(
      u.uCursorActive.value,
      activeTarget,
      damp
    );

    if (ptr && ptr.active && !isMobile) {
      u.uCursorNdc.value.x = THREE.MathUtils.lerp(
        u.uCursorNdc.value.x,
        ptr.ndcX,
        Math.min(1, delta * 14)
      );
      u.uCursorNdc.value.y = THREE.MathUtils.lerp(
        u.uCursorNdc.value.y,
        ptr.ndcY,
        Math.min(1, delta * 14)
      );
    }
  });

  return (
    <points
      name="atmospheric-dust"
      geometry={geometry}
      material={material}
      frustumCulled={false}
    />
  );
}
