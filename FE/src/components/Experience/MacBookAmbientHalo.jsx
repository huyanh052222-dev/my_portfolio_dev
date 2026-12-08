import { useEffect, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

const HALO_VERTEX = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    // Full-viewport clip-space quad — completely unbounded so zero rectangular
    // or triangular geometry clipping can ever occur behind the MacBook.
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const HALO_FRAGMENT = `
  precision highp float;

  varying vec2 vUv;

  uniform vec2 uCenter;        // Projected screen-space center of MacBook [0..1]
  uniform vec2 uResolution;
  uniform float uIntensity;    // 0..1 overall halo energy
  uniform float uExpansion;    // 0..1 radial spread during lid opening
  uniform float uTint;         // 0..1 cyan/violet outer edge tint development

  void main() {
    if (uIntensity <= 0.003) {
      discard;
    }

    float aspect = uResolution.x / max(uResolution.y, 1.0);

    // Aspect-corrected offset from the projected 3D MacBook center
    vec2 delta = vec2((vUv.x - uCenter.x) * aspect, vUv.y - uCenter.y);

    // Gentle elliptical silhouette matching the MacBook's horizontal proportions
    vec2 coreP = vec2(delta.x / mix(0.24, 0.44, uExpansion), delta.y / mix(0.18, 0.34, uExpansion));
    vec2 midP  = vec2(delta.x / mix(0.36, 0.72, uExpansion), delta.y / mix(0.28, 0.56, uExpansion));
    vec2 wideP = vec2(delta.x / mix(0.50, 1.02, uExpansion), delta.y / mix(0.40, 0.80, uExpansion));

    float rCore = dot(coreP, coreP);
    float rMid  = dot(midP, midP);
    float rWide = dot(wideP, wideP);

    // Three overlapping asymptotic Gaussian radial layers — infinitely smooth falloff, zero hard edges
    float layerCore = exp(-rCore * 3.4) * 0.44;
    float layerMid  = exp(-rMid  * 2.2) * 0.36;
    float layerWide = exp(-rWide * 1.55) * 0.24;

    // Layer colors: soft studio white-blue core -> subtle cyan mid aura -> gentle violet outer mist
    vec3 coreColor = vec3(0.86, 0.93, 1.00);
    vec3 cyanColor = mix(vec3(0.76, 0.88, 1.00), vec3(0.24, 0.76, 0.98), uTint * 0.72);
    vec3 violetColor = mix(vec3(0.56, 0.68, 0.96), vec3(0.48, 0.28, 0.92), uTint * 0.78);

    // Subtle directional hue shift across the outer mist for atmospheric depth
    float mistMix = clamp(0.5 + delta.x * 0.65 - delta.y * 0.35, 0.0, 1.0);
    vec3 outerColor = mix(violetColor, cyanColor, mistMix);

    vec3 color =
      coreColor * layerCore +
      cyanColor * layerMid * 0.72 +
      outerColor * layerWide * 0.68;

    float total = (layerCore + layerMid + layerWide) * uIntensity;

    // Restrained studio atmospheric peak — unmistakable soft glow behind the entire MacBook without washout
    gl_FragColor = vec4(color * uIntensity * 1.04, clamp(total * 0.86, 0.0, 0.74));
  }
`;

/**
 * Dedicated full-viewport ambient halo shader positioned strictly behind the 3D MacBook
 * (renderOrder = -8, between ViewportSiriGlow at -10 and MacBookModel at 0).
 * Separated completely from the MacBook's 3D geometry so it can never clip into
 * rectangular or triangular plane edges.
 */
export function MacBookAmbientHalo({ animationStateRef, isMobile = false }) {
  const { camera, size } = useThree();

  const geometry = useMemo(() => new THREE.PlaneGeometry(2, 2), []);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: HALO_VERTEX,
        fragmentShader: HALO_FRAGMENT,
        uniforms: {
          uCenter: { value: new THREE.Vector2(0.5, 0.5) },
          uResolution: { value: new THREE.Vector2(1440, 900) },
          uIntensity: { value: 0 },
          uExpansion: { value: 0 },
          uTint: { value: 0 },
        },
        transparent: true,
        depthTest: false,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    []
  );

  // Reusable scratch vectors (zero per-frame GC allocations)
  const worldTarget = useMemo(() => new THREE.Vector3(), []);
  const smoothCenter = useMemo(() => new THREE.Vector2(0.5, 0.5), []);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame(() => {
    const state = animationStateRef?.current;
    if (!state) return;

    const open = THREE.MathUtils.clamp(state.lidOpen ?? 0, 0, 1);
    const paintFade = THREE.MathUtils.clamp(
      1 - (state.paintProgress ?? 0) * 3.8,
      0,
      1
    );

    // 1. Project the 3D MacBook's live position into screen UV so the halo smoothly tracks the laptop
    const targetX = isMobile ? state.laptopX * 0.25 : state.laptopX;
    worldTarget.set(targetX, state.laptopY + 0.55, state.laptopZ - 0.35);
    worldTarget.project(camera);

    const uvX = worldTarget.x * 0.5 + 0.5;
    const uvY = worldTarget.y * 0.5 + 0.5;
    const damp = 1;
    smoothCenter.x = THREE.MathUtils.lerp(smoothCenter.x, uvX, damp);
    smoothCenter.y = THREE.MathUtils.lerp(smoothCenter.y, uvY, damp);

    // 2. Scroll-synchronized halo animation:
    //    - Emerges softly behind display as lid starts opening
    //    - Expands outward & develops cyan/violet tint
    //    - Peaks cleanly as laptop reaches open position, then gently settles into subtle aura
    const emerge = THREE.MathUtils.smoothstep(open, 0.03, 0.82);
    const settleAfterAbout =
      1.0 -
      0.32 * THREE.MathUtils.smoothstep(state.overallProgress ?? 0, 0.26, 0.52);

    const u = material.uniforms;
    u.uCenter.value.copy(smoothCenter);
    u.uResolution.value.set(Math.max(size.width, 1), Math.max(size.height, 1));
    u.uIntensity.value = emerge * settleAfterAbout * 0.88 * paintFade;
    u.uExpansion.value = THREE.MathUtils.smoothstep(open, 0.03, 0.95);
    u.uTint.value = THREE.MathUtils.smoothstep(open, 0.18, 0.92);
  });

  return (
    <mesh
      name="macbook-ambient-halo"
      geometry={geometry}
      material={material}
      renderOrder={-8}
      frustumCulled={false}
    />
  );
}
