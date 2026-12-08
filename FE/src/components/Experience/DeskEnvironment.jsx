import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import {
  createCuttingMatTexture,
  createHoneyOakTextureSet,
  createStudioBackdropTexture,
} from './deskTextures';

const COMMON_VERTEX = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// High-contrast cinematic golden sunlight shafts sweeping diagonally across the oak desk & pine cutting mat
const WORKBENCH_LIGHT_FRAGMENT = `
  precision highp float;
  varying vec2 vUv;
  uniform float uOpacity;
  uniform float uTime;

  void main() {
    if (uOpacity <= 0.004) discard;

    // Diagonal golden-hour studio sunbeams falling from upper-left toward lower-right
    float d = (vUv.x - 0.5) * 0.86 + (vUv.y - 0.5) * 0.72;

    // Primary rich golden sunlight shaft sweeping across oak desk, MacBook center & cutting mat
    float beam1 = exp(-pow((d + 0.02) / 0.22, 2.0));
    // Secondary crisp golden beam grazing upper-right cutting mat & white pen
    float beam2 = exp(-pow((d - 0.34) / 0.13, 2.0)) * 0.84;
    // Warm sunlit pool across bottom-left honey-oak wood
    float beam3 = exp(-pow((d + 0.42) / 0.17, 2.0)) * 0.72;

    float shimmer = 0.96 + 0.04 * sin(uTime * 0.45 + d * 4.0);

    // Window-blind gobo: soft diagonal slats of sun that drift very slowly (late-afternoon feel)
    float slat = d * 9.0 + (vUv.x - vUv.y) * 2.2 - uTime * 0.04;
    float blinds = smoothstep(0.18, 0.62, 0.5 + 0.5 * sin(slat * 6.2831));
    // Dappled leaf shadow breathing through the beam
    float leaf = 0.5 + 0.5 * sin(vUv.x * 11.0 + sin(vUv.y * 7.0 + uTime * 0.35) * 1.6 + uTime * 0.2);
    float gobo = mix(0.3, 1.0, blinds) * mix(0.7, 1.0, leaf);

    float core = exp(-pow((d + 0.02) / 0.09, 2.0));
    float lightMask = clamp((beam1 * 0.92 + beam2 + beam3) * shimmer * gobo + core * 0.22, 0.0, 1.45);

    // Golden hour grade: deep amber at the edges of the beam, pale honey-gold in the core
    vec3 amber = vec3(1.0, 0.56, 0.18);
    vec3 honey = vec3(1.0, 0.80, 0.42);
    vec3 hot = vec3(1.0, 0.94, 0.74);
    vec3 warmGold = mix(amber, honey, clamp(beam1 * 1.1, 0.0, 1.0));
    warmGold = mix(warmGold, hot, clamp(core * 0.9, 0.0, 1.0));

    float alpha = lightMask * 0.62 * uOpacity;
    if (alpha <= 0.003) discard;

    gl_FragColor = vec4(warmGold * alpha, alpha);
  }
`;

// Atmospheric volumetric golden-hour light shafts grazing obliquely through the studio air
const VOLUMETRIC_SHAFT_FRAGMENT = `
  precision highp float;
  varying vec2 vUv;
  uniform float uTime;
  uniform float uOpacity;

  void main() {
    if (uOpacity <= 0.004) discard;

    float along = 1.0 - vUv.y;
    float across = vUv.x;

    float s1 = exp(-pow((across - 0.36) / 0.16, 2.0));
    float s2 = exp(-pow((across - 0.66) / 0.13, 2.0)) * 0.82;
    float shimmer = 0.94 + 0.06 * sin(uTime * 0.55 + across * 6.0);

    float vFade = smoothstep(0.0, 0.14, along) * smoothstep(1.0, 0.12, along);
    float hFade = smoothstep(0.0, 0.14, across) * smoothstep(1.0, 0.86, across);

    float alpha = (s1 + s2) * vFade * hFade * shimmer * 0.4 * uOpacity;
    if (alpha <= 0.003) discard;

    vec3 col = mix(vec3(1.0, 0.84, 0.5), vec3(1.0, 0.58, 0.2), along);
    gl_FragColor = vec4(col * alpha, alpha);
  }
`;

// Dramatic cinematic vignette & diagonal shadow troughs so the golden sunlight pops vividly
const VIGNETTE_FRAGMENT = `
  precision highp float;
  varying vec2 vUv;
  uniform float uOpacity;

  void main() {
    if (uOpacity <= 0.004) discard;

    vec2 p = vUv - 0.5;
    float dist = length(p * vec2(1.18, 1.38));

    // Deep atmospheric peripheral shadow framing the sunlit center
    float vig = smoothstep(0.32, 0.94, dist);
    // Diagonal shadow trough opposite the golden sunbeam for strong studio contrast
    float diag = (vUv.x - 0.5) * 0.86 + (vUv.y - 0.5) * 0.72;
    float shadowTrough =
      exp(-pow((diag - 0.18) / 0.11, 2.0)) * 0.28 +
      smoothstep(0.14, 0.68, (vUv.x - 0.5) * 0.65 - (vUv.y - 0.5) * 0.55) * 0.32;

    float alpha = clamp((vig * 0.8 + shadowTrough * 1.25) * uOpacity, 0.0, 0.88);
    gl_FragColor = vec4(mix(vec3(0.07, 0.03, 0.035), vec3(0.03, 0.04, 0.035), smoothstep(0.2, 0.9, vUv.y)), alpha);
  }
`;

// Delicate orange-amber CAD precision registration reticle framing the Hero MacBook (fades on scroll)
const CAD_RETICLE_FRAGMENT = `
  precision highp float;
  varying vec2 vUv;
  uniform float uOpacity;

  void main() {
    if (uOpacity <= 0.004) discard;

    vec2 p = (vUv - 0.5) * 2.0; // -1..1
    vec2 ap = abs(p);

    // Fine corner registration brackets around the MacBook silhouette
    float bx = smoothstep(0.955, 0.965, ap.x) * smoothstep(0.975, 0.965, ap.x) * step(0.76, ap.y) * step(ap.y, 0.97);
    float by = smoothstep(0.955, 0.965, ap.y) * smoothstep(0.975, 0.965, ap.y) * step(0.80, ap.x) * step(ap.x, 0.97);

    // Tiny center-axis tick marks
    float tickX = smoothstep(0.004, 0.0, abs(p.y)) * step(0.93, ap.x) * step(ap.x, 0.99);
    float tickY = smoothstep(0.004, 0.0, abs(p.x)) * step(0.91, ap.y) * step(ap.y, 0.99);

    float line = clamp(bx + by + tickX + tickY, 0.0, 1.0);
    if (line <= 0.005) discard;

    vec3 amber = vec3(1.0, 0.72, 0.36);
    gl_FragColor = vec4(amber, line * 0.58 * uOpacity);
  }
`;

function createRoundedSlabGeometry(w, h, d, r = 0.1) {
  const shape = new THREE.Shape();
  const hw = w / 2;
  const hd = d / 2;
  shape.moveTo(-hw + r, -hd);
  shape.lineTo(hw - r, -hd);
  shape.quadraticCurveTo(hw, -hd, hw, -hd + r);
  shape.lineTo(hw, hd - r);
  shape.quadraticCurveTo(hw, hd, hw - r, hd);
  shape.lineTo(-hw + r, hd);
  shape.quadraticCurveTo(-hw, hd, -hw, hd - r);
  shape.lineTo(-hw, -hd + r);
  shape.quadraticCurveTo(-hw, -hd, -hw + r, -hd);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: h,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.008,
    bevelSegments: 2,
    curveSegments: 8,
  });
  geo.rotateX(-Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Continuous 3D bent metallic silver paperclip (CatmullRomCurve3 + TubeGeometry).
 */
function createPaperclipGeometry() {
  const pts = [
    new THREE.Vector3(-0.18, 0, -0.04),
    new THREE.Vector3(-0.18, 0, 0.22),
    new THREE.Vector3(-0.08, 0, 0.32),
    new THREE.Vector3(0.06, 0, 0.32),
    new THREE.Vector3(0.14, 0, 0.22),
    new THREE.Vector3(0.14, 0, -0.26),
    new THREE.Vector3(0.05, 0, -0.36),
    new THREE.Vector3(-0.07, 0, -0.36),
    new THREE.Vector3(-0.13, 0, -0.26),
    new THREE.Vector3(-0.13, 0, 0.16),
    new THREE.Vector3(-0.05, 0, 0.24),
    new THREE.Vector3(0.04, 0, 0.22),
    new THREE.Vector3(0.07, 0, 0.12),
    new THREE.Vector3(0.07, 0, -0.14),
  ];
  const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.35);
  return new THREE.TubeGeometry(curve, 36, 0.014, 7, false);
}

/**
 * Oryzo.ai / Lusion-inspired Industrial-Design Studio Workbench in pure Three.js:
 * - Warm honey-oak wooden workbench with PBR grain, bump & roughness
 * - Angled matte pine-green architect's cutting mat with millimeter grid & numbered 0..260 rulers
 * - Tactile studio tools framing the Space Black MacBook diagonally:
 *   silver paperclip (far-left), matte-black drafting pencil (mid-left),
 *   frosted translucent ivory mechanical pen with warm sunlit glow (upper-right),
 *   and warm amber industrial utility cutter (lower-right)
 * - Cinematic diagonal sunlight bands, volumetric rays, CAD reticle & subtle optical vignette
 */
export function DeskEnvironment({ isMobile = false }) {
  const oakMaps = useMemo(() => createHoneyOakTextureSet(), []);
  const matTexture = useMemo(() => createCuttingMatTexture(), []);
  const backdropTexture = useMemo(() => createStudioBackdropTexture(), []);

  const geometries = useMemo(() => {
    const cuttingMatSlab = createRoundedSlabGeometry(6.35, 0.022, 4.45, 0.14);
    const paperclip = createPaperclipGeometry();
    const knifeBody = createRoundedSlabGeometry(0.24, 0.095, 1.48, 0.055);
    return { cuttingMatSlab, paperclip, knifeBody };
  }, []);

  const materials = useMemo(() => {
    const oak = new THREE.MeshStandardMaterial({
      map: oakMaps.map,
      bumpMap: oakMaps.bumpMap,
      bumpScale: 0.022,
      roughnessMap: oakMaps.roughnessMap,
      roughness: 0.72,
      metalness: 0.04,
      transparent: true,
      opacity: 1,
    });

    const matEdge = new THREE.MeshStandardMaterial({
      color: '#1b3022',
      roughness: 0.88,
      metalness: 0.04,
      transparent: true,
      opacity: 1,
    });

    const matTop = new THREE.MeshStandardMaterial({
      map: matTexture,
      roughness: 0.84,
      metalness: 0.03,
      transparent: true,
      opacity: 1,
    });

    const backdrop = new THREE.MeshStandardMaterial({
      map: backdropTexture,
      roughness: 0.96,
      metalness: 0,
      transparent: true,
      opacity: 1,
    });

    const steel = new THREE.MeshStandardMaterial({
      color: '#c6ccd4',
      roughness: 0.2,
      metalness: 0.92,
      transparent: true,
      opacity: 1,
    });

    const darkSteel = new THREE.MeshStandardMaterial({
      color: '#2e2a27',
      roughness: 0.45,
      metalness: 0.65,
      transparent: true,
      opacity: 1,
    });

    const pencilBlack = new THREE.MeshStandardMaterial({
      color: '#1c1d20',
      roughness: 0.56,
      metalness: 0.1,
      transparent: true,
      opacity: 1,
    });

    const pencilCedar = new THREE.MeshStandardMaterial({
      color: '#cfa37a',
      roughness: 0.78,
      metalness: 0.02,
      transparent: true,
      opacity: 1,
    });

    // Solid opaque warm-ivory porcelain drafting pen (100% opaque at Hero so background DOM NEVER bleeds through!)
    const frostedPen = new THREE.MeshPhysicalMaterial({
      color: '#fbf3e4',
      emissive: '#ffb854',
      emissiveIntensity: 0.26,
      roughness: 0.22,
      metalness: 0.04,
      clearcoat: 0.62,
      clearcoatRoughness: 0.18,
      sheen: 0.5,
      sheenColor: '#ffd485',
      transparent: false,
      opacity: 1,
    });

    const brassTip = new THREE.MeshStandardMaterial({
      color: '#d4b274',
      roughness: 0.24,
      metalness: 0.88,
      transparent: true,
      opacity: 1,
    });

    const knifeOchre = new THREE.MeshStandardMaterial({
      color: '#d88c42',
      roughness: 0.38,
      metalness: 0.12,
      transparent: true,
      opacity: 1,
    });

    const workbenchLight = new THREE.ShaderMaterial({
      vertexShader: COMMON_VERTEX,
      fragmentShader: WORKBENCH_LIGHT_FRAGMENT,
      uniforms: {
        uOpacity: { value: 1 },
        uTime: { value: 1.5 },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const volumetricShaft = new THREE.ShaderMaterial({
      vertexShader: COMMON_VERTEX,
      fragmentShader: VOLUMETRIC_SHAFT_FRAGMENT,
      uniforms: {
        uTime: { value: 1.5 },
        uOpacity: { value: 1 },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });

    const vignette = new THREE.ShaderMaterial({
      vertexShader: COMMON_VERTEX,
      fragmentShader: VIGNETTE_FRAGMENT,
      uniforms: { uOpacity: { value: 1 } },
      transparent: true,
      depthWrite: false,
    });

    const cadReticle = new THREE.ShaderMaterial({
      vertexShader: COMMON_VERTEX,
      fragmentShader: CAD_RETICLE_FRAGMENT,
      uniforms: { uOpacity: { value: 1 } },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    return {
      oak,
      matEdge,
      matTop,
      backdrop,
      steel,
      darkSteel,
      pencilBlack,
      pencilCedar,
      frostedPen,
      brassTip,
      knifeOchre,
      workbenchLight,
      volumetricShaft,
      vignette,
      cadReticle,
    };
  }, [oakMaps, matTexture, backdropTexture]);

  useEffect(() => {
    return () => {
      oakMaps.map.dispose();
      oakMaps.bumpMap.dispose();
      if (oakMaps.roughnessMap !== oakMaps.bumpMap) {
        oakMaps.roughnessMap.dispose();
      }
      matTexture.dispose();
      backdropTexture.dispose();
      Object.values(geometries).forEach((g) => g.dispose());
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [oakMaps, matTexture, backdropTexture, geometries, materials]);

  const propSpreadX = isMobile ? 0.64 : 1;
  const laptopScale = 0.72 * (isMobile ? 0.64 : 1);
  const deskY = -0.06 - 0.068 * laptopScale - 0.024;

  return (
    <group
      name="oryzo-studio-workbench"
      position={[0, deskY, 0]}
    >
      {/* 1. Warm Honey-Oak Studio Workbench Surface (Receives Real Soft Shadows) */}
      <mesh
        position={[0, -0.01, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={materials.oak}
        receiveShadow
        renderOrder={-16}
      >
        <planeGeometry args={[32, 24]} />
      </mesh>

      {/* Cozy dark warm studio rear backdrop visible when camera tilts to eye-level About */}
      <mesh
        position={[0, 5.5, -10.5]}
        material={materials.backdrop}
        renderOrder={-17}
      >
        <planeGeometry args={[40, 18]} />
      </mesh>

      {/* 2. Angled Matte Pine-Green Architect's Cutting Mat (positioned to leave clean bottom oak margin for SCROLL TO CONTINUE) */}
      <group
        name="architect-cutting-mat"
        position={[1.12 * propSpreadX, 0.0, -0.52]}
        rotation={[0, 0.092, 0]}
      >
        {/* Beveled dark rubber base slab casting grounded edge shadow onto honey-oak desk */}
        <mesh
          geometry={geometries.cuttingMatSlab}
          material={materials.matEdge}
          castShadow
          receiveShadow
        />
        {/* Crisp high-res 2048x1440 printed pine-green grid & numbered ruler surface */}
        <mesh
          position={[0, 0.031, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          material={materials.matTop}
          receiveShadow
        >
          <planeGeometry args={[6.28, 4.38]} />
        </mesh>
      </group>

      {/* 3. Delicate Amber CAD Precision Registration Reticle framing the closed MacBook */}
      <mesh
        position={[-0.58 * propSpreadX, 0.034, 0.04]}
        rotation={[-Math.PI / 2, 0, 0.092]}
        material={materials.cadReticle}
        renderOrder={1}
      >
        <planeGeometry args={[2.92, 2.02]} />
      </mesh>

      {/* 4 & 5. Left Loose Desk Props (glide left & disappear cleanly before MacBook shifts!) */}
      <group name="workbench-props-left">
        {/* Far-Left Prop: Bent Stainless-Steel Silver Paperclip on Honey-Oak Wood */}
        <mesh
          name="silver-paperclip"
          position={[-3.18 * propSpreadX, 0.018, -0.45]}
          rotation={[0, 0.58, 0]}
          geometry={geometries.paperclip}
          material={materials.steel}
          castShadow
        />

        {/* Mid-Left Prop: Matte-Black Hexagonal Wooden Drafting Pencil */}
        <group
          name="black-drafting-pencil"
          position={[-2.92 * propSpreadX, 0.044, 0.62]}
          rotation={[0, -0.92, Math.PI / 2]}
        >
          {/* Hexagonal matte-black shaft */}
          <mesh material={materials.pencilBlack} castShadow receiveShadow>
            <cylinderGeometry args={[0.042, 0.042, 2.15, 6]} />
          </mesh>
          {/* Shaved warm cedar cone */}
          <mesh
            position={[0, -1.22, 0]}
            rotation={[Math.PI, 0, 0]}
            material={materials.pencilCedar}
            castShadow
          >
            <coneGeometry args={[0.042, 0.3, 18]} />
          </mesh>
          {/* Sharpened dark graphite tip */}
          <mesh
            position={[0, -1.39, 0]}
            rotation={[Math.PI, 0, 0]}
            material={materials.pencilBlack}
          >
            <coneGeometry args={[0.014, 0.09, 12]} />
          </mesh>
        </group>
      </group>

      {/* 6 & 7. Right Loose Desk Props (glide right & disappear cleanly before MacBook shifts!) */}
      <group name="workbench-props-right">
        {/* Upper-Right Prop: Solid Opaque Warm-Ivory Mechanical Pen angling down-right cleanly clear of MacBook */}
        <group
          name="frosted-mechanical-pen"
          position={[1.88 * propSpreadX, 0.072, -1.1]}
          rotation={[0, -0.52, Math.PI / 2]}
        >
          {/* Solid warm-ivory main barrel */}
          <mesh material={materials.frostedPen} castShadow receiveShadow>
            <cylinderGeometry args={[0.068, 0.064, 2.25, 24]} />
          </mesh>
          {/* Tapered nose cone */}
          <mesh
            position={[0, -1.32, 0]}
            rotation={[Math.PI, 0, 0]}
            material={materials.frostedPen}
            castShadow
          >
            <coneGeometry args={[0.064, 0.4, 24]} />
          </mesh>
          {/* Precision brass needle point */}
          <mesh
            position={[0, -1.56, 0]}
            rotation={[Math.PI, 0, 0]}
            material={materials.brassTip}
          >
            <coneGeometry args={[0.014, 0.12, 12]} />
          </mesh>
          {/* Top clicker & pocket clip */}
          <mesh position={[0, 1.18, 0]} material={materials.frostedPen} castShadow>
            <cylinderGeometry args={[0.045, 0.056, 0.16, 18]} />
          </mesh>
          <mesh position={[0.075, 0.78, 0]} material={materials.frostedPen} castShadow>
            <boxGeometry args={[0.024, 0.62, 0.04]} />
          </mesh>
        </group>

        {/* Lower-Right Prop: Warm Amber/Ochre Utility Cutter Knife positioned cleanly above EXPLORE card */}
        <group
          name="amber-utility-knife"
          position={[2.72 * propSpreadX, 0.036, 0.86]}
          rotation={[0, 0.78, 0]}
        >
          {/* Warm ochre-orange industrial handle */}
          <mesh
            geometry={geometries.knifeBody}
            material={materials.knifeOchre}
            castShadow
            receiveShadow
          />
          {/* Recessed track channel */}
          <mesh position={[0, 0.098, -0.05]} material={materials.darkSteel}>
            <boxGeometry args={[0.085, 0.014, 0.92]} />
          </mesh>
          {/* Ribbed dark charcoal thumb slider */}
          <mesh
            position={[0, 0.118, 0.18]}
            material={materials.darkSteel}
            castShadow
          >
            <boxGeometry args={[0.14, 0.04, 0.28]} />
          </mesh>
          {/* Metallic snap-off angled steel blade peeking out front-left nose */}
          <mesh
            position={[0, 0.062, -0.84]}
            rotation={[0, 0, 0]}
            material={materials.steel}
            castShadow
          >
            <boxGeometry args={[0.15, 0.01, 0.34]} />
          </mesh>
        </group>
      </group>

      {/* 8. Diagonal Warm Sunlight Bands Projected Across Workbench */}
      <mesh
        position={[0, 0.036, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={materials.workbenchLight}
        renderOrder={2}
      >
        <planeGeometry args={[12.5, 8.2]} />
      </mesh>
    </group>
  );
}
